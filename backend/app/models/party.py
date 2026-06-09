import uuid

from sqlalchemy import Column, String, BigInteger, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from app.core.database import Base


class Party(Base):
    __tablename__ = "party"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name_contact_info = Column(JSONB)
    address_info = Column(JSONB)
    payment_info = Column(JSONB)
    additional_info = Column(JSONB)
    active = Column(String(1), default="Y")
    ledger_id = Column(
        UUID(as_uuid=True), ForeignKey("master.ledger.id"), nullable=True
    )
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )
    key_group = Column(String(1))
