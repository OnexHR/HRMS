import React from "react";
import { useSearchParams } from "react-router-dom";
import { Ban, Download, Eye, MailPlus, Pencil, Search, ShieldCheck, Trash2, UserCog, UserRoundCheck, UserRoundPlus, Users } from "lucide-react";
import { Card, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import FilterResetButton from "../../components/FilterResetButton";
import ConfirmationModal from "../../components/ConfirmationModal";
import ManagerDirectory from "../HR-Admin/ManagerManagement/ManagerDirectory";
import DepartmentWiseManagers from "../HR-Admin/ManagerManagement/DepartmentWiseManagers";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { DataTable, OrgStatCard, PageShell, PersonCell, Tabs } from "./Layout";
import { newId } from "./data";
import type { Admin } from "./data";
import { useOrg } from "./store";
import AddEmployeeModal, { type EmployeeFormValues } from "../HR-Admin/EmployeeManagement/AddEmployeeModal";
import ProfileDetailsModal, { type DirectoryProfile } from "../HR-Admin/EmployeeManagement/ProfileDetailsModal";
import { INITIAL_MANAGERS, type Manager } from "../HR-Admin/directoryData";
import { downloadCsv } from "../ManagerDashboard/ui";
import { formatProfileId } from "../../lib/sessionIdentity";

const Admins: React.FC = () => {
  const [params] = useSearchParams();
  const { data, set, log, notify } = useOrg();
  const [addingAdmin, setAddingAdmin] = React.useState(() => Boolean(params.get("new")));
  const [addingManager, setAddingManager] = React.useState(false);
  const [role, setRole] = React.useState("All HR Roles");
  const [search, setSearch] = React.useState("");
  const [group, setGroup] = React.useState<"admins" | "managers">("admins");
  const [department, setDepartment] = React.useState("All Departments");
  const [statusFilter, setStatusFilter] = React.useState("All Status");
  const [viewingAdmin, setViewingAdmin] = React.useState<Admin | null>(null);
  const [editingAdmin, setEditingAdmin] = React.useState<Admin | null>(null);
  const [adminToRemove, setAdminToRemove] = React.useState<Admin | null>(null);
  const [visibleManagers, setVisibleManagers] = React.useState<Manager[]>(INITIAL_MANAGERS);
  const updateVisibleManagers = React.useCallback((next: Manager[]) => setVisibleManagers(next), []);
  const hrAdmins = data.admins.filter((a) => a.role === "HR Admin");
  const managers = data.admins.filter((a) => a.role === "Manager");
  const groupRoles: Admin["role"][] = group === "managers" ? ["Manager"] : ["HR Admin"];
  const hrDepartments = Array.from(new Set(hrAdmins.map((a) => a.department)));
  const additionalManagers = React.useMemo<Manager[]>(() => data.admins
    .filter((admin) => admin.role === "Manager" && admin.id.startsWith("MGR-"))
    .map((admin) => {
      const [firstName = "", ...lastNames] = admin.name.trim().split(/\s+/);
      return {
        type: "manager",
        employeeCode: admin.id,
        firstName,
        lastName: lastNames.join(" "),
        name: admin.name,
        email: admin.email,
        phone: admin.phone ?? "",
        department: admin.department,
        designation: admin.designation ?? "Manager",
        status: admin.status,
        image: admin.image ?? `https://i.pravatar.cc/100?u=${encodeURIComponent(admin.email)}`,
        joinDate: admin.joinDate ?? "",
        endDate: admin.endDate ?? "",
        gender: admin.gender ?? "Prefer not to say",
        dateOfBirth: admin.dateOfBirth ?? "",
        emergencyContact: admin.emergencyContact ?? "",
        address: admin.address ?? "",
        skills: admin.skills ?? "",
        bio: admin.bio ?? "",
        reportingAdminId: admin.reportingAdminId ?? "",
        reportingTo: admin.reportingTo ?? "HR/Admin",
        teamSize: admin.teamSize ?? 0,
      };
    }), [data.admins]);
  const initialReportingOption = React.useMemo(() => {
    const hrAdmin = data.admins.find((admin) => admin.role === "HR Admin");
    return hrAdmin ? { value: hrAdmin.id, label: `${hrAdmin.name} · ${hrAdmin.email}` } : undefined;
  }, [data.admins]);

  const list = hrAdmins.filter((a) =>
    (role === "All HR Roles" || a.role === role)
    && (department === "All Departments" || a.department === department)
    && (statusFilter === "All Status" || a.status === statusFilter)
    && (!search.trim() || `${a.id} ${a.name} ${a.email}`.toLowerCase().includes(search.trim().toLowerCase())),
  );
  const hasActiveFilters = Boolean(search.trim())
    || role !== "All HR Roles"
    || department !== "All Departments"
    || statusFilter !== "All Status";
  const resetFilters = () => {
    setSearch("");
    setRole("All HR Roles");
    setDepartment("All Departments");
    setStatusFilter("All Status");
  };
  const exportHrAdmins = () => {
    downloadCsv("hr-admin-directory.csv", [
      ["HR Admin ID", "Name", "Department", "Email", "Status"],
      ...list.map((admin) => [
        formatProfileId(admin.id, "admin"),
        admin.name,
        admin.department,
        admin.email,
        admin.status,
      ]),
    ]);
    notify(`Exported ${list.length} HR Admins.`, "success");
  };
  const exportManagers = () => {
    downloadCsv("manager-directory.csv", [
      ["Manager ID", "Name", "Designation", "Department", "Email", "Phone", "Team Size", "Status", "Join Date", "Reports To"],
      ...visibleManagers.map((manager) => [
        formatProfileId(manager.employeeCode, "manager"),
        manager.name,
        manager.designation,
        manager.department,
        manager.email,
        manager.phone,
        manager.teamSize ?? 0,
        manager.status,
        manager.joinDate ?? "",
        manager.reportingTo ?? "",
      ]),
    ]);
    notify(`Exported ${visibleManagers.length} Managers.`, "success");
  };
  const setStatus = (a: Admin, status: Admin["status"], message: string) => {
    set("admins", (all) => all.map((x) => (x.id === a.id ? { ...x, status } : x)));
    log(message, status === "Suspended" ? "red" : "blue");
    notify(`${message}.`, status === "Suspended" ? "danger" : "success");
  };
  const confirmRemoveAdmin = () => {
    if (!adminToRemove) return;
    set("admins", (all) => all.filter((x) => x.id !== adminToRemove.id));
    log(`Removed ${adminToRemove.name} from HR Admin access`, "red");
    notify(`${adminToRemove.name} was removed.`, "danger");
    setAdminToRemove(null);
  };
  const saveAdmin = (values: EmployeeFormValues) => {
    if (!editingAdmin) return;
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
    const email = values.email.trim().toLowerCase();
    if (data.admins.some((admin) => admin.id !== editingAdmin.id && admin.email.toLowerCase() === email)) {
      throw new Error("This email is already in use.");
    }
    set("admins", (all) => all.map((admin) => admin.id === editingAdmin.id ? {
      ...admin,
      name,
      email,
      department: values.department,
      designation: values.designation.trim(),
      phone: values.phone.trim(),
      gender: values.gender,
      joinDate: values.joinDate,
      endDate: values.endDate,
      dateOfBirth: values.dateOfBirth,
      emergencyContact: values.emergencyContact.trim(),
      address: values.address.trim(),
      skills: values.skills,
      bio: values.bio.trim(),
    } : admin));
    log(`Updated ${name}'s HR Admin profile`);
    notify(`Saved changes to ${name}.`);
    setEditingAdmin(null);
  };
  const addHrAdmin = (values: EmployeeFormValues) => {
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
    const email = values.email.trim().toLowerCase();
    if (data.admins.some((admin) => admin.email.toLowerCase() === email)) {
      throw new Error("This email already has access.");
    }
    set("admins", (all) => [...all, {
      id: newId("ADM"),
      name,
      email,
      role: "HR Admin",
      department: values.department,
      status: "Active",
      lastActive: "Never",
      designation: values.designation.trim() || "HR Admin",
      phone: values.phone.trim(),
      gender: values.gender,
      joinDate: values.joinDate,
      endDate: values.endDate,
      dateOfBirth: values.dateOfBirth,
      emergencyContact: values.emergencyContact.trim(),
      address: values.address.trim(),
      skills: values.skills,
      bio: values.bio.trim(),
      reportingTo: "Organization Admin",
    }]);
    log(`Added ${name} as an HR Admin`);
    notify(`${name} was added as an HR Admin.`, "success");
    setAddingAdmin(false);
  };
  const addManagerToOrg = (manager: Manager) => {
    if (data.admins.some((admin) => admin.email.toLowerCase() === manager.email.toLowerCase())) {
      throw new Error("This email already has access.");
    }
    set("admins", (all) => [...all, {
      id: manager.employeeCode,
      name: manager.name,
      email: manager.email,
      role: "Manager",
      department: manager.department,
      status: "Active",
      lastActive: "Never",
      designation: manager.designation,
      phone: manager.phone,
      gender: manager.gender,
      joinDate: manager.joinDate,
      endDate: manager.endDate,
      dateOfBirth: manager.dateOfBirth,
      emergencyContact: manager.emergencyContact,
      address: manager.address,
      skills: manager.skills ?? "",
      bio: manager.bio,
      reportingTo: manager.reportingTo,
      reportingAdminId: manager.reportingAdminId,
      image: manager.image,
      teamSize: manager.teamSize,
    }]);
    log(`Added ${manager.name} as a Manager`);
    notify(`${manager.name} was added as a Manager.`, "success");
  };
  const updateManagerInOrg = (manager: Manager) => {
    if (!manager.employeeCode.startsWith("MGR-")) return;
    const email = manager.email.trim().toLowerCase();
    if (data.admins.some((admin) => admin.id !== manager.employeeCode && admin.email.toLowerCase() === email)) {
      throw new Error("This email already has access.");
    }
    set("admins", (all) => all.map((admin) => admin.id === manager.employeeCode ? {
      ...admin,
      name: manager.name,
      email,
      department: manager.department,
      designation: manager.designation,
      phone: manager.phone,
      gender: manager.gender,
      joinDate: manager.joinDate,
      endDate: manager.endDate,
      dateOfBirth: manager.dateOfBirth,
      emergencyContact: manager.emergencyContact,
      address: manager.address,
      skills: manager.skills ?? "",
      bio: manager.bio,
      reportingTo: manager.reportingTo,
      reportingAdminId: manager.reportingAdminId,
    } : admin));
  };
  const removeManagerFromOrg = (manager: Manager) => {
    if (!manager.employeeCode.startsWith("MGR-")) return;
    set("admins", (all) => all.filter((admin) => admin.id !== manager.employeeCode));
    log(`Removed ${manager.name} from Manager access`, "red");
    notify(`${manager.name} was removed.`, "danger");
  };

  return (
    <PageShell
      crumb="HR & Managers"
      title="HR & Managers"
      subtitle="Give your HR team and managers access to run their parts of the organization."
      icon={UserCog}
      actions={
        <PrimaryButton onClick={() => group === "managers" ? setAddingManager(true) : setAddingAdmin(true)}>
          <UserRoundPlus size={16} />{group === "managers" ? "Add Manager" : "Add HR Admin"}
        </PrimaryButton>
      }
    >
      <div className="rounded-xl border border-[#DCE6F7] bg-white p-3 shadow-[0_4px_16px_rgba(30,64,120,.06)]">
        <Tabs
          tabs={[["admins", "HR Admins"], ["managers", "Managers"]] as const}
          value={group}
          onChange={(next) => {
            setGroup(next);
            setRole("All HR Roles");
            setDepartment("All Departments");
            setStatusFilter("All Status");
          }}
          showBorder={false}
          right={
            <button
              type="button"
              onClick={group === "admins" ? exportHrAdmins : exportManagers}
              className="flex h-10 items-center gap-2 rounded-lg bg-[#1F63E8] px-4 text-[13px] font-bold text-white transition hover:bg-[#1850C0]"
            >
              <Download size={15} />
              Export CSV
            </button>
          }
        />
      </div>

      <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 shadow-[0_4px_16px_rgba(30,64,120,.06)] sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {group === "admins" ? (
            <>
              <OrgStatCard label="HR Admins" value={hrAdmins.length} sub="People operations" icon={Users} tone="blue" />
              <OrgStatCard label="Active HR Admins" value={hrAdmins.filter((a) => a.status === "Active").length} sub="Currently active" icon={ShieldCheck} tone="green" />
              <OrgStatCard label="Pending HR Invites" value={hrAdmins.filter((a) => a.status === "Invited").length} sub="Not signed in yet" icon={MailPlus} tone="orange" />
              <OrgStatCard label="Suspended HR Admins" value={hrAdmins.filter((a) => a.status === "Suspended").length} sub="Access suspended" icon={UserRoundCheck} tone="purple" />
            </>
          ) : (
            <>
              <OrgStatCard label="Managers" value={managers.length} sub="Department leads" icon={UserCog} tone="blue" />
              <OrgStatCard label="Active Managers" value={managers.filter((a) => a.status === "Active").length} sub="Currently active" icon={UserRoundCheck} tone="green" />
              <OrgStatCard label="Pending Invites" value={managers.filter((a) => a.status === "Invited").length} sub="Not signed in yet" icon={MailPlus} tone="orange" />
              <OrgStatCard label="Suspended Managers" value={managers.filter((a) => a.status === "Suspended").length} sub="Access suspended" icon={ShieldCheck} tone="purple" />
            </>
          )}
        </div>
      </section>

      {group === "managers" ? (
        <div className="space-y-6">
          <ManagerDirectory
            addingManager={addingManager}
            onAddClose={() => setAddingManager(false)}
            initialReportingOption={initialReportingOption}
            onManagerCreated={addManagerToOrg}
            onManagerUpdated={updateManagerInOrg}
            onManagerRemoved={removeManagerFromOrg}
            onVisibleManagersChange={updateVisibleManagers}
            additionalManagers={additionalManagers}
          />
          <DepartmentWiseManagers />
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Users className="h-7 w-7 text-blue-600" />
                <h2 className="text-xl font-bold text-blue-950">HR Admin Directory</h2>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {list.length} HR Admins
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  aria-label="Search HR Admins"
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
                  ...hrDepartments.map((item) => ({ value: item, label: item })),
                ]}
                ariaLabel="Filter by department"
                triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
              />
              <StyledSelect
                value={role}
                onChange={setRole}
                options={[
                  { value: "All HR Roles", label: "All HR Roles" },
                  ...groupRoles.map((item) => ({ value: item, label: item })),
                ]}
                ariaLabel="Filter by HR role"
                triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
              />
              <StyledSelect
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: "All Status", label: "All Status" },
                  ...["Active", "Invited", "Suspended"].map((item) => ({ value: item, label: item })),
                ]}
                ariaLabel="Filter by status"
                triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
              />
              <FilterResetButton onClick={resetFilters} disabled={!hasActiveFilters} />
            </div>
            <DataTable<Admin>
              rows={list}
              rowKey={(a) => a.id}
              noun="HR admins"
              empty={hrAdmins.length ? "No HR admins match these filters." : "No HR Admins yet — add your first HR Admin."}
              columns={[
                { label: "Name", render: (a) => <PersonCell name={a.name} /> },
                { label: "HR ID", render: (a) => a.id },
                { label: "Department", render: (a) => a.department },
                { label: "Email", render: (a) => a.email },
                { label: "Status", render: (a) => <Pill text={a.status} tone={a.status === "Active" ? "green" : a.status === "Invited" ? "orange" : "red"} /> },
                {
                  label: "Actions",
                  render: (a) => (
                    <div className="flex justify-center gap-1">
                      <button
                        type="button"
                        title="View HR Admin"
                        aria-label={`View ${a.name}`}
                        onClick={() => setViewingAdmin(a)}
                        className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        title="Edit HR Admin"
                        aria-label={`Edit ${a.name}`}
                        onClick={() => setEditingAdmin(a)}
                        className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        title={a.status === "Suspended" ? "Reactivate HR Admin" : "Suspend HR Admin"}
                        aria-label={`${a.status === "Suspended" ? "Reactivate" : "Suspend"} ${a.name}`}
                        onClick={() => setStatus(
                          a,
                          a.status === "Suspended" ? "Active" : "Suspended",
                          `${a.status === "Suspended" ? "Restored" : "Suspended"} ${a.name}'s access`,
                        )}
                        className={`rounded-lg border p-1.5 transition ${
                          a.status === "Suspended"
                            ? "border-blue-100 text-blue-700 hover:bg-blue-50"
                            : "border-amber-100 text-amber-700 hover:bg-amber-50"
                        }`}
                      >
                        {a.status === "Suspended" ? <ShieldCheck size={16} /> : <Ban size={16} />}
                      </button>
                      {a.status === "Invited" && (
                        <button
                          type="button"
                          title="Resend invitation"
                          aria-label={`Resend invitation to ${a.name}`}
                          onClick={() => { log(`Resent invitation to ${a.name}`); notify(`Invitation re-sent to ${a.email}.`); }}
                          className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                        >
                          <MailPlus size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        title="Remove HR Admin"
                        aria-label={`Remove ${a.name}`}
                        onClick={() => setAdminToRemove(a)}
                        className="rounded-lg border border-rose-100 p-1.5 text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      )}

      {viewingAdmin && (
        <ProfileDetailsModal
          profile={toAdminProfile(viewingAdmin)}
          onClose={() => setViewingAdmin(null)}
        />
      )}
      {editingAdmin && (
        <AddEmployeeModal
          key={`edit-hr-admin-${editingAdmin.id}`}
          role="employee"
          mode="edit"
          profileLabel="HR Admin"
          hideReportingField
          hidePasswordField
          initialValues={toAdminFormValues(editingAdmin)}
          onClose={() => setEditingAdmin(null)}
          onSave={saveAdmin}
        />
      )}
      {addingAdmin && (
        <AddEmployeeModal
          key="add-hr-admin"
          role="employee"
          mode="create"
          profileLabel="HR Admin"
          hideReportingField
          hidePasswordField
          onClose={() => setAddingAdmin(false)}
          onSave={addHrAdmin}
        />
      )}
      {adminToRemove && (
        <ConfirmationModal
          eyebrow="HR Admin access"
          subtitle={adminToRemove.name}
          message={<>Remove “{adminToRemove.name}” from HR Admin access? This cannot be undone.</>}
          confirmLabel="Remove HR Admin"
          icon={Trash2}
          onCancel={() => setAdminToRemove(null)}
          onConfirm={confirmRemoveAdmin}
        />
      )}
    </PageShell>
  );
};

function toAdminProfile(admin: Admin): DirectoryProfile {
  return {
    type: "admin",
    employeeCode: admin.id,
    name: admin.name,
    email: admin.email,
    phone: admin.phone ?? "",
    designation: admin.designation ?? (admin.role === "HR Admin" ? "HR Admin" : admin.role),
    department: admin.department === "Human Resources" ? "HR" : admin.department,
    status: admin.status,
    image: admin.image ?? `https://i.pravatar.cc/150?u=${encodeURIComponent(admin.email)}`,
    joinDate: admin.joinDate,
    endDate: admin.endDate,
    dateOfBirth: admin.dateOfBirth,
    gender: admin.gender,
    emergencyContact: admin.emergencyContact,
    address: admin.address,
    skills: admin.skills,
    bio: admin.bio,
    reportingTo: admin.reportingTo ?? "Organization Admin",
  };
}

function toAdminFormValues(admin: Admin): Partial<EmployeeFormValues> {
  const [firstName = "", ...lastNames] = admin.name.trim().split(/\s+/);
  return {
    firstName,
    lastName: lastNames.join(" "),
    email: admin.email,
    department: admin.department,
    gender: admin.gender ?? "Prefer not to say",
    designation: admin.designation ?? "HR Admin",
    joinDate: admin.joinDate ?? "2024-01-01",
    endDate: admin.endDate ?? "2099-12-31",
    manager: "",
    phone: admin.phone ?? "",
    dateOfBirth: admin.dateOfBirth ?? "",
    emergencyContact: admin.emergencyContact ?? "",
    address: admin.address ?? "",
    skills: admin.skills ?? "",
    bio: admin.bio ?? "",
  };
}

export default Admins;
