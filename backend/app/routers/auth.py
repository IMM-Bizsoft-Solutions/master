from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    SignupRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    SimpleResponse,
)
from app.services.auth_service import AuthService
from app.services.email_service import EmailService

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=LoginResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    try:
        result = AuthService.login(db, login_data)
        return LoginResponse(
            status="SUCCESS",
            message="Login successful",
            result=result,
        )
    except HTTPException as e:
        detail = e.detail
        if detail == "Invalid mail id":
            return LoginResponse(
                status="ERROR",
                message="Invalid mail id",
                result=None,
            )
        elif detail == "Invalid credentials":
            return LoginResponse(
                status="ERROR",
                message="Invalid credentials",
                result=None,
            )
        raise e


@router.post("/signup", response_model=LoginResponse)
def signup(signup_data: SignupRequest, db: Session = Depends(get_db)):
    try:
        AuthService.signup(db, signup_data)
        return LoginResponse(
            status="SUCCESS",
            message="Successfully signup",
            result=None,
        )
    except HTTPException as e:
        detail = e.detail
        if detail == "Your Mail-id is existing":
            return LoginResponse(
                status="ERROR",
                message="Your Mail-id is existing",
                result=None,
            )
        elif detail == "Your Mobile number is existing":
            return LoginResponse(
                status="ERROR",
                message="Your Mobile number is existing",
                result=None,
            )
        raise e


@router.post("/send-password-email", response_model=SimpleResponse)
def send_password_email(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    try:
        result = EmailService.send_password_setup_email(db, request.email)
        return SimpleResponse(
            status="SUCCESS",
            message="Password setup email sent",
            result=result.get("reset_link"),
        )
    except HTTPException as e:
        detail = e.detail
        if detail == "Email not found":
            return SimpleResponse(
                status="ERROR",
                message="Email not found",
                result=None,
            )
        elif "Failed to send email" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Failed to send email",
                result=None,
            )
        raise e


@router.get("/verify-token", response_model=SimpleResponse)
def verify_token(
    user_id: str = Query(...), token: str = Query(...), db: Session = Depends(get_db)
):
    try:
        result = AuthService.verify_token(db, user_id, token)
        return SimpleResponse(
            status="SUCCESS",
            message="Token valid",
            result=result["result"],
        )
    except HTTPException as e:
        detail = e.detail
        if detail == "Invalid token":
            return SimpleResponse(
                status="ERROR",
                message="Invalid token",
                result=None,
            )
        elif detail == "Link has expired":
            return SimpleResponse(
                status="ERROR",
                message="Link has expired",
                result=None,
            )
        raise e


@router.post("/reset-password", response_model=SimpleResponse)
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    try:
        result = AuthService.reset_password(
            db, request.user_id, request.confirm_password
        )
        return SimpleResponse(
            status="SUCCESS",
            message="Password created successfully",
            result=None,
        )
    except HTTPException as e:
        detail = e.detail
        if "at least 8 characters" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Password must be at least 8 characters",
                result=None,
            )
        elif "uppercase" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Password must contain at least one uppercase letter",
                result=None,
            )
        elif "lowercase" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Password must contain at least one lowercase letter",
                result=None,
            )
        elif "number" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Password must contain at least one number",
                result=None,
            )
        elif "special character" in detail:
            return SimpleResponse(
                status="ERROR",
                message="Password must contain at least one special character (!@#$%^&*)",
                result=None,
            )
        raise e


@router.post("/logout")
def logout(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    _, status_val, message = AuthService.logout(db, current_user.id)
    return {"status": status_val, "message": message}


@router.get("/permissions")
def get_permissions(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    permissions = AuthService.get_user_permissions(db, current_user.id)
    return {"status": "SUCCESS", "result": permissions}
