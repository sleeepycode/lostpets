# LostPets — ЛР5. Интеграция frontend и backend

Содержимое ZIP: `backend/` (Python FastAPI, SQLAlchemy, PostgreSQL, PyJWT, Argon2id), `frontend/` (React, TypeScript, Vite, MUI).
Распакуйте архив в отдельную папку, например `C:\Projects\LostPets_Lab5`.

## Сначала PostgreSQL

Требуется Python 3.11+, PostgreSQL и Node.js, совместимый с Vite 8 (Node.js 20.19+ или 22.12+).

В psql под администратором создайте базу (роль `lostpets` из ЛР2 должна уже существовать):

```sql
CREATE DATABASE lostpets_lab5 OWNER lostpets ENCODING 'UTF8';
```

Если роль ещё не существует, сначала выполните `CREATE ROLE lostpets WITH LOGIN PASSWORD 'ваш_пароль';`. Никогда не загружайте секреты и реальные пароли в Git. Можно также указать существующую базу `lostpets` в `.env`: структура прежних таблиц сохраняется, дополнительные таблицы аутентификации будут созданы автоматически.

## Backend — PowerShell (первый терминал)

```powershell
cd C:\Projects\LostPets_Lab5\backend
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
cd C:\Projects\LostPets_Lab5\frontend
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

Каталог, подробности, создание, изменение, удаление и профиль используют настоящие API-запросы к PostgreSQL. Демонстрационные объявления и localStorage как источник данных удалены. Поиск по фото остаётся демонстрационной фильтрацией по виду, но его результаты берутся из PostgreSQL.

## Безопасность и совместимость

* Регистрация: `POST /api/auth/register`; вход: `POST /api/auth/login`.
* `access_token` — JWT HS256 (по умолчанию 15 минут), `refresh_token` — криптографически случайный непрозрачный токен (7 дней), в БД хранится только SHA-256-хеш refresh-токена.
* Пароли хешируются Argon2id. `/api/auth/refresh` одноразово меняет refresh-токен; повторное использование отвергается. `/api/auth/logout` отзывает текущую refresh-сессию.
* Публичные запросы: GET объявлений и GET /health. Создание/изменение/удаление животных и персональные данные требуют JWT; чужие записи не разрешены.
* В учебном frontend refresh-токен находится в sessionStorage, access-токен — в памяти. Для production рекомендуется HttpOnly Secure cookie, HTTPS, CSP и управление сеансами. Уже выданный JWT access после выхода действителен до окончания короткого срока, но refresh-токен отзывается.
* Если у вас остался пользователь из ЛР2 без пароля, он не сможет войти, пока ему локально не установят пароль. Из папки backend: `python scripts/set_legacy_password.py --email старый@example.com`, после чего пароль вводится скрытно. Скрипт предназначен только для владельца локальной базы.

## Что показать на защите

1. Два запущенных терминала (FastAPI и Vite), `GET /health` и `/docs`.
2. Форма входа / регистрации → личный кабинет.
3. Каталог без записей: сообщение «Объявлений пока нет» (реальный GET /api/animals → []).
4. Создать объявление с фотографией → страница созданной записи; в Swagger видно POST /api/photos и POST /api/animals.
5. pgAdmin: `SELECT id,owner_id,name,type,status,city,photo_url FROM animals ORDER BY id;` — реальная запись.
6. Редактирование своего объявления (изменить город) → обновлённая карточка и SQL-результат.
7. Второй аккаунт: отсутствуют кнопки редактирования чужого объявления, а прямой PATCH → 403.
8. Удаление своего объявления → его больше нет в каталоге и таблице.
9. Профиль: изменение ФИО/email и выход; также показываются ошибки при некорректном вводе.
10. Вывод `python -m pytest -q` и `npm run build`, актуальный README.
