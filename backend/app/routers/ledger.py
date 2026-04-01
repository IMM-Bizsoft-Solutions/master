from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.schemas.ledger import LedgerCreate, LedgerUpdate, LedgerResponse
from app.services.ledger_service import LedgerService

router = APIRouter(prefix="/api/ledgers", tags=["Ledger"])


@router.get("", response_model=List[LedgerResponse])
def get_ledgers(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return LedgerService.get_all(db, skip, limit, status)


@router.get("/{ledger_id}", response_model=LedgerResponse)
def get_ledger(ledger_id: int, db: Session = Depends(get_db)):
    return LedgerService.get_by_id(db, ledger_id)


@router.post("", response_model=LedgerResponse, status_code=status.HTTP_201_CREATED)
def create_ledger(ledger: LedgerCreate, db: Session = Depends(get_db)):
    return LedgerService.create(db, ledger)


@router.put("/{ledger_id}", response_model=LedgerResponse)
def update_ledger(ledger_id: int, ledger: LedgerUpdate, db: Session = Depends(get_db)):
    return LedgerService.update(db, ledger_id, ledger)


@router.patch("/{ledger_id}/status", response_model=LedgerResponse)
def update_ledger_status(
    ledger_id: int, status: str = Query(...), db: Session = Depends(get_db)
):
    if status not in ["Active", "Inactive"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status value"
        )
    return LedgerService.update_status(db, ledger_id, status)


@router.delete("/{ledger_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ledger(ledger_id: int, db: Session = Depends(get_db)):
    LedgerService.delete(db, ledger_id)
    return None
