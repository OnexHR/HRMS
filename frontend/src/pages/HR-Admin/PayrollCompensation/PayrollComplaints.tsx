import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  BellRing,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Eye,
  FileText,
  Paperclip,
  Send,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import attendanceApi, { attendanceErrorMessage } from "../../../lib/attendanceApi";
import { formatProfileId } from "../../../lib/sessionIdentity";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

const issueOptions = [
  { value: "salary_not_received", label: "Salary not received" },
  { value: "incorrect_deduction", label: "Incorrect deduction" },
  { value: "salary_mismatch", label: "Salary amount mismatch" },
  { value: "other", label: "Other payment issue" },
];

type ComplaintStatus = "open" | "in_review" | "resolved";
type ComplaintAttachment = {
  name: string;
  mimeType: string;
  size: number;
  dataUrl?: string;
};
type PayrollComplaintRecord = {
  id: string;
  issueType: string;
  payrollMonth: string;
  description: string;
  reporterRole: "employee" | "manager" | "admin";
  employeeCode: string | null;
  status: ComplaintStatus;
  createdAt: string;
  unread?: boolean;
  attachment?: ComplaintAttachment | null;
  isDemo?: boolean;
};

type ComplaintListResponse = {
  data: {
    viewerRole: "employee" | "manager" | "admin";
    complaints: PayrollComplaintRecord[];
  };
};

type ComplaintAttachmentResponse = {
  data: {
    attachment: ComplaintAttachment;
  };
};

const demoComplaints: PayrollComplaintRecord[] = [
  {
    id: "sample-complaint-employee-deduction",
    issueType: "incorrect_deduction",
    payrollMonth: "2026-11",
    description:
      "The PF deduction on my November payslip looks higher than expected. Please verify the calculation and confirm the corrected in-hand amount.",
    reporterRole: "employee",
    employeeCode: "EMP001",
    status: "in_review",
    createdAt: "2026-12-03T09:30:00.000Z",
    attachment: {
      name: "november-payslip.pdf",
      mimeType: "application/pdf",
      size: 126000,
    },
    isDemo: true,
  },
  {
    id: "sample-complaint-manager-payment",
    issueType: "salary_not_received",
    payrollMonth: "2026-10",
    description:
      "My October salary has not reached my bank account. Please check the payment status and share an update.",
    reporterRole: "manager",
    employeeCode: "MGR001",
    status: "open",
    createdAt: "2026-12-01T11:15:00.000Z",
    isDemo: true,
  },
  {
    id: "sample-complaint-salary-mismatch",
    issueType: "salary_mismatch",
    payrollMonth: "2026-10",
    description:
      "The in-hand amount on my October statement does not match the amount credited to my account. Please review the payment calculation.",
    reporterRole: "employee",
    employeeCode: "EMP001",
    status: "resolved",
    createdAt: "2026-11-29T08:45:00.000Z",
    isDemo: true,
  },
  {
    id: "sample-complaint-other-payment",
    issueType: "other",
    payrollMonth: "2026-09",
    description:
      "Please confirm whether the approved travel allowance was included in the September payroll.",
    reporterRole: "employee",
    employeeCode: "EMP001",
    status: "open",
    createdAt: "2026-11-27T13:20:00.000Z",
    isDemo: true,
  },
  {
    id: "sample-complaint-deduction-review",
    issueType: "incorrect_deduction",
    payrollMonth: "2026-08",
    description:
      "A deduction appears twice on my August statement. Please verify the entry and confirm whether an adjustment is due.",
    reporterRole: "employee",
    employeeCode: "EMP001",
    status: "in_review",
    createdAt: "2026-11-25T10:10:00.000Z",
    isDemo: true,
  },
];

const acceptedAttachmentTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);
const maxAttachmentBytes = 512 * 1024;

const issueLabels = Object.fromEntries(
  issueOptions.map((option) => [option.value, option.label]),
);

