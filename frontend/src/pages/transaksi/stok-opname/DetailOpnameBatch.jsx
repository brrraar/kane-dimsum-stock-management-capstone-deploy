import { FiPackage } from "react-icons/fi";

const normalizeDate = (value) => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

const formatDate = (value) => {
  const date = normalizeDate(value);
  if (!date) return "-";

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatQuantity = (value) =>
  Number(value || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 3,
  });

export default function DetailOpnameBatch({ items = [], status }) {
  const adjustmentItems = items.filter((item) => {
    const difference = Number(item.difference_quantity ?? item.difference ?? 0);

    return difference !== 0;
  });

  return (
    <div className="mt-8 w-full min-w-0">
      {/* Judul */}
      <div className="mb-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-heading">
          <FiPackage className="text-primary" size={19} />
          Riwayat Penyesuaian Batch
        </h2>

        <p className="mt-1 text-xs text-default">
          Daftar batch yang digunakan saat penyesuaian stok opname.
        </p>
      </div>

      {/* Opname dibatalkan */}
      {status === "CANCELLED" ? (
        <div className="rounded-xl border border-app-border bg-app-bg p-5 text-center">
          <p className="text-sm text-default">
            Opname dibatalkan. Tidak ada penyesuaian batch yang diterapkan.
          </p>
        </div>
      ) : adjustmentItems.length === 0 ? (
        <div className="rounded-xl border border-app-border bg-app-bg p-5 text-center">
          <p className="text-sm text-default">
            Tidak ada penyesuaian batch karena seluruh stok sesuai.
          </p>
        </div>
      ) : (
        <div className="w-full min-w-0 space-y-4">
          {adjustmentItems.map((item, index) => {
            const batches = item.batches || [];

            const difference = Number(
              item.difference_quantity ?? item.difference ?? 0,
            );

            const isExcess = difference > 0;

            return (
              <section
                key={item.id ?? item.material_id ?? index}
                className="overflow-hidden rounded-xl border border-app-border"
              >
                {/* Informasi Bahan */}
                <div className="flex flex-col justify-between gap-3 bg-app-bg p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-xs text-default">
                      {item.material_code || item.code || "-"}
                    </p>

                    <h3 className="break-words font-semibold text-heading">
                      {item.material_name || item.name || "-"}
                    </h3>
                  </div>

                  <span
                    className={`w-fit shrink-0 rounded-md px-3 py-1 text-xs font-semibold ${
                      isExcess
                        ? "bg-blue-50 text-blue-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {isExcess ? "Stok Lebih" : "Stok Kurang"}
                  </span>
                </div>

                {/* Tabel Batch */}
                {batches.length > 0 ? (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[850px] table-fixed border-collapse text-sm">
                      {/* Pengaturan lebar kolom */}
                      <colgroup>
                        <col className="w-[18%]" />
                        <col className="w-[20%]" />
                        <col className="w-[20%]" />
                        <col className="w-[24%]" />
                        <col className="w-[18%]" />
                      </colgroup>

                      {/* Header */}
                      <thead>
                        <tr className="bg-primary text-white">
                          <th className="border-r border-white/15 px-3 py-3 text-left text-xs font-semibold">
                            Kode Batch
                          </th>

                          <th className="border-r border-white/15 px-3 py-3 text-center text-xs font-semibold">
                            Tanggal Batch
                          </th>

                          <th className="border-r border-white/15 px-3 py-3 text-center text-xs font-semibold">
                            Kedaluwarsa
                          </th>

                          <th className="border-r border-white/15 px-3 py-3 text-right text-xs font-semibold">
                            Jumlah Penyesuaian
                          </th>

                          <th className="px-3 py-3 text-center text-xs font-semibold">
                            Jenis
                          </th>
                        </tr>
                      </thead>

                      {/* Body */}
                      <tbody className="divide-y divide-app-border">
                        {batches.map((batch, batchIndex) => (
                          <tr
                            key={
                              batch.batch_id ??
                              batch.id ??
                              `${item.id}-${batchIndex}`
                            }
                            className="transition-colors hover:bg-app-bg/70"
                          >
                            {/* Kode Batch */}
                            <td className="break-words px-3 py-3 text-left font-semibold text-heading">
                              {batch.batch_code ||
                                `Batch #${batch.batch_id || batch.id}`}
                            </td>

                            {/* Tanggal Batch */}
                            <td className="px-3 py-3 text-center text-default">
                              {formatDate(batch.batch_date)}
                            </td>

                            {/* Kedaluwarsa */}
                            <td className="px-3 py-3 text-center text-default">
                              {formatDate(batch.expiry_date)}
                            </td>

                            {/* Jumlah Penyesuaian */}
                            <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-heading tabular-nums">
                              <span
                                className={
                                  isExcess ? "text-blue-700" : "text-red-600"
                                }
                              >
                                {isExcess ? "+" : "-"}
                                {formatQuantity(batch.adjustment_quantity)}
                              </span>{" "}
                              {batch.unit || item.unit}
                            </td>

                            {/* Jenis */}
                            <td className="px-3 py-3 text-center">
                              <span
                                className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${
                                  isExcess
                                    ? "bg-blue-50 text-blue-700"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {isExcess ? "Penambahan" : "Pengurangan"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="p-4 text-sm text-default">
                    Tidak ada informasi batch untuk penyesuaian ini.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
