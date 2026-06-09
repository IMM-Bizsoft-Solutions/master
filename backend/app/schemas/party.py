from pydantic import BaseModel, Field
from typing import Optional
import datetime as dt
from uuid import UUID


class NameContactInfo(BaseModel):
    title: Optional[str] = None
    first_name: str
    company_name: Optional[str] = None
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    display_name: Optional[str] = None
    email: Optional[str] = None
    mobile_number: Optional[str] = None
    fax: Optional[str] = None
    website: Optional[str] = None
    sub_customer: Optional[bool] = False
    parent_customer: Optional[str] = None
    billing_address_customer: Optional[bool] = False


class SingleAddress(BaseModel):
    address_line1: Optional[str] = None
    address_line2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    pincode: Optional[str] = None


class AddressInfo(BaseModel):
    billing_address: Optional[SingleAddress] = None
    shipping_address: Optional[SingleAddress] = None
    same_as_billing: Optional[bool] = False


class PaymentInfo(BaseModel):
    payment_method: Optional[str] = None
    terms: Optional[str] = None
    delivery_options: Optional[str] = None
    language: Optional[str] = None
    credit_limit: Optional[float] = 0
    bank_account_number: Optional[str] = None
    IFSC_code: Optional[str] = None


class AdditionalInfo(BaseModel):
    customer_type: Optional[str] = None
    taxes: Optional[str] = None
    opening_bal: Optional[float] = 0
    date: Optional[dt.date] = None
    business_id: Optional[str] = None
    billing_rate: Optional[float] = 0
    terms: Optional[str] = None
    account_number: Optional[str] = None
    expense_category: Optional[str] = None


class PartyBase(BaseModel):
    name_contact_info: NameContactInfo
    address_info: Optional[AddressInfo] = None
    payment_info: Optional[PaymentInfo] = None
    additional_info: Optional[AdditionalInfo] = None
    active: str = "Y"
    created_by: Optional[int] = None
    modified_by: Optional[int] = None
    key_group: str


class PartyCreate(PartyBase):
    pass


class PartyUpdate(PartyBase):
    pass


class PartyResponse(PartyBase):
    id: UUID
    ledger_id: Optional[UUID] = None
    created_date: Optional[dt.datetime] = None
    modified_date: Optional[dt.datetime] = None

    class Config:
        from_attributes = True
