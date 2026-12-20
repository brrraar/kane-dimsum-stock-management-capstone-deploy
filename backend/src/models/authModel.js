import db from "../config/database.js";

const authModel = {
  async findByUsername(username) {
    const [rows] = await db.execute(
      `SELECT id, name, username, password, is_active
       FROM users
       WHERE username = ?
       LIMIT 1`,
      [username],
    );

    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await db.execute(
      `SELECT id, name, username, is_active
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [id],
    );

    return rows[0] || null;
  },
};

export default authModel;
