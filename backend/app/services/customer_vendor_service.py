from sqlalchemy.orm import Session
from app.models.customer_vendor import CustomerVendor
from app.schemas.customer_vendor import CustomerVendorCreate, CustomerVendorUpdate
from fastapi import HTTPException, status
from typing import List, Optional


class CustomerVendorService:
    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        category: Optional[str] = None,
    ) -> List[CustomerVendor]:
        query = db.query(CustomerVendor)
        if status:
            query = query.filter(CustomerVendor.status == status)
        if category:
            query = query.filter(CustomerVendor.category == category)
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_by_id(db: Session, party_id: int) -> CustomerVendor:
        party = db.query(CustomerVendor).filter(CustomerVendor.id == party_id).first()
        if not party:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Party not found"
            )
        return party

    @staticmethod
    def get_by_name(db: Session, party_name: str) -> Optional[CustomerVendor]:
        return (
            db.query(CustomerVendor)
            .filter(CustomerVendor.party_name == party_name)
            .first()
        )

    @staticmethod
    def create(db: Session, party: CustomerVendorCreate) -> CustomerVendor:
        existing = CustomerVendorService.get_by_name(db, party.party_name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Party name already exists",
            )

        db_party = CustomerVendor(**party.model_dump())
        db.add(db_party)
        db.commit()
        db.refresh(db_party)
        return db_party

    @staticmethod
    def update(
        db: Session, party_id: int, party: CustomerVendorUpdate
    ) -> CustomerVendor:
        db_party = CustomerVendorService.get_by_id(db, party_id)

        if party.party_name != db_party.party_name:
            existing = CustomerVendorService.get_by_name(db, party.party_name)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Party name already exists",
                )

        for key, value in party.model_dump().items():
            setattr(db_party, key, value)

        db.commit()
        db.refresh(db_party)
        return db_party

    @staticmethod
    def update_status(db: Session, party_id: int, status: str) -> CustomerVendor:
        db_party = CustomerVendorService.get_by_id(db, party_id)
        db_party.status = status
        db.commit()
        db.refresh(db_party)
        return db_party

    @staticmethod
    def delete(db: Session, party_id: int) -> None:
        db_party = CustomerVendorService.get_by_id(db, party_id)
        db.delete(db_party)
        db.commit()
