import express from "express";
import reportController from "../controllers/reportController.js";

const router = express.Router();

router.get("/monthly", reportController.getMonthlyReport);

export default router;
