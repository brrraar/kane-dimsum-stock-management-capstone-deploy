import re
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC
from .paths import DATASET_DIR, PROCESSED_DIR, MODEL_DIR

NORMALISASI = {
    "brp": "berapa",
    "gk": "tidak",
    "ga": "tidak",
    "gak": "tidak",
    "sy": "saya",
    "yg": "yang",
    "bs": "bisa",
    "stock": "stok",
    "exp": "kedaluwarsa",
    "expired": "kedaluwarsa",
}


def bersihkan(teks):
    teks = re.sub(r"[^a-z0-9\s]", " ", str(teks).lower())
    return " ".join(NORMALISASI.get(k, k) for k in teks.split())


def buat_pipa(clf):
    return Pipeline([
        ("tfidf", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5))),
        ("clf", clf),
    ])


def latih():
    data = pd.read_csv(DATASET_DIR / "intent.csv")
    kolom_teks = "text" if "text" in data.columns else "teks"
    X, y = data[kolom_teks].map(bersihkan), data["intent"]

    model = {
        "MultinomialNB": MultinomialNB(alpha=0.5),
        "LogisticRegression": LogisticRegression(max_iter=2000, C=5),
        "LinearSVM": LinearSVC(C=1),
    }
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    skor = {}
    baris = []

    for nama, clf in model.items():
        skor[nama] = cross_val_score(buat_pipa(clf), X, y, cv=cv, scoring="f1_macro").mean()
        print(f"\n{nama}: F1 macro = {skor[nama]:.3f}")
        print(
            classification_report(
                y,
                cross_val_predict(buat_pipa(clf), X, y, cv=cv),
                zero_division=0,
            )
        )
        baris.append({"model": nama, "f1_macro": round(float(skor[nama]), 4)})

    pd.DataFrame(baris).to_csv(PROCESSED_DIR / "metrik_intent.csv", index=False)
    terbaik = max(skor, key=skor.get)
    joblib.dump(buat_pipa(model[terbaik]).fit(X, y), MODEL_DIR / "intent.pkl")
    print("Model terpilih (disimpan ke data/models/intent.pkl):", terbaik)


if __name__ == "__main__":
    latih()
