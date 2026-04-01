from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class CustomerVendorBase(BaseModel):
    party_name: str = Field(..., max_length=100)
    category: Optional[str] = None
    gstin: Optional[str] = Field(None, max_length=15)
    pan: Optional[str] = Field(None, max_length=10)
    billing_address: Optional[str] = None
    shipping_address: Optional[str] = None
    mobile: Optional[str] = Field(None, max_length=15)
    email: Optional[EmailStr] = None
    credit_limit: Optional[Decimal] = 0
    opening_balance: Optional[Decimal] = 0
    status: str = "Active"


class CustomerVendorCreate(CustomerVendorBase):
    pass


class CustomerVendorUpdate(CustomerVendorBase):
    pass


class CustomerVendorResponse(CustomerVendorBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
