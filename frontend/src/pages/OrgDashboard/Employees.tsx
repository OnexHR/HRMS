import React from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarDays, Download, Pencil, Plus, UserCheck, UserPlus, Users, Users2 } from "lucide-react";
import Transitions from "./Transitions";
import { Card, Pill, PrimaryButton, StatCard, downloadCsv } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, Modal, ModalButtons, PageShell, PersonCell, SelectField, SmallButton, Tabs, TextField, DetailDialog } from "./Layout";
import { fmtDate, inr, makeSteps } from "./data";
import type { Employee } from "./data";
import { useOrg, useTab } from "./store";

type Form = { name: string; email: string; phone: string; department: string; designation: string; manager: string; joinDate: string; salary: string; status: Employee["status"] };
const EMPTY: Form = { name: "", email: "", phone: "", department: "", designation: "", manager: "", joinDate: "", salary: "", status: "Probation" };
const STATUSES: Employee["status"][] = ["Active", "Probation", "On Leave", "Inactive"];

const Employees: React.FC = () => {
  const { data, notify } = useOrg();
  const [params] = useSearchParams();
  const [tab, setTab] = useTab(["directory", "transitions"] as const, "directory");
  // Header search links here with ?q=name; follow it even when this page is already open.
  const q = params.get("q") ?? "";
  const [search, setSearch] = React.useState(q);
  const [lastQ, setLastQ] = React.useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setSearch(q);
  }
  const [department, setDepartment] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [editing, setEditing] = React.useState<Employee | "new" | null>(() => (params.get("new") ? "new" : null));
  const [viewing, setViewing] = React.useState<Employee | null>(null);

  const list = data.employees.filter((e) => {
    const text = `${e.name} ${e.id} ${e.email} ${e.designation}`.toLowerCase();
    return (!search.trim() || text.includes(search.trim().toLowerCase())) && (!department || e.department === department) && (!status || e.status === status);
  });
  const working = data.employees.filter((e) => e.status !== "Inactive");

  const exportCsv = () => {
    downloadCsv("acme-employees.csv", [
      ["Employee ID", "Name", "Email", "Phone", "Department", "Designation", "Manager", "Status", "Join Date", "Location"],
      ...list.map((e) => [e.id, e.name, e.email, e.phone, e.department, e.designation, e.manager, e.status, e.joinDate, e.location]),
    ]);
    notify(`Exported ${list.length} employees to CSV.`);
  };

  return (
    <PageShell
      crumb="Employees"
      title="Employee Management"
      subtitle="Everyone in your organization — profiles, joiners and leavers."
      icon={Users2}
      actions={
        <>
          <PrimaryButton outline onClick={exportCsv}><Download size={16} /> Export</PrimaryButton>
          <PrimaryButton onClick={() => setEditing("new")}><Plus size={16} /> Add Employee</PrimaryButton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={working.length} sub={`${data.employees.length - working.length} inactive`} icon={Users} tone="blue" />
        <StatCard label="Active" value={data.employees.filter((e) => e.status === "Active").length} sub="Confirmed employees" icon={UserCheck} tone="green" />
        <StatCard label="On Probation" value={data.employees.filter((e) => e.status === "Probation").length} sub="New joiners" icon={UserPlus} tone="purple" />
        <StatCard label="On Leave" value={data.employees.filter((e) => e.status === "On Leave").length} sub="Away today" icon={CalendarDays} tone="orange" />
      </div>

      <Card>
        <Tabs tabs={[["directory", "Directory"], ["transitions", "Onboarding & Exits"]] as const} value={tab} onChange={setTab} />

        {tab === "directory" ? (
          <>
            <div className="mt-4">
              <FilterRow
                filters={[
                  { value: department, onChange: setDepartment, allLabel: "All Departments", options: data.departments.map((d) => d.name) },
                  { value: status, onChange: setStatus, allLabel: "All Status", options: STATUSES },
                ]}
                search={{ value: search, onChange: setSearch, placeholder: "Search name, ID, email..." }}
              />
            </div>
            <DataTable<Employee>
              rows={list}
              rowKey={(e) => e.id}
              noun="employees"
              minWidth={880}
              empty={data.employees.length ? "No employees match these filters — clear the search or pick another department." : "No employees yet — use Add Employee to create the first one."}
              columns={[
                { label: "Employee", render: (e) => <PersonCell name={e.name} sub={e.id} /> },
                { label: "Department", render: (e) => e.department },
                { label: "Designation", render: (e) => e.designation },
                { label: "Reports To", render: (e) => e.manager },
                { label: "Status", render: (e) => <Pill text={e.status} tone={e.status === "Active" ? "green" : e.status === "Probation" ? "purple" : e.status === "On Leave" ? "orange" : "grey"} /> },
                { label: "Joined", render: (e) => fmtDate(e.joinDate) },
                { label: "Actions", render: (e) => <div className="flex gap-2"><SmallButton onClick={() => setViewing(e)}>View</SmallButton><SmallButton onClick={() => setEditing(e)}><Pencil size={12} />Edit</SmallButton></div> },
              ]}
            />
          </>
        ) : (
          <Transitions />
        )}
      </Card>

      {editing && <EmployeeForm employee={editing === "new" ? null : editing} defaultDepartment={params.get("dept") ?? ""} onClose={() => setEditing(null)} />}
      {viewing && (
        <DetailDialog
          title={viewing.name}
          subtitle={`${viewing.designation} · ${viewing.department}`}
          onClose={() => setViewing(null)}
          rows={[["Employee ID", viewing.id], ["Status", viewing.status], ["Email", viewing.email], ["Phone", viewing.phone], ["Reports To", viewing.manager], ["Location", viewing.location], ["Joined", fmtDate(viewing.joinDate)], ["Monthly CTC", inr(viewing.salary)]]}
        />
      )}
    </PageShell>
  );
};

