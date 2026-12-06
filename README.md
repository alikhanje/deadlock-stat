# Deadlock Stat

Фан-сайт статистики Deadlock: профиль и матчи игрока, винрейт/пикрейт героев, сборки, патчноуты.
Данные — из открытого API https://api.deadlock-api.com.

- `backend/` — Python, FastAPI (порт 8000)
- `frontend/` — React + Vite (порт 5173)

## Запуск фронтенда

```powershell
cd frontend
npm install        # только первый раз — скачивает React и Vite в node_modules
npm run dev        # запустить dev-сервер
```

Открыть http://localhost:5173. Все страницы ходят в наш бэкенд (`/api/...` → порт 8000 через прокси Vite),
поэтому бэкенд должен быть запущен в соседнем терминале. Адреса запросов — в `frontend/src/api.js`.

## Страницы

| Адрес | Что показывает |
|---|---|
| `/` | Главная: поиск игрока, 6 героев, прибавивших в винрейте после последнего патча, 5 свежих сборок с высоких рангов, последний патч (дата, минорный/крупный) |
| `/heroes` | Таблица героев за 30 дней: винрейт, пикрейт, KDA, матчи; клик по герою — его сборка |
| `/builds` | Мета Ascendant+ за 7 дней: тир-лист S–D с нашим рейтингом из 100 |
| `/builds/<герой>` | Предметы по стадиям игры и последние 10 игр на высоких рангах |
| `/patches` | Последний патч целиком и архив прошлых патчей |
| `/player/<id>` | Профиль игрока: ранг, статистика, любимые герои, матчи |
| `/match/<id>` | Матч: обе команды, K/D/A, урон, предметы |

## Эндпоинты бэкенда

| Эндпоинт | Описание |
|---|---|
| `GET /api/players/search?q=` | Поиск игрока по нику, SteamID или ссылке на профиль |
| `GET /api/players/{account_id}` | Профиль, ранг, сводка, любимые герои |
| `GET /api/players/{account_id}/matches` | История матчей (`limit`, `offset`) |
| `GET /api/matches/{match_id}` | Подробности матча |
| `GET /api/heroes` | Статистика всех героев за 30 дней |
| `GET /api/heroes/rising` | Герои, прибавившие в винрейте после последнего патча (сравнение с неделей до него) |
| `GET /api/builds/meta` | Тир-лист героев (Ascendant+, 7 дней) |
| `GET /api/builds/recent?limit=5` | Последние матчи Ascendant+ и сборка самого богатого игрока |
| `GET /api/builds/heroes/{slug}` | Предметы героя по стадиям игры |
| `GET /api/builds/heroes/{slug}/matches` | Последние игры на герое на высоких рангах |
| `GET /api/patches` | Все патчи (текст разобран в безопасные блоки, тип `major`/`minor`) |
| `GET /api/patches/latest` | Последний патч без текста |

## Запуск бэкенда

```powershell
cd backend
.\.venv\Scripts\Activate.ps1      # активировать виртуальное окружение
uvicorn app.main:app --reload     # запустить сервер
```

Открыть http://localhost:8000/docs — там интерактивная документация всех эндпоинтов.

Тесты:

```powershell
cd backend
.\.venv\Scripts\python -m pytest
```

Первая установка (если `.venv` ещё нет):

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
