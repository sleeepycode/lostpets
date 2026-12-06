from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = 'LostPets API'
    database_url: str = 'postgresql+psycopg://lostpets@localhost:5432/lostpets'
    cors_origins: str = 'http://localhost:5173,http://127.0.0.1:5173'
    jwt_secret: str = ''
    access_minutes: int = 15
    refresh_days: int = 7
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    @property
    def allowed_origins(self) -> list[str]:
        return [s.strip() for s in self.cors_origins.split(',') if s.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
