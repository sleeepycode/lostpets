# LostPets — ЛР4. Аутентификация и авторизация

Содержимое ZIP: `backend/` (Python FastAPI, SQLAlchemy, PostgreSQL, PyJWT, Argon2id), `frontend/` (React, TypeScript, Vite, MUI).
Распакуйте архив в отдельную папку, например `C:\Projects\LostPets_Lab4`.

## Сначала PostgreSQL

Требуется Python 3.11+, PostgreSQL и Node.js, совместимый с Vite 8 (Node.js 20.19+ или 22.12+).

В psql под администратором создайте базу (роль `lostpets` из ЛР2 должна уже существовать):

```sql
CREATE DATABASE lostpets_lab4 OWNER lostpets ENCODING 'UTF8';
```

Если роль ещё не существует, сначала выполните `CREATE ROLE lostpets WITH LOGIN PASSWORD 'ваш_пароль';`. Никогда не загружайте секреты и реальные пароли в Git. Можно также указать существующую базу `lostpets` в `.env`: структура прежних таблиц сохраняется, дополнительные таблицы аутентификации будут созданы автоматически.

## Backend — PowerShell (первый терминал)

```powershell
cd C:\Projects\LostPets_Lab4\backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
py -c "import secrets; print(secrets.token_urlsafe(48))"
```

Откройте `backend/.env` и замените `CHANGE_ME` в `DATABASE_URL` на пароль роли PostgreSQL, а `JWT_SECRET=CHANGE_ME` — на **новое случайное значение**, напечатанное последней командой. Если пароль БД содержит спецсимволы @/#/:, URL-кодируйте их. Затем:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Проверьте `http://127.0.0.1:8000/health` и `http://127.0.0.1:8000/docs`.

## Frontend — PowerShell (второй терминал)

```powershell
cd C:\Projects\LostPets_Lab4\frontend
npm install
npm run dev
```

Откройте адрес Vite (обычно `http://localhost:5173`). При необходимости задайте API URL в `frontend/.env.local` как `VITE_API_URL=http://127.0.0.1:8000`.

## Проверка

В папке `backend` с установленными зависимостями:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

В папке `frontend`:

```powershell
npm run build
```

Формы авторизации и защищённые маршруты работают с FastAPI. Остальные экраны объявлений на этом этапе ещё используют localStorage из ЛР3 — это сделано намеренно; подключение всех экранов выполняется в ЛР5.

## Безопасность и совместимость

* Регистрация: `POST /api/auth/register`; вход: `POST /api/auth/login`.
* `access_token` — JWT HS256 (по умолчанию 15 минут), `refresh_token` — криптографически случайный непрозрачный токен (7 дней), в БД хранится только SHA-256-хеш refresh-токена.
* Пароли хешируются Argon2id. `/api/auth/refresh` одноразово меняет refresh-токен; повторное использование отвергается. `/api/auth/logout` отзывает текущую refresh-сессию.
* Публичные запросы: GET объявлений и GET /health. Создание/изменение/удаление животных и персональные данные требуют JWT; чужие записи не разрешены.
* В учебном frontend refresh-токен находится в sessionStorage, access-токен — в памяти. Для production рекомендуется HttpOnly Secure cookie, HTTPS, CSP и управление сеансами. Уже выданный JWT access после выхода действителен до окончания короткого срока, но refresh-токен отзывается.
* Если у вас остался пользователь из ЛР2 без пароля, он не сможет войти, пока ему локально не установят пароль. Из папки backend: `python scripts/set_legacy_password.py --email старый@example.com`, после чего пароль вводится скрытно. Скрипт предназначен только для владельца локальной базы.

## Что показать на защите

1. Форма регистрации в React → авторизованный профиль.
2. Swagger: `POST /api/auth/login` → 200 и пару токенов (сами токены на скрине закройте).
3. Swagger: `GET /api/auth/me` без Bearer → 401, с Bearer → 200.
4. pgAdmin: `SELECT u.id,u.email,c.password_hash FROM users u JOIN user_credentials c ON c.user_id=u.id;` (виден Argon2id-хеш, а не пароль).
5. Swagger: `POST /api/auth/refresh` → новая пара; повторно старый refresh → 401.
6. Выход из React и повторное использование отозванного refresh → 401.
7. Второй пользователь пытается PATCH чужое объявление → 403.
8. Терминал с `pytest -q` (5 тестов).
