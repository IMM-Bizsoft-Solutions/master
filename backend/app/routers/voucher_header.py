from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import Optional
from uuid import UUID
from app.core.database import get_db
from app.schemas.voucher_header import VoucherHeaderCreate, VoucherHeaderUpdate
from app.schemas.response import AppResponse, Status
from app.services.voucher_header_service import VoucherHeaderService

router = APIRouter(prefix="/api/vouchers", tags=["Vouchers"])


@router.get("")
def get_vouchers(
    voucher_type: str = Query(
        ...,
        description="Voucher type: JOURNAL, SALES, PURCHASE, RECEIPT, PAYMENT, CONTRA",
    ),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    data, status_val, message = VoucherHeaderService.get_all(
        db, voucher_type, skip, limit
    )
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.get("/ledger/{ledger_id}")
def get_ledger_transactions(
    ledger_id: UUID,
    db: Session = Depends(get_db),
):
    data, status_val, message = VoucherHeaderService.get_ledger_transactions(
        db, ledger_id
    )
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.get("/{voucher_id}")
def get_voucher(
    voucher_id: UUID,
    db: Session = Depends(get_db),
):
    data, status_val, message = VoucherHeaderService.get_by_id(db, voucher_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.post("", status_code=201)
def create_voucher(
    voucher_type: str = Query(
        ...,
        description="Voucher type: JOURNAL, SALES, PURCHASE, RECEIPT, PAYMENT, CONTRA",
    ),
    body: VoucherHeaderCreate = None,
    db: Session = Depends(get_db),
):
    if body is None:
        body = VoucherHeaderCreate()
    result_data, status_val, message = VoucherHeaderService.create(
        db, body, voucher_type
    )
    status_code = 400 if status_val == Status.ERROR else 201
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=result_data
        ).model_dump(),
        status_code=status_code,
    )


@router.put("/{voucher_id}")
def update_voucher(
    voucher_id: UUID,
    body: VoucherHeaderUpdate,
    db: Session = Depends(get_db),
):
    result_data, status_val, message = VoucherHeaderService.update(db, voucher_id, body)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=result_data
        ).model_dump(),
        status_code=status_code,
    )


@router.patch("/{voucher_id}/post")
def post_voucher(
    voucher_id: UUID,
    db: Session = Depends(get_db),
):
    data, status_val, message = VoucherHeaderService.post_voucher(db, voucher_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.patch("/{voucher_id}/cancel")
def cancel_voucher(
    voucher_id: UUID,
    db: Session = Depends(get_db),
):
    data, status_val, message = VoucherHeaderService.cancel_voucher(db, voucher_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )
