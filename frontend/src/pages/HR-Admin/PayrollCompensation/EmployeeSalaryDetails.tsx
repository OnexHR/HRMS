import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  Eye,
  Search,
  Users,
  Wallet,
  X,
} from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

export const demoSalaryEmployees = [
  {
    id: "EMP001",
    roleType: "Employee",
    name: "Aarav Sharma",
    department: "Engineering",
    designation: "Software Developer",
    basic: "₹45,000",
    netSalary: "₹58,500",
    status: "Paid",
  },
  {
    id: "HR001",
    roleType: "HR",
    name: "Priya Gupta",
    department: "HR",
    designation: "HR Executive",
    basic: "₹35,000",
    netSalary: "₹43,200",
    status: "Paid",
  },
  {
    id: "MGR001",
    roleType: "Manager",
    name: "Rahul Verma",
    department: "Marketing",
    designation: "Marketing Manager",
    basic: "₹50,000",
    netSalary: "₹64,000",
    status: "Pending",
  },
  {
    id: "EMP002",
    roleType: "Employee",
    name: "Sneha Kapoor",
    department: "Finance",
    designation: "Accountant",
    basic: "₹38,000",
    netSalary: "₹46,500",
    status: "Paid",
  },
  {
    id: "EMP003",
    roleType: "Employee",
    name: "Karan Patel",
    department: "Engineering",
    designation: "Frontend Developer",
    basic: "₹42,000",
    netSalary: "₹54,000",
    status: "Pending",
  },
  {
    id: "MGR002",
    roleType: "Manager",
    name: "Manish Rao",
    department: "Operations",
    designation: "Operations Manager",
    basic: "₹47,000",
    netSalary: "₹61,000",
    status: "Paid",
  },
  {
    id: "HR002",
    roleType: "HR",
    name: "Neha Joshi",
    department: "HR",
    designation: "Senior HR Executive",
    basic: "₹39,000",
    netSalary: "₹48,200",
    status: "Paid",
  },
  {
    id: "HR003",
    roleType: "HR Admin",
    name: "Vikram Singh",
    department: "Administration",
    designation: "HR Administrator",
    basic: "₹44,000",
    netSalary: "₹55,200",
    status: "Pending",
  },
  {
    id: "MGR003",
    roleType: "Manager",
    name: "Riya Mehta",
    department: "Engineering",
    designation: "Engineering Manager",
    basic: "₹62,000",
    netSalary: "₹78,000",
    status: "Paid",
  },
  {
    id: "MGR004",
    roleType: "Manager",
    name: "Arjun Nair",
    department: "Finance",
    designation: "Finance Manager",
    basic: "₹58,000",
    netSalary: "₹72,000",
    status: "Pending",
  },
  {
    id: "EMP004",
    roleType: "Employee",
    name: "Pooja Das",
    department: "Sales",
    designation: "Sales Executive",
    basic: "₹36,000",
    netSalary: "₹45,200",
    status: "Paid",
  },
  {
    id: "ADM001",
    roleType: "Admin",
    name: "Dev Malhotra",
    department: "IT",
    designation: "IT Administrator",
    basic: "₹48,000",
    netSalary: "₹60,500",
    status: "Paid",
  },
];

