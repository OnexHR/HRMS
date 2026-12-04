import React, { useMemo, useState } from "react";
import { Heart, Search, Send, Sparkles } from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import {
  INITIAL_EMPLOYEES,
  INITIAL_MANAGERS,
  type Employee,
  type Manager,
} from "../directoryData";
import {
  appendAppreciation,
  readCurrentSenderName,
} from "../../../lib/engagementStore";

type AppreciationRecipient = Employee | Manager;

const recipientMap = new Map<string, AppreciationRecipient>();
INITIAL_EMPLOYEES.forEach((employee) =>
  recipientMap.set(employee.employeeCode, employee),
);
INITIAL_MANAGERS.forEach((manager) =>
  recipientMap.set(manager.employeeCode, manager),
);

const recipients = Array.from(recipientMap.values()).sort((first, second) =>
  first.name.localeCompare(second.name),
);

const departments = Array.from(
  new Set(recipients.map((recipient) => recipient.department)),
).sort((first, second) => first.localeCompare(second));

const makeGreeting = (name: string) =>
  `Hi ${name}, thank you for your hard work and dedication. Your contribution makes a real difference to our team, and we truly appreciate you!`;

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const EngagementQuickActions: React.FC = () => {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [selectedEmployeeCode, setSelectedEmployeeCode] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [sendStatus, setSendStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedRecipient = recipients.find(
    (recipient) => recipient.employeeCode === selectedEmployeeCode,
  );

  const filteredRecipients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return recipients.filter((recipient) => {
      const matchesSearch =
        !query ||
        recipient.name.toLowerCase().includes(query) ||
        recipient.employeeCode.toLowerCase().includes(query) ||
        recipient.designation.toLowerCase().includes(query);
      const matchesDepartment =
        department === "All Departments" ||
        recipient.department === department;
      return matchesSearch && matchesDepartment;
    });
  }, [department, search]);

  const selectRecipient = (recipient: AppreciationRecipient) => {
    setSelectedEmployeeCode(recipient.employeeCode);
    setReason("");
    setMessage(makeGreeting(recipient.name));
    setSendStatus(null);
  };

  const handleSend = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRecipient) {
      setSendStatus({
        type: "error",
        text: "Choose an employee or manager first.",
      });
      return;
    }

    if (!message.trim()) {
      setSendStatus({
        type: "error",
        text: "Add a greeting message before sending.",
      });
      return;
    }

    if (!reason.trim()) {
      setSendStatus({
        type: "error",
        text: "Add a reason for the appreciation.",
      });
      return;
    }

    try {
      appendAppreciation({
        recipientEmployeeCode: selectedRecipient.employeeCode,
        recipientName: selectedRecipient.name,
        recipientType: selectedRecipient.type,
        recipientDepartment: selectedRecipient.department,
        recipientDesignation: selectedRecipient.designation,
        senderName: readCurrentSenderName(),
        senderRole: "HR Admin",
        reason: reason.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      setSendStatus({
        type: "success",
        text: `Appreciation sent to ${selectedRecipient.name}.`,
      });
    } catch (saveError) {
      setSendStatus({
        type: "error",
        text:
          saveError instanceof Error
            ? saveError.message
            : "Could not save this appreciation.",
      });
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center gap-3 px-5 py-4">
        <span className="rounded-lg bg-rose-50 p-2 text-rose-600">
          <Heart className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Send Appreciation
          </h2>
          <p className="text-xs text-slate-500">
            Recognize a colleague for the great work they do.
          </p>
        </div>
      </header>

      <div className="grid min-h-[480px] grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] border-t border-slate-100">
        <section className="flex min-h-0 min-w-0 flex-col border-r border-slate-100 p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-800">
              Choose an Employee or Manager
            </h3>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-2">
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or ID"
                aria-label="Search employees and managers"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <StyledSelect
              value={department}
              onChange={setDepartment}
              options={[
                { value: "All Departments", label: "All Departments" },
                ...departments.map((item) => ({
                  value: item,
                  label: item,
                })),
              ]}
              ariaLabel="Filter by department"
              triggerClassName="!h-10 !rounded-lg !border-slate-200 !py-2 !pl-3 !pr-9 !text-xs !font-medium !shadow-none"
            />
          </div>

          <div className="h-[350px] overflow-hidden rounded-[12px] border border-slate-300 bg-[#fff] shadow-[0_0_0_1px_rgba(100,116,139,0.10),0_0_8px_1px_rgba(100,116,139,0.06)]">
            <table className="w-full table-fixed text-left">
              <thead className="bg-blue-100 text-xs font-semibold uppercase tracking-wide text-blue-950">
                <tr>
                  <th className="h-10 border-b border-blue-200 px-4 text-left">
                    Employees and Managers
                  </th>
                </tr>
              </thead>
            </table>
            <div className="task-details-scrollbar h-[308px] overflow-y-auto overflow-x-hidden">
              <table className="w-full table-fixed text-left">
                <tbody className="divide-y divide-slate-100">
                  {filteredRecipients.length === 0 ? (
                    <tr>
                      <td className="px-3 py-8 text-center text-sm text-slate-500">
                        No employees or managers match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredRecipients.map((recipient) => {
                      const isSelected =
                        recipient.employeeCode === selectedEmployeeCode;
                      return (
                        <tr
                          key={recipient.employeeCode}
                          className={`h-14 transition ${
                            isSelected
                              ? "bg-blue-50/70"
                              : "hover:bg-blue-50/40"
                          }`}
                        >
                          <td className="px-3 py-1.5">
                            <button
                              type="button"
                              onClick={() => selectRecipient(recipient)}
                              aria-pressed={isSelected}
                              className="flex w-full min-w-0 items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-slate-50 text-[11px] font-bold text-slate-600">
                                {getInitials(recipient.name)}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-blue-950">
                                  {recipient.name}
                                </span>
                                <span
                                  className="block truncate text-xs text-slate-500"
                                  title={`${recipient.type === "manager" ? "Manager" : "Employee"} · ${recipient.department}`}
                                >
                                  {recipient.type === "manager"
                                    ? "Manager"
                                    : "Employee"}{" "}
                                  · {recipient.department}
                                </span>
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <form
          onSubmit={handleSend}
          className="flex min-w-0 flex-col p-4 sm:p-5"
        >
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex min-h-[56px] items-center gap-3 rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 shadow-md">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-blue-700">
                {selectedRecipient ? (
                  <span className="text-xs font-bold">
                    {getInitials(selectedRecipient.name)}
                  </span>
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
              </span>
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Sending to
                </span>
                <span className="truncate text-base font-bold text-blue-950">
                  {selectedRecipient?.name ?? "Select someone from the list"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="appreciation-reason"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Appreciation reason
                </label>
                <input
                  id="appreciation-reason"
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    setSendStatus(null);
                  }}
                  disabled={!selectedRecipient}
                  placeholder="Write the appreciation reason"
                  maxLength={120}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="appreciation-message"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Greeting message
                </label>
                <textarea
                  id="appreciation-message"
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    setSendStatus(null);
                  }}
                  disabled={!selectedRecipient}
                  placeholder="Select a colleague to prepare a greeting."
                  maxLength={500}
                  className="h-40 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {message.length}/500
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3">
            {sendStatus && (
              <p
                role={sendStatus.type === "error" ? "alert" : "status"}
                className={`mb-3 rounded-lg px-3 py-2 text-sm ${
                  sendStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {sendStatus.text}
              </p>
            )}
            <button
              type="submit"
              disabled={!selectedRecipient || !reason.trim() || !message.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send className="h-4 w-4" />
              Send Appreciation
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default EngagementQuickActions;
