import json
import joblib
from .intent import bersihkan
from .llm import TOLAK, tanya
from .rag import cari
from .paths import MODEL_DIR, PROCESSED_DIR

klasifikasi = joblib.load(MODEL_DIR / "intent.pkl")
UKURAN_CHUNK = 1000  # pemenang eksperimen RAG (MRR 0.833 vs 0.688)

INTENT_STOK_DB = {
    "informasi_stok",
    "monitoring_persediaan",
    "riwayat_persediaan",
    "informasi_kedaluwarsa",
    "rekomendasi_kebutuhan",
}


def _ringkasan_prediksi():
    try:
        with open(PROCESSED_DIR / "forecast.json", encoding="utf-8") as f:
            fc = json.load(f)
        pred_7 = sum(p["pcs"] for p in fc.get("prediksi", [])[:7])
        return f"Prediksi penjualan 7 hari ke depan ({fc.get('model', 'SARIMA')}): {pred_7} pcs dimsum."
    except Exception:
        return ""


def _butuh_konteks_stok(pertanyaan, stok):
    teks = bersihkan(pertanyaan)
    kata_stok = (
        "stok", "sisa", "tersisa", "menipis", "habis", "restock",
        "riwayat", "pergerakan", "produksi", "batch", "kedaluwarsa",
    )
    if any(k in teks for k in kata_stok):
        return True
    return any(s.get("nama", "").lower() in teks for s in stok if s.get("nama"))



def susun_konteks(
    intent,
    pertanyaan,
    stok,
    riwayat=None,
    batches=None,
    percakapan=None,
):
    bagian = []

    # 1. Konteks data stok dari database
    if intent in INTENT_STOK_DB:
        baris_stok = [
            (
                f"- {s['nama']}: {s['jumlah']} {s['satuan']} "
                f"(minimum {s['minimum']} {s['satuan']}, "
                f"status {s.get('status', 'AMAN' if s['jumlah'] > s['minimum'] else 'MENIPIS')})"
            )
            for s in stok
        ]

        bagian.append(
            "KONDISI STOK BAHAN BAKU:\n"
            + ("\n".join(baris_stok) or "- Tidak ada data stok.")
        )

        menipis = [
            s for s in stok
            if s.get("jumlah", 0) <= s.get("minimum", 0)
        ]

        if menipis:
            baris_tipis = [
                (
                    f"- {s['nama']}: sisa {s['jumlah']} {s['satuan']} "
                    f"(minimum {s['minimum']} {s['satuan']}, "
                    f"rekomendasi restock minimal "
                    f"{max(1, round(s['minimum'] * 1.5 - s['jumlah'], 1))} "
                    f"{s['satuan']})"
                )
                for s in menipis
            ]

            bagian.append(
                "STOK MENIPIS / PERLU RESTOCK:\n"
                + "\n".join(baris_tipis)
            )
        else:
            bagian.append(
                "STOK MENIPIS / PERLU RESTOCK:\n"
                "Tidak ada bahan baku di bawah batas minimum."
            )

        if batches:
            baris_batch = [
                (
                    f"- {b['kode_batch']} ({b['bahan']}): "
                    f"sisa {b['sisa']} {b['satuan']}, "
                    f"kedaluwarsa {b.get('kedaluwarsa', '-')} "
                    f"({b.get('status_batch', '-')})"
                )
                for b in batches[:10]
            ]

            bagian.append(
                "DATA BATCH & KEDALUWARSA (FEFO):\n"
                + "\n".join(baris_batch)
            )

        if riwayat:
            baris_riwayat = [
                (
                    f"- [{r['tanggal']} {r.get('waktu', '')}] "
                    f"{r['tipe']} {r['bahan']} {r['jumlah']} "
                    f"{r['satuan']} ({r.get('keterangan', '-')})"
                )
                for r in riwayat[:10]
            ]

            bagian.append(
                "RIWAYAT PERGERAKAN STOK TERBARU:\n"
                + "\n".join(baris_riwayat)
            )

        ringkasan_fc = _ringkasan_prediksi()

        if ringkasan_fc:
            bagian.append(
                f"REKOMENDASI PRODUKSI:\n{ringkasan_fc}"
            )

    else:
        # 2. Konteks dokumen RAG
        dokumen = cari(pertanyaan, UKURAN_CHUNK)

        bagian.append(
            "PENGETAHUAN USAHA DARI DOKUMEN:\n"
            + ("\n---\n".join(dokumen) if dokumen else "Tidak ada dokumen relevan.")
        )

    # 3. Konteks percakapan sebelumnya
    if percakapan:
        baris_percakapan = []

        for pesan in percakapan[-10:]:
            role = pesan.get("role", "")
            content = str(pesan.get("content", "")).strip()

            if role not in ("user", "assistant") or not content:
                continue

            # Batasi panjang setiap pesan agar konteks tidak terlalu besar
            content = content[:1500]

            nama_role = (
                "ADMIN" if role == "user" else "ASISTEN AI"
            )

            baris_percakapan.append(
                f"{nama_role}: {content}"
            )

        if baris_percakapan:
            bagian.append(
                "RIWAYAT PERCAKAPAN SEBELUMNYA:\n"
                + "\n".join(baris_percakapan)
            )

    # 4. Instruksi penggunaan konteks
    bagian.append(
        """
INSTRUKSI KONTEKS PERCAKAPAN:

- Gunakan riwayat percakapan sebelumnya untuk memahami konteks pertanyaan terbaru.
- Jika Admin menggunakan kata seperti "itu", "tersebut", "bahan tadi",
  atau "bagaimana kalau", hubungkan dengan pembahasan sebelumnya jika relevan.
- Jangan meminta Admin mengulangi informasi yang sudah tersedia dalam riwayat.
- Gunakan data stok dan transaksi terbaru dari database sebagai sumber utama
  untuk informasi persediaan.
- Gunakan dokumen RAG sebagai sumber informasi mengenai SOP dan pengetahuan usaha.
- Jangan mengarang data yang tidak tersedia.
- Jika konteks sebelumnya tidak cukup untuk memahami pertanyaan,
  tanyakan klarifikasi secara singkat.
- Jawab pertanyaan terbaru secara langsung dan tetap relevan.
"""
    )

    return "\n\n".join(bagian)



