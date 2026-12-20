import { useEffect, useMemo, useState } from "react";

import {
  FiPackage,
  FiAlertTriangle,
  FiXCircle,
  FiActivity,
} from "react-icons/fi";

import api from "../../services/api";
import DashboardCharts from "./DashboardCharts";
import DashboardFilters from "./DashboardFilters";

const initialSummary = {
  totalMaterials: 0,
  lowStock: 0,
  outOfStock: 0,
  totalTransactions: 0,
};

const initialInventoryStatus = {
  total: 0,
  safe: 0,
  low: 0,
  empty: 0,
};

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value || 0));

const cards = [
  {
    title: "Total Bahan Baku",
    key: "totalMaterials",
    description: "Jumlah seluruh bahan baku aktif",
    icon: FiPackage,
    color: "text-primary",
  },
  {
    title: "Stok Menipis",
    key: "lowStock",
    description: "Bahan baku perlu diperhatikan",
    icon: FiAlertTriangle,
    color: "text-yellow-600",
  },
  {
    title: "Stok Habis",
    key: "outOfStock",
    description: "Bahan baku tidak tersedia",
    icon: FiXCircle,
    color: "text-red-600",
  },
  {
    title: "Total Transaksi",
    key: "totalTransactions",
    description: "Transaksi persediaan bulan ini",
    icon: FiActivity,
    color: "text-green-700",
  },
];

function DashboardCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="flex min-h-[130px] flex-col justify-between rounded-xl border border-app-border bg-app-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-default">{title}</p>

          <h2 className={`mt-3 text-2xl font-bold ${color}`}>
            {formatNumber(value)}
          </h2>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-xs text-default">{description}</p>
    </div>
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 366;
const MAX_DAILY_DAYS = 31;

const pad = (value) => String(value).padStart(2, "0");

const toDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const formatDateLabel = (dateKey) =>
  new Date(`${dateKey}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const defaultFilters = {
  period: "7d",
  startDate: "",
  endDate: "",
  category: "",
  materialId: "",
  granularity: "day",
};

const periodLabels = {
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
  this_month: "bulan ini",
  last_month: "bulan lalu",
};

function getPeriodLabel(view) {
  if (periodLabels[view.period]) return periodLabels[view.period];

  if (view.startDate && view.endDate) {
    return `periode ${formatDateLabel(view.startDate)} - ${formatDateLabel(view.endDate)}`;
  }

  return "periode terpilih";
}

function getRangeDays(filters) {
  if (filters.period !== "custom") return 30;

  if (!filters.startDate || !filters.endDate) return 0;

  const start = new Date(`${filters.startDate}T00:00:00`);
  const end = new Date(`${filters.endDate}T00:00:00`);

  return Math.round((end - start) / DAY_MS) + 1;
}

export default function Dashboard() {
  const [filters, setFilters] = useState(defaultFilters);
  const [options, setOptions] = useState({ categories: [], materials: [] });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const todayKey = toDateKey(new Date());

  // Opsi dropdown kategori & bahan baku
  useEffect(() => {
    let active = true;

    api
      .get("/dashboard/filters")
      .then((response) => {
        if (!active) return;

        const result = response.data?.data;

        setOptions({
          categories: result?.categories || [],
          materials: result?.materials || [],
        });
      })
      .catch(() => {
        // Dropdown tetap bisa dipakai dengan pilihan "Semua"
      });

    return () => {
      active = false;
    };
  }, []);

  const rangeDays = getRangeDays(filters);

  const dateError = useMemo(() => {
    if (filters.period !== "custom") return "";

    if (!filters.startDate || !filters.endDate) return "";

    if (filters.endDate < filters.startDate) {
      return "Tanggal akhir tidak boleh sebelum tanggal awal.";
    }

    if (rangeDays > MAX_RANGE_DAYS) {
      return `Rentang tanggal maksimal ${MAX_RANGE_DAYS} hari.`;
    }

    return "";
  }, [filters.period, filters.startDate, filters.endDate, rangeDays]);

  const canFetch =
    !dateError &&
    (filters.period !== "custom" ||
      Boolean(filters.startDate && filters.endDate));

  const query = useMemo(
    () => ({
      period: filters.period,
      granularity: filters.granularity,
      ...(filters.period === "custom"
        ? { startDate: filters.startDate, endDate: filters.endDate }
        : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.materialId ? { materialId: filters.materialId } : {}),
    }),
    [filters],
  );

  // Ambil data dashboard setiap filter berubah (request lama dibatalkan)
  useEffect(() => {
    if (!canFetch) return undefined;

    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard", {
          params: query,
          signal: controller.signal,
        });

        const result = response.data?.data;

        if (!result) {
          throw new Error("Format data dashboard tidak valid.");
        }

        setData(result);
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Gagal mengambil data dashboard.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => controller.abort();
  }, [query, canFetch, reloadKey]);

  const handleFilterChange = (patch) => {
    setFilters((previous) => {
      const next = { ...previous, ...patch };

      // Saat pindah ke rentang sendiri, isi tanggal awal otomatis
      if (patch.period === "custom" && !next.startDate && !next.endDate) {
        const start = new Date();

        start.setDate(start.getDate() - 6);

        next.startDate = toDateKey(start);
        next.endDate = todayKey;
      }

      return next;
    });
  };

  const isDefaultFilters = Object.keys(defaultFilters).every(
    (key) => filters[key] === defaultFilters[key],
  );

  const summary = { ...initialSummary, ...data?.summary };

  const inventoryStatus = {
    ...initialInventoryStatus,
    ...data?.inventoryStatus,
  };

  const view = data?.filters || filters;
  const periodLabel = getPeriodLabel(view);

  const canUseDaily = rangeDays <= MAX_DAILY_DAYS;
  const activeGranularity = canUseDaily ? filters.granularity : "week";

  const initialLoading = loading && !data;

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-app-card p-4 shadow-sm md:p-6">
      <div className="space-y-5 font-sans">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-default">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        {/* Filter */}
        <DashboardFilters
          filters={filters}
          categories={options.categories}
          materials={options.materials}
          granularity={activeGranularity}
          canUseDaily={canUseDaily}
          dateError={dateError}
          maxDate={todayKey}
          unit={data?.filters?.unit || null}
          isDefault={isDefaultFilters}
          onChange={handleFilterChange}
          onReset={() => setFilters(defaultFilters)}
        />

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const { key, ...cardProps } = card;

            return (
              <DashboardCard
                key={key}
                {...cardProps}
                description={
                  key === "totalTransactions"
                    ? `Transaksi persediaan ${periodLabel}`
                    : card.description
                }
                value={initialLoading ? "-" : summary[key]}
              />
            );
          })}
        </section>

        {/* Charts */}
        {initialLoading ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="flex min-h-64 animate-pulse items-center justify-center rounded-xl border border-app-border bg-app-card"
              >
                <span className="text-sm text-default">Memuat grafik...</span>
              </div>
            ))}
          </div>
        ) : !error && data ? (
          <div
            className={`transition-opacity ${
              loading ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <DashboardCharts
              inventoryStatus={inventoryStatus}
              inventoryItems={data.inventoryItems || []}
              movement={data.movement || []}
              granularity={view.granularity}
              periodLabel={periodLabel}
              unit={view.unit}
              category={view.category}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
