import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Eye, History, Paperclip, Search, Users2, X } from "lucide-react";
import {
  EMPLOYEE_LEAVE_REQUESTS_EVENT,
  getEmployeeLeaveRequests,
  type LeaveRequesterRole,
  type EmployeeLeaveRequest,
} from "../../../lib/employeeLeaveStore";
import StyledSelect from "./StyledSelect";

type LeaveRecord = EmployeeLeaveRequest;

const leaveTypeMap: Record<string, string> = {
  casual: "Casual Leave",
  sick: "Sick Leave",
  earned: "Earned Leave",
  unpaid: "Unpaid Leave",
};

const statusStyles: Record<string, string> = {
  approved: "bg-green-100 text-green-700",
  rejected: "bg-rose-100 text-rose-600",
  pending: "bg-amber-100 text-amber-700",
  draft: "bg-slate-100 text-slate-600",
  cancelled: "bg-gray-100 text-gray-500",
};

const statusOptions = ["approved", "rejected", "pending", "cancelled"];

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";

const statusChar = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const CARD =
  "rounded-2xl border border-white/80 bg-white/85 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";

const TH =
  "sticky top-0 z-10 border-b border-r border-blue-100 bg-[#F3F7FF] px-4 py-3 text-center text-[13px] font-semibold text-[#14226B] last:border-r-0";
const TD = "border-b border-r border-blue-100 px-4 py-3 text-center text-sm last:border-r-0";

function getInitialLeaveHistory(requestScope: LeaveRequesterRole) {
  try {
    return { records: getEmployeeLeaveRequests(requestScope), error: null as string | null };
  } catch (error) {
    return {
      records: [] as LeaveRecord[],
      error: error instanceof Error ? error.message : "Could not load leave history.",
    };
  }
}

