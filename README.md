# 🚀 BCR Integration Hub (Mini-CX)

> Um sistema Full Stack projetado para simular o ecossistema de atendimento ao cliente (CX), demonstrando a integração entre múltiplos canais de vendas (Marketplaces), bancos relacionais/não-relacionais e uma interface baseada no Design System da Zendesk.

![CI](https://github.com/Matheus904-12/cx-integration-lab/actions/workflows/ci.yml/badge.svg)
![Zendesk Garden](https://img.shields.io/badge/UI-Zendesk%20Garden-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009485)
![Postgres+Mongo](https://img.shields.io/badge/DB-Postgres%20%7C%20Mongo-lightgrey)

## 🌐 Acesso ao Projeto (Live)

* **Frontend (Aplicação):** [https://cx-integration-lab.vercel.app](https://cx-integration-lab.vercel.app)
* **Backend (Documentação/Swagger):** [https://cx-lab.zeabur.app/docs](https://cx-lab.zeabur.app/docs)

---

## 🎯 Objetivo do Projeto
Demonstrar competência na stack técnica da **BCR.CX**, focando em:
1.  **Arquitetura Híbrida de Dados:** Uso simultâneo de SQL (Postgres) para dados transacionais e NoSQL (MongoDB) para auditoria de logs brutos.
2.  **Integração de Sistemas:** Simulação de um *Channel Framework* que recebe webhooks de e-commerce.
3.  **Frontend Profissional:** Utilização do **Zendesk Garden** (React) para criar interfaces consistentes com o ambiente de trabalho dos agentes.

## 🛠️ Stack Tecnológica

### Backend (Python)
-   **Framework:** FastAPI (Python 3.11+) para alta performance e tipagem forte.
-   **ORM:** SQLAlchemy (Gerenciamento do Postgres/Neon).
-   **Driver NoSQL:** PyMongo (Conexão com MongoDB Atlas).
-   **Schema Validation:** Pydantic (Garantia de integridade dos dados de entrada).
-   **Deploy:** Zeabur (Docker Container).

### Frontend (React)
-   **Core:** React 18 + Vite + TypeScript.
-   **Design System:** `@zendeskgarden` (Componentes oficiais da Zendesk).
-   **Estilização:** Styled-components.
-   **Deploy:** Vercel.

### Infraestrutura & Banco de Dados
-   **PostgreSQL (Neon.tech):** Armazena os Tickets estruturados (Status, IDs, Cliente).
-   **MongoDB (Atlas):** Armazena o JSON bruto (`payload`) de cada requisição para fins de log e auditoria (padrão *Dual Write*).

---

## 🚀 Deploy em produção

> O Zeabur pausou os clusters compartilhados em dezembro de 2026, então a API passou a rodar na **Vercel** (FastAPI sem configuração extra).

**Backend (Vercel):** crie um projeto novo importando este repositório, com **Root Directory = `backend`** (a Vercel detecta o FastAPI em `main.py`). Variáveis de ambiente:

| Variável | Obrigatória | Para quê |
|---|---|---|
| `DATABASE_URL` | sim | String do PostgreSQL (Neon). Sem ela a API não sobe e o log diz o motivo. |
| `MONGO_URI` | não | MongoDB Atlas, para os logs de auditoria. |
| `ALLOWED_ORIGINS` | recomendado | Origens permitidas no CORS, separadas por vírgula (a URL do front). |
| `INGEST_API_KEY` | recomendado | Se definida, `POST` e `PATCH` exigem o header `X-API-Key`. |

Depois do deploy, abra `/health`: deve responder `{"api":"ok","postgres":"ok",...}`.

**Frontend (Vercel):** raiz `frontend/`. Variáveis: `VITE_API_URL` (URL pública da API) e, se usar chave, `VITE_API_KEY`. Atenção: variáveis `VITE_*` ficam visíveis no navegador, então a chave serve para a demo, não como segredo forte. Após mudar a variável, faça um redeploy do front.

**Outras hospedagens:** o `backend/Dockerfile` roda em qualquer serviço de contêiner (Render, Koyeb, Fly.io). Defina `PORT` e configure o health check em `GET /health`.

**Testes:** `cd backend && pip install -r requirements-dev.txt && pytest`.

---

## ⚡ Como Rodar Localmente

Pré-requisitos: Node.js, Python 3.10+ e Git.

### 1. Configurando o Backend
```bash
cd backend
# Criar ambiente virtual
python -m venv venv

# Ativar ambiente (Windows)
.\venv\Scripts\activate
# Ou Mac/Linux: source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Configurar variáveis de ambiente (.env)
# Crie um arquivo .env na pasta backend com:
# DATABASE_URL=sua_string_postgres_neon
# MONGO_URI=sua_string_mongo_atlas

# Rodar servidor
uvicorn main:app --reload