function formatMonth(value: string) {
  const date = new Date(`${value}-01T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function getCurrentPayrollMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type MonthPickerPosition = {
  top: number;
  left: number;
  width: number;
};

function PayrollMonthPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (month: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [visibleYear, setVisibleYear] = useState(() =>
    Number(value.slice(0, 4)) || new Date().getFullYear(),
  );
  const [position, setPosition] = useState<MonthPickerPosition>({
    top: 0,
    left: 0,
    width: 304,
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const [selectedYear, selectedMonth] = value.split("-").map(Number);
  const currentDate = new Date();
  const displayValue = /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
    ? formatMonth(value)
    : "Select payroll month";

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const width = Math.min(304, window.innerWidth - 16);
      const height = 300;
      const below = window.innerHeight - rect.bottom;
      const top =
        below >= height + 8
          ? rect.bottom + 8
          : Math.max(8, rect.top - Math.min(height, rect.top - 8) - 8);
      const left = Math.max(
        8,
        Math.min(rect.left, window.innerWidth - width - 8),
      );
      setPosition({ top, left, width });
    };
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !pickerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const selectMonth = (monthIndex: number) => {
    onChange(`${visibleYear}-${String(monthIndex + 1).padStart(2, "0")}`);
    setOpen(false);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Payroll month: ${displayValue}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            setVisibleYear(
              Number(value.slice(0, 4)) || new Date().getFullYear(),
            );
          }
          setOpen((current) => !current);
        }}
        className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-slate-400 bg-white px-3 text-left text-sm font-semibold text-slate-700 shadow-sm outline-none transition hover:border-blue-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
      >
        <CalendarDays size={17} className="shrink-0 text-blue-600" />
        <span className="min-w-0 flex-1 truncate">{displayValue}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={pickerRef}
            role="dialog"
            aria-label="Select payroll month"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: position.width,
            }}
            className="z-[9999] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_20px_50px_rgba(20,34,107,0.22)] ring-1 ring-blue-100"
          >
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-2 py-1.5">
              <button
                type="button"
                aria-label="Previous year"
                onClick={() => setVisibleYear((year) => year - 1)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-blue-700"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="text-sm font-bold text-slate-800">
                {visibleYear}
              </span>
              <button
                type="button"
                aria-label="Next year"
                onClick={() => setVisibleYear((year) => year + 1)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-blue-700"
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {monthNames.map((monthName, index) => {
                const isSelected =
                  selectedYear === visibleYear &&
                  selectedMonth === index + 1;
                const isCurrent =
                  currentDate.getFullYear() === visibleYear &&
                  currentDate.getMonth() === index;

                return (
                  <button
                    key={monthName}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectMonth(index)}
                    className={`relative rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    {monthName.slice(0, 3)}
                    {isCurrent && !isSelected && (
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  const currentYear = currentDate.getFullYear();
                  const currentMonth = currentDate.getMonth();
                  setVisibleYear(currentYear);
                  onChange(
                    `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`,
                  );
                  setOpen(false);
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                This month
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function formatFileSize(size: number) {
  return size < 1024
    ? `${size} B`
    : `${(size / 1024).toFixed(0)} KB`;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the selected attachment."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the selected attachment."));
    reader.readAsDataURL(file);
  });
}

