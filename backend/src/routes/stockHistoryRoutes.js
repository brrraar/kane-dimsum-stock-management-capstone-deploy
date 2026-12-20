import express from "express";
import stockHistoryController from "../controllers/stockHistoryController.js";

const router = express.Router();

router.get("/", stockHistoryController.getAll);

export default router;
