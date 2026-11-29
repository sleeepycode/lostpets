# LostPets — лабораторная работа №2 (Backend, API, PostgreSQL)

## Архитектура

- `app/main.py`: FastAPI, CORS, жизненный цикл, подключение маршрутов.
- `app/api/`: HTTP-эндпоинты, параметры, статусы и ошибки.
- `app/schemas/`: Pydantic-схемы запросов и ответов.
- `app/models/`: ORM-модели SQLAlchemy и связи.
- `app/crud/`: запросы на чтение данных.
- `app/db/`: Base, engine, сессии SQLAlchemy.
- `app/core/`: конфигурация из окружения.
- `tests/`: проверки API; тестовая SQLite изолирована и используется **только в тестах**. Работающий backend предназначен для PostgreSQL.

## Модель базы данных

`users`: `id` (PK), `full_name`, `email` (UNIQUE), `created_at`.

`animals`: `id` (PK), `owner_id` (FK -> `users.id`, ON DELETE RESTRICT), `name`, `type` (Кошка/Собака), `status` (lost/found), `city`, `description`, `photo_url`, `created_at`.

Связь: **один пользователь — много объявлений**. Удаление пользователя с существующими объявлениями запрещено (HTTP 409). После удаления объявлений пользователь может быть удалён. На уровне БД есть внешний ключ и ограничения CHECK.

## Быстрый запуск на Windows (PowerShell)

Установите Python 3.11+ и PostgreSQL. Создайте пользователя и БД в `psql` под администратором:

```sql
CREATE USER lostpets WITH PASSWORD 'ваш_сложный_пароль';
CREATE DATABASE lostpets OWNER lostpets ENCODING 'UTF8';
```

Находясь в папке `backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
# Откройте .env и вместо CHANGE_ME укажите пароль созданного пользователя
python -m uvicorn app.main:app --reload
```

Если PowerShell запрещает Activate.ps1, запустите Python непосредственно:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

В `.env` используется URL вида:

```env
DATABASE_URL=postgresql+psycopg://lostpets:ВАШ_ПАРОЛЬ@localhost:5432/lostpets
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Если пароль содержит специальные символы (`@`, `#`, `:`), их нужно URL-кодировать. Не отправляйте `.env` в Git. Коммитить нужно только `.env.example`.

При запуске FastAPI создаст таблицы в PostgreSQL посредством `Base.metadata.create_all()`. Это сделано для лабораторной; для промышленного проекта изменения схемы следует оформлять миграциями Alembic.

Документация Swagger: <http://127.0.0.1:8000/docs>.

## API

| Метод | URL | Действие |
| --- | --- | --- |
| GET | `/health` | Проверка приложения |
| POST | `/api/users` | Создать пользователя |
| GET | `/api/users` | Список пользователей |
| GET | `/api/users/{id}` | Один пользователь |
| PATCH | `/api/users/{id}` | Изменить пользователя |
| DELETE | `/api/users/{id}` | Удалить пользователя |
| POST | `/api/animals` | Создать объявление |
| GET | `/api/animals` | Список объявлений (`?type=Кошка&status=lost`) |
| GET | `/api/animals/{id}` | Одно объявление |
| PATCH | `/api/animals/{id}` | Изменить объявление |
| DELETE | `/api/animals/{id}` | Удалить объявление |

**Коды:** 200 — успешное чтение/изменение; 201 — создание; 204 — удаление; 404 — запись/владелец не найдены; 409 — конфликт уникальности или связей; 422 — некорректные параметры и тело запроса.

Примеры для Swagger: сначала выполните POST `/api/users`:

```json
{"full_name":"Иван Иванов","email":"ivan@example.com"}
```

Затем POST `/api/animals` (укажите существующий `owner_id`):

```json
{"owner_id":1,"name":"Барсик","type":"Кошка","status":"lost","city":"Москва","description":"Рыжий кот потерялся рядом с парком"}
```

Проверка из папки `backend`:

```powershell
python -m pytest -q
```

Тесты проверяют CRUD, фильтры, 404, 409, 422, внешний ключ и удаление связанных записей. Они изолированы от рабочей PostgreSQL-базы.

## Контрольные вопросы

- **Маршрут API** — сочетание HTTP-метода и пути (`POST /api/animals`), которое вызывает определённую серверную функцию.
- **Pydantic-схема** — описание допустимых входных и выходных данных с валидацией.
- **SQLAlchemy-модель** — Python-класс, сопоставленный с таблицей SQL.
- **Сессия SQLAlchemy** — единица взаимодействия с БД, транзакций и фиксации изменений.
- **Первичный ключ** — уникальный идентификатор записи (`id`).
- **Внешний ключ** — ссылка на связанную запись (`owner_id`).
- **CRUD** — Create, Read, Update, Delete; основные операции с данными.
- **CORS** — ограничение браузерного доступа к API с другого origin; разрешены локальные адреса frontend.
