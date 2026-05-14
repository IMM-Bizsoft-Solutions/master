from sqlalchemy import Column, String, BigInteger, DateTime, text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from app.core.database import Base


class Customer(Base):
    __tablename__ = "customer"

    id = Column(
        UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()")
    )
    name_contact_info = Column(JSONB)
    address_info = Column(JSONB)
    payment_info = Column(JSONB)
    additional_info = Column(JSONB)
    active = Column(String(1), default="Y")
    created_by = Column(BigInteger)
    modified_by = Column(BigInteger)
    created_date = Column(DateTime(timezone=True), default=func.now())
    modified_date = Column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )
    key_group = Column(String(1))
