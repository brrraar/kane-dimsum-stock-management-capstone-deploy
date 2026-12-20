import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data prediksi bulanan di dalam backend
const MONTHLY_DATA_PATH = path.resolve(
  __dirname,
  "../../data/forecasting_data.json",
);

// Data prediksi harian di luar backend
const DAILY_DATA_PATH = path.resolve(
  __dirname,
  "../../../ai-service/data/processed/forecast.json",
);

const readJsonFile = async (filePath) => {
  const content = await fs.readFile(filePath, "utf-8");
  return JSON.parse(content);
};

const forecastModel = {
  async getAll() {
    // Baca data bulanan dan harian
    const monthlyData = await readJsonFile(MONTHLY_DATA_PATH);
    const dailyData = await readJsonFile(DAILY_DATA_PATH);

    if (!Array.isArray(monthlyData)) {
      throw new Error("Format data prediksi bulanan harus berupa array.");
    }

    // Kelompokkan data berdasarkan nama produk
    const groupedProducts = {};

    monthlyData.forEach((item) => {
      const productName = item["Nama Barang"];

      if (!productName) return;

      if (!groupedProducts[productName]) {
        groupedProducts[productName] = {
          name: productName,
          data: [],
          actual: 0,
          prediction: 0,
        };
      }

      const record = {
        year: Number(item.Tahun),
        month: Number(item.Bulan),
        quantity: Number(item.Jumlah_Terjual) || 0,
        type: item.Jenis,
        period: item.Periode,
      };

      groupedProducts[productName].data.push(record);

      if (item.Jenis === "Aktual") {
        groupedProducts[productName].actual += record.quantity;
      } else if (item.Jenis === "Prediksi") {
        groupedProducts[productName].prediction += record.quantity;
      }
    });

    const products = Object.values(groupedProducts).map((product) => ({
      ...product,
      data: product.data.sort((a, b) => a.year - b.year || a.month - b.month),
    }));

    const summary = {
      totalProducts: products.length,
      totalActual: products.reduce(
        (total, product) => total + product.actual,
        0,
      ),
      totalPrediction: products.reduce(
        (total, product) => total + product.prediction,
        0,
      ),
    };

    // Validasi data prediksi harian
    if (!Array.isArray(dailyData.prediksi)) {
      throw new Error("Format data prediksi harian tidak valid.");
    }

    return {
      products,
      summary,
      daily: {
        model: dailyData.model,
        sarimaOrder: dailyData.sarima_order,
        dataSampai: dailyData.data_sampai,
        metrics: dailyData.metrik,
        comparison: dailyData.perbandingan,
        predictions: dailyData.prediksi.map((item) => ({
          date: item.tanggal,
          quantity: Number(item.pcs) || 0,
        })),
      },
    };
  },
};

export default forecastModel;
