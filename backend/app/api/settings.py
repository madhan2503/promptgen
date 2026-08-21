from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.core.database import get_db
from app.schemas.schemas import SettingsData, SettingsUpdateRequest
from app.services.seeder import seed_initial_data

router = APIRouter(prefix="/settings", tags=["Settings & Configuration"])

@router.get("", response_model=SettingsData)
async def get_settings():
    """
    Returns current active LLM provider, model, and presence flags for API keys (never exposing raw secrets).
    """
    return SettingsData(
        demo_mode=settings.DEMO_MODE,
        active_provider=settings.ACTIVE_PROVIDER,
        active_model=settings.ACTIVE_MODEL,
        temperature=settings.TEMPERATURE,
        max_tokens=settings.MAX_TOKENS,
        has_openai_key=bool(settings.OPENAI_API_KEY),
        has_gemini_key=bool(settings.GEMINI_API_KEY),
        has_anthropic_key=bool(settings.ANTHROPIC_API_KEY),
        has_groq_key=bool(settings.GROQ_API_KEY),
        ollama_base_url=settings.OLLAMA_BASE_URL
    )

@router.post("", response_model=SettingsData)
async def update_settings(req: SettingsUpdateRequest):
    """
    Updates active LLM configuration and keys dynamically in memory/session.
    """
    if req.demo_mode is not None:
        settings.DEMO_MODE = req.demo_mode
    if req.active_provider is not None:
        settings.ACTIVE_PROVIDER = req.active_provider
    if req.active_model is not None:
        settings.ACTIVE_MODEL = req.active_model
    if req.temperature is not None:
        settings.TEMPERATURE = req.temperature
    if req.max_tokens is not None:
        settings.MAX_TOKENS = req.max_tokens

    if req.openai_api_key is not None and req.openai_api_key.strip():
        settings.OPENAI_API_KEY = req.openai_api_key.strip()
    if req.gemini_api_key is not None and req.gemini_api_key.strip():
        settings.GEMINI_API_KEY = req.gemini_api_key.strip()
    if req.anthropic_api_key is not None and req.anthropic_api_key.strip():
        settings.ANTHROPIC_API_KEY = req.anthropic_api_key.strip()
    if req.groq_api_key is not None and req.groq_api_key.strip():
        settings.GROQ_API_KEY = req.groq_api_key.strip()
    if req.ollama_base_url is not None:
        settings.OLLAMA_BASE_URL = req.ollama_base_url.strip()

    return SettingsData(
        demo_mode=settings.DEMO_MODE,
        active_provider=settings.ACTIVE_PROVIDER,
        active_model=settings.ACTIVE_MODEL,
        temperature=settings.TEMPERATURE,
        max_tokens=settings.MAX_TOKENS,
        has_openai_key=bool(settings.OPENAI_API_KEY),
        has_gemini_key=bool(settings.GEMINI_API_KEY),
        has_anthropic_key=bool(settings.ANTHROPIC_API_KEY),
        has_groq_key=bool(settings.GROQ_API_KEY),
        ollama_base_url=settings.OLLAMA_BASE_URL
    )

@router.post("/reseed")
async def reseed_database(db: AsyncSession = Depends(get_db)):
    """
    Seeds/refreshes the database with sample research prompts and experiments.
    """
    await seed_initial_data(db)
    return {"status": "success", "message": "Database seeded with demonstration dataset."}
