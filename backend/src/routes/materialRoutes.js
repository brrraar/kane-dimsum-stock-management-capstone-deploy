import express from "express";
import materialController from "../controllers/materialController.js";
import uploadMaterial from "../middleware/uploadMaterial.js";
import validate from "../middleware/validate.js";
import { materialSchema, materialIdSchema } from "../validations/materialValidation.js";

const router = express.Router();

router.get("/", materialController.getAllMaterials);
router.get("/:id", validate(materialIdSchema, "params"), materialController.getMaterialById);

router.post(
  "/",
  uploadMaterial.single("image"),
  validate(materialSchema),
  materialController.createMaterial,
);

router.put(
  "/:id",
  validate(materialIdSchema, "params"),
  uploadMaterial.single("image"),
  validate(materialSchema),
  materialController.updateMaterial,
);

router.patch("/:id/restore", validate(materialIdSchema, "params"), materialController.restoreMaterial);
router.delete("/:id", validate(materialIdSchema, "params"), materialController.deleteMaterial);
router.delete("/:id/permanent", validate(materialIdSchema, "params"), materialController.deleteMaterialPermanently);

export default router;
