from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr


    @field_validator('full_name')
    @classmethod
    def valid_name(cls, value: str) -> str:
        if not value.strip():
            raise ValueError('Имя не может состоять только из пробелов')
        return value.strip()


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None


    @field_validator('full_name')
    @classmethod
    def valid_name(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError('Имя не может состоять только из пробелов')
        return value.strip() if value is not None else None


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    created_at: datetime
