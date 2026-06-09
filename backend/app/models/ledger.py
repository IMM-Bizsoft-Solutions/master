import uuid

from sqlalchemy import (
    Column,
    String,
    BigInteger,
    DateTime,
    Date,
    Numeric,
    Text,
    ForeignKey,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base


class Ledger(Base):
    __tablename__ = "ledger"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50))
    ledger_group_id = Column(UUID, ForeignKey("master.ledger_group.id"), nullable=True)
    balance_type = Column(String(2))
    opening_balance = Column(Numeric)
    opening_balance_date = Column(Date)
    description = Column(Text)
    active = Column(String(1), default="Y")
    is_system = Column(String(1), default="N")
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )
