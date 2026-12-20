import { FiArrowLeft, FiX, FiCheckCircle, FiAlertCircle } from "react-icons/fi";

export function OpnamePage({
  title,
  onBack,
  children,
  maxWidth = "max-w-none",
}) {
  return (
    <div className="w-full min-w-0 max-w-none overflow-hidden rounded-xl border border-app-border bg-app-card shadow-sm">
      <header className="flex w-full items-center gap-3 bg-primary px-4 py-4 text-white sm:px-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="shrink-0 rounded-lg p-1 transition hover:bg-white/15"
        >
          <FiArrowLeft size={21} />
        </button>

        <h1 className="min-w-0 text-base font-semibold sm:text-lg">{title}</h1>
      </header>

      <div className={`w-full min-w-0 ${maxWidth} p-3 sm:p-4 lg:p-6`}>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-heading">
        {label} {required && <span className="text-primary">*</span>}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-lg border border-app-border bg-app-card px-3 py-2.5 text-sm text-heading outline-none transition placeholder:text-default/60 focus:border-primary focus:ring-2 focus:ring-primary-light";

export function OpnameButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
}) {
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-hover",
    success: "bg-green-700 text-white hover:bg-green-800",
    secondary:
      "border border-app-border bg-app-card text-default hover:bg-app-bg",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant] || variants.primary}`}
    >
      {children}
    </button>
  );
}

export function ResultBadge({ difference }) {
  const matches = Number(difference) === 0;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${
        matches
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-red-200 bg-red-50 text-primary"
      }`}
    >
      {matches ? <FiCheckCircle size={13} /> : <FiAlertCircle size={13} />}
      {matches ? "Sesuai" : "Selisih"}
    </span>
  );
}

export function ModalConfirm({ open, title, message, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-app-card p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-heading">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-default">
              {message}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-lg p-1 text-default hover:bg-app-bg"
          >
            <FiX size={19} />
          </button>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <OpnameButton variant="secondary" onClick={onCancel}>
            Batal
          </OpnameButton>
          <OpnameButton variant="success" onClick={onConfirm}>
            Simpan
          </OpnameButton>
        </div>
      </div>
    </div>
  );
}
