"""Local administrator-only recovery for a user created in Lab 2 (without credentials).
Run from backend: python scripts/set_legacy_password.py --email ivan@example.com
Requires configured backend/.env; never provide password on command line.
"""
import argparse
import getpass
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sqlalchemy import select
from app.db.database import get_engine
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.auth import UserCredentials


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--email', required=True)
    args = parser.parse_args()
    password = getpass.getpass('New password (at least 8 characters): ')
    if len(password) < 8:
        raise SystemExit('Password must contain at least 8 characters')
    from app.core.security import hash_password
    with Session(get_engine()) as db:
        user = db.scalar(select(User).where(User.email == args.email.lower()))
        if not user:
            raise SystemExit('User not found')
        if db.get(UserCredentials, user.id):
            raise SystemExit('Account already has credentials; password reset disabled here')
        db.add(UserCredentials(user_id=user.id, password_hash=hash_password(password)))
        db.commit()
        print('Credentials set for existing user.')


if __name__ == '__main__':
    main()
