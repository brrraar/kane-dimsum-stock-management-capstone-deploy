import express from "express";
import stockOutController from "../controllers/stockOutController.js";
import validate from "../middleware/validate.js";
import { stockOutSchema } from "../validations/stockOutValidation.js";
import { materialIdSchema } from "../validations/materialValidation.js";

const router = express.Router();

router.get("/", stockOutController.getAll);
router.get("/available-batches", stockOutController.getAvailableBatches);
router.get("/:id", validate(materialIdSchema, "params"), stockOutController.getById);
router.post("/", validate(stockOutSchema), stockOutController.create);

export default router;
