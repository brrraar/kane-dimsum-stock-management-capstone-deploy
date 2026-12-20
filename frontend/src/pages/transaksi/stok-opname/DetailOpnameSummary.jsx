import {
  FiCheckCircle,
  FiMinusCircle,
  FiPlusCircle,
  FiPackage,
} from "react-icons/fi";

function SummaryCard({ label, value, color, icon: Icon }) {
  return (
    <div className="flex min-h-24 flex-col justify-between rounded-xl border border-app-border p-3">
      <div className={`flex items-center gap-2 ${color}`}>
        {Icon && <Icon size={17} />}

        <p className="text-sm font-semibold">{label}</p>
      </div>

      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default function DetailOpnameSummary({
  total = 0,
  matched = 0,
  shortage = 0,
  excess = 0,
}) {
  return (
    <div className="mt-6 rounded-xl border border-app-border p-4 md:p-5">
      <h2 className="mb-4 text-sm font-bold text-heading">
        Ringkasan Hasil Opname
      </h2>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Total Bahan"
          value={total}
          color="text-default"
          icon={FiPackage}
        />

        <SummaryCard
          label="Sesuai"
          value={matched}
          color="text-green-700"
          icon={FiCheckCircle}
        />

        <SummaryCard
          label="Stok Kurang"
          value={shortage}
          color="text-red-600"
          icon={FiMinusCircle}
        />

        <SummaryCard
          label="Stok Lebih"
          value={excess}
          color="text-blue-700"
          icon={FiPlusCircle}
        />
      </div>
    </div>
  );
}
