import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  Download,
  Eye,
  TrendingDown,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import PayrollComplaints from "../pages/HR-Admin/PayrollCompensation/PayrollComplaints";
import {
  demoSalaryEmployees,
  type EmployeeSalary,
} from "../pages/HR-Admin/PayrollCompensation/EmployeeSalaryDetails";
import StyledSelect from "../pages/EmployeeDashboard/components/StyledSelect";

type RecordStatus = "Paid" | "Pending";
type SalaryRecord = {
  id: string;
  employee: EmployeeSalary;
  payrollMonth: string;
  payDate: string;
  basic: number;
  allowances: number;
  bonus: number;
  deductions: {
    pf: number;
    esi: number;
    tds: number;
    professionalTax: number;
    other: number;
  };
  totalDeductions: number;
  gross: number;
  net: number;
  status: RecordStatus;
};

const monthKeys = [
  "2025-01",
  "2025-02",
  "2025-03",
  "2025-04",
  "2025-05",
  "2025-06",
  "2025-07",
  "2025-08",
  "2025-09",
  "2025-10",
  "2025-11",
  "2025-12",
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
];
const monthValues = [...new Set(monthKeys.map((month) => month.slice(5)))];
const yearValues = [...new Set(monthKeys.map((month) => month.slice(0, 4)))];

const formatCurrency = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

function parseCurrency(value: string) {
  return Number(value.replace(/[^\d]/g, ""));
}

function formatMonth(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

function formatMonthName(monthValue: string) {
  return new Date(2000, Number(monthValue) - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
  });
}

function createDemoSalaryRecords(): SalaryRecord[] {
  return demoSalaryEmployees.flatMap((employee) => {
    const basic = parseCurrency(employee.basic);
    const targetNet = parseCurrency(employee.netSalary);
    const deductions = {
      pf: Math.round(basic * 0.12),
      esi: Math.round(basic * 0.0075),
      tds: Math.round(basic * 0.04),
      professionalTax: 200,
      other: 0,
    };
    const totalDeductions = Object.values(deductions).reduce(
      (total, amount) => total + amount,
      0,
    );
    const bonus = 0;
    const allowances = Math.max(0, targetNet + totalDeductions - basic - bonus);
    const gross = basic + allowances + bonus;

    return monthKeys.map((payrollMonth, monthIndex) => {
      const [year, month] = payrollMonth.split("-").map(Number);
      const lastDay = new Date(year, month, 0).getDate();
      const payDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
      const status: RecordStatus =
        monthIndex === monthKeys.length - 1 && employee.status === "Pending"
          ? "Pending"
          : "Paid";

      return {
        id: `${employee.id}-${payrollMonth}`,
        employee,
        payrollMonth,
        payDate,
        basic,
        allowances,
        bonus,
        deductions,
        totalDeductions,
        gross,
        net: gross - totalDeductions,
        status,
      };
    });
  });
}

const salaryRecords = createDemoSalaryRecords();

function escapeCsvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function getEmployeeCodeFromToken() {
  const token =
    localStorage.getItem("employeeToken") ??
    localStorage.getItem("token") ??
    sessionStorage.getItem("hrms.demo.accessToken");
  if (!token) return undefined;

  try {
    const payload = token.split(".")[1];
    if (!payload) return undefined;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims: unknown = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    );
    if (typeof claims !== "object" || claims === null || Array.isArray(claims)) {
      return undefined;
    }
    const tokenClaims = claims as Record<string, unknown>;
    if (typeof tokenClaims.employeeCode === "string") return tokenClaims.employeeCode;
    return tokenClaims.role === "admin" ? "ADM001" : undefined;
  } catch {
    return undefined;
  }
}

