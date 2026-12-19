import React from "react";
import { ArrowLeft, Briefcase, Building2, Network, Pencil, Plus, Users, UserRound, CircleCheck, UserPlus } from "lucide-react";
import { Avatar, Card, CardTitle, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import { DataTable, Modal, ModalButtons, OrgStatCard, PageShell, TextField, DetailDialog } from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import { fmtDate, newId } from "./data";
import type { Department, Employee } from "./data";
import { useOrg } from "./store";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import AddEmployeeModal, { type EmployeeFormValues } from "../HR-Admin/EmployeeManagement/AddEmployeeModal";
import { DesignationBadge } from "./DesignationBadge";
import { getDesignationColorMap, getFounderDesignation } from "./designationUtils";

const COLORS = ["#2F6BEA", "#22B573", "#F59E42", "#8B5CF6", "#14B8A6", "#EF5B67", "#6B4EE0", "#0EA5E9"];

const Departments: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [editing, setEditing] = React.useState<Department | "new" | null>(null);
  const [addingEmployeeDepartment, setAddingEmployeeDepartment] = React.useState<Department | null>(null);
  const headcount = (name: string) => data.employees.filter((e) => e.department === name && e.status !== "Inactive").length;
  const totalBudget = data.departments.reduce((s, d) => s + d.budget, 0);
  const totalHeadcount = data.departments.reduce((s, d) => s + headcount(d.name), 0);

  const addEmployeeToDepartment = (values: EmployeeFormValues) => {
    const department = data.departments.find((item) => item.name === values.department);
    if (!department) throw new Error("The selected department no longer exists.");
    const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
    const employee: Employee = {
      id: newId("EMP"),
      name,
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      department: department.name,
      designation: values.designation.trim(),
      manager: department.head,
      status: "Active",
      joinDate: values.joinDate,
      dateOfBirth: values.dateOfBirth || undefined,
      location: department.location,
      salary: 0,
      attendance: "Absent",
      checkIn: "—",
      checkOut: "—",
      rating: 0,
    };
    set("employees", (current) => [employee, ...current]);
    log(`Added ${name} to ${department.name}`, "green");
    notify(`${name} added to ${department.name}.`);
  };

  return (
    <PageShell
      crumb="Departments"
      title="Departments"
      subtitle="How your organization is structured, who leads each team, and where you're hiring."
      icon={Building2}
      actions={<PrimaryButton onClick={() => setEditing("new")}><Plus size={16} /> Add Department</PrimaryButton>}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Departments" value={data.departments.length} sub={`Across ${new Set(data.departments.map((d) => d.location)).size} locations`} icon={Building2} tone="blue" />
        <OrgStatCard label="Employees" value={totalHeadcount} sub="Currently working" icon={Users} tone="green" />
        <OrgStatCard label="Budgeted Roles" value={totalBudget} sub="Approved headcount" icon={Briefcase} tone="purple" />
        <OrgStatCard label="Open Roles" value={Math.max(0, totalBudget - totalHeadcount)} sub="Budgeted but unfilled" icon={Plus} tone="orange" />
      </StatCardPanel>

      <OrgStructure />

      <Card>
        <CardTitle icon={Building2} title="All Departments" />
        <DataTable<Department>
          rows={data.departments}
          rowKey={(d) => d.name}
          empty="No departments yet — use Add Department."
          pageSize={6}
          maxHeight="min(62vh, 360px)"
          scrollAll
          bodyTextClassName="text-[12px] sm:text-[14px]"
          columns={[
            { label: "Department", render: (d) => <span className="flex items-center justify-center gap-2.5 font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name}</span> },
            { label: "Manager", render: (d) => d.head || "—" },
            {
              label: "Headcount",
              render: (d) => (
                <div className="mx-auto w-40">
                  <div className="flex justify-between text-[12px] text-[#617492]"><span>{headcount(d.name)} of {d.budget}</span><b className="text-[#10284A]">{d.budget ? Math.round((headcount(d.name) / d.budget) * 100) : 0}%</b></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full" style={{ width: `${d.budget ? Math.min(100, (headcount(d.name) / d.budget) * 100) : 0}%`, background: d.color }} /></div>
                </div>
              ),
            },
            { label: "Status", render: (d) => <Pill text={d.status ?? "Active"} /> },
            {
              label: "Action",
              render: (d) => (
                <div className="flex justify-center gap-1">
                  <button
                    type="button"
                    title="Edit department"
                    aria-label={`Edit ${d.name} department`}
                    onClick={() => setEditing(d)}
                    className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    title="Add employee"
                    aria-label={`Add employee to ${d.name}`}
                    onClick={() => setAddingEmployeeDepartment(d)}
                    className="rounded-lg border border-blue-100 p-1.5 text-blue-700 transition hover:bg-blue-50"
                  >
                    <UserPlus size={16} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {editing && <DepartmentForm department={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {addingEmployeeDepartment && (
        <AddEmployeeModal
          key={`add-employee-${addingEmployeeDepartment.name}`}
          role="employee"
          profileLabel="employee"
          hidePasswordField
          hideReportingField
          availableDepartments={data.departments.map((department) => department.name)}
          initialValues={{ department: addingEmployeeDepartment.name }}
          onSave={addEmployeeToDepartment}
          onClose={() => setAddingEmployeeDepartment(null)}
        />
      )}
    </PageShell>
  );
};

/* ---------- organization structure (click a department to drill in) ---------- */
const LINE = "bg-[#9DB8E6]";
/** One row of child nodes hanging off a parent, with connector lines. */
function Branch({ children }: { children: React.ReactNode[] }) {
  // Lay children out in as many columns as fit. One row → a classic centred tree.
  // Several rows → a "comb": a trunk on the left feeds one connector line per row,
  // so lines never cross cards however many people a team has.
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width + (parseFloat(getComputedStyle(el).paddingLeft) || 0)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const GAP = 14, MIN = 150, TRUNK = 22;
  const n = children.length;
  const fit = (w: number) => Math.max(1, Math.min(n, Math.floor((w + GAP) / (MIN + GAP))));
  const comb = fit(width) < n;
  const pad = comb ? TRUNK : 0;
  const cols = fit(width - pad);
  const colW = Math.max(0, (width - pad - GAP * (cols - 1)) / cols);
  const center = (i: number) => i * (colW + GAP) + colW / 2;
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < n; i += cols) rows.push(children.slice(i, i + cols));

  return (
    <>
      <div className={`mx-auto h-6 w-px ${LINE}`} />
      <div ref={ref} className="relative" style={{ paddingLeft: pad }}>
        {width > 0 && rows.map((row, r) => (
          <div key={r} className="relative" style={{ marginTop: r ? GAP : 0 }}>
            {(comb || row.length > 1) && (
              <span className={`absolute top-0 h-px ${LINE}`} style={comb ? { left: -pad, width: center(row.length - 1) + pad } : { left: center(0), width: center(row.length - 1) - center(0) }} />
            )}
            {comb && r < rows.length - 1 && <span className={`absolute top-0 w-px ${LINE}`} style={{ left: -pad, bottom: -GAP }} />}
            <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: GAP }}>
              {row.map((child, i) => (
                <div key={i} className="relative pt-5">
                  <span className={`absolute left-1/2 top-0 h-5 w-px ${LINE}`} />
                  {child}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function OrgStructure() {
  const { data } = useOrg();
  const primaryDesignation = getFounderDesignation(data.admin.title, data.admin.role);
  const designationColors = getDesignationColorMap([primaryDesignation, data.admin.secondaryTitle ?? ""]);
  const [focus, setFocus] = React.useState<string | null>(null);
  const [person, setPerson] = React.useState<Employee | null>(null);
  const dept = data.departments.find((d) => d.name === focus) ?? null;
  const staff = (name: string) => data.employees.filter((e) => e.department === name && e.status !== "Inactive");
  const head = dept ? data.employees.find((e) => e.name === dept.head) : undefined;
  const members = dept ? staff(dept.name).filter((e) => e.name !== dept.head) : [];

  return (
    <Card>
      <CardTitle
        icon={Network}
        title="Organization Structure"
        action={!dept && <span className="hidden text-[11px] text-[#8795AA] sm:inline">Click a department to see its team</span>}
      />
      {dept && (
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={() => setFocus(null)}
            aria-label="Back to all departments"
            className="group inline-flex w-fit items-center gap-2 rounded-lg border border-[#B8C9EF] bg-white px-3.5 py-2 text-sm font-semibold text-[#14226B] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:bg-[#EEF4FF] hover:text-[#0B1F4D] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 active:translate-y-0"
          >
            <ArrowLeft size={16} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back
          </button>
          <h3 className="rounded-xl border border-blue-100 bg-gradient-to-r from-[#EFF5FF] to-[#E7F0FF] px-6 py-2.5 text-[20px] font-extrabold text-[#14226B] shadow-sm">
            {dept.name}
          </h3>
          <span aria-hidden="true" />
        </div>
      )}

      <div className="mt-4">
        {!dept ? (
          <>
            <div className="mx-auto flex w-fit items-center gap-4 rounded-xl border border-[#CFE0FB] bg-[#F3F8FF] px-6 py-4 shadow-sm">
              <Avatar name={data.admin.name} size={54} />
              <div>
                <p className="text-[16px] font-extrabold">{data.admin.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <DesignationBadge
                    designation={primaryDesignation}
                    customColor={designationColors.get(primaryDesignation)}
                  />
                  {data.admin.secondaryTitle && (
                    <DesignationBadge
                      designation={data.admin.secondaryTitle}
                      customColor={designationColors.get(data.admin.secondaryTitle)}
                    />
                  )}
                </div>
              </div>
            </div>
            <Branch>
              {[
                ...data.departments.map((d) => (
                  <button key={d.name} type="button" onClick={() => setFocus(d.name)} className="group flex h-full min-h-[150px] w-full flex-col items-center justify-center rounded-xl border border-[#E1EAF8] bg-[#F8FAFD] p-4 text-center transition hover:border-[#1F63E8] hover:bg-white hover:shadow-md">
                    <span className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-sm" style={{ background: d.color }}><Building2 size={20} /></span>
                    <p className="mt-2.5 text-[14px] font-extrabold">{d.name}</p>
                    <p className="text-[12px] text-[#617492]">{staff(d.name).length} {staff(d.name).length === 1 ? "member" : "members"}</p>
                    <span className="mt-2 max-w-full truncate rounded-full bg-white px-3 py-1 text-[11px] text-[#4B5F7D] shadow-sm">{d.head || "No manager yet"}</span>
                    <span className="mt-1.5 text-[10px] font-bold text-[#2459A6] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">View team →</span>
                  </button>
                )),
              ]}
            </Branch>
          </>
        ) : (
          <>
            <div className="mx-auto flex w-fit max-w-full items-center gap-4 rounded-xl border-2 bg-white px-6 py-4 shadow-sm" style={{ borderColor: dept.color }}>
              {head ? <Avatar name={head.name} size={56} /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#EEF3FD] text-[#2459A6]"><Building2 size={20} /></span>}
              <div className="min-w-0">
                <p className="truncate text-[15px] font-extrabold">{head?.name ?? "No manager assigned"}</p>
                <p className="truncate text-[12px] text-[#617492]">Manager of {dept.name}{head ? ` · ${head.designation}` : ""}</p>
                <p className="mt-0.5 text-[11px] font-semibold" style={{ color: dept.color }}>{staff(dept.name).length} people · {dept.location}</p>
              </div>
            </div>
            <Branch>
              {[
                ...members.map((m) => (
                  <button key={m.id} type="button" onClick={() => setPerson(m)} className="flex h-full min-h-[150px] w-full flex-col items-center justify-center rounded-xl border border-[#E1EAF8] bg-[#F8FAFD] p-4 text-center transition hover:border-[#1F63E8] hover:bg-white hover:shadow-md">
                    <Avatar name={m.name} size={48} />
                    <p className="mt-2.5 max-w-full truncate text-[14px] font-bold">{m.name}</p>
                    <p className="max-w-full truncate text-[11px] text-[#617492]">{m.designation}</p>
                    <span className="mt-1.5"><Pill text={m.status} tone={m.status === "Active" ? "green" : m.status === "Probation" ? "purple" : "orange"} /></span>
                  </button>
                )),
              ]}
            </Branch>
            {members.length === 0 && <p className="mt-4 text-center text-[12px] text-[#8795AA]">Nobody else works in {dept.name} yet — new hires added from Employees appear here.</p>}
          </>
        )}
      </div>

      {person && (
        <DetailDialog title={person.name} subtitle={`${person.designation} · ${person.department}`} onClose={() => setPerson(null)}
          rows={[["Employee ID", person.id], ["Status", person.status], ["Email", person.email], ["Reports To", person.manager], ["Location", person.location], ["Joined", fmtDate(person.joinDate)]]} />
      )}
    </Card>
  );
}

function DepartmentForm({ department, onClose }: { department: Department | null; onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: department?.name ?? "", head: department?.head ?? "", budget: String(department?.budget ?? ""), status: department?.status ?? "Active" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const update = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: typeof errors = {};
    const name = form.name.trim();
    const budget = Number(form.budget);
    if (!name) e.name = "Enter a department name.";
    else if (data.departments.some((d) => d.name.toLowerCase() === name.toLowerCase() && d.name !== department?.name)) e.name = "A department with this name already exists.";
    if (!Number.isInteger(budget) || budget < 1) e.budget = "Enter the approved headcount as a whole number, e.g. 5.";
    setErrors(e);
    if (Object.keys(e).length) return;

    if (department) {
      set("departments", (all) => all.map((d) => (d.name === department.name ? { ...d, name, head: form.head, budget, status: form.status } : d)));
      if (name !== department.name) set("employees", (all) => all.map((x) => (x.department === department.name ? { ...x, department: name } : x)));
      log(`Updated department ${name}`);
      notify(`Saved ${name}.`);
    } else {
      const location = data.locations[0]?.name.replace(" HQ", "") ?? "Remote";
      set("departments", (all) => [...all, { name, head: form.head, budget, location, status: form.status, color: COLORS[all.length % COLORS.length] }]);
      log(`Created department ${name}`, "green");
      notify(`${name} department created.`);
    }
    onClose();
  };

  return (
    <Modal title={department ? `Edit ${department.name}` : "Add Department"} icon={Building2} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel={department ? "Save Changes" : "Add Department"} />}>
      <div className="space-y-4">
        <TextField label="Department name" value={form.name} onChange={update("name")} error={errors.name} placeholder="e.g. Customer Success" />
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#4B5F7D]">Department manager</span>
          <StyledSelect
            value={form.head}
            onChange={update("head")}
            options={data.employees.filter((x) => x.status !== "Inactive").map((x) => ({ value: x.name, label: x.name }))}
            placeholder="Choose a manager"
            leadingIcon={<UserRound size={17} />}
            ariaLabel="Department manager"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </label>
        <TextField label="Approved headcount" value={form.budget} onChange={update("budget")} error={errors.budget} placeholder="5" />
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#4B5F7D]">Department status</span>
          <StyledSelect
            value={form.status}
            onChange={update("status")}
            options={["Active", "Inactive"].map((status) => ({ value: status, label: status }))}
            leadingIcon={<CircleCheck size={17} />}
            ariaLabel="Department status"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </label>
      </div>
    </Modal>
  );
}

export default Departments;
