from pydantic import BaseModel, Field
from typing import Literal, Optional, List, Dict
from uuid import UUID

class Target(BaseModel):
    kind: Literal['db','vm']
    engine: Optional[Literal['postgres','mysql']] = None
    host: str
    port: Optional[int] = None
    creds: Optional[dict] = None
    meta: Optional[dict] = None

class ScanCreate(BaseModel):
    targets: List[Target]
    mode: Literal['direct','queued'] = 'queued'
    options: Optional[dict] = None

class ScanSummary(BaseModel):
    scan_id: UUID
    status: Literal['queued','running','done','failed']
    counts: Dict[str,int] = {}
    metrics: dict | None = None