const LeaveHistoryTable: React.FC<{ requestScope?: LeaveRequesterRole }> = ({
  requestScope = "employee",
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [initialHistory] = useState(() => getInitialLeaveHistory(requestScope));
  const [records, setRecords] = useState<LeaveRecord[]>(initialHistory.records);
  const [loadError, setLoadError] = useState<string | null>(initialHistory.error);
  const [selectedRecord, setSelectedRecord] = useState<LeaveRecord | null>(null);

  useEffect(() => {
    const loadRecords = () => {
      try {
        setLoadError(null);
        setRecords(getEmployeeLeaveRequests(requestScope));
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Could not load leave history.");
      }
    };
    window.addEventListener(EMPLOYEE_LEAVE_REQUESTS_EVENT, loadRecords);
    return () => window.removeEventListener(EMPLOYEE_LEAVE_REQUESTS_EVENT, loadRecords);
  }, [requestScope]);

  useEffect(() => {
    if (!selectedRecord) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRecord(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedRecord]);

  const filteredRecords = useMemo(() => {
    const q = search.toLowerCase();
    const thisYear = new Date().getFullYear();

    return records.filter((r) => {
      const label = leaveTypeMap[r.leaveType] ?? r.leaveType;
      const reason = r.reason.toLowerCase();
      const status = r.status;

      const matchesSearch = label.toLowerCase().includes(q) || reason.includes(q);
      const matchesStatus = status !== "draft" && (statusFilter === "all" || status === statusFilter);
      const matchesType = typeFilter === "all" || r.leaveType === typeFilter;
      const matchesYear = yearFilter === "all" || new Date(r.fromDate).getFullYear() === thisYear;

      return matchesSearch && matchesStatus && matchesType && matchesYear;
    });
  }, [records, search, statusFilter, typeFilter, yearFilter]);

  return (
    <section className={`${CARD} p-6`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <History size={26} className="text-[#1D4ED8]" />
          <div>
            <h3 className="text-[20px] font-extrabold leading-tight text-[#14226B]">Leave History</h3>
            <p className="text-[13px] text-gray-500">Track your previous leave requests</p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2.5 transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100 sm:w-auto">
          <Search size={16} className="shrink-0 text-[#14226B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            placeholder="Search leave history..."
            className="w-full bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400 sm:w-52"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap gap-3">
        <div className="w-40">
          <StyledSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All Status" },
              ...statusOptions.map((status) => ({
                value: status,
                label: status.charAt(0).toUpperCase() + status.slice(1),
              })),
            ]}
            ariaLabel="Filter leave history by status"
            triggerClassName="py-2.5"
          />
        </div>

        <div className="w-40">
          <StyledSelect
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: "All Types" },
              ...Object.entries(leaveTypeMap).map(([value, label]) => ({ value, label })),
            ]}
            ariaLabel="Filter leave history by type"
            triggerClassName="py-2.5"
          />
        </div>

        <div className="w-40">
          <StyledSelect
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { value: "all", label: "All Years" },
              { value: "this", label: "This Year" },
            ]}
            ariaLabel="Filter leave history by year"
            triggerClassName="py-2.5"
          />
        </div>
      </div>

      <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-blue-100 bg-white">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-left [&_tbody_tr:last-child_td]:border-b-0">
          <thead>
            <tr>
              <th className={`${TH} w-[17%]`}>Leave Type</th>
              <th className={`${TH} w-[14%]`}>From</th>
              <th className={`${TH} w-[14%]`}>To</th>
              <th className={`${TH} w-[8%]`}>Days</th>
              <th className={`${TH} w-[27%]`}>Reason</th>
              <th className={`${TH} w-[12%]`}>Status</th>
              <th className={`${TH} w-[84px] min-w-[84px] whitespace-nowrap px-1 text-xs`}>Action</th>
            </tr>
          </thead>

          <tbody>
            {loadError ? (
                <tr>
                  <td colSpan={7} role="alert" className="py-8 text-center text-sm text-rose-600">
                    {loadError}
                  </td>
                </tr>
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-sm text-gray-400">
                  No leave requests match your search.
                </td>
              </tr>
            ) : (
              filteredRecords.map((r) => {
                const label = leaveTypeMap[r.leaveType] ?? r.leaveType;
                const status = String(r.status || "pending").toLowerCase();
                return (
                  <tr key={r.id}>
                    <td className={`${TD} font-medium text-[#14226B]`}>{label}</td>
                    <td className={`${TD} text-[#14226B]`}>{formatDate(r.fromDate)}</td>
                    <td className={`${TD} text-[#14226B]`}>{formatDate(r.toDate)}</td>
                    <td className={`${TD} text-[#14226B]`}>{r.days}</td>
                    <td className={`${TD} break-words text-[#14226B]`}>{r.reason || "-"}</td>

                    <td className={TD}>
                      <span
                        className={`inline-block rounded-md px-3 py-0.5 text-xs font-semibold ${
                          statusStyles[status] ?? "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </td>

                    <td className={TD}>
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(r)}
                        aria-label={`View ${leaveTypeMap[r.leaveType] ?? r.leaveType} leave request`}
                        title="View leave details"
                        className="mx-auto grid h-8 w-8 place-items-center rounded-xl border border-blue-300 bg-white text-blue-600 transition hover:bg-blue-50"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedRecord &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-request-details-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedRecord(null);
            }}
          >
            <section className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]">
              <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
                    <Users2 size={23} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      {selectedRecord.requesterRole === "hrAdmin"
                        ? "HR Admin"
                        : selectedRecord.requesterRole === "manager"
                          ? "Manager"
                          : "Employee"} Leave Request
                    </p>
                    <h2 id="leave-request-details-title" className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                      {leaveTypeMap[selectedRecord.leaveType] ?? selectedRecord.leaveType}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      {statusChar(selectedRecord.status)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[selectedRecord.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {statusChar(selectedRecord.status)}
                  </span>
                  <button
                    type="button"
                    aria-label="Close leave request details"
                    onClick={() => setSelectedRecord(null)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                  >
                    <X size={18} />
                  </button>
                </div>
              </header>

              <div className="min-h-0 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEFF] text-blue-700">
                        <CalendarDays size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-500">Leave Period</p>
                        <p className="mt-1 text-sm font-bold text-[#14226B] sm:text-base">
                          {formatDate(selectedRecord.fromDate)} <span className="text-blue-400">–</span> {formatDate(selectedRecord.toDate)}
                        </p>
                      </div>
                    </div>
                    <div className="min-w-[92px] rounded-xl bg-[#EEF3FF] px-4 py-2 text-center">
                      <p className="text-xl font-extrabold text-[#14226B]">{selectedRecord.days}</p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {selectedRecord.days === 1 ? "day" : "days"}
                      </p>
                    </div>
                  </div>
                </section>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    ["Leave Type", leaveTypeMap[selectedRecord.leaveType] ?? selectedRecord.leaveType],
                    ["Day Type", selectedRecord.dayType.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())],
                    ["Approving Authority", selectedRecord.approver || "-"],
                    ["Contact While on Leave", selectedRecord.contactWhileOnLeave || "-"],
                    ["Submitted On", formatDate(selectedRecord.createdAt.slice(0, 10))],
                    ["Attachment", selectedRecord.attachments.length ? selectedRecord.attachments.join(", ") : "No attachment"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-blue-100 bg-white p-3.5">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">{label}</dt>
                      <dd className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</dd>
                    </div>
                  ))}
                  <div className="rounded-xl border border-blue-100 bg-white p-3.5 sm:col-span-2">
                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">Reason</dt>
                    <dd className="mt-1.5 break-words text-sm font-medium leading-6 text-[#263A60]">
                      {selectedRecord.reason || "-"}
                    </dd>
                  </div>
                </dl>

                {selectedRecord.attachments.length > 0 && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-white p-3.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
                      <Paperclip size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">Attachments</p>
                      <p className="mt-1 truncate text-sm font-bold text-[#14226B]">{selectedRecord.attachments.join(", ")}</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>,
          document.body,
        )}

    </section>
  );
};

export default LeaveHistoryTable;