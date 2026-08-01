"""Active company resolution from the X-Company-Id header (or default company)."""

from typing import Optional
from uuid import UUID

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.company import Company


def resolve_company_id(db: Session, x_company_id: Optional[str] = None) -> Optional[UUID]:
    if x_company_id:
        try:
            cid = UUID(str(x_company_id))
        except (ValueError, TypeError):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid X-Company-Id",
            )
        exists = (
            db.query(Company)
            .filter(Company.id == cid, Company.active == "Y")
            .first()
        )
        if not exists:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found",
            )
        return cid

    default = (
        db.query(Company)
        .filter(Company.is_default == "Y", Company.active == "Y")
        .first()
    )
    if default:
        return default.id
    any_c = db.query(Company).filter(Company.active == "Y").first()
    return any_c.id if any_c else None


def get_company_id(
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None, alias="X-Company-Id"),
) -> Optional[UUID]:
    return resolve_company_id(db, x_company_id)
