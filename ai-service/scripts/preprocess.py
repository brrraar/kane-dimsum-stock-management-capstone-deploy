from app.paths import DATASET_DIR, PROCESSED_DIR
import re
import pandas as pd

df = pd.read_csv(DATASET_DIR / "penjualan.csv", parse_dates=["Tanggal Transaksi"])

# Isi kemasan produk tanpa angka "pcs" (hampers, dll.), sesuai info UMKM
# contoh: {"basket eid hampers": 20}
ISI_MANUAL = {}


def isi_pcs(nama):
    nama = str(nama).lower().strip()
    if nama in ISI_MANUAL:
        return ISI_MANUAL[nama]
    cocok = re.search(r"(\d+)\s*pcs", nama)
    return int(cocok.group(1)) if cocok else 0


df["isi_pcs"] = df["Nama Barang"].apply(isi_pcs)
df["total_pcs"] = df["Qty"] * df["isi_pcs"]
df["borongan"] = df["Qty"] >= 50

tanpa_isi = df.loc[df["isi_pcs"] == 0, "Nama Barang"].value_counts()
tanpa_isi.to_csv(PROCESSED_DIR / "produk_tanpa_isi.csv")

semua_hari = pd.date_range(df["Tanggal Transaksi"].min(), df["Tanggal Transaksi"].max())


def deret(data):
    return data.groupby("Tanggal Transaksi")["total_pcs"].sum().reindex(semua_hari, fill_value=0)


harian = pd.DataFrame({
    "ds": semua_hari,
    "y": deret(df[~df["borongan"]]).values,
    "y_borongan": deret(df[df["borongan"]]).values,
})
harian.to_csv(PROCESSED_DIR / "harian.csv", index=False)
print(harian.describe())
print("Baris borongan:", int(df["borongan"].sum()))
print("Produk tanpa isi pcs:", len(tanpa_isi))