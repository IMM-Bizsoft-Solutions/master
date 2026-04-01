from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.schemas.customer_vendor import (
    CustomerVendorCreate,
    CustomerVendorUpdate,
    CustomerVendorResponse,
)
from app.services.customer_vendor_service import CustomerVendorService

router = APIRouter(prefix="/api/parties", tags=["Customer/Vendor"])


@router.get("", response_model=List[CustomerVendorResponse])
def get_parties(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return CustomerVendorService.get_all(db, skip, limit, status, category)


@router.get("/{party_id}", response_model=CustomerVendorResponse)
def get_party(party_id: int, db: Session = Depends(get_db)):
    return CustomerVendorService.get_by_id(db, party_id)


@router.post(
    "", response_model=CustomerVendorResponse, status_code=status.HTTP_201_CREATED
)
def create_party(party: CustomerVendorCreate, db: Session = Depends(get_db)):
    return CustomerVendorService.create(db, party)


@router.put("/{party_id}", response_model=CustomerVendorResponse)
def update_party(
    party_id: int, party: CustomerVendorUpdate, db: Session = Depends(get_db)
):
    return CustomerVendorService.update(db, party_id, party)


@router.patch("/{party_id}/status", response_model=CustomerVendorResponse)
def update_party_status(
    party_id: int, status: str = Query(...), db: Session = Depends(get_db)
):
    if status not in ["Active", "Inactive"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status value"
        )
    return CustomerVendorService.update_status(db, party_id, status)


@router.delete("/{party_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_party(party_id: int, db: Session = Depends(get_db)):
    CustomerVendorService.delete(db, party_id)
    return None
