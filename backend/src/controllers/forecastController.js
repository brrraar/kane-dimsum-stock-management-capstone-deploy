import forecastModel from "../models/forecastModel.js";

const forecastController = {
  async getAll(req, res) {
    try {
      const result = await forecastModel.getAll();

      return res.status(200).json({
        success: true,
        message: "Data prediksi penjualan berhasil diambil.",
        data: result,
      });
    } catch (error) {
      console.error("Forecast Controller Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data prediksi penjualan.",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  },
};

export default forecastController;
