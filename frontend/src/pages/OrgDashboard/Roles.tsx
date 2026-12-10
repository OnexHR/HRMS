import React from "react";
import { Grid3x3, Lock, Plus, Power, Search, ShieldCheck, ShieldPlus, Trash2, Users, X } from "lucide-react";
import { Card, CardTitle, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import FilterResetButton from "../../components/FilterResetButton";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { DataTable, Modal, ModalButtons, OrgStatCard, PageShell, SelectField, Switch, TextField } from "./Layout";
import { MODULES } from "./data";
import type { Role } from "./data";
import { useOrg } from "./store";

const LOCKED = "Organization Admin";

const Roles: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [creating, setCreating] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [roleType, setRoleType] = React.useState("");
  const [roleStatus, setRoleStatus] = React.useState("");
  const people = (r: Role) => (r.name === LOCKED ? 1 : r.name === "Employee" ? data.employees.filter((e) => e.status !== "Inactive").length : data.admins.filter((a) => a.role === r.name).length);
  const filteredRoles = data.roles.filter((role) => {
    const matchesSearch = !search.trim() || `${role.name} ${role.description}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesType = !roleType || (roleType === "System" ? role.system : !role.system);
    const matchesStatus = !roleStatus || (roleStatus === "Active" ? role.active : !role.active);
    return matchesSearch && matchesType && matchesStatus;
  });
  const activeRoles = data.roles.filter((role) => role.active).length;
  const hasFilters = Boolean(search.trim() || roleType || roleStatus);
  const resetFilters = () => {
    setSearch("");
    setRoleType("");
    setRoleStatus("");
  };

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
      notify(`${role.name} still has ${people(role)} people assigned — move them to another role first.`, "danger");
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
      actions={
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700">
            <ShieldCheck size={14} /> Access controls active
          </span>
          <PrimaryButton onClick={() => setCreating(true)}><Plus size={16} /> Create Role</PrimaryButton>
        </>
      }
    >
      <section className="rounded-2xl border border-white/80 bg-white/80 p-3 shadow-[0_8px_30px_rgba(37,70,170,0.07)] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OrgStatCard label="Roles" value={data.roles.length} sub={`${activeRoles} active`} icon={ShieldCheck} tone="blue" />
          <OrgStatCard label="System Roles" value={data.roles.filter((r) => r.system).length} sub="Built into OnexHR" icon={Lock} tone="purple" />
          <OrgStatCard label="Custom Roles" value={data.roles.filter((r) => !r.system).length} sub="Created by you" icon={ShieldPlus} tone="green" />
          <OrgStatCard label="Administrators" value={data.admins.length + 1} sub="Including organization admin" icon={Users} tone="orange" />
        </div>
      </section>

      <Card>
        <CardTitle
          icon={ShieldCheck}
          title="Role Directory"
          action={<span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{filteredRoles.length} of {data.roles.length} roles</span>}
        />
        <p className="mt-1 text-[12px] text-[#617492]">Review role ownership, access scope and status. Built-in roles stay protected.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search role name or description..."
              aria-label="Search roles"
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-blue-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear role search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <StyledSelect
            value={roleType}
            onChange={setRoleType}
            options={[
              { value: "", label: "All role types" },
              { value: "System", label: "System roles" },
              { value: "Custom", label: "Custom roles" },
            ]}
            ariaLabel="Filter by role type"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <StyledSelect
            value={roleStatus}
            onChange={setRoleStatus}
            options={[
              { value: "", label: "All statuses" },
              { value: "Active", label: "Active" },
              { value: "Inactive", label: "Inactive" },
            ]}
            ariaLabel="Filter by role status"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <FilterResetButton onClick={resetFilters} disabled={!hasFilters} />
        </div>
        <DataTable<Role>
          rows={filteredRoles}
          rowKey={(r) => r.name}
          empty={data.roles.length ? "No roles match these filters." : "No roles yet."}
          pageSize={6}
          scrollAll
          maxHeight="372px"
          columns={[
            {
              label: "Role",
              render: (r) => (
                <div className="flex min-w-0 items-center gap-2.5 text-left">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${r.system ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700"}`}>
                    {r.system ? <Lock size={16} /> : <ShieldPlus size={16} />}
                  </span>
                  <div className="min-w-0">
                    <p className="whitespace-normal break-words font-bold leading-4 text-[#10284A]">{r.name}</p>
                    <p className="whitespace-normal break-words text-[11px] leading-4 text-[#8795AA]">{r.description}</p>
                  </div>
                </div>
              ),
            },
            { label: "Type", render: (r) => <Pill text={r.system ? "System" : "Custom"} tone={r.system ? "blue" : "purple"} /> },
            {
              label: "People",
              render: (r) => (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F6FC] px-2.5 py-1 text-[12px] font-bold text-[#40577A]">
                  <Users size={13} className="text-[#6680A8]" />{people(r)}
                </span>
              ),
            },
            {
              label: "Modules",
              render: (r) => (
                <div className="mx-auto w-24">
                  <div className="flex justify-between text-[10px] font-semibold text-[#617492]"><span>{r.access.length}/{MODULES.length}</span><span>{Math.round((r.access.length / MODULES.length) * 100)}%</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EAF0F8]"><div className="h-full rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF]" style={{ width: `${(r.access.length / MODULES.length) * 100}%` }} /></div>
                </div>
              ),
            },
            { label: "Status", render: (r) => <Pill text={r.active ? "Active" : "Inactive"} tone={r.active ? "green" : "grey"} /> },
            {
              label: "Actions",
              render: (r) => (r.system ? <span className="inline-flex items-center gap-1 text-[12px] text-[#8795AA]"><Lock size={12} />Built-in</span> : (
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    title={r.active ? "Deactivate role" : "Activate role"}
                    aria-label={`${r.active ? "Deactivate" : "Activate"} ${r.name}`}
                    onClick={() => setActive(r, !r.active)}
                    className="rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                  >
                    <Power size={15} />
                  </button>
                  <button
                    type="button"
                    title="Delete role"
                    aria-label={`Delete ${r.name}`}
                    onClick={() => remove(r)}
                    className="rounded-lg border border-rose-100 p-2 text-rose-600 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )),
            },
          ]}
        />
      </Card>

      <Card>
        <CardTitle
          icon={Grid3x3}
          title="Permission Matrix"
          action={<span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-bold text-[#52688A]">{MODULES.length} modules · {data.roles.length} roles</span>}
        />
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-[#F8FAFD] p-3.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-blue-700 shadow-sm"><ShieldCheck size={18} /></span>
          <p className="pt-0.5 text-[12px] leading-5 text-[#52688A]">
            Switch modules on to grant access. <strong className="text-[#10284A]">Organization Admin</strong> always retains full access, keeping the organization workspace recoverable.
          </p>
        </div>
        <div className="mt-4 w-full rounded-xl border border-[#DCE6F7] bg-white">
          <table className="w-full table-fixed text-left text-[13px]">
            <thead>
              <tr className="bg-gradient-to-r from-[#E6EEFF] via-[#F1F5FF] to-[#E6EEFF] text-[11px] font-extrabold uppercase tracking-wide text-[#14226B]">
                <th className="w-[100px] rounded-tl-lg border-b border-[#C9D8F7] px-2 py-3 text-left sm:w-[140px] sm:pl-4">Module</th>
                {data.roles.map((r, i) => (
                  <th key={r.name} className={`border-b border-[#C9D8F7] px-1 py-2 text-center sm:px-2 ${i === data.roles.length - 1 ? "rounded-tr-lg" : ""}`}>
                    <span className="block break-words text-[9px] leading-3 normal-case tracking-normal sm:text-[11px]">{r.name}</span>
                    <span className="mt-0.5 block break-words text-[8px] font-semibold leading-3 normal-case tracking-normal text-[#7183A3] sm:text-[9px]">
                      {r.name === LOCKED ? "Always enabled" : `${r.access.length} modules`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m} className="border-b border-[#F0F3F8] transition-colors last:border-0 hover:bg-[#F7FAFF]">
                  <td className="w-[100px] break-words px-2 py-3 text-[11px] font-semibold text-[#10284A] sm:w-[140px] sm:pl-4 sm:text-[13px]">{m}</td>
                  {data.roles.map((r) => (
                    <td key={r.name} className="px-1 py-3 text-center sm:px-2">
                      <span className="inline-flex"><Switch checked={r.access.includes(m)} onChange={() => toggle(r, m)} label={`${m} access for ${r.name}`} disabled={r.name === LOCKED} /></span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-[#8795AA]">Changes take effect immediately for the selected role. Built-in admin access cannot be removed.</p>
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
