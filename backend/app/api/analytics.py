from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.schemas.schemas import AnalyticsDashboardResponse
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Analytics & Research"])

@router.get("/dashboard", response_model=AnalyticsDashboardResponse)
async def get_analytics_dashboard(db: AsyncSession = Depends(get_db)):
    """
    Returns research metrics: strategy leaderboards, quality scores, optimization ROI, and intent distributions.
    """
    return await AnalyticsService.get_dashboard_metrics(db)