export type EmployeeSalary = (typeof demoSalaryEmployees)[number];
const departments = [...new Set(demoSalaryEmployees.map((employee) => employee.department))].sort();
const parseSalary = (salary: string) => Number(salary.replace(/[^\d]/g, ""));
const formatSalary = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const EmployeeSalaryDetails: React.FC = () => {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeeSalary | null>(null);

  const filteredEmployees = demoSalaryEmployees.filter((employee) => {
    const matchesSearch =
      `${employee.name} ${employee.id} ${employee.department} ${employee.designation}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesDepartment =
      departmentFilter === "All" || employee.department === departmentFilter;
    const matchesStatus = statusFilter === "All" || employee.status === statusFilter;
    return matchesSearch && matchesDepartment && matchesStatus;
  });
  const salaryDifference = selectedEmployee
    ? parseSalary(selectedEmployee.netSalary) -
      parseSalary(selectedEmployee.basic)
    : 0;

  useEffect(() => {
    if (!selectedEmployee) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedEmployee(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedEmployee]);

  return (
    <>
      <section
        aria-labelledby="employee-salary-details-title"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="employee-salary-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Employee Salary Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Salary and payment status by employee
              </p>
            </div>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.3fr)_minmax(190px,1fr)_minmax(180px,1fr)]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Search employees
            </span>
            <span className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, ID, department..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Department
            </span>
            <StyledSelect
              value={departmentFilter}
              onChange={setDepartmentFilter}
              options={[
                { value: "All", label: "All departments" },
                ...departments.map((department) => ({
                  value: department,
                  label: department,
                })),
              ]}
              ariaLabel="Filter employees by department"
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
                { value: "All", label: "All statuses" },
                { value: "Paid", label: "Paid" },
                { value: "Pending", label: "Pending" },
              ]}
              ariaLabel="Filter employees by payment status"
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>
        </div>

        <div className="announcement-list-frame overflow-hidden rounded-xl">
          <div className="w-full overflow-hidden">
            <div
              role="table"
              aria-label="Employee salary details"
              className="w-full min-w-0 text-sm"
            >
              <div role="rowgroup" className="bg-blue-100 text-slate-700">
                <div
                  role="row"
                  className="grid h-[52px] pr-[10px]"
                  style={{
                    gridTemplateColumns: "18% 9% 14% 18% 12% 12% 9% 8%",
                  }}
                >
                  {[
                    "Name",
                    "ID",
                    "Department",
                    "Designation",
                    "Basic salary",
                    "Net salary",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <div
                      key={heading}
                      role="columnheader"
                      className="flex items-center justify-center px-2 text-center font-semibold"
                    >
                      {heading}
                    </div>
                  ))}
                </div>
              </div>
              <div
                role="rowgroup"
                className="employee-salary-scroll bg-white"
                tabIndex={0}
              >
                {filteredEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    role="row"
                    className="grid h-16 border-b border-slate-100 text-center transition-colors last:border-0 hover:bg-blue-50/40"
                    style={{
                      gridTemplateColumns: "18% 9% 14% 18% 12% 12% 9% 8%",
                    }}
                  >
                    <div
                      role="cell"
                      className="flex min-w-0 items-center justify-center px-2 font-semibold text-slate-800"
                    >
                      <span className="max-w-full truncate font-semibold text-slate-800">
                        {employee.name}
                      </span>
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center whitespace-nowrap px-2 text-xs font-medium text-slate-500"
                    >
                      {employee.id}
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center px-2 text-slate-600"
                    >
                      {employee.department}
                    </div>
                    <div
                      role="cell"
                      className="flex min-w-0 items-center justify-center px-2 text-slate-600"
                    >
                      <span className="max-w-full truncate">
                        {employee.designation}
                      </span>
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center whitespace-nowrap px-2 text-slate-700"
                    >
                      {employee.basic}
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center whitespace-nowrap px-2 font-semibold text-slate-800"
                    >
                      {employee.netSalary}
                    </div>
                    <div role="cell" className="flex items-center justify-center px-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          employee.status === "Paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </div>
                    <div role="cell" className="flex items-center justify-center px-2">
                      <button
                        type="button"
                        aria-label={`View salary details for ${employee.name}`}
                        onClick={() => setSelectedEmployee(employee)}
                        className="inline-grid h-10 w-10 place-items-center rounded-full border border-blue-200 text-blue-600 transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                      >
                        <Eye size={17} />
                      </button>
                    </div>
                  </div>
                ))}

                {filteredEmployees.length === 0 && (
                  <div
                    role="row"
                    className="flex h-20 items-center justify-center text-slate-500"
                  >
                    <div role="cell">No employees found.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedEmployee &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedEmployee(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="employee-salary-dialog-title"
              className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
            >
              <header className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
                    <Wallet size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Employee salary details
                    </p>
                    <h2
                      id="employee-salary-dialog-title"
                      className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                      {selectedEmployee.name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      {selectedEmployee.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close employee salary details"
                  onClick={() => setSelectedEmployee(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Role type
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-[#14226B]">
                      {selectedEmployee.roleType}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Department
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm font-bold text-[#14226B]">
                      <Building2 size={16} className="text-blue-600" />
                      {selectedEmployee.department}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Designation
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-[#14226B]">
                      {selectedEmployee.designation}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Wallet size={18} className="text-blue-600" />
                    <h3 className="text-sm font-bold text-[#14226B]">
                      Salary summary
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-medium text-slate-500">
                        Basic salary
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-800">
                        {selectedEmployee.basic}
                      </p>
                    </div>
                    <div className="rounded-xl bg-violet-50 p-4">
                      <p className="text-xs font-medium text-violet-700">
                        Net minus basic
                      </p>
                      <p className="mt-1 text-xl font-bold text-violet-900">
                        {formatSalary(salaryDifference)}
                      </p>
                      <p className="mt-1 text-[11px] leading-4 text-violet-700/80">
                        Difference between listed amounts
                      </p>
                    </div>
                    <div className="rounded-xl bg-blue-50 p-4">
                      <p className="text-xs font-medium text-blue-700">
                        Net salary
                      </p>
                      <p className="mt-1 text-xl font-bold text-blue-900">
                        {selectedEmployee.netSalary}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-500">
                        Basic salary as a share of net
                      </span>
                      <span className="font-semibold text-slate-700">
                        {Math.round(
                          (parseSalary(selectedEmployee.basic) /
                            parseSalary(selectedEmployee.netSalary)) *
                            100,
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${
                            (parseSalary(selectedEmployee.basic) /
                              parseSalary(selectedEmployee.netSalary)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="text-sm font-semibold text-slate-600">
                    Payment status
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedEmployee.status === "Paid"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {selectedEmployee.status}
                  </span>
                </div>
              </div>

            </section>
          </div>,
          document.body,
        )}
    </>
  );
};

export default EmployeeSalaryDetails;
