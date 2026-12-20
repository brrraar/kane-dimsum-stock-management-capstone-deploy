from app.paths import PROCESSED_DIR
import json
import logging
import numpy as np
import pandas as pd
from prophet import Prophet
from statsmodels.tsa.statespace.sarimax import SARIMAX

logging.getLogger("cmdstanpy").disabled = True

data = pd.read_csv(PROCESSED_DIR / "harian.csv", parse_dates=["ds"])[["ds", "y"]]
BATAS = pd.Timestamp("2026-07-01")
train = data[data.ds < BATAS]
MULAI_UJI = pd.date_range(BATAS, data.ds.max() - pd.Timedelta(days=6), freq="7D")

# Tanggal hari raya 2026
RAYA = pd.DataFrame(
    [("nyepi", "2026-03-19"), ("lebaran", "2026-03-21"), ("galungan", "2026-06-17")],
    columns=["holiday", "ds"],
)
RAYA["ds"] = pd.to_datetime(RAYA["ds"])
RAYA["lower_window"], RAYA["upper_window"] = -7, 1


def prophet_pred(latih, n):
    m = Prophet(
        weekly_seasonality=True,
        yearly_seasonality=False,
        daily_seasonality=False,
        holidays=RAYA,
        changepoint_prior_scale=0.05,
    )
    m.fit(latih)
    depan = m.make_future_dataframe(periods=n, include_history=False)
    return m.predict(depan)["yhat"].clip(lower=0).to_numpy()


def sarima_fit(y, order, seasonal):
    return SARIMAX(
        y,
        order=order,
        seasonal_order=seasonal,
        enforce_stationarity=False,
        enforce_invertibility=False,
    ).fit(disp=False)


# Parameter SARIMA dipilih lewat AIC, hanya dari data latih awal
kandidat = [
    ((p, 1, q), (P, 0, Q, 7))
    for p in range(3)
    for q in range(3)
    for P in range(2)
    for Q in range(2)
]
order, seasonal = min(kandidat, key=lambda k: sarima_fit(train.y.to_numpy(), *k).aic)


def sarima_pred(latih, n):
    model = sarima_fit(latih.y.to_numpy(), order, seasonal)
    return np.clip(model.forecast(n), 0, None)


def baseline_pred(latih, n):
    """Pembanding: rata-rata 28 hari terakhir."""
    return np.repeat(latih.y.tail(28).mean(), n)


def metrik(asli, pred):
    err = asli - pred
    return {
        "MAE": round(float(np.mean(np.abs(err))), 2),
        "RMSE": round(float(np.sqrt(np.mean(err ** 2))), 2),
        "WAPE_%": round(float(np.abs(err).sum() / asli.sum() * 100), 2),
    }


def evaluasi(f):
    asli, pred = [], []
    for mulai in MULAI_UJI:
        latih = data[data.ds < mulai]
        uji = data[data.ds >= mulai].head(7)
        asli.append(uji.y.to_numpy())
        pred.append(f(latih, 7))
    harian = metrik(np.concatenate(asli), np.concatenate(pred))
    mingguan = metrik(
        np.array([a.sum() for a in asli]),
        np.array([p.sum() for p in pred]),
    )
    return {
        **{f"{k}_harian": v for k, v in harian.items()},
        **{f"{k}_mingguan": v for k, v in mingguan.items()},
    }


MODEL = {"Baseline": baseline_pred, "Prophet": prophet_pred, "SARIMA": sarima_pred}
tabel = pd.DataFrame({nama: evaluasi(f) for nama, f in MODEL.items()}).T
print("SARIMA:", order, seasonal)
print(tabel.T.to_string())
tabel.to_csv(PROCESSED_DIR / "metrik_forecast.csv")

terbaik = tabel.drop("Baseline")["WAPE_%_mingguan"].idxmin()
HORIZON = 14
pred = MODEL[terbaik](data, HORIZON)
tanggal = pd.date_range(data.ds.max() + pd.Timedelta(days=1), periods=HORIZON)
perbandingan = [
    {"model": nama, **{k: float(v) for k, v in row.items()}}
    for nama, row in tabel.iterrows()
]

with open(PROCESSED_DIR / "forecast.json", "w", encoding="utf-8") as f:
    json.dump(
        {
            "model": terbaik,
            "sarima_order": f"{order}{seasonal}",
            "metrik": tabel.loc[terbaik].to_dict(),
            "perbandingan": perbandingan,
            "data_sampai": str(data.ds.max().date()),
            "prediksi": [
                {"tanggal": str(t.date()), "pcs": int(round(float(v)))}
                for t, v in zip(tanggal, pred)
            ],
        },
        f,
        indent=2,
    )
print("Model terpilih:", terbaik)