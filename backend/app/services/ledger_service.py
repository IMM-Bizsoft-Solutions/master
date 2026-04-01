from sqlalchemy.orm import Session
from app.models.ledger import LedgerMaster
from app.schemas.ledger import LedgerCreate, LedgerUpdate
from fastapi import HTTPException, status
from typing import List, Optional


class LedgerService:
    @staticmethod
    def get_all(
        db: Session, skip: int = 0, limit: int = 100, status: Optional[str] = None
    ) -> List[LedgerMaster]:
        query = db.query(LedgerMaster)
        if status:
            query = query.filter(LedgerMaster.status == status)
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_by_id(db: Session, ledger_id: int) -> LedgerMaster:
        ledger = db.query(LedgerMaster).filter(LedgerMaster.id == ledger_id).first()
        if not ledger:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Ledger not found"
            )
        return ledger

    @staticmethod
    def get_by_name(db: Session, ledger_name: str) -> Optional[LedgerMaster]:
        return (
            db.query(LedgerMaster)
            .filter(LedgerMaster.ledger_name == ledger_name)
            .first()
        )

    @staticmethod
    def create(db: Session, ledger: LedgerCreate) -> LedgerMaster:
        existing = LedgerService.get_by_name(db, ledger.ledger_name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ledger name already exists",
            )

        db_ledger = LedgerMaster(**ledger.model_dump())
        db.add(db_ledger)
        db.commit()
        db.refresh(db_ledger)
        return db_ledger

    @staticmethod
    def update(db: Session, ledger_id: int, ledger: LedgerUpdate) -> LedgerMaster:
        db_ledger = LedgerService.get_by_id(db, ledger_id)

        if ledger.ledger_name != db_ledger.ledger_name:
            existing = LedgerService.get_by_name(db, ledger.ledger_name)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Ledger name already exists",
                )

        for key, value in ledger.model_dump().items():
            setattr(db_ledger, key, value)

        db.commit()
        db.refresh(db_ledger)
        return db_ledger

    @staticmethod
    def update_status(db: Session, ledger_id: int, status: str) -> LedgerMaster:
        db_ledger = LedgerService.get_by_id(db, ledger_id)
        db_ledger.status = status
        db.commit()
        db.refresh(db_ledger)
        return db_ledger

    @staticmethod
    def delete(db: Session, ledger_id: int) -> None:
        db_ledger = LedgerService.get_by_id(db, ledger_id)
        db.delete(db_ledger)
        db.commit()
