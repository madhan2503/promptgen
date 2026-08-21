from fastapi import APIRouter, HTTPException
from app.schemas.schemas import HealthCheckRequest, HealthCheckResponse
from app.services.health_analyzer import PromptHealthAnalyzer

router = APIRouter(prefix="/health-check", tags=["Prompt Health Check"])

@router.post("", response_model=HealthCheckResponse)
async def check_prompt_health(req: HealthCheckRequest):
    """
    Analyzes prompt for missing context, ambiguous objectives, missing audience/constraints/format,
    and returns a diagnostic quality score (0-100) with concrete actionable recommendations.
    """
    if not req.prompt_text.strip():
        raise HTTPException(status_code=400, detail="Prompt text cannot be empty.")

    return PromptHealthAnalyzer.analyze(req.prompt_text)
