import time
import pandas as pd
from app.chatbot import susun_konteks
from app.llm import TOLAK, tanya
from app.paths import DATASET_DIR, PROCESSED_DIR

STOK_UJI = [
    {"nama": "Ayam giling", "jumlah": 3, "satuan": "kg", "minimum": 5},
    {"nama": "Keju", "jumlah": 8, "satuan": "kg", "minimum": 2},
]
uji = pd.read_csv(DATASET_DIR / "uji_llm.csv")

hasil = []
for model in ["gemini-3.8-flash", "gpt-6-luna"]:
    for u in uji.itertuples():
        # pertanyaan luar konteks tetap dikirim ke LLM untuk menguji penolakannya
        intent = "tanya_produk" if u.tipe == "luar" else u.intent
        r = tanya(model, susun_konteks(intent, u.pertanyaan, STOK_UJI), u.pertanyaan)
        kunci = TOLAK if u.tipe == "luar" else str(u.kunci)
        hasil.append({
            "model": model,
            "pertanyaan": u.pertanyaan,
            "tipe": u.tipe,
            "benar": kunci.lower() in r["jawaban"].lower(),
            **r,
        })
        time.sleep(5)  # jaga batas kuota

df = pd.DataFrame(hasil)
df.to_csv(PROCESSED_DIR / "jawaban_llm.csv", index=False)
print(df.pivot_table(index="model", columns="tipe", values="benar", aggfunc="mean"))
print(df.groupby("model")[["latensi", "biaya_usd"]].mean())
