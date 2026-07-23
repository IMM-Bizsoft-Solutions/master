from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
from uuid import UUID
from decimal import Decimal

from app.schemas.voucher_detail import VoucherDetailBase, VoucherDetailResponse


class VoucherHeaderBase(BaseModel):
    voucher_no: Optional[str] = Field(None, max_length=50)
    voucher_type: Optional[str] = Field(None, max_length=10)
    voucher_date: Optional[date] = None
    reference_no: Optional[str] = Field(None, max_length=50)
    narration: Optional[str] = Field(None, max_length=50)
    voucher_status: Optional[str] = Field(None, max_length=15)
    total_debit: Optional[Decimal] = None
    total_credit: Optional[Decimal] = None
    active: str = "Y"
    created_by: Optional[str] = None
    modified_by: Optional[str] = None


class VoucherHeaderCreate(VoucherHeaderBase):
    details: list[VoucherDetailBase] = []


class VoucherHeaderUpdate(VoucherHeaderBase):
    details: Optional[list[VoucherDetailBase]] = None


class VoucherHeaderResponse(VoucherHeaderBase):
    id: UUID
    created_date: Optional[datetime] = None
    modified_date: Optional[datetime] = None
    details: list[VoucherDetailResponse] = []

    class Config:
        from_attributes = True
