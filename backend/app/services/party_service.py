from sqlalchemy.orm import Session
from app.models.party import Party
from app.models.ledger import Ledger
from app.models.ledger_group import LedgerGroup
from app.schemas.party import PartyCreate, PartyUpdate
from app.schemas.response import Status
from typing import List, Optional, Tuple, Any, Dict
from uuid import UUID


class PartyService:
    @staticmethod
    def _to_dict(party: Party) -> Dict[str, Any]:
        return {
            "id": str(party.id),
            "name_contact_info": party.name_contact_info,
            "address_info": party.address_info,
            "payment_info": party.payment_info,
            "additional_info": party.additional_info,
            "active": party.active,
            "key_group": party.key_group,
            "ledger_id": str(party.ledger_id) if party.ledger_id else None,
            "created_by": party.created_by,
            "modified_by": party.modified_by,
            "created_date": party.created_date.isoformat()
            if party.created_date
            else None,
            "modified_date": party.modified_date.isoformat()
            if party.modified_date
            else None,
        }

    @staticmethod
    def _get_ledger_group_for_party(
        db: Session, key_group: str
    ) -> Optional[LedgerGroup]:
        name = "Sundry Debtors" if key_group == "C" else "Sundry Creditors"
        return (
            db.query(LedgerGroup)
            .filter(LedgerGroup.name == name, LedgerGroup.active == "Y")
            .first()
        )

    @staticmethod
    def _derive_ledger_name(name_contact_info: Any) -> str:
        return (
            name_contact_info.get("display_name")
            or f"{name_contact_info.get('first_name', '')} {name_contact_info.get('last_name', '')}".strip()
            or name_contact_info.get("company_name", "")
        )

    @staticmethod
    def get_all(
        db: Session, skip: int = 0, limit: int = 100, key_group: Optional[str] = None
    ) -> Tuple[List[Dict[str, Any]], str, str]:
        parties = (
            db.query(Party)
            .filter(Party.active == "Y", Party.key_group == key_group)
            .offset(skip)
            .limit(limit)
            .all()
        )
        data = [PartyService._to_dict(p) for p in parties]
        return (data, Status.SUCCESS, "Customers fetched successfully")

    @staticmethod
    def get_by_id(
        db: Session, party_id: UUID
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        party = db.query(Party).filter(Party.id == party_id).first()
        if not party:
            return (None, Status.ERROR, "Customer not found")
        return (
            PartyService._to_dict(party),
            Status.SUCCESS,
            "Customer details fetched successfully",
        )

    @staticmethod
    def get_by_email(db: Session, email: str, key_group: str) -> Optional[Party]:
        return (
            db.query(Party)
            .filter(
                Party.name_contact_info["email"].astext == email,
                Party.key_group == key_group,
            )
            .first()
        )

    @staticmethod
    def get_by_mobile(
        db: Session, mobile_number: str, key_group: str
    ) -> Optional[Party]:
        return (
            db.query(Party)
            .filter(
                Party.name_contact_info["mobile_number"].astext == mobile_number,
                Party.key_group == key_group,
            )
            .first()
        )

    @staticmethod
    def create(
        db: Session, party: PartyCreate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        email = party.name_contact_info.email
        mobile = party.name_contact_info.mobile_number
        key_group = party.key_group
        if email:
            existing = PartyService.get_by_email(db, email, key_group)
            if existing:
                return (None, Status.ERROR, "Email already exists")

        if mobile:
            existing = PartyService.get_by_mobile(db, mobile, key_group)
            if existing:
                return (None, Status.ERROR, "Mobile number already exists")

        db_party = Party(**party.model_dump(mode="json"))
        db.add(db_party)
        db.flush()

        group = PartyService._get_ledger_group_for_party(db, party.key_group)
        if group:
            name = PartyService._derive_ledger_name(
                party.name_contact_info.model_dump()
            )
            db_ledger = Ledger(
                name=name,
                ledger_group_id=group.id,
                balance_type=group.balance_type,
                opening_balance=party.additional_info.opening_bal
                if party.additional_info
                else None,
                opening_balance_date=party.additional_info.date
                if party.additional_info
                else None,
                active=party.active,
                created_by=party.created_by,
                is_system="N",
            )
            db.add(db_ledger)
            db.flush()
            db_party.ledger_id = db_ledger.id

        db.commit()
        db.refresh(db_party)
        return (
            PartyService._to_dict(db_party),
            Status.SUCCESS,
            "Customer data added",
        )

    @staticmethod
    def update(
        db: Session, party_id: UUID, party: PartyUpdate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_party = db.query(Party).filter(Party.id == party_id).first()
        if not db_party:
            return (None, Status.ERROR, "Customer not found")

        email = party.name_contact_info.email
        mobile = party.name_contact_info.mobile_number
        key_group = party.key_group
        if email:
            existing = PartyService.get_by_email(db, email, key_group)
            if existing and existing.id != party_id:
                return (None, Status.ERROR, "Email already exists")

        if mobile:
            existing = PartyService.get_by_mobile(db, mobile, key_group)
            if existing and existing.id != party_id:
                return (None, Status.ERROR, "Mobile number already exists")

        for key, value in party.model_dump(mode="json").items():
            setattr(db_party, key, value)

        if db_party.ledger_id:
            db_ledger = db.query(Ledger).filter(Ledger.id == db_party.ledger_id).first()
            if db_ledger:
                db_ledger.name = PartyService._derive_ledger_name(
                    party.name_contact_info.model_dump()
                )
                db_ledger.opening_balance = (
                    party.additional_info.opening_bal if party.additional_info else None
                )
                db_ledger.opening_balance_date = (
                    party.additional_info.date if party.additional_info else None
                )
                db_ledger.active = party.active
                db_ledger.modified_by = party.modified_by

        db.commit()
        db.refresh(db_party)
        return (
            PartyService._to_dict(db_party),
            Status.SUCCESS,
            "Customer data updated",
        )

    @staticmethod
    def update_active(
        db: Session, party_id: UUID, active: str
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        if active not in ["Y", "N"]:
            return (None, Status.ERROR, "Invalid active value. Use 'Y' or 'N'")

        db_party = db.query(Party).filter(Party.id == party_id).first()
        if not db_party:
            return (None, Status.ERROR, "Customer not found")

        db_party.active = active

        if db_party.ledger_id:
            db_ledger = db.query(Ledger).filter(Ledger.id == db_party.ledger_id).first()
            if db_ledger:
                db_ledger.active = active

        db.commit()
        db.refresh(db_party)
        return (
            PartyService._to_dict(db_party),
            Status.SUCCESS,
            "Status updated successfully",
        )

    @staticmethod
    def delete(db: Session, party_id: UUID) -> Tuple[bool, str, str]:
        db_party = db.query(Party).filter(Party.id == party_id).first()
        if not db_party:
            return (False, Status.ERROR, "Customer not found")

        db_party.active = "N"

        if db_party.ledger_id:
            db_ledger = db.query(Ledger).filter(Ledger.id == db_party.ledger_id).first()
            if db_ledger:
                db_ledger.active = "N"

        db.commit()
        return (True, Status.SUCCESS, "Customer data removed successfully")
