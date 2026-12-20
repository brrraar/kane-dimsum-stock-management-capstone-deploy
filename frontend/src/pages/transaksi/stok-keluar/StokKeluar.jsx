import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiArrowLeft,
  FiLayers,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

import api from "../../../services/api";
import ActionModal from "../../../components/modals/ActionsModal";
import TableSearch from "../../../components/common/TableSearch";
import TablePagination from "../../../components/common/TablePagination";

const units = ["kg", "gram", "liter", "ml", "pcs", "pack"];

const getLocalDate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const emptyForm = {
  materialId: "",
  date: getLocalDate(),
  quantity: "",
  allocationMode: "FIFO",
};

const formatDate = (value) => {
  if (!value) return "-";
  return String(value).slice(0, 10);
};

const formatTime = (value) => {
  if (!value) return "-";
  return String(value).slice(0, 8);
};

const formatQuantity = (value) => {
  return Number(value || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 3,
  });
};

function StokKeluar() {
  const [transactions, setTransactions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [availableBatches, setAvailableBatches] = useState([]);
  const [allocations, setAllocations] = useState({});

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [modal, setModal] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadTransactions = useCallback(async (keyword = "") => {
    try {
      const response = await api.get("/stock-out", {
        params: {
          search: keyword,
        },
      });

      setTransactions(response.data.data || []);
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Gagal mengambil riwayat stok keluar.",
      );
    }
  }, []);

  const loadMaterialsAndInventory = useCallback(async () => {
    try {
      const [materialsResponse, inventoryResponse] = await Promise.all([
        api.get("/materials", {
          params: { status: "active" },
        }),
        api.get("/inventory"),
      ]);

      setMaterials(materialsResponse.data.data || []);
      setInventory(inventoryResponse.data.data || []);
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Gagal mengambil data bahan baku dan persediaan.",
      );
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);

    try {
      await Promise.all([loadTransactions(), loadMaterialsAndInventory()]);
    } catch (error) {
      setModal({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }, [loadTransactions, loadMaterialsAndInventory]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const inventoryMap = useMemo(() => {
    return new Map(inventory.map((item) => [Number(item.id), item]));
  }, [inventory]);

  const availableMaterials = useMemo(() => {
    return materials
      .map((material) => {
        const stockData = inventoryMap.get(Number(material.id));

        return {
          ...material,
          stockQuantity: Number(stockData?.quantity || 0),
          stockStatus: stockData?.status || "Habis",
        };
      })
      .filter((material) => material.stockQuantity > 0);
  }, [materials, inventoryMap]);

  const selectedMaterial = materials.find(
    (material) => Number(material.id) === Number(form.materialId),
  );

  const selectedStock = form.materialId
    ? inventoryMap.get(Number(form.materialId))
    : null;

  const availableBatchStock = useMemo(() => {
    return availableBatches.reduce(
      (total, batch) => total + Number(batch.remaining_quantity || 0),
      0,
    );
  }, [availableBatches]);

  const outgoingQuantity = Number(form.quantity) || 0;

  const totalStock = Number(
    (availableBatchStock - outgoingQuantity).toFixed(3),
  );

  const allocationList = useMemo(() => {
    return Object.entries(allocations)
      .filter(([, quantity]) => quantity !== "")
      .map(([batchId, quantity]) => ({
        batchId: Number(batchId),
        quantity: Number(quantity),
      }));
  }, [allocations]);

  const allocatedTotal = useMemo(() => {
    return allocationList.reduce((total, item) => total + item.quantity, 0);
  }, [allocationList]);

  const allocationErrors = useMemo(() => {
    if (form.allocationMode !== "MANUAL") return [];

    const errors = [];

    if (availableBatches.length === 0) {
      errors.push("Tidak ada batch tersedia untuk bahan dan tanggal ini.");
      return errors;
    }

    allocationList.forEach((allocation) => {
      const batch = availableBatches.find(
        (item) => Number(item.batch_id) === allocation.batchId,
      );

      if (!batch) {
        errors.push("Terdapat batch yang tidak valid.");
        return;
      }

      if (!Number.isFinite(allocation.quantity) || allocation.quantity <= 0) {
        errors.push(`Jumlah pada batch ${batch.batch_code} tidak valid.`);
        return;
      }

      if (Number(allocation.quantity.toFixed(3)) !== allocation.quantity) {
        errors.push(
          `Jumlah pada batch ${batch.batch_code} maksimal tiga angka desimal.`,
        );
      }

      if (allocation.quantity > Number(batch.remaining_quantity)) {
        errors.push(`Jumlah batch ${batch.batch_code} melebihi sisa stok.`);
      }
    });

    if (allocationList.length === 0) {
      errors.push("Pilih minimal satu batch dan isi jumlah pengeluaran.");
    }

    if (
      Math.abs(Number((allocatedTotal - outgoingQuantity).toFixed(3))) > 0.0001
    ) {
      errors.push("Total alokasi batch harus sama dengan jumlah stok keluar.");
    }

    return [...new Set(errors)];
  }, [
    form.allocationMode,
    availableBatches,
    allocationList,
    allocatedTotal,
    outgoingQuantity,
  ]);

  const totalPages =
    rowsPerPage === "all"
      ? 1
      : Math.max(1, Math.ceil(transactions.length / Number(rowsPerPage)));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const displayedTransactions = useMemo(() => {
    if (rowsPerPage === "all") {
      return transactions;
    }

    const start = (safeCurrentPage - 1) * Number(rowsPerPage);

    return transactions.slice(start, start + Number(rowsPerPage));
  }, [transactions, safeCurrentPage, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (!showForm || !form.materialId || !form.date) {
      setAvailableBatches([]);
      setLoadingBatches(false);
      return;
    }

    let active = true;

    const loadAvailableBatches = async () => {
      setLoadingBatches(true);
      setAvailableBatches([]);

      try {
        const response = await api.get("/stock-out/available-batches", {
          params: {
            materialId: Number(form.materialId),
            date: form.date,
          },
        });

        if (active) {
          setAvailableBatches(response.data.data || []);
        }
      } catch (error) {
        if (active) {
          setAvailableBatches([]);
          setModal({
            type: "error",
            message:
              error.response?.data?.message ||
              "Gagal mengambil batch yang tersedia.",
          });
        }
      } finally {
        if (active) {
          setLoadingBatches(false);
        }
      }
    };

    loadAvailableBatches();

    return () => {
      active = false;
    };
  }, [showForm, form.materialId, form.date]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "materialId" || name === "date" ? { quantity: "" } : {}),
    }));

    if (name === "materialId" || name === "date") {
      setAllocations({});
    }
  };

  const handleAllocationChange = (batchId, value) => {
    setAllocations((previous) => {
      const next = { ...previous };

      if (value === "") {
        delete next[batchId];
      } else {
        next[batchId] = value;
      }

      return next;
    });
  };

  const handleAllocationModeChange = (mode) => {
    setForm((previous) => ({
      ...previous,
      allocationMode: mode,
    }));

    setAllocations({});
  };

  const handleSearch = async () => {
    const keyword = search.trim();
    setLoading(true);
    setCurrentPage(1);
    setAppliedSearch(keyword);

    try {
      await loadTransactions(keyword);
    } catch (error) {
      setModal({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetSearch = async () => {
    setSearch("");
    setAppliedSearch("");
    setCurrentPage(1);
    setLoading(true);

    try {
      await loadTransactions("");
    } catch (error) {
      setModal({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = () => {
    setForm({
      ...emptyForm,
      date: getLocalDate(),
    });

    setAllocations({});
    setAvailableBatches([]);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setModal({
      type: "confirm",
      message: "Apakah kamu yakin ingin membatalkan transaksi stok keluar?",
      onConfirm: () => {
        setModal(null);
        setShowForm(false);
        setForm({
          ...emptyForm,
          date: getLocalDate(),
        });
        setAllocations({});
        setAvailableBatches([]);
      },
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.materialId ||
      !form.date ||
      !form.quantity ||
      outgoingQuantity <= 0
    ) {
      setModal({
        type: "error",
        message: "Periksa kembali data transaksi yang wajib diisi.",
      });
      return;
    }

    if (!selectedMaterial || !selectedStock) {
      setModal({
        type: "error",
        message: "Bahan baku tidak ditemukan dalam data persediaan.",
      });
      return;
    }

    if (loadingBatches) {
      setModal({
        type: "error",
        message: "Tunggu sampai data batch selesai dimuat.",
      });
      return;
    }

    if (availableBatches.length === 0) {
      setModal({
        type: "error",
        message:
          "Tidak ada batch yang tersedia untuk bahan baku pada tanggal transaksi tersebut.",
      });
      return;
    }

    if (outgoingQuantity > availableBatchStock) {
      setModal({
        type: "error",
        message:
          `Jumlah stok keluar melebihi persediaan pada tanggal transaksi. ` +
          `Stok tersedia hanya ${formatQuantity(availableBatchStock)} ${selectedMaterial.unit}.`,
      });
      return;
    }

    if (Number(outgoingQuantity.toFixed(3)) !== outgoingQuantity) {
      setModal({
        type: "error",
        message: "Jumlah stok maksimal menggunakan tiga angka desimal.",
      });
      return;
    }

    if (form.allocationMode === "MANUAL" && allocationErrors.length > 0) {
      setModal({
        type: "error",
        message: allocationErrors[0],
      });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        materialId: Number(form.materialId),
        date: form.date,
        quantity: outgoingQuantity,
        allocationMode: form.allocationMode,
        batches:
          form.allocationMode === "MANUAL"
            ? allocationList.map((item) => ({
                batchId: item.batchId,
                quantity: item.quantity,
              }))
            : [],
      };

      const response = await api.post("/stock-out", payload);

      setShowForm(false);
      setForm({
        ...emptyForm,
        date: getLocalDate(),
      });
      setAllocations({});
      setAvailableBatches([]);
      setCurrentPage(1);

      let refreshMessage = "";

      try {
        await Promise.all([
          loadTransactions(appliedSearch),
          loadMaterialsAndInventory(),
        ]);
      } catch (refreshError) {
        refreshMessage =
          " Data berhasil disimpan, tetapi tampilan terbaru gagal dimuat. Silakan refresh halaman.";
      }

      setModal({
        type: "success",
        message:
          (response.data.message || "Stok keluar berhasil disimpan.") +
          refreshMessage,
      });
    } catch (error) {
      setModal({
        type: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Stok keluar gagal disimpan.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && transactions.length === 0 && !showForm) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
          <p className="mt-3 text-sm text-default">
            Memuat data stok keluar...
          </p>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <>
        <div className="min-h-full overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
          <div className="flex h-14 items-center gap-4 bg-primary px-5 text-white">
            <button
              type="button"
              onClick={handleCancelForm}
              aria-label="Kembali"
              disabled={submitting}
              className="rounded-lg p-1 transition hover:bg-white/15 disabled:opacity-50"
            >
              <FiArrowLeft size={22} />
            </button>

            <h1 className="text-base font-semibold">Tambah Stok Keluar</h1>
          </div>

          <form onSubmit={handleSubmit} className="p-5 md:p-8">
            <div className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm md:p-8">
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Nama Bahan Baku <span className="text-primary">*</span>
                  </label>

                  <select
                    name="materialId"
                    value={form.materialId}
                    onChange={handleFormChange}
                    disabled={submitting}
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light disabled:opacity-60"
                    required
                  >
                    <option value="">Pilih bahan baku...</option>

                    {availableMaterials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.material_code} - {material.name} (
                        {formatQuantity(material.stockQuantity)} {material.unit}
                        )
                      </option>
                    ))}
                  </select>

                  {availableMaterials.length === 0 && (
                    <p className="mt-2 text-xs text-primary">
                      Tidak ada bahan baku dengan stok tersedia.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Tanggal Keluar <span className="text-primary">*</span>
                  </label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleFormChange}
                    disabled={submitting}
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light disabled:opacity-60"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Metode Pengeluaran <span className="text-primary">*</span>
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => handleAllocationModeChange("FIFO")}
                      disabled={submitting}
                      className={`rounded-lg border p-4 text-left transition ${
                        form.allocationMode === "FIFO"
                          ? "border-primary bg-primary-light/40 ring-1 ring-primary"
                          : "border-app-border hover:border-primary"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FiLayers className="text-primary" size={18} />
                        <span className="text-sm font-semibold text-heading">
                          FIFO Otomatis
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-default">
                        Sistem mengambil stok dari batch terlama secara
                        otomatis.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAllocationModeChange("MANUAL")}
                      disabled={submitting}
                      className={`rounded-lg border p-4 text-left transition ${
                        form.allocationMode === "MANUAL"
                          ? "border-primary bg-primary-light/40 ring-1 ring-primary"
                          : "border-app-border hover:border-primary"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FiCheckCircle className="text-primary" size={18} />
                        <span className="text-sm font-semibold text-heading">
                          Pilih Batch Manual
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-default">
                        Pilih sendiri batch yang akan digunakan dan jumlahnya.
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Jumlah Keluar <span className="text-primary">*</span>
                  </label>

                  <input
                    type="number"
                    name="quantity"
                    min="0.001"
                    max={availableBatchStock || undefined}
                    step="0.001"
                    value={form.quantity}
                    onChange={handleFormChange}
                    placeholder="Masukkan jumlah keluar..."
                    disabled={
                      !selectedMaterial ||
                      submitting ||
                      loadingBatches ||
                      availableBatchStock <= 0
                    }
                    className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light disabled:cursor-not-allowed disabled:bg-app-bg disabled:text-gray-400"
                    required
                  />

                  {selectedMaterial && (
                    <p className="mt-1.5 text-xs text-default">
                      {loadingBatches
                        ? "Memuat stok batch..."
                        : `Stok tersedia pada tanggal ${formatDate(form.date)}: `}
                      {!loadingBatches && (
                        <strong>
                          {formatQuantity(availableBatchStock)}{" "}
                          {selectedMaterial.unit}
                        </strong>
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">
                    Satuan
                  </label>

                  <select
                    value={selectedMaterial?.unit || ""}
                    disabled
                    className="w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-sm text-default outline-none disabled:cursor-not-allowed"
                  >
                    <option value="">Satuan otomatis</option>

                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>

                {form.allocationMode === "MANUAL" && selectedMaterial && (
                  <div className="rounded-xl border border-app-border p-4">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-heading">
                          Pilih Batch Pengeluaran
                        </h2>
                        <p className="mt-1 text-xs text-default">
                          Isi jumlah pada batch yang ingin digunakan.
                        </p>
                      </div>

                      <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
                        {availableBatches.length} Batch
                      </span>
                    </div>

                    {loadingBatches ? (
                      <div className="flex items-center justify-center gap-2 py-8 text-sm text-default">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-light border-t-primary" />
                        Memuat daftar batch...
                      </div>
                    ) : availableBatches.length === 0 ? (
                      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        Tidak ada batch yang tersedia untuk bahan baku pada
                        tanggal ini.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {availableBatches.map((batch) => {
                          const selectedQuantity =
                            allocations[batch.batch_id] ?? "";

                          const isSelected = selectedQuantity !== "";

                          return (
                            <div
                              key={batch.batch_id}
                              className={`grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_170px] sm:items-center ${
                                isSelected
                                  ? "border-primary bg-primary-light/20"
                                  : "border-app-border bg-app-bg"
                              }`}
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-semibold text-heading">
                                    {batch.batch_code ||
                                      `Batch #${batch.batch_id}`}
                                  </p>

                                  {isSelected && (
                                    <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-medium text-primary">
                                      Dipilih
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 text-xs text-default">
                                  Tanggal masuk: {formatDate(batch.batch_date)}
                                </p>

                                <p className="text-xs text-default">
                                  Kedaluwarsa:{" "}
                                  {batch.expiry_date
                                    ? formatDate(batch.expiry_date)
                                    : "Tidak ditentukan"}
                                </p>

                                <p className="mt-1 text-xs font-semibold text-heading">
                                  Sisa stok:{" "}
                                  {formatQuantity(batch.remaining_quantity)}{" "}
                                  {selectedMaterial.unit}
                                </p>
                              </div>

                              <div>
                                <label className="mb-1.5 block text-xs font-medium text-heading">
                                  Jumlah Keluar ({selectedMaterial.unit})
                                </label>

                                <input
                                  type="number"
                                  min="0"
                                  max={Number(batch.remaining_quantity)}
                                  step="0.001"
                                  value={selectedQuantity}
                                  onChange={(event) =>
                                    handleAllocationChange(
                                      batch.batch_id,
                                      event.target.value,
                                    )
                                  }
                                  disabled={submitting}
                                  placeholder="0"
                                  className="w-full rounded-md border border-app-border bg-app-card px-3 py-2 text-sm text-default outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light disabled:opacity-60"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-4 rounded-lg bg-app-bg p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-default">
                          Total alokasi batch
                        </span>

                        <strong className="text-sm text-heading">
                          {formatQuantity(allocatedTotal)}{" "}
                          {selectedMaterial.unit}
                        </strong>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-xs text-default">
                          Jumlah stok keluar
                        </span>

                        <strong className="text-sm text-heading">
                          {formatQuantity(outgoingQuantity)}{" "}
                          {selectedMaterial.unit}
                        </strong>
                      </div>

                      <div className="mt-3 border-t border-app-border pt-3">
                        {form.quantity &&
                        Math.abs(allocatedTotal - outgoingQuantity) <= 0.0001 &&
                        allocationErrors.length === 0 ? (
                          <p className="flex items-center gap-2 text-xs font-medium text-green-700">
                            <FiCheckCircle size={15} />
                            Alokasi batch sudah sesuai.
                          </p>
                        ) : (
                          <p className="flex items-center gap-2 text-xs font-medium text-primary">
                            <FiAlertCircle size={15} />
                            Total alokasi harus sama dengan jumlah stok keluar.
                          </p>
                        )}
                      </div>
                    </div>

                    {allocationErrors.length > 0 && (
                      <div className="mt-3 rounded-lg bg-red-50 p-3">
                        {allocationErrors.map((error) => (
                          <p
                            key={error}
                            className="text-xs leading-relaxed text-red-700"
                          >
                            {error}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="min-h-[130px] rounded-md border border-app-border bg-app-bg p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-heading">
                      Stok Setelah Transaksi
                    </h2>

                    <span className="rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-medium text-primary">
                      Kalkulasi Otomatis
                    </span>
                  </div>

                  {selectedMaterial ? (
                    <>
                      <p className="mb-4 text-xs text-default">
                        Stok tersedia ({formatQuantity(availableBatchStock)}{" "}
                        {selectedMaterial.unit}) - Keluar (
                        {formatQuantity(outgoingQuantity)}{" "}
                        {selectedMaterial.unit})
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-default">
                          Total Stok Baru:
                        </span>

                        <span
                          className={`text-base font-bold ${
                            totalStock < 0 ? "text-primary" : "text-heading"
                          }`}
                        >
                          {formatQuantity(totalStock)} {selectedMaterial.unit}
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-default">
                      Pilih bahan baku untuk melihat kalkulasi stok.
                    </p>
                  )}

                  <p className="mt-4 border-t border-app-border pt-3 text-xs text-default">
                    {form.allocationMode === "FIFO" ? (
                      <>
                        <strong>Metode FIFO:</strong> Sistem otomatis mengambil
                        stok dari batch terlama yang masih memenuhi syarat
                        tanggal transaksi.
                      </>
                    ) : (
                      <>
                        <strong>Metode Manual:</strong> Stok hanya dikurangi
                        dari batch yang dipilih. Total alokasi harus sama dengan
                        jumlah stok keluar.
                      </>
                    )}
                  </p>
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
                disabled={
                  submitting ||
                  availableMaterials.length === 0 ||
                  loadingBatches ||
                  !selectedMaterial ||
                  availableBatchStock <= 0 ||
                  (form.allocationMode === "MANUAL" &&
                    allocationErrors.length > 0)
                }
                className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>

        {modal && (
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
        )}
      </>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-app-border bg-app-card p-4 shadow-sm md:p-6">
        <div className="mb-5">
          <TableSearch
            value={search}
            onChange={setSearch}
            onSearch={handleSearch}
            onReset={handleResetSearch}
            placeholder="Tulis bahan..."
            loading={loading}
            canReset={Boolean(search || appliedSearch)}
            actions={
              <button
                type="button"
                onClick={handleOpenForm}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                Tambah Stok Keluar
              </button>
            }
          />
        </div>

        <div className="w-full overflow-x-auto rounded-lg border border-app-border">
          <table className="w-full min-w-[850px] table-fixed border-collapse text-center text-sm">
            <colgroup>
              <col className="w-[8%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[13%]" />
              <col className="w-[18%]" />
              <col className="w-[13%]" />
              <col className="w-[20%]" />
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
                  "Batch",
                ].map((heading) => (
                  <th key={heading} className="px-3 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {displayedTransactions.length > 0 ? (
                displayedTransactions.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-app-border text-default transition hover:bg-primary-light/30"
                  >
                    <td className="px-3 py-4">
                      {rowsPerPage === "all"
                        ? index + 1
                        : (safeCurrentPage - 1) * Number(rowsPerPage) +
                          index +
                          1}
                    </td>

                    <td className="px-3 py-4">{item.transaction_code}</td>

                    <td className="px-3 py-4">
                      {formatDate(item.transaction_date)}
                    </td>

                    <td className="px-3 py-4">
                      {formatTime(item.transaction_time)}
                    </td>

                    <td className="px-3 py-4 font-medium text-heading">
                      {item.material_name}
                    </td>

                    <td className="px-3 py-4">
                      -{Number(item.quantity)} {item.unit}
                    </td>

                    <td className="px-3 py-4">{item.batches || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-12 text-center text-default"
                  >
                    Tidak ada data transaksi stok keluar.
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
          totalItems={transactions.length}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={(value) => {
            setRowsPerPage(value === "all" ? "all" : Number(value));
            setCurrentPage(1);
          }}
          itemLabel="data"
        />
      </div>

      {modal && (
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
      )}
    </>
  );
}

export default StokKeluar;
