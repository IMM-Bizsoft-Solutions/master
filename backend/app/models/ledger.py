from sqlalchemy import Column, Integer, String, Numeric, DateTime, Text
from sqlalchemy.sql import func
from app.core.database import Base


class LedgerMaster(Base):
    __tablename__ = "ledger_master"

    id = Column(Integer, primary_key=True, index=True)
    ledger_name = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(50))
    customer_category = Column(String(50))
    cat = Column(String(50))
    ledger_group = Column(String(50))
    gstin = Column(String(15))
    pan = Column(String(10))
    email = Column(String(100))
    mobile = Column(String(15))
    billing_address = Column(Text)
    shipping_address = Column(Text)
    credit_limit = Column(Numeric(15, 2), default=0)
    opening_balance = Column(Numeric(15, 2), default=0)
    status = Column(String(20), default="Active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
