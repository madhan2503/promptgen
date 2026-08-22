import sys
import os
from pathlib import Path

# Ensure backend directory is in python search path
current_dir = Path(__file__).resolve().parent
root_dir = current_dir.parent
backend_dir = root_dir / "backend"

if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))
if str(root_dir) not in sys.path:
    sys.path.insert(0, str(root_dir))

# Set serverless database path to writable /tmp
if "DATABASE_URL" not in os.environ:
    os.environ["DATABASE_URL"] = "sqlite+aiosqlite:////tmp/adaptive_prompt.db"
if "SYNC_DATABASE_URL" not in os.environ:
    os.environ["SYNC_DATABASE_URL"] = "sqlite:////tmp/adaptive_prompt.db"

try:
    from app.main import app
except ImportError:
    from backend.app.main import app

# Export for ASGI serverless runners
handler = app
