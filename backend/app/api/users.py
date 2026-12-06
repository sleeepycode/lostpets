from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.security import ensure_owner, get_current_user
from app.db.database import get_db
from app.models.animal import Animal
from app.models.user import User
from app.schemas.user import UserRead, UserUpdate

router = APIRouter(prefix='/users', tags=['Users'])


@router.get('', response_model=list[UserRead])
def list_users(current: User = Depends(get_current_user)):
    # A regular user may only see their own account.
    return [current]


@router.get('/{user_id}', response_model=UserRead)
def get_user(user_id: int, current: User = Depends(get_current_user)):
    ensure_owner(user_id, current)
    return current


@router.patch('/{user_id}', response_model=UserRead)
def update_user(user_id: int, payload: UserUpdate, current: User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    ensure_owner(user_id, current)
    changes = payload.model_dump(exclude_unset=True)
    if not changes or any(value is None for value in changes.values()):
        raise HTTPException(422, 'Передайте непустые поля для обновления')
    for key, value in changes.items():
        setattr(current, key, str(value).lower() if key == 'email' else value.strip())
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Email уже занят') from None
    db.refresh(current)
    return current


@router.delete('/{user_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, current: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ensure_owner(user_id, current)
    if db.scalar(select(Animal.id).where(Animal.owner_id == user_id).limit(1)) is not None:
        raise HTTPException(409, 'Удалите свои объявления перед удалением учётной записи')
    db.delete(current)
    db.commit()
    return None
