import db from "../config/database.js";


const getBatchesByMaterialIds = async (materialIds) => {
  if (materialIds.length === 0) return {};

  const placeholders = materialIds.map(() => "?").join(",");

  const sql = `
    SELECT
      id,
      material_id,
      batch_code,
      DATE_FORMAT(batch_date, '%Y-%m-%d') AS batch_date,
      DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry_date,
      initial_quantity,
      remaining_quantity,
      CASE
        WHEN expiry_date IS NULL THEN 'Tidak ditentukan'
        WHEN expiry_date < CURDATE() THEN 'Kedaluwarsa'
        WHEN expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
          THEN 'Segera Kedaluwarsa'
        ELSE 'Aman'
      END AS expiry_status,
      DATEDIFF(expiry_date, CURDATE()) AS days_remaining
    FROM stock_batches
    WHERE material_id IN (${placeholders})
      AND remaining_quantity > 0
    ORDER BY
      CASE WHEN expiry_date IS NULL THEN 1 ELSE 0 END ASC,
      expiry_date ASC,
      batch_date ASC,
      id ASC
  `;

  const [rows] = await db.execute(sql, materialIds);

  return rows.reduce((result, batch) => {
    const materialId = batch.material_id;

    if (!result[materialId]) {
      result[materialId] = [];
    }

    result[materialId].push(batch);
    return result;
  }, {});
};


const inventoryModel = {
  async findAll(search = "") {
    const sql = `
      SELECT
        m.id,
        m.material_code,
        m.name,
        m.category,
        m.unit,
        m.minimum_stock,
        m.image,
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
        ) AS current_stock,
        COALESCE(
          SUM(
            CASE
              WHEN b.id IS NOT NULL
                AND b.expiry_date < CURDATE()
              THEN b.remaining_quantity
              ELSE 0
            END
          ),
          0
        ) AS expired_stock
      FROM materials m
      LEFT JOIN stock_batches b
        ON b.material_id = m.id
        AND b.remaining_quantity > 0
      WHERE m.is_active = TRUE
        AND (
          m.material_code LIKE ?
          OR m.name LIKE ?
          OR m.category LIKE ?
        )
      GROUP BY
        m.id,
        m.material_code,
        m.name,
        m.category,
        m.unit,
        m.minimum_stock,
        m.image
      ORDER BY
        CAST(SUBSTRING(m.material_code, 3) AS UNSIGNED) ASC,
        m.id ASC
    `;

    const keyword = `%${search}%`;
    const [rows] = await db.execute(sql, [keyword, keyword, keyword]);

    const materialIds = rows.map((item) => item.id);
    const batchesByMaterial = await getBatchesByMaterialIds(materialIds);

    return rows.map((item) => ({
      ...item,
      batches: batchesByMaterial[item.id] || [],
    }));
  },

  async findById(id) {
    const sql = `
      SELECT
        m.id,
        m.material_code,
        m.name,
        m.category,
        m.unit,
        m.minimum_stock,
        m.image,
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
        ) AS current_stock,
        COALESCE(
          SUM(
            CASE
              WHEN b.id IS NOT NULL
                AND b.expiry_date < CURDATE()
              THEN b.remaining_quantity
              ELSE 0
            END
          ),
          0
        ) AS expired_stock
      FROM materials m
      LEFT JOIN stock_batches b
        ON b.material_id = m.id
        AND b.remaining_quantity > 0
      WHERE m.id = ?
        AND m.is_active = TRUE
      GROUP BY
        m.id,
        m.material_code,
        m.name,
        m.category,
        m.unit,
        m.minimum_stock,
        m.image
      LIMIT 1
    `;

    const [rows] = await db.execute(sql, [id]);

    if (rows.length === 0) {
      return null;
    }

    const batchesByMaterial = await getBatchesByMaterialIds([id]);

    return {
      ...rows[0],
      batches: batchesByMaterial[id] || [],
    };
  },
};

export default inventoryModel;
