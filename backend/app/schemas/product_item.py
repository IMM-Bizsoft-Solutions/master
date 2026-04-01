from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class ProductItemBase(BaseModel):
    item_code: str = Field(..., max_length=50)
    item_name: str = Field(..., max_length=100)
    hsn_sac: Optional[str] = Field(None, max_length=10)
    unit: Optional[str] = "PCS"
    description: Optional[str] = None
    purchase_rate: Optional[Decimal] = None
    sale_rate: Optional[Decimal] = None
    gst_percent: Optional[Decimal] = 0
    opening_stock: Optional[Decimal] = 0
    min_stock_level: Optional[Decimal] = 0
    max_stock_level: Optional[Decimal] = 0
    status: str = "Active"


class ProductItemCreate(ProductItemBase):
    pass


class ProductItemUpdate(ProductItemBase):
    pass


class ProductItemResponse(ProductItemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
