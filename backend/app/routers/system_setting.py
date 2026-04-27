from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.response import AppResponse, Status
from app.services.system_setting_service import SystemSettingService

router = APIRouter(prefix="/api/systemSettings", tags=["SystemSetting"])


@router.get("/fetchSystemSettings")
def fetch_system_settings(db: Session = Depends(get_db)):
    data, status_val, message = SystemSettingService.get_all(db)
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=data
        ).model_dump()
    )


@router.post("/saveSystemSettings")
def save_system_settings(settings_list: List[dict], db: Session = Depends(get_db)):
    success, status_val, message = SystemSettingService.save_settings(db, settings_list)
    status_code = 201 if success else 400
    return JSONResponse(
        content=AppResponse(
            status=status_val, message=message, result=None
        ).model_dump(),
        status_code=status_code,
    )
