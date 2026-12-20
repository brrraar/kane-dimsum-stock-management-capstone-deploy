import os
import joblib
from app.intent import bersihkan
from app.paths import MODEL_DIR

klasifikasi = joblib.load(MODEL_DIR / "intent.pkl")
print("Model berhasil di-load!\n")

tes = [
    "stok ayam sisa berapa?",
    "bahan apa yang hampir kedaluwarsa",
    "berapa dimsum yang harus diproduksi besok",
    "cara pakai sistem ini gimana",
    "cuaca hari ini gimana",
]

for kalimat in tes:
    prediksi = klasifikasi.predict([bersihkan(kalimat)])[0]
    print(f"{kalimat!r}\n   -> intent: {prediksi}\n")

print("Ukuran file .pkl:", round(os.path.getsize(MODEL_DIR / "intent.pkl") / 1024), "KB")
print("Tipe model:", type(klasifikasi.named_steps["clf"]).__name__)