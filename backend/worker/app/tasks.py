from .celery_app import celery_app
from .db import SessionLocal
from .models import Task, Finding, Target
from datetime import datetime
import uuid, socket, json, time

def simple_port_check(host: str, port: int, timeout: float = 1.0) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except Exception:
        return False

@celery_app.task(name="app.tasks.run_task", bind=True, acks_late=True, time_limit=60)
def run_task(self, task_id: str):
    db = SessionLocal()
    try:
        task = db.get(Task, uuid.UUID(task_id))
        if not task:
            return "missing task"
        task.status = "running"; task.started_at = datetime.utcnow()
        db.commit()

        target = db.get(Target, task.target_id)
        findings = []

        if target.kind == "db" and target.engine in ("postgres", "mysql"):
            port = target.port or (5432 if target.engine == "postgres" else 3306)
            is_open = simple_port_check(target.host, port)
            if is_open:
                findings.append(Finding(
                    task_id=task.id,
                    severity="low",
                    code=f"DB-REACHABLE-{target.engine.upper()}",
                    title=f"{target.engine.capitalize()} accesible",
                    description=f"Se detectó servicio {target.engine} escuchando en {target.host}:{port}.",
                    evidence={"host": target.host, "port": port, "engine": target.engine},
                    recommendation="Restringir acceso por firewall; exigir TLS; revisar exposición."
                ))
        elif target.kind == "vm":
            open22 = simple_port_check(target.host, 22)
            if open22:
                findings.append(Finding(
                    task_id=task.id,
                    severity="low",
                    code="VM-SSH-OPEN",
                    title="SSH accesible",
                    description=f"SSH accesible en {target.host}:22",
                    evidence={"host": target.host, "port": 22},
                    recommendation="Limitar orígenes y usar autenticación por clave."
                ))

        for f in findings:
            db.add(f)
        task.status = "done"; task.ended_at = datetime.utcnow()
        db.commit()
        return f"{len(findings)} findings"
    except Exception as e:
        task = db.get(Task, uuid.UUID(task_id))
        if task:
            task.status = "failed"; task.ended_at = datetime.utcnow()
            db.commit()
        return f"error: {e}"
    finally:
        db.close()
