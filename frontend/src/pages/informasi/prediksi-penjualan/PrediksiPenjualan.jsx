import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
} from "recharts";
import { FiRefreshCw, FiAlertCircle } from "react-icons/fi";

import api from "../../../services/api";
import ForecastOverview from "./ForecastOverview";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

const getMonthLabel = (month, year) => {
  if (month >= 1 && month <= 12) {
    return `${MONTHS[month - 1]}${
      year !== 2026 ? ` '${String(year).slice(-2)}` : ""
    }`;
  }
  return "-";
};

// =====================================================
// KARTU PREDIKSI PER PRODUK
// =====================================================

const ProductForecastCard = ({ product }) => {
  const records = Array.isArray(product.data) ? product.data : [];

  const actualRecords = records
    .filter((item) => item.type === "Aktual")
    .sort((a, b) => a.year - b.year || a.month - b.month);

  const predictionRecords = records
    .filter((item) => item.type === "Prediksi")
    .sort((a, b) => a.year - b.year || a.month - b.month);

  const lastActual = actualRecords[actualRecords.length - 1];

  const averageActual = actualRecords.length
    ? actualRecords.reduce((sum, item) => sum + Number(item.quantity || 0), 0) /
      actualRecords.length
    : 0;

  const totalPrediction = predictionRecords.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  const firstPredictionLabel = predictionRecords.length
    ? getMonthLabel(predictionRecords[0].month, predictionRecords[0].year)
    : "-";

  const lastPredictionLabel = predictionRecords.length
    ? getMonthLabel(
        predictionRecords[predictionRecords.length - 1].month,
        predictionRecords[predictionRecords.length - 1].year,
      )
    : "-";

  const lastActualLabel = lastActual
    ? getMonthLabel(lastActual.month, lastActual.year)
    : "-";

  const chartData = [
    ...actualRecords.map((item) => ({
      key: `${item.year}-${item.month}`,
      label: getMonthLabel(item.month, item.year),
      actual: Number(item.quantity) || 0,
      prediction: null,
    })),
    ...predictionRecords.map((item, index) => ({
      key: `${item.year}-${item.month}`,
      label: getMonthLabel(item.month, item.year),
      actual: null,
      prediction:
        index === 0 && lastActual
          ? Number(lastActual.quantity) || 0
          : Number(item.quantity) || 0,
    })),
  ];

  return (
    <article className="w-full min-w-0 overflow-hidden rounded-xl border border-[#E8E4E1] bg-white p-3 sm:p-4 lg:p-5">
      {/* Header produk */}
      <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <h3 className="break-words text-sm font-bold text-[#292525] sm:text-base">
            {product.name}
          </h3>

          <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
            {actualRecords.length
              ? `${getMonthLabel(
                  actualRecords[0].month,
                  actualRecords[0].year,
                )} – ${lastActualLabel}`
              : "Data aktual belum tersedia"}

            {predictionRecords.length > 0 && ` → ${lastPredictionLabel}`}
          </p>
        </div>

        <div className="flex w-fit shrink-0 items-center gap-3 rounded-lg bg-[#FBF9F8] px-3 py-2 text-[10px] sm:gap-4 sm:text-xs">
          <span className="flex items-center gap-1.5 text-gray-600">
            <span className="h-0.5 w-3 bg-[#2861B5]" />
            Aktual
          </span>

          <span className="flex items-center gap-1.5 text-gray-600">
            <span className="w-3 border-t border-dashed border-[#D9A22E]" />
            Prediksi
          </span>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg bg-[#F8F7F6] p-3">
          <p className="text-[10px] text-gray-500 sm:text-xs">
            Aktual terakhir · {lastActualLabel}
          </p>
          <p className="mt-1 break-words text-sm font-bold text-[#393333] sm:text-base">
            {formatNumber(lastActual?.quantity)} porsi
          </p>
        </div>

        <div className="min-w-0 rounded-lg bg-[#F8F7F6] p-3">
          <p className="text-[10px] text-gray-500 sm:text-xs">
            Rata-rata aktual · {actualRecords.length} bulan
          </p>
          <p className="mt-1 break-words text-sm font-bold text-[#393333] sm:text-base">
            {formatNumber(averageActual)} porsi/bulan
          </p>
        </div>

        <div className="min-w-0 rounded-lg bg-[#FFF3E2] p-3">
          <p className="text-[10px] text-[#9B6A2D] sm:text-xs">
            Prediksi · {firstPredictionLabel} – {lastPredictionLabel}
          </p>
          <p className="mt-1 break-words text-sm font-bold text-[#8A5927] sm:text-base">
            {formatNumber(totalPrediction)} porsi
          </p>
        </div>
      </div>

      {/* Grafik produk */}
      <div className="mt-4 h-[200px] w-full min-w-0 sm:mt-5 sm:h-[240px]">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 15,
                right: 12,
                left: -18,
                bottom: 5,
              }}
            >
              {firstPredictionLabel !== "-" && (
                <ReferenceArea
                  x1={firstPredictionLabel}
                  x2={lastPredictionLabel}
                  fill="#FFF3DC"
                  fillOpacity={0.7}
                  strokeOpacity={0}
                />
              )}

              <CartesianGrid
                stroke="#EEEAE7"
                strokeDasharray="2 3"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#77716E" }}
                axisLine={false}
                tickLine={false}
                minTickGap={12}
              />

              <YAxis
                tick={{ fontSize: 9, fill: "#77716E" }}
                axisLine={false}
                tickLine={false}
                width={35}
                domain={[0, "auto"]}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;

                  const item = payload[0].payload;

                  return (
                    <div className="rounded-lg border border-gray-100 bg-white p-3 shadow-lg">
                      <p className="text-xs text-gray-500">{label}</p>

                      {item.actual != null && (
                        <p className="mt-1 text-xs font-semibold text-blue-700">
                          Aktual: {formatNumber(item.actual)} porsi
                        </p>
                      )}

                      {item.prediction != null && (
                        <p className="mt-1 text-xs font-semibold text-amber-700">
                          Prediksi: {formatNumber(item.prediction)} porsi
                        </p>
                      )}
                    </div>
                  );
                }}
              />

              <Line
                type="monotone"
                dataKey="actual"
                name="Aktual"
                stroke="#2861B5"
                strokeWidth={2}
                connectNulls
                dot={{ r: 2.5, fill: "#2861B5", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="prediction"
                name="Prediksi"
                stroke="#D9A22E"
                strokeWidth={2}
                strokeDasharray="5 4"
                connectNulls
                dot={{
                  r: 3,
                  fill: "#FFFFFF",
                  stroke: "#D9A22E",
                  strokeWidth: 2,
                }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">
            Data grafik produk belum tersedia.
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap justify-between gap-2 text-[10px] text-gray-500">
        <span>Satuan: porsi terjual per bulan</span>
        <span>
          Prediksi: {firstPredictionLabel} – {lastPredictionLabel}
        </span>
      </div>
    </article>
  );
};

// =====================================================
// EVALUASI MODEL
// =====================================================

const ModelEvaluation = ({ daily }) => {
  const comparison = daily?.comparison || [];

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-xl border border-[#E8E4E1] bg-white">
      <div className="flex flex-col justify-between gap-2 p-3 sm:flex-row sm:items-center sm:p-4">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#292525] sm:text-base">
            Evaluasi Model Prediksi Total
          </h2>
          <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
            Perbandingan Baseline, Prophet, dan SARIMA · Data hingga{" "}
            {daily?.dataSampai || "-"}
          </p>
        </div>

        <span className="w-fit shrink-0 rounded-full bg-[#F9E9E9] px-3 py-1 text-[10px] font-semibold text-[#8A292F]">
          {daily?.model || "Model belum tersedia"} Terpilih
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-[11px]">
          <thead className="bg-[#F8F6F5] text-gray-600">
            <tr>
              <th className="px-3 py-3 font-semibold sm:px-4">Model</th>
              <th className="px-3 py-3 text-right font-semibold sm:px-4">
                MAE Harian
              </th>
              <th className="px-3 py-3 text-right font-semibold sm:px-4">
                WAPE Harian
              </th>
              <th className="px-3 py-3 text-right font-semibold sm:px-4">
                MAE Mingguan
              </th>
              <th className="px-3 py-3 text-right font-semibold sm:px-4">
                RMSE Mingguan
              </th>
              <th className="px-3 py-3 text-right font-semibold sm:px-4">
                WAPE Mingguan
              </th>
            </tr>
          </thead>

          <tbody>
            {comparison.map((item) => {
              const selected = item.model === daily?.model;

              return (
                <tr
                  key={item.model}
                  className={
                    selected
                      ? "bg-[#F9EAEA] font-semibold text-[#781D27]"
                      : "border-t border-gray-100 text-gray-700"
                  }
                >
                  <td className="px-3 py-3 sm:px-4">{item.model}</td>
                  <td className="px-3 py-3 text-right sm:px-4">
                    {formatNumber(item.MAE_harian)}
                  </td>
                  <td className="px-3 py-3 text-right sm:px-4">
                    {formatNumber(item["WAPE_%_harian"])}%
                  </td>
                  <td className="px-3 py-3 text-right sm:px-4">
                    {formatNumber(item.MAE_mingguan)}
                  </td>
                  <td className="px-3 py-3 text-right sm:px-4">
                    {formatNumber(item.RMSE_mingguan)}
                  </td>
                  <td className="px-3 py-3 text-right sm:px-4">
                    {formatNumber(item["WAPE_%_mingguan"])}%
                  </td>
                </tr>
              );
            })}

            {comparison.length === 0 && (
              <tr>
                <td colSpan={6} className="p-5 text-center text-gray-400">
                  Data evaluasi model belum tersedia.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

// =====================================================
// HALAMAN UTAMA
// =====================================================

const PrediksiPenjualan = () => {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchForecast = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/forecast");

      if (!response.data.success) {
        throw new Error(response.data.message || "Gagal mengambil data.");
      }

      setForecast(response.data.data);
    } catch (err) {
      console.error("Fetch Forecast Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan saat mengambil data prediksi.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[350px] w-full items-center justify-center">
        <div className="text-center">
          <FiRefreshCw className="mx-auto animate-spin text-2xl text-[#781D27]" />
          <p className="mt-3 text-sm text-gray-500">
            Memuat prediksi penjualan...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-3 rounded-xl border border-red-200 bg-white p-4 sm:m-5 sm:p-6">
        <div className="flex items-center gap-2 text-red-700">
          <FiAlertCircle />
          <h3 className="font-semibold">Gagal Memuat Data</h3>
        </div>

        <p className="mt-2 break-words text-sm text-gray-600">{error}</p>

        <button
          onClick={fetchForecast}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#781D27] px-4 py-2 text-sm text-white hover:bg-[#641820]"
        >
          <FiRefreshCw size={15} />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!forecast) return null;

  return (
    <main className="min-h-full w-full min-w-0 bg-[#F7F6F4] p-3 sm:p-4 lg:p-6">
      <div className="w-full min-w-0 space-y-5 lg:space-y-6">
        {/* HEADER */}
        <header className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8A292F]">
              Informasi / Analitik Penjualan
            </p>

            <h1 className="mt-1 text-xl font-bold text-[#292525] sm:text-2xl">
              Prediksi Penjualan
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Lihat estimasi total penjualan harian dan tren bulanan untuk tiap
              produk.
            </p>
          </div>

          <div className="flex w-fit max-w-full items-center gap-2 rounded-lg border border-[#E8E4E1] bg-white px-3 py-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#8A292F]" />

            <span className="text-[10px] text-gray-600 sm:text-xs">
              Data hingga {forecast.daily?.dataSampai || "-"}
            </span>

            <button
              onClick={fetchForecast}
              title="Refresh data"
              className="ml-1 shrink-0 text-gray-500 transition hover:text-[#781D27]"
            >
              <FiRefreshCw size={14} />
            </button>
          </div>
        </header>

        {/* 01 - PREDIKSI TOTAL */}
        <ForecastOverview daily={forecast.daily} />

        {/* 02 - PREDIKSI PER PRODUK */}
        <section className="w-full min-w-0 space-y-4">
          <div className="flex min-w-0 flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A292F]">
                02 / Per Produk
              </p>

              <h2 className="mt-1 text-base font-bold text-[#292525] sm:text-lg">
                Prediksi Per Produk
              </h2>

              <p className="text-xs text-gray-500">
                Bandingkan penjualan aktual dengan estimasi bulanan tiap produk.
              </p>
            </div>

            <span className="w-fit shrink-0 rounded-full bg-white px-3 py-1.5 text-[10px] text-gray-600">
              {forecast.products?.length || 0} Produk · Prediksi Bulanan
            </span>
          </div>

          {forecast.products?.length > 0 ? (
            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:gap-4">
              {forecast.products.map((product) => (
                <ProductForecastCard key={product.name} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[#E8E4E1] bg-white p-8 text-center text-sm text-gray-500">
              Data prediksi produk belum tersedia.
            </div>
          )}
        </section>

        {/* 03 - EVALUASI MODEL */}
        <ModelEvaluation daily={forecast.daily} />
      </div>
    </main>
  );
};

export default PrediksiPenjualan;
