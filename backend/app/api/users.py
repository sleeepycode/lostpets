from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.crud import users as crud
from app.db.database import get_db
from app.models.animal import Animal
from app.models.user import User
from app.schemas.user import UserCreate, UserRead, UserUpdate

router = APIRouter(prefix='/users', tags=['Users'])


@router.post('', response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    if crud.get_user_by_email(db, str(payload.email)):
        raise HTTPException(409, 'Пользователь с таким email уже существует')
    user = User(full_name=payload.full_name.strip(), email=str(payload.email))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Пользователь с таким email уже существует')
    db.refresh(user)
    return user


@router.get('', response_model=list[UserRead])
def list_users(skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=100),
               db: Session = Depends(get_db)):
    return crud.list_users(db, skip, limit)


@router.get('/{user_id}', response_model=UserRead)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id)
    if user is None:
        raise HTTPException(404, 'Пользователь не найден')
    return user


@router.patch('/{user_id}', response_model=UserRead)
def update_user(user_id: int, payload: UserUpdate, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id)
    if user is None:
        raise HTTPException(404, 'Пользователь не найден')
    changes = payload.model_dump(exclude_unset=True)
    if not changes or any(value is None for value in changes.values()):
        raise HTTPException(422, 'Укажите непустые поля для обновления')
    for key, value in changes.items():
        setattr(user, key, str(value) if key == 'email' else value.strip())
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Этот email уже занят')
    db.refresh(user)
    return user


@router.delete('/{user_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_user(db, user_id)
    if user is None:
        raise HTTPException(404, 'Пользователь не найден')
    if db.scalar(select(Animal.id).where(Animal.owner_id == user_id).limit(1)) is not None:
        raise HTTPException(409, 'Нельзя удалить пользователя, пока у него есть объявления')
    db.delete(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Пользователь связан с объявлениями')
    return Response(status_code=204)
