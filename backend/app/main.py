from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import deadlock_client
from app.routers import builds, heroes, leaderboard, matches, patches, players, seo



@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await deadlock_client.close()


app = FastAPI(
    title="Deadlock Stat API",
    description="Наш бэкенд: берёт данные из api.deadlock-api.com, кэширует и отдаёт фронтенду.",
    version="0.1.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


app.include_router(players.router)
app.include_router(matches.router)
app.include_router(builds.router)
app.include_router(patches.router)
app.include_router(heroes.router)
app.include_router(leaderboard.router)
app.include_router(seo.router)



@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "time": datetime.now(timezone.utc).isoformat(),
    }



@app.get("/api/hello/{name}")
async def hello(name: str, excited: bool = False):

    message = f"Привет, {name}!"
    if excited:
        message += "!!!"
    return {"message": message}
