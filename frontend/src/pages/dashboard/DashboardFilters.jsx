import { FiRotateCcw } from "react-icons/fi";

const PERIOD_OPTIONS = [
  { value: "7d", label: "7 hari terakhir" },
  { value: "30d", label: "30 hari terakhir" },
  { value: "this_month", label: "Bulan ini" },
  { value: "last_month", label: "Bulan lalu" },
  { value: "custom", label: "Rentang tanggal sendiri" },
];

const fieldClass =
  "w-full rounded-lg border border-app-border bg-app-card px-3 py-2.5 text-sm text-heading outline-none focus:border-primary";

export default function DashboardFilters({
  filters,
  categories,
  materials,
  granularity,
  canUseDaily,
  dateError,
  maxDate,
  unit,
  isDefault,
  onChange,
  onReset,
}) {
  const visibleMaterials = materials.filter(
    (material) => !filters.category || material.category === filters.category,
  );

  const granularityOptions = [
    { value: "day", label: "Harian", disabled: !canUseDaily },
    { value: "week", label: "Mingguan", disabled: false },
  ];

  return (
    <div className="rounded-lg border border-app-border bg-app-bg p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* Periode */}
        <label className="space-y-1">
          <span className="text-xs font-medium text-default">Periode</span>

          <select
            value={filters.period}
            onChange={(event) => onChange({ period: event.target.value })}
            className={fieldClass}
          >
            {PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {/* Kategori */}
        <label className="space-y-1">
          <span className="text-xs font-medium text-default">Kategori</span>

          <select
            value={filters.category}
            onChange={(event) =>
              onChange({ category: event.target.value, materialId: "" })
            }
            className={fieldClass}
          >
            <option value="">Semua Kategori</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        {/* Bahan Baku */}
        <label className="space-y-1">
          <span className="text-xs font-medium text-default">Bahan Baku</span>

          <select
            value={filters.materialId}
            onChange={(event) => onChange({ materialId: event.target.value })}
            className={fieldClass}
          >
            <option value="">Semua Bahan Baku</option>

            {visibleMaterials.map((material) => (
              <option key={material.id} value={String(material.id)}>
                {material.name} ({material.unit})
              </option>
            ))}
          </select>
        </label>

        {/* Harian / Mingguan */}
        <div className="space-y-1">
          <span className="text-xs font-medium text-default">
            Tampilan Grafik
          </span>

          <div className="flex rounded-lg border border-app-border bg-app-card p-1">
            {granularityOptions.map((option) => {
              const active = granularity === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={option.disabled}
                  aria-pressed={active}
                  title={
                    option.disabled
                      ? "Rentang lebih dari 31 hari ditampilkan per minggu"
                      : undefined
                  }
                  onClick={() => onChange({ granularity: option.value })}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "bg-primary text-white"
                      : "text-default hover:bg-app-bg"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tanggal custom */}
      {filters.period === "custom" && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:w-1/2">
          <label className="space-y-1">
            <span className="text-xs font-medium text-default">
              Tanggal Awal
            </span>

            <input
              type="date"
              value={filters.startDate}
              max={filters.endDate || maxDate}
              onChange={(event) => onChange({ startDate: event.target.value })}
              className={fieldClass}
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-default">
              Tanggal Akhir
            </span>

            <input
              type="date"
              value={filters.endDate}
              min={filters.startDate || undefined}
              max={maxDate}
              onChange={(event) => onChange({ endDate: event.target.value })}
              className={fieldClass}
            />
          </label>
        </div>
      )}

      {dateError && <p className="mt-3 text-xs text-red-600">{dateError}</p>}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-default">
          Kategori berlaku untuk seluruh dashboard. Bahan Baku memengaruhi
          grafik pergerakan dan total transaksi.{" "}
          {unit
            ? `Jumlah pada grafik dalam satuan ${unit}.`
            : "Pilih satu bahan baku agar jumlah tampil dengan satuan yang tepat."}
        </p>

        {!isDefault && (
          <button
            type="button"
            onClick={onReset}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-app-border bg-app-card px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary-light"
          >
            <FiRotateCcw size={14} />
            Reset Filter
          </button>
        )}
      </div>
    </div>
  );
}
