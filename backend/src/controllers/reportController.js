import reportModel from "../models/reportModel.js";

const reportController = {
  async getMonthlyReport(req, res, next) {
    try {
      const month = Number(req.query.month);
      const year = Number(req.query.year);

      if (
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12 ||
        !Number.isInteger(year) ||
        year < 2000 ||
        year > 2100
      ) {
        return res.status(400).json({
          success: false,
          message: "Bulan atau tahun laporan tidak valid.",
        });
      }

      const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
      const nextMonthDate = new Date(Date.UTC(year, month, 1));
      const endDate = nextMonthDate.toISOString().slice(0, 10);

      const [transactionRows, materialRows] = await Promise.all([
        reportModel.findTransactions(startDate, endDate),
        reportModel.findMaterials(),
      ]);

      const transactions = transactionRows.map((item) => ({
        id: item.transaction_code,
        transactionId: Number(item.transaction_id),
        date: item.transaction_date,
        time: item.transaction_time || "-",
        materialId: Number(item.material_id),
        materialCode: item.material_code,
        material: item.material_name,
        materialName: item.material_name,
        type:
          item.transaction_type === "STOCK_IN"
            ? "Masuk"
            : item.transaction_type === "STOCK_OUT"
              ? "Keluar"
              : "Penyesuaian",
        transactionType: item.transaction_type,
        quantity: Number(item.quantity),
        unit: item.unit,
        batch: item.batches || "-",
        userName: item.user_name || "-",
        notes: [item.transaction_notes, item.detail_notes]
          .filter(Boolean)
          .join(" | "),
      }));

      const incoming = transactions
        .filter((item) => item.transactionType === "STOCK_IN")
        .reduce((total, item) => total + item.quantity, 0);

      const outgoing = transactions
        .filter((item) => item.transactionType === "STOCK_OUT")
        .reduce((total, item) => total + item.quantity, 0);

      const adjustment = transactions
        .filter((item) => item.transactionType === "ADJUSTMENT")
        .reduce((total, item) => total + item.quantity, 0);

      const materials = materialRows.map((item) => {
        const stock = Number(item.current_stock || 0);
        const minimum = Number(item.minimum_stock || 0);

        return {
          id: Number(item.id),
          code: item.material_code,
          name: item.name,
          stock,
          minimum,
          unit: item.unit,
          status:
            stock <= 0 ? "Habis" : stock <= minimum ? "Menipis" : "Tersedia",
        };
      });

      const lowStock = materials.filter(
        (item) => item.stock <= item.minimum,
      ).length;

      const weeks = [
        { label: "Minggu 1", start: 1, end: 7 },
        { label: "Minggu 2", start: 8, end: 14 },
        { label: "Minggu 3", start: 15, end: 21 },
        {
          label: "Minggu 4",
          start: 22,
          end: new Date(Date.UTC(year, month, 0)).getUTCDate(),
        },
      ];

      const chartData = weeks.map((week) => {
        const weeklyTransactions = transactions.filter((item) => {
          const day = Number(item.date.slice(8, 10));
          return day >= week.start && day <= week.end;
        });

        return {
          label: week.label,
          incoming: weeklyTransactions
            .filter((item) => item.transactionType === "STOCK_IN")
            .reduce((total, item) => total + item.quantity, 0),
          outgoing: weeklyTransactions
            .filter((item) => item.transactionType === "STOCK_OUT")
            .reduce((total, item) => total + item.quantity, 0),
        };
      });

      return res.status(200).json({
        success: true,
        message: "Laporan stok berhasil diambil.",
        data: {
          period: { month, year, startDate, endDate },
          summary: {
            incoming,
            outgoing,
            adjustment,
            totalMaterials: materials.length,
            lowStock,
          },
          chartData,
          transactions,
          materials,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default reportController;
