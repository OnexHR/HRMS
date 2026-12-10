import React, { useState } from "react";
import { Users } from "lucide-react";
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from "../directoryData";

const ManagerTeams: React.FC = () => {
  const [selectedManagerId, setSelectedManagerId] = useState(
    INITIAL_MANAGERS[0]?.employeeCode ?? "",
  );
  const selectedManager = INITIAL_MANAGERS.find(
    (manager) => manager.employeeCode === selectedManagerId,
  );
  const teamMembers = selectedManager
    ? INITIAL_EMPLOYEES.filter(
        (employee) =>
          employee.reportingManagerId === selectedManager.employeeCode &&
          employee.employeeCode !== selectedManager.employeeCode,
      )
    : [];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <h2 className="text-xl font-bold text-blue-950">
          Manager-wise Employee Teams
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select a manager to view their team members.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)]">
        <nav
          aria-label="Managers"
          className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-3 flex min-h-[56px] items-center justify-between px-1 py-1">
            <div>
              <p className="text-sm font-bold text-slate-800">Managers</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose a manager to view their team
              </p>
            </div>
            <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-xs font-semibold text-white shadow-sm shadow-blue-200">
              {INITIAL_MANAGERS.length}
            </span>
          </div>
          <ul className="h-[360px] shrink-0 space-y-1.5 overflow-y-auto pr-1">
            {INITIAL_MANAGERS.map((manager) => {
              const memberCount = INITIAL_EMPLOYEES.filter(
                (employee) =>
                  employee.reportingManagerId === manager.employeeCode &&
                  employee.employeeCode !== manager.employeeCode,
              ).length;
              const isSelected = selectedManagerId === manager.employeeCode;

              return (
                <li key={manager.employeeCode}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedManagerId(manager.employeeCode)}
                    className={`relative flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                      isSelected
                        ? "border-blue-200 bg-blue-50 text-blue-950 shadow-sm"
                        : "border-transparent bg-white text-slate-700 hover:border-blue-100 hover:bg-blue-50/40"
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-1 rounded-l-lg bg-gradient-to-b from-[#0B1F4D] to-[#1D5BFF]"
                      />
                    )}
                    <img
                      src={manager.image}
                      alt=""
                      className={`h-10 w-10 shrink-0 rounded-full border object-cover ${
                        isSelected ? "border-blue-200" : "border-white"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {manager.name}
                      </span>
                      <span className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="text-xs leading-4 text-slate-500">
                          {manager.designation}
                        </span>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                          {manager.department}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isSelected
                          ? "bg-blue-700 text-white"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {memberCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {selectedManager ? (
            <>
              <div className="mb-3 flex min-h-[56px] flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-blue-950">Team Members</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Employees reporting to the selected manager
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1.5 text-sm font-semibold text-white shadow-md shadow-blue-200">
                  <Users size={16} />
                  {teamMembers.length}{" "}
                  {teamMembers.length === 1 ? "team member" : "team members"}
                </span>
              </div>
              {teamMembers.length > 0 ? (
                <ul className="h-[360px] divide-y divide-slate-100 overflow-y-auto">
                  {teamMembers.map((employee) => (
                    <li
                      key={employee.employeeCode}
                      className="flex flex-wrap items-center gap-3 px-2.5 py-3 transition hover:bg-blue-50/40"
                    >
                      <img
                        src={employee.image}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-full border border-blue-100 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {employee.name}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                            {employee.designation}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {employee.department}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {employee.employeeCode}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-200 px-4 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No employees assigned to this manager yet.
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              No managers available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerTeams;
