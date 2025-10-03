from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import httpx, uuid

from .config import settings
from .db import Base, engine, SessionLocal
from .models import Scan, Task, Target as TargetModel, Finding
from .schemas import ScanCreate, ScanSummary
from .celery_client import celery_app

app = FastAPI(title="SecScan Gateway", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

Base.metadata.create_all(engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/scan/db", response_model=ScanSummary)
def scan_db(req: ScanCreate, db: Session = Depends(get_db)):
    scan = Scan(status="queued", mode=req.mode, scope=req.model_dump())
    db.add(scan)
    db.commit(); db.refresh(scan)
    for t in req.targets:
        target = TargetModel(kind=t.kind, engine=t.engine, host=t.host, port=t.port, meta=t.meta)
        db.add(target); db.commit(); db.refresh(target)
        task = Task(scan_id=scan.id, target_id=target.id, checker=f"{t.kind}.{t.engine or 'generic'}", status="queued")
        db.add(task); db.commit(); db.refresh(task)
        celery_app.send_task("app.tasks.run_task", args=[str(task.id)])
    return ScanSummary(scan_id=scan.id, status="queued", counts={}, metrics={})

@app.get("/scans/{scan_id}")
def get_scan(scan_id: str, db: Session = Depends(get_db)):
    scan = db.get(Scan, uuid.UUID(scan_id))
    if not scan:
        raise HTTPException(404, "scan not found")
    tasks = db.query(Task).filter(Task.scan_id==scan.id).all()
    findings = db.query(Finding).join(Task, Finding.task_id==Task.id).filter(Task.scan_id==scan.id).all()
    counts = {}
    for f in findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    return {
        "scan": {"id": str(scan.id), "status": scan.status, "mode": scan.mode, "created_at": scan.created_at},
        "tasks": [{"id": str(t.id), "checker": t.checker, "status": t.status} for t in tasks],
        "findings": [{"id": str(f.id), "severity": f.severity, "title": f.title} for f in findings],
        "counts": counts
    }
