import db from "../config/database.js";

export const checkHealth = async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "Backend Kane Dimsum berjalan dan database MySQL terhubung.",
      database: "connected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Koneksi database gagal.",
      database: "disconnected",
    });
  }
};
