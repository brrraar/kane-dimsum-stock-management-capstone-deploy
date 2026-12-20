import db from "../config/database.js";

const reportModel = {
  async findTransactions(startDate, endDate) {
    const [rows] = await db.execute(
      `SELECT
        st.id AS transaction_id,
        st.transaction_code,
        st.transaction_type,
        DATE_FORMAT(st.transaction_date, '%Y-%m-%d') AS transaction_date,
        TIME_FORMAT(st.transaction_time, '%H:%i:%s') AS transaction_time,
        st.notes AS transaction_notes,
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
        ) AS batches,
        GROUP_CONCAT(
          DISTINCT std.notes
          SEPARATOR ' | '
        ) AS detail_notes
      FROM stock_transactions st
      INNER JOIN stock_transaction_details std
        ON std.transaction_id = st.id
      INNER JOIN materials m
        ON m.id = std.material_id
      LEFT JOIN stock_batches sb
        ON sb.id = std.batch_id
      LEFT JOIN users u
        ON u.id = st.user_id
      WHERE st.transaction_date >= ?
        AND st.transaction_date < ?
        AND st.transaction_type IN ('STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT')
      GROUP BY
        st.id,
        st.transaction_code,
        st.transaction_type,
        st.transaction_date,
        st.transaction_time,
        st.notes,
        u.name,
        m.id,
        m.material_code,
        m.name,
        std.unit
      ORDER BY
        st.transaction_date ASC,
        st.transaction_time ASC,
        st.id ASC`,
      [startDate, endDate],
    );

    return rows;
  },

  async findMaterials() {
    const [rows] = await db.execute(
      `SELECT
        m.id,
        m.material_code,
        m.name,
        m.unit,
        m.minimum_stock,
        COALESCE(
          SUM(
            CASE
              WHEN b.id IS NOT NULL
                AND (b.expiry_date IS NULL OR b.expiry_date >= CURDATE())
              THEN b.remaining_quantity
              ELSE 0
            END
          ),
          0
        ) AS current_stock
      FROM materials m
      LEFT JOIN stock_batches b
        ON b.material_id = m.id
        AND b.remaining_quantity > 0
      WHERE m.is_active = TRUE
      GROUP BY
        m.id,
        m.material_code,
        m.name,
        m.unit,
        m.minimum_stock
      ORDER BY
        CAST(SUBSTRING(m.material_code, 3) AS UNSIGNED) ASC,
        m.id ASC`,
    );

    return rows;
  },
};

export default reportModel;
