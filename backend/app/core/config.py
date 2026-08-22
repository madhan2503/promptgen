import os
from pathlib import Path
from pydantic_settings import BaseSettings
from typing import List

# Base directory of the project backend
BASE_DIR = Path(__file__).resolve().parent.parent.parent

def get_default_db_url(sync: bool = False) -> str:
    env_db = os.environ.get("SYNC_DATABASE_URL" if sync else "DATABASE_URL")
    if env_db:
        return env_db
    
    # In Vercel serverless / AWS Lambda, the filesystem is read-only except /tmp
    is_serverless = bool(os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"))
    if is_serverless:
        db_file = "/tmp/adaptive_prompt.db"
    else:
        db_file = str(BASE_DIR / "adaptive_prompt.db")
        
    prefix = "sqlite:///" if sync else "sqlite+aiosqlite:///"
    return f"{prefix}{db_file}"

class Settings(BaseSettings):
    PROJECT_NAME: str = "Adaptive Prompt Generator"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = get_default_db_url(sync=False)
    SYNC_DATABASE_URL: str = get_default_db_url(sync=True)
    
    # LLM Provider Configuration
    DEMO_MODE: bool = True
    ACTIVE_PROVIDER: str = "demo"  # "demo", "openai", "gemini", "anthropic", "groq", "ollama"
    ACTIVE_MODEL: str = "gpt-4o-mini"
    TEMPERATURE: float = 0.7
    MAX_TOKENS: int = 2048
    
    # API Keys
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    
    # CORS
    CORS_ORIGINS: List[str] = ["*"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8", "extra": "ignore"}

settings = Settings()

