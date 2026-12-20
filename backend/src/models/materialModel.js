import db from "../config/database.js";

const findAll = async ({ search = "", status = "active" }) => {
  let sql = `
    SELECT
      id,
      material_code,
      name,
      category,
      unit,
      minimum_stock,
      description,
      image,
      is_active,
      deleted_at,
      created_at,
      updated_at
    FROM materials
    WHERE 1 = 1
  `;

  const params = [];

  if (status === "active") {
    sql += " AND is_active = TRUE";
  } else if (status === "inactive") {
    sql += " AND is_active = FALSE";
  }

  if (search.trim()) {
    sql += `
      AND (
        material_code LIKE ?
        OR name LIKE ?
        OR category LIKE ?
      )
    `;

    const keyword = `%${search.trim()}%`;
    params.push(keyword, keyword, keyword);
  }

  sql += `
  ORDER BY
    CAST(SUBSTRING(material_code, 3) AS UNSIGNED) ASC,
    id ASC
`;

  const [rows] = await db.execute(sql, params);
  return rows;
};

const findById = async (id) => {
  const [rows] = await db.execute(
    "SELECT * FROM materials WHERE id = ? LIMIT 1",
    [id],
  );

  return rows[0] || null;
};

const findByCode = async (code, excludeId = null) => {
  let sql = `
    SELECT id
    FROM materials
    WHERE material_code = ?
  `;

  const params = [code];

  if (excludeId !== null) {
    sql += " AND id != ?";
    params.push(excludeId);
  }

  sql += " LIMIT 1";

  const [rows] = await db.execute(sql, params);
  return rows[0] || null;
};

const create = async (data) => {
  const connection = await db.getConnection();
  let lockAcquired = false;

  try {
    const [lockRows] = await connection.execute(
      "SELECT GET_LOCK('kane_dimsum_material_code', 10) AS acquired",
    );

    lockAcquired = Number(lockRows[0].acquired) === 1;

    if (!lockAcquired) {
      throw new Error(
        "Tidak dapat membuat kode bahan baku. Silakan coba lagi.",
      );
    }

    const [rows] = await connection.execute(`
      SELECT COALESCE(
  MAX(CAST(SUBSTRING(material_code, 3) AS UNSIGNED)),
  0
) AS last_number
FROM materials
WHERE material_code REGEXP '^BB[0-9]{3,9}$'
    `);

    const nextNumber = Number(rows[0].last_number) + 1;
    const materialCode = `BB${String(nextNumber).padStart(3, "0")}`;

    const [result] = await connection.execute(
      `INSERT INTO materials (
        material_code,
        name,
        category,
        unit,
        minimum_stock,
        description,
        image
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        materialCode,
        data.name,
        data.category,
        data.unit,
        data.minimum_stock,
        data.description || null,
        data.image || null,
      ],
    );

    const [createdRows] = await connection.execute(
      "SELECT * FROM materials WHERE id = ? LIMIT 1",
      [result.insertId],
    );

    return createdRows[0];
  } finally {
    if (lockAcquired) {
      await connection.execute(
        "SELECT RELEASE_LOCK('kane_dimsum_material_code')",
      );
    }

    connection.release();
  }
};

const update = async (id, data) => {
  await db.execute(
    `UPDATE materials
     SET
       name = ?,
       category = ?,
       unit = ?,
       minimum_stock = ?,
       description = ?,
       image = ?
     WHERE id = ?`,
    [
      data.name,
      data.category,
      data.unit,
      data.minimum_stock,
      data.description || null,
      data.image,
      id,
    ],
  );

  return findById(id);
};

const setActive = async (id, isActive) => {
  await db.execute(
    `UPDATE materials
     SET
       is_active = ?,
       deleted_at = ?
     WHERE id = ?`,
    [isActive, isActive ? null : new Date(), id],
  );

  return findById(id);
};

const countUsage = async (id) => {
  const [rows] = await db.execute(
    `SELECT
      (SELECT COUNT(*) FROM stock_batches WHERE material_id = ?) +
      (SELECT COUNT(*) FROM stock_transaction_details WHERE material_id = ?) +
      (SELECT COUNT(*) FROM stock_opname_details WHERE material_id = ?)
      AS total`,
    [id, id, id],
  );

  return Number(rows[0].total);
};

const deletePermanently = async (id) => {
  const [result] = await db.execute("DELETE FROM materials WHERE id = ?", [id]);

  return result.affectedRows > 0;
};

export default {
  findAll,
  findById,
  deletePermanently,
  findByCode,
  create,
  update,
  setActive,
  countUsage,
};
