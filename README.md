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

Открыть http://localhost:5173. Страница игрока ходит в наш бэкенд (`/api/...` → порт 8000),
поэтому бэкенд должен быть запущен в соседнем терминале. Страница «Герои» пока берёт данные
напрямую из api.deadlock-api.com (адреса — в `frontend/src/api.js`).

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
