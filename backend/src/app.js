import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";

import healthRoutes from "./routes/health.routes.js";
import materialRoutes from "./routes/materialRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import stockInRoutes from "./routes/stockInRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import stockOutRoutes from "./routes/stockOutRoutes.js";
import stockOpnameRoutes from "./routes/stockOpnameRoutes.js";
import stockHistoryRoutes from "./routes/stockHistoryRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import forecastRoutes from "./routes/forecastRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API Kane Dimsum Stock Management",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/materials", authMiddleware, materialRoutes);
app.use("/api/inventory", authMiddleware, inventoryRoutes);
app.use("/api/stock-in", authMiddleware, stockInRoutes);
app.use("/api/stock-out", authMiddleware, stockOutRoutes);
app.use("/api/stock-opname", authMiddleware, stockOpnameRoutes);
app.use("/api/stock-history", authMiddleware, stockHistoryRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/forecast", authMiddleware, forecastRoutes);
app.use("/api/chat", authMiddleware, chatRoutes);
app.use("/api/notifications", authMiddleware, notificationRoutes);

app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.statusCode || error.status || 500;

  const isClientError = statusCode >= 400 && statusCode < 500;

  return res.status(statusCode).json({
    success: false,
    message: isClientError ? error.message : "Terjadi kesalahan pada server.",
  });
});

export default app;
