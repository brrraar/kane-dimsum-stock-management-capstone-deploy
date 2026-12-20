import express from "express";
import dashboardController from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/filters", dashboardController.getFilters);
router.get("/", dashboardController.getDashboard);

export default router;