import express from "express";
import rateLimit from "express-rate-limit";
import authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { loginSchema } from "../validations/authValidation.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login. Coba lagi dalam 1 menit.",
  },
});

router.post("/login", loginLimiter, validate(loginSchema), authController.login);
router.get("/me", authMiddleware, authController.me);
router.post("/logout", authController.logout);

export default router;
