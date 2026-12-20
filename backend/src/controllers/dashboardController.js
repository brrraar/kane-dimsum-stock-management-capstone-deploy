import dashboardModel from "../models/dashboardModel.js";

const MAX_RANGE_DAYS = 366;
const MAX_DAILY_DAYS = 31;
const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (value) => String(value).padStart(2, "0");

const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseKey = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));

  if (!match) return null;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );

  return toKey(date) === value ? date : null;
};

const addDays = (date, amount) => {
  const result = new Date(date);

  result.setDate(result.getDate() + amount);

  return result;
};

const mondayOf = (date) => addDays(date, -((date.getDay() + 6) % 7));

const diffDays = (start, end) => Math.round((end - start) / DAY_MS) + 1;

// Menentukan rentang tanggal dari pilihan periode
const resolvePeriod = (query) => {
  const period = String(query.period || "7d");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (period === "7d") {
    return { period, start: addDays(today, -6), end: today };
  }

  if (period === "30d") {
    return { period, start: addDays(today, -29), end: today };
  }

  if (period === "this_month") {
    return {
      period,
      start: new Date(today.getFullYear(), today.getMonth(), 1),
      end: today,
    };
  }

  if (period === "last_month") {
    return {
      period,
      start: new Date(today.getFullYear(), today.getMonth() - 1, 1),
      end: new Date(today.getFullYear(), today.getMonth(), 0),
    };
  }

  if (period === "custom") {
    const start = parseKey(query.startDate);
    const end = parseKey(query.endDate);

    if (!start || !end) {
      return { error: "Tanggal awal dan akhir harus diisi (YYYY-MM-DD)." };
    }

    return { period, start, end };
  }

  return { error: "Periode tidak valid." };
};

// Membuat daftar bucket (hari/minggu) agar tanggal tanpa transaksi tetap tampil 0
const buildBuckets = (start, end, granularity) => {
  const keys = [];

  if (granularity === "week") {
    for (let d = mondayOf(start); d <= end; d = addDays(d, 7)) {
      keys.push(toKey(d));
    }
  } else {
    for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
      keys.push(toKey(d));
    }
  }

  return keys;
};

const dashboardController = {
  async getFilters(req, res) {
    try {
      const options = await dashboardModel.getFilterOptions();

      return res.status(200).json({
        success: true,
        message: "Opsi filter dashboard berhasil diambil.",
        data: options,
      });
    } catch (error) {
      console.error("Dashboard Filter Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal mengambil opsi filter dashboard.",
      });
    }
  },

  async getDashboard(req, res) {
    try {
      const resolved = resolvePeriod(req.query);

      if (resolved.error) {
        return res
          .status(400)
          .json({ success: false, message: resolved.error });
      }

      const { period, start, end } = resolved;

      if (end < start) {
        return res.status(400).json({
          success: false,
          message: "Tanggal akhir tidak boleh sebelum tanggal awal.",
        });
      }

      const totalDays = diffDays(start, end);

      if (totalDays > MAX_RANGE_DAYS) {
        return res.status(400).json({
          success: false,
          message: `Rentang tanggal maksimal ${MAX_RANGE_DAYS} hari.`,
        });
      }

      // Rentang panjang otomatis memakai tampilan mingguan
      const granularity =
        req.query.granularity === "week" || totalDays > MAX_DAILY_DAYS
          ? "week"
          : "day";

      const category = String(req.query.category || "")
        .trim()
        .slice(0, 100);

      const materialId = Number.parseInt(req.query.materialId, 10);
      const safeMaterialId =
        Number.isInteger(materialId) && materialId > 0 ? materialId : null;

      const startDate = toKey(start);
      const endDate = toKey(end);
      const endExclusive = toKey(addDays(end, 1));

      const [inventory, totalTransactions, movementRows, unit] =
        await Promise.all([
          dashboardModel.getInventory({ category }),
          dashboardModel.getTotalTransactions({
            startDate,
            endExclusive,
            category,
            materialId: safeMaterialId,
          }),
          dashboardModel.getMovement({
            startDate,
            endExclusive,
            category,
            materialId: safeMaterialId,
            granularity,
          }),
          safeMaterialId
            ? dashboardModel.getMaterialUnit(safeMaterialId)
            : Promise.resolve(null),
        ]);

      const movementMap = new Map(movementRows.map((row) => [row.date, row]));

      const movement = buildBuckets(start, end, granularity).map((date) => ({
        date,
        incoming: movementMap.get(date)?.incoming || 0,
        outgoing: movementMap.get(date)?.outgoing || 0,
      }));

      const { inventoryStatus, items } = inventory;

      return res.status(200).json({
        success: true,
        message: "Data dashboard berhasil diambil.",
        data: {
          summary: {
            totalMaterials: inventoryStatus.total,
            lowStock: inventoryStatus.low,
            outOfStock: inventoryStatus.empty,
            totalTransactions,
          },
          inventoryStatus,
          inventoryItems: items,
          movement,
          filters: {
            period,
            startDate,
            endDate,
            granularity,
            category: category || null,
            materialId: safeMaterialId,
            unit,
          },
        },
      });
    } catch (error) {
      console.error("Dashboard Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data dashboard.",
      });
    }
  },
};

export default dashboardController;