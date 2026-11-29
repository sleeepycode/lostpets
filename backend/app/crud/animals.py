from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.animal import Animal


def list_animals(db: Session, skip: int = 0, limit: int = 100,
                 type: str | None = None, status: str | None = None) -> list[Animal]:
    stmt = select(Animal)
    if type is not None:
        stmt = stmt.where(Animal.type == type)
    if status is not None:
        stmt = stmt.where(Animal.status == status)
    return list(db.scalars(stmt.order_by(Animal.id).offset(skip).limit(limit)))


def get_animal(db: Session, animal_id: int) -> Animal | None:
    return db.get(Animal, animal_id)
