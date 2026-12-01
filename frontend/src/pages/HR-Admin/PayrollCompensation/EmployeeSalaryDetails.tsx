
import React, { useState } from "react";
import { Users, Search, Eye } from "lucide-react";

const employees = [
  {
    id: "EMP001",
    name: "Aarav Sharma",
    department: "Engineering",
    designation: "Software Developer",
    basic: "₹45,000",
    netSalary: "₹58,500",
    status: "Paid",
  },
  {
    id: "EMP002",
    name: "Priya Gupta",
    department: "HR",
    designation: "HR Executive",
    basic: "₹35,000",
    netSalary: "₹43,200",
    status: "Paid",
  },
  {
    id: "EMP003",
    name: "Rahul Verma",
    department: "Marketing",
    designation: "Marketing Manager",
    basic: "₹50,000",
    netSalary: "₹64,000",
    status: "Pending",
  },
  {
    id: "EMP004",
    name: "Sneha Kapoor",
    department: "Finance",
    designation: "Accountant",
    basic: "₹38,000",
    netSalary: "₹46,500",
    status: "Paid",
  },
  {
    id: "EMP005",
    name: "Karan Patel",
    department: "Engineering",
    designation: "Frontend Developer",
    basic: "₹42,000",
    netSalary: "₹54,000",
    status: "Pending",
  },
];

const EmployeeSalaryDetails: React.FC = () => {
  const [search, setSearch] = useState("");

  const filteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.id} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Salary Details
          </h2>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search employees..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-700">
              <th className="px-3 py-3 font-semibold">Employee</th>
              <th className="px-3 py-3 font-semibold">Department</th>
              <th className="px-3 py-3 font-semibold">Designation</th>
              <th className="px-3 py-3 font-semibold">Basic Salary</th>
              <th className="px-3 py-3 font-semibold">Net Salary</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.map((employee) => (
              <tr key={employee.id} className="border-b border-slate-100">
                <td className="px-3 py-3">
                  <p className="font-semibold text-slate-800">
                    {employee.name}
                  </p>
                  <p className="text-xs text-slate-500">{employee.id}</p>
                </td>
                <td className="px-3 py-3 text-slate-600">
                  {employee.department}
                </td>
                <td className="px-3 py-3 text-slate-600">
                  {employee.designation}
                </td>
                <td className="px-3 py-3 text-slate-700">
                  {employee.basic}
                </td>
                <td className="px-3 py-3 font-semibold text-slate-800">
                  {employee.netSalary}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      employee.status === "Paid"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {employee.status}
                  </span>
                </td>
                <td className="px-3 py-3 text-center">
                  <button
                    type="button"
                    aria-label={`View salary details for ${employee.name}`}
                    className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}

            {filteredEmployees.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-8 text-center text-slate-500"
                >
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeSalaryDetails;
