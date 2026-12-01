from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Deadlock Stat API",
    description="Наш бэкенд: берёт данные из api.deadlock-api.com, кэширует и отдаёт фронтенду.",
    version="0.1.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)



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
