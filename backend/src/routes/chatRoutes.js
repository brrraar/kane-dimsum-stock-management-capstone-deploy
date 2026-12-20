import express from "express";
import chatController from "../controllers/chatController.js";

const router = express.Router();

// Daftar seluruh percakapan
router.get("/sessions", chatController.getSessions);

// Detail percakapan beserta seluruh pesannya
router.get("/sessions/:id", chatController.getSession);

// Hapus percakapan
router.delete("/sessions/:id", chatController.deleteSession);

// Kirim pertanyaan atau lanjutkan percakapan
router.post("/", chatController.chat);

export default router;
