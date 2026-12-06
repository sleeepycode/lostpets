from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.core.security import jwt_key
from app.db.database import Base, get_engine
from app import models  # noqa: F401: register SQLAlchemy models
from app.api.auth import router as auth_router
from app.api.photos import router as photos_router, UPLOAD_DIR
from app.api.users import router as users_router
from app.api.animals import router as animals_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    jwt_key()  # Fail on startup if the secret was not configured.
    # Create missing tables, including user_credentials and refresh_sessions.
    Base.metadata.create_all(bind=get_engine())
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, version='5.0.0', lifespan=lifespan)
app.mount('/media', StaticFiles(directory=str(UPLOAD_DIR)), name='media')
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type'],
)


@app.get('/health', tags=['Health'])
def health():
    return {'status': 'ok', 'service': 'lostpets-api'}


app.include_router(auth_router, prefix='/api')
app.include_router(photos_router, prefix='/api')
app.include_router(users_router, prefix='/api')
app.include_router(animals_router, prefix='/api')
