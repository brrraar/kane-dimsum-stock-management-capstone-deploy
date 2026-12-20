import pool from "../config/database.js";

const STOCK_OPNAME_LOCK = "kane_dimsum_stock_opname_code";
const ADJUSTMENT_LOCK = "kane_dimsum_adjustment_code";

const StockOpname = {
  async findAll({ search = "", dateFrom = "", dateTo = "" } = {}) {
    const keyword = `%${search}%`;

    const conditions = [
      `(
        so.opname_code LIKE ?
        OR so.notes LIKE ?
        OR u.name LIKE ?
        OR m.material_code LIKE ?
        OR m.name LIKE ?
      )`,
    ];

    const params = [keyword, keyword, keyword, keyword, keyword];

    if (dateFrom) {
      conditions.push("so.opname_date >= ?");
      params.push(dateFrom);
    }

    if (dateTo) {
      conditions.push("so.opname_date <= ?");
      params.push(dateTo);
    }

    const [rows] = await pool.query(
      `SELECT
        so.id,
        so.opname_code,
        DATE_FORMAT(so.opname_date, '%Y-%m-%d') AS opname_date,
        so.notes,
        so.status,
        so.user_id,
        so.officer_name,
        so.confirmed_at,
        so.created_at,
        u.name AS user_name,
        COUNT(DISTINCT sod.id) AS total_materials,
        SUM(CASE WHEN sod.difference_quantity = 0 THEN 1 ELSE 0 END) AS matched_items,
        SUM(CASE WHEN sod.difference_quantity != 0 THEN 1 ELSE 0 END) AS different_items
      FROM stock_opnames so
      LEFT JOIN users u ON u.id = so.user_id
      LEFT JOIN stock_opname_details sod ON sod.opname_id = so.id
      LEFT JOIN materials m ON m.id = sod.material_id
      WHERE ${conditions.join(" AND ")}
      GROUP BY so.id, u.name
      ORDER BY so.created_at DESC, so.id DESC`,
      params,
    );

    return rows;
  },

  async findAvailableBatches(opnameId) {
    const [[opname]] = await pool.query(
      `SELECT id, opname_date, status
       FROM stock_opnames
       WHERE id = ?
       LIMIT 1`,
      [opnameId],
    );

    if (!opname) {
      throw new Error("Data stok opname tidak ditemukan.");
    }

    const [rows] = await pool.query(
      `SELECT
        sod.material_id,
        m.material_code,
        m.name AS material_name,
        sod.unit,
        sb.id AS batch_id,
        sb.batch_code,
        DATE_FORMAT(sb.batch_date, '%Y-%m-%d') AS batch_date,
        DATE_FORMAT(sb.expiry_date, '%Y-%m-%d') AS expiry_date,
        sb.remaining_quantity
      FROM stock_opname_details sod
      INNER JOIN materials m ON m.id = sod.material_id
      INNER JOIN stock_batches sb ON sb.material_id = sod.material_id
      WHERE sod.opname_id = ?
        AND sb.batch_date <= ?
        AND (sb.expiry_date IS NULL OR sb.expiry_date >= ?)
        AND sb.remaining_quantity > 0
      ORDER BY sod.material_id, sb.batch_date ASC, sb.id ASC`,
      [opnameId, opname.opname_date, opname.opname_date],
    );

    return rows;
  },

  async syncDraft(connection, id) {
    const [[opname]] = await connection.query(
      `SELECT id, opname_date, status
       FROM stock_opnames
       WHERE id = ?
       LIMIT 1
       FOR UPDATE`,
      [id],
    );

    if (!opname) {
      throw new Error("Data stok opname tidak ditemukan.");
    }

    if (opname.status !== "DRAFT") {
      return;
    }

    await connection.query(
      `UPDATE stock_opname_details sod
       INNER JOIN stock_opnames so ON so.id = sod.opname_id
       SET
         sod.system_quantity = (
           SELECT COALESCE(SUM(sb.remaining_quantity), 0)
           FROM stock_batches sb
           WHERE sb.material_id = sod.material_id
             AND sb.batch_date <= so.opname_date
             AND (
               sb.expiry_date IS NULL
               OR sb.expiry_date >= so.opname_date
             )
         ),
         sod.difference_quantity = CASE
           WHEN sod.physical_quantity IS NULL THEN NULL
           ELSE sod.physical_quantity - (
             SELECT COALESCE(SUM(sb.remaining_quantity), 0)
             FROM stock_batches sb
             WHERE sb.material_id = sod.material_id
               AND sb.batch_date <= so.opname_date
               AND (
                 sb.expiry_date IS NULL
                 OR sb.expiry_date >= so.opname_date
               )
           )
         END
       WHERE sod.opname_id = ?`,
      [id],
    );
  },

  async findById(id) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      await this.syncDraft(connection, id);

      const [[opname]] = await connection.query(
        `SELECT
        so.id,
        so.opname_code,
        DATE_FORMAT(so.opname_date, '%Y-%m-%d') AS opname_date,
        so.notes,
        so.status,
        so.user_id,
        so.officer_name,
        so.adjustment_transaction_id,
        so.confirmed_at,
        so.created_at,
        u.name AS user_name
      FROM stock_opnames so
      LEFT JOIN users u ON u.id = so.user_id
      WHERE so.id = ?
      LIMIT 1`,
        [id],
      );

      if (!opname) {
        throw new Error("Data stok opname tidak ditemukan.");
      }

      const [items] = await connection.query(
        `SELECT
        sod.id,
        sod.material_id,
        m.material_code,
        m.name AS material_name,
        sod.system_quantity,
        sod.physical_quantity,
        sod.difference_quantity,
        sod.unit,
        sod.notes
      FROM stock_opname_details sod
      INNER JOIN materials m ON m.id = sod.material_id
      WHERE sod.opname_id = ?
      ORDER BY m.material_code ASC`,
        [id],
      );

      // Ambil riwayat batch yang digunakan untuk penyesuaian opname.
      let batchRows = [];

      if (opname.adjustment_transaction_id) {
        [batchRows] = await connection.query(
          `SELECT
          std.material_id,
          std.batch_id,
          sb.batch_code,
          DATE_FORMAT(sb.batch_date, '%Y-%m-%d') AS batch_date,
          DATE_FORMAT(sb.expiry_date, '%Y-%m-%d') AS expiry_date,
          std.quantity AS adjustment_quantity,
          std.unit,
          std.notes AS adjustment_notes
        FROM stock_transaction_details std
        INNER JOIN stock_batches sb ON sb.id = std.batch_id
        WHERE std.transaction_id = ?
        ORDER BY std.material_id ASC, sb.batch_date ASC, sb.id ASC`,
          [opname.adjustment_transaction_id],
        );
      }

      // Kelompokkan batch berdasarkan bahan baku.
      const batchesByMaterial = new Map();

      for (const batch of batchRows) {
        const materialId = Number(batch.material_id);

        if (!batchesByMaterial.has(materialId)) {
          batchesByMaterial.set(materialId, []);
        }

        batchesByMaterial.get(materialId).push({
          batch_id: Number(batch.batch_id),
          batch_code: batch.batch_code,
          batch_date: batch.batch_date,
          expiry_date: batch.expiry_date,
          adjustment_quantity: Number(batch.adjustment_quantity),
          unit: batch.unit,
          adjustment_notes: batch.adjustment_notes,
        });
      }

      const resultItems = items.map((item) => ({
        ...item,
        batches: batchesByMaterial.get(Number(item.material_id)) || [],
      }));

      await connection.commit();

      return {
        ...opname,
        items: resultItems,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async create({ date, notes = null, userId, materialIds }) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [materials] = await connection.query(
        `SELECT
          m.id,
          m.material_code,
          m.name,
          m.unit,
          COALESCE(
            (
              SELECT SUM(sb.remaining_quantity)
              FROM stock_batches sb
              WHERE sb.material_id = m.id
                AND sb.batch_date <= ?
                AND (
                  sb.expiry_date IS NULL
                  OR sb.expiry_date >= ?
                )
            ),
            0
          ) AS system_quantity
        FROM materials m
        WHERE m.id IN (?)
          AND m.is_active = 1
          AND m.deleted_at IS NULL
        ORDER BY m.id ASC
        FOR UPDATE`,
        [date, date, materialIds],
      );

      if (materials.length !== materialIds.length) {
        throw new Error(
          "Sebagian bahan baku tidak ditemukan atau tidak aktif.",
        );
      }

      const [[lockResult]] = await connection.query(
        "SELECT GET_LOCK(?, 10) AS acquired",
        [STOCK_OPNAME_LOCK],
      );

      if (lockResult.acquired !== 1) {
        throw new Error("Gagal membuat kode stok opname.");
      }

      const [[codeResult]] = await connection.query(
        `SELECT COALESCE(
          MAX(CAST(SUBSTRING(opname_code, 4) AS UNSIGNED)), 0
        ) + 1 AS next_number
        FROM stock_opnames
        WHERE opname_code LIKE 'OPN%'`,
      );

      const opnameCode = `OPN${String(codeResult.next_number).padStart(3, "0")}`;

      const [opnameResult] = await connection.query(
        `INSERT INTO stock_opnames
          (opname_code, opname_date, notes, status, user_id)
         VALUES (?, ?, ?, 'DRAFT', ?)`,
        [opnameCode, date, notes, userId],
      );

      const opnameId = opnameResult.insertId;

      for (const material of materials) {
        await connection.query(
          `INSERT INTO stock_opname_details
            (
              opname_id,
              material_id,
              system_quantity,
              physical_quantity,
              difference_quantity,
              unit
            )
           VALUES (?, ?, ?, NULL, NULL, ?)`,
          [
            opnameId,
            material.id,
            Number(material.system_quantity),
            material.unit,
          ],
        );
      }

      await connection.commit();

      return {
        id: opnameId,
        opname_code: opnameCode,
        opname_date: date,
        status: "DRAFT",
        items: materials,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection
        .query("SELECT RELEASE_LOCK(?)", [STOCK_OPNAME_LOCK])
        .catch(() => {});
      connection.release();
    }
  },

  async updateDetails(id, items) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      await this.syncDraft(connection, id);

      const [details] = await connection.query(
        `SELECT id, material_id, system_quantity
         FROM stock_opname_details
         WHERE opname_id = ?
         FOR UPDATE`,
        [id],
      );

      if (details.length !== items.length) {
        throw new Error("Jumlah bahan baku tidak sesuai dengan data opname.");
      }

      const submittedIds = items.map((item) => Number(item.materialId));
      const storedIds = details.map((item) => Number(item.material_id));

      if (
        submittedIds.some((materialId) => !storedIds.includes(materialId)) ||
        new Set(submittedIds).size !== submittedIds.length
      ) {
        throw new Error("Data bahan baku tidak valid.");
      }

      for (const item of items) {
        const material = details.find(
          (detail) => Number(detail.material_id) === Number(item.materialId),
        );

        const physicalQuantity = Number(item.physicalQuantity);

        if (
          !Number.isFinite(physicalQuantity) ||
          physicalQuantity < 0 ||
          !/^\d+(\.\d{1,3})?$/.test(String(item.physicalQuantity))
        ) {
          throw new Error("Stok fisik tidak valid. Maksimal 3 angka desimal.");
        }

        const difference = physicalQuantity - Number(material.system_quantity);

        await connection.query(
          `UPDATE stock_opname_details
           SET
             physical_quantity = ?,
             difference_quantity = ?,
             notes = ?
           WHERE opname_id = ?
             AND material_id = ?`,
          [
            physicalQuantity.toFixed(3),
            difference.toFixed(3),
            item.notes?.trim() || null,
            id,
            item.materialId,
          ],
        );
      }

      await connection.commit();

      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async cancel(id) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [[opname]] = await connection.query(
        `SELECT id, status
         FROM stock_opnames
         WHERE id = ?
         LIMIT 1
         FOR UPDATE`,
        [id],
      );

      if (!opname) {
        throw new Error("Data stok opname tidak ditemukan.");
      }

      if (opname.status !== "DRAFT") {
        throw new Error(
          "Hanya stok opname yang sedang berlangsung yang dapat dibatalkan.",
        );
      }

      await connection.query(
        `UPDATE stock_opnames
         SET status = 'CANCELLED'
         WHERE id = ?`,
        [id],
      );

      await connection.commit();

      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async confirm(id, userId, { employeeName, batchAllocations = [] }) {
    const connection = await pool.getConnection();
    let adjustmentLockAcquired = false;

    try {
      await connection.beginTransaction();

      const [[opname]] = await connection.query(
        `SELECT
          id,
          opname_code,
          opname_date,
          status
        FROM stock_opnames
        WHERE id = ?
        LIMIT 1
        FOR UPDATE`,
        [id],
      );

      if (!opname) {
        throw new Error("Data stok opname tidak ditemukan.");
      }

      if (opname.status !== "DRAFT") {
        throw new Error("Stok opname sudah pernah dikonfirmasi.");
      }

      await this.syncDraft(connection, id);

      const [items] = await connection.query(
        `SELECT
          sod.material_id,
          sod.system_quantity,
          sod.physical_quantity,
          sod.difference_quantity,
          sod.unit,
          m.name AS material_name
        FROM stock_opname_details sod
        INNER JOIN materials m ON m.id = sod.material_id
        WHERE sod.opname_id = ?
        ORDER BY sod.material_id ASC
        FOR UPDATE`,
        [id],
      );

      if (
        items.length === 0 ||
        items.some((item) => item.physical_quantity === null)
      ) {
        throw new Error("Semua stok fisik bahan baku wajib diisi.");
      }

      const adjustmentItems = items.filter(
        (item) => Number(item.difference_quantity) !== 0,
      );

      const allocationMap = new Map();

      for (const allocation of batchAllocations) {
        const materialId = Number(allocation.materialId);

        if (allocationMap.has(materialId)) {
          throw new Error("Terdapat alokasi bahan baku yang duplikat.");
        }

        allocationMap.set(materialId, allocation);
      }

      // Setiap bahan yang memiliki selisih wajib memiliki alokasi.
      for (const item of adjustmentItems) {
        if (!allocationMap.has(Number(item.material_id))) {
          throw new Error(
            `Pilih batch untuk penyesuaian ${item.material_name}.`,
          );
        }
      }

      // Tolak alokasi untuk bahan yang tidak memiliki selisih.
      const adjustmentMaterialIds = new Set(
        adjustmentItems.map((item) => Number(item.material_id)),
      );

      for (const materialId of allocationMap.keys()) {
        if (!adjustmentMaterialIds.has(materialId)) {
          throw new Error("Terdapat alokasi untuk bahan tanpa selisih stok.");
        }
      }

      let adjustmentTransactionId = null;
      let adjustmentCode = null;

      if (adjustmentItems.length > 0) {
        const [[lockResult]] = await connection.query(
          "SELECT GET_LOCK(?, 10) AS acquired",
          [ADJUSTMENT_LOCK],
        );

        if (Number(lockResult.acquired) !== 1) {
          throw new Error("Gagal membuat kode penyesuaian stok.");
        }

        adjustmentLockAcquired = true;

        const [[codeResult]] = await connection.query(
          `SELECT
            COALESCE(
              MAX(CAST(SUBSTRING(transaction_code, 4) AS UNSIGNED)),
              0
            ) + 1 AS next_number
          FROM stock_transactions
          WHERE transaction_code LIKE 'ADJ%'`,
        );

        adjustmentCode = `ADJ${String(codeResult.next_number).padStart(3, "0")}`;

        const [transactionResult] = await connection.query(
          `INSERT INTO stock_transactions
            (
              transaction_code,
              transaction_type,
              transaction_date,
              transaction_time,
              notes,
              user_id
            )
           VALUES (?, 'ADJUSTMENT', ?, CURRENT_TIME(), ?, ?)`,
          [
            adjustmentCode,
            opname.opname_date,
            `Penyesuaian hasil stok opname ${opname.opname_code}`,
            userId,
          ],
        );

        adjustmentTransactionId = transactionResult.insertId;
      }

      for (const item of adjustmentItems) {
        const difference = Number(item.difference_quantity);
        const isExcess = difference > 0;
        const requiredMilli = Math.round(Math.abs(difference) * 1000);

        const allocation = allocationMap.get(Number(item.material_id));

        if (
          !allocation ||
          !Array.isArray(allocation.batches) ||
          allocation.batches.length === 0
        ) {
          throw new Error(
            `Pilih minimal satu batch untuk ${item.material_name}.`,
          );
        }

        const selectedBatchIds = allocation.batches.map((batch) =>
          Number(batch.batchId),
        );

        if (
          selectedBatchIds.some(
            (batchId) => !Number.isSafeInteger(batchId) || batchId <= 0,
          ) ||
          new Set(selectedBatchIds).size !== selectedBatchIds.length
        ) {
          throw new Error(`Pilihan batch ${item.material_name} tidak valid.`);
        }

        // Opsi A:
        // Batch dengan remaining_quantity = 0 tidak boleh digunakan
        // untuk penambahan maupun pengurangan stok opname.
        const [selectedBatches] = await connection.query(
          `SELECT
            id,
            remaining_quantity
          FROM stock_batches
          WHERE material_id = ?
            AND id IN (?)
            AND batch_date <= ?
            AND (expiry_date IS NULL OR expiry_date >= ?)
            AND remaining_quantity > 0
          ORDER BY batch_date ASC, id ASC
          FOR UPDATE`,
          [
            item.material_id,
            selectedBatchIds,
            opname.opname_date,
            opname.opname_date,
          ],
        );

        if (selectedBatches.length !== selectedBatchIds.length) {
          throw new Error(
            `Ada batch ${item.material_name} yang tidak tersedia, stoknya sudah habis, atau sudah kedaluwarsa. Pilih batch lain yang masih memiliki sisa stok.`,
          );
        }

        let totalAllocationMilli = 0;

        for (const selected of allocation.batches) {
          const quantity = Number(selected.quantity);
          const quantityMilli = Math.round(quantity * 1000);

          if (
            !Number.isFinite(quantity) ||
            quantity <= 0 ||
            !/^\d+(\.\d{1,3})?$/.test(String(selected.quantity))
          ) {
            throw new Error(
              `Jumlah penyesuaian batch ${item.material_name} tidak valid.`,
            );
          }

          const batch = selectedBatches.find(
            (entry) => Number(entry.id) === Number(selected.batchId),
          );

          if (!batch) {
            throw new Error(`Batch ${item.material_name} tidak ditemukan.`);
          }

          // Untuk stok kurang, jumlah pengurangan tidak boleh
          // melebihi stok tersisa di batch.
          // Untuk stok lebih, jumlah penambahan tidak dibatasi
          // oleh jumlah sisa stok, tetapi batch wajib masih memiliki stok.
          if (!isExcess && quantity > Number(batch.remaining_quantity)) {
            throw new Error(
              `Jumlah pengurangan melebihi stok batch ${item.material_name}.`,
            );
          }

          totalAllocationMilli += quantityMilli;
        }

        if (totalAllocationMilli !== requiredMilli) {
          throw new Error(
            `Total alokasi batch ${item.material_name} harus sama dengan selisih stok (${Math.abs(difference).toFixed(3)} ${item.unit}).`,
          );
        }

        for (const selected of allocation.batches) {
          const quantity = Number(selected.quantity);
          const quantitySql = quantity.toFixed(3);
          const batchId = Number(selected.batchId);

          let updateResult;

          if (isExcess) {
            // STOK LEBIH:
            // Tambahkan ke batch yang dipilih dan masih memiliki stok.
            // initial_quantity sengaja tidak diubah.
            [updateResult] = await connection.query(
              `UPDATE stock_batches
               SET remaining_quantity = remaining_quantity + ?
               WHERE id = ?
                 AND material_id = ?
                 AND remaining_quantity > 0`,
              [quantitySql, batchId, item.material_id],
            );
          } else {
            // STOK KURANG:
            // Kurangi batch yang dipilih tanpa membuat stok negatif.
            [updateResult] = await connection.query(
              `UPDATE stock_batches
               SET remaining_quantity = remaining_quantity - ?
               WHERE id = ?
                 AND material_id = ?
                 AND remaining_quantity > 0
                 AND remaining_quantity >= ?`,
              [quantitySql, batchId, item.material_id, quantitySql],
            );
          }

          if (updateResult.affectedRows !== 1) {
            throw new Error(
              `Gagal memperbarui stok batch ${item.material_name}.`,
            );
          }

          await connection.query(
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
              adjustmentTransactionId,
              item.material_id,
              batchId,
              quantitySql,
              item.unit,
              isExcess
                ? `Penambahan stok hasil opname ${opname.opname_code}`
                : `Pengurangan stok hasil opname ${opname.opname_code}`,
            ],
          );
        }
      }

      await connection.query(
        `UPDATE stock_opnames
         SET
           status = 'CONFIRMED',
           officer_name = ?,
           adjustment_transaction_id = ?,
           confirmed_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [employeeName, adjustmentTransactionId, id],
      );

      await connection.commit();

      return {
        id: Number(id),
        opname_code: opname.opname_code,
        status: "CONFIRMED",
        adjustment_transaction_id: adjustmentTransactionId,
        adjustment_code: adjustmentCode,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      if (adjustmentLockAcquired) {
        await connection
          .query("SELECT RELEASE_LOCK(?)", [ADJUSTMENT_LOCK])
          .catch(() => {});
      }

      connection.release();
    }
  },
};

export default StockOpname;
