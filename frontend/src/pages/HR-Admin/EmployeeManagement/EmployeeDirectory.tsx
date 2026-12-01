
import React, { useState } from "react";
import { Search, Users, MoreVertical, ArrowRight, RotateCcw } from "lucide-react";

interface Employee {
  id: string;
  name: string;
  designation: string;
  department: string;
  status: string;
  image: string;
}

const employees: Employee[] = [
  {
    id: "EMP001",
    name: "Aditya Sharma",
    designation: "Software Developer",
    department: "Engineering",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: "EMP002",
    name: "Sneha Roy",
    designation: "Frontend Developer",
    department: "Engineering",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=47",
  },
  {
    id: "EMP003",
    name: "Rohan Mehta",
    designation: "Backend Developer",
    department: "Engineering",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=13",
  },
  {
    id: "EMP004",
    name: "Priya Das",
    designation: "UI/UX Designer",
    department: "Design",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=44",
  },
  {
    id: "EMP005",
    name: "Arjun Singh",
    designation: "Product Manager",
    department: "Product",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=11",
  },
  {
    id: "EMP006",
    name: "Tanya Kapoor",
    designation: "HR Executive",
    department: "HR",
    status: "Active",
    image: "https://i.pravatar.cc/150?img=45",
  },
];

const EmployeeDirectory: React.FC = () => {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [designation, setDesignation] = useState("All Designations");
  const [status, setStatus] = useState("All Status");

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.id.toLowerCase().includes(search.toLowerCase()) ||
      employee.designation.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All Departments" ||
      employee.department === department;

    const matchesDesignation =
      designation === "All Designations" ||
      employee.designation === designation;

    const matchesStatus =
      status === "All Status" || employee.status === status;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesDesignation &&
      matchesStatus
    );
  });

  const resetFilters = () => {
    setSearch("");
    setDepartment("All Departments");
    setDesignation("All Designations");
    setStatus("All Status");
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-7 w-7 text-blue-600" />
          <h2 className="text-xl font-bold text-blue-950">
            Employee Directory
          </h2>
        </div>

        <button className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All <ArrowRight size={17} />
        </button>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="relative xl:col-span-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option>All Departments</option>
          <option>Engineering</option>
          <option>Design</option>
          <option>Product</option>
          <option>HR</option>
        </select>

        <select
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option>All Designations</option>
          {Array.from(new Set(employees.map((e) => e.designation))).map(
            (item) => (
              <option key={item}>{item}</option>
            )
          )}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
          <option>On Leave</option>
        </select>

        <button
          onClick={resetFilters}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          <RotateCcw size={15} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredEmployees.map((employee) => (
          <div
            key={employee.id}
            className="rounded-xl border border-gray-200 p-4 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={employee.image}
                  alt={employee.name}
                  className="h-16 w-16 rounded-full border border-gray-200 object-cover"
                />

                <div>
                  <h3 className="font-bold text-blue-950">
                    {employee.name}
                  </h3>
                  <p className="text-sm text-gray-500">{employee.id}</p>
                  <p className="text-sm text-gray-600">
                    {employee.designation}
                  </p>

                  <span className="mt-1 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                    {employee.department}
                  </span>
                </div>
              </div>

              <button className="text-gray-500 hover:text-blue-700">
                <MoreVertical size={20} />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                {employee.status}
              </span>

              <button className="flex items-center gap-2 rounded-full border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">
                View Profile <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <div className="py-10 text-center text-sm text-gray-500">
          No employees found.
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectory;
