from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    user_name: Optional[str] = None
    useremail: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    mobile: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    user_id: str
    confirm_password: str


class PermissionItem(BaseModel):
    module: str
    module_order: int
    feature: str
    feature_code: str
    feature_url: str
    view: bool
    write: bool
    delete: bool


class UserInfo(BaseModel):
    id: UUID
    user_name: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    user_email: Optional[str] = None
    user_type: Optional[str] = None


class LoginData(BaseModel):
    user: UserInfo
    access_token: str
    token_type: str = "Bearer"
    expires_in: int
    permissions: list[PermissionItem] = []


class LoginResponse(BaseModel):
    status: str
    message: str
    result: Optional[LoginData] = None


class SimpleResponse(BaseModel):
    status: str
    message: str
    result: Optional[str] = None
