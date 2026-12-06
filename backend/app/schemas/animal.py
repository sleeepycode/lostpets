from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator


class AnimalCreate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    owner_id: int | None = Field(default=None, gt=0)  # legacy clients; never trusted
    name: str = Field(min_length=1, max_length=120)
    type: Literal['Кошка', 'Собака']
    status: Literal['lost', 'found']
    city: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=5000)
    photo_url: HttpUrl | None = None

    @field_validator('name', 'city', 'description')
    @classmethod
    def non_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError('Поле не может состоять только из пробелов')
        return value.strip()


class AnimalUpdate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    name: str | None = Field(default=None, min_length=1, max_length=120)
    type: Literal['Кошка', 'Собака'] | None = None
    status: Literal['lost', 'found'] | None = None
    city: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, min_length=1, max_length=5000)
    photo_url: HttpUrl | None = None

    @field_validator('name', 'city', 'description')
    @classmethod
    def non_blank(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError('Поле не может состоять только из пробелов')
        return value.strip() if value is not None else None


class AnimalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    owner_id: int
    name: str
    type: Literal['Кошка', 'Собака']
    status: Literal['lost', 'found']
    city: str
    description: str
    photo_url: str | None
    created_at: datetime
