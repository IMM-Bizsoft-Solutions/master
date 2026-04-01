from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


class LedgerBase(BaseModel):
    ledger_name: str = Field(..., max_length=100)
    category: Optional[str] = None
    ledger_group: Optional[str] = None
    gstin: Optional[str] = Field(None, max_length=15)
    pan: Optional[str] = Field(None, max_length=10)
    email: Optional[EmailStr] = None
    mobile: Optional[str] = Field(None, max_length=15)
    opening_balance: Optional[Decimal] = 0
    status: str = "Active"


class LedgerCreate(LedgerBase):
    pass


class LedgerUpdate(LedgerBase):
    pass


class LedgerResponse(LedgerBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
