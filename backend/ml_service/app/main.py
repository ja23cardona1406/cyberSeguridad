from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional, Literal

app = FastAPI(title="SecScan ML Service", version="0.1.0")

class Finding(BaseModel):
    checker: str
    title: str
    description: str
    evidence: dict

class ClassifyReq(BaseModel):
    finding: Finding
    context: dict | None = None

class SeverityReq(BaseModel):
    finding: Finding
    context: dict | None = None

class AssistReq(BaseModel):
    query: str
    scan_id: Optional[str] = None
    finding_id: Optional[str] = None
    profile: Literal["technical","executive"] = "technical"
    language: Literal["es","en"] = "es"

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/classify")
def classify(req: ClassifyReq):
    label = "NetworkExposure" if "SSH" in req.finding.title.upper() else "Misconfiguration"
    return {"label": label, "confidence": 0.72}

@app.post("/severity")
def severity(req: SeverityReq):
    score = 0.3 if "accesible" in req.finding.title.lower() else 0.6
    band = "low" if score < 0.4 else ("medium" if score < 0.7 else "high")
    return {"score": score, "band": band}

@app.post("/assist")
def assist(req: AssistReq):
    answer = ("Para mitigar, limite el acceso por firewall, habilite TLS y aplique autenticación robusta. "
              "Revise configuraciones de red y políticas de acceso, y monitorice intentos de conexión.")
    sources = [{"type":"kb","id":"kb:default-hardening"}, {"type":"guideline","id":"cis:linux:ssh"}]
    return {"answer": answer, "sources": sources}
