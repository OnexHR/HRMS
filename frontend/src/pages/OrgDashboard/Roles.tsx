import React from "react";
import { Grid3x3, Lock, Plus, ShieldCheck, ShieldPlus, Trash2, Users } from "lucide-react";
import { Card, CardTitle, Pill, PrimaryButton, StatCard } from "../ManagerDashboard/ui";
import { DataTable, Modal, ModalButtons, PageShell, SelectField, SmallButton, Switch, TextField } from "./Layout";
import { MODULES } from "./data";
import type { Role } from "./data";
import { useOrg } from "./store";

const LOCKED = "Organization Admin";

const Roles: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [creating, setCreating] = React.useState(false);
  const people = (r: Role) => (r.name === LOCKED ? 1 : r.name === "Employee" ? data.employees.filter((e) => e.status !== "Inactive").length : data.admins.filter((a) => a.role === r.name).length);

  const toggle = (role: Role, module: string) => {
    if (role.name === LOCKED) return;
    const on = role.access.includes(module);
    set("roles", (all) => all.map((r) => (r.name === role.name ? { ...r, access: on ? r.access.filter((m) => m !== module) : [...r.access, module] } : r)));
    log(`${on ? "Removed" : "Granted"} ${module} access ${on ? "from" : "to"} ${role.name}`, on ? "red" : "green");
  };
  const setActive = (role: Role, active: boolean) => {
    set("roles", (all) => all.map((r) => (r.name === role.name ? { ...r, active } : r)));
    log(`${active ? "Activated" : "Deactivated"} the ${role.name} role`);
    notify(`${role.name} is now ${active ? "active" : "inactive"}.`);
  };
  const remove = (role: Role) => {
    if (people(role) > 0) {
      notify(`${role.name} still has ${people(role)} people assigned — move them to another role first.`);
      return;
    }
    set("roles", (all) => all.filter((r) => r.name !== role.name));
    log(`Deleted the ${role.name} role`, "red");
    notify(`${role.name} deleted.`);
  };

  return (
    <PageShell
      crumb="Roles & Permissions"
      title="Roles & Permissions"
      subtitle="Decide what HR, managers, finance and employees can see and do."
      icon={ShieldCheck}
      actions={<PrimaryButton onClick={() => setCreating(true)}><Plus size={16} /> Create Role</PrimaryButton>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Roles" value={data.roles.length} sub={`${data.roles.filter((r) => r.active).length} active`} icon={ShieldCheck} tone="blue" />
        <StatCard label="System Roles" value={data.roles.filter((r) => r.system).length} sub="Built into OnexHR" icon={Lock} tone="purple" />
        <StatCard label="Custom Roles" value={data.roles.filter((r) => !r.system).length} sub="Created by you" icon={ShieldPlus} tone="green" />
        <StatCard label="With Admin Access" value={data.admins.length + 1} sub="Including you" icon={Users} tone="orange" />
      </div>

      <Card>
        <CardTitle icon={ShieldCheck} title="Roles" />
        <DataTable<Role>
          rows={data.roles}
          rowKey={(r) => r.name}
          minWidth={820}
          empty="No roles yet."
          columns={[
            { label: "Role", render: (r) => <div><p className="font-semibold">{r.name}</p><p className="max-w-[320px] truncate text-[11px] text-[#8795AA]">{r.description}</p></div> },
            { label: "Type", render: (r) => <Pill text={r.system ? "System" : "Custom"} tone={r.system ? "blue" : "purple"} /> },
            { label: "People", render: (r) => people(r) },
            { label: "Modules", render: (r) => `${r.access.length} of ${MODULES.length}` },
            { label: "Status", render: (r) => <Pill text={r.active ? "Active" : "Inactive"} tone={r.active ? "green" : "grey"} /> },
            {
              label: "Actions",
              render: (r) => (r.system ? <span className="inline-flex items-center gap-1 text-[12px] text-[#8795AA]"><Lock size={12} />Built-in</span> : (
                <div className="flex gap-2">
                  <SmallButton onClick={() => setActive(r, !r.active)}>{r.active ? "Deactivate" : "Activate"}</SmallButton>
                  <SmallButton tone="red" onClick={() => remove(r)}><Trash2 size={12} />Delete</SmallButton>
                </div>
              )),
            },
          ]}
        />
      </Card>

      <Card>
        <CardTitle icon={Grid3x3} title="Permission Matrix" />
        <p className="mt-1 text-[12px] text-[#617492]">Switch a module on to give that role access. The Organization Admin always has full access, so the workspace can never be locked out.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead>
              <tr className="bg-[#F3F6FC] text-[12px] font-bold text-[#10284A]">
                <th className="rounded-l-md py-2.5 pl-3">Module</th>
                {data.roles.map((r, i) => <th key={r.name} className={`py-2.5 text-center ${i === data.roles.length - 1 ? "rounded-r-md pr-3" : ""}`}>{r.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m} className="border-b border-[#F0F3F8] last:border-0">
                  <td className="py-3 pl-3 font-semibold">{m}</td>
                  {data.roles.map((r) => (
                    <td key={r.name} className="py-3 text-center">
                      <span className="inline-flex"><Switch checked={r.access.includes(m)} onChange={() => toggle(r, m)} label={`${m} access for ${r.name}`} disabled={r.name === LOCKED} /></span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {creating && <RoleForm onClose={() => setCreating(false)} />}
    </PageShell>
  );
};

function RoleForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: "", description: "", from: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const submit = () => {
    const e: typeof errors = {};
    const name = form.name.trim();
    if (!name) e.name = "Name the role, e.g. Recruiter.";
    else if (data.roles.some((r) => r.name.toLowerCase() === name.toLowerCase())) e.name = "A role with this name already exists.";
    if (!form.description.trim()) e.description = "Describe what this role is for.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const base = data.roles.find((r) => r.name === form.from);
    set("roles", (all) => [...all, { name, description: form.description.trim(), system: false, active: true, access: base ? [...base.access] : ["Dashboard"] }]);
    log(`Created the ${name} role${base ? ` from ${base.name}` : ""}`, "green");
    notify(`${name} created — set its access in the permission matrix.`);
    onClose();
  };
  return (
    <Modal title="Create Role" icon={ShieldPlus} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Create Role" />}>
      <div className="space-y-4">
        <TextField label="Role name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} error={errors.name} placeholder="e.g. Recruiter" />
        <TextField label="Description" value={form.description} onChange={(v) => setForm((f) => ({ ...f, description: v }))} error={errors.description} placeholder="What can people with this role do?" />
        <SelectField label="Start with the access of (optional)" value={form.from} onChange={(v) => setForm((f) => ({ ...f, from: v }))} options={data.roles.filter((r) => r.name !== LOCKED).map((r) => r.name)} />
      </div>
    </Modal>
  );
}

export default Roles;
