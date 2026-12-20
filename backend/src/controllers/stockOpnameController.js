import StockOpname from "../models/stockOpnameModel.js";

const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const getErrorStatus = (message) => {
  if (message.includes("tidak ditemukan") || message.includes("tidak aktif")) {
    return 404;
  }

  if (
    message.includes("sudah") ||
    message.includes("wajib") ||
    message.includes("tidak valid") ||
    message.includes("tidak sesuai") ||
    message.includes("tidak mencukupi") ||
    message.includes("harus") ||
    message.includes("Gagal") ||
    message.includes("hanya")
  ) {
    return 400;
  }

  return 500;
};

const stockOpnameController = {
  async getAll(req, res, next) {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search.trim() : "";

      const dateFrom = req.query.dateFrom || "";
      const dateTo = req.query.dateTo || "";

      if (
        (dateFrom && !isValidDate(dateFrom)) ||
        (dateTo && !isValidDate(dateTo)) ||
        (dateFrom && dateTo && dateFrom > dateTo)
      ) {
        return res.status(400).json({
          success: false,
          message: "Filter tanggal tidak valid.",
        });
      }

      const data = await StockOpname.findAll({
        search,
        dateFrom,
        dateTo,
      });

      return res.status(200).json({
        success: true,
        message: "Riwayat stok opname berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID stok opname tidak valid.",
        });
      }

      const data = await StockOpname.findById(id);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Data stok opname tidak ditemukan.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Detail stok opname berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { date, notes, materialIds } = req.body;

      if (!isValidDate(date)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal opname tidak valid.",
        });
      }

      if (date > new Date().toISOString().slice(0, 10)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal opname tidak boleh melebihi hari ini.",
        });
      }

      if (notes !== undefined && notes !== null && typeof notes !== "string") {
        return res.status(400).json({
          success: false,
          message: "Catatan opname harus berupa teks.",
        });
      }

      if (
        !Array.isArray(materialIds) ||
        materialIds.length === 0 ||
        materialIds.some(
          (id) => !Number.isSafeInteger(Number(id)) || Number(id) <= 0,
        ) ||
        new Set(materialIds.map(Number)).size !== materialIds.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Pilih minimal satu bahan baku dengan ID yang valid.",
        });
      }

      const data = await StockOpname.create({
        date,
        notes: notes?.trim() || null,
        userId: req.user.id,
        materialIds: materialIds.map(Number),
      });

      return res.status(201).json({
        success: true,
        message: "Stok opname berhasil dibuat.",
        data,
      });
    } catch (error) {
      const status = getErrorStatus(error.message);

      return res.status(status).json({
        success: false,
        message: status === 500 ? "Gagal membuat stok opname." : error.message,
      });
    }
  },

  async getAvailableBatches(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID stok opname tidak valid.",
        });
      }

      const data = await StockOpname.findAvailableBatches(id);

      return res.status(200).json({
        success: true,
        message: "Daftar batch berhasil diambil.",
        data,
      });
    } catch (error) {
      return res
        .status(error.message.includes("tidak ditemukan") ? 404 : 500)
        .json({
          success: false,
          message: error.message,
        });
    }
  },

  async updateDetails(req, res) {
    try {
      const id = Number(req.params.id);
      const { items } = req.body;

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID stok opname tidak valid.",
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Data hasil pemeriksaan wajib diisi.",
        });
      }

      const invalidItem = items.some(
        (item) =>
          !item ||
          !Number.isSafeInteger(Number(item.materialId)) ||
          Number(item.materialId) <= 0 ||
          item.physicalQuantity === undefined ||
          item.physicalQuantity === null ||
          !/^\d+(\.\d{1,3})?$/.test(String(item.physicalQuantity)) ||
          !Number.isFinite(Number(item.physicalQuantity)) ||
          Number(item.physicalQuantity) < 0 ||
          (item.notes !== undefined &&
            item.notes !== null &&
            typeof item.notes !== "string"),
      );

      if (
        invalidItem ||
        new Set(items.map((item) => Number(item.materialId))).size !==
          items.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Data stok fisik tidak valid.",
        });
      }

      await StockOpname.updateDetails(
        id,
        items.map((item) => ({
          materialId: Number(item.materialId),
          physicalQuantity: String(item.physicalQuantity),
          notes: item.notes?.trim() || null,
        })),
      );

      const data = await StockOpname.findById(id);

      return res.status(200).json({
        success: true,
        message: "Hasil pemeriksaan stok opname berhasil disimpan.",
        data,
      });
    } catch (error) {
      const status = getErrorStatus(error.message);

      return res.status(status).json({
        success: false,
        message:
          status === 500 ? "Gagal menyimpan hasil stok opname." : error.message,
      });
    }
  },

  async cancel(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID stok opname tidak valid.",
        });
      }

      await StockOpname.cancel(id);

      return res.status(200).json({
        success: true,
        message: "Stok opname berhasil dibatalkan.",
      });
    } catch (error) {
      const status = getErrorStatus(error.message);

      return res.status(status).json({
        success: false,
        message:
          status === 500 ? "Gagal membatalkan stok opname." : error.message,
      });
    }
  },

  async confirm(req, res) {
    try {
      const id = Number(req.params.id);
      const { employeeName, batchAllocations = [] } = req.body;

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID stok opname tidak valid.",
        });
      }

      if (
        typeof employeeName !== "string" ||
        !employeeName.trim() ||
        employeeName.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Nama pegawai wajib diisi maksimal 100 karakter.",
        });
      }

      if (
        !Array.isArray(batchAllocations) ||
        batchAllocations.some(
          (entry) =>
            !entry ||
            !Number.isSafeInteger(Number(entry.materialId)) ||
            Number(entry.materialId) <= 0 ||
            !Array.isArray(entry.batches) ||
            entry.batches.length === 0 ||
            entry.batches.some(
              (batch) =>
                !batch ||
                !Number.isSafeInteger(Number(batch.batchId)) ||
                Number(batch.batchId) <= 0 ||
                !/^\d+(\.\d{1,3})?$/.test(String(batch.quantity)) ||
                !Number.isFinite(Number(batch.quantity)) ||
                Number(batch.quantity) <= 0,
            ),
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Data pilihan batch tidak valid.",
        });
      }

      const data = await StockOpname.confirm(id, req.user.id, {
        employeeName: employeeName.trim(),
        batchAllocations,
      });

      return res.status(200).json({
        success: true,
        message:
          "Stok opname berhasil dikonfirmasi dan persediaan disesuaikan.",
        data,
      });
    } catch (error) {
      console.error("[StockOpname Confirm Error]", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Gagal mengonfirmasi stok opname.",
      });
    }

  },
};

export default stockOpnameController;
