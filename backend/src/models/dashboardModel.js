import db from "../config/database.js";

const STOCK_SUBQUERY = `
  SELECT
    material_id,
    SUM(
      CASE
        WHEN expiry_date IS NULL OR expiry_date >= CURDATE()
        THEN remaining_quantity
        ELSE 0
      END
    ) AS current_stock
  FROM stock_batches
  WHERE remaining_quantity > 0
  GROUP BY material_id
`;

const getStockStatus = (currentStock, minimumStock) => {
  if (currentStock <= 0) return "empty";
  if (currentStock <= minimumStock) return "low";
  return "safe";
};

const dashboardModel = {
  // Pilihan untuk dropdown filter (kategori + bahan baku aktif)
  async getFilterOptions() {
    const [rows] = await db.execute(
      `
      SELECT id, material_code, name, category, unit
      FROM materials
      WHERE is_active = TRUE
      ORDER BY category ASC, name ASC
      `,
    );

    const categories = [
      ...new Set(rows.map((row) => row.category).filter(Boolean)),
    ];

    const materials = rows.map((row) => ({
      id: row.id,
      materialCode: row.material_code,
      name: row.name,
      category: row.category,
      unit: row.unit,
    }));

    return { categories, materials };
  },

  // Daftar bahan baku aktif + stok saat ini (filter: kategori)
  async getInventory({ category }) {
    const params = [];
    let where = "WHERE m.is_active = TRUE";

    if (category) {
      where += " AND m.category = ?";
      params.push(category);
    }

    const [rows] = await db.execute(
      `
      SELECT
        m.id,
        m.material_code,
        m.name,
        m.category,
        m.unit,
        m.minimum_stock,
        COALESCE(stock.current_stock, 0) AS current_stock
      FROM materials m
      LEFT JOIN (${STOCK_SUBQUERY}) stock ON stock.material_id = m.id
      ${where}
      ORDER BY m.name ASC
      `,
      params,
    );

    const items = rows.map((row) => {
      const currentStock = Number(row.current_stock || 0);
      const minimumStock = Number(row.minimum_stock || 0);

      return {
        id: row.id,
        materialCode: row.material_code,
        name: row.name,
        category: row.category,
        unit: row.unit,
        currentStock,
        minimumStock,
        status: getStockStatus(currentStock, minimumStock),
      };
    });

    const count = (status) =>
      items.filter((item) => item.status === status).length;

    return {
      items,
      inventoryStatus: {
        total: items.length,
        safe: count("safe"),
        low: count("low"),
        empty: count("empty"),
      },
    };
  },

  // Total transaksi pada periode (filter: periode, kategori, bahan)
  async getTotalTransactions({
    startDate,
    endExclusive,
    category,
    materialId,
  }) {
    const params = [startDate, endExclusive];
    const needMaterials = Boolean(category || materialId);

    let sql = `
      SELECT COUNT(DISTINCT st.id) AS total_transactions
      FROM stock_transactions st
    `;

    if (needMaterials) {
      sql += `
        INNER JOIN stock_transaction_details std
          ON std.transaction_id = st.id
        INNER JOIN materials m
          ON m.id = std.material_id
      `;
    }

    sql += `
      WHERE st.transaction_date >= ?
        AND st.transaction_date < ?
    `;

    if (category) {
      sql += " AND m.category = ?";
      params.push(category);
    }

    if (materialId) {
      sql += " AND m.id = ?";
      params.push(materialId);
    }

    const [rows] = await db.execute(sql, params);

    return Number(rows[0]?.total_transactions || 0);
  },

  // Pergerakan stok masuk/keluar per hari atau per minggu
  async getMovement({
    startDate,
    endExclusive,
    category,
    materialId,
    granularity,
  }) {
    const params = [startDate, endExclusive];
    const needMaterials = Boolean(category || materialId);

    // Ekspresi dipilih dari whitelist (bukan input user)
    const bucketExpr =
      granularity === "week"
        ? `DATE_FORMAT(DATE_SUB(DATE(st.transaction_date), INTERVAL WEEKDAY(st.transaction_date) DAY), '%Y-%m-%d')`
        : `DATE_FORMAT(st.transaction_date, '%Y-%m-%d')`;

    let sql = `
      SELECT
        ${bucketExpr} AS bucket_date,
        SUM(CASE WHEN st.transaction_type = 'STOCK_IN' THEN std.quantity ELSE 0 END) AS incoming,
        SUM(CASE WHEN st.transaction_type = 'STOCK_OUT' THEN std.quantity ELSE 0 END) AS outgoing
      FROM stock_transactions st
      INNER JOIN stock_transaction_details std
        ON std.transaction_id = st.id
    `;

    if (needMaterials) {
      sql += `
        INNER JOIN materials m
          ON m.id = std.material_id
      `;
    }

    sql += `
      WHERE st.transaction_date >= ?
        AND st.transaction_date < ?
        AND st.transaction_type IN ('STOCK_IN', 'STOCK_OUT')
    `;

    if (category) {
      sql += " AND m.category = ?";
      params.push(category);
    }

    if (materialId) {
      sql += " AND m.id = ?";
      params.push(materialId);
    }

    // GROUP BY memakai alias supaya aman di MySQL mode ONLY_FULL_GROUP_BY
    sql += `
      GROUP BY bucket_date
      ORDER BY bucket_date ASC
    `;

    const [rows] = await db.execute(sql, params);

    return rows.map((row) => ({
      date: row.bucket_date,
      incoming: Number(row.incoming || 0),
      outgoing: Number(row.outgoing || 0),
    }));
  },

  async getMaterialUnit(materialId) {
    const [rows] = await db.execute(
      "SELECT unit FROM materials WHERE id = ? LIMIT 1",
      [materialId],
    );

    return rows[0]?.unit || null;
  },
};

export default dashboardModel;