"""Password hashing and short-lived JWT access tokens.

Refresh tokens are opaque, randomly generated, and only SHA-256 digests are saved in SQL.
"""
from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import jwt
from jwt import InvalidTokenError
from argon2 import PasswordHasher, exceptions
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.db.database import get_db
from app.models.auth import UserCredentials
from app.models.user import User

hasher = PasswordHasher(time_cost=2, memory_cost=65536, parallelism=2)
bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return hasher.hash(password)


def verify_password(hash_value: str, password: str) -> bool:
    try:
        return hasher.verify(hash_value, password)
    except (exceptions.VerificationError, exceptions.InvalidHashError):
        return False


def hash_refresh(token: str) -> str:
    return hashlib.sha256(token.encode('utf-8')).hexdigest()


def new_refresh() -> str:
    return secrets.token_urlsafe(48)


def jwt_key() -> str:
    key = get_settings().jwt_secret
    if len(key) < 32 or 'CHANGE_ME' in key:
        raise RuntimeError('Set JWT_SECRET to a random value of at least 32 characters in backend/.env')
    return key


def make_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {'sub': str(user_id), 'type': 'access', 'jti': secrets.token_hex(16),
         'iat': now, 'exp': now + timedelta(minutes=get_settings().access_minutes), 'iss': 'lostpets'},
        jwt_key(), algorithm='HS256',
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    unauthorized = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                                 detail='Требуется действующий access token',
                                 headers={'WWW-Authenticate': 'Bearer'})
    if credentials is None:
        raise unauthorized
    try:
        payload = jwt.decode(credentials.credentials, jwt_key(), algorithms=['HS256'],
                             issuer='lostpets', options={'require': ['sub', 'exp', 'iat', 'type']})
        if payload.get('type') != 'access':
            raise unauthorized
        user_id = int(payload['sub'])
        if user_id <= 0:
            raise unauthorized
    except (InvalidTokenError, ValueError, TypeError):
        raise unauthorized from None
    user = db.get(User, user_id)
    credentials_record = db.get(UserCredentials, user_id)
    if user is None or credentials_record is None:
        raise unauthorized
    return user


def ensure_owner(target_id: int, current: User) -> None:
    if target_id != current.id:
        raise HTTPException(403, 'Недостаточно прав для этой операции')
