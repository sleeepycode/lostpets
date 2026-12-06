from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.security import get_current_user, ensure_owner
from app.crud import animals as crud
from app.db.database import get_db
from app.models.animal import Animal
from app.models.user import User
from app.schemas.animal import AnimalCreate, AnimalRead, AnimalUpdate

router = APIRouter(prefix='/animals', tags=['Animals'])


@router.get('', response_model=list[AnimalRead])
def list_animals(skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=100),
                 type: Literal['Кошка', 'Собака'] | None = None,
                 status: Literal['lost', 'found'] | None = None,
                 db: Session = Depends(get_db)):
    return crud.list_animals(db, skip, limit, type, status)


@router.get('/{animal_id}', response_model=AnimalRead)
def get_animal(animal_id: int, db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if animal is None:
        raise HTTPException(404, 'Объявление не найдено')
    return animal


@router.post('', response_model=AnimalRead, status_code=status.HTTP_201_CREATED)
def create_animal(payload: AnimalCreate, current: User = Depends(get_current_user),
                  db: Session = Depends(get_db)):
    if payload.owner_id is not None:
        ensure_owner(payload.owner_id, current)
    # Owner is set by the server, not trusted from the body.
    animal = Animal(**payload.model_dump(mode='json', exclude={'owner_id'}), owner_id=current.id)
    db.add(animal)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Нарушена целостность данных') from None
    db.refresh(animal)
    return animal


@router.patch('/{animal_id}', response_model=AnimalRead)
def update_animal(animal_id: int, payload: AnimalUpdate, current: User = Depends(get_current_user),
                  db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if animal is None:
        raise HTTPException(404, 'Объявление не найдено')
    ensure_owner(animal.owner_id, current)
    changes = payload.model_dump(mode='json', exclude_unset=True)
    if not changes:
        raise HTTPException(422, 'Передайте поля для обновления')
    if any(v is None for k, v in changes.items() if k != 'photo_url'):
        raise HTTPException(422, 'Обязательные поля нельзя обнулить')
    for key, value in changes.items():
        setattr(animal, key, value)
    db.commit()
    db.refresh(animal)
    return animal


@router.delete('/{animal_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_animal(animal_id: int, current: User = Depends(get_current_user),
                  db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if animal is None:
        raise HTTPException(404, 'Объявление не найдено')
    ensure_owner(animal.owner_id, current)
    db.delete(animal)
    db.commit()
    return None
