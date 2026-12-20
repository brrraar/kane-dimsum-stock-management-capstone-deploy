import express from "express";
import notificationController from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", notificationController.getAll);
router.patch("/:key/read", notificationController.markAsRead);
router.post("/read-all", notificationController.markAllAsRead);

export default router;
