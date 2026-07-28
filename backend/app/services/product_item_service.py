from sqlalchemy.orm import Session
from app.models.product_item import ProductItem
from app.schemas.product_item import ProductItemCreate, ProductItemUpdate
from fastapi import HTTPException, status
from typing import List, Optional


class ProductItemService:
    @staticmethod
    def get_all(
        db: Session, skip: int = 0, limit: int = 100, status: Optional[str] = None
    ) -> List[ProductItem]:
        query = db.query(ProductItem)
        if status:
            query = query.filter(ProductItem.status == status)
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_by_id(db: Session, item_id: int) -> ProductItem:
        item = db.query(ProductItem).filter(ProductItem.id == item_id).first()
        if not item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Item not found"
            )
        return item

    @staticmethod
    def get_by_code(db: Session, item_code: str) -> Optional[ProductItem]:
        return db.query(ProductItem).filter(ProductItem.item_code == item_code).first()

    @staticmethod
    def get_by_name(db: Session, item_name: str) -> Optional[ProductItem]:
        return db.query(ProductItem).filter(ProductItem.item_name == item_name).first()

    @staticmethod
    def create(db: Session, item: ProductItemCreate) -> ProductItem:
        existing_code = ProductItemService.get_by_code(db, item.item_code)
        if existing_code:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Item code already exists",
            )

        existing_name = ProductItemService.get_by_name(db, item.item_name)
        if existing_name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Item name already exists",
            )

        db_item = ProductItem(**item.model_dump())
        db.add(db_item)
        db.commit()
        db.refresh(db_item)
        return db_item

    @staticmethod
    def update(db: Session, item_id: int, item: ProductItemUpdate) -> ProductItem:
        db_item = ProductItemService.get_by_id(db, item_id)

        if item.item_code != db_item.item_code:
            existing = ProductItemService.get_by_code(db, item.item_code)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Item code already exists",
                )

        if item.item_name != db_item.item_name:
            existing = ProductItemService.get_by_name(db, item.item_name)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Item name already exists",
                )

        for key, value in item.model_dump().items():
            setattr(db_item, key, value)

        db.commit()
        db.refresh(db_item)
        return db_item

    @staticmethod
    def update_status(db: Session, item_id: int, status: str) -> ProductItem:
        db_item = ProductItemService.get_by_id(db, item_id)
        db_item.status = status
        db.commit()
        db.refresh(db_item)
        return db_item

    @staticmethod
    def delete(db: Session, item_id: int) -> None:
        db_item = ProductItemService.get_by_id(db, item_id)
        db.delete(db_item)
        db.commit()
