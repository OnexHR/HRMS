import React, { useMemo, useState } from "react";
import { Eye, Pencil, RotateCcw, Search, Trash2, Users } from "lucide-react";
import AddEmployeeModal, {
  type EmployeeFormValues,
} from "../EmployeeManagement/AddEmployeeModal";
import ProfileDetailsModal from "../EmployeeManagement/ProfileDetailsModal";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import { INITIAL_MANAGERS, type Manager } from "../directoryData";

const ManagerDirectory: React.FC = () => {
  const [managers, setManagers] = useState(INITIAL_MANAGERS);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [designation, setDesignation] = useState("All Designations");
  const [status, setStatus] = useState("All Status");
  const [viewingManager, setViewingManager] = useState<Manager | null>(null);
  const [editingManager, setEditingManager] = useState<Manager | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(managers.map((manager) => manager.department))),
    [managers],
  );
  const designations = useMemo(
    () => Array.from(new Set(managers.map((manager) => manager.designation))),
    [managers],
  );
  const filteredManagers = managers.filter((manager) => {
    const query = search.toLowerCase();
    const matchesSearch =
      manager.name.toLowerCase().includes(query) ||
      manager.email.toLowerCase().includes(query) ||
      manager.employeeCode.toLowerCase().includes(query);
    const matchesDepartment =
      department === "All Departments" || manager.department === department;
    const matchesDesignation =
      designation === "All Designations" || manager.designation === designation;
    const matchesStatus = status === "All Status" || manager.status === status;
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

  const updateManager = (
    employeeCode: string,
    values: EmployeeFormValues,
    reportingLabel?: string,
  ) => {
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
    setManagers((current) =>
      current.map((manager) =>
        manager.employeeCode === employeeCode
          ? {
              ...manager,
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
              reportingAdminId: values.manager,
              reportingTo: reportingLabel ?? "HR/Admin",
            }
          : manager,
      ),
    );
  };

  const removeManager = (manager: Manager) => {
    if (!window.confirm(`Remove ${manager.name} from the manager directory?`)) {
      return;
    }
    setManagers((current) =>
      current.filter((item) => item.employeeCode !== manager.employeeCode),
    );
  };

  const initialValues = (manager: Manager): Partial<EmployeeFormValues> => ({
    firstName: manager.firstName,
    lastName: manager.lastName,
    email: manager.email,
    department: manager.department,
    gender: manager.gender ?? "Prefer not to say",
    designation: manager.designation,
    joinDate: manager.joinDate ?? "",
    endDate: manager.endDate,
    manager: manager.reportingAdminId,
    phone: manager.phone,
    dateOfBirth: manager.dateOfBirth,
    emergencyContact: manager.emergencyContact,
    address: manager.address,
    skills: manager.skills,
    bio: manager.bio,
  });

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Users className="h-7 w-7 text-blue-600" />
            <h2 className="text-xl font-bold text-blue-950">Manager Directory</h2>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {filteredManagers.length} managers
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
              { value: "On Leave", label: "On Leave" },
            ]}
            ariaLabel="Filter by status"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className={`group flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              hasActiveFilters
                ? "border-blue-200 text-blue-700 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
                : "cursor-not-allowed border-gray-100 text-gray-300"
            }`}
          >
            <RotateCcw
              size={15}
              className={`transition-transform duration-300 ${
                hasActiveFilters ? "group-hover:-rotate-180" : ""
              }`}
            />
            Reset
          </button>
        </div>
      </div>

      <div className="w-full">
        <table className="w-full table-fixed text-center">
          <colgroup>
            <col className="w-[20%]" />
            <col className="w-[10%]" />
            <col className="w-[12%]" />
            <col className="w-[20%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
            <col className="w-[15%]" />
          </colgroup>
          <thead className="bg-blue-50 text-xs font-semibold uppercase tracking-wide text-blue-950">
            <tr>
              <th className="px-2 py-3 text-center">Manager</th>
              <th className="px-2 py-3 text-center">Employee ID</th>
              <th className="px-2 py-3 text-center">Department</th>
              <th className="px-2 py-3 text-center">Email</th>
              <th className="px-2 py-3 text-center">Team Size</th>
              <th className="px-2 py-3 text-center">Status</th>
              <th className="px-2 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredManagers.map((manager) => (
              <tr key={manager.employeeCode} className="transition hover:bg-blue-50/40">
                <td className="py-3 pl-4 pr-2">
                  <div className="flex w-full min-w-0 items-center justify-start gap-2">
                    <img
                      src={manager.image}
                      alt=""
                      className="h-8 w-8 shrink-0 rounded-full border border-blue-100 object-cover sm:h-9 sm:w-9"
                    />
                    <div className="min-w-0">
                      <p className="break-words text-xs font-semibold text-blue-950 sm:text-sm">{manager.name}</p>
                      <p className="break-words text-[10px] text-slate-500 sm:text-xs">{manager.designation}</p>
                    </div>
                  </div>
                </td>
                <td className="break-words px-2 py-3 text-sm text-slate-600">{manager.employeeCode}</td>
                <td className="break-words px-2 py-3 text-sm text-slate-600">{manager.department}</td>
                <td className="break-all px-2 py-3 text-sm text-slate-600">{manager.email}</td>
                <td className="px-2 py-3">
                  <div className="flex items-center justify-center gap-2 text-sm text-slate-700">
                    <Users size={17} className="text-blue-600" />
                    {manager.teamSize}
                  </div>
                </td>
                <td className="py-3 pl-4 pr-2">
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold sm:px-3 sm:text-xs ${
                      manager.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {manager.status}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <div className="flex justify-center gap-1">
                    <button
                      type="button"
                      title="View manager"
                      aria-label={`View ${manager.name}`}
                      onClick={() => setViewingManager(manager)}
                      className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      title="Edit manager"
                      aria-label={`Edit ${manager.name}`}
                      onClick={() => setEditingManager(manager)}
                      className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      title="Remove manager"
                      aria-label={`Remove ${manager.name}`}
                      onClick={() => removeManager(manager)}
                      className="rounded-lg border border-rose-100 p-1.5 text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredManagers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                  No managers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {viewingManager && (
        <ProfileDetailsModal
          profile={viewingManager}
          onClose={() => setViewingManager(null)}
        />
      )}
      {editingManager && (
        <AddEmployeeModal
          key={editingManager.employeeCode}
          role="manager"
          mode="edit"
          initialValues={initialValues(editingManager)}
          initialReportingOption={{
            value: editingManager.reportingAdminId,
            label: editingManager.reportingTo ?? "HR/Admin",
          }}
          onSave={(values, reportingLabel) =>
            updateManager(
              editingManager.employeeCode,
              values,
              reportingLabel,
            )
          }
          onClose={() => setEditingManager(null)}
        />
      )}
    </div>
  );
};

export default ManagerDirectory;
