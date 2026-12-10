import React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { GLOBAL_TOAST_EVENT, type GlobalToastTone } from "./toastEvents";

type ToastMessage = {
  id: number;
  message: string;
  tone: GlobalToastTone;
};

let nextToastId = 0;

export default function GlobalToast() {
  const [toast, setToast] = React.useState<ToastMessage | null>(null);

  React.useEffect(() => {
    const handleToast = (event: Event) => {
      const { message, tone } = (event as CustomEvent<{
        message: string;
        tone: GlobalToastTone;
      }>).detail;
      setToast({ id: ++nextToastId, message, tone });
    };

    window.addEventListener(GLOBAL_TOAST_EVENT, handleToast);
    return () => window.removeEventListener(GLOBAL_TOAST_EVENT, handleToast);
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const timeoutId = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  if (!toast) return null;

  const Icon = toast.tone === "success"
    ? CheckCircle2
    : toast.tone === "error"
      ? AlertCircle
      : Info;
  const toneClass = toast.tone === "success"
    ? "bg-green-600"
    : toast.tone === "error"
      ? "bg-red-500"
      : "bg-blue-600";

  return (
    <div
      key={toast.id}
      role={toast.tone === "error" ? "alert" : "status"}
      aria-live={toast.tone === "error" ? "assertive" : "polite"}
      className={`fixed left-1/2 top-5 z-[200] flex w-fit max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-xl ${toneClass}`}
    >
      <Icon size={18} className="shrink-0" />
      <span className="min-w-0 break-words">{toast.message}</span>
    </div>
  );
}
