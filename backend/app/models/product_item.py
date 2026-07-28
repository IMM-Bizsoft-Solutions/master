from sqlalchemy import Column, Integer, String, Numeric, DateTime, Text
from sqlalchemy.sql import func
from app.core.database import Base


class ProductItem(Base):
    __tablename__ = "product_item"

    id = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(50), unique=True, nullable=False, index=True)
    item_name = Column(String(100), unique=True, nullable=False, index=True)
    hsn_sac = Column(String(10))
    unit = Column(String(20), default="PCS")
    description = Column(Text)
    purchase_rate = Column(Numeric(15, 2))
    sale_rate = Column(Numeric(15, 2))
    gst_percent = Column(Numeric(5, 2), default=0)
    opening_stock = Column(Numeric(15, 3), default=0)
    min_stock_level = Column(Numeric(15, 3), default=0)
    max_stock_level = Column(Numeric(15, 3), default=0)
    status = Column(String(20), default="Active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