function EmployeeForm({ employee, defaultDepartment, onClose }: { employee: Employee | null; defaultDepartment: string; onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState<Form>(() =>
    employee ? { ...employee, salary: String(employee.salary) } : { ...EMPTY, department: defaultDepartment },
  );
  const [errors, setErrors] = React.useState<Partial<Record<keyof Form, string>>>({});
  const update = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: Partial<Record<keyof Form, string>> = {};
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) e.name = "Enter the employee's full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid work email, e.g. name@acmetech.in.";
    else if (data.employees.some((x) => x.email.toLowerCase() === email && x.id !== employee?.id)) e.email = "This email already belongs to another employee.";
    if (form.phone && !/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) e.phone = "Use 10–15 digits, e.g. +91 98450 12345.";
    if (!form.department) e.department = "Pick a department.";
    if (!form.designation.trim()) e.designation = "Enter a designation.";
    if (!form.joinDate) e.joinDate = "Pick the joining date.";
    const salary = Number(form.salary);
    if (!form.salary || !Number.isFinite(salary) || salary <= 0) e.salary = "Enter the monthly CTC in rupees, e.g. 85000.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const manager = form.manager || data.departments.find((d) => d.name === form.department)?.head || data.admin.name;
    if (employee) {
      set("employees", (all) => all.map((x) => (x.id === employee.id ? { ...x, ...form, email, salary, manager, name: form.name.trim(), designation: form.designation.trim(), phone: form.phone.trim() } : x)));
      log(`Updated ${form.name.trim()}'s profile`);
      notify(`Saved changes to ${form.name.trim()}.`);
    } else {
      const next = Math.max(0, ...data.employees.map((x) => Number(x.id.replace(/\D/g, "")) || 0)) + 1;
      const id = `EMP${String(next).padStart(3, "0")}`;
      const location = data.departments.find((d) => d.name === form.department)?.location ?? "Bengaluru";
      set("employees", (all) => [...all, { id, name: form.name.trim(), email, phone: form.phone.trim() || "—", department: form.department, designation: form.designation.trim(), manager, status: form.status, joinDate: form.joinDate, location, salary, attendance: "Absent", checkIn: "—", checkOut: "—", rating: 0 }]);
      set("transitions", (all) => [...all, { id: `TR-${id}`, employeeId: id, name: form.name.trim(), designation: form.designation.trim(), department: form.department, date: form.joinDate, kind: "Joining", steps: makeSteps("Joining", 1, new Date().toISOString().slice(0, 10)) }]);
      log(`Added ${form.name.trim()} to ${form.department} as ${form.designation.trim()}`, "green");
      notify(`${form.name.trim()} added as ${id}. Their onboarding checklist has started.`);
    }
    onClose();
  };

  return (
    <Modal title={employee ? `Edit ${employee.name}` : "Add Employee"} icon={employee ? Pencil : UserPlus} onClose={onClose} wide footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel={employee ? "Save Changes" : "Add Employee"} />}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="Full name" value={form.name} onChange={update("name")} error={errors.name} placeholder="e.g. Ayesha Khan" />
        <TextField label="Work email" value={form.email} onChange={update("email")} error={errors.email} placeholder="name@acmetech.in" />
        <TextField label="Phone" value={form.phone} onChange={update("phone")} error={errors.phone} placeholder="+91 98450 12345" />
        <SelectField label="Department" value={form.department} onChange={update("department")} options={data.departments.map((d) => d.name)} error={errors.department} />
        <TextField label="Designation" value={form.designation} onChange={update("designation")} error={errors.designation} placeholder="e.g. Software Engineer" />
        <SelectField label="Reports to" value={form.manager} onChange={update("manager")} options={[data.admin.name, ...data.employees.filter((x) => x.id !== employee?.id && x.status !== "Inactive").map((x) => x.name)]} />
        <TextField label="Joining date" type="date" value={form.joinDate} onChange={update("joinDate")} error={errors.joinDate} />
        <TextField label="Monthly CTC (₹)" value={form.salary} onChange={update("salary")} error={errors.salary} placeholder="85000" />
        <SelectField label="Status" value={form.status} onChange={(v) => update("status")(v || "Probation")} options={STATUSES} />
      </div>
    </Modal>
  );
}

export default Employees;
