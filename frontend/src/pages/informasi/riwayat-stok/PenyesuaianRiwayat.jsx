import { FiArrowLeft } from "react-icons/fi";

const inputClass =
  "w-full min-w-0 rounded-md border border-app-border bg-app-bg px-3 py-2.5 text-sm text-default outline-none";

export default function PenyesuaianRiwayat({ transaction, onBack }) {
  const details = [
    { label: "ID Transaksi", value: transaction.id },
    { label: "Jenis Transaksi", value: transaction.type },
    { label: "Tanggal", value: transaction.date },
    { label: "Waktu", value: transaction.time },
    { label: "Kode Bahan Baku", value: transaction.materialCode },
    { label: "Nama Bahan Baku", value: transaction.materialName },
    {
      label: "Jumlah",
      value: `${transaction.quantity ?? "-"} ${transaction.unit ?? ""}`.trim(),
    },
    { label: "Batch", value: transaction.batch || "-" },
    { label: "Supplier", value: transaction.supplier || "-" },
    { label: "Nama Pegawai", value: transaction.userName || "-" },
    { label: "Catatan", value: transaction.notes || "-" },
  ];

  return (
    <main className="w-full min-w-0 space-y-4 font-sans">
      <section className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
        {/* Header */}
        <header className="flex items-center gap-3 bg-primary px-4 py-3 sm:px-5 sm:py-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="shrink-0 rounded-lg p-1 text-white transition hover:bg-white/15"
          >
            <FiArrowLeft size={20} />
          </button>

          <h1 className="text-base font-semibold text-white sm:text-lg">
            Detail Riwayat Stok
          </h1>
        </header>

        {/* Detail transaksi */}
        <div className="w-full min-w-0 p-3 sm:p-5 lg:p-6">
          <div className="w-full min-w-0 rounded-xl border border-app-border p-3 shadow-sm sm:p-5 lg:p-6">
            <div className="grid w-full min-w-0 grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 lg:gap-x-8">
              {details.map((item) => (
                <label key={item.label} className="block min-w-0">
                  <span className="mb-1.5 block text-xs font-medium text-heading sm:text-sm">
                    {item.label}
                  </span>

                  <input
                    type="text"
                    value={item.value ?? "-"}
                    readOnly
                    className={inputClass}
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Tombol kembali */}
          <div className="mt-4 flex justify-end sm:mt-6">
            <button
              type="button"
              onClick={onBack}
              className="min-h-10 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover sm:min-h-11 sm:px-8 sm:text-sm"
            >
              Kembali
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
