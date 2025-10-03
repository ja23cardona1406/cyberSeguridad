from sqlalchemy import Column, String, Integer, Text, ForeignKey, JSON, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from .db import Base

class Task(Base):
    __tablename__ = "tasks"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scans.id"))
    target_id = Column(UUID(as_uuid=True), ForeignKey("targets.id"))
    checker = Column(Text, nullable=False)
    status = Column(Text, nullable=False)
    started_at = Column(DateTime(timezone=True))
    ended_at = Column(DateTime(timezone=True))
    metrics = Column(JSON)
    log_path = Column(Text)

class Finding(Base):
    __tablename__ = "findings"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    task_id = Column(UUID(as_uuid=True), ForeignKey("tasks.id"))
    severity = Column(Text, nullable=False)
    code = Column(Text)
    title = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    evidence = Column(JSON)
    recommendation = Column(Text)
    classifier_label = Column(Text)
    regressor_score = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Target(Base):
    __tablename__ = "targets"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    kind = Column(Text, nullable=False)
    engine = Column(Text)
    host = Column(Text, nullable=False)
    port = Column(Integer)
    meta = Column(JSON)
