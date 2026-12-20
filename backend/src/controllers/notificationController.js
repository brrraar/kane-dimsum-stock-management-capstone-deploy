import notificationModel from "../models/notificationModel.js";

const notificationController = {
  async getAll(req, res, next) {
    try {
      const data = await notificationModel.getAll(req.user.id);

      return res.status(200).json({
        success: true,
        message: "Notifikasi berhasil diambil.",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      const { key } = req.params;

      if (!key || key.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Kunci notifikasi tidak valid.",
        });
      }

      await notificationModel.markAsRead(req.user.id, key);

      return res.status(200).json({
        success: true,
        message: "Notifikasi berhasil ditandai dibaca.",
      });
    } catch (error) {
      next(error);
    }
  },

  async markAllAsRead(req, res, next) {
    try {
      await notificationModel.markAllAsRead(req.user.id);

      return res.status(200).json({
        success: true,
        message: "Semua notifikasi berhasil ditandai dibaca.",
      });
    } catch (error) {
      next(error);
    }
  },
};

export default notificationController;
