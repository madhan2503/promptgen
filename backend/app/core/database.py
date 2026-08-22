from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

_db_initialized = False

async def init_db():
    global _db_initialized
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    _db_initialized = True

async def ensure_db():
    global _db_initialized
    if not _db_initialized:
        try:
            await init_db()
            from app.services.seeder import seed_initial_data
            async with AsyncSessionLocal() as session:
                await seed_initial_data(session)
        except Exception:
            pass

async def get_db():
    await ensure_db()
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

