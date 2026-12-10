import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, X } from "lucide-react";

type MeetingDialogProps = {
  open: boolean;
  onClose: () => void;
  children?: ReactNode;
  onCreated?: () => void | Promise<void>;
  scope?: "employee" | "manager";
};

export default function MeetingDialog({
  open,
  onClose,
  children,
  scope,
}: MeetingDialogProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose, open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="meeting-dialog-title"
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <CalendarDays size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                {scope === "manager" ? "Manager workspace" : "Employee workspace"}
              </p>
              <h2 id="meeting-dialog-title" className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                Schedule a meeting
              </h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close meeting dialog"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>
        {children && <div className="min-h-0 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">{children}</div>}
      </section>
    </div>,
    document.body,
  );
}
