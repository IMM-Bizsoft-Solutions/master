import uuid

from sqlalchemy import (
    Column,
    String,
    BigInteger,
    DateTime,
    Date,
    Numeric,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class VoucherHeader(Base):
    __tablename__ = "voucher_header"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    voucher_no = Column(String(50))
    voucher_type = Column(String(10))
    voucher_date = Column(Date)
    reference_no = Column(String(50))
    narration = Column(String(50))
    voucher_status = Column(String(15), default="DRAFT")
    total_debit = Column(Numeric(18, 2))
    total_credit = Column(Numeric(18, 2))
    active = Column(String(1), default="Y")
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )

    details = relationship(
        "VoucherDetail", back_populates="voucher", cascade="all, delete-orphan"
    )
