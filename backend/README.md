# SecScan Microservices (Starter)

Minimal scaffold with Python microservices:
- gateway (FastAPI): REST API, orchestrates scans and persists metadata in Postgres.
- worker (Celery): executes scan tasks (dummy checkers here).
- ml_service (FastAPI): stubs for classify, severity, and RAG-like assist.
- reporting (FastAPI): placeholder report renderer.
- postgres + redis via docker-compose.

## Quickstart

1) Copy `.env.example` to `.env` and adjust values if needed.
2) `docker compose up --build` 
3) Visit http://localhost:8000/docs (gateway), http://localhost:9000/docs (ml), http://localhost:9100/docs (reporting).

This is a starter; replace dummy logic in worker and ml_service with real checkers and models.
