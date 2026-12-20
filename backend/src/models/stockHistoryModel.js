import db from "../config/database.js";

const stockHistoryModel = {
  async findAll({ search = "", type = "", startDate = "", endDate = "" }) {
    const conditions = [];
    const params = [];

    if (type) {
      conditions.push("st.transaction_type = ?");
      params.push(type);
    } else {
      conditions.push(
        "st.transaction_type IN ('STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT')",
      );
    }

    if (search) {
      conditions.push(`(
        st.transaction_code LIKE ?
        OR m.material_code LIKE ?
        OR m.name LIKE ?
        OR st.notes LIKE ?
        OR st.supplier LIKE ?
        OR sb.batch_code LIKE ?
        OR u.name LIKE ?
      )`);

      const keyword = `%${search}%`;
      params.push(
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
        keyword,
      );
    }

    if (startDate) {
      conditions.push("st.transaction_date >= ?");
      params.push(startDate);
    }

    if (endDate) {
      conditions.push("st.transaction_date <= ?");
      params.push(endDate);
    }

    const sql = `
      SELECT
        st.id AS transaction_id,
        st.transaction_code,
        st.transaction_type,
        DATE_FORMAT(st.transaction_date, '%Y-%m-%d') AS transaction_date,
        TIME_FORMAT(st.transaction_time, '%H:%i:%s') AS transaction_time,
        st.supplier,
        st.notes,
        u.name AS user_name,
        m.id AS material_id,
        m.material_code,
        m.name AS material_name,
        SUM(std.quantity) AS quantity,
        std.unit,
        GROUP_CONCAT(
          DISTINCT sb.batch_code
          ORDER BY sb.batch_date ASC, sb.id ASC
          SEPARATOR ', '
        ) AS batches
      FROM stock_transactions st
      INNER JOIN stock_transaction_details std
        ON std.transaction_id = st.id
      INNER JOIN materials m
        ON m.id = std.material_id
      LEFT JOIN stock_batches sb
        ON sb.id = std.batch_id
      LEFT JOIN users u
        ON u.id = st.user_id
      WHERE ${conditions.join(" AND ")}
      GROUP BY
        st.id,
        st.transaction_code,
        st.transaction_type,
        st.transaction_date,
        st.transaction_time,
        st.supplier,
        st.notes,
        u.name,
        m.id,
        m.material_code,
        m.name,
        std.unit
      ORDER BY st.transaction_date DESC, st.transaction_time DESC, st.id DESC
    `;

    const [rows] = await db.execute(sql, params);

    return rows;
  },
};

export default stockHistoryModel;
