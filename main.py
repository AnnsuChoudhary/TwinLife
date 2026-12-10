import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="TwinLife", version="1.0.0")

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"


def load_local_env():
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_local_env()


@app.get("/ping")
def ping():
    return {"status": "ok"}


@app.get("/api/firebase-config")
def firebase_config():
    """Expose only Firebase web configuration; never service-account credentials."""
    required = (
        "FIREBASE_API_KEY",
        "FIREBASE_AUTH_DOMAIN",
        "FIREBASE_PROJECT_ID",
        "FIREBASE_STORAGE_BUCKET",
        "FIREBASE_MESSAGING_SENDER_ID",
        "FIREBASE_APP_ID",
    )
    values = {key: os.getenv(key, "") for key in required}
    configured = all(values.values())
    return {
        "configured": configured,
        "apiKey": values["FIREBASE_API_KEY"],
        "authDomain": values["FIREBASE_AUTH_DOMAIN"],
        "projectId": values["FIREBASE_PROJECT_ID"],
        "storageBucket": values["FIREBASE_STORAGE_BUCKET"],
        "messagingSenderId": values["FIREBASE_MESSAGING_SENDER_ID"],
        "appId": values["FIREBASE_APP_ID"],
    }


app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")