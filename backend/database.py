import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

# --- SQL (Postgres/SQLAlchemy): dados estruturados (tickets) ---
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")
if not SQLALCHEMY_DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL nao definida. Configure a variavel de ambiente "
        "(ex.: postgresql://usuario:senha@host/banco ou sqlite:///./local.db)."
    )

# Alguns provedores entregam 'postgres://', que o SQLAlchemy 2 nao aceita.
if SQLALCHEMY_DATABASE_URL.startswith("postgres://"):
    SQLALCHEMY_DATABASE_URL = SQLALCHEMY_DATABASE_URL.replace(
        "postgres://", "postgresql://", 1
    )

is_sqlite = SQLALCHEMY_DATABASE_URL.startswith("sqlite")
connect_args = {"check_same_thread": False} if is_sqlite else {}

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args=connect_args,
    # Descarta conexoes mortas (Neon suspende o banco quando ocioso).
    pool_pre_ping=not is_sqlite,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- NoSQL (MongoDB/Pymongo): logs brutos de auditoria ---
MONGO_URI = os.getenv("MONGO_URI")

# Timeout curto: se o Mongo estiver fora, a API nao pode travar por 30s.
mongo_client = (
    MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000) if MONGO_URI else None
)
mongo_db = mongo_client["bcr_integration_lab"] if mongo_client is not None else None


def get_mongo():
    """Retorna o banco de logs do Mongo, ou None se nao configurado."""
    return mongo_db
