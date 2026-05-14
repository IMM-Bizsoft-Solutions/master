from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import Optional
from uuid import UUID
from app.core.database import get_db
from app.schemas.customer import CustomerCreate, CustomerUpdate
from app.schemas.response import AppResponse, Status
from app.services.customer_service import CustomerService

router = APIRouter(prefix="/api/customers", tags=["Customer"])


@router.get("")
def get_customers(
    skip: int = 0,
    limit: int = 100,
    key_group: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    data, status_val, message = CustomerService.get_all(db, skip, limit, key_group)
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.get("/{customer_id}")
def get_customer(customer_id: UUID, db: Session = Depends(get_db)):
    data, status_val, message = CustomerService.get_by_id(db, customer_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.post("", status_code=201)
def create_customer(customer: CustomerCreate, db: Session = Depends(get_db)):
    data, status_val, message = CustomerService.create(db, customer)
    status_code = 400 if status_val == Status.ERROR else 201
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.put("/{customer_id}")
def update_customer(
    customer_id: UUID, customer: CustomerUpdate, db: Session = Depends(get_db)
):
    data, status_val, message = CustomerService.update(db, customer_id, customer)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.patch("/{customer_id}/active")
def update_customer_active(
    customer_id: UUID, active: str = Query(...), db: Session = Depends(get_db)
):
    data, status_val, message = CustomerService.update_active(db, customer_id, active)
    status_code = 400 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump(),
        status_code=status_code,
    )


@router.delete("/{customer_id}")
def delete_customer(customer_id: UUID, db: Session = Depends(get_db)):
    _, status_val, message = CustomerService.delete(db, customer_id)
    status_code = 404 if status_val == Status.ERROR else 200
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=None
        ).model_dump(),
        status_code=status_code,
    )
