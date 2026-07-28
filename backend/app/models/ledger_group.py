import uuid
from sqlalchemy import Column, String, BigInteger, DateTime, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base


class LedgerGroup(Base):
    __tablename__ = "ledger_group"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50))
    parent_id = Column(UUID, nullable=True)
    key_group = Column(String(1))
    balance_type = Column(String(2))
    active = Column(String(1), default="Y")
    is_system = Column(String(1), default="N")
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )
