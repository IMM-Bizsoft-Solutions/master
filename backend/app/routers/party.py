from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import Optional
from uuid import UUID
from app.core.database import get_db
from app.core.deps import get_current_user, require_permission
from app.core.feature_codes import FEATURE_CUSTOMER
from app.schemas.party import PartyCreate, PartyUpdate
from app.schemas.response import AppResponse, Status
from app.services.party_service import PartyService

router = APIRouter(prefix="/api/parties", tags=["Party"])


@router.get("")
def get_parties(
    skip: int = 0,
    limit: int = 100,
    key_group: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "view")),
):
    data, status_val, message = PartyService.get_all(db, skip, limit, key_group)
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.get("/{party_id}")
def get_party(
    party_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "view")),
):
    data, status_val, message = PartyService.get_by_id(db, party_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.post("", status_code=201)
def create_party(
    party: PartyCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "write")),
):
    data, status_val, message = PartyService.create(db, party)
    status_code = 400 if status_val == Status.ERROR else 201
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.put("/{party_id}")
def update_party(
    party_id: UUID,
    party: PartyUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "write")),
):
    data, status_val, message = PartyService.update(db, party_id, party)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.patch("/{party_id}/active")
def update_party_active(
    party_id: UUID,
    active: str = Query(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "write")),
):
    data, status_val, message = PartyService.update_active(db, party_id, active)
    status_code = 400 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.delete("/{party_id}")
def delete_party(
    party_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_CUSTOMER, "delete")),
):
    _, status_val, message = PartyService.delete(db, party_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=None
        ).model_dump(),
        status_code=status_code,
    )
