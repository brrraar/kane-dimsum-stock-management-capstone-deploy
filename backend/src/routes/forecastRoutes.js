import { Router } from "express";
import forecastController from "../controllers/forecastController.js";

const router = Router();

// GET /api/forecast
router.get("/", forecastController.getAll);

export default router;
