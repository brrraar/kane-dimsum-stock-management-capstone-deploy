import express from "express";
import stockInController from "../controllers/stockInController.js";
import validate from "../middleware/validate.js";
import { stockInSchema } from "../validations/stockInValidation.js";

const router = express.Router();

router.get("/", stockInController.getAll);
router.post("/", validate(stockInSchema), stockInController.create);

export default router;