const SalaryRecordsPage: React.FC<{ employeeCode?: string }> = ({
  employeeCode,
}) => {
  const currentEmployeeCode = employeeCode ?? getEmployeeCodeFromToken();
  const [monthFilter, setMonthFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRecord, setSelectedRecord] = useState<SalaryRecord | null>(null);
  const [exportError, setExportError] = useState("");

  const employee =
    demoSalaryEmployees.find((item) => item.id === currentEmployeeCode) ?? null;

  const visibleRecords = useMemo(() => {
    return salaryRecords
      .filter((record) => record.employee.id === currentEmployeeCode)
      .filter(
        (record) =>
          monthFilter === "all" || record.payrollMonth.slice(5) === monthFilter,
      )
      .filter(
        (record) =>
          yearFilter === "all" || record.payrollMonth.slice(0, 4) === yearFilter,
      )
      .filter((record) => statusFilter === "all" || record.status.toLowerCase() === statusFilter)
      .sort((first, second) =>
        second.payrollMonth.localeCompare(first.payrollMonth) ||
        first.employee.name.localeCompare(second.employee.name),
      );
  }, [currentEmployeeCode, monthFilter, statusFilter, yearFilter]);

  const summaryRecords = salaryRecords.filter(
    (record) => record.employee.id === currentEmployeeCode,
  );
  const pendingCount = summaryRecords.filter((record) => record.status === "Pending").length;
  const paidCount = summaryRecords.filter((record) => record.status === "Paid").length;
  const latestRecord = summaryRecords.find(
    (record) => record.payrollMonth === monthKeys[monthKeys.length - 1],
  );

  useEffect(() => {
    if (!selectedRecord) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRecord(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedRecord]);

  const exportRecords = () => {
    setExportError("");
    try {
      const headers = [
        "Name",
        "Role",
        "Employee ID",
        "Department",
        "Payroll Month",
        "Pay Date",
        "Basic Salary",
        "Gross Salary",
        "Allowances",
        "Bonus",
        "PF",
        "ESI",
        "TDS",
        "Professional Tax",
        "Other Deductions",
        "Total Deductions",
        "In-hand Salary",
        "Status",
      ];
      const rows = visibleRecords.map((record) => [
        record.employee.name,
        record.employee.roleType,
        record.employee.id,
        record.employee.department,
        formatMonth(record.payrollMonth),
        record.payDate,
        record.basic,
        record.gross,
        record.allowances,
        record.bonus,
        record.deductions.pf,
        record.deductions.esi,
        record.deductions.tds,
        record.deductions.professionalTax,
        record.deductions.other,
        record.totalDeductions,
        record.net,
        record.status,
      ]);
      const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\r\n");
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `${employee?.id ?? "employee"}-salary-records.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Could not export salary records:", error);
      setExportError("Could not export salary records. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="admin-page-banner flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Salary
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            View your monthly salary, deductions, and payment history.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          title="Gross salary"
          value={formatCurrency(latestRecord?.gross ?? 0)}
          detail="Before deductions"
          icon={Wallet}
          tone="blue"
        />
        <SummaryCard
          title="In-hand salary"
          value={formatCurrency(latestRecord?.net ?? 0)}
          detail="After monthly deductions"
          icon={BadgeCheck}
          tone="green"
        />
        <SummaryCard
          title="Total deductions"
          value={formatCurrency(latestRecord?.totalDeductions ?? 0)}
          detail="Latest payroll month"
          icon={TrendingDown}
          tone="orange"
        />
        <SummaryCard
          title="Paid records"
          value={String(paidCount)}
          detail="Monthly payments received"
          icon={CalendarDays}
          tone="blue"
        />
        <SummaryCard
          title="Pending payments"
          value={String(pendingCount)}
          detail="Require follow-up"
          icon={Clock3}
          tone="orange"
        />
      </div>

      {!employee && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No salary record is linked to your employee ID.
        </div>
      )}

      <section
        aria-labelledby="salary-history-title"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={20} />
            </span>
            <div>
              <h2 id="salary-history-title" className="text-lg font-bold text-slate-900">
                Monthly payment records
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                    Payment received and each deduction type are shown in the record details.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={exportRecords}
            disabled={visibleRecords.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export records
          </button>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Month
            </span>
            <StyledSelect
              value={monthFilter}
              onChange={setMonthFilter}
              options={[
                { value: "all", label: "All months" },
                ...monthValues
                  .slice()
                  .reverse()
                  .map((month) => ({ value: month, label: formatMonthName(month) })),
              ]}
              ariaLabel="Filter salary records by month"
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Year
            </span>
            <StyledSelect
              value={yearFilter}
              onChange={setYearFilter}
              options={[
                { value: "all", label: "All years" },
                ...yearValues
                  .slice()
                  .reverse()
                  .map((year) => ({ value: year, label: year })),
              ]}
              ariaLabel="Filter salary records by year"
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Payment status
            </span>
            <StyledSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "paid", label: "Paid" },
                { value: "pending", label: "Pending" },
              ]}
              ariaLabel="Filter salary records by payment status"
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>
        </div>

        {exportError && (
          <p role="alert" className="mb-3 text-sm text-rose-600">
            {exportError}
          </p>
        )}

        <div className="announcement-list-frame overflow-hidden rounded-xl">
          <div
            role="table"
            aria-label="Monthly salary records"
            className="w-full text-sm"
          >
            <div role="rowgroup" className="bg-blue-100 text-slate-700">
              <div
                role="row"
                className="grid h-[52px] pr-[10px]"
                style={{
                  gridTemplateColumns: "15% 9% 10% 9% 10% 10% 12% 10% 8% 7%",
                }}
              >
                {[
                  "Name",
                  "ID",
                  "Month",
                  "Basic",
                  "Gross",
                  "Deductions",
                  "In-hand",
                  "Pay date",
                  "Status",
                  "Details",
                ].map((heading) => (
                  <div
                    key={heading}
                    role="columnheader"
                    className="flex items-center justify-center px-1 text-center text-xs font-semibold sm:px-2"
                  >
                    {heading}
                  </div>
                ))}
              </div>
            </div>
            <div
              role="rowgroup"
              className="salary-records-scroll bg-white"
              tabIndex={0}
            >
              {visibleRecords.map((record) => (
                <div
                  key={record.id}
                  role="row"
                  className="grid h-16 border-b border-slate-100 text-center transition-colors last:border-0 hover:bg-blue-50/40"
                  style={{
                    gridTemplateColumns: "15% 9% 10% 9% 10% 10% 12% 10% 8% 7%",
                  }}
                >
                  <div role="cell" className="flex min-w-0 items-center justify-center px-1">
                    <span className="truncate font-semibold text-slate-800">
                      {record.employee.name}
                    </span>
                  </div>
                  <div role="cell" className="flex items-center justify-center px-1 text-xs text-slate-500">
                    {record.employee.id}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 text-slate-600">
                    {formatMonth(record.payrollMonth)}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 text-slate-600">
                    {formatCurrency(record.basic)}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 text-slate-600">
                    {formatCurrency(record.gross)}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 text-amber-700">
                    {formatCurrency(record.totalDeductions)}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 font-bold text-slate-800">
                    {formatCurrency(record.net)}
                  </div>
                  <div role="cell" className="flex items-center justify-center whitespace-nowrap px-1 text-xs text-slate-500">
                    {record.payDate}
                  </div>
                  <div role="cell" className="flex items-center justify-center px-1">
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold sm:text-xs ${
                        record.status === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {record.status}
                    </span>
                  </div>
                  <div role="cell" className="flex items-center justify-center px-1">
                    <button
                      type="button"
                      aria-label={`View ${record.employee.name} ${formatMonth(record.payrollMonth)} salary details`}
                      onClick={() => setSelectedRecord(record)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-blue-200 text-blue-600 transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                    >
                      <Eye size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {visibleRecords.length === 0 && (
                <div role="row" className="flex h-20 items-center justify-center text-sm text-slate-500">
                  <div role="cell">No salary records match these filters.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="salary-deduction-breakdown-title"
        className="rounded-2xl border border-blue-200 bg-white p-4 shadow-[0_8px_24px_rgba(37,99,235,0.10)] sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="salary-deduction-breakdown-title"
              className="text-lg font-bold text-slate-900"
            >
              Deduction breakdown
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Itemized deductions for {latestRecord ? formatMonth(latestRecord.payrollMonth) : "the latest payroll month"}.
            </p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            Total: {formatCurrency(latestRecord?.totalDeductions ?? 0)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {[
            ["Provident Fund (PF)", latestRecord?.deductions.pf ?? 0],
            ["ESI", latestRecord?.deductions.esi ?? 0],
            ["TDS", latestRecord?.deductions.tds ?? 0],
            ["Professional tax", latestRecord?.deductions.professionalTax ?? 0],
            ["Other deductions", latestRecord?.deductions.other ?? 0],
          ].map(([label, amount]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1.5 text-base font-bold text-slate-800">
                {formatCurrency(Number(amount))}
              </p>
            </div>
          ))}
        </div>
        {latestRecord && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm">
            <span className="font-semibold text-slate-600">
              {formatCurrency(latestRecord.gross)} gross - {formatCurrency(latestRecord.totalDeductions)} deductions
            </span>
            <span className="font-extrabold text-blue-800">
              In-hand: {formatCurrency(latestRecord.net)}
            </span>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-blue-600 shadow-sm">
              <BadgeCheck size={19} />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#14226B]">Need help with a payment?</h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Raise a complaint for missing salary, wrong deductions, or another payment issue below.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("payroll-complaint-title")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            Raise payment issue
          </button>
        </div>
      </section>

      <PayrollComplaints employeeCode={currentEmployeeCode} />

      {selectedRecord &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedRecord(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="salary-record-dialog-title"
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
            >
              <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
                    <Wallet size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Monthly salary statement
                    </p>
                    <h2
                      id="salary-record-dialog-title"
                      className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                      Salary statement
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      {formatMonth(selectedRecord.payrollMonth)} · {selectedRecord.employee.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close salary statement"
                  onClick={() => setSelectedRecord(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <DetailCard label="Payroll month" value={formatMonth(selectedRecord.payrollMonth)} />
                  <DetailCard label="Pay date" value={selectedRecord.payDate} />
                  <DetailCard label="Gross earnings" value={formatCurrency(selectedRecord.gross)} />
                  <DetailCard
                    label="Payment status"
                    value={selectedRecord.status}
                    tone={selectedRecord.status === "Paid" ? "green" : "amber"}
                  />
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="mb-3 text-sm font-bold text-[#14226B]">Earnings</h3>
                  <DetailLine label="Basic salary" value={selectedRecord.basic} />
                  <DetailLine label="Allowances" value={selectedRecord.allowances} />
                  <DetailLine label="Bonus" value={selectedRecord.bonus} />
                  <DetailLine label="Gross earnings" value={selectedRecord.gross} bold />
                </div>

                <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="mb-3 text-sm font-bold text-[#14226B]">Deductions</h3>
                  <DetailLine label="Provident Fund (PF)" value={selectedRecord.deductions.pf} />
                  <DetailLine label="ESI" value={selectedRecord.deductions.esi} />
                  <DetailLine label="TDS" value={selectedRecord.deductions.tds} />
                  <DetailLine label="Professional tax" value={selectedRecord.deductions.professionalTax} />
                  <DetailLine label="Other deductions" value={selectedRecord.deductions.other} />
                  <DetailLine label="Total deductions" value={selectedRecord.totalDeductions} bold />
                </div>

                <div className="rounded-2xl bg-blue-700 px-5 py-4 text-white shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold">In-hand salary after deductions</span>
                    <span className="text-xl font-extrabold">{formatCurrency(selectedRecord.net)}</span>
                  </div>
                  <p className="mt-1 text-right text-xs text-blue-100">
                    {formatCurrency(selectedRecord.gross)} gross - {formatCurrency(selectedRecord.totalDeductions)} deductions
                  </p>
                </div>
              </div>

            </section>
          </div>,
          document.body,
        )}
    </div>
  );
};

function SummaryCard({
  title,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "blue" | "green" | "orange";
}) {
  const styles = {
    blue: {
      card: "border-blue-200 bg-[#E4ECFF]",
      icon: "text-blue-600",
    },
    green: {
      card: "border-emerald-200 bg-[#DDF6E6]",
      icon: "text-emerald-600",
    },
    orange: {
      card: "border-orange-200 bg-[#FFE9D6]",
      icon: "text-orange-600",
    },
  };
  return (
    <div
      className={`admin-stat-card min-w-0 rounded-2xl border p-3.5 ${styles[tone].card}`}
      style={{ containerType: "inline-size" }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ${styles[tone].icon}`}
        >
          <Icon size={18} />
        </span>
        <p
          className="min-w-0 flex-1 break-words font-medium leading-tight text-[#14226B]"
          style={{ fontSize: "clamp(10px, 5.2cqw, 13px)" }}
        >
          {title}
        </p>
      </div>
      <div className="mt-3 flex min-w-0 items-baseline justify-center gap-1.5">
        <p
          className="truncate text-center font-extrabold leading-tight text-[#14226B]"
          style={{ fontSize: "clamp(20px, 10.5cqw, 28px)" }}
        >
          {value}
        </p>
      </div>
      <p className="mt-1 truncate text-center text-xs text-slate-600">
        {detail}
      </p>
    </div>
  );
}

function DetailCard({
  label,
  value,
  tone = "blue",
}: {
  label: string;
  value: string;
  tone?: "blue" | "green" | "amber";
}) {
  const styles = {
    blue: "border-blue-100 text-[#14226B]",
    green: "border-emerald-100 text-emerald-700",
    amber: "border-amber-100 text-amber-700",
  };
  return (
    <div className={`min-w-0 rounded-xl border bg-white p-3.5 shadow-sm ${styles[tone]}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1.5 break-words text-sm font-bold">{value}</p>
    </div>
  );
}

function DetailLine({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: number;
  bold?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 py-2 ${bold ? "border-t border-slate-100" : ""}`}>
      <span className={`text-sm ${bold ? "font-bold text-slate-800" : "text-slate-600"}`}>
        {label}
      </span>
      <span className={`shrink-0 text-sm ${bold ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>
        {formatCurrency(value)}
      </span>
    </div>
  );
}

export default SalaryRecordsPage;
