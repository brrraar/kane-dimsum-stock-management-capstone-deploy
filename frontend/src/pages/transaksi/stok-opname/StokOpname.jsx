import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiClipboard,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiEye,
  FiMinusCircle,
  FiPlusCircle,
  FiCalendar,
  FiXCircle,
} from "react-icons/fi";

import api from "../../../services/api";
import DetailOpname from "./DetailOpname";
import ActionModal from "../../../components/modals/ActionsModal";
import TableSearch from "../../../components/common/TableSearch";
import TablePagination from "../../../components/common/TablePagination";
import {
  OpnamePage,
  Field,
  inputClass,
  OpnameButton,
  ResultBadge,
  ModalConfirm,
} from "./OpnameComponents";

const getLocalDate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const normalizeDate = (value) => {
  if (!value) return "";

  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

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
  Number(value || 0).toLocaleString("id-ID", { maximumFractionDigits: 3 });

function SummaryCard({ label, value, color, icon: Icon }) {
  return (
    <div className="rounded-xl border border-app-border bg-app-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-default">{label}</p>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}
        >
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-heading">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Selesai: "border-green-200 bg-green-50 text-green-700",
    Berlangsung: "border-yellow-200 bg-yellow-50 text-yellow-700",
    Selisih: "border-red-200 bg-red-50 text-primary",
  };

  return (
    <span
      className={`inline-flex rounded-md border px-3 py-1 text-xs font-semibold ${styles[status] || styles.Berlangsung}`}
    >
      {status}
    </span>
  );
}

