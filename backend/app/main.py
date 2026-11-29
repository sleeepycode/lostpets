from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.db.database import Base, get_engine
from app import models  # noqa: F401 — регистрация моделей в Base.metadata
from app.api.users import router as users_router
from app.api.animals import router as animals_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Для лабораторной создаём таблицы при старте.
    # Для production-версии следует использовать миграции Alembic.
    Base.metadata.create_all(bind=get_engine())
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, version='1.0.0', lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allow_headers=['Content-Type'],
)


@app.get('/health', tags=['Health'])
def health():
    return {'status': 'ok', 'service': 'lostpets-api'}


app.include_router(users_router, prefix='/api')
app.include_router(animals_router, prefix='/api')
