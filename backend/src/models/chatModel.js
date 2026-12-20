import db from "../config/database.js";

const chatModel = {
  // Mengambil seluruh daftar percakapan
  async findAllSessions() {
    const [rows] = await db.execute(`
      SELECT
        cs.id,
        cs.title,
        cs.created_at,
        cs.updated_at,
        COUNT(cm.id) AS total_messages
      FROM chat_sessions cs
      LEFT JOIN chat_messages cm ON cm.session_id = cs.id
      GROUP BY cs.id
      ORDER BY cs.updated_at DESC, cs.id DESC
    `);

    return rows;
  },

  // Mengambil satu percakapan
  async findSessionById(sessionId) {
    const [rows] = await db.execute(
      `SELECT id, title, created_at, updated_at
       FROM chat_sessions
       WHERE id = ?
       LIMIT 1`,
      [sessionId],
    );

    return rows[0] || null;
  },

  // Mengambil pesan dalam percakapan
  async findMessagesBySessionId(sessionId) {
    const [rows] = await db.execute(
      `SELECT
        id,
        role,
        content,
        model,
        intent,
        latensi,
        biaya_usd,
        created_at
       FROM chat_messages
       WHERE session_id = ?
       ORDER BY created_at ASC, id ASC`,
      [sessionId],
    );

    return rows;
  },

  // Menyimpan percakapan baru dan kedua pesan secara atomik
  async createConversation({
    title,
    question,
    answer,
    model,
    intent,
    latensi,
    biaya_usd,
  }) {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [sessionResult] = await connection.execute(
        `INSERT INTO chat_sessions (title) VALUES (?)`,
        [title],
      );

      const sessionId = sessionResult.insertId;

      await connection.execute(
        `INSERT INTO chat_messages
          (session_id, role, content)
         VALUES (?, 'user', ?)`,
        [sessionId, question],
      );

      await connection.execute(
        `INSERT INTO chat_messages
          (session_id, role, content, model, intent, latensi, biaya_usd)
         VALUES (?, 'assistant', ?, ?, ?, ?, ?)`,
        [
          sessionId,
          answer,
          model,
          intent || null,
          latensi ?? null,
          biaya_usd ?? null,
        ],
      );

      await connection.commit();

      return sessionId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Menyimpan pesan lanjutan ke percakapan yang sudah ada
  async addMessages({
    sessionId,
    question,
    answer,
    model,
    intent,
    latensi,
    biaya_usd,
  }) {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      await connection.execute(
        `INSERT INTO chat_messages
          (session_id, role, content)
         VALUES (?, 'user', ?)`,
        [sessionId, question],
      );

      await connection.execute(
        `INSERT INTO chat_messages
          (session_id, role, content, model, intent, latensi, biaya_usd)
         VALUES (?, 'assistant', ?, ?, ?, ?, ?)`,
        [
          sessionId,
          answer,
          model,
          intent || null,
          latensi ?? null,
          biaya_usd ?? null,
        ],
      );

      await connection.execute(
        `UPDATE chat_sessions
         SET updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [sessionId],
      );

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Menghapus percakapan
  async deleteSession(sessionId) {
    const [result] = await db.execute(
      `DELETE FROM chat_sessions WHERE id = ?`,
      [sessionId],
    );

    return result.affectedRows > 0;
  },
};

export default chatModel;
