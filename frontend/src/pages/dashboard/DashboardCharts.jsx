import { useState } from "react";

import {
  FiBarChart2,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiX,
} from "react-icons/fi";

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const STATUS_CONFIG = [
  { key: "safe", label: "Stok Aman", color: "bg-green-600" },
  { key: "low", label: "Stok Menipis", color: "bg-yellow-500" },
  { key: "empty", label: "Stok Habis", color: "bg-red-600" },
];

// Lubang tengah donut: 96px dari 144px
const DONUT_HOLE_RATIO = 0.67;

const formatShortDate = (date) =>
  date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });

const formatBucketLabel = (dateKey) =>
  formatShortDate(new Date(`${dateKey}T00:00:00`));

const formatBucketTitle = (dateKey, granularity) => {
  const start = new Date(`${dateKey}T00:00:00`);

  if (granularity !== "week") {
    return start.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const end = new Date(start);

  end.setDate(end.getDate() + 6);

  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
};

// Untuk data banyak, tampilkan label sumbu secukupnya agar tidak bertumpuk
const getLabelStep = (length) => Math.max(1, Math.ceil(length / 8));

function ChartCard({ title, subtitle, icon: Icon, children, className = "" }) {
  return (
    <div
      className={`flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>

          {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
        </div>

        {Icon && (
          <div className="shrink-0 rounded-lg bg-primary-light p-2 text-primary">
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="w-full min-w-0 flex-1">{children}</div>
    </div>
  );
}

function InventoryChart({ data, items, category }) {
  const [selectedStatus, setSelectedStatus] = useState(null);

  const total = Number(data.total || 0);
  const safe = Number(data.safe || 0);
  const low = Number(data.low || 0);
  const empty = Number(data.empty || 0);

  const safePercent = total ? (safe / total) * 100 : 0;
  const lowPercent = total ? (low / total) * 100 : 0;
  const emptyPercent = total ? (empty / total) * 100 : 0;

  const segments = [
    { ...STATUS_CONFIG[0], value: safe, percent: safePercent },
    { ...STATUS_CONFIG[1], value: low, percent: lowPercent },
    { ...STATUS_CONFIG[2], value: empty, percent: emptyPercent },
  ];

  const toggleStatus = (key) =>
    setSelectedStatus((previous) => (previous === key ? null : key));

  // Klik pada cincin donut -> tentukan segmen dari sudut klik
  const handleDonutClick = (event) => {
    if (!total) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);

    const outerRadius = rect.width / 2;
    const distance = Math.hypot(dx, dy);

    if (distance < outerRadius * DONUT_HOLE_RATIO || distance > outerRadius) {
      return;
    }

    const degree = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const percent = (degree / 360) * 100;

    let accumulated = 0;

    for (const segment of segments) {
      accumulated += segment.percent;

      if (segment.percent > 0 && percent <= accumulated) {
        toggleStatus(segment.key);
        break;
      }
    }
  };

  const selectedConfig = STATUS_CONFIG.find(
    (status) => status.key === selectedStatus,
  );

  const selectedItems = selectedStatus
    ? items.filter((item) => item.status === selectedStatus)
    : [];

  return (
    <ChartCard
      title="Grafik Persediaan Bahan Baku"
      subtitle={
        category
          ? `Kondisi stok bahan baku aktif kategori ${category}`
          : "Kondisi stok seluruh bahan baku aktif"
      }
      icon={FiBarChart2}
    >
      <div className="flex min-w-0 flex-col items-center gap-6 sm:flex-row">
        {/* Donut Chart */}
        <div
          role="img"
          aria-label="Grafik donut kondisi stok bahan baku"
          title={total ? "Klik bagian donut untuk melihat daftar bahan" : ""}
          onClick={handleDonutClick}
          className={`relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full ${
            total ? "cursor-pointer" : ""
          }`}
          style={{
            background: total
              ? `conic-gradient(
                  #16a34a 0% ${safePercent}%,
                  #eab308 ${safePercent}% ${safePercent + lowPercent}%,
                  #dc2626 ${safePercent + lowPercent}% 100%
                )`
              : "#e5e7eb",
          }}
        >
          <div className="flex h-24 w-24 cursor-default flex-col items-center justify-center rounded-full bg-app-card">
            <span className="text-2xl font-bold text-heading">
              {formatNumber(total)}
            </span>

            <span className="text-[10px] text-default">Total Bahan</span>
          </div>
        </div>

        {/* Legend (klik untuk melihat daftar bahan) */}
        <div className="w-full min-w-0 space-y-2">
          {segments.map((item) => {
            const active = selectedStatus === item.key;

            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleStatus(item.key)}
                className={`block w-full min-w-0 rounded-lg px-2 py-2 text-left transition hover:bg-app-bg ${
                  active ? "bg-primary-light" : ""
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-2 text-default">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`}
                    />

                    <span className="truncate">{item.label}</span>
                  </span>

                  <span className="shrink-0 font-semibold text-heading">
                    {item.value} ({formatNumber(item.percent)}%)
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-app-bg">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${item.percent}%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar bahan sesuai status yang diklik */}
      {selectedConfig ? (
        <div className="mt-5 rounded-lg border border-app-border bg-app-bg p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-heading">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${selectedConfig.color}`}
              />
              {selectedConfig.label} - {selectedItems.length} bahan baku
            </p>

            <button
              type="button"
              aria-label="Tutup daftar"
              onClick={() => setSelectedStatus(null)}
              className="rounded-md p-1 text-default transition hover:bg-app-card"
            >
              <FiX size={14} />
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <p className="py-3 text-center text-xs text-default">
              Tidak ada bahan baku pada status ini.
            </p>
          ) : (
            <ul className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {selectedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-md bg-app-card px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-heading">
                      {item.name}
                    </p>

                    <p className="truncate text-[10px] text-default">
                      {item.category}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-heading">
                      {formatNumber(item.currentStock)} {item.unit}
                    </p>

                    <p className="text-[10px] text-default">
                      Min. {formatNumber(item.minimumStock)} {item.unit}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        total > 0 && (
          <p className="mt-4 text-[11px] text-default">
            Klik donut atau status stok untuk melihat daftar bahan baku.
          </p>
        )
      )}
    </ChartCard>
  );
}

function DailyBarChart({ data, type, granularity, unit }) {
  const key = type === "incoming" ? "incoming" : "outgoing";

  const color = type === "incoming" ? "bg-green-600" : "bg-primary";

  const maxValue = Math.max(1, ...data.map((item) => Number(item[key] || 0)));

  const labelStep = getLabelStep(data.length);
  const showValues = data.length <= 14;

  return (
    <div className="w-full min-w-0 overflow-hidden">
      <div className="flex h-44 w-full min-w-0 items-end justify-around gap-2 overflow-hidden border-b border-app-border px-1">
        {data.map((item, index) => {
          const value = Number(item[key] || 0);
          const height = (value / maxValue) * 100;

          return (
            <div
              key={item.date}
              title={`${formatBucketTitle(item.date, granularity)}: ${formatNumber(value)}${unit ? ` ${unit}` : ""}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <span className="mb-1 max-w-full truncate text-[9px] font-medium text-heading">
                {showValues && value > 0 ? formatNumber(value) : ""}
              </span>

              <div className="flex h-[75%] w-full items-end justify-center">
                <div
                  className={`w-full max-w-8 rounded-t-md ${color} transition-all`}
                  style={{
                    height: `${height}%`,
                    minHeight: value > 0 ? "3px" : "0",
                  }}
                />
              </div>

              <span className="mt-2 h-3 whitespace-nowrap text-[9px] text-default">
                {index % labelStep === 0 ? formatBucketLabel(item.date) : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MovementChart({ data, granularity, unit }) {
  const maxValue = Math.max(
    1,
    ...data.flatMap((item) => [
      Number(item.incoming || 0),
      Number(item.outgoing || 0),
    ]),
  );

  const labelStep = getLabelStep(data.length);

  return (
    <div className="w-full min-w-0 overflow-hidden">
      {/* Legend */}
      <div className="mb-4 flex flex-wrap justify-end gap-4 text-xs text-default">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
          Stok Masuk
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          Stok Keluar
        </span>
      </div>

      {/* Chart */}
      <div className="flex h-44 w-full min-w-0 items-end justify-around gap-2 overflow-hidden border-b border-app-border px-1">
        {data.map((item, index) => {
          const incoming = Number(item.incoming || 0);
          const outgoing = Number(item.outgoing || 0);

          const suffix = unit ? ` ${unit}` : "";

          return (
            <div
              key={item.date}
              title={`${formatBucketTitle(item.date, granularity)}\nMasuk: ${formatNumber(incoming)}${suffix}\nKeluar: ${formatNumber(outgoing)}${suffix}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <div className="flex h-[75%] w-full items-end justify-center gap-1">
                <div
                  className="w-full max-w-4 rounded-t bg-green-600"
                  style={{
                    height: `${(incoming / maxValue) * 100}%`,
                    minHeight: incoming > 0 ? "3px" : "0",
                  }}
                />

                <div
                  className="w-full max-w-4 rounded-t bg-primary"
                  style={{
                    height: `${(outgoing / maxValue) * 100}%`,
                    minHeight: outgoing > 0 ? "3px" : "0",
                  }}
                />
              </div>

              <span className="mt-2 h-3 whitespace-nowrap text-[9px] text-default">
                {index % labelStep === 0 ? formatBucketLabel(item.date) : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardCharts({
  inventoryStatus,
  inventoryItems = [],
  movement = [],
  granularity = "day",
  periodLabel = "7 hari terakhir",
  unit = null,
  category = null,
}) {
  const unitText = unit ? ` (satuan: ${unit})` : "";
  const weekText = granularity === "week" ? ", per minggu" : "";

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-5">
        {/* Grafik Persediaan Bahan Baku */}
        <div className="flex min-w-0 xl:col-span-2">
          <InventoryChart
            data={inventoryStatus}
            items={inventoryItems}
            category={category}
          />
        </div>

        {/* Grafik Pergerakan Stok */}
        <div className="flex min-w-0 xl:col-span-3">
          <ChartCard
            title="Grafik Pergerakan Stok"
            subtitle={`Pergerakan stok masuk dan keluar selama ${periodLabel}${weekText}${unitText}`}
            icon={FiBarChart2}
          >
            <MovementChart
              data={movement}
              granularity={granularity}
              unit={unit}
            />
          </ChartCard>
        </div>
      </section>

      {/* Grafik Stok Masuk dan Keluar */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Grafik Stok Masuk"
          subtitle={`Riwayat penambahan bahan baku selama ${periodLabel}${weekText}${unitText}`}
          icon={FiArrowDownCircle}
        >
          <DailyBarChart
            data={movement}
            type="incoming"
            granularity={granularity}
            unit={unit}
          />
        </ChartCard>

        <ChartCard
          title="Grafik Stok Keluar"
          subtitle={`Riwayat penggunaan bahan baku selama ${periodLabel}${weekText}${unitText}`}
          icon={FiArrowUpCircle}
        >
          <DailyBarChart
            data={movement}
            type="outgoing"
            granularity={granularity}
            unit={unit}
          />
        </ChartCard>
      </section>
    </div>
  );
}