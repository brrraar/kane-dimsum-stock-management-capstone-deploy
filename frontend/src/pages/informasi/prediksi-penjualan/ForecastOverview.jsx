
import DailyForecastChart from "./DailyForecastChart";

export default function ForecastOverview({ daily }) {
  const predictions = daily?.predictions || [];

  const totalPrediction = predictions.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  const averagePrediction =
    predictions.length > 0
      ? totalPrediction / predictions.length
      : 0;

  const formatNumber = (value) =>
    new Intl.NumberFormat("id-ID", {
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
      "id-ID",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const firstDate = predictions[0]?.date;
  const lastDate = predictions[predictions.length - 1]?.date;

  return (
    <section className="w-full min-w-0">
      <div className="grid w-full min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:grid-cols-3">

        {/* Ringkasan prediksi */}
        <div className="flex min-w-0 flex-col justify-between bg-[#A00000] p-4 text-white sm:p-5 md:col-span-1">
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-white/70 sm:text-xs">
              01 / Semua Produk
            </p>

            <h2 className="text-lg font-bold leading-tight sm:text-xl">
              Prediksi Total Penjualan
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-white/80 sm:text-sm">
              Estimasi unit terjual per hari dari seluruh produk.
            </p>
          </div>

          <div className="mt-6 space-y-4 sm:mt-8">
            <div>
              <p className="text-xs text-white/70">
                Total Prediksi
              </p>

              <p className="mt-1 text-3xl font-bold sm:text-4xl">
                {formatNumber(totalPrediction)}
                <span className="ml-1 text-sm font-medium">pcs</span>
              </p>

              <p className="mt-1 text-[10px] text-white/70">
                Gabungan semua produk
              </p>
            </div>

            <div className="border-t border-white/20 pt-3">
              <p className="text-xs text-white/70">
                Rata-rata Penjualan Harian
              </p>

              <p className="mt-1 text-xl font-semibold">
                {formatNumber(averagePrediction)} pcs
              </p>
            </div>

            <div className="border-t border-white/20 pt-3">
              <p className="text-xs text-white/70">
                Periode Prediksi
              </p>

              <p className="mt-1 text-sm font-medium">
                {firstDate && lastDate
                  ? `${formatDate(firstDate)} – ${formatDate(lastDate)}`
                  : "Belum tersedia"}
              </p>
            </div>
          </div>
        </div>

        {/* Grafik prediksi harian */}
        <div className="w-full min-w-0 p-4 sm:p-5 md:col-span-2">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-gray-800 sm:text-base">
                Prediksi Penjualan Harian
              </h3>

              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                Estimasi penjualan seluruh produk setiap hari.
              </p>
            </div>

            <span className="w-fit shrink-0 rounded-full bg-gray-100 px-3 py-1 text-[10px] font-medium text-gray-600 sm:text-xs">
              Model: {daily?.model || "SARIMA"}
            </span>
          </div>

          <div className="h-[230px] w-full min-w-0 sm:h-[260px]">
            <DailyForecastChart predictions={predictions} />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <p className="text-[10px] text-gray-500 sm:text-xs">
              Estimasi Harian (pcs)
            </p>

            <p className="text-[10px] text-gray-500 sm:text-xs">
              Prediksi Harian: {predictions.length} data
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
