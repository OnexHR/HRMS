import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Check,
  CircleDollarSign,
  Eye,
  Users,
  Wallet,
  X,
} from "lucide-react";

type PayrollRun = {
  month: string;
  date: string;
  amount: number;
  status: "Completed";
};

const payrollRuns: PayrollRun[] = [
  { month: "June 2025", date: "Jun 30, 2025", amount: 1285000, status: "Completed" },
  { month: "May 2025", date: "May 31, 2025", amount: 1262000, status: "Completed" },
  { month: "April 2025", date: "Apr 30, 2025", amount: 1240000, status: "Completed" },
  { month: "March 2025", date: "Mar 31, 2025", amount: 1210000, status: "Completed" },
  { month: "February 2025", date: "Feb 28, 2025", amount: 1195000, status: "Completed" },
  { month: "January 2025", date: "Jan 31, 2025", amount: 1178000, status: "Completed" },
  { month: "December 2024", date: "Dec 31, 2024", amount: 1155000, status: "Completed" },
  { month: "November 2024", date: "Nov 30, 2024", amount: 1132000, status: "Completed" },
];

const breakdown = [
  { label: "Basic salary", percentage: 60, color: "bg-blue-500" },
  { label: "Allowances", percentage: 20, color: "bg-violet-500" },
  { label: "Deductions", percentage: 12, color: "bg-amber-500" },
  { label: "Bonuses", percentage: 8, color: "bg-emerald-500" },
];

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

const RecentPayrollRuns: React.FC = () => {
  const [selectedRun, setSelectedRun] = useState<PayrollRun | null>(null);

  useEffect(() => {
    if (!selectedRun) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRun(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedRun]);

  return (
    <>
      <section
        aria-labelledby="recent-payroll-runs-title"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2
              id="recent-payroll-runs-title"
              className="text-lg font-bold text-slate-900"
            >
              Recent Payroll Runs
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Review completed payroll cycles
            </p>
          </div>
        </div>

        <div className="announcement-list-frame overflow-hidden rounded-xl">
          <div className="payroll-table-scroll payroll-table-scroll--compact" tabIndex={0}>
            <table
              aria-label="Payroll history"
              className="w-full min-w-[760px] text-sm"
            >
              <colgroup>
                <col className="w-[18%]" />
                <col className="w-[20%]" />
                <col className="w-[24%]" />
                <col className="w-[18%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-blue-50 text-xs font-semibold uppercase tracking-wide text-blue-950">
                <tr>
                  {[
                    "Month",
                    "Payroll date",
                    "Total amount",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} scope="col" className="h-[52px] px-2 text-center">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {payrollRuns.map((run) => (
                  <tr
                    key={run.month}
                    className="h-16 text-center transition-colors hover:bg-blue-50/40"
                  >
                    <td className="whitespace-nowrap px-2 font-semibold text-slate-800">
                      {run.month}
                    </td>
                    <td className="whitespace-nowrap px-2 text-slate-600">
                      {run.date}
                    </td>
                    <td className="whitespace-nowrap px-2 text-center font-semibold text-slate-800">
                      {formatCurrency(run.amount)}
                    </td>
                    <td className="px-2 text-center">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {run.status}
                      </span>
                    </td>
                    <td className="px-2 text-center">
                      <button
                        type="button"
                        aria-label={`View ${run.month} payroll details`}
                        onClick={() => setSelectedRun(run)}
                        className="inline-grid h-11 w-11 place-items-center rounded-full border border-blue-200 text-blue-600 transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {selectedRun &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedRun(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="payroll-run-dialog-title"
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
            >
              <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
                    <Wallet size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Payroll run details
                    </p>
                    <h2
                      id="payroll-run-dialog-title"
                      className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                      {selectedRun.month}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      Monthly payroll cycle
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close payroll details"
                  onClick={() => setSelectedRun(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Payroll date
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-[#14226B]">
                      {selectedRun.date}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Total amount
                    </p>
                    <p className="mt-1.5 break-words text-sm font-bold text-[#14226B]">
                      {formatCurrency(selectedRun.amount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Employees
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-[#14226B]">
                      <Users size={15} className="text-blue-600" />
                      48 employees
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                      <Check size={15} />
                      {selectedRun.status}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <CircleDollarSign size={19} className="text-blue-600" />
                    <h3 className="text-sm font-bold text-[#14226B]">
                      Payroll breakdown
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {breakdown.map((item) => (
                      <div key={item.label}>
                        <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                          <span className="flex min-w-0 items-center gap-2 text-slate-600">
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`}
                            />
                            {item.label}
                          </span>
                          <span className="shrink-0 font-semibold text-slate-800">
                            {formatCurrency(
                              Math.round(
                                (selectedRun.amount * item.percentage) / 100,
                              ),
                            )}
                            <span className="ml-1 text-xs font-medium text-slate-400">
                              ({item.percentage}%)
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </section>
          </div>,
          document.body,
        )}
    </>
  );
};

export default RecentPayrollRuns;
