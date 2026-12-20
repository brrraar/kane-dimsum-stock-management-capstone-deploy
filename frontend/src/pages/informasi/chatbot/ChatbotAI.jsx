import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiMessageCircle,
  FiSend,
  FiTrash2,
  FiPlus,
  FiClock,
  FiMenu,
  FiX,
} from "react-icons/fi";

import api from "../../../services/api";
import ActionModal from "../../../components/modals/ActionsModal";

const MODELS = [
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
  { id: "gpt-6-luna", label: "GPT-6 Luna" },
];

const formatDate = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function ChatbotAI() {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(null);

  const [question, setQuestion] = useState("");
  const [model, setModel] = useState("gemini-3.8-flash");

  const [isSending, setIsSending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingSession, setIsLoadingSession] = useState(false);

  // Sidebar
  const [showHistory, setShowHistory] = useState(true);

  // Hapus percakapan
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Action Modal
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "",
    showCancel: false,
  });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const hasConversation = messages.length > 0;

  // ==========================================
  // ACTION MODAL
  // ==========================================

  const closeActionModal = () => {
    setActionModal((previous) => ({
      ...previous,
      isOpen: false,
    }));

    setDeleteTarget(null);
  };

  const showActionModal = ({
    type = "info",
    title = "",
    message = "",
    confirmText = "Mengerti",
    showCancel = false,
  }) => {
    setActionModal({
      isOpen: true,
      type,
      title,
      message,
      confirmText,
      showCancel,
    });
  };

  // ==========================================
  // SCROLL OTOMATIS
  // ==========================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isSending]);

  // ==========================================
  // MENGAMBIL RIWAYAT PERCAKAPAN
  // ==========================================

  const fetchSessions = useCallback(async () => {
    try {
      const response = await api.get("/chat/sessions");

      setSessions(response.data?.data || []);
    } catch (error) {
      console.error("Gagal mengambil riwayat chat:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // ==========================================
  // SIDEBAR
  // ==========================================

  const toggleHistory = () => {
    setShowHistory((previous) => !previous);
  };

  const closeHistoryOnMobile = () => {
    setShowHistory(false);
  };

  // ==========================================
  // PERCAKAPAN BARU
  // ==========================================

  const handleNewChat = () => {
    if (isSending || isLoadingSession) return;

    setSessionId(null);
    setMessages([]);
    setQuestion("");

    // Tutup sidebar pada layar kecil
    setShowHistory(false);

    inputRef.current?.focus();
  };

  // ==========================================
  // MEMBUKA PERCAKAPAN SEBELUMNYA
  // ==========================================

  const handleOpenSession = async (id) => {
    if (isSending || isLoadingSession) return;

    try {
      setIsLoadingSession(true);
      setShowHistory(false);

      const response = await api.get(`/chat/sessions/${id}`);
      const conversation = response.data?.data;

      if (!conversation) {
        throw new Error("Data percakapan tidak ditemukan.");
      }

      setSessionId(conversation.id);

      setMessages(
        (conversation.messages || []).map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          model: message.model,
          intent: message.intent,
          latensi: message.latensi,
          biaya_usd: message.biaya_usd,
          created_at: message.created_at,
        })),
      );
    } catch (error) {
      console.error("Gagal membuka percakapan:", error);

      showActionModal({
        type: "error",
        title: "Gagal Membuka Percakapan",
        message:
          error.response?.data?.message ||
          "Terjadi kesalahan saat membuka riwayat percakapan.",
      });
    } finally {
      setIsLoadingSession(false);
      inputRef.current?.focus();
    }
  };

  // ==========================================
  // MEMBUKA MODAL HAPUS
  // ==========================================

  const handleDeleteSession = (id) => {
    if (deletingId !== null) return;

    setDeleteTarget(id);

    showActionModal({
      type: "confirm",
      title: "Hapus Percakapan?",
      message:
        "Apakah kamu yakin ingin menghapus percakapan ini? Riwayat yang dihapus tidak dapat dikembalikan.",
      confirmText: "Ya, Hapus",
      showCancel: true,
    });
  };

  // ==========================================
  // KONFIRMASI HAPUS PERCAKAPAN
  // ==========================================

  const confirmDeleteSession = async () => {
    if (deleteTarget === null || deletingId !== null) return;

    const targetId = deleteTarget;

    try {
      setDeletingId(targetId);

      await api.delete(`/chat/sessions/${targetId}`);

      setSessions((previous) =>
        previous.filter((session) => Number(session.id) !== Number(targetId)),
      );

      // Jika percakapan yang sedang dibuka dihapus
      if (Number(sessionId) === Number(targetId)) {
        setSessionId(null);
        setMessages([]);
        setQuestion("");
      }

      setDeletingId(null);
      setDeleteTarget(null);

      showActionModal({
        type: "success",
        title: "Berhasil!",
        message: "Percakapan berhasil dihapus.",
        confirmText: "Mengerti",
      });
    } catch (error) {
      console.error("Gagal menghapus percakapan:", error);

      setDeletingId(null);
      setDeleteTarget(null);

      showActionModal({
        type: "error",
        title: "Gagal Menghapus",
        message:
          error.response?.data?.message ||
          "Terjadi kesalahan saat menghapus percakapan.",
      });
    }
  };

  // ==========================================
  // MENGIRIM PERTANYAAN KE AI
  // ==========================================

  const handleSend = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isSending || isLoadingSession) {
      return;
    }

    const selectedModel = model;

    const userMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);

    setQuestion("");
    setIsSending(true);

    try {
      const payload = {
        pertanyaan: trimmedQuestion,
        model: selectedModel,
      };

      if (sessionId !== null) {
        payload.sessionId = sessionId;
      }

      const response = await api.post("/chat", payload, {
        timeout: 180000,
      });

      const data = response.data || {};

      if (data.sessionId !== undefined) {
        setSessionId(data.sessionId);
      }

      const botMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.jawaban || data.message || "Tidak ada respons.",
        model: selectedModel,
        intent: data.intent,
        latensi: data.latensi,
        biaya_usd: data.biaya_usd,
      };

      setMessages((previous) => [...previous, botMessage]);

      await fetchSessions();
    } catch (error) {
      console.error("Chat AI Error:", error);

      const errMsg =
        error.response?.data?.message ||
        "Layanan Chatbot AI sedang tidak tersedia. Pastikan backend dan AI service aktif.";

      setMessages((previous) => [
        ...previous,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: errMsg,
        },
      ]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  return (
    <>
      <div className="relative h-[calc(100vh-120px)] min-h-[550px] w-full overflow-hidden rounded-xl bg-app-card shadow-sm">
        <div className="flex h-full">
          {/* ================================== */}
          {/* SIDEBAR RIWAYAT */}
          {/* ================================== */}

          <aside
            className={`
              absolute inset-y-0 left-0 z-30
              flex w-[270px] flex-col
              overflow-hidden border-r border-app-border
              bg-app-card
              transition-[transform,opacity,width]
              duration-300 ease-in-out

              ${
                showHistory
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-full opacity-0"
              }

              md:relative md:inset-y-auto md:left-auto
              md:z-auto md:shrink-0 md:translate-x-0
              md:transition-[width,opacity]
              md:duration-300 md:ease-in-out

              ${
                showHistory
                  ? "md:w-[270px] md:opacity-100"
                  : "md:w-0 md:opacity-0"
              }
            `}
            aria-hidden={!showHistory}
          >
            {/* Wrapper agar konten tidak mengecil ketika sidebar ditutup */}
            <div className="flex h-full w-[270px] min-w-[270px] flex-col">
              {/* HEADER SIDEBAR */}
              <div className="flex shrink-0 items-center justify-between border-b border-app-border p-4">
                <div className="flex items-center gap-2">
                  <FiClock className="text-primary" size={18} />

                  <h3 className="text-sm font-semibold text-heading">
                    Riwayat Chat
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={toggleHistory}
                  aria-label="Tutup riwayat"
                  className="rounded-lg p-2 text-default transition hover:bg-primary-light hover:text-primary"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* TOMBOL CHAT BARU */}
              <div className="shrink-0 p-3">
                <button
                  type="button"
                  onClick={handleNewChat}
                  disabled={isSending || isLoadingSession}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  <FiPlus size={17} />
                  Percakapan Baru
                </button>
              </div>

              {/* DAFTAR RIWAYAT */}
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
                {isLoadingSessions ? (
                  <p className="py-5 text-center text-xs text-default">
                    Memuat riwayat...
                  </p>
                ) : sessions.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <FiMessageCircle size={25} className="text-default/50" />

                    <p className="mt-2 text-xs text-default">
                      Belum ada riwayat percakapan.
                    </p>
                  </div>
                ) : (
                  sessions.map((session) => {
                    const active = Number(sessionId) === Number(session.id);

                    return (
                      <div
                        key={session.id}
                        className={`
                          group flex items-center gap-2 rounded-lg
                          border px-2 py-2 transition
                          ${
                            active
                              ? "border-primary/30 bg-primary-light"
                              : "border-transparent hover:bg-app-bg"
                          }
                        `}
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenSession(session.id)}
                          disabled={isSending || isLoadingSession}
                          className="min-w-0 flex-1 text-left disabled:opacity-50"
                        >
                          <p className="truncate text-xs font-semibold text-heading">
                            {session.title || "Percakapan Baru"}
                          </p>

                          <p className="mt-1 text-[10px] text-default">
                            {formatDate(session.updated_at)}
                            {" · "}
                            {session.total_messages || 0} pesan
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id)}
                          disabled={
                            deletingId === session.id ||
                            isSending ||
                            isLoadingSession
                          }
                          title="Hapus percakapan"
                          aria-label="Hapus percakapan"
                          className="
                            shrink-0 rounded-md p-2
                            text-default opacity-100
                            transition hover:bg-red-50
                            hover:text-red-500
                            disabled:opacity-30
                            md:opacity-0
                            md:group-hover:opacity-100
                          "
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* FOOTER SIDEBAR */}
              <div className="shrink-0 border-t border-app-border p-3">
                <p className="text-center text-[10px] text-default">
                  Kane Dimsum AI Assistant
                </p>
              </div>
            </div>
          </aside>

          {/* ================================== */}
          {/* OVERLAY MOBILE */}
          {/* ================================== */}

          <button
            type="button"
            aria-label="Tutup riwayat"
            onClick={closeHistoryOnMobile}
            className={`
              absolute inset-0 z-20 bg-black/30
              transition-opacity duration-300
              md:hidden
              ${
                showHistory
                  ? "visible opacity-100"
                  : "invisible pointer-events-none opacity-0"
              }
            `}
          />

          {/* ================================== */}
          {/* MAIN CHAT */}
          {/* ================================== */}

          <main className="flex min-w-0 flex-1 flex-col">
            {/* HEADER */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-app-border px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                {/* TOGGLE SIDEBAR DESKTOP & MOBILE */}
                {!showHistory && (
                  <button
                    type="button"
                    onClick={toggleHistory}
                    title="Buka riwayat"
                    aria-label="Buka riwayat"
                    aria-expanded={showHistory}
                    className="
      rounded-lg p-2 text-default
      transition-colors duration-200
      hover:bg-primary-light hover:text-primary
      animate-in fade-in duration-200
    "
                  >
                    <FiMenu size={19} />
                  </button>
                )}

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <FiMessageCircle size={21} />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-heading">
                    Chatbot AI Kane Dimsum
                  </h2>

                  <p className="truncate text-xs text-default">
                    Asisten stok bahan baku, produk, pemesanan & SOP
                  </p>
                </div>
              </div>

              {/* MODEL SELECTOR */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="llm-model"
                  className="hidden text-xs font-medium text-default sm:block"
                >
                  Model:
                </label>

                <select
                  id="llm-model"
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  disabled={isSending}
                  className="
                    max-w-[145px] rounded-lg
                    border border-app-border bg-app-card
                    px-2 py-2 text-xs font-medium
                    text-heading outline-none
                    focus:border-primary
                  "
                >
                  {MODELS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>

                {hasConversation && (
                  <button
                    type="button"
                    onClick={handleNewChat}
                    disabled={isSending || isLoadingSession}
                    title="Percakapan baru"
                    className="
                      rounded-lg p-2 text-default
                      transition hover:bg-primary-light
                      hover:text-primary disabled:opacity-40
                    "
                  >
                    <FiPlus size={18} />
                  </button>
                )}
              </div>
            </div>

            {/* ================================== */}
            {/* ISI CHAT */}
            {/* ================================== */}

            <div className="flex min-h-0 flex-1 flex-col">
              {isLoadingSession ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-sm text-default">Memuat percakapan...</p>
                </div>
              ) : !hasConversation ? (
                /* EMPTY STATE */
                <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                    <FiMessageCircle size={42} strokeWidth={2.2} />
                  </div>

                  <h1 className="mt-5 text-base font-bold text-primary sm:text-lg">
                    Halo! Ada yang bisa saya bantu?
                  </h1>

                  <p className="mt-2 max-w-md text-xs leading-relaxed text-default">
                    Tanyakan kondisi stok bahan baku, harga produk, cara
                    pemesanan, atau penanganan keluhan Kane Dimsum.
                  </p>
                </div>
              ) : (
                /* CONVERSATION */
                <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4 sm:px-5">
                  {messages.map((message) => {
                    const isUser = message.role === "user";

                    return (
                      <div
                        key={message.id}
                        className={`
                          flex w-full items-start gap-3
                          ${isUser ? "justify-end" : "justify-start"}
                        `}
                      >
                        {!isUser && (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:h-10 sm:w-10">
                            <FiMessageCircle size={21} />
                          </div>
                        )}

                        <div
                          className={`
                            max-w-[88%] rounded-xl px-4 py-3
                            text-sm leading-relaxed shadow-sm
                            sm:max-w-[75%]
                            ${
                              isUser
                                ? "rounded-tr-sm bg-primary text-white"
                                : "rounded-tl-sm border border-app-border bg-app-card text-heading"
                            }
                          `}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {message.content}
                          </p>

                          {!isUser && message.intent && (
                            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] text-default">
                              <span className="rounded bg-app-bg px-1.5 py-0.5">
                                intent: {message.intent}
                              </span>

                              {message.model && (
                                <span className="rounded bg-app-bg px-1.5 py-0.5">
                                  {message.model}
                                </span>
                              )}

                              {message.latensi !== undefined &&
                                message.latensi !== null && (
                                  <span className="rounded bg-app-bg px-1.5 py-0.5">
                                    {message.latensi}s
                                  </span>
                                )}

                              {message.biaya_usd !== undefined &&
                                message.biaya_usd !== null && (
                                  <span className="rounded bg-app-bg px-1.5 py-0.5">
                                    ${Number(message.biaya_usd).toFixed(6)}
                                  </span>
                                )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* LOADING */}
                  {isSending && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:h-10 sm:w-10">
                        <FiMessageCircle size={21} />
                      </div>

                      <div className="rounded-xl rounded-tl-sm border border-app-border bg-app-bg px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />

                          <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />

                          <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* ================================== */}
            {/* INPUT */}
            {/* ================================== */}

            <form
              onSubmit={handleSend}
              className="shrink-0 border-t border-app-border p-3 sm:p-4"
            >
              <div
                className="
                flex items-center gap-2 rounded-lg
                border border-app-border bg-app-card
                px-3 transition
                focus-within:border-primary
                focus-within:ring-2
                focus-within:ring-primary-light
              "
              >
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={500}
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Tanya seputar stok bahan baku, produk, atau SOP..."
                  disabled={isSending || isLoadingSession}
                  className="
                    w-full min-w-0 bg-transparent py-3
                    text-sm text-heading outline-none
                    placeholder:text-default/80
                    disabled:opacity-60
                  "
                />

                <button
                  type="submit"
                  disabled={!question.trim() || isSending || isLoadingSession}
                  aria-label="Kirim pesan"
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-primary text-white
                    transition hover:opacity-90
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <FiSend size={18} />
                </button>
              </div>

              {hasConversation && (
                <p className="mt-2 text-center text-[10px] text-default">
                  Chatbot AI Kane Dimsum ·{" "}
                  {MODELS.find((item) => item.id === model)?.label}
                </p>
              )}
            </form>
          </main>
        </div>
      </div>

      {/* ================================== */}
      {/* ACTION MODAL */}
      {/* ================================== */}

      <ActionModal
        isOpen={actionModal.isOpen}
        type={actionModal.type}
        title={actionModal.title}
        message={actionModal.message}
        confirmText={actionModal.confirmText}
        showCancel={actionModal.showCancel}
        onConfirm={
          actionModal.type === "confirm"
            ? confirmDeleteSession
            : closeActionModal
        }
        onCancel={closeActionModal}
      />
    </>
  );
}
