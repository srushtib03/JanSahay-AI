import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.core.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    government_level = Column(String(50), nullable=False)  # Central | State
    state = Column(String(100), nullable=True)             # e.g., Maharashtra, or None for Central
    category = Column(String(100), nullable=False)         # Agriculture, Education, Housing
    target_audience = Column(String(255), nullable=False)
    short_description = Column(Text, nullable=False)
    official_portal_url = Column(String(500), nullable=True)

    # Safety flags: rule engine only trusts rules when verified_current & manual_review_required=False
    verification_status = Column(String(50), default="pending_review", nullable=False)
    manual_review_required = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    sources = relationship("SourceDocument", back_populates="scheme", cascade="all, delete-orphan")
    evidence = relationship("SchemeEvidence", back_populates="scheme", cascade="all, delete-orphan")
    rules = relationship("EligibilityRule", back_populates="scheme", cascade="all, delete-orphan")


class SourceDocument(Base):
    __tablename__ = "source_documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scheme_id = Column(UUID(as_uuid=True), ForeignKey("schemes.id"), nullable=False)
    title = Column(String(300), nullable=False)
    source_url = Column(String(500), nullable=False)
    document_type = Column(String(50), default="pdf")      # pdf | webpage
    effective_date = Column(String(50), nullable=True)
    approval_status = Column(String(50), default="pending_review", nullable=False)
    ingested_at = Column(DateTime(timezone=True), default=utcnow)

    scheme = relationship("Scheme", back_populates="sources")
    evidence_items = relationship("SchemeEvidence", back_populates="source")


class SchemeEvidence(Base):
    __tablename__ = "scheme_evidence"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scheme_id = Column(UUID(as_uuid=True), ForeignKey("schemes.id"), nullable=False)
    source_id = Column(UUID(as_uuid=True), ForeignKey("source_documents.id"), nullable=False)
    fact_type = Column(String(50), nullable=False)         # benefit | eligibility | exclusion | document | step
    quote = Column(Text, nullable=False)
    page_number = Column(Integer, nullable=True)
    approval_status = Column(String(50), default="pending_review", nullable=False)
    embedding = Column(Vector(768), nullable=True)         # Gemini text-embedding-004 dimension
    created_at = Column(DateTime(timezone=True), default=utcnow)

    scheme = relationship("Scheme", back_populates="evidence")
    source = relationship("SourceDocument", back_populates="evidence_items")


class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scheme_id = Column(UUID(as_uuid=True), ForeignKey("schemes.id"), nullable=False)
    field_path = Column(String(120), nullable=False)       # e.g., "state", "is_farmer", "annual_income"
    operator = Column(String(50), nullable=False)          # equals, in, less_than_or_equal, exists, etc.
    expected_value = Column(JSONB, nullable=False)
    is_exclusion = Column(Boolean, default=False, nullable=False)
    description = Column(String(300), nullable=True)

    scheme = relationship("Scheme", back_populates="rules")