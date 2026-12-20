import { ambilStok, panggilAI } from "../services/aiService.js";
import chatModel from "../models/chatModel.js";

const chatController = {
  // POST /api/chat
  async chat(req, res) {
    try {
      const {
        pertanyaan,
        model = "gemini-3.8-flash",
        sessionId,
      } = req.body || {};

      if (!pertanyaan || typeof pertanyaan !== "string" || !pertanyaan.trim()) {
        return res.status(400).json({
          success: false,
          message: "Pertanyaan tidak boleh kosong.",
        });
      }

      const question = pertanyaan.trim().slice(0, 500);

      if (!["gemini-3.8-flash", "gpt-6-luna"].includes(model)) {
        return res.status(400).json({
          success: false,
          message: "Model AI tidak dikenal.",
        });
      }

      // Jika sessionId dikirim, pastikan percakapannya tersedia
      if (sessionId !== undefined && sessionId !== null) {
        if (
          !Number.isSafeInteger(Number(sessionId)) ||
          Number(sessionId) <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: "ID percakapan tidak valid.",
          });
        }

        const existingSession = await chatModel.findSessionById(
          Number(sessionId),
        );

        if (!existingSession) {
          return res.status(404).json({
            success: false,
            message: "Percakapan tidak ditemukan.",
          });
        }
      }

      // Ambil data stok dari database
      const { stok, batches, riwayat } = await ambilStok();

      // Ambil konteks percakapan sebelumnya
      let percakapan = [];

      if (sessionId !== undefined && sessionId !== null) {
        const previousMessages = await chatModel.findMessagesBySessionId(
          Number(sessionId),
        );

        // Maksimal 10 pesan terakhir
        percakapan = previousMessages.slice(-10).map((message) => ({
          role: message.role,
          content: message.content,
        }));
      }

      // Panggil AI Service yang sudah ada
      const result = await panggilAI("/chat", {
        method: "POST",
        body: JSON.stringify({
          pertanyaan: question,
          model,
          stok,
          batches,
          riwayat,
          percakapan,
        }),
      });
      
      const answer = result.jawaban || result.message || "Tidak ada respons.";

      let activeSessionId;

      // Percakapan baru
      if (sessionId === undefined || sessionId === null) {
        const title =
          question.length > 70 ? `${question.slice(0, 67)}...` : question;

        activeSessionId = await chatModel.createConversation({
          title,
          question,
          answer,
          model,
          intent: result.intent,
          latensi: result.latensi,
          biaya_usd: result.biaya_usd,
        });
      } else {
        // Percakapan lama
        activeSessionId = Number(sessionId);

        await chatModel.addMessages({
          sessionId: activeSessionId,
          question,
          answer,
          model,
          intent: result.intent,
          latensi: result.latensi,
          biaya_usd: result.biaya_usd,
        });
      }

      return res.status(200).json({
        success: true,
        sessionId: activeSessionId,
        ...result,
      });
    } catch (error) {
      console.error("Chat AI Error:", error);

      return res.status(502).json({
        success: false,
        message: "Chatbot AI sedang tidak tersedia.",
      });
    }
  },

  // GET /api/chat/sessions
  async getSessions(req, res) {
    try {
      const sessions = await chatModel.findAllSessions();

      return res.status(200).json({
        success: true,
        data: sessions,
      });
    } catch (error) {
      console.error("Get Chat Sessions Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal mengambil daftar percakapan.",
      });
    }
  },

  // GET /api/chat/sessions/:id
  async getSession(req, res) {
    try {
      const sessionId = Number(req.params.id);

      if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID percakapan tidak valid.",
        });
      }

      const session = await chatModel.findSessionById(sessionId);

      if (!session) {
        return res.status(404).json({
          success: false,
          message: "Percakapan tidak ditemukan.",
        });
      }

      const messages = await chatModel.findMessagesBySessionId(sessionId);

      return res.status(200).json({
        success: true,
        data: {
          ...session,
          messages,
        },
      });
    } catch (error) {
      console.error("Get Chat Session Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal mengambil percakapan.",
      });
    }
  },

  // DELETE /api/chat/sessions/:id
  async deleteSession(req, res) {
    try {
      const sessionId = Number(req.params.id);

      if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
        return res.status(400).json({
          success: false,
          message: "ID percakapan tidak valid.",
        });
      }

      const deleted = await chatModel.deleteSession(sessionId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Percakapan tidak ditemukan.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Percakapan berhasil dihapus.",
      });
    } catch (error) {
      console.error("Delete Chat Session Error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal menghapus percakapan.",
      });
    }
  },
};

export default chatController;