def jawab(
    pertanyaan,
    stok,
    model="gemini-3.8-flash",
    riwayat=None,
    batches=None,
    percakapan=None,
):
    percakapan = percakapan or []

    # 1. Klasifikasi intent pertanyaan terbaru
    intent = klasifikasi.predict(
        [bersihkan(pertanyaan)]
    )[0]

    # 2. Jika pertanyaan tidak dikenali, periksa konteks sebelumnya
    if intent == "lainnya" and percakapan:
        for pesan in reversed(percakapan[-10:]):
            if pesan.get("role") != "user":
                continue

            pertanyaan_lama = pesan.get("content", "").strip()

            if not pertanyaan_lama:
                continue

            intent_lama = klasifikasi.predict(
                [bersihkan(pertanyaan_lama)]
            )[0]

            if intent_lama != "lainnya":
                intent = intent_lama
                break

    # 3. Tolak pertanyaan di luar cakupan chatbot
    if intent == "lainnya":
        return {
            "intent": intent,
            "jawaban": TOLAK,
        }

    # 4. Deteksi pertanyaan terkait stok
    if (
        intent not in INTENT_STOK_DB
        and _butuh_konteks_stok(pertanyaan, stok)
    ):
        intent = "informasi_stok"

    # 5. Susun konteks database, RAG, dan percakapan
    konteks = susun_konteks(
        intent=intent,
        pertanyaan=pertanyaan,
        stok=stok,
        riwayat=riwayat,
        batches=batches,
        percakapan=percakapan,
    )

    # 6. Kirim konteks ke model AI
    return {
        "intent": intent,
        **tanya(model, konteks, pertanyaan),
    }
