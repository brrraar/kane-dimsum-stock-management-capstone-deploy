import db from "../config/database.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const toMilli = (value) => Math.round(Number(value) * 1000);

const stockOutModel = {
  async findAll(search = "") {
    const keyword = `%${search.trim()}%`;

    const [rows] = await db.execute(
      `SELECT
        st.id,
        st.transaction_code,
        st.transaction_date,
        st.transaction_time,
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
      WHERE st.transaction_type = 'STOCK_OUT'
        AND (
          st.transaction_code LIKE ?
          OR m.name LIKE ?
          OR m.material_code LIKE ?
          OR DATE_FORMAT(st.transaction_date, '%Y-%m-%d') LIKE ?
          OR sb.batch_code LIKE ?
        )
      GROUP BY
        st.id,
        st.transaction_code,
        st.transaction_date,
        st.transaction_time,
        st.notes,
        u.name,
        m.id,
        m.material_code,
        m.name,
        std.unit
      ORDER BY st.transaction_date DESC, st.id DESC`,
      [keyword, keyword, keyword, keyword, keyword],
    );

    return rows;
  },

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT
        st.id,
        st.transaction_code,
        st.transaction_type,
        st.transaction_date,
        st.transaction_time,
        st.notes,
        u.name AS user_name,
        m.id AS material_id,
        m.material_code,
        m.name AS material_name,
        std.quantity,
        std.unit,
        std.notes AS detail_notes,
        sb.id AS batch_id,
        sb.batch_code,
        sb.batch_date,
        sb.expiry_date
      FROM stock_transactions st
      INNER JOIN stock_transaction_details std
        ON std.transaction_id = st.id
      INNER JOIN materials m
        ON m.id = std.material_id
      LEFT JOIN stock_batches sb
        ON sb.id = std.batch_id
      LEFT JOIN users u
        ON u.id = st.user_id
      WHERE st.id = ?
        AND st.transaction_type = 'STOCK_OUT'
      ORDER BY sb.batch_date ASC, sb.id ASC`,
      [id],
    );

    return rows;
  },

  async findAvailableBatches(materialId, date) {
    const [rows] = await db.execute(
      `SELECT
      id AS batch_id,
      material_id,
      batch_code,
      DATE_FORMAT(batch_date, '%Y-%m-%d') AS batch_date,
      DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date,
      remaining_quantity
    FROM stock_batches
    WHERE material_id = ?
      AND remaining_quantity > 0
      AND batch_date <= ?
      AND (
        expiry_date IS NULL
        OR expiry_date >= ?
      )
    ORDER BY batch_date ASC, id ASC`,
      [materialId, date, date],
    );

    return rows;
  },

  async create(data) {
    const {
      materialId,
      date,
      quantity,
      notes = null,
      userId,
      allocationMode = "FIFO",
      batches = [],
    } = data;

    const requestedQuantity = Number(quantity);

    if (
      !materialId ||
      !date ||
      !Number.isFinite(requestedQuantity) ||
      requestedQuantity <= 0 ||
      !userId
    ) {
      throw createError("Data transaksi stok keluar tidak valid.");
    }

    if (Number(requestedQuantity.toFixed(3)) !== requestedQuantity) {
      throw createError("Jumlah stok maksimal menggunakan tiga angka desimal.");
    }

    if (!["FIFO", "MANUAL"].includes(allocationMode)) {
      throw createError("Mode alokasi stok tidak valid.");
    }

    if (!Array.isArray(batches)) {
      throw createError("Data alokasi batch tidak valid.");
    }

    if (allocationMode === "MANUAL" && batches.length === 0) {
      throw createError("Pilih minimal satu batch untuk pengeluaran manual.");
    }

    const requestedMilli = toMilli(requestedQuantity);

    const normalizedBatches = batches.map((item) => {
      const batchId = Number(item.batchId);
      const batchQuantity = Number(item.quantity);

      if (
        !Number.isSafeInteger(batchId) ||
        batchId <= 0 ||
        !Number.isFinite(batchQuantity) ||
        batchQuantity <= 0 ||
        Number(batchQuantity.toFixed(3)) !== batchQuantity
      ) {
        throw createError("Data alokasi batch tidak valid.");
      }

      return {
        batchId,
        quantity: batchQuantity,
        quantityMilli: toMilli(batchQuantity),
      };
    });

    if (allocationMode === "MANUAL") {
      const uniqueIds = new Set(normalizedBatches.map((item) => item.batchId));

      if (uniqueIds.size !== normalizedBatches.length) {
        throw createError(
          "Batch yang sama tidak boleh dipilih lebih dari satu kali.",
        );
      }

      const totalManualMilli = normalizedBatches.reduce(
        (total, item) => total + item.quantityMilli,
        0,
      );

      if (totalManualMilli !== requestedMilli) {
        throw createError(
          "Total alokasi batch harus sama persis dengan jumlah stok keluar.",
        );
      }
    }

    const connection = await db.getConnection();

    let transactionStarted = false;
    let lockAcquired = false;

    const lockName = "kane_dimsum_stock_out_code";

    try {
      const [lockRows] = await connection.execute(
        "SELECT GET_LOCK(?, 10) AS lock_acquired",
        [lockName],
      );

      if (Number(lockRows[0].lock_acquired) !== 1) {
        throw createError(
          "Sistem sedang memproses transaksi lain. Silakan coba kembali.",
          503,
        );
      }

      lockAcquired = true;

      await connection.beginTransaction();
      transactionStarted = true;

      const [materialRows] = await connection.execute(
        `SELECT id, material_code, name, unit
         FROM materials
         WHERE id = ?
           AND is_active = 1
           AND deleted_at IS NULL
         LIMIT 1
         FOR UPDATE`,
        [materialId],
      );

      const material = materialRows[0];

      if (!material) {
        throw createError(
          "Bahan baku tidak ditemukan atau sudah tidak aktif.",
          404,
        );
      }

      const [batchRows] = await connection.execute(
        `SELECT
            id,
            batch_code,
            DATE_FORMAT(batch_date, '%Y-%m-%d') AS batch_date,
            DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date,
            remaining_quantity
          FROM stock_batches
        WHERE material_id = ?
          AND remaining_quantity > 0
          AND batch_date <= ?
          AND (
            expiry_date IS NULL
            OR expiry_date >= ?
          )
        ORDER BY batch_date ASC, id ASC
        FOR UPDATE`,
        [materialId, date, date],
      );

      const availableStockMilli = batchRows.reduce(
        (total, batch) => total + toMilli(batch.remaining_quantity),
        0,
      );

      if (requestedMilli > availableStockMilli) {
        throw createError(
          `Stok tidak mencukupi. Stok tersedia pada tanggal transaksi hanya ${(availableStockMilli / 1000).toFixed(3)} ${material.unit}.`,
        );
      }

      let selectedAllocations = [];

      if (allocationMode === "MANUAL") {
        const batchMap = new Map(
          batchRows.map((batch) => [Number(batch.id), batch]),
        );

        selectedAllocations = normalizedBatches.map((item) => {
          const batch = batchMap.get(item.batchId);

          if (!batch) {
            throw createError(
              `Batch dengan ID ${item.batchId} tidak tersedia untuk bahan atau tanggal transaksi ini.`,
              409,
            );
          }

          if (item.quantityMilli > toMilli(batch.remaining_quantity)) {
            throw createError(
              `Jumlah pengeluaran pada batch ${batch.batch_code} melebihi sisa stok.`,
              409,
            );
          }

          return {
            batch,
            quantity: item.quantity,
          };
        });
      } else {
        let remainingMilli = requestedMilli;

        for (const batch of batchRows) {
          if (remainingMilli <= 0) break;

          const batchMilli = toMilli(batch.remaining_quantity);
          const allocatedMilli = Math.min(remainingMilli, batchMilli);

          if (allocatedMilli <= 0) continue;

          selectedAllocations.push({
            batch,
            quantity: allocatedMilli / 1000,
          });

          remainingMilli -= allocatedMilli;
        }

        if (remainingMilli > 0) {
          throw createError(
            "Alokasi stok gagal. Silakan ulangi transaksi.",
            409,
          );
        }
      }

      const [codeRows] = await connection.execute(
        `SELECT COALESCE(
          MAX(CAST(SUBSTRING(transaction_code, 4) AS UNSIGNED)),
          0
        ) AS last_number
        FROM stock_transactions
        WHERE transaction_type = 'STOCK_OUT'
          AND transaction_code REGEXP '^OUT[0-9]+$'`,
      );

      const nextNumber = Number(codeRows[0].last_number) + 1;
      const transactionCode = `OUT${String(nextNumber).padStart(3, "0")}`;

      const [transactionResult] = await connection.execute(
        `INSERT INTO stock_transactions (
          transaction_code,
          transaction_type,
          transaction_date,
          transaction_time,
          notes,
          user_id
        ) VALUES (?, 'STOCK_OUT', ?, CURRENT_TIME(), ?, ?)`,
        [transactionCode, date, notes, userId],
      );

      const transactionId = transactionResult.insertId;
      const allocations = [];

      for (const allocation of selectedAllocations) {
        const { batch, quantity: allocatedQuantity } = allocation;

        const [updateResult] = await connection.execute(
          `UPDATE stock_batches
           SET remaining_quantity = remaining_quantity - ?
           WHERE id = ?
             AND material_id = ?
             AND remaining_quantity >= ?`,
          [allocatedQuantity, batch.id, materialId, allocatedQuantity],
        );

        if (updateResult.affectedRows !== 1) {
          throw createError(
            `Stok batch ${batch.batch_code} berubah. Silakan ulangi transaksi.`,
            409,
          );
        }

        await connection.execute(
          `INSERT INTO stock_transaction_details (
            transaction_id,
            material_id,
            batch_id,
            quantity,
            unit,
            notes
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            transactionId,
            materialId,
            batch.id,
            allocatedQuantity,
            material.unit,
            notes,
          ],
        );

        allocations.push({
          batchId: batch.id,
          batchCode: batch.batch_code,
          quantity: allocatedQuantity,
          unit: material.unit,
        });
      }

      await connection.commit();
      transactionStarted = false;

      return {
        id: transactionId,
        transactionCode,
        transactionDate: date,
        allocationMode,
        material: {
          id: material.id,
          code: material.material_code,
          name: material.name,
          unit: material.unit,
        },
        quantity: requestedQuantity,
        allocations,
        notes,
      };
    } catch (error) {
      if (transactionStarted) {
        await connection.rollback();
      }

      throw error;
    } finally {
      if (lockAcquired) {
        try {
          await connection.execute("SELECT RELEASE_LOCK(?)", [lockName]);
        } catch (error) {
          console.error("Gagal melepaskan lock stok keluar:", error);
        }
      }

      connection.release();
    }
  },
};

export default stockOutModel;
