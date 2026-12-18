# Deadlock Stat

Deadlock fan stats site: hero meta, high-rank builds, player profiles and the Valve leaderboard in one place.

## Overview

Deadlock Stat pulls data from the open [Deadlock API](https://api.deadlock-api.com), computes its own analytics on top of it and serves the results to a React UI through a FastAPI backend. It is meant as a quick pre-game cheat sheet: who is strong right now, what to build and in which order to level abilities. No API keys, sign-up or database required.

## Features

- Ascendant+ meta tier list for the last 7 days with our own score out of 100, grouped by role: Spirit Carry, Gun Carry, Supports, Tanks, Flex.
- Hero page: popular build with the top 5 player builds, ability order, items by game stage, recent high-rank matches.
- Table of all heroes with a rank filter (Initiate … Eternus).
- Player search by nickname, SteamID or Steam profile link: rank, summary, signature hero, match history.
- Match form in the player's history: a green or red triangle on the hero icon shows a game better or worse than the player's usual one on that hero, and a triangle next to souls compares them with players of the same rank, hero and match length.
- Match page: both teams, K/D/A, damage, items.
- Valve leaderboard by region, plus a top-10 preview on the home page.
- Patch notes: the latest patch in full and an archive.
- Russian and English UI with a switch in the header.
- New Year theme from December 1 to January 14 (snow, garland, countdown) with an off switch in the header.
- In-memory response cache on the backend and a one-command Docker setup.

## Architecture

- `backend/` - FastAPI: Deadlock API client with cache (`deadlock_client.py`, `cache.py`), meta, build, role and ability order and player form calculations (`meta.py`, `hero_builds.py`, `hero_roles.py`, `ability_order.py`, `player_analysis.py`), routers in `app/routers/`.
- `frontend/` - React + Vite: pages in `src/pages/`, components in `src/components/`, translations in `src/locales/` (`i18n.jsx`); every request goes through our `/api`.
- `frontend/nginx.conf` - in Docker, serves the built site and proxies `/api` to the backend.
- `docker-compose.yml` - local orchestration of both services.

## Stack

- Python 3.14
- FastAPI, Uvicorn, httpx
- Deadlock API
- React 19
- React Router 7
- Vite 7
- nginx
- Docker Compose

## Quick Start (Docker)

Start Docker Desktop (wait for **Engine running**) and bring up the whole site:

```bash
docker compose up --build -d
```

Services:

- UI: http://localhost:8080
- API: internal to Docker, reachable through `http://localhost:8080/api/...`

Stop: `docker compose down`. Logs: `docker compose logs -f`.

## Local Development

Requires Python 3.11+ and Node.js 20.19+. Run the backend and the frontend in two terminals.

### Backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload
```

On macOS / Linux use `python3 -m venv .venv` and `.venv/bin/python` instead of `.\.venv\Scripts\python`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The site runs at http://localhost:5173. Vite proxies `/api` to the backend at `http://localhost:8000`;
interactive API docs are at http://localhost:8000/docs.

## Configuration

No environment variables needed; the main parameters live in code:

- `MIN_BADGE`, `MIN_RANK_NAME`, `META_DAYS` (`backend/app/routers/builds.py`) - rank and period for the meta and builds.
- `ROLES` (`backend/app/hero_roles.py`) - which hero belongs to which role; heroes not listed go to Flex.
- `MIN_TOOK` (`backend/app/ability_order.py`) - where the common ability path is cut off.
- `MIN_COST` (`backend/app/hero_builds.py`) - minimum item price to count as part of the final build.
- `frontend/src/locales/ru.js`, `en.js` - UI texts; add a key to both files when adding new text.

## API

Full list with examples at `/docs`. Main groups:

- `/api/heroes` - hero stats, ranks, heroes rising after the latest patch.
- `/api/builds` - meta, recent and popular builds, hero page (`/heroes/{slug}`, `/final`, `/abilities`, `/matches`).
- `/api/players` - player search, profile and match history.
- `/api/matches/{match_id}` - match details.
- `/api/leaderboard?region=Europe` - regional leaderboard.
- `/api/patches` - patch notes.

## Tests

```powershell
cd backend
.\.venv\Scripts\python -m pytest
```

## Screenshots

![Home page](docs/screenshots/home.png)
![Meta tier list by role](docs/screenshots/meta.png)
![Hero page with player builds and ability order](docs/screenshots/hero.png)
![Player profile with match form](docs/screenshots/player.png)
