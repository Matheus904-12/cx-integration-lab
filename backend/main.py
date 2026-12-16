import logging
import os
import secrets
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db, get_mongo

logger = logging.getLogger("cx-lab")

# Garante a criacao das tabelas
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="BCR CX Integration Lab")

# --- CORS: somente origens conhecidas ---
# Em producao, defina ALLOWED_ORIGINS (separadas por virgula).
_default_origins = "http://localhost:5173,https://cx-integration-lab.vercel.app"
origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    # Previews da Vercel deste projeto (ex.: cx-integration-xxxx-...vercel.app)
    allow_origin_regex=r"https://cx-integration-[a-z0-9]+-[a-z0-9-]+\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "X-API-Key"],
)

# --- Autenticacao do webhook (POST) ---
# Defina INGEST_API_KEY em producao. Sem ela, o POST fica aberto (modo demo).
INGEST_API_KEY = os.getenv("INGEST_API_KEY")


def require_api_key(x_api_key: str | None = Header(default=None)):
    if not INGEST_API_KEY:
        return
    if not x_api_key or not secrets.compare_digest(x_api_key, INGEST_API_KEY):
        raise HTTPException(status_code=401, detail="API key invalida ou ausente")


# --- ROTAS ---


@app.get("/", include_in_schema=False)
def root():
    return {"servico": "BCR CX Integration Lab", "docs": "/docs", "saude": "/health"}


@app.get("/health", tags=["Operacao"])
def health(db: Session = Depends(get_db), mongo_db=Depends(get_mongo)):
    """Verifica a API e os bancos. Use no health check da hospedagem."""
    status = {"api": "ok", "postgres": "ok", "mongo": "nao configurado"}
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        status["postgres"] = "falha"
    if mongo_db is not None:
        try:
            mongo_db.command("ping")
            status["mongo"] = "ok"
        except Exception:
            status["mongo"] = "falha"
    if status["postgres"] != "ok":
        raise HTTPException(status_code=503, detail=status)
    return status


@app.post(
    "/tickets/",
    response_model=schemas.TicketResponse,
    status_code=201,
    tags=["Integracao"],
    dependencies=[Depends(require_api_key)],
)
def create_ticket(
    ticket: schemas.TicketCreate,
    db: Session = Depends(get_db),
    mongo_db=Depends(get_mongo),
):
    # 1. Auditoria no Mongo (best effort: nao derruba o ticket)
    if mongo_db is not None:
        log_entry = ticket.model_dump()
        log_entry["received_at"] = datetime.now(timezone.utc)
        try:
            mongo_db["integration_logs"].insert_one(log_entry)
        except Exception as e:
            logger.warning("Erro ao gravar log no Mongo: %s", e)

    # 2. Persistencia no Postgres
    db_ticket = models.Ticket(
        external_id=ticket.external_id,
        source=ticket.source,
        customer_name=ticket.customer_name,
        description=ticket.description,
        status="new",
    )
    db.add(db_ticket)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409, detail="Ja existe um ticket com esse external_id"
        )
    db.refresh(db_ticket)
    return db_ticket


@app.get("/tickets/", response_model=list[schemas.TicketResponse], tags=["Atendimento"])
def list_tickets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    limit = max(1, min(limit, 500))
    return (
        db.query(models.Ticket)
        .order_by(models.Ticket.id.desc())
        .offset(max(skip, 0))
        .limit(limit)
        .all()
    )


@app.patch(
    "/tickets/{ticket_id}",
    response_model=schemas.TicketResponse,
    tags=["Atendimento"],
    dependencies=[Depends(require_api_key)],
)
def update_ticket_status(
    ticket_id: int, body: schemas.TicketStatusUpdate, db: Session = Depends(get_db)
):
    ticket = db.get(models.Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket nao encontrado")
    ticket.status = body.status
    db.commit()
    db.refresh(ticket)
    return ticket
