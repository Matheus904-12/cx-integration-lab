import os

os.environ["DATABASE_URL"] = "sqlite:///./test_api.db"
os.environ.pop("MONGO_URI", None)
os.environ.pop("INGEST_API_KEY", None)

import pytest
from fastapi.testclient import TestClient

import main
from database import Base, engine

client = TestClient(main.app)

TICKET = {
    "external_id": "ML-1",
    "source": "Mercado Livre",
    "customer_name": "Maria",
    "description": "Pedido atrasado",
}


@pytest.fixture(autouse=True)
def banco_limpo():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    main.INGEST_API_KEY = None
    yield


def test_health_ok():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["postgres"] == "ok"


def test_cria_e_lista_ticket():
    r = client.post("/tickets/", json=TICKET)
    assert r.status_code == 201
    assert r.json()["status"] == "new"
    lista = client.get("/tickets/").json()
    assert len(lista) == 1 and lista[0]["external_id"] == "ML-1"


def test_external_id_duplicado_da_409():
    client.post("/tickets/", json=TICKET)
    assert client.post("/tickets/", json=TICKET).status_code == 409


def test_entrada_invalida_da_422():
    assert client.post("/tickets/", json={**TICKET, "external_id": ""}).status_code == 422


def test_api_key_exigida_quando_configurada():
    main.INGEST_API_KEY = "segredo"
    assert client.post("/tickets/", json=TICKET).status_code == 401
    ok = client.post("/tickets/", json=TICKET, headers={"X-API-Key": "segredo"})
    assert ok.status_code == 201


def test_cors_nao_libera_origem_desconhecida():
    r = client.get("/health", headers={"Origin": "https://malicioso.example"})
    assert "access-control-allow-origin" not in r.headers


def test_atualiza_status():
    criado = client.post("/tickets/", json=TICKET).json()
    r = client.patch(f"/tickets/{criado['id']}", json={"status": "solved"})
    assert r.status_code == 200 and r.json()["status"] == "solved"


def test_status_invalido_da_422_e_inexistente_da_404():
    criado = client.post("/tickets/", json=TICKET).json()
    assert client.patch(f"/tickets/{criado['id']}", json={"status": "xyz"}).status_code == 422
    assert client.patch("/tickets/9999", json={"status": "open"}).status_code == 404
