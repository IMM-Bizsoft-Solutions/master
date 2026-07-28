from sqlalchemy.orm import Session
from app.models.ledger import Ledger
from app.schemas.ledger import LedgerCreate, LedgerUpdate
from app.schemas.response import Status
from typing import List, Optional, Tuple, Any, Dict
from uuid import UUID


class LedgerService:
    @staticmethod
    def _to_dict(ledger: Ledger) -> Dict[str, Any]:
        return {
            "id": str(ledger.id),
            "name": ledger.name,
            "ledger_group_id": str(ledger.ledger_group_id)
            if ledger.ledger_group_id
            else None,
            "balance_type": ledger.balance_type,
            "opening_balance": float(ledger.opening_balance)
            if ledger.opening_balance
            else None,
            "opening_balance_date": ledger.opening_balance_date.isoformat()
            if ledger.opening_balance_date
            else None,
            "description": ledger.description,
            "active": ledger.active,
            "is_system": ledger.is_system,
            "created_by": ledger.created_by,
            "modified_by": ledger.modified_by,
            "created_date": ledger.created_date.isoformat()
            if ledger.created_date
            else None,
            "modified_date": ledger.modified_date.isoformat()
            if ledger.modified_date
            else None,
        }

    @staticmethod
    def get_all(
        db: Session, skip: int = 0, limit: int = 100
    ) -> Tuple[List[Dict[str, Any]], str, str]:
        ledgers = (
            db.query(Ledger)
            .filter(Ledger.active == "Y")
            .offset(skip)
            .limit(limit)
            .all()
        )
        data = [LedgerService._to_dict(l) for l in ledgers]
        return (data, Status.SUCCESS, "Ledgers fetched successfully")

    @staticmethod
    def get_by_id(
        db: Session, ledger_id: UUID
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if not ledger:
            return (None, Status.ERROR, "Ledger not found")
        return (
            LedgerService._to_dict(ledger),
            Status.SUCCESS,
            "Ledger details fetched successfully",
        )

    @staticmethod
    def create(
        db: Session, ledger: LedgerCreate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_ledger = Ledger(**ledger.model_dump(exclude_unset=True))
        db.add(db_ledger)
        db.commit()
        db.refresh(db_ledger)
        return (
            LedgerService._to_dict(db_ledger),
            Status.SUCCESS,
            "Ledger created successfully",
        )

    @staticmethod
    def update(
        db: Session, ledger_id: UUID, ledger: LedgerUpdate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if not db_ledger:
            return (None, Status.ERROR, "Ledger not found")

        for key, value in ledger.model_dump(exclude_unset=True).items():
            setattr(db_ledger, key, value)

        db.commit()
        db.refresh(db_ledger)
        return (
            LedgerService._to_dict(db_ledger),
            Status.SUCCESS,
            "Ledger updated successfully",
        )

    @staticmethod
    def update_active(
        db: Session, ledger_id: UUID, active: str
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        if active not in ["Y", "N"]:
            return (None, Status.ERROR, "Invalid active value. Use 'Y' or 'N'")

        db_ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if not db_ledger:
            return (None, Status.ERROR, "Ledger not found")

        db_ledger.active = active
        db.commit()
        db.refresh(db_ledger)
        return (
            LedgerService._to_dict(db_ledger),
            Status.SUCCESS,
            "Status updated successfully",
        )

    @staticmethod
    def delete(db: Session, ledger_id: UUID) -> Tuple[bool, str, str]:
        db_ledger = db.query(Ledger).filter(Ledger.id == ledger_id).first()
        if not db_ledger:
            return (False, Status.ERROR, "Ledger not found")

        db_ledger.active = "N"
        db.commit()
        return (True, Status.SUCCESS, "Ledger removed successfully")
