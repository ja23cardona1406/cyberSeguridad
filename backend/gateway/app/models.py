from sqlalchemy import Column, String, Integer, Text, ForeignKey, JSON, DateTime, CheckConstraint, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from .db import Base

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(Text, unique=True, nullable=False)
    name = Column(Text)
    role = Column(Text, nullable=False)
    api_key_hash = Column(Text)
    password_hash = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    disabled = Column(Boolean, default=False)

class Target(Base):
    __tablename__ = "targets"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    kind = Column(Text, nullable=False)
    engine = Column(Text)
    host = Column(Text, nullable=False)
    port = Column(Integer)
    meta = Column(JSON)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Scan(Base):
    __tablename__ = "scans"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    scope = Column(JSON)
    status = Column(Text, nullable=False)
    mode = Column(Text, nullable=False)
    metrics = Column(JSON)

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

class Artifact(Base):
    __tablename__ = "artifacts"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    task_id = Column(UUID(as_uuid=True), ForeignKey("tasks.id"))
    type = Column(Text)
    uri = Column(Text, nullable=False)
    sha256 = Column(Text)

class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True, autoincrement=True)
    actor_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    action = Column(Text)
    resource = Column(Text)
    resource_id = Column(Text)
    ip = Column(Text)
    ts = Column(DateTime(timezone=True), server_default=func.now())
    details = Column(JSON)
