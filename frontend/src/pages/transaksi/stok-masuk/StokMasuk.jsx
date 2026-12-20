import { useEffect, useMemo, useState } from "react";
import { FiPlus, FiArrowLeft } from "react-icons/fi";
import ActionModal from "../../../components/modals/ActionsModal";
import TableSearch from "../../../components/common/TableSearch";
import TablePagination from "../../../components/common/TablePagination";
import api from "../../../services/api";

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const createEmptyForm = () => ({
  materialId: "",
  date: getLocalDate(),
  quantity: "",
  unit: "",
  supplier: "",
  expiryDate: "",
  notes: "",
});

function StokMasuk() {
  const [transactions, setTransactions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(createEmptyForm);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const selectedMaterial = materials.find(
    (item) => String(item.id) === String(form.materialId),
  );

  const previousStock = Number(
    inventory.find((item) => String(item.id) === String(form.materialId))
      ?.quantity || 0,
  );

  const incomingQuantity = Number(form.quantity) || 0;
  const totalStock = previousStock + incomingQuantity;

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [transactionResponse, materialResponse, inventoryResponse] =
        await Promise.all([
          api.get("/stock-in"),
          api.get("/materials", {
            params: { status: "active" },
          }),
          api.get("/inventory"),
        ]);

      setTransactions(transactionResponse.data.data || []);
      setMaterials(materialResponse.data.data || []);
      setInventory(inventoryResponse.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data transaksi stok masuk.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter pencarian
  const filteredTransactions = useMemo(() => {
    const keyword = appliedSearch.toLowerCase().trim();

    return transactions.filter((item) =>
      [item.id, item.materialName, item.supplier, item.date]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [transactions, appliedSearch]);

  // Pagination mendukung jumlah data 10-50 dan All
  const totalPages =
    rowsPerPage === "all"
      ? 1
      : Math.max(
          1,
          Math.ceil(filteredTransactions.length / Number(rowsPerPage)),
        );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const displayedTransactions = useMemo(() => {
    if (rowsPerPage === "all") {
      return filteredTransactions;
    }

    const start = (safeCurrentPage - 1) * Number(rowsPerPage);

    return filteredTransactions.slice(start, start + Number(rowsPerPage));
  }, [filteredTransactions, safeCurrentPage, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Perubahan form
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,

      ...(name === "materialId"
        ? {
            unit:
              materials.find((item) => String(item.id) === value)?.unit || "",
          }
        : {}),

      ...(name === "date" && previous.expiryDate < value
        ? { expiryDate: "" }
        : {}),
    }));
  };

  // Pencarian
  const handleSearch = () => {
    setAppliedSearch(search.trim());
    setCurrentPage(1);
  };

  // Reset pencarian
  const handleReset = () => {
    setSearch("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  // Perubahan jumlah data per halaman
  const handleRowsPerPageChange = (value) => {
    setRowsPerPage(value === "all" ? "all" : Number(value));
    setCurrentPage(1);
  };

  // Buka form
  const handleOpenForm = () => {
    setForm(createEmptyForm());
    setError("");
    setShowForm(true);
  };

  // Batalkan form
  const handleCancelForm = () => {
    setModal({
      type: "confirm",
      message: "Apakah Anda yakin ingin membatalkan tambah data stok ini?",
      onConfirm: () => {
        setModal(null);
        setShowForm(false);
        setForm(createEmptyForm());
      },
    });
  };

  // Simpan transaksi
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.materialId ||
      !form.date ||
      !form.quantity ||
      Number(form.quantity) <= 0 ||
      !form.unit ||
      !form.supplier.trim() ||
      !form.expiryDate
    ) {
      setModal({
        type: "error",
        message:
          "Stok masuk gagal ditambahkan! Periksa kembali data yang wajib diisi.",
      });
      return;
    }

    if (form.expiryDate < form.date) {
      setModal({
        type: "error",
        message:
          "Tanggal kedaluwarsa tidak boleh lebih awal dari tanggal masuk.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/stock-in", {
        materialId: Number(form.materialId),
        date: form.date,
        quantity: Number(form.quantity),
        unit: form.unit,
        supplier: form.supplier.trim(),
        expiryDate: form.expiryDate,
        notes: form.notes.trim(),
      });

      await fetchData();

      setCurrentPage(1);
      setShowForm(false);
      setForm(createEmptyForm());

      setModal({
        type: "success",
        message: response.data.message || "Stok masuk berhasil ditambahkan!",
      });
    } catch (err) {
      setModal({
        type: "error",
        message:
          err.response?.data?.message ||
          "Stok masuk gagal ditambahkan. Silakan coba kembali.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Modal
  const renderModal = () =>
    modal && (
      <ActionModal
        isOpen={true}
        type={modal.type}
        message={modal.message}
        showCancel={modal.type === "confirm"}
        confirmText={modal.type === "confirm" ? "Iya" : undefined}
        cancelText="Tidak"
        onCancel={() => setModal(null)}
        onConfirm={() => {
          if (modal.type === "confirm") {
            modal.onConfirm?.();
          } else {
            setModal(null);
          }
        }}
      />
    );

  // Halaman form tambah stok masuk
  if (showForm) {
    return (
      <>
        <div className="min-h-full overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
          <div className="flex h-14 items-center gap-4 bg-primary px-5 text-white">
            <button
              type="button"
              onClick={handleCancelForm}
              aria-label="Kembali"
              className="rounded-lg p-1 transition hover:bg-white/15"
            >
              <FiArrowLeft size={22} />
            </button>

            <h1 className="text-base font-semibold">Tambah Stok Masuk</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-5 md:p-8">
            <div className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm md:p-8">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Nama Bahan Baku <span className="text-primary">*</span>
                  </label>

                  <select
                    name="materialId"
                    value={form.materialId}
                    onChange={handleFormChange}
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                    required
                  >
                    <option value="">Pilih bahan baku...</option>

                    {materials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.material_code || material.materialCode
                          ? `${material.material_code || material.materialCode} - `
                          : ""}
                        {material.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Tanggal Masuk <span className="text-primary">*</span>
                  </label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleFormChange}
                    max={getLocalDate()}
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-heading">
                      Jumlah Masuk <span className="text-primary">*</span>
                    </label>

                    <input
                      type="number"
                      name="quantity"
                      min="0.01"
                      step="0.01"
                      value={form.quantity}
                      onChange={handleFormChange}
                      placeholder="Masukkan jumlah masuk..."
                      className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-heading">
                      Satuan
                    </label>

                    <input
                      type="text"
                      value={form.unit}
                      readOnly
                      placeholder="Otomatis dari bahan baku"
                      className="w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-sm text-default outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Nama Pemasok <span className="text-primary">*</span>
                  </label>

                  <input
                    type="text"
                    name="supplier"
                    value={form.supplier}
                    onChange={handleFormChange}
                    maxLength={150}
                    placeholder="Masukkan nama pemasok..."
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Tanggal Kedaluwarsa <span className="text-primary">*</span>
                  </label>

                  <input
                    type="date"
                    name="expiryDate"
                    value={form.expiryDate}
                    onChange={handleFormChange}
                    min={form.date}
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Catatan
                  </label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleFormChange}
                    rows={3}
                    placeholder="Tambahkan catatan jika diperlukan..."
                    className="w-full resize-y rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                  />
                </div>

                <div className="rounded-md border border-app-border bg-app-bg p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-heading">
                      Stok Setelah Transaksi
                    </h2>

                    <span className="rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-medium text-primary">
                      Kalkulasi Otomatis
                    </span>
                  </div>

                  <p className="mb-4 text-xs text-default">
                    Stok sebelumnya ({previousStock} {form.unit || "satuan"})
                    {" + "}
                    Masuk ({incomingQuantity} {form.unit || "satuan"})
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-default">
                      Total Stok Baru:
                    </span>

                    <span className="text-base font-bold text-heading">
                      {totalStock} {form.unit}
                    </span>
                  </div>

                  {!selectedMaterial && (
                    <p className="mt-2 text-xs text-default">
                      Pilih bahan baku untuk melihat stok sebelumnya.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCancelForm}
                disabled={submitting}
                className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Menyimpan..." : "Tambah"}
              </button>
            </div>
          </form>
        </div>

        {renderModal()}
      </>
    );
  }

  // Halaman daftar transaksi stok masuk
  return (
    <>
      <div className="rounded-xl border border-app-border bg-app-card p-4 shadow-sm md:p-6">
        <div className="mb-5">
          <TableSearch
            value={search}
            onChange={setSearch}
            onSearch={handleSearch}
            onReset={handleReset}
            placeholder="Tulis bahan..."
            loading={loading}
            canReset={Boolean(search || appliedSearch)}
            actions={
              <button
                type="button"
                onClick={handleOpenForm}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                Tambah Stok Masuk
              </button>
            }
          />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="w-full overflow-x-auto rounded-lg border border-app-border">
          <table className="w-full min-w-[850px] table-fixed border-collapse text-center text-sm">
            <colgroup>
              <col className="w-[8%]" />
              <col className="w-[14%]" />
              <col className="w-[15%]" />
              <col className="w-[13%]" />
              <col className="w-[18%]" />
              <col className="w-[14%]" />
              <col className="w-[18%]" />
            </colgroup>

            <thead>
              <tr className="bg-primary text-white">
                {[
                  "No",
                  "ID Transaksi",
                  "Tanggal",
                  "Waktu",
                  "Nama Bahan",
                  "Jumlah",
                  "Pemasok",
                ].map((heading) => (
                  <th key={heading} className="px-3 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-12 text-center text-default"
                  >
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : displayedTransactions.length > 0 ? (
                displayedTransactions.map((item, index) => (
                  <tr
                    key={item.transactionId || item.id}
                    className="border-b border-app-border text-default transition hover:bg-primary-light/30"
                  >
                    <td className="px-3 py-4">
                      {rowsPerPage === "all"
                        ? index + 1
                        : (safeCurrentPage - 1) * Number(rowsPerPage) +
                          index +
                          1}
                    </td>

                    <td className="px-3 py-4">{item.id}</td>

                    <td className="px-3 py-4">{item.date}</td>

                    <td className="px-3 py-4">{item.time}</td>

                    <td className="px-3 py-4 font-medium text-heading">
                      {item.materialName}
                    </td>

                    <td className="px-3 py-4">
                      {item.quantity} {item.unit}
                    </td>

                    <td className="px-3 py-4">{item.supplier}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-12 text-center text-default"
                  >
                    Tidak ada data transaksi stok masuk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          totalItems={filteredTransactions.length}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          itemLabel="data"
        />
      </div>

      {renderModal()}
    </>
  );
}

export default StokMasuk;
