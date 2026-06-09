from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
from uuid import UUID
from decimal import Decimal


class LedgerBase(BaseModel):
    name: Optional[str] = Field(None, max_length=50)
    ledger_group_id: Optional[UUID] = None
    balance_type: Optional[str] = Field(None, max_length=2)
    opening_balance: Optional[Decimal] = None
    opening_balance_date: Optional[date] = None
    description: Optional[str] = None
    active: str = "Y"
    created_by: Optional[int] = None
    modified_by: Optional[int] = None
    is_system: str = "N"


class LedgerCreate(LedgerBase):
    pass


class LedgerUpdate(LedgerBase):
    pass


class LedgerResponse(LedgerBase):
    id: UUID
    created_date: Optional[datetime] = None
    modified_date: Optional[datetime] = None

    class Config:
        from_attributes = True
