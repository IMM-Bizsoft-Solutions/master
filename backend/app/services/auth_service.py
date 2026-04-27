from sqlalchemy.orm import Session
from app.models.user_master import UserMaster
from app.models.auth import CustomerSignup, UserAttr, UserLoginAudit
from app.schemas.auth import (
    LoginRequest,
    LoginData,
    UserInfo,
    SignupRequest,
    ResetPasswordRequest,
)
from app.core.security import verify_password, create_access_token, get_password_hash
from typing import Optional
from uuid import uuid4, UUID
from datetime import datetime, timedelta
import re
from fastapi import HTTPException, status


class AuthService:
    @staticmethod
    def signup(db: Session, signup_data: SignupRequest):
        email_in_user_master = (
            db.query(UserMaster)
            .filter(UserMaster.user_email == signup_data.useremail)
            .first()
        )
        email_in_customer = (
            db.query(CustomerSignup)
            .filter(CustomerSignup.useremail == signup_data.useremail)
            .first()
        )
        if email_in_user_master or email_in_customer:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Your Mail-id is existing",
            )

        if signup_data.mobile:
            mobile_in_user_master = (
                db.query(UserMaster)
                .filter(UserMaster.user_state == signup_data.mobile)
                .first()
            )
            mobile_in_customer = (
                db.query(CustomerSignup)
                .filter(CustomerSignup.mobile == signup_data.mobile)
                .first()
            )
            if mobile_in_user_master or mobile_in_customer:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Your Mobile number is existing",
                )

        customer = CustomerSignup(
            id=uuid4(),
            user_name=signup_data.user_name,
            useremail=signup_data.useremail,
            first_name=signup_data.first_name,
            last_name=signup_data.last_name,
            mobile=signup_data.mobile,
            active="Y",
        )
        db.add(customer)
        db.commit()
        return customer

    @staticmethod
    def login(db: Session, login_data: LoginRequest) -> LoginData:
        user = None
        source = None

        user_master = (
            db.query(UserMaster)
            .filter(
                (UserMaster.user_email == login_data.email)
                | (UserMaster.user_name == login_data.email)
            )
            .first()
        )

        if user_master:
            user = user_master
            source = "user_master"
        else:
            customer_signup = (
                db.query(CustomerSignup)
                .filter(
                    (CustomerSignup.useremail == login_data.email)
                    | (CustomerSignup.user_name == login_data.email)
                )
                .first()
            )
            if customer_signup:
                user = customer_signup
                source = "customer_signup"

        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid mail id",
            )

        user_attr = (
            db.query(UserAttr)
            .filter(
                UserAttr.user_id == user.id,
                UserAttr.attr_name == "PWD",
            )
            .first()
        )

        if not user_attr or not verify_password(
            login_data.password, user_attr.attr_value
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
            )

        AuthService._log_login(db, user.id)

        user_info = UserInfo(
            id=user.id,
            user_name=user.user_name,
            first_name=user.first_name,
            last_name=user.last_name,
            user_email=getattr(user, "user_email", None)
            or getattr(user, "useremail", None),
            user_type=getattr(user, "user_type", None),
        )

        access_token = create_access_token(
            data={
                "sub": user_info.user_email,
                "user_id": str(user_info.id),
                "user_name": user_info.user_name,
            }
        )

        return LoginData(
            user=user_info,
            access_token=access_token,
            token_type="Bearer",
            expires_in=1800,
        )

    @staticmethod
    def _log_login(db: Session, user_id):
        audit = UserLoginAudit(
            id=uuid4(),
            user_id=user_id,
            log_in_date=datetime.utcnow(),
            created_date=datetime.utcnow(),
        )
        db.add(audit)
        db.commit()

    @staticmethod
    def verify_token(db: Session, user_id: str, token: str):
        user_attr = (
            db.query(UserAttr)
            .filter(
                UserAttr.user_id == UUID(user_id),
                UserAttr.attr_value == token,
                UserAttr.attr_name == "PWD_GEN",
                UserAttr.active == "Y",
            )
            .first()
        )

        if not user_attr:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid token"
            )

        elapsed = datetime.utcnow() - user_attr.created_date.replace(tzinfo=None)
        if elapsed.total_seconds() > 300:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Link has expired"
            )

        return {"status": "SUCCESS", "result": "VALID"}

    @staticmethod
    def reset_password(db: Session, user_id: str, confirm_password: str):
        password = confirm_password

        if len(password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 8 characters",
            )

        if not re.search(r"[A-Z]", password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must contain at least one uppercase letter",
            )

        if not re.search(r"[a-z]", password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must contain at least one lowercase letter",
            )

        if not re.search(r"[0-9]", password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must contain at least one number",
            )

        if not re.search(r"[!@#$%^&*]", password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must contain at least one special character (!@#$%^&*)",
            )

        db.query(UserAttr).filter(
            UserAttr.user_id == UUID(user_id),
            UserAttr.attr_name == "PWD",
            UserAttr.active == "Y",
        ).update({"active": "N"})
        db.commit()

        hashed = get_password_hash(password)

        new_attr = UserAttr(
            id=uuid4(),
            user_id=UUID(user_id),
            attr_name="PWD",
            attr_value=hashed,
            active="Y",
            created_date=datetime.utcnow(),
        )
        db.add(new_attr)
        db.commit()

        db.query(UserAttr).filter(
            UserAttr.user_id == UUID(user_id),
            UserAttr.attr_name == "PWD_GEN",
            UserAttr.active == "Y",
        ).update({"active": "N"})
        db.commit()

        return {"status": "SUCCESS", "message": "Password created successfully"}
