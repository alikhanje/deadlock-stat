# Deadlock Stat

Фан-сайт статистики Deadlock: мета героев, сборки с высоких рангов, профили игроков и лидерборд Valve в одном месте.

## Обзор

Deadlock Stat берёт данные из открытого [Deadlock API](https://api.deadlock-api.com), считает по ним собственную аналитику и отдаёт её React-интерфейсу через бэкенд на FastAPI. Сайт задуман как быстрая шпаргалка перед игрой: кто сейчас силён, что собирать и в каком порядке качать способности. Ключи, регистрация и база данных не нужны.

## Возможности

- Тир-лист меты Ascendant+ за 7 дней с собственным рейтингом из 100, сгруппированный по ролям: Спирит Керри, Ган Керри, Саппорты, Танки, Флекс.
- Страница героя: популярная сборка, порядок прокачки способностей, предметы по стадиям игры, свежие матчи на высоких рангах.
- Таблица всех героев с фильтром по рангу (Initiate … Eternus).
- Поиск игрока по нику, SteamID или ссылке на Steam: ранг, сводка, сигнатурный герой, история матчей.
- Страница матча: обе команды, K/D/A, урон, предметы.
- Лидерборд Valve по регионам и топ-10 на главной.
- Патчноуты: последний патч целиком и архив.
- Кэш ответов в памяти бэкенда и запуск всего сайта одной командой через Docker.

## Архитектура

- `backend/` — FastAPI: клиент Deadlock API с кэшем (`deadlock_client.py`, `cache.py`), расчёты меты, сборок, ролей и порядка прокачки (`meta.py`, `hero_builds.py`, `hero_roles.py`, `ability_order.py`), роутеры в `app/routers/`.
- `frontend/` — React + Vite: страницы в `src/pages/`, компоненты в `src/components/`, все запросы идут через наш `/api`.
- `frontend/nginx.conf` — в Docker отдаёт собранный сайт и проксирует `/api` в бэкенд.
- `docker-compose.yml` — локальный запуск обоих сервисов.

## Стек

- Python 3.14
- FastAPI, Uvicorn, httpx
- Deadlock API
- React 19
- React Router 7
- Vite 7
- nginx
- Docker Compose

## Быстрый старт (Docker)

Запусти Docker Desktop (дождись **Engine running**) и подними весь сайт:

```bash
docker compose up --build -d
```

Сервисы:

- UI: http://localhost:8080
- API: доступен только внутри Docker, снаружи через `http://localhost:8080/api/...`

Остановить: `docker compose down`. Логи: `docker compose logs -f`.

## Локальная разработка

Нужны Python 3.11+ и Node.js 20.19+. Бэкенд и фронтенд запускаются в двух терминалах.

### Backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload
```

На macOS / Linux: `python3 -m venv .venv` и `.venv/bin/python` вместо `.\.venv\Scripts\python`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Сайт откроется на http://localhost:5173. Vite проксирует `/api` на бэкенд `http://localhost:8000`,
интерактивная документация API — http://localhost:8000/docs.

## Настройки

Переменные окружения не нужны, основные параметры заданы в коде:

- `MIN_BADGE`, `MIN_RANK_NAME`, `META_DAYS` (`backend/app/routers/builds.py`) — ранг и период для меты и сборок.
- `ROLES` (`backend/app/hero_roles.py`) — какой герой в какой роли; кто никуда не попал, уходит во «Флекс».
- `MIN_TOOK` (`backend/app/ability_order.py`) — где обрывать общий порядок прокачки.
- `MIN_COST` (`backend/app/hero_builds.py`) — от какой цены предмет считается частью финальной сборки.

## API

Полный список с примерами — на `/docs`. Основные группы:

- `/api/heroes` — статистика героев, ранги, герои на подъёме после патча.
- `/api/builds` — мета, свежие и популярные сборки, страница героя (`/heroes/{slug}`, `/final`, `/abilities`, `/matches`).
- `/api/players` — поиск, профиль и история матчей игрока.
- `/api/matches/{match_id}` — подробности матча.
- `/api/leaderboard?region=Europe` — лидерборд региона.
- `/api/patches` — патчноуты.

## Тесты

```powershell
cd backend
.\.venv\Scripts\python -m pytest
```
