import json
import os
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from .chatbot import jawab
from .paths import AI_SERVICE_DIR, PROCESSED_DIR

load_dotenv(AI_SERVICE_DIR / ".env")
app = FastAPI(title="Kane Dimsum AI Service")


def cek_kunci(x_api_key: str = Header(default="")):
    if x_api_key != os.environ.get("AI_API_KEY", ""):
        raise HTTPException(401, "Kunci API salah")


class Pertanyaan(BaseModel):
    pertanyaan: str = Field(min_length=1, max_length=500)
    stok: list[dict] = Field(default_factory=list)
    batches: list[dict] = Field(default_factory=list)
    riwayat: list[dict] = Field(default_factory=list)
    percakapan: list[dict] = Field(default_factory=list)
    model: str = "gemini-3.8-flash"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/forecast", dependencies=[Depends(cek_kunci)])
def forecast():
    with open(PROCESSED_DIR / "forecast.json", encoding="utf-8") as f:
        return json.load(f)


@app.post("/chat", dependencies=[Depends(cek_kunci)])
def chat(p: Pertanyaan):
    if p.model not in ("gemini-3.8-flash", "gpt-6-luna"):
        raise HTTPException(400, "Model tidak dikenal")

    try:
        return jawab(
            pertanyaan=p.pertanyaan,
            stok=p.stok,
            model=p.model,
            riwayat=p.riwayat,
            batches=p.batches,
            percakapan=p.percakapan,
        )
    except Exception as e:
        print("Chat gagal:", e)
        raise HTTPException(
            503,
            "Layanan AI sedang tidak bisa diakses",
        )