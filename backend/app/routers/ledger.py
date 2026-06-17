from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import Optional
from uuid import UUID
from app.core.database import get_db
from app.core.deps import get_current_user, require_permission
from app.core.feature_codes import FEATURE_LEDGER
from app.schemas.ledger import LedgerCreate, LedgerUpdate
from app.schemas.response import AppResponse, Status
from app.services.ledger_service import LedgerService

router = APIRouter(prefix="/api/ledgers", tags=["Ledger"])


@router.get("")
def get_ledgers(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "view")),
):
    data, status_val, message = LedgerService.get_all(db, skip, limit)
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.get("/{ledger_id}")
def get_ledger(
    ledger_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "view")),
):
    data, status_val, message = LedgerService.get_by_id(db, ledger_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.post("", status_code=201)
def create_ledger(
    ledger: LedgerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "write")),
):
    data, status_val, message = LedgerService.create(db, ledger)
    status_code = 400 if status_val == Status.ERROR else 201
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.put("/{ledger_id}")
def update_ledger(
    ledger_id: UUID,
    ledger: LedgerUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "write")),
):
    data, status_val, message = LedgerService.update(db, ledger_id, ledger)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.patch("/{ledger_id}/active")
def update_ledger_active(
    ledger_id: UUID,
    active: str = Query(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "write")),
):
    data, status_val, message = LedgerService.update_active(db, ledger_id, active)
    status_code = 400 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.delete("/{ledger_id}")
def delete_ledger(
    ledger_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_LEDGER, "delete")),
):
    _, status_val, message = LedgerService.delete(db, ledger_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=None
        ).model_dump(),
        status_code=status_code,
    )
