from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.core.database import init_db, AsyncSessionLocal
from app.services.seeder import seed_initial_data
from app.api.pipeline import router as pipeline_router
from app.api.health import router as health_router
from app.api.compare import router as compare_router
from app.api.experiments import router as experiments_router
from app.api.history import router as history_router
from app.api.analytics import router as analytics_router
from app.api.settings import router as settings_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("adaptive-prompt")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize tables and seed dataset
    logger.info("Initializing database...")
    await init_db()
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)
    logger.info("Database initialized and seeded.")
    yield
    # Shutdown
    logger.info("Application shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Adaptive Prompt Generator & Multi-Strategy Optimization Platform",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global error on {request.url}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred while processing your prompt. Please try again."}
    )

# Register Routers under /api
app.include_router(pipeline_router, prefix=settings.API_V1_STR)
app.include_router(health_router, prefix=settings.API_V1_STR)
app.include_router(compare_router, prefix=settings.API_V1_STR)
app.include_router(experiments_router, prefix=settings.API_V1_STR)
app.include_router(history_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(settings_router, prefix=settings.API_V1_STR)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "demo_mode": settings.DEMO_MODE,
        "active_provider": settings.ACTIVE_PROVIDER
    }