const PayrollComplaints: React.FC<{ employeeCode?: string }> = ({ employeeCode }) => {
  const [issueType, setIssueType] = useState(issueOptions[0].value);
  const [payrollMonth, setPayrollMonth] = useState(getCurrentPayrollMonth);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [complaints, setComplaints] = useState<PayrollComplaintRecord[]>([]);
  const [viewerRole, setViewerRole] = useState<
    ComplaintListResponse["data"]["viewerRole"] | null
  >(null);
  const [notificationError, setNotificationError] = useState("");
  const [markingRead, setMarkingRead] = useState(false);
  const [attachment, setAttachment] = useState<ComplaintAttachment | null>(null);
  const [attachmentError, setAttachmentError] = useState("");
  const [readingAttachment, setReadingAttachment] = useState(false);
  const [selectedComplaint, setSelectedComplaint] =
    useState<PayrollComplaintRecord | null>(null);
  const [viewAttachment, setViewAttachment] = useState<ComplaintAttachment | null>(null);
  const [viewAttachmentError, setViewAttachmentError] = useState("");
  const [loadingViewAttachment, setLoadingViewAttachment] = useState(false);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = useMemo(
    () => complaints.filter((complaint) => complaint.unread).length,
    [complaints],
  );
  const visibleComplaints = useMemo(() => {
    const examples =
      viewerRole === "admin" || employeeCode === "ADM001"
        ? demoComplaints
        : demoComplaints.filter((complaint) => complaint.employeeCode === employeeCode);
    return [...complaints, ...examples].sort(
      (first, second) =>
        new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
    );
  }, [complaints, employeeCode, viewerRole]);

  const refreshComplaints = useCallback(async () => {
    try {
      const response = await attendanceApi.get<ComplaintListResponse>(
        "/payroll-complaints/notifications",
      );
      setComplaints(response.data.data.complaints);
      setViewerRole(response.data.data.viewerRole);
      setNotificationError("");
    } catch (requestError: unknown) {
      setNotificationError(
        attendanceErrorMessage(
          requestError,
          "Could not load payment complaint notifications.",
        ),
      );
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refreshComplaints);
    const intervalId = window.setInterval(() => {
      void refreshComplaints();
    }, 30_000);
    window.addEventListener("focus", refreshComplaints);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshComplaints);
    };
  }, [refreshComplaints]);

  useEffect(() => {
    if (!selectedComplaint) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedComplaint(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedComplaint]);

  useEffect(() => {
    let active = true;

    if (!selectedComplaint?.attachment || selectedComplaint.isDemo) {
      return () => {
        active = false;
      };
    }

    attendanceApi
      .get<ComplaintAttachmentResponse>(
        `/payroll-complaints/${encodeURIComponent(selectedComplaint.id)}/attachment`,
      )
      .then((response) => {
        if (active) setViewAttachment(response.data.data.attachment);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setViewAttachmentError(
          attendanceErrorMessage(requestError, "Could not load the attachment."),
        );
      })
      .finally(() => {
        if (active) setLoadingViewAttachment(false);
      });

    return () => {
      active = false;
    };
  }, [selectedComplaint]);

  const openComplaint = (complaint: PayrollComplaintRecord) => {
    setViewAttachment(null);
    setViewAttachmentError("");
    setLoadingViewAttachment(Boolean(complaint.attachment && !complaint.isDemo));
    setSelectedComplaint(complaint);
  };

  const handleAttachmentChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setAttachment(null);
    setAttachmentError("");
    if (!acceptedAttachmentTypes.has(file.type)) {
      setAttachmentError("Choose a PDF, JPG, or PNG file.");
      input.value = "";
      return;
    }
    if (file.size < 1 || file.size > maxAttachmentBytes) {
      setAttachmentError("Attachment must be no larger than 512 KB.");
      input.value = "";
      return;
    }

    setReadingAttachment(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAttachment({
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl,
      });
    } catch (readError) {
      console.error("Could not read payment complaint attachment:", readError);
      setAttachmentError("Could not read the selected attachment.");
      input.value = "";
    } finally {
      setReadingAttachment(false);
    }
  };

  const submitComplaint = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(payrollMonth)) {
      setError("Choose a valid payroll month.");
      return;
    }
    if (!description.trim()) {
      setError("Describe the payment issue before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      await attendanceApi.post("/payroll-complaints", {
        issueType,
        payrollMonth,
        description: description.trim(),
        attachment,
      });
      setDescription("");
      setAttachment(null);
      if (attachmentInputRef.current) attachmentInputRef.current.value = "";
      setSuccess(
        "Complaint submitted. The organization admin has been notified.",
      );
      await refreshComplaints();
    } catch (requestError: unknown) {
      setError(
        attendanceErrorMessage(
          requestError,
          "Could not submit the payment complaint.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const markAllRead = async () => {
    if (!unreadCount) return;
    setMarkingRead(true);
    setNotificationError("");
    try {
      await attendanceApi.post("/payroll-complaints/notifications/read");
      setComplaints((current) =>
        current.map((complaint) => ({ ...complaint, unread: false })),
      );
    } catch (requestError: unknown) {
      setNotificationError(
        attendanceErrorMessage(
          requestError,
          "Could not mark complaint notifications as read.",
        ),
      );
    } finally {
      setMarkingRead(false);
    }
  };

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="payroll-complaint-title"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <CircleDollarSign className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="payroll-complaint-title"
              className="text-lg font-bold text-slate-900"
            >
              Payment support &amp; complaints
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-5 text-slate-500">
              Report missing salary, incorrect deductions, or any other payroll
              concern. Your complaint is sent to your organization admin.
            </p>
          </div>
        </div>

        <form
          onSubmit={submitComplaint}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Payment issue
            </span>
            <StyledSelect
              value={issueType}
              onChange={setIssueType}
              options={issueOptions}
              ariaLabel="Select payment issue type"
              triggerClassName="!h-11 !rounded-xl !border-slate-400 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Payroll month
            </span>
            <PayrollMonthPicker
              value={payrollMonth}
              onChange={setPayrollMonth}
            />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Describe the issue
            </span>
            <div className="relative">
              <textarea
                required
                maxLength={2000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain what happened, including the amount or deduction in question..."
                className="h-32 w-full resize-none rounded-xl border border-slate-400 bg-white px-3 py-2.5 pb-8 text-sm leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              <span className="absolute bottom-2.5 right-3 text-xs text-slate-400">
                {description.length}/2000
              </span>
            </div>
          </label>

          <div className="rounded-xl border border-dashed border-slate-400 bg-slate-50 p-3 md:col-span-2 sm:p-4">
            <input
              ref={attachmentInputRef}
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              onChange={handleAttachmentChange}
              className="sr-only"
              aria-label="Attach a payslip or supporting document"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
                  <Paperclip size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700">
                    Supporting attachment <span className="font-normal text-slate-500">(optional)</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Payslip or supporting document · PDF, JPG, PNG · max 512 KB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {attachment && (
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => {
                      setAttachment(null);
                      setAttachmentError("");
                      if (attachmentInputRef.current) attachmentInputRef.current.value = "";
                    }}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  type="button"
                  disabled={readingAttachment}
                  onClick={() => attachmentInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
                >
                  {readingAttachment ? <FileText size={16} /> : <UploadCloud size={16} />}
                  {readingAttachment ? "Reading file..." : attachment ? "Change file" : "Choose file"}
                </button>
              </div>
            </div>
            {attachment && (
              <p className="mt-3 flex items-center gap-2 break-all text-xs font-medium text-slate-600">
                <FileText size={15} className="shrink-0 text-emerald-600" />
                {attachment.name} · {formatFileSize(attachment.size)}
              </p>
            )}
            {attachmentError && (
              <p role="alert" className="mt-2 text-xs text-rose-600">
                {attachmentError}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-2 text-sm text-rose-600 md:col-span-2">
              <AlertCircle size={16} />
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="flex items-center gap-2 text-sm text-emerald-700 md:col-span-2">
              <BellRing size={16} />
              {success}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 md:col-span-2">
            <p className="text-xs text-slate-500">
              Includes your account role and employee ID when available.
            </p>
            <button
              type="submit"
              disabled={submitting || readingAttachment}
              className="employee-primary-action inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={16} />
              {submitting ? "Submitting..." : "Submit complaint"}
            </button>
          </div>
        </form>
      </section>

      <section
        aria-labelledby="payroll-complaint-notifications-title"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
              {viewerRole === "admin" ? <BellRing size={18} /> : <CircleDollarSign size={18} />}
            </span>
            <div>
              <h2
                id="payroll-complaint-notifications-title"
                className="text-base font-bold text-slate-900"
              >
                {viewerRole === "admin"
                  ? "Organization payment complaints"
                  : "My payment complaints"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {viewerRole === "admin"
                  ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                  : "Track complaints you have submitted"}
              </p>
            </div>
          </div>
          {viewerRole === "admin" && (
            <button
              type="button"
              onClick={markAllRead}
              disabled={!unreadCount || markingRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={15} />
              {markingRead ? "Updating..." : "Mark all read"}
            </button>
          )}
        </div>

        {notificationError && (
          <p role="alert" className="mb-3 text-sm text-rose-600">
            {notificationError}
          </p>
        )}

        {visibleComplaints.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No payment complaints to show.
          </p>
        ) : (
          <div className="h-[460px] space-y-2.5 overflow-y-scroll rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/80 to-slate-50 p-2.5 pr-2">
            {visibleComplaints.map((complaint) => (
              <article
                key={complaint.id}
                className={`rounded-xl border p-3 transition-shadow ${
                  complaint.unread
                    ? "border-blue-300 bg-white shadow-[0_8px_24px_rgba(37,99,235,0.18)] ring-1 ring-blue-100"
                    : "border-blue-200 bg-white shadow-[0_4px_16px_rgba(37,99,235,0.12)] hover:border-blue-300 hover:shadow-[0_10px_28px_rgba(37,99,235,0.20)]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-800">
                        {issueLabels[complaint.issueType] ?? "Payment issue"}
                      </h3>
                      {complaint.unread && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                          New
                        </span>
                      )}
                      {complaint.isDemo && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                          Example
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                      {formatMonth(complaint.payrollMonth)} ·{" "}
                      {complaint.reporterRole === "admin"
                        ? "HR Admin"
                        : complaint.reporterRole}
                      {complaint.employeeCode
                        ? ` · ${formatProfileId(complaint.employeeCode, complaint.reporterRole)}`
                        : ""}
                      {" · "}
                      {formatDate(complaint.createdAt)}
                    </p>
                    <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap text-xs leading-4 text-slate-700">
                      {complaint.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      complaint.status === "resolved"
                        ? "bg-emerald-100 text-emerald-700"
                        : complaint.status === "in_review"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {complaint.status === "in_review"
                      ? "In review"
                      : complaint.status === "resolved"
                        ? "Resolved"
                        : "Open"}
                  </span>
                </div>
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => openComplaint(complaint)}
                    className="employee-primary-action inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                  >
                    <Eye size={13} />
                    View details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedComplaint &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedComplaint(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="complaint-detail-title"
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
            >
              <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                    Payment complaint{selectedComplaint.isDemo ? " · Example" : ""}
                  </p>
                  <h2
                    id="complaint-detail-title"
                    className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
                  >
                    {issueLabels[selectedComplaint.issueType] ?? "Payment issue"}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-blue-100">
                    {formatMonth(selectedComplaint.payrollMonth)}
                    {selectedComplaint.employeeCode
                      ? ` · ${formatProfileId(selectedComplaint.employeeCode, selectedComplaint.reporterRole)}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close complaint details"
                  onClick={() => setSelectedComplaint(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <ComplaintDetail label="Payroll month" value={formatMonth(selectedComplaint.payrollMonth)} />
                  <ComplaintDetail
                    label="Reported by"
                    value={`${selectedComplaint.reporterRole}${selectedComplaint.employeeCode ? ` · ${formatProfileId(selectedComplaint.employeeCode, selectedComplaint.reporterRole)}` : ""}`}
                  />
                  <ComplaintDetail label="Submitted" value={formatDate(selectedComplaint.createdAt)} />
                  <ComplaintDetail label="Issue type" value={issueLabels[selectedComplaint.issueType] ?? "Payment issue"} />
                  <ComplaintDetail
                    label="Status"
                    value={
                      selectedComplaint.status === "in_review"
                        ? "In review"
                        : selectedComplaint.status === "resolved"
                          ? "Resolved"
                          : "Open"
                    }
                  />
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="mb-2 text-sm font-bold text-[#14226B]">Issue details</h3>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {selectedComplaint.description}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="mb-3 text-sm font-bold text-[#14226B]">Attachment</h3>
                  {selectedComplaint.attachment ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
                          <FileText size={18} />
                        </span>
                        <div className="min-w-0">
                          <p className="break-all text-sm font-semibold text-slate-700">
                            {selectedComplaint.attachment.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {selectedComplaint.attachment.mimeType} · {formatFileSize(selectedComplaint.attachment.size)}
                          </p>
                        </div>
                      </div>
                      {viewAttachment?.dataUrl && (
                        <a
                          href={viewAttachment.dataUrl}
                          download={viewAttachment.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                        >
                          <Eye size={14} />
                          Open file
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No attachment was provided.</p>
                  )}
                  {selectedComplaint.isDemo && selectedComplaint.attachment && (
                    <p className="mt-2 text-xs text-violet-700">
                      Example file reference only; it is not an uploaded document.
                    </p>
                  )}
                  {loadingViewAttachment && (
                    <p className="mt-2 text-xs text-slate-500">Loading attachment...</p>
                  )}
                  {viewAttachmentError && (
                    <p role="alert" className="mt-2 text-xs text-rose-600">
                      {viewAttachmentError}
                    </p>
                  )}
                </div>
              </div>

            </section>
          </div>,
          document.body,
        )}
    </div>
  );
};

function ComplaintDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</p>
    </div>
  );
}

export default PayrollComplaints;
