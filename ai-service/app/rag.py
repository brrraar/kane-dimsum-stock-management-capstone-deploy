import glob
import chromadb
import pandas as pd
from .paths import VECTOR_STORE_DIR, BUSINESS_DOCS_DIR, DATASET_DIR, PROCESSED_DIR

embedder = None
db = chromadb.PersistentClient(path=str(VECTOR_STORE_DIR))


def get_embedder():
    global embedder

    if embedder is None:
        from sentence_transformers import SentenceTransformer

        print("Memuat model embedding multilingual-e5-small...")
        embedder = SentenceTransformer("intfloat/multilingual-e5-small")

    return embedder


def potong(teks, ukuran, overlap):
    hasil, awal = [], 0
    while awal < len(teks):
        akhir = min(awal + ukuran, len(teks))
        if akhir < len(teks):  # jangan memotong di tengah kata
            spasi = teks.rfind(" ", awal + overlap + 1, akhir)
            akhir = spasi if spasi != -1 else akhir
        hasil.append(teks[awal:akhir].strip())
        if akhir == len(teks):
            break
        awal = akhir - overlap
    return hasil


def bangun(ukuran):
    nama = f"kane_{ukuran}"
    if nama in [getattr(c, "name", c) for c in db.list_collections()]:
        db.delete_collection(nama)
    koleksi = db.create_collection(nama, metadata={"hnsw:space": "cosine"})
    chunks = []
    for path in sorted(glob.glob(str(BUSINESS_DOCS_DIR / "*.md"))):
        with open(path, encoding="utf-8") as f:
            chunks += potong(f.read(), ukuran, ukuran // 10)
    vektor = get_embedder().encode([f"passage: {c}" for c in chunks], normalize_embeddings=True)
    koleksi.add(
        ids=[str(i) for i in range(len(chunks))],
        documents=chunks,
        embeddings=vektor.tolist(),
    )
    print(f"chunk {ukuran}: {len(chunks)} potongan")


def cari(pertanyaan, ukuran=500, k=3):
    vektor = get_embedder().encode([f"query: {pertanyaan}"], normalize_embeddings=True)
    r = db.get_collection(f"kane_{ukuran}").query(
        query_embeddings=vektor.tolist(),
        n_results=k,
    )
    return r["documents"][0]


def evaluasi():
    uji = pd.read_csv(DATASET_DIR / "uji_rag.csv")
    baris = []
    for ukuran, k in [(500, 3), (1000, 3), (500, 4), (1000, 2)]:
        hit, mrr, panjang = 0, 0, 0
        for u in uji.itertuples():
            docs = cari(u.pertanyaan, ukuran, k)
            posisi = next(
                (i for i, d in enumerate(docs, 1) if str(u.kunci).lower() in d.lower()),
                0,
            )
            hit += posisi > 0
            mrr += 1 / posisi if posisi else 0
            panjang += sum(map(len, docs))
        n = len(uji)
        baris.append({
            "chunk": ukuran,
            "k": k,
            "hit_rate": round(hit / n, 3),
            "MRR": round(mrr / n, 3),
            "rata2_karakter": panjang // n,
        })
    tabel = pd.DataFrame(baris)
    print(tabel.to_string(index=False))
    tabel.to_csv(PROCESSED_DIR / "metrik_rag.csv", index=False)


if __name__ == "__main__":
    bangun(500)
    bangun(1000)
    evaluasi()