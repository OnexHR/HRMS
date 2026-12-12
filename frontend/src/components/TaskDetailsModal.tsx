import React from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, ClipboardList, Eye, Paperclip, X } from "lucide-react";

export type TaskDetailsAttachment = {
  name: string;
  url?: string;
};

export type TaskDetailsRecord = {
  taskId: string;
  title: string;
  description?: string | null;
  assignedTo?: string;
  assignedBy?: string;
  dueDate?: string | null;
  priority?: string;
  status?: string;
  assignedOn?: string | null;
  updatedAt?: string | null;
  completedAt?: string | null;
  organizationId?: string;
  attachments?: TaskDetailsAttachment[];
};

export function TaskViewButton({ taskTitle, onClick }: { taskTitle: string; onClick: () => void }) {
  return (
    <button
      type="button"
      title={`View details for ${taskTitle}`}
      aria-label={`View details for ${taskTitle}`}
      onClick={onClick}
      className="org-task-view-button mx-auto inline-flex rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50"
    >
      <Eye size={16} />
    </button>
  );
}

const dateLabel = (value?: string | null) => {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

export default function TaskDetailsModal({
  task,
  onClose,
}: {
  task: TaskDetailsRecord;
  onClose: () => void;
}) {
  React.useEffect(() => {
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
  }, [onClose]);

  const rows = [
    ["Task ID", task.taskId],
    ["Task", task.title],
    ["Assigned To", task.assignedTo],
    ["Assigned By", task.assignedBy],
    ["Due Date", dateLabel(task.dueDate)],
    ["Priority", task.priority],
    ["Status", task.status],
    ["Assigned On", dateLabel(task.assignedOn)],
    ["Last Updated", dateLabel(task.updatedAt)],
    ["Completed On", dateLabel(task.completedAt)],
    ["Organization ID", task.organizationId],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-details-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <ClipboardList size={23} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">Assigned Work · {task.taskId}</p>
              <h2 id="task-details-title" className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Task Overview</h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close task details"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-xl border border-blue-100 bg-white p-3.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-4 rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[#14226B]">Task Details</h3>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
              {task.description?.trim() || "No additional details provided."}
            </p>
          </section>

          <section className="mt-4 rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
              <Paperclip size={16} className="text-blue-600" />
              Attachments
            </h3>
            {task.attachments?.length ? (
              <ul className="mt-3 space-y-2">
                {task.attachments.map((attachment, index) => (
                  <li key={`${attachment.name}-${index}`} className="flex min-w-0 items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2.5 text-sm font-semibold text-slate-700">
                    <Paperclip size={15} className="shrink-0 text-blue-600" />
                    {attachment.url ? (
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all text-blue-700 hover:underline">
                        {attachment.name}
                      </a>
                    ) : (
                      <span className="min-w-0 break-all">{attachment.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-sm text-slate-500">
                <CheckCircle2 size={16} className="mr-1 inline text-slate-400" />
                No attachments.
              </p>
            )}
          </section>
        </div>
      </section>
    </div>,
    document.body,
  );
}
