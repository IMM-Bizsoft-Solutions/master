import uuid
from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, LargeBinary
from sqlalchemy import Uuid as UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class DocumentVault(Base):
    __tablename__ = "document_vault"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(UUID(as_uuid=True), ForeignKey("master.company.id"), index=True, nullable=False)
    file_name = Column(String(255), nullable=False)
    mime_type = Column(String(100))
    file_size = Column(Integer)
    storage_path = Column(String(500))
    doc_type = Column(String(50), default="UNKNOWN")  # SALES_INVOICE, PURCHASE_BILL, RECEIPT, PAYMENT, BANK_STMT, JOURNAL, etc.
    doc_category = Column(String(30), default="UNKNOWN")  # EXTRACT_CREATE, OPTIONAL, REFERENCE
    status = Column(String(20), default="UPLOADED")  # UPLOADED, EXTRACTED, REVIEWED, POSTED, FAILED
    confidence = Column(Float, default=0.0)
    uploaded_by = Column(String(100))
    error_message = Column(Text, nullable=True)
    active = Column(String(1), default="Y")
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())

    extractions = relationship("DocumentExtraction", back_populates="document", cascade="all, delete-orphan")


class DocumentExtraction(Base):
    __tablename__ = "document_extraction"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    document_id = Column(UUID(as_uuid=True), ForeignKey("master.document_vault.id", ondelete="CASCADE"), index=True, nullable=False)
    company_id = Column(UUID(as_uuid=True), index=True)
    raw_markdown = Column(Text)
    raw_json = Column(Text)  # JSON string of DoclingDocument export
    tables_json = Column(Text)  # JSON string of tables
    extracted_fields = Column(Text)  # JSON string of normalized fields for autofill
    validation_errors = Column(Text)  # JSON string of {field: error}
    page_count = Column(Integer, default=0)
    processing_time_ms = Column(Integer, default=0)
    docling_version = Column(String(20))
    active = Column(String(1), default="Y")
    created_date = Column(DateTime(timezone=True), default=func.now())

    document = relationship("DocumentVault", back_populates="extractions")
