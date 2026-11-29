from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.crud import animals as crud
from app.crud.users import get_user
from app.db.database import get_db
from app.models.animal import Animal
from app.schemas.animal import AnimalCreate, AnimalRead, AnimalUpdate

router = APIRouter(prefix='/animals', tags=['Animals'])


def assert_owner(db: Session, owner_id: int) -> None:
    if get_user(db, owner_id) is None:
        raise HTTPException(404, 'Владелец объявления не найден')


@router.post('', response_model=AnimalRead, status_code=status.HTTP_201_CREATED)
def create_animal(payload: AnimalCreate, db: Session = Depends(get_db)):
    assert_owner(db, payload.owner_id)
    animal = Animal(**payload.model_dump(mode='json'))
    db.add(animal)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Не удалось создать объявление: нарушены связи данных')
    db.refresh(animal)
    return animal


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


@router.patch('/{animal_id}', response_model=AnimalRead)
def update_animal(animal_id: int, payload: AnimalUpdate, db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if animal is None:
        raise HTTPException(404, 'Объявление не найдено')
    changes = payload.model_dump(mode='json', exclude_unset=True)
    if not changes:
        raise HTTPException(422, 'Передайте поля для обновления')
    if any(value is None for key, value in changes.items() if key != 'photo_url'):
        raise HTTPException(422, 'Обязательные поля нельзя обнулить')
    if 'owner_id' in changes:
        assert_owner(db, changes['owner_id'])
    for key, value in changes.items():
        setattr(animal, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Не удалось обновить объявление: нарушены связи данных')
    db.refresh(animal)
    return animal


@router.delete('/{animal_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_animal(animal_id: int, db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if animal is None:
        raise HTTPException(404, 'Объявление не найдено')
    db.delete(animal)
    db.commit()
    return Response(status_code=204)
