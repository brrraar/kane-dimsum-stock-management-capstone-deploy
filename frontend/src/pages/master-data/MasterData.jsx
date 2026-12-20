import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import ActionModal from "../../components/modals/ActionsModal";
import TableSearch from "../../components/common/TableSearch";
import TablePagination from "../../components/common/TablePagination";

const categories = ["Daging", "Sayuran", "Bumbu", "Tepung", "Lainnya"];
const units = ["kg", "gram", "liter", "ml", "pcs", "pack"];

const API_ORIGIN = new URL(
  import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  window.location.origin,
).origin;

const emptyForm = {
  name: "",
  category: "Daging",
  unit: "kg",
  minimumStock: "",
  image: "",
};

const mapMaterial = (item) => ({
  id: item.id,
  code: item.material_code,
  name: item.name,
  category: item.category,
  unit: item.unit,
  minimumStock: Number(item.minimum_stock),
  image: item.image
    ? item.image.startsWith("http")
      ? item.image
      : `${API_ORIGIN}${item.image}`
    : "",
  deletedAt: item.deleted_at
    ? new Date(item.deleted_at).toLocaleDateString("id-ID")
    : "-",
});

function MasterData({ onDeletedPageChange }) {
  const [materials, setMaterials] = useState([]);
  const [deletedMaterials, setDeletedMaterials] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const [modal, setModal] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    onConfirm: null,
    showCancel: false,
    confirmText: undefined,
  });

  const [formData, setFormData] = useState(emptyForm);

  const showActionModal = ({
    type,
    title,
    message,
    onConfirm,
    showCancel = false,
    confirmText,
  }) => {
    setModal({
      isOpen: true,
      type,
      title,
      message,
      onConfirm,
      showCancel,
      confirmText,
    });
  };

  const closeModal = () => {
    setModal((previous) => ({
      ...previous,
      isOpen: false,
      onConfirm: null,
    }));
  };

  const loadMaterials = useCallback(async () => {
    setLoading(true);

    try {
      const [activeResponse, inactiveResponse] = await Promise.all([
        api.get("/materials", {
          params: { status: "active", search: appliedSearch },
        }),
        api.get("/materials", {
          params: { status: "inactive" },
        }),
      ]);

      setMaterials(activeResponse.data.data.map(mapMaterial));
      setDeletedMaterials(inactiveResponse.data.data.map(mapMaterial));
    } catch (error) {
      console.error("Load materials error:", error);

      showActionModal({
        type: "error",
        title: "Gagal Memuat Data",
        message:
          error.response?.data?.message ||
          "Tidak dapat mengambil data bahan baku dari server.",
      });
    } finally {
      setLoading(false);
    }
  }, [appliedSearch]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const filteredMaterials = useMemo(() => {
    const keyword = appliedSearch.trim().toLowerCase();

    return materials.filter((material) =>
      `${material.code} ${material.name} ${material.category}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [materials, appliedSearch]);

  const totalPages =
    rowsPerPage === "all"
      ? 1
      : Math.max(1, Math.ceil(filteredMaterials.length / Number(rowsPerPage)));

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const displayedMaterials = useMemo(() => {
    if (rowsPerPage === "all") {
      return filteredMaterials;
    }

    const start = (safeCurrentPage - 1) * Number(rowsPerPage);

    return filteredMaterials.slice(start, start + Number(rowsPerPage));
  }, [filteredMaterials, safeCurrentPage, rowsPerPage]);

  const resetForm = () => {
    if (formData.image.startsWith("blob:")) {
      URL.revokeObjectURL(formData.image);
    }

    setFormData(emptyForm);
    setImageFile(null);
    setEditingId(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
    setShowDeleted(false);
  };

  const openEditForm = (material) => {
    setFormData({
      name: material.name,
      category: material.category,
      unit: material.unit,
      minimumStock: String(material.minimumStock),
      image: material.image,
    });

    setImageFile(null);
    setEditingId(material.id);
    setShowForm(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      showActionModal({
        type: "error",
        title: "Format Gambar Tidak Valid",
        message: "Pilih gambar dengan format PNG atau JPG.",
      });

      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      showActionModal({
        type: "error",
        title: "Ukuran Gambar Terlalu Besar",
        message: "Ukuran gambar maksimal 3 MB.",
      });

      event.target.value = "";
      return;
    }

    if (formData.image.startsWith("blob:")) {
      URL.revokeObjectURL(formData.image);
    }

    setImageFile(file);

    setFormData((previous) => ({
      ...previous,
      image: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!formData.name.trim() || formData.minimumStock === "") {
      showActionModal({
        type: "error",
        title: "Data Belum Lengkap",
        message: "Nama bahan dan stok minimum wajib diisi.",
      });
      return;
    }

    if (
      !Number.isFinite(Number(formData.minimumStock)) ||
      Number(formData.minimumStock) < 0
    ) {
      showActionModal({
        type: "error",
        title: "Stok Tidak Valid",
        message: "Stok minimum harus berupa angka nol atau lebih.",
      });
      return;
    }

    const isEditing = Boolean(editingId);
    const materialName = formData.name.trim();

    const payload = new FormData();

    payload.append("name", materialName);
    payload.append("category", formData.category);
    payload.append("unit", formData.unit);
    payload.append("minimum_stock", String(Number(formData.minimumStock)));

    if (imageFile) {
      payload.append("image", imageFile);
    }

    setSubmitting(true);

    try {
      if (isEditing) {
        await api.put(`/materials/${editingId}`, payload);
      } else {
        await api.post("/materials", payload);
      }

      await loadMaterials();

      resetForm();
      setShowForm(false);

      showActionModal({
        type: "success",
        title: isEditing ? "Berhasil Diperbarui!" : "Berhasil Ditambahkan!",
        message: `Data bahan baku ${materialName} berhasil ${
          isEditing ? "diperbarui" : "ditambahkan"
        }.`,
      });
    } catch (error) {
      console.error("Save material error:", error);

      showActionModal({
        type: "error",
        title: "Gagal Menyimpan",
        message:
          error.response?.data?.message ||
          "Terjadi kesalahan saat menyimpan bahan baku.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (material) => {
    showActionModal({
      type: "confirm",
      title: "Hapus Bahan Baku?",
      message: `Apakah Anda yakin ingin menghapus bahan baku ${material.name}?`,
      showCancel: true,
      confirmText: "Hapus",
      onConfirm: async () => {
        try {
          await api.delete(`/materials/${material.id}`);
          await loadMaterials();

          showActionModal({
            type: "success",
            title: "Berhasil Dihapus!",
            message: `Bahan baku ${material.name} berhasil dinonaktifkan.`,
          });
        } catch (error) {
          showActionModal({
            type: "error",
            title: "Gagal Menghapus",
            message:
              error.response?.data?.message ||
              "Terjadi kesalahan saat menghapus bahan baku.",
          });
        }
      },
    });
  };

  const handleRestore = (material) => {
    showActionModal({
      type: "confirm",
      title: "Pulihkan Bahan Baku?",
      message: `Aktifkan kembali bahan baku ${material.name}?`,
      showCancel: true,
      confirmText: "Pulihkan",
      onConfirm: async () => {
        try {
          await api.patch(`/materials/${material.id}/restore`);
          await loadMaterials();

          showActionModal({
            type: "success",
            title: "Berhasil Dipulihkan!",
            message: `Bahan baku ${material.name} berhasil diaktifkan kembali.`,
          });
        } catch (error) {
          showActionModal({
            type: "error",
            title: "Gagal Memulihkan",
            message:
              error.response?.data?.message ||
              "Terjadi kesalahan saat memulihkan bahan baku.",
          });
        }
      },
    });
  };

  const handlePermanentDelete = (material) => {
    showActionModal({
      type: "confirm",
      title: "Hapus Permanen?",
      message: `Apakah kamu yakin ingin menghapus ${material.name} secara permanen? Data dan gambar tidak dapat dikembalikan.`,
      showCancel: true,
      confirmText: "Hapus Permanen",
      onConfirm: async () => {
        try {
          await api.delete(`/materials/${material.id}/permanent`);

          await loadMaterials();

          showActionModal({
            type: "success",
            title: "Berhasil Dihapus Permanen!",
            message: `Bahan baku ${material.name} dan gambarnya berhasil dihapus permanen.`,
          });
        } catch (error) {
          showActionModal({
            type: "error",
            title: "Gagal Menghapus Permanen",
            message:
              error.response?.data?.message ||
              "Terjadi kesalahan saat menghapus bahan baku secara permanen.",
          });
        }
      },
    });
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  const openDeletedPage = () => {
    setShowDeleted(true);
    onDeletedPageChange?.(true);
  };

  const closeDeletedPage = () => {
    setShowDeleted(false);
    onDeletedPageChange?.(false);
  };

  const handleModalConfirm = async () => {
    const action = modal.onConfirm;
    closeModal();

    if (action) {
      await action();
    }
  };

  if (loading && materials.length === 0 && !showForm && !showDeleted) {
    return (
      <section className="rounded-xl border border-app-border bg-app-card p-10 text-center shadow-sm">
        <p className="text-sm text-default">Memuat data bahan baku...</p>
      </section>
    );
  }

  if (showForm) {
    return (
      <>
        <section className="overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
          <div className="flex items-center gap-4 bg-primary px-6 py-5 text-white">
            <button
              type="button"
              onClick={handleCancel}
              className="text-2xl transition hover:opacity-70"
              aria-label="Kembali"
            >
              ←
            </button>

            <h1 className="text-lg font-semibold">
              {editingId
                ? "Edit Master Data Bahan"
                : "Tambah Master Data Bahan"}
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2 md:p-8"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="material-name"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Nama Bahan
                </label>

                <input
                  id="material-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Masukkan nama bahan"
                  className="h-12 w-full rounded-xl border border-app-border bg-app-card px-4 text-sm text-default outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary-light"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="material-category"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Kategori
                </label>

                <select
                  id="material-category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="h-12 w-full rounded-xl border border-app-border bg-app-card px-4 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="material-unit"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Satuan
                </label>

                <select
                  id="material-unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  className="h-12 w-full rounded-xl border border-app-border bg-app-card px-4 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="minimum-stock"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Stok Minimum
                </label>

                <input
                  id="minimum-stock"
                  name="minimumStock"
                  type="number"
                  min="0"
                  step="any"
                  value={formData.minimumStock}
                  onChange={handleInputChange}
                  placeholder="Masukkan stok minimum"
                  className="h-12 w-full rounded-xl border border-app-border bg-app-card px-4 text-sm text-default outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <label
                  htmlFor="material-image"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Gambar Bahan
                </label>

                <label
                  htmlFor="material-image"
                  className="flex min-h-64 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-app-border bg-app-bg transition hover:border-primary"
                >
                  {formData.image ? (
                    <img
                      src={formData.image}
                      alt="Preview bahan"
                      className="h-64 w-full object-contain p-4"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <span className="text-4xl">＋</span>
                      <p className="mt-2 text-sm">Klik untuk memilih gambar</p>
                      <p className="mt-1 text-xs">PNG, JPG, atau JPEG</p>
                    </div>
                  )}
                </label>

                <input
                  id="material-image"
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <p className="mt-2 text-xs text-default">
                  Format JPG atau PNG, maksimal 3 MB. Gambar akan disimpan
                  secara permanen di server.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-[0.99] disabled:opacity-60"
              >
                {submitting
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Simpan"}
              </button>
            </div>
          </form>
        </section>

        <ActionModal
          isOpen={modal.isOpen}
          type={modal.type}
          title={modal.title}
          message={modal.message}
          confirmText={modal.confirmText}
          showCancel={modal.showCancel}
          onCancel={closeModal}
          onConfirm={handleModalConfirm}
        />
      </>
    );
  }

  if (showDeleted) {
    return (
      <>
        <section className="-mx-4 -my-4 min-h-[calc(100vh-84px)] bg-app-bg md:-mx-6 md:-my-6">
          <div className="flex h-[84px] items-center gap-5 bg-primary px-6 text-white">
            <button
              type="button"
              onClick={closeDeletedPage}
              className="text-3xl transition hover:opacity-70"
              aria-label="Kembali"
            >
              ‹
            </button>

            <h1 className="text-base font-semibold">Bahan Terhapus</h1>
          </div>

          <div className="mx-4 mt-4 rounded-xl border border-app-border bg-app-card p-3 shadow-sm md:mx-8 md:p-5">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead className="bg-primary text-white">
                  <tr>
                    <th className="rounded-tl-lg px-4 py-4 font-medium">
                      Kode
                    </th>
                    <th className="px-4 py-4 text-center font-medium">
                      Gambar
                    </th>
                    <th className="px-4 py-4 font-medium">Nama Bahan</th>
                    <th className="px-4 py-4 font-medium">Kategori</th>
                    <th className="px-4 py-4 font-medium">Satuan</th>
                    <th className="px-4 py-4 font-medium">Stok Minimum</th>
                    <th className="px-4 py-4 font-medium">Tanggal</th>
                    <th className="rounded-tr-lg px-4 py-4 text-center font-medium">
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {deletedMaterials.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-4 py-12 text-center text-default"
                      >
                        Belum ada bahan baku terhapus.
                      </td>
                    </tr>
                  ) : (
                    deletedMaterials.map((material) => (
                      <tr
                        key={material.id}
                        className="border-b border-app-border text-default transition hover:bg-primary-light/30"
                      >
                        <td className="px-4 py-4">{material.code}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-center">
                            {material.image ? (
                              <img
                                src={material.image}
                                alt={material.name}
                                className="h-10 w-12 object-contain"
                              />
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 font-medium text-heading">
                          {material.name}
                        </td>
                        <td className="px-4 py-4">{material.category}</td>
                        <td className="px-4 py-4">{material.unit}</td>
                        <td className="px-4 py-4">
                          {material.minimumStock} {material.unit}
                        </td>
                        <td className="px-4 py-4">{material.deletedAt}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleRestore(material)}
                              className="rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-800"
                            >
                              Pulihkan
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePermanentDelete(material)}
                              className="rounded-md bg-red-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-800"
                            >
                              Hapus Permanen
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <ActionModal
          isOpen={modal.isOpen}
          type={modal.type}
          title={modal.title}
          message={modal.message}
          confirmText={modal.confirmText}
          showCancel={modal.showCancel}
          onCancel={closeModal}
          onConfirm={handleModalConfirm}
        />
      </>
    );
  }

  return (
    <>
      <section className="relative rounded-xl border border-app-border bg-app-card p-5 shadow-sm md:p-6">
        <TableSearch
          value={search}
          onChange={setSearch}
          onSearch={() => {
            setCurrentPage(1);
            setAppliedSearch(search.trim());
          }}
          onReset={() => {
            setSearch("");
            setCurrentPage(1);
            setAppliedSearch("");
          }}
          placeholder="Cari bahan..."
          loading={loading}
          canReset={Boolean(search || appliedSearch)}
          actions={
            <>
              <button
                type="button"
                onClick={openAddForm}
                className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover"
              >
                Tambah
              </button>

              <button
                type="button"
                onClick={openDeletedPage}
                className="h-10 rounded-lg border border-primary bg-primary-light px-4 text-sm font-medium text-primary transition hover:bg-primary hover:text-white"
              >
                List Bahan Terhapus
              </button>
            </>
          }
        />

        {loading && (
          <p className="mb-3 text-xs text-default">Memperbarui data...</p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] table-fixed border-collapse text-sm">
            <colgroup>
              <col className="w-[6%]" />
              <col className="w-[11%]" />
              <col className="w-[12%]" />
              <col className="w-[19%]" />
              <col className="w-[15%]" />
              <col className="w-[10%]" />
              <col className="w-[14%]" />
              <col className="w-[13%]" />
            </colgroup>

            <thead className="bg-primary text-white">
              <tr>
                <th className="rounded-tl-lg px-3 py-3 text-center font-medium">
                  No
                </th>
                <th className="px-3 py-3 text-center font-medium">Kode</th>
                <th className="px-3 py-3 text-center font-medium">Gambar</th>
                <th className="px-3 py-3 text-center font-medium">
                  Nama Bahan
                </th>
                <th className="px-3 py-3 text-center font-medium">Kategori</th>
                <th className="px-3 py-3 text-center font-medium">Satuan</th>
                <th className="px-3 py-3 text-center font-medium">
                  Stok Minimum
                </th>
                <th className="rounded-tr-lg px-3 py-3 text-center font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {displayedMaterials.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-default"
                  >
                    {appliedSearch
                      ? "Bahan baku tidak ditemukan."
                      : "Belum ada data bahan baku."}
                  </td>
                </tr>
              ) : (
                displayedMaterials.map((material, index) => (
                  <tr
                    key={material.id}
                    className="border-b border-app-border text-default transition hover:bg-primary-light/30"
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      {rowsPerPage === "all"
                        ? index + 1
                        : (safeCurrentPage - 1) * Number(rowsPerPage) +
                          index +
                          1}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      {material.code}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center">
                        {material.image ? (
                          <img
                            src={material.image}
                            alt={material.name}
                            className="h-9 w-12 object-contain"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-heading">
                      {material.name}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {material.category}
                    </td>
                    <td className="px-3 py-3 text-center">{material.unit}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-center">
                      {material.minimumStock} {material.unit}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(material)}
                          className="rounded-md bg-primary px-3 py-2 text-xs font-medium text-white transition hover:bg-primary-hover"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(material)}
                          className="rounded-md bg-primary-light px-3 py-2 text-xs font-medium text-primary transition hover:bg-red-200"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          totalItems={filteredMaterials.length}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={(value) => {
            setRowsPerPage(value === "all" ? "all" : Number(value));
            setCurrentPage(1);
          }}
          itemLabel="bahan"
        />
      </section>

      <ActionModal
        isOpen={modal.isOpen}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        showCancel={modal.showCancel}
        onCancel={closeModal}
        onConfirm={handleModalConfirm}
      />
    </>
  );
}

export default MasterData;
