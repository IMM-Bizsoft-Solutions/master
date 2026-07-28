from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.deps import get_current_user, require_permission
from app.core.feature_codes import FEATURE_ITEMS
from app.schemas.product_item import (
    ProductItemCreate,
    ProductItemUpdate,
    ProductItemResponse,
)
from app.services.product_item_service import ProductItemService

router = APIRouter(prefix="/api/items", tags=["Product/Item"])


@router.get("", response_model=List[ProductItemResponse])
def get_items(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "view")),
):
    return ProductItemService.get_all(db, skip, limit, status)


@router.get("/{item_id}", response_model=ProductItemResponse)
def get_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "view")),
):
    return ProductItemService.get_by_id(db, item_id)


@router.post(
    "", response_model=ProductItemResponse, status_code=status.HTTP_201_CREATED
)
def create_item(
    item: ProductItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "write")),
):
    return ProductItemService.create(db, item)


@router.put("/{item_id}", response_model=ProductItemResponse)
def update_item(
    item_id: int,
    item: ProductItemUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "write")),
):
    return ProductItemService.update(db, item_id, item)


@router.patch("/{item_id}/status", response_model=ProductItemResponse)
def update_item_status(
    item_id: int,
    status: str = Query(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "write")),
):
    if status not in ["Active", "Inactive"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status value"
        )
    return ProductItemService.update_status(db, item_id, status)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    _=Depends(require_permission(FEATURE_ITEMS, "delete")),
):
    ProductItemService.delete(db, item_id)
    return None
