import { useEffect, useMemo, useState } from "react";
import { FiEye } from "react-icons/fi";

import api from "../../../services/api";
import TableSearch from "../../../components/common/TableSearch";
import TablePagination from "../../../components/common/TablePagination";
import PenyesuaianRiwayat from "./PenyesuaianRiwayat";

const formatDate = (value) => {
  if (!value) return "-";

  const [year, month, day] = String(value).slice(0, 10).split("-");

  if (!year || !month || !day) return "-";

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

function TypeBadge({ type }) {
  const styles = {
    Masuk: "border-green-300 bg-green-100 text-green-700",
    Keluar: "border-red-300 bg-red-100 text-red-700",
    Penyesuaian: "border-amber-300 bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`inline-flex min-w-[80px] justify-center rounded-md border px-2.5 py-1 text-xs font-semibold ${
        styles[type] || "border-app-border bg-app-bg text-default"
      }`}
    >
      {type}
    </span>
  );
}

export default function RiwayatStok() {
  const [history, setHistory] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/stock-history", {
        params: {
          search,
          type,
          startDate,
          endDate,
        },
      });

      setHistory(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil data riwayat stok.",
      );

      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search, type, startDate, endDate]);

  const totalPages =
    rowsPerPage === "all"
      ? 1
      : Math.max(1, Math.ceil(history.length / rowsPerPage));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedHistory = useMemo(() => {
    if (rowsPerPage === "all") return history;

    const start = (safeCurrentPage - 1) * rowsPerPage;

    return history.slice(start, start + rowsPerPage);
  }, [history, safeCurrentPage, rowsPerPage]);

  const handleSearch = () => {
    setCurrentPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setType("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
    setRowsPerPage(10);
  };

  const handleRowsPerPageChange = (value) => {
    setRowsPerPage(value);
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [search, type, startDate, endDate, rowsPerPage]);

  // Tampilan detail transaksi
  if (selectedTransaction) {
    return (
      <div className="w-full min-w-0">
        <PenyesuaianRiwayat
          transaction={selectedTransaction}
          onBack={() => setSelectedTransaction(null)}
        />
      </div>
    );
  }

  return (
    <main className="w-full min-w-0 space-y-4 font-sans">
      {/* Filter dan pencarian */}
      <section className="w-full min-w-0 rounded-xl border border-app-border bg-app-card p-3 shadow-sm sm:p-4 lg:p-5">
        <div className="mb-4 w-full min-w-0">
          <TableSearch
            value={searchInput}
            onChange={setSearchInput}
            onSearch={handleSearch}
            onReset={handleReset}
            placeholder="Cari ID atau nama bahan..."
            loading={loading}
            canReset={Boolean(
              searchInput || search || type || startDate || endDate,
            )}
          />
        </div>

        <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <label className="block min-w-0 space-y-1">
            <span className="text-xs font-medium text-default">
              Jenis Transaksi
            </span>

            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="w-full min-w-0 rounded-lg border border-app-border bg-app-card px-3 py-2.5 text-sm text-heading outline-none transition focus:border-primary"
            >
              <option value="">Semua Transaksi</option>
              <option value="STOCK_IN">Stok Masuk</option>
              <option value="STOCK_OUT">Stok Keluar</option>
              <option value="ADJUSTMENT">Penyesuaian</option>
            </select>
          </label>

          <label className="block min-w-0 space-y-1">
            <span className="text-xs font-medium text-default">
              Tanggal Awal
            </span>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full min-w-0 rounded-lg border border-app-border bg-app-card px-3 py-2.5 text-sm text-heading outline-none transition focus:border-primary"
            />
          </label>

          <label className="block min-w-0 space-y-1">
            <span className="text-xs font-medium text-default">
              Tanggal Akhir
            </span>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full min-w-0 rounded-lg border border-app-border bg-app-card px-3 py-2.5 text-sm text-heading outline-none transition focus:border-primary"
            />
          </label>
        </div>
      </section>

      {/* Tabel riwayat stok */}
      <section className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-center">
            <thead>
              <tr className="bg-primary text-white">
                <th className="w-[6%] rounded-tl-lg px-3 py-3 text-xs font-semibold">
                  No
                </th>

                <th className="w-[14%] px-3 py-3 text-xs font-semibold">
                  ID Transaksi
                </th>

                <th className="w-[15%] px-3 py-3 text-xs font-semibold">
                  Tanggal
                </th>

                <th className="w-[12%] px-3 py-3 text-xs font-semibold">
                  Waktu
                </th>

                <th className="w-[18%] px-3 py-3 text-xs font-semibold">
                  Nama Bahan
                </th>

                <th className="w-[12%] px-3 py-3 text-xs font-semibold">
                  Jumlah
                </th>

                <th className="w-[13%] px-3 py-3 text-xs font-semibold">
                  Jenis
                </th>

                <th className="w-[10%] rounded-tr-lg px-3 py-3 text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-sm text-default"
                  >
                    Memuat riwayat stok...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <p className="text-sm text-red-600">{error}</p>

                    <button
                      type="button"
                      onClick={fetchHistory}
                      className="mt-3 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white transition hover:bg-primary-hover"
                    >
                      Coba Lagi
                    </button>
                  </td>
                </tr>
              ) : paginatedHistory.length > 0 ? (
                paginatedHistory.map((item, index) => (
                  <tr
                    key={`${item.transactionId}-${item.materialId}-${index}`}
                    className="border-b border-primary/60 transition hover:bg-primary-light/30"
                  >
                    <td className="px-3 py-3 text-sm text-heading">
                      {rowsPerPage === "all"
                        ? index + 1
                        : (safeCurrentPage - 1) * rowsPerPage + index + 1}
                    </td>

                    <td className="px-3 py-3 text-sm font-medium text-heading">
                      {item.id}
                    </td>

                    <td className="px-3 py-3 text-sm text-heading">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-3 py-3 text-sm text-heading">
                      {item.time}
                    </td>

                    <td className="px-3 py-3 text-sm text-heading">
                      <div>{item.materialName}</div>

                      <div className="text-xs text-default">
                        {item.materialCode}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-sm text-heading">
                      {item.quantity} {item.unit}
                    </td>

                    <td className="px-3 py-3">
                      <TypeBadge type={item.type} />
                    </td>

                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(item)}
                        aria-label={`Lihat transaksi ${item.id}`}
                        className="inline-flex items-center justify-center rounded-md bg-primary p-2 text-white transition hover:bg-primary-hover active:scale-95"
                      >
                        <FiEye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="border-b border-primary/60 px-4 py-12 text-center text-sm text-default"
                  >
                    Data riwayat stok tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="w-full min-w-0 px-3 pb-4 pt-3 sm:px-4">
          <TablePagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            totalItems={history.length}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={handleRowsPerPageChange}
            itemLabel="transaksi"
          />
        </div>
      </section>
    </main>
  );
}
