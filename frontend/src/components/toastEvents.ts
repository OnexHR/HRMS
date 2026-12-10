export type GlobalToastTone = "success" | "error" | "info";

export const GLOBAL_TOAST_EVENT = "hrms:global-toast";

export function showGlobalToast(message: string, tone: GlobalToastTone = "success") {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) return;

  window.dispatchEvent(
    new CustomEvent(GLOBAL_TOAST_EVENT, {
      detail: { message: trimmedMessage, tone },
    }),
  );
}
