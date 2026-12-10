import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Search, Trash2, Users } from "lucide-react";
import AddEmployeeModal, {
  type EmployeeFormValues,
} from "./AddEmployeeModal";
import ConfirmationModal from "../../../components/ConfirmationModal";
import FilterResetButton from "../../../components/FilterResetButton";
import ProfileDetailsModal from "./ProfileDetailsModal";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import { INITIAL_EMPLOYEES, type Employee } from "../directoryData";

const EmployeeDirectory: React.FC<{ onEmployeesChange?: (employees: Employee[]) => void }> = ({ onEmployeesChange }) => {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [designation, setDesignation] = useState("All Designations");
  const [status, setStatus] = useState("All Status");
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeToRemove, setEmployeeToRemove] = useState<Employee | null>(null);

  useEffect(() => {
    onEmployeesChange?.(employees);
  }, [employees, onEmployeesChange]);

  const designations = useMemo(
    () => Array.from(new Set(employees.map((employee) => employee.designation))),
    [employees],
  );
  const departments = useMemo(
    () => Array.from(new Set(employees.map((employee) => employee.department))),
    [employees],
  );

  const filteredEmployees = employees.filter((employee) => {
    const query = search.toLowerCase();
    const matchesSearch =
      employee.name.toLowerCase().includes(query) ||
      employee.email.toLowerCase().includes(query) ||
      employee.employeeCode.toLowerCase().includes(query);
    const matchesDepartment =
      department === "All Departments" || employee.department === department;
    const matchesDesignation =
      designation === "All Designations" || employee.designation === designation;
    const matchesStatus = status === "All Status" || employee.status === status;
    return matchesSearch && matchesDepartment && matchesDesignation && matchesStatus;
  });
  const hasActiveFilters =
    Boolean(search.trim()) ||
    department !== "All Departments" ||
    designation !== "All Designations" ||
    status !== "All Status";

  const resetFilters = () => {
    setSearch("");
    setDepartment("All Departments");
    setDesignation("All Designations");
    setStatus("All Status");
  };

  const updateEmployee = (
    employeeId: string,
    values: EmployeeFormValues,
    reportingLabel?: string,
  ) => {
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
    setEmployees((current) =>
      current.map((employee) =>
        employee.employeeCode === employeeId
          ? {
              ...employee,
              firstName: values.firstName,
              lastName: values.lastName,
              name,
              email: values.email,
              phone: values.phone,
              department: values.department,
              designation: values.designation,
              gender: values.gender,
              joinDate: values.joinDate,
              endDate: values.endDate,
              dateOfBirth: values.dateOfBirth,
              emergencyContact: values.emergencyContact,
              address: values.address,
              skills: values.skills,
              bio: values.bio,
              reportingManagerId: values.manager,
              reportingTo: values.manager ? reportingLabel ?? "Manager" : "No manager",
            }
          : employee,
      ),
    );
  };

  const initialValues = (employee: Employee): Partial<EmployeeFormValues> => ({
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    department: employee.department,
    gender: employee.gender ?? "Prefer not to say",
    designation: employee.designation,
    joinDate: employee.joinDate ?? "",
    endDate: employee.endDate,
    phone: employee.phone,
    dateOfBirth: employee.dateOfBirth,
    emergencyContact: employee.emergencyContact,
    address: employee.address,
    skills: employee.skills,
    bio: employee.bio,
    manager: employee.reportingManagerId,
  });

  const removeEmployee = (employee: Employee) => {
    setEmployeeToRemove(employee);
  };

  const confirmRemoveEmployee = () => {
    if (!employeeToRemove) return;
    setEmployees((current) =>
      current.filter((item) => item.employeeCode !== employeeToRemove.employeeCode),
    );
    setEmployeeToRemove(null);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Users className="h-7 w-7 text-blue-600" />
            <h2 className="text-xl font-bold text-blue-950">Employee Directory</h2>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {filteredEmployees.length} employees
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search name, email or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <StyledSelect
            value={department}
            onChange={setDepartment}
            options={[
              { value: "All Departments", label: "All Departments" },
              ...departments.map((item) => ({ value: item, label: item })),
            ]}
            ariaLabel="Filter by department"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <StyledSelect
            value={designation}
            onChange={setDesignation}
            options={[
              { value: "All Designations", label: "All Designations" },
              ...designations.map((item) => ({ value: item, label: item })),
            ]}
            ariaLabel="Filter by designation"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <StyledSelect
            value={status}
            onChange={setStatus}
            options={[
              { value: "All Status", label: "All Status" },
              { value: "Active", label: "Active" },
              { value: "Inactive", label: "Inactive" },
              { value: "On Leave", label: "On Leave" },
            ]}
            ariaLabel="Filter by status"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <FilterResetButton onClick={resetFilters} disabled={!hasActiveFilters} />
        </div>
      </div>

      <div className="max-h-[700px] overflow-auto">
        <table className="w-full min-w-[900px] text-center">
          <thead className="sticky top-0 z-10 bg-blue-50 text-xs font-semibold uppercase tracking-wide text-blue-950">
            <tr>
              <th className="px-5 py-3 text-center">Employee</th>
              <th className="px-5 py-3 text-center">Employee ID</th>
              <th className="px-5 py-3 text-center">Department</th>
              <th className="px-5 py-3 text-center">Email</th>
              <th className="px-5 py-3 text-center">Status</th>
              <th className="px-5 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEmployees.map((employee) => (
              <tr key={employee.employeeCode} className="transition hover:bg-blue-50/40">
                <td className="px-5 py-3">
                  <div className="grid w-full min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-3">
                    <img
                      src={employee.image}
                      alt=""
                      className="h-10 w-10 rounded-full border border-blue-100 object-cover"
                    />
                    <div className="min-w-0 text-center">
                      <p className="text-sm font-semibold text-blue-950">{employee.name}</p>
                      <p className="text-xs text-slate-500">{employee.designation}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{employee.employeeCode}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{employee.department}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{employee.email}</td>
                <td className="px-5 py-3">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {employee.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      title="View employee"
                      aria-label={`View ${employee.name}`}
                      onClick={() => setViewingEmployee(employee)}
                      className="rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      title="Edit employee"
                      aria-label={`Edit ${employee.name}`}
                      onClick={() => setEditingEmployee(employee)}
                      className="rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      title="Remove employee"
                      aria-label={`Remove ${employee.name}`}
                      onClick={() => removeEmployee(employee)}
                      className="rounded-lg border border-rose-100 p-2 text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredEmployees.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {viewingEmployee && (
        <ProfileDetailsModal
          profile={viewingEmployee}
          onClose={() => setViewingEmployee(null)}
        />
      )}
      {editingEmployee && (
        <AddEmployeeModal
          key={editingEmployee.employeeCode}
          mode="edit"
          role="employee"
          initialValues={initialValues(editingEmployee)}
          initialReportingOption={{
            value: editingEmployee.reportingManagerId,
            label: editingEmployee.reportingTo || "Reporting manager",
          }}
          onSave={(values, reportingLabel) =>
            updateEmployee(editingEmployee.employeeCode, values, reportingLabel)
          }
          onClose={() => setEditingEmployee(null)}
        />
      )}
      {employeeToRemove && (
        <ConfirmationModal
          eyebrow="Employee management"
          subtitle={employeeToRemove.name}
          message={<>Remove “{employeeToRemove.name}” from the employee directory? This action cannot be undone.</>}
          confirmLabel="Remove employee"
          icon={Trash2}
          onCancel={() => setEmployeeToRemove(null)}
          onConfirm={confirmRemoveEmployee}
        />
      )}
    </div>
  );
};

export default EmployeeDirectory;
