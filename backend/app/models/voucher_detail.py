import uuid

from sqlalchemy import (
    Column,
    String,
    BigInteger,
    DateTime,
    Numeric,
    Integer,
    ForeignKey,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class VoucherDetail(Base):
    __tablename__ = "voucher_detail"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    voucher_id = Column(
        UUID(as_uuid=True), ForeignKey("master.voucher_header.id"), nullable=False
    )
    line_no = Column(Integer, nullable=False)
    ledger_id = Column(
        UUID(as_uuid=True), ForeignKey("master.ledger.id"), nullable=False
    )
    debit_amount = Column(Numeric(18, 2))
    credit_amount = Column(Numeric(18, 2))
    remarks = Column(String(30))
    active = Column(String(1), default="Y")
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )

    voucher = relationship("VoucherHeader", back_populates="details")
