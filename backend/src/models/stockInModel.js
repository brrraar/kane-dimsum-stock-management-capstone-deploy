import db from "../config/database.js";

const stockInModel = {
  async findAll(search = "") {
    const keyword = `%${search}%`;

    const sql = `
    SELECT
      st.id,
      st.transaction_code,
      DATE_FORMAT(st.transaction_date, '%Y-%m-%d') AS transaction_date,
      TIME_FORMAT(st.transaction_time, '%H:%i:%s') AS transaction_time,
      st.supplier,
      st.notes,
      std.quantity,
      std.unit,
      m.name AS material_name,
      m.material_code
      FROM stock_transactions st
      INNER JOIN stock_transaction_details std
        ON std.transaction_id = st.id
      INNER JOIN materials m
        ON m.id = std.material_id
      WHERE st.transaction_type = 'STOCK_IN'
        AND (
          st.transaction_code LIKE ?
          OR st.supplier LIKE ?
          OR m.name LIKE ?
          OR m.material_code LIKE ?
        )
      ORDER BY st.id DESC
    `;

    const [rows] = await db.execute(sql, [keyword, keyword, keyword, keyword]);

    return rows;
  },

  async create(data) {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      await connection.query(
        "SELECT GET_LOCK('kane_dimsum_stock_in_code', 10)",
      );

      const [codeRows] = await connection.execute(`
        SELECT COALESCE(
          MAX(CAST(SUBSTRING(transaction_code, 3) AS UNSIGNED)),
          0
        ) AS last_number
        FROM stock_transactions
        WHERE transaction_code REGEXP '^IN[0-9]{3,9}$'
      `);

      const nextNumber = Number(codeRows[0].last_number) + 1;
      const transactionCode = `IN${String(nextNumber).padStart(3, "0")}`;

      const [materials] = await connection.execute(
        `SELECT id, name, unit
         FROM materials
         WHERE id = ? AND is_active = TRUE
         LIMIT 1`,
        [data.materialId],
      );

      if (materials.length === 0) {
        throw new Error("Bahan baku tidak ditemukan atau tidak aktif.");
      }

      const material = materials[0];

      if (material.unit !== data.unit) {
        throw new Error(
          `Satuan tidak sesuai. Satuan bahan ini adalah ${material.unit}.`,
        );
      }

      const [transactionResult] = await connection.execute(
        `INSERT INTO stock_transactions
          (
            transaction_code,
            transaction_type,
            transaction_date,
            transaction_time,
            supplier,
            notes,
            user_id
          )
         VALUES (?, 'STOCK_IN', ?, CURRENT_TIME(), ?, ?, ?)`,
        [
          transactionCode,
          data.date,
          data.supplier,
          data.notes || null,
          data.userId,
        ],
      );

      const transactionId = transactionResult.insertId;
      const batchCode = `${transactionCode}-01`;

      const [batchResult] = await connection.execute(
        `INSERT INTO stock_batches
          (
            batch_code,
            material_id,
            source_transaction_id,
            batch_date,
            expiry_date,
            initial_quantity,
            remaining_quantity
          )
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          batchCode,
          material.id,
          transactionId,
          data.date,
          data.expiryDate,
          data.quantity,
          data.quantity,
        ],
      );

      await connection.execute(
        `INSERT INTO stock_transaction_details
          (
            transaction_id,
            material_id,
            batch_id,
            quantity,
            unit,
            notes
          )
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          transactionId,
          material.id,
          batchResult.insertId,
          data.quantity,
          material.unit,
          data.notes || null,
        ],
      );

      await connection.commit();

      return {
        id: transactionId,
        transactionCode,
        batchCode,
        materialName: material.name,
        quantity: data.quantity,
        unit: material.unit,
        date: data.date,
        expiryDate: data.expiryDate,
        supplier: data.supplier,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.query(
        "SELECT RELEASE_LOCK('kane_dimsum_stock_in_code')",
      );
      connection.release();
    }
  },
};

export default stockInModel;
