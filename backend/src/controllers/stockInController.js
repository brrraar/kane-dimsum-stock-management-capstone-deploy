import stockInModel from "../models/stockInModel.js";

const stockInController = {
  async getAll(req, res, next) {
    try {
      const { search = "" } = req.query;
      const data = await stockInModel.findAll(search);

      return res.status(200).json({
        success: true,
        message: "Riwayat stok masuk berhasil diambil",
        data: data.map((item) => ({
          id: item.transaction_code,
          transactionId: item.id,
          date:
            item.transaction_date instanceof Date
              ? item.transaction_date.toISOString().slice(0, 10)
              : String(item.transaction_date).slice(0, 10),
          time: item.transaction_time || "-",
          materialName: item.material_name,
          materialCode: item.material_code,
          quantity: Number(item.quantity),
          unit: item.unit,
          supplier: item.supplier || "-",
        })),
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
        unit,
        supplier,
        expiryDate,
        notes = "",
      } = req.body;

      if (
        !materialId ||
        !Number.isInteger(Number(materialId)) ||
        Number(materialId) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Pilih bahan baku yang valid.",
        });
      }

      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal masuk tidak valid.",
        });
      }

      if (
        quantity === undefined ||
        quantity === null ||
        quantity === "" ||
        !Number.isFinite(Number(quantity)) ||
        Number(quantity) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Jumlah masuk harus lebih besar dari nol.",
        });
      }

      if (!unit || !supplier?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Satuan dan nama pemasok wajib diisi.",
        });
      }

      if (!expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
        return res.status(400).json({
          success: false,
          message: "Tanggal kedaluwarsa tidak valid.",
        });
      }

      if (expiryDate < date) {
        return res.status(400).json({
          success: false,
          message: "Tanggal kedaluwarsa tidak boleh sebelum tanggal masuk.",
        });
      }

      const result = await stockInModel.create({
        materialId: Number(materialId),
        date,
        quantity: Number(quantity),
        unit,
        supplier: supplier.trim(),
        expiryDate,
        notes: notes.trim(),
        userId: req.user.id,
      });

      return res.status(201).json({
        success: true,
        message: "Stok masuk berhasil ditambahkan.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default stockInController;