function SetupOpname({ materials, onBack, onStart, processing }) {
  const [date, setDate] = useState(getLocalDate());
  const [officer, setOfficer] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const allSelected =
    materials.length > 0 && selectedIds.length === materials.length;
  const selectedMaterials = materials.filter((item) =>
    selectedIds.includes(item.id),
  );

  const toggleMaterial = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  };

  return (
    <OpnamePage title="Stok Opname" onBack={onBack} maxWidth="max-w-none">
      <div className="rounded-2xl border border-app-border p-5 shadow-sm md:p-6">
        <div className="space-y-4">
          <Field label="Tanggal Pemeriksaan" required>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Nama Pegawai" required>
            <input
              value={officer}
              onChange={(event) => setOfficer(event.target.value)}
              placeholder="Masukkan nama..."
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-primary">
              Pilih Bahan Baku yang Akan Diperiksa
            </h2>
            <p className="mt-1 text-sm text-default">
              Total {materials.length} bahan baku · Dipilih {selectedIds.length}
            </p>
          </div>
          <OpnameButton
            variant="success"
            onClick={() =>
              setSelectedIds(
                allSelected ? [] : materials.map((item) => item.id),
              )
            }
          >
            {allSelected ? "Batal Pilih Semua" : "Pilih Semua"}
          </OpnameButton>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-app-border">
          <div className="grid grid-cols-[50px_minmax(0,1fr)_110px_65px] bg-primary px-3 py-3 text-xs font-semibold text-white sm:grid-cols-[60px_minmax(0,1fr)_130px_75px]">
            <span className="text-center">No</span>
            <span>Nama Bahan Baku</span>
            <span className="text-center">Stok Sistem</span>
            <span className="text-center">Aksi</span>
          </div>
          {materials.map((item, index) => (
            <label
              key={item.id}
              className="grid cursor-pointer grid-cols-[50px_minmax(0,1fr)_110px_65px] items-center border-b border-app-border px-3 py-3 text-sm last:border-b-0 hover:bg-primary-light/30 sm:grid-cols-[60px_minmax(0,1fr)_130px_75px]"
            >
              <span className="text-center text-default">{index + 1}</span>
              <span className="font-medium text-heading">{item.name}</span>
              <span className="text-center text-default">
                {formatQuantity(item.stock)} {item.unit}
              </span>
              <span className="flex justify-center">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleMaterial(item.id)}
                  className="h-5 w-5 cursor-pointer accent-primary"
                />
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse justify-between gap-3 sm:flex-row">
        <OpnameButton onClick={onBack}>Batal</OpnameButton>
        <OpnameButton
          variant="success"
          disabled={
            processing ||
            !date ||
            !officer.trim() ||
            selectedMaterials.length === 0
          }
          onClick={() => onStart({ date, officer, materialIds: selectedIds })}
        >
          {processing ? "Membuat..." : "Mulai"}
        </OpnameButton>
      </div>
    </OpnamePage>
  );
}

function InputHasilOpname({
  draft,
  onBack,
  onChange,
  onContinue,
  onCancelDraft,
  processing,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [notes, setNotes] = useState({});

  const complete = draft.items.every((item) => {
    const value = item.physicalStock;
    return (
      value !== "" &&
      value !== null &&
      value !== undefined &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0 &&
      /^\d+(\.\d{1,3})?$/.test(String(value))
    );
  });

  const handleContinue = () => {
    if (!complete) return;
    onContinue(
      draft.items.map((item) => ({
        ...item,
        note: notes[item.id] ?? item.note ?? "",
      })),
    );
    setShowConfirm(false);
  };

  return (
    <OpnamePage
      title="Input Hasil Stok Opname"
      onBack={onBack}
      maxWidth="max-w-none"
    >
      <section className="rounded-2xl border border-app-border p-5 shadow-sm md:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-primary">
            Daftar Pemeriksaan Bahan Baku
          </h2>
          <p className="mt-1 text-sm text-default">
            Masukkan jumlah stok fisik berdasarkan hasil penghitungan langsung.
          </p>
        </div>

        <div className="space-y-5">
          {draft.items.map((item, index) => (
            <div
              key={item.id}
              className="border-b border-app-border pb-5 last:border-b-0 last:pb-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-default">
                    {item.code || `Bahan ${index + 1}`}
                  </p>
                  <h3 className="font-semibold text-heading">{item.name}</h3>
                </div>
                <p className="text-sm text-default">
                  Stok Sistem:{" "}
                  <span className="font-semibold text-heading">
                    {formatQuantity(item.stock)} {item.unit}
                  </span>
                </p>
              </div>

              <label className="mt-3 block">
                <span className="mb-2 block text-xs font-medium text-default">
                  Stok Fisik ({item.unit})
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={item.physicalStock}
                  onChange={(event) => onChange(item.id, event.target.value)}
                  placeholder="Masukkan jumlah stok fisik..."
                  className={inputClass}
                />
              </label>

              <label className="mt-3 block">
                <span className="mb-2 block text-xs font-medium text-default">
                  Keterangan (Opsional)
                </span>
                <input
                  type="text"
                  value={notes[item.id] ?? item.note ?? ""}
                  onChange={(event) =>
                    setNotes((current) => ({
                      ...current,
                      [item.id]: event.target.value,
                    }))
                  }
                  placeholder="Contoh: Bahan rusak atau selisih penghitungan..."
                  className={inputClass}
                />
              </label>

              {item.physicalStock !== "" &&
                item.physicalStock !== null &&
                item.physicalStock !== undefined &&
                Number.isFinite(Number(item.physicalStock)) && (
                  <div className="mt-3 rounded-lg bg-app-bg p-3">
                    <p className="text-xs text-default">Perkiraan selisih</p>
                    <p
                      className={`mt-1 text-sm font-bold ${Number(item.physicalStock) - item.stock < 0 ? "text-red-600" : Number(item.physicalStock) - item.stock > 0 ? "text-green-700" : "text-default"}`}
                    >
                      {Number(item.physicalStock) - item.stock > 0 ? "+" : ""}
                      {formatQuantity(
                        Number(item.physicalStock) - item.stock,
                      )}{" "}
                      {item.unit}
                    </p>
                  </div>
                )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col-reverse justify-between gap-3 sm:flex-row">
          <div className="flex flex-wrap gap-2">
            <OpnameButton
              variant="secondary"
              onClick={onBack}
              disabled={processing}
            >
              Kembali ke Riwayat
            </OpnameButton>
            <OpnameButton
              variant="secondary"
              onClick={() => setShowCancelConfirm(true)}
              disabled={processing}
            >
              <FiXCircle className="mr-2" /> Batalkan Opname
            </OpnameButton>
          </div>
          <OpnameButton
            variant="success"
            disabled={!complete || processing}
            onClick={() => setShowConfirm(true)}
          >
            Simpan Hasil Pemeriksaan
          </OpnameButton>
        </div>
      </section>
      <ModalConfirm
        open={showConfirm}
        title="Simpan Hasil Pemeriksaan?"
        message="Pastikan jumlah stok fisik dan keterangan yang dimasukkan sudah benar. Hasil pemeriksaan akan dikirim ke server."
        onCancel={() => setShowConfirm(false)}
        onConfirm={handleContinue}
      />
      <ModalConfirm
        open={showCancelConfirm}
        title="Batalkan Stok Opname?"
        message={`Opname ${draft.code} akan ditandai sebagai dibatalkan. Data stok tidak akan berubah. Tindakan ini tidak dapat dibatalkan.`}
        onCancel={() => setShowCancelConfirm(false)}
        onConfirm={onCancelDraft}
      />
    </OpnamePage>
  );
}

function ResultSummary({ label, value, icon, color }) {
  return (
    <div className="flex min-h-24 flex-col justify-between rounded-xl border border-app-border p-3">
      <div className={`flex items-center gap-2 ${color}`}>
        {icon}
        <p className="text-sm font-semibold">{label}</p>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function HasilOpname({
  draft,
  availableBatches,
  onBack,
  onSave,
  onCancelDraft,
  processing,
}) {
  const [confirmSave, setConfirmSave] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [allocations, setAllocations] = useState({});

  const total = draft.items.length;
  const matched = draft.items.filter(
    (item) => Number(item.difference) === 0,
  ).length;
  const shortage = draft.items.filter(
    (item) => Number(item.difference) < 0,
  ).length;
  const excess = draft.items.filter(
    (item) => Number(item.difference) > 0,
  ).length;

  const adjustmentItems = draft.items.filter(
    (item) => Number(item.difference) !== 0,
  );

  const getBatches = (materialId) =>
    availableBatches.filter(
      (batch) =>
        Number(batch.material_id) === Number(materialId) &&
        Number(batch.remaining_quantity) > 0,
    );

  const getAllocatedTotal = (materialId) =>
    (allocations[materialId] || []).reduce(
      (total, item) => total + Number(item.quantity || 0),
      0,
    );

  const updateAllocation = (materialId, batchId, value) => {
    setAllocations((current) => {
      const existing = current[materialId] || [];
      const next = existing.filter(
        (item) => Number(item.batchId) !== Number(batchId),
      );

      if (value !== "") {
        next.push({ batchId: Number(batchId), quantity: value });
      }

      return { ...current, [materialId]: next };
    });
  };

  const allocationErrors = adjustmentItems.filter((item) => {
    const allocated = getAllocatedTotal(item.id);
    const required = Math.abs(Number(item.difference));
    const isShortage = Number(item.difference) < 0;
    const selected = allocations[item.id] || [];

    const invalid = selected.some((allocation) => {
      const batch = getBatches(item.id).find(
        (entry) => Number(entry.batch_id) === Number(allocation.batchId),
      );
      const quantity = Number(allocation.quantity);

      return (
        !batch ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        (isShortage && quantity > Number(batch.remaining_quantity)) ||
        !/^\d+(\.\d{1,3})?$/.test(String(allocation.quantity))
      );
    });

    return invalid || Math.abs(allocated - required) > 0.0001;
  });

  const canConfirm = allocationErrors.length === 0 && !processing;

  const handleSave = async () => {
    if (!canConfirm) return;

    const batchAllocations = adjustmentItems.map((item) => ({
      materialId: item.id,
      batches: (allocations[item.id] || []).map((allocation) => ({
        batchId: Number(allocation.batchId),
        quantity: String(allocation.quantity),
      })),
    }));

    await onSave({
      employeeName: draft.employeeName,
      batchAllocations,
    });

    setConfirmSave(false);
  };

  return (
    <OpnamePage
      title="Hasil Pemeriksaan Stok Opname"
      onBack={onBack}
      maxWidth="max-w-none"
    >
      <section className="rounded-2xl border border-app-border p-5 shadow-sm md:p-6">
        <h2 className="text-base font-semibold text-primary">
          Ringkasan Pemeriksaan Stok Opname
        </h2>

        <p className="mt-1 text-sm text-default">
          {draft.code} · Tanggal {formatDate(draft.date)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ResultSummary
            label="Total Diperiksa"
            value={total}
            color="text-default"
          />
          <ResultSummary
            label="Bahan Sesuai"
            value={matched}
            color="text-green-700"
            icon={<FiCheckCircle />}
          />
          <ResultSummary
            label="Stok Kurang"
            value={shortage}
            color="text-red-600"
            icon={<FiMinusCircle />}
          />
          <ResultSummary
            label="Stok Lebih"
            value={excess}
            color="text-blue-700"
            icon={<FiPlusCircle />}
          />
        </div>

        <h3 className="mt-6 text-base font-semibold text-primary">
          Detail Hasil Pemeriksaan
        </h3>

        <div className="mt-3 overflow-x-auto rounded-xl border border-app-border">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="bg-primary text-white">
                {[
                  "No",
                  "Nama Bahan Baku",
                  "Stok Sistem",
                  "Stok Fisik",
                  "Selisih",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-3 py-3 text-center text-xs font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border">
              {draft.items.map((item, index) => (
                <tr key={item.id}>
                  <td className="px-3 py-3 text-center text-sm">{index + 1}</td>
                  <td className="px-3 py-3 text-sm font-medium text-heading">
                    {item.name}
                  </td>
                  <td className="px-3 py-3 text-center text-sm">
                    {formatQuantity(item.stock)} {item.unit}
                  </td>
                  <td className="px-3 py-3 text-center text-sm">
                    {formatQuantity(item.physicalStock)} {item.unit}
                  </td>
                  <td className="px-3 py-3 text-center text-sm font-semibold">
                    {item.difference > 0 ? "+" : ""}
                    {formatQuantity(item.difference)} {item.unit}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <ResultBadge difference={item.difference} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 space-y-5">
          <h3 className="text-base font-semibold text-primary">
            Penyesuaian Batch
          </h3>

          {adjustmentItems.length === 0 && (
            <p className="rounded-lg bg-app-bg p-4 text-sm text-default">
              Semua stok fisik sesuai dengan stok sistem. Tidak ada penyesuaian
              batch.
            </p>
          )}

          {adjustmentItems.map((item) => {
            const batches = getBatches(item.id);
            const isShortage = Number(item.difference) < 0;
            const required = Math.abs(Number(item.difference));
            const allocated = getAllocatedTotal(item.id);
            const validTotal = Math.abs(allocated - required) <= 0.0001;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-app-border p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-heading">{item.name}</h4>
                    <p
                      className={`text-sm ${isShortage ? "text-red-600" : "text-blue-700"}`}
                    >
                      {isShortage ? "Kekurangan" : "Kelebihan"}{" "}
                      {formatQuantity(required)} {item.unit}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-semibold ${validTotal ? "text-green-700" : "text-red-600"}`}
                  >
                    Dialokasikan: {formatQuantity(allocated)} /{" "}
                    {formatQuantity(required)} {item.unit}
                  </span>
                </div>

                {batches.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    Tidak ada batch yang tersedia untuk bahan ini.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {batches.map((batch) => {
                      const selected = (allocations[item.id] || []).find(
                        (entry) =>
                          Number(entry.batchId) === Number(batch.batch_id),
                      );

                      return (
                        <div
                          key={batch.batch_id}
                          className="grid grid-cols-1 gap-3 rounded-lg bg-app-bg p-3 sm:grid-cols-[1fr_160px] sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-semibold text-heading">
                              Batch {batch.batch_code || `#${batch.batch_id}`}
                            </p>
                            <p className="text-xs text-default">
                              Tanggal: {formatDate(batch.batch_date)}
                              {batch.expiry_date
                                ? ` · Kedaluwarsa: ${formatDate(batch.expiry_date)}`
                                : ""}
                            </p>
                            <p className="mt-1 text-xs font-medium text-default">
                              Sisa stok:{" "}
                              {formatQuantity(batch.remaining_quantity)}{" "}
                              {item.unit}
                            </p>
                          </div>

                          <Field
                            label={`${isShortage ? "Jumlah dikurangi" : "Jumlah ditambahkan"} (${item.unit})`}
                          >
                            <input
                              type="number"
                              min="0"
                              max={
                                isShortage
                                  ? Number(batch.remaining_quantity)
                                  : undefined
                              }
                              step="0.001"
                              value={selected?.quantity ?? ""}
                              onChange={(event) =>
                                updateAllocation(
                                  item.id,
                                  batch.batch_id,
                                  event.target.value,
                                )
                              }
                              placeholder="0"
                              className={inputClass}
                            />
                          </Field>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <p className="text-sm font-semibold text-yellow-800">
            Informasi Penyesuaian Stok
          </p>
          <p className="mt-1 text-xs leading-relaxed text-yellow-800">
            Penyesuaian stok dilakukan pada batch yang masih memiliki sisa stok.
            Batch dengan sisa stok 0 tetap tersimpan sebagai riwayat, tetapi
            tidak dapat dipilih kembali. Sistem tidak membuat batch baru saat
            penyesuaian stok opname.
          </p>
        </div>

        {allocationErrors.length > 0 && (
          <p className="mt-4 text-sm text-red-600">
            Periksa kembali jumlah alokasi batch. Total alokasi setiap bahan
            harus sama dengan nilai absolut selisih stok. Untuk kekurangan,
            jumlah pengurangan tidak boleh melebihi sisa stok batch.
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse justify-between gap-3 sm:flex-row">
          <div className="flex flex-wrap gap-2">
            <OpnameButton
              variant="secondary"
              onClick={onBack}
              disabled={processing}
            >
              Kembali
            </OpnameButton>
            <OpnameButton
              variant="secondary"
              onClick={() => setShowCancelConfirm(true)}
              disabled={processing}
            >
              <FiXCircle className="mr-2" /> Batalkan Opname
            </OpnameButton>
          </div>
          <OpnameButton
            variant="success"
            disabled={!canConfirm}
            onClick={() => setConfirmSave(true)}
          >
            Konfirmasi dan Sesuaikan Stok
          </OpnameButton>
        </div>
      </section>

      <ModalConfirm
        open={confirmSave}
        title="Konfirmasi Stok Opname?"
        message={`Nama pegawai: ${draft.employeeName || "-"}. Sistem akan menerapkan penyesuaian pada batch yang dipilih. Pastikan semua data sudah benar.`}
        onCancel={() => !processing && setConfirmSave(false)}
        onConfirm={handleSave}
      />
      <ModalConfirm
        open={showCancelConfirm}
        title="Batalkan Stok Opname?"
        message={`Opname ${draft.code} akan ditandai sebagai dibatalkan. Penyesuaian stok belum diterapkan dan stok tidak akan berubah.`}
        onCancel={() => setShowCancelConfirm(false)}
        onConfirm={onCancelDraft}
      />
    </OpnamePage>
  );
}

export default function StokOpname() {
  const [records, setRecords] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [screen, setScreen] = useState("list");
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [modal, setModal] = useState(null);
  const [availableBatches, setAvailableBatches] = useState([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadRecords = useCallback(async () => {
    const params = {};

    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    if (dateFilter === "7days") {
      const today = getLocalDate();
      const start = new Date(`${today}T00:00:00`);
      start.setDate(start.getDate() - 6);
      params.dateFrom = normalizeDate(start);
      params.dateTo = today;
    }

    if (dateFilter === "custom") {
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
    }

    const response = await api.get("/stock-opname", { params });
    setRecords(response.data.data || []);
  }, [appliedSearch, dateFilter, dateFrom, dateTo]);

  const loadMaterials = useCallback(async () => {
    const [materialsResponse, inventoryResponse] = await Promise.all([
      api.get("/materials?status=active"),
      api.get("/inventory"),
    ]);
    const materialData = materialsResponse.data.data || [];
    const inventoryData = inventoryResponse.data.data || [];
    const inventoryMap = new Map(
      inventoryData.map((item) => [
        Number(item.id),
        { stock: Number(item.quantity || 0), unit: item.unit },
      ]),
    );
    setMaterials(
      materialData.map((material) => {
        const inventory = inventoryMap.get(Number(material.id));
        return {
          id: Number(material.id),
          code: material.material_code,
          name: material.name,
          stock: inventory?.stock ?? 0,
          unit: material.unit,
        };
      }),
    );
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        await loadRecords();
      } catch (error) {
        if (active) {
          setModal({
            type: "error",
            message:
              error.response?.data?.message ||
              "Gagal mengambil riwayat stok opname.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [loadRecords]);

  useEffect(() => {
    let active = true;
    loadMaterials().catch((error) => {
      if (active) {
        setModal({
          type: "error",
          message:
            error.response?.data?.message || "Gagal mengambil data bahan baku.",
        });
      }
    });
    return () => {
      active = false;
    };
  }, [loadMaterials]);

  // Opname yang dibatalkan tetap tersimpan di database, tetapi tidak ditampilkan
  // pada daftar riwayat utama maupun ringkasan.
  const displayedRecords = useMemo(
    () => records.filter((item) => item.status !== "CANCELLED"),
    [records],
  );

  const totalPages =
    pageSize === "all"
      ? 1
      : Math.max(1, Math.ceil(displayedRecords.length / Number(pageSize)));

  const safePage = Math.min(page, totalPages);

  const visibleRecords = useMemo(() => {
    if (pageSize === "all") return displayedRecords;
    const start = (safePage - 1) * Number(pageSize);
    return displayedRecords.slice(start, start + Number(pageSize));
  }, [displayedRecords, safePage, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [appliedSearch, dateFilter, dateFrom, dateTo, pageSize]);

  const summary = useMemo(() => {
    const completed = displayedRecords.filter(
      (item) => item.status === "CONFIRMED",
    );
    const ongoing = displayedRecords.filter((item) => item.status === "DRAFT");
    const difference = completed.filter(
      (item) => Number(item.different_items || 0) > 0,
    );
    return {
      total: displayedRecords.length,
      completed: completed.length,
      ongoing: ongoing.length,
      difference: difference.length,
    };
  }, [displayedRecords]);

  const startOpname = async (form) => {
    setProcessing(true);
    try {
      const response = await api.post("/stock-opname", {
        date: form.date,
        materialIds: form.materialIds.map(Number),
      });
      const data = response.data.data;

      setSearch("");
      setAppliedSearch("");
      setDateFilter("all");
      setDateFrom("");
      setDateTo("");
      setPage(1);

      try {
        const recordsResponse = await api.get("/stock-opname");
        setRecords(recordsResponse.data.data || []);
      } catch {
        // Riwayat akan dimuat ulang saat pengguna kembali ke halaman daftar.
      }

      setDraft({
        id: data.id,
        code: data.opname_code,
        date: normalizeDate(data.opname_date),
        employeeName: form.officer.trim(),
        items: data.items.map((item) => ({
          id: Number(item.id),
          code: item.material_code,
          name: item.name,
          stock: Number(item.system_quantity || 0),
          unit: item.unit,
          physicalStock: "",
          difference: null,
          adjustment: null,
        })),
      });
      setScreen("input");
    } catch (error) {
      setModal({
        type: "error",
        message: error.response?.data?.message || "Gagal membuat stok opname.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const updatePhysicalStock = (materialId, value) => {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => {
        if (item.id !== Number(materialId)) return item;
        const physicalStock = value === "" ? "" : Number(value);
        return {
          ...item,
          physicalStock,
          difference: value === "" ? null : physicalStock - item.stock,
        };
      }),
    }));
  };

  const showResults = async (updatedItems) => {
    setProcessing(true);

    try {
      await api.put(`/stock-opname/${draft.id}/details`, {
        items: updatedItems.map((item) => ({
          materialId: item.id,
          physicalQuantity: String(item.physicalStock),
          notes: item.note || "",
        })),
      });

      const [detailResponse, batchResponse] = await Promise.all([
        api.get(`/stock-opname/${draft.id}`),
        api.get(`/stock-opname/${draft.id}/available-batches`),
      ]);

      const data = detailResponse.data.data;

      setDraft((current) => ({
        ...current,
        items: data.items.map((item) => ({
          id: Number(item.material_id),
          code: item.material_code,
          name: item.material_name,
          stock: Number(item.system_quantity),
          physicalStock: Number(item.physical_quantity),
          difference: Number(item.difference_quantity),
          unit: item.unit,
          note: item.notes || "",
        })),
      }));

      setAvailableBatches(batchResponse.data.data || []);
      setScreen("result");
    } catch (error) {
      setModal({
        type: "error",
        message:
          error.response?.data?.message || "Gagal menyimpan hasil pemeriksaan.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const finishOpname = async ({ employeeName, batchAllocations }) => {
    setProcessing(true);

    try {
      await api.post(`/stock-opname/${draft.id}/confirm`, {
        employeeName,
        batchAllocations,
      });

      await Promise.all([loadRecords(), loadMaterials()]);

      setDraft(null);
      setAvailableBatches([]);
      setScreen("list");

      setModal({
        type: "success",
        message:
          "Stok opname berhasil dikonfirmasi dan persediaan telah disesuaikan.",
      });
    } catch (error) {
      setModal({
        type: "error",
        message:
          error.response?.data?.message || "Gagal mengonfirmasi stok opname.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const cancelOpname = async () => {
    if (!draft?.id) return;

    setProcessing(true);
    try {
      await api.delete(`/stock-opname/${draft.id}`);
      await loadRecords();
      setDraft(null);
      setAvailableBatches([]);
      setScreen("list");
      setModal({
        type: "success",
        message:
          "Stok opname berhasil dibatalkan. Stok persediaan tidak berubah.",
      });
    } catch (error) {
      setModal({
        type: "error",
        message:
          error.response?.data?.message || "Gagal membatalkan stok opname.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const openRecord = async (record) => {
    setProcessing(true);

    try {
      const response = await api.get(`/stock-opname/${record.id}`);
      const data = response.data.data;

      setDraft({
        id: data.id,
        code: data.opname_code,
        opname_code: data.opname_code,
        date: normalizeDate(data.opname_date),
        opname_date: normalizeDate(data.opname_date),
        employeeName: data.officer_name || "-",
        officer_name: data.officer_name || "-",
        status: data.status,
        adjustment_transaction_id: data.adjustment_transaction_id,
        confirmed_at: data.confirmed_at,
        items: data.items.map((item) => ({
          id: Number(item.id),
          material_id: Number(item.material_id),
          material_code: item.material_code,
          code: item.material_code,
          material_name: item.material_name,
          name: item.material_name,
          stock: Number(item.system_quantity),
          system_quantity: Number(item.system_quantity),
          physicalStock:
            item.physical_quantity === null
              ? ""
              : Number(item.physical_quantity),
          physical_quantity:
            item.physical_quantity === null
              ? null
              : Number(item.physical_quantity),
          difference:
            item.difference_quantity === null
              ? null
              : Number(item.difference_quantity),
          difference_quantity:
            item.difference_quantity === null
              ? null
              : Number(item.difference_quantity),
          unit: item.unit,
          note: item.notes || "",
          notes: item.notes || "",
          batches: item.batches || [],
        })),
      });

      setScreen(data.status === "DRAFT" ? "input" : "detail");
    } catch (error) {
      setModal({
        type: "error",
        message:
          error.response?.data?.message ||
          "Gagal mengambil detail stok opname.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const getRecordStatus = (record) => {
    if (record.status === "DRAFT") return "Berlangsung";
    if (record.status === "CANCELLED") return "Dibatalkan";
    return Number(record.different_items || 0) > 0 ? "Selisih" : "Selesai";
  };

  if (screen === "setup") {
    return (
      <>
        <SetupOpname
          materials={materials}
          onBack={() => setScreen("list")}
          onStart={startOpname}
          processing={processing}
        />
        {modal && (
          <ActionModal
            isOpen
            type={modal.type}
            message={modal.message}
            onConfirm={() => setModal(null)}
            onCancel={() => setModal(null)}
          />
        )}
      </>
    );
  }

  if (screen === "input") {
    return (
      <>
        <InputHasilOpname
          draft={draft}
          onBack={async () => {
            try {
              await loadRecords();
              setDraft(null);
              setScreen("list");
            } catch (error) {
              setModal({
                type: "error",
                message:
                  error.response?.data?.message ||
                  "Gagal memperbarui riwayat stok opname.",
              });
              setScreen("list");
            }
          }}
          onChange={updatePhysicalStock}
          onContinue={showResults}
          onCancelDraft={cancelOpname}
          processing={processing}
        />
        {processing && (
          <p className="mt-3 text-center text-sm text-default">
            Menyimpan hasil pemeriksaan...
          </p>
        )}
        {modal && (
          <ActionModal
            isOpen
            type={modal.type}
            message={modal.message}
            onConfirm={() => setModal(null)}
            onCancel={() => setModal(null)}
          />
        )}
      </>
    );
  }

  if (screen === "result") {
    return (
      <>
        <HasilOpname
          draft={draft}
          availableBatches={availableBatches}
          onBack={() => setScreen("input")}
          onSave={finishOpname}
          onCancelDraft={cancelOpname}
          processing={processing}
        />
        {processing && (
          <p className="mt-3 text-center text-sm text-default">
            Memproses stok opname...
          </p>
        )}
        {modal && (
          <ActionModal
            isOpen
            type={modal.type}
            message={modal.message}
            onConfirm={() => setModal(null)}
            onCancel={() => setModal(null)}
          />
        )}
      </>
    );
  }

  if (screen === "detail") {
    return (
      <DetailOpname
        data={draft}
        onBack={() => {
          setDraft(null);
          setScreen("list");
        }}
      />
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 font-sans">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Opname"
          value={summary.total}
          color="bg-primary-light text-primary"
          icon={FiClipboard}
        />
        <SummaryCard
          label="Terselesaikan"
          value={summary.completed}
          color="bg-green-50 text-green-700"
          icon={FiCheckCircle}
        />
        <SummaryCard
          label="Sedang Berlangsung"
          value={summary.ongoing}
          color="bg-yellow-50 text-yellow-700"
          icon={FiClock}
        />
        <SummaryCard
          label="Terdapat Selisih"
          value={summary.difference}
          color="bg-red-50 text-red-600"
          icon={FiAlertCircle}
        />
      </div>

      <section className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-app-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mt-1 text-sm text-default">
              Terakhir dilakukan:{" "}
              {records[0] ? formatDate(records[0].opname_date) : "-"}
            </p>
          </div>
          <button
            type="button"
            disabled={loading || processing || materials.length === 0}
            onClick={() => setScreen("setup")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mulai Stok Opname
          </button>
        </div>

        <div className="p-3 md:p-5">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start">
            <div className="min-w-0 flex-1">
              <TableSearch
                value={search}
                onChange={setSearch}
                onSearch={() => setAppliedSearch(search.trim())}
                onReset={() => {
                  setSearch("");
                  setAppliedSearch("");
                }}
                placeholder="Cari kode opname..."
                loading={loading}
                canReset={Boolean(search || appliedSearch)}
              />
            </div>

            <div className="relative w-full md:max-w-xs">
              <FiCalendar
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-default"
                size={17}
              />
              <select
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                className={`${inputClass} pl-10`}
              >
                <option value="all">Semua tanggal</option>
                <option value="7days">7 hari terakhir</option>
                <option value="custom">Rentang tanggal</option>
              </select>
            </div>
          </div>

          {dateFilter === "custom" && (
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Dari tanggal">
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) => setDateFrom(event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Sampai tanggal">
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => setDateTo(event.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-app-border">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-primary text-white">
                  {[
                    "No",
                    "ID Opname",
                    "Tanggal",
                    "Nama Pegawai",
                    "Status",
                    "Aksi",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-center text-xs font-semibold"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-default"
                    >
                      Memuat riwayat stok opname...
                    </td>
                  </tr>
                ) : visibleRecords.length ? (
                  visibleRecords.map((record, index) => (
                    <tr
                      key={record.id}
                      className="bg-app-card transition hover:bg-primary-light/40"
                    >
                      <td className="px-4 py-3 text-center text-sm text-default">
                        {pageSize === "all"
                          ? index + 1
                          : (safePage - 1) * Number(pageSize) + index + 1}
                      </td>
                      <td className="px-4 py-3 text-center text-sm font-semibold text-heading">
                        {record.opname_code}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-default">
                        {formatDate(record.opname_date)}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-default">
                        {record.officer_name || "-"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={getRecordStatus(record)} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => openRecord(record)}
                          aria-label={`Lihat ${record.opname_code}`}
                          className="inline-flex items-center justify-center rounded-md bg-primary p-2 text-white transition hover:bg-primary-hover disabled:opacity-50"
                        >
                          <FiEye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-default"
                    >
                      Belum ada riwayat stok opname.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border-t border-app-border px-5 py-4">
          <TablePagination
            currentPage={safePage}
            totalPages={totalPages}
            rowsPerPage={pageSize}
            totalItems={displayedRecords.length}
            onPageChange={setPage}
            onRowsPerPageChange={(value) => {
              setPageSize(value === "all" ? "all" : Number(value));
              setPage(1);
            }}
            itemLabel="data"
            rowsOptions={[10, 20, 30, 40, 50, "all"]}
          />
        </div>
      </section>

      {modal && (
        <ActionModal
          isOpen
          type={modal.type}
          message={modal.message}
          onConfirm={() => setModal(null)}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  );
}
