from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.security import (ensure_owner, get_current_user, hash_password,
                               hash_refresh, make_access_token, new_refresh, verify_password)
from app.crud.users import get_user_by_email
from app.db.database import get_db
from app.models.auth import RefreshSession, UserCredentials
from app.models.user import User
from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenPair
from app.schemas.user import UserRead

router = APIRouter(prefix='/auth', tags=['Auth'])


def utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def issue_pair(db: Session, user: User) -> TokenPair:
    settings = get_settings()
    refresh = new_refresh()
    db.add(RefreshSession(token_hash=hash_refresh(refresh), user_id=user.id,
                          expires_at=datetime.now(timezone.utc) + timedelta(days=settings.refresh_days)))
    db.commit()
    return TokenPair(access_token=make_access_token(user.id), refresh_token=refresh,
                     expires_in=settings.access_minutes * 60, refresh_expires_in=settings.refresh_days * 86400,
                     user=UserRead.model_validate(user))


@router.post('/register', response_model=TokenPair, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    if get_user_by_email(db, email):
        raise HTTPException(409, 'Эта почта уже зарегистрирована')
    user = User(full_name=payload.full_name, email=email)
    db.add(user)
    try:
        db.flush()  # get user.id without committing an incomplete account
        db.add(UserCredentials(user_id=user.id, password_hash=hash_password(payload.password)))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Эта почта уже зарегистрирована') from None
    db.refresh(user)
    return issue_pair(db, user)


@router.post('/login', response_model=TokenPair)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_email(db, str(payload.email).lower())
    record = db.get(UserCredentials, user.id) if user else None
    if user is None or record is None or not verify_password(record.password_hash, payload.password):
        raise HTTPException(401, 'Неверная почта или пароль')
    return issue_pair(db, user)


@router.get('/me', response_model=UserRead)
def me(user: User = Depends(get_current_user)):
    return user


@router.post('/refresh', response_model=TokenPair)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    key = hash_refresh(payload.refresh_token)
    session = db.get(RefreshSession, key)
    now = datetime.now(timezone.utc)
    if session is None or session.revoked_at is not None or utc(session.expires_at) <= now:
        raise HTTPException(401, 'Refresh token недействителен, истёк или отозван')
    user = db.get(User, session.user_id)
    if user is None or db.get(UserCredentials, user.id) is None:
        raise HTTPException(401, 'Учётная запись недоступна')
    # Atomic one-time rotation, even when two refresh requests race.
    result = db.execute(update(RefreshSession)
                        .where(RefreshSession.token_hash == key, RefreshSession.revoked_at.is_(None))
                        .values(revoked_at=now))
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(401, 'Refresh token уже использован')
    return issue_pair(db, user)


@router.post('/logout', status_code=status.HTTP_204_NO_CONTENT)
def logout(payload: RefreshRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    key = hash_refresh(payload.refresh_token)
    session = db.get(RefreshSession, key)
    if session is None or session.user_id != user.id or session.revoked_at is not None:
        raise HTTPException(401, 'Сессия не найдена или уже завершена')
    session.revoked_at = datetime.now(timezone.utc)
    db.commit()
    return None
