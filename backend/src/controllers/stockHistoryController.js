import stockHistoryModel from "../models/stockHistoryModel.js";

const validTypes = ["STOCK_IN", "STOCK_OUT", "ADJUSTMENT"];

const isValidDate = (value) => {
  if (!value) return true;

  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const stockHistoryController = {
  async getAll(req, res, next) {
    try {
      const {
        search = "",
        type = "",
        startDate = "",
        endDate = "",
      } = req.query;

      if (typeof search !== "string" || typeof type !== "string") {
        return res.status(400).json({
          success: false,
          message: "Parameter pencarian tidak valid.",
        });
      }

      if (type && !validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Jenis transaksi tidak valid.",
        });
      }

      if (!isValidDate(startDate) || !isValidDate(endDate)) {
        return res.status(400).json({
          success: false,
          message: "Format tanggal harus YYYY-MM-DD.",
        });
      }

      if (startDate && endDate && startDate > endDate) {
        return res.status(400).json({
          success: false,
          message: "Tanggal awal tidak boleh melebihi tanggal akhir.",
        });
      }

      const rows = await stockHistoryModel.findAll({
        search: search.trim(),
        type,
        startDate,
        endDate,
      });

      const data = rows.map((item) => ({
        id: item.transaction_code,
        transactionId: Number(item.transaction_id),
        date: item.transaction_date,
        time: item.transaction_time || "-",
        materialId: Number(item.material_id),
        materialCode: item.material_code,
        materialName: item.material_name,
        quantity: Number(item.quantity),
        unit: item.unit,
        type:
          item.transaction_type === "STOCK_IN"
            ? "Masuk"
            : item.transaction_type === "STOCK_OUT"
              ? "Keluar"
              : "Penyesuaian",
        transactionType: item.transaction_type,
        batch: item.batches || "-",
        supplier: item.supplier || "-",
        userName: item.user_name || "-",
        notes: item.notes || "",
      }));

      return res.status(200).json({
        success: true,
        message: "Riwayat stok berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default stockHistoryController;
