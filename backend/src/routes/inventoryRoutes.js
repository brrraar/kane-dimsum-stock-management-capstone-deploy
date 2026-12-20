import express from "express";
import inventoryController from "../controllers/inventoryController.js";

const router = express.Router();

router.get("/", inventoryController.getAll);
router.get("/:id", inventoryController.getById);

export default router;
