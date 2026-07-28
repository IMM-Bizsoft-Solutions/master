from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.schemas.response import AppResponse, Status
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    data = DashboardService.summary(db)
    return JSONResponse(
        content=AppResponse(
            status=Status.SUCCESS, message="Dashboard summary", result=data
        ).model_dump()
    )
