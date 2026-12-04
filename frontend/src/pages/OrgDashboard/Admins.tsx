import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MailPlus, ShieldCheck, UserCog, UserRoundCheck, UserRoundPlus, Users } from "lucide-react";
import { Card, CardTitle, LinkButton, Pill, PrimaryButton, StatCard } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, Modal, ModalButtons, PageShell, PersonCell, SelectField, SmallButton, TextField } from "./Layout";
import { newId, orgPath } from "./data";
import type { Admin } from "./data";
import { useOrg } from "./store";

const ROLES: Admin["role"][] = ["HR Admin", "HR Manager", "Manager", "Finance Admin"];
const ROLE_NOTES: Record<Admin["role"], string> = {
  "HR Admin": "Runs people operations: employees, attendance, leave and payroll.",
  "HR Manager": "Day-to-day HR: onboarding, leave and attendance corrections.",
  Manager: "Leads a team: approves its leave and attendance, runs reviews.",
  "Finance Admin": "Payroll runs, reimbursements and finance reports.",
};

const Admins: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, set, log, notify } = useOrg();
  const [inviting, setInviting] = React.useState(() => Boolean(params.get("new")));
  const [role, setRole] = React.useState("");
  const [search, setSearch] = React.useState("");

  const list = data.admins.filter((a) => (!role || a.role === role) && (!search.trim() || `${a.name} ${a.email}`.toLowerCase().includes(search.trim().toLowerCase())));
  const setStatus = (a: Admin, status: Admin["status"], message: string) => {
    set("admins", (all) => all.map((x) => (x.id === a.id ? { ...x, status } : x)));
    log(message, status === "Suspended" ? "red" : "blue");
    notify(`${message}.`);
  };
  const revoke = (a: Admin) => {
    set("admins", (all) => all.filter((x) => x.id !== a.id));
    log(`Revoked ${a.name}'s ${a.role} invitation`, "red");
    notify(`Invitation for ${a.name} revoked.`);
  };

  return (
    <PageShell
      crumb="HR & Managers"
      title="HR & Managers"
      subtitle="Give your HR team and managers access to run their parts of the organization."
      icon={UserCog}
      actions={<PrimaryButton onClick={() => setInviting(true)}><UserRoundPlus size={16} /> Invite Admin</PrimaryButton>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="People With Access" value={data.admins.length} sub="HR, managers and finance" icon={Users} tone="blue" />
        <StatCard label="HR Team" value={data.admins.filter((a) => a.role.startsWith("HR")).length} sub="HR Admin + HR Manager" icon={UserRoundCheck} tone="green" />
        <StatCard label="Managers" value={data.admins.filter((a) => a.role === "Manager").length} sub="Department leads" icon={UserCog} tone="purple" />
        <StatCard label="Pending Invites" value={data.admins.filter((a) => a.status === "Invited").length} sub="Not signed in yet" icon={MailPlus} tone="orange" />
      </div>

      <Card>
        <CardTitle icon={Users} title="Admins & Managers" />
        <div className="mt-4">
          <FilterRow filters={[{ value: role, onChange: setRole, allLabel: "All Roles", options: ROLES }]} search={{ value: search, onChange: setSearch, placeholder: "Search name or email..." }} />
        </div>
        <DataTable<Admin>
          rows={list}
          rowKey={(a) => a.id}
          minWidth={860}
          noun="people"
          empty={data.admins.length ? "Nobody matches this search." : "Nobody else has access yet — invite your HR admin first."}
          columns={[
            { label: "Name", render: (a) => <PersonCell name={a.name} sub={a.email} /> },
            { label: "Role", render: (a) => <Pill text={a.role} tone={a.role.startsWith("HR") ? "blue" : a.role === "Manager" ? "purple" : "green"} /> },
            { label: "Department", render: (a) => a.department },
            { label: "Status", render: (a) => <Pill text={a.status} tone={a.status === "Active" ? "green" : a.status === "Invited" ? "orange" : "red"} /> },
            { label: "Last Active", render: (a) => <span className="text-[#617492]">{a.lastActive}</span> },
            {
              label: "Actions",
              render: (a) => (
                <div className="flex gap-2">
                  {a.status === "Invited" && <><SmallButton onClick={() => { log(`Resent invitation to ${a.name}`); notify(`Invitation re-sent to ${a.email}.`); }}>Resend</SmallButton><SmallButton tone="red" onClick={() => revoke(a)}>Revoke</SmallButton></>}
                  {a.status === "Active" && <SmallButton tone="red" onClick={() => setStatus(a, "Suspended", `Suspended ${a.name}'s access`)}>Suspend</SmallButton>}
                  {a.status === "Suspended" && <SmallButton onClick={() => setStatus(a, "Active", `Restored ${a.name}'s access`)}>Reactivate</SmallButton>}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Card>
        <CardTitle icon={ShieldCheck} title="What each role can do" action={<LinkButton onClick={() => navigate(orgPath("roles"))}>Manage Permissions</LinkButton>} />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ROLES.map((r) => (
            <div key={r} className="rounded-xl border border-[#E1EAF8] bg-[#F8FAFD] p-4">
              <p className="text-[13px] font-extrabold text-[#10284A]">{r}</p>
              <p className="mt-1 text-[12px] leading-5 text-[#617492]">{ROLE_NOTES[r]}</p>
              <p className="mt-2 text-[11px] font-bold text-[#2459A6]">{data.admins.filter((a) => a.role === r).length} assigned</p>
            </div>
          ))}
        </div>
      </Card>

      {inviting && <InviteForm onClose={() => setInviting(false)} />}
    </PageShell>
  );
};

function InviteForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: "", email: "", role: "", department: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const update = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: typeof errors = {};
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) e.name = "Enter their full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid work email.";
    else if (data.admins.some((a) => a.email.toLowerCase() === email)) e.email = "This person already has access or a pending invite.";
    if (!form.role) e.role = "Pick the role they'll have.";
    if (!form.department) e.department = "Pick their department.";
    setErrors(e);
    if (Object.keys(e).length) return;
    set("admins", (all) => [...all, { id: newId("ADM"), name: form.name.trim(), email, role: form.role as Admin["role"], department: form.department, status: "Invited", lastActive: "—" }]);
    log(`Invited ${form.name.trim()} as ${form.role}`);
    notify(`Invitation sent to ${email}.`);
    onClose();
  };

  return (
    <Modal title="Invite Admin" icon={UserRoundPlus} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Send Invite" />}>
      <div className="space-y-4">
        <TextField label="Full name" value={form.name} onChange={update("name")} error={errors.name} placeholder="e.g. Meera Iyer" />
        <TextField label="Work email" value={form.email} onChange={update("email")} error={errors.email} placeholder="name@acmetech.in" hint="They'll get an email with a link to set their password." />
        <SelectField label="Role" value={form.role} onChange={update("role")} options={ROLES} error={errors.role} />
        <SelectField label="Department" value={form.department} onChange={update("department")} options={data.departments.map((d) => d.name)} error={errors.department} />
      </div>
    </Modal>
  );
}

export default Admins;
