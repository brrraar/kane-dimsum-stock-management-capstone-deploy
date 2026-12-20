import stockOutModel from "../models/stockOutModel.js";

const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const stockOutController = {
  async getAll(req, res, next) {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search : "";

      const data = await stockOutModel.findAll(search);

      return res.status(200).json({
        success: true,
        message: "Riwayat stok keluar berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAvailableBatches(req, res, next) {
    try {
      const materialId = Number(req.query.materialId);
      const { date } = req.query;

      if (!Number.isSafeInteger(materialId) || materialId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Bahan baku tidak valid.",
        });
      }

      if (!isValidDate(date)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal transaksi tidak valid.",
        });
      }

      const data = await stockOutModel.findAvailableBatches(materialId, date);

      return res.status(200).json({
        success: true,
        message: "Daftar batch tersedia berhasil diambil.",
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
          message: "ID transaksi tidak valid.",
        });
      }

      const data = await stockOutModel.findById(id);

      if (!data.length) {
        return res.status(404).json({
          success: false,
          message: "Transaksi stok keluar tidak ditemukan.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Detail transaksi berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const {
        materialId,
        date,
        quantity,
        notes,
        allocationMode = "FIFO",
        batches = [],
      } = req.body;

      const parsedMaterialId = Number(materialId);
      const parsedQuantity = Number(quantity);

      if (!Number.isSafeInteger(parsedMaterialId) || parsedMaterialId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Bahan baku wajib dipilih.",
        });
      }

      if (!isValidDate(date)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal transaksi tidak valid.",
        });
      }

      if (
        !Number.isFinite(parsedQuantity) ||
        parsedQuantity <= 0 ||
        Number(parsedQuantity.toFixed(3)) !== parsedQuantity
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Jumlah keluar harus lebih dari nol dan maksimal tiga angka desimal.",
        });
      }

      if (notes !== undefined && notes !== null && typeof notes !== "string") {
        return res.status(400).json({
          success: false,
          message: "Keterangan transaksi tidak valid.",
        });
      }

      if (!["FIFO", "MANUAL"].includes(allocationMode)) {
        return res.status(400).json({
          success: false,
          message: "Mode alokasi stok tidak valid.",
        });
      }

      if (!Array.isArray(batches)) {
        return res.status(400).json({
          success: false,
          message: "Data alokasi batch tidak valid.",
        });
      }

      if (allocationMode === "MANUAL" && batches.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Pilih minimal satu batch untuk pengeluaran manual.",
        });
      }

      for (const batch of batches) {
        const batchId = Number(batch?.batchId);
        const batchQuantity = Number(batch?.quantity);

        if (
          !Number.isSafeInteger(batchId) ||
          batchId <= 0 ||
          !Number.isFinite(batchQuantity) ||
          batchQuantity <= 0 ||
          Number(batchQuantity.toFixed(3)) !== batchQuantity
        ) {
          return res.status(400).json({
            success: false,
            message: "Data alokasi batch tidak valid.",
          });
        }
      }

      const result = await stockOutModel.create({
        materialId: parsedMaterialId,
        date,
        quantity: parsedQuantity,
        notes: notes?.trim() || null,
        userId: req.user.id,
        allocationMode,
        batches,
      });

      return res.status(201).json({
        success: true,
        message: "Stok keluar berhasil disimpan.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default stockOutController;
