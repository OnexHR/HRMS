import React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, X } from "lucide-react";

type ConfirmationModalProps = {
  eyebrow: string;
  subtitle?: string;
  message: React.ReactNode;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  icon?: React.ElementType;
  danger?: boolean;
  title?: string;
  showCancel?: boolean;
};

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  eyebrow,
  subtitle,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
  icon: Icon = AlertTriangle,
  danger = true,
  title = "Are you sure?",
  showCancel = true,
}) => {
  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel]);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <Icon size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">{eyebrow}</p>
              <h2 id="confirmation-modal-title" className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                {title}
              </h2>
              {subtitle && <p className="mt-1 text-sm font-medium text-blue-100">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onCancel}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>

        <div className="bg-[#F5F7FF] p-4 sm:p-6">
          <div className={`flex items-start gap-3 rounded-2xl border bg-white p-4 ${danger ? "border-red-100" : "border-blue-100"}`}>
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${danger ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-700"}`}>
              {danger ? <Icon size={19} /> : <Info size={19} />}
            </span>
            <p className="pt-1 text-sm leading-6 text-slate-600">{message}</p>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            {showCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={onConfirm}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition ${
                danger ? "bg-red-600 hover:bg-red-700" : "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] hover:brightness-110"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
};

export default ConfirmationModal;
