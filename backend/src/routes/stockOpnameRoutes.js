import express from "express";
import stockOpnameController from "../controllers/stockOpnameController.js";
import validate from "../middleware/validate.js";
import {
  stockOpnameCreateSchema,
  stockOpnameIdSchema,
  stockOpnameDetailsSchema,
  stockOpnameConfirmSchema,
} from "../validations/stockOpnameValidation.js";

const router = express.Router();

router.get("/", stockOpnameController.getAll);
router.get("/:id/available-batches", validate(stockOpnameIdSchema, "params"), stockOpnameController.getAvailableBatches);
router.get("/:id", validate(stockOpnameIdSchema, "params"), stockOpnameController.getById);

router.post("/", validate(stockOpnameCreateSchema), stockOpnameController.create);
router.put("/:id/details", validate(stockOpnameIdSchema, "params"), validate(stockOpnameDetailsSchema), stockOpnameController.updateDetails);
router.post("/:id/confirm", validate(stockOpnameIdSchema, "params"), validate(stockOpnameConfirmSchema), stockOpnameController.confirm);
router.delete("/:id", validate(stockOpnameIdSchema, "params"), stockOpnameController.cancel);

export default router;
