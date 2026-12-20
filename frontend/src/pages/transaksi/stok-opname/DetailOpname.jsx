import { OpnamePage, OpnameButton } from "./OpnameComponents";
import DetailOpnameBatch from "./DetailOpnameBatch";
import DetailOpnameSummary from "./DetailOpnameSummary";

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

export default function DetailOpname({ data, onBack }) {
  const items = data?.items || [];

  const matched = items.filter(
    (item) => Number(item.difference_quantity ?? item.difference ?? 0) === 0,
  ).length;

  const shortage = items.filter(
    (item) => Number(item.difference_quantity ?? item.difference ?? 0) < 0,
  ).length;

  const excess = items.filter(
    (item) => Number(item.difference_quantity ?? item.difference ?? 0) > 0,
  ).length;

  const status =
    data.status === "CANCELLED"
      ? "Dibatalkan"
      : shortage + excess > 0
        ? "Selisih"
        : "Selesai";

  const statusStyle =
    status === "Dibatalkan"
      ? "border-gray-200 bg-gray-100 text-gray-600"
      : status === "Selisih"
        ? "border-red-200 bg-red-50 text-primary"
        : "border-green-200 bg-green-50 text-green-700";

  return (
    <OpnamePage title="Detail Stok Opname" onBack={onBack} maxWidth="max-w-none">
      <div className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
        <div className="w-full min-w-0 p-3 sm:p-4 lg:p-6">
          {/* Identitas Opname */}
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-heading">
                {data.opname_code || data.code || "-"}
              </h2>

              <p className="mt-1 text-xs text-default">
                {data.status === "CANCELLED"
                  ? "Detail opname yang dibatalkan"
                  : "Detail hasil pemeriksaan persediaan"}
              </p>
            </div>

            <span
              className={`w-fit rounded-md border px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
            >
              {status}
            </span>
          </div>

          {/* Informasi Umum */}
          <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-app-border p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-default">Tanggal Opname</p>
              <p className="mt-1 text-sm font-semibold text-heading">
                {formatDate(data.opname_date || data.date)}
              </p>
            </div>

            <div>
              <p className="text-xs text-default">Nama Pegawai</p>
              <p className="mt-1 text-sm font-semibold text-heading">
                {data.officer_name || data.employeeName || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs text-default">Jumlah Bahan Diperiksa</p>
              <p className="mt-1 text-sm font-semibold text-heading">
                {items.length} bahan
              </p>
            </div>

            <div>
              <p className="text-xs text-default">Status Konfirmasi</p>
              <p className="mt-1 text-sm font-semibold text-heading">
                {data.status === "CANCELLED" ? "Dibatalkan" : "Dikonfirmasi"}
              </p>
            </div>
          </div>

          {/* Hasil Penghitungan */}
          <h2 className="mb-4 text-base font-bold text-heading">
            Hasil Penghitungan
          </h2>

          <div className="overflow-x-auto rounded-lg border border-app-border">
            <table className="w-full min-w-[850px] border-collapse text-sm">
              <thead>
                <tr className="bg-primary text-center text-white">
                  {[
                    "No",
                    "Nama Bahan",
                    "Stok Sistem",
                    "Stok Fisik",
                    "Selisih",
                    "Keterangan",
                  ].map((heading) => (
                    <th key={heading} className="px-3 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-app-border">
                {items.map((item, index) => {
                  const difference = Number(
                    item.difference_quantity ?? item.difference ?? 0,
                  );

                  const physicalStock =
                    item.physical_quantity ?? item.physicalStock;

                  return (
                    <tr
                      key={item.id ?? item.material_id ?? index}
                      className="text-center text-default"
                    >
                      <td className="px-3 py-3">{index + 1}</td>

                      <td className="px-3 py-3 text-left font-medium text-heading">
                        {item.material_name || item.name || "-"}
                      </td>

                      <td className="px-3 py-3">
                        {formatQuantity(item.system_quantity ?? item.stock)}{" "}
                        {item.unit}
                      </td>

                      <td className="px-3 py-3">
                        {physicalStock === null ||
                        physicalStock === undefined ||
                        physicalStock === ""
                          ? "-"
                          : `${formatQuantity(physicalStock)} ${item.unit}`}
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`font-bold ${
                            difference < 0
                              ? "text-red-600"
                              : difference > 0
                                ? "text-green-700"
                                : "text-default"
                          }`}
                        >
                          {difference > 0 ? "+" : ""}
                          {formatQuantity(difference)} {item.unit}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-left">
                        {item.notes || item.note || "-"}
                      </td>
                    </tr>
                  );
                })}

                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-default"
                    >
                      Tidak ada detail bahan pada opname ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Riwayat Batch */}
          <DetailOpnameBatch items={items} status={data.status} />

          {/* Ringkasan */}
          <DetailOpnameSummary
            total={items.length}
            matched={matched}
            shortage={shortage}
            excess={excess}
          />

          <div className="mt-7">
            <OpnameButton onClick={onBack}>Kembali</OpnameButton>
          </div>
        </div>
      </div>
    </OpnamePage>
  );
}
