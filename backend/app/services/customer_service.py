from sqlalchemy.orm import Session
from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate
from app.schemas.response import Status
from typing import List, Optional, Tuple, Any, Dict
from uuid import UUID


class CustomerService:
    @staticmethod
    def _to_dict(customer: Customer) -> Dict[str, Any]:
        return {
            "id": str(customer.id),
            "name_contact_info": customer.name_contact_info,
            "address_info": customer.address_info,
            "payment_info": customer.payment_info,
            "additional_info": customer.additional_info,
            "active": customer.active,
            "key_group":customer.key_group,
            "created_by": customer.created_by,
            "modified_by": customer.modified_by,
            "created_date": customer.created_date.isoformat()
            if customer.created_date
            else None,
            "modified_date": customer.modified_date.isoformat()
            if customer.modified_date
            else None,
        }

    @staticmethod
    def get_all(
        db: Session, skip: int = 0, limit: int = 100, key_group: Optional[str] = None 
    ) -> Tuple[List[Dict[str, Any]], str, str]:
        customers = (
            db.query(Customer)
            .filter(Customer.active == "Y" ,Customer.key_group == key_group)
            .offset(skip)
            .limit(limit)
            .all()
        )
        data = [CustomerService._to_dict(c) for c in customers]
        return (data, Status.SUCCESS, "Customers fetched successfully")

    @staticmethod
    def get_by_id(
        db: Session, customer_id: UUID
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not customer:
            return (None, Status.ERROR, "Customer not found")
        return (
            CustomerService._to_dict(customer),
            Status.SUCCESS,
            "Customer details fetched successfully",
        )

    @staticmethod
    def get_by_email(db: Session, email: str,key_group:str) -> Optional[Customer]:
        return (
            db.query(Customer)
            .filter(Customer.name_contact_info["email"].astext == email,
                    Customer.key_group == key_group)
            .first()
        )

    @staticmethod
    def get_by_mobile(db: Session, mobile_number: str,key_group:str) -> Optional[Customer]:
        return (
            db.query(Customer)
            .filter(Customer.name_contact_info["mobile_number"].astext == mobile_number,
                    Customer.key_group == key_group)
            .first()
        )

    @staticmethod
    def create(
        db: Session, customer: CustomerCreate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        email = customer.name_contact_info.email
        mobile = customer.name_contact_info.mobile_number
        key_group = customer.key_group
        if email:
            existing = CustomerService.get_by_email(db, email,key_group)
            if existing:
                return (None, Status.ERROR, "Email already exists")

        if mobile:
            existing = CustomerService.get_by_mobile(db, mobile,key_group)
            if existing:
                return (None, Status.ERROR, "Mobile number already exists")

        db_customer = Customer(**customer.model_dump(mode="json"))
        db.add(db_customer)
        db.commit()
        db.refresh(db_customer)
        return (
            CustomerService._to_dict(db_customer),
            Status.SUCCESS,
            "Customer data added",
        )

    @staticmethod
    def update(
        db: Session, customer_id: UUID, customer: CustomerUpdate
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        db_customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not db_customer:
            return (None, Status.ERROR, "Customer not found")

        email = customer.name_contact_info.email
        mobile = customer.name_contact_info.mobile_number
        key_group = customer.key_group
        if email:
            existing = CustomerService.get_by_email(db, email,key_group)
            if existing and existing.id != customer_id:
                return (None, Status.ERROR, "Email already exists")

        if mobile:
            existing = CustomerService.get_by_mobile(db, mobile,key_group)
            if existing and existing.id != customer_id:
                return (None, Status.ERROR, "Mobile number already exists")

        for key, value in customer.model_dump(mode="json").items():
            setattr(db_customer, key, value)

        db.commit()
        db.refresh(db_customer)
        return (
            CustomerService._to_dict(db_customer),
            Status.SUCCESS,
            "Customer data updated",
        )

    @staticmethod
    def update_active(
        db: Session, customer_id: UUID, active: str
    ) -> Tuple[Optional[Dict[str, Any]], str, str]:
        if active not in ["Y", "N"]:
            return (None, Status.ERROR, "Invalid active value. Use 'Y' or 'N'")

        db_customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not db_customer:
            return (None, Status.ERROR, "Customer not found")

        db_customer.active = active
        db.commit()
        db.refresh(db_customer)
        return (
            CustomerService._to_dict(db_customer),
            Status.SUCCESS,
            "Status updated successfully",
        )

    @staticmethod
    def delete(db: Session, customer_id: UUID) -> Tuple[bool, str, str]:
        db_customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not db_customer:
            return (False, Status.ERROR, "Customer not found")

        db_customer.active = "N"
        db.commit()
        return (True, Status.SUCCESS, "Customer data removed successfully")
