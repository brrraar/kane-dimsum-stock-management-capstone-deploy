import { useEffect, useState } from "react";
import { FiFileText, FiGrid } from "react-icons/fi";
import api from "../../../services/api";

import MovementChart from "./LaporanStokChart";
import { exportReportPDF, exportReportExcel } from "./LaporanStokExport";

const monthOptions = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const getCurrentMonth = () => new Date().getMonth() + 1;
const getCurrentYear = () => new Date().getFullYear();

const initialSummary = {
  incoming: 0,
  outgoing: 0,
  adjustment: 0,
  totalMaterials: 0,
  lowStock: 0,
};

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 3,
  }).format(Number(value || 0));

function SummaryCard({ title, value, description, color }) {
  return (
    <div className="min-w-0 rounded-xl border border-app-border bg-app-card p-4 shadow-sm">
      <p className="text-xs font-medium text-default">{title}</p>

      <p className={`mt-2 text-2xl font-bold ${color}`}>{value}</p>

      <p className="mt-2 text-xs leading-relaxed text-default">{description}</p>
    </div>
  );
}

export default function LaporanStok() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [selectedYear, setSelectedYear] = useState(getCurrentYear());

  const [appliedPeriod, setAppliedPeriod] = useState({
    month: getCurrentMonth(),
    year: getCurrentYear(),
  });

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(initialSummary);
  const [chartData, setChartData] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchReport = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/reports/monthly", {
          params: {
            month: appliedPeriod.month,
            year: appliedPeriod.year,
          },
        });

        const data = response.data?.data;

        if (!data) {
          throw new Error("Format data laporan tidak valid.");
        }

        if (!isMounted) return;

        setTransactions(data.transactions || []);

        setSummary({
          ...initialSummary,
          ...data.summary,
        });

        setChartData(data.chartData || []);
      } catch (err) {
        if (!isMounted) return;

        setTransactions([]);
        setSummary(initialSummary);
        setChartData([]);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Gagal mengambil laporan stok.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      isMounted = false;
    };
  }, [appliedPeriod]);

  const showReport = () => {
    setAppliedPeriod({
      month: Number(selectedMonth),
      year: Number(selectedYear),
    });
  };

  const handleExportPDF = () => {
    if (loading || error) return;

    exportReportPDF({
      transactions,
      summary,
      appliedPeriod,
    });
  };

  const handleExportExcel = () => {
    if (loading || error) return;

    exportReportExcel({
      transactions,
      summary,
      appliedPeriod,
    });
  };

  const currentYear = getCurrentYear();

  const yearOptions = Array.from(
    { length: 6 },
    (_, index) => currentYear - 3 + index,
  );

  return (
    <div className="space-y-5 font-sans">
      <section className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-3 rounded-lg border border-app-border bg-app-bg p-3 md:flex-row md:items-end">
          <label className="w-full md:max-w-[130px]">
            <span className="mb-1.5 block text-xs font-medium text-default">
              Bulan
            </span>

            <select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(Number(event.target.value))}
              className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              {monthOptions.map((month, index) => (
                <option key={month} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
          </label>

          <label className="w-full md:max-w-[100px]">
            <span className="mb-1.5 block text-xs font-medium text-default">
              Tahun
            </span>

            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(Number(event.target.value))}
              className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={showReport}
            disabled={loading}
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Memuat..." : "Tampilkan Laporan"}
          </button>

          <div className="flex flex-wrap gap-2 md:ml-auto">
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={loading || !!error}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-app-border bg-app-card px-3 py-2.5 text-xs font-medium text-default transition hover:bg-app-bg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiFileText size={14} className="text-primary" />
              Export PDF
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              disabled={loading || !!error}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-app-border bg-app-card px-3 py-2.5 text-xs font-medium text-default transition hover:bg-app-bg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiGrid size={14} className="text-green-700" />
              Export Excel
            </button>
          </div>
        </div>
      </section>

      {loading && (
        <div className="rounded-lg border border-app-border bg-app-card p-4 text-sm text-default">
          Memuat laporan stok...
        </div>
      )}

      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>

          <button
            type="button"
            onClick={showReport}
            className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title="Total Transaksi Stok Masuk"
          value={formatNumber(summary.incoming)}
          description="Total penambahan bahan baku selama bulan terpilih."
          color="text-green-700"
        />

        <SummaryCard
          title="Total Transaksi Stok Keluar"
          value={formatNumber(summary.outgoing)}
          description="Total pengurangan bahan baku selama bulan terpilih."
          color="text-primary"
        />

        <SummaryCard
          title="Total Penyesuaian"
          value={formatNumber(summary.adjustment)}
          description="Akumulasi kuantitas penyesuaian stok opname."
          color="text-amber-700"
        />

        <SummaryCard
          title="Total Jenis Bahan"
          value={`${summary.totalMaterials} bahan`}
          description="Jumlah jenis bahan baku yang tercatat."
          color="text-blue-700"
        />

        <SummaryCard
          title="Stok Menipis"
          value={`${summary.lowStock} bahan`}
          description="Jumlah bahan pada atau di bawah batas minimum stok."
          color="text-yellow-800"
        />
      </section>

      <section className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm md:p-6">
        <div>
          <h2 className="text-base font-semibold text-heading">
            Grafik Pergerakan Stok
          </h2>

          <p className="mt-1 text-xs text-default">
            Perbandingan jumlah stok masuk dan stok keluar selama periode
            bulanan.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[230px] items-center justify-center text-sm text-default">
            Memuat grafik...
          </div>
        ) : error ? (
          <div className="flex min-h-[230px] items-center justify-center text-sm text-default">
            Grafik belum dapat ditampilkan.
          </div>
        ) : (
          <MovementChart data={chartData} />
        )}
      </section>
    </div>
  );
}
