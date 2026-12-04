import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  CircleAlert,
  CheckCircle,
  Heart,
  MessageSquare,
  Send,
  UserRound,
  X,
} from "lucide-react";
import {
  updateAppreciation,
  type AppreciationRecord,
} from "../../lib/engagementStore";

type AppreciationDetailsModalProps = {
  record: AppreciationRecord;
  onClose: () => void;
  canRespond?: boolean;
  onRecordUpdated?: (record: AppreciationRecord) => void;
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const AppreciationDetailsModal: React.FC<AppreciationDetailsModalProps> = ({
  record,
  onClose,
  canRespond = false,
  onRecordUpdated,
}) => {
  const [replyDraft, setReplyDraft] = useState(record.replyText ?? "");
  const [replySendingLock, setReplySendingLock] = useState(false);
  const [overlayNotice, setOverlayNotice] = useState<{
    type: "success" | "error";
    text: string;
    durationMs?: number;
    icon?: "heart" | "check";
  } | null>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  useEffect(() => {
    if (!overlayNotice) return;
    const timeoutId = window.setTimeout(() => {
      setOverlayNotice(null);
    }, overlayNotice.durationMs ?? 3000);
    return () => window.clearTimeout(timeoutId);
  }, [overlayNotice]);

  useEffect(() => {
    if (!replySendingLock) return;
    const timeoutId = window.setTimeout(() => setReplySendingLock(false), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [replySendingLock]);

  const handleLike = () => {
    try {
      const likedAt = record.likedAt ? null : new Date().toISOString();
      const updated = updateAppreciation(record.id, { likedAt });
      onRecordUpdated?.(updated);
      setOverlayNotice(
        likedAt
          ? {
              type: "success",
              text: "You liked the appreciation",
              durationMs: 1000,
              icon: "heart",
            }
          : null,
      );
    } catch (error) {
      setOverlayNotice({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not update this appreciation.",
      });
    }
  };

  const handleReply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (replySendingLock) return;
    if (!replyDraft.trim()) {
      setOverlayNotice({ type: "error", text: "Write a reply before sending." });
      return;
    }
    try {
      const updated = updateAppreciation(record.id, {
        replyText: replyDraft.trim(),
        repliedAt: new Date().toISOString(),
      });
      onRecordUpdated?.(updated);
      setReplyDraft("");
      setReplySendingLock(true);
      setOverlayNotice({
        type: "success",
        text: "Reply sent successfully",
        icon: "check",
      });
    } catch (error) {
      setOverlayNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Could not save your reply.",
      });
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="appreciation-details-title"
        className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <Heart size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                {canRespond ? "Received appreciation" : "Appreciation record"}
              </p>
              <h2
                id="appreciation-details-title"
                className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                {record.reason}
              </h2>
              <p className="mt-1 text-sm font-medium text-blue-100">
                From {record.senderName} · {formatDateTime(record.createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close appreciation details"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [
                "Recipient",
                `${record.recipientName} · ${record.recipientEmployeeCode}`,
              ],
              ["Department", record.recipientDepartment || "—"],
              ["Role", record.recipientDesignation || record.recipientType],
              ["Sent by", `${record.senderName} · ${record.senderRole}`],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-1.5 break-words text-sm font-bold text-[#14226B]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
              <UserRound size={16} className="text-rose-600" />
              Appreciation reason
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {record.reason}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
              <MessageSquare size={16} className="text-blue-600" />
              Greeting message
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {record.message}
            </p>
          </div>

          {canRespond ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form
                onSubmit={handleReply}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-blue-100 bg-white p-2 shadow-sm"
              >
                <label htmlFor="appreciation-reply" className="sr-only">
                  Reply to appreciation
                </label>
                <input
                  id="appreciation-reply"
                  name="appreciation-reply"
                  type="text"
                  value={replyDraft}
                  onChange={(event) => setReplyDraft(event.target.value)}
                  autoComplete="off"
                  maxLength={500}
                  placeholder="Reply"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="submit"
                  disabled={replySendingLock}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #0B1F4D 0%, #1D5BFF 100%)",
                  }}
                >
                  <Send size={14} />
                  Send
                </button>
              </form>

              <button
                type="button"
                aria-label={record.likedAt ? "Remove love" : "Send love"}
                title={record.likedAt ? "Remove love" : "Send love"}
                aria-pressed={Boolean(record.likedAt)}
                onClick={handleLike}
                className={`grid h-10 w-10 shrink-0 place-items-center self-end rounded-full border transition sm:self-auto ${
                  record.likedAt
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                }`}
              >
                <Heart
                  size={18}
                  className={record.likedAt ? "fill-rose-500 text-rose-500" : ""}
                />
              </button>
            </div>
          ) : (record.likedAt || record.replyText) ? (
            <div className="space-y-3">
              {record.likedAt && (
                <p className="flex items-center gap-1.5 text-sm font-semibold text-rose-700">
                  <Heart size={16} className="fill-rose-500 text-rose-500" />
                  Liked by {record.recipientName}
                  <span className="font-normal text-slate-500">
                    · {formatDateTime(record.likedAt)}
                  </span>
                </p>
              )}
              {record.replyText && (
                <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                    Replied by {record.recipientName}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {record.replyText}
                  </p>
                  {record.repliedAt && (
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDateTime(record.repliedAt)}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : null}

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CalendarDays size={14} />
            {canRespond
              ? "This appreciation remains in your history after the 24-hour feed expires."
              : "Recent recipient activity and the full appreciation history are shown here."}
          </div>
        </div>

        {overlayNotice && (
          <div
            role={overlayNotice.type === "success" ? "status" : "alert"}
            className="absolute inset-0 z-20 grid place-items-center bg-slate-950/15 p-4"
          >
            <div
              className={`flex items-center gap-3 rounded-2xl border bg-white px-6 py-5 shadow-xl ${
                overlayNotice.type === "success"
                  ? "border-emerald-100 text-emerald-700"
                  : "border-rose-100 text-rose-700"
              }`}
            >
              {overlayNotice.type === "success" && overlayNotice.icon === "heart" ? (
                <Heart size={24} className="shrink-0 fill-rose-500 text-rose-500" />
              ) : overlayNotice.type === "success" ? (
                <CheckCircle size={24} className="shrink-0 text-emerald-600" />
              ) : (
                <CircleAlert size={24} className="shrink-0 text-rose-600" />
              )}
              <span className="font-semibold">{overlayNotice.text}</span>
            </div>
          </div>
        )}
      </section>
    </div>,
    document.body,
  );
};

export default AppreciationDetailsModal;
