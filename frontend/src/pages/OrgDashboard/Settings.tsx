import React from "react";
import {
  Bell, Building, Building2, CalendarDays, ChevronDown, Clock3, CreditCard, Download, FileClock, Globe2, KeyRound, LifeBuoy, LockKeyhole,
  Mail, MapPin, Pencil, Phone, Plug, Plus, RotateCcw, Save, Settings as SettingsIcon, ShieldCheck, Smartphone, UserRound, Users, Wallet,
} from "lucide-react";
import { Avatar, Card, CardTitle, Pill, PrimaryButton, downloadCsv } from "../ManagerDashboard/ui";
import { DataTable, KeyValues, Modal, ModalButtons, MiniFacts, PageShell, PillTabs, SearchBox, Select, SmallButton, TextField, ToggleRow } from "./Layout";
import { fmtDate, inr } from "./data";
import type { OrgData } from "./data";
import { useOrg, useTab } from "./store";

const TABS = [
  ["general", "General", SettingsIcon], ["organization", "Organization", Building], ["billing", "Plan & Billing", Wallet], ["security", "Security", LockKeyhole],
  ["notifications", "Notifications", Bell], ["integrations", "Integrations", Plug], ["audit", "Audit Log", FileClock], ["help", "Help & Support", LifeBuoy],
] as const;
type TabId = (typeof TABS)[number][0];

const Settings: React.FC = () => {
  const [tab, setTab] = useTab(TABS.map((t) => t[0]), "general" as TabId);
  return (
    <PageShell crumb="Settings" title="Settings & Configuration" subtitle="Your organization's profile, plan, security and preferences." icon={SettingsIcon}>
      <PillTabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === "general" && <General />}
      {tab === "organization" && <Organization />}
      {tab === "billing" && <Billing />}
      {tab === "security" && <Security />}
      {tab === "notifications" && <Notifications />}
      {tab === "integrations" && <Integrations />}
      {tab === "audit" && <Audit />}
      {tab === "help" && <Help />}
    </PageShell>
  );
};

/* ---------- General ---------- */
function PreferenceSelect({ label, value, onChange, icon: Icon, options }: { label: string; value: string; onChange: (value: string) => void; icon: React.ElementType; options: string[] }) {
  return (
    <label className="grid grid-cols-1 gap-1.5 text-[13px] sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center">
      <span className="flex items-center gap-2 font-semibold text-[#10284A]"><Icon size={16} className="text-[#2459A6]" />{label}</span>
      <Select value={value} onChange={onChange} options={options} className="w-full" />
    </label>
  );
}

function General() {
  const { data, set, log, notify } = useOrg();
  const [prefs, setPrefs] = React.useState(data.preferences);
  const [editing, setEditing] = React.useState(false);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(data.preferences);
  const save = () => {
    set("preferences", () => prefs);
    log("Updated system preferences");
    notify("Preferences saved.");
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.2fr]">
      <Card>
        <CardTitle icon={UserRound} title="My Profile" action={<SmallButton onClick={() => setEditing(true)}><Pencil size={12} />Edit</SmallButton>} />
        <div className="mt-4 flex items-center gap-4">
          <Avatar name={data.admin.name} size={64} />
          <div><p className="text-[17px] font-extrabold">{data.admin.name}</p><p className="text-[12px] text-[#617492]">{data.admin.title}</p><div className="mt-1.5"><Pill text="Organization Admin" tone="blue" /></div></div>
        </div>
        <KeyValues rows={[["Email", data.admin.email], ["Phone", data.admin.phone], ["Organization", data.company.legalName], ["Access", "Full access to every module"], ["Two-factor", data.security.twoFactor ? "Required" : "Optional — turn it on in Security"], ["Last sign-in", "Today, 09:12 AM · Chrome on Windows"]]} />
      </Card>
      <Card>
        <CardTitle icon={SettingsIcon} title="System Preferences" action={<button type="button" disabled={!dirty} onClick={save} className="flex h-9 items-center gap-1.5 rounded-lg bg-[#1F63E8] px-3.5 text-[12px] font-bold text-white hover:bg-[#1850C0] disabled:cursor-not-allowed disabled:opacity-50"><Save size={14} />Save Changes</button>} />
        <div className="mt-4 space-y-3">
          <PreferenceSelect label="Default Language" icon={Globe2} value={prefs.language} onChange={(v) => setPrefs((p) => ({ ...p, language: v }))} options={["English", "Hindi", "Kannada", "Tamil"]} />
          <PreferenceSelect label="Time Zone" icon={Clock3} value={prefs.timeZone} onChange={(v) => setPrefs((p) => ({ ...p, timeZone: v }))} options={["IST (GMT+5:30)", "GST (GMT+4:00)", "SGT (GMT+8:00)", "GMT (GMT+0:00)"]} />
          <PreferenceSelect label="Date Format" icon={CalendarDays} value={prefs.dateFormat} onChange={(v) => setPrefs((p) => ({ ...p, dateFormat: v }))} options={["DD MMM, YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]} />
          <PreferenceSelect label="Currency" icon={Wallet} value={prefs.currency} onChange={(v) => setPrefs((p) => ({ ...p, currency: v }))} options={["INR (₹)", "USD ($)", "AED (د.إ)"]} />
          <PreferenceSelect label="Work Week" icon={CalendarDays} value={prefs.workWeek} onChange={(v) => setPrefs((p) => ({ ...p, workWeek: v }))} options={["Monday – Friday", "Monday – Saturday", "Sunday – Thursday"]} />
        </div>
        <p className="mt-3 text-[11px] text-[#8795AA]">{dirty ? "You have unsaved changes." : "Applies to everyone in your organization."}</p>
      </Card>
      {editing && <ProfileForm onClose={() => setEditing(false)} />}
    </div>
  );
}

function ProfileForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: data.admin.name, title: data.admin.title, phone: data.admin.phone });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const submit = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Enter your name.";
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) e.phone = "Use 10–15 digits, e.g. +91 98450 12345.";
    setErrors(e);
    if (Object.keys(e).length) return;
    set("admin", (a) => ({ ...a, name: form.name.trim(), title: form.title.trim(), phone: form.phone.trim() }));
    log("Updated the organization admin profile");
    notify("Profile saved.");
    onClose();
  };
  return (
    <Modal title="Edit My Profile" icon={UserRound} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Save Profile" />}>
      <div className="space-y-4">
        <TextField label="Full name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} error={errors.name} />
        <TextField label="Title" value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <TextField label="Phone" value={form.phone} onChange={(v) => setForm((f) => ({ ...f, phone: v }))} error={errors.phone} />
        <p className="rounded-lg bg-[#F5F8FE] p-3 text-[12px] text-[#617492]">Sign-in email <b className="text-[#10284A]">{data.admin.email}</b> can only be changed by OnexHR support.</p>
      </div>
    </Modal>
  );
}

/* ---------- Organization ---------- */
function Organization() {
  const { data, set, log, notify } = useOrg();
  const [editing, setEditing] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const c = data.company;
  const makePrimary = (name: string) => {
    set("locations", (all) => all.map((l) => ({ ...l, primary: l.name === name })));
    log(`Made ${name} the primary office`);
    notify(`${name} is now the primary office.`);
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardTitle icon={Building2} title="Company Information" action={<PrimaryButton outline onClick={() => setEditing(true)}><Pencil size={14} /> Edit</PrimaryButton>} />
        <KeyValues rows={[["Company", c.name], ["Legal name", c.legalName], ["Industry", c.industry], ["Company size", c.size], ["Founded", c.founded], ["Website", c.website], ["Email", c.email], ["Phone", c.phone], ["Address", c.address], ["GSTIN", c.gstin], ["PAN", c.pan], ["Work week", data.preferences.workWeek], ["Time zone", data.preferences.timeZone]]} />
      </Card>
      <Card>
        <CardTitle icon={MapPin} title="Office Locations" action={<SmallButton onClick={() => setAdding(true)}><Plus size={12} />Add</SmallButton>} />
        <ul className="mt-3">
          {data.locations.map((l) => (
            <li key={l.name} className="flex items-center gap-3 border-b border-[#F0F3F8] py-3 last:border-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[#1F63E8]"><MapPin size={17} /></span>
              <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-[13px] font-bold">{l.name}{l.primary && <Pill text="Primary" tone="blue" />}</p><p className="truncate text-[11px] text-[#617492]">{l.address}</p></div>
              {!l.primary && <SmallButton onClick={() => makePrimary(l.name)}>Make primary</SmallButton>}
            </li>
          ))}
        </ul>
        <MiniFacts items={[
          { label: "Offices", value: data.locations.length, hint: "Including HQ" },
          { label: "Primary office", value: data.locations.find((l) => l.primary)?.name.replace(" HQ", "") ?? "—", hint: "Shown on payslips" },
          { label: "Employees", value: data.employees.filter((e) => e.status !== "Inactive").length, hint: "Across all offices" },
          { label: "Departments", value: data.departments.length, hint: `${new Set(data.departments.map((d) => d.location)).size} cities` },
        ]} />
      </Card>
      {editing && <CompanyForm onClose={() => setEditing(false)} />}
      {adding && <LocationForm onClose={() => setAdding(false)} />}
    </div>
  );
}

function CompanyForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState<OrgData["company"]>(data.company);
  const [errors, setErrors] = React.useState<Partial<Record<keyof OrgData["company"], string>>>({});
  const f = (key: keyof OrgData["company"]) => (v: string) => setForm((x) => ({ ...x, [key]: v }));
  const submit = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Enter the company name.";
    if (!form.legalName.trim()) e.legalName = "Enter the registered legal name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email.";
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(form.gstin.trim().toUpperCase())) e.gstin = "GSTIN is 15 characters, e.g. 29ABCDE1234F1Z5.";
    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(form.pan.trim().toUpperCase())) e.pan = "PAN is 10 characters, e.g. ABCDE1234F.";
    setErrors(e);
    if (Object.keys(e).length) return;
    set("company", () => ({ ...form, gstin: form.gstin.trim().toUpperCase(), pan: form.pan.trim().toUpperCase() }));
    log("Updated company information");
    notify("Company information saved.");
    onClose();
  };
  return (
    <Modal title="Edit Company Information" icon={Building2} onClose={onClose} wide footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Save Changes" />}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="Company name" value={form.name} onChange={f("name")} error={errors.name} />
        <TextField label="Legal name" value={form.legalName} onChange={f("legalName")} error={errors.legalName} />
        <TextField label="Industry" value={form.industry} onChange={f("industry")} />
        <TextField label="Website" value={form.website} onChange={f("website")} />
        <TextField label="Email" value={form.email} onChange={f("email")} error={errors.email} />
        <TextField label="Phone" value={form.phone} onChange={f("phone")} />
        <TextField className="sm:col-span-2" label="Registered address" value={form.address} onChange={f("address")} />
        <TextField label="GSTIN" value={form.gstin} onChange={f("gstin")} error={errors.gstin} />
        <TextField label="PAN" value={form.pan} onChange={f("pan")} error={errors.pan} />
      </div>
    </Modal>
  );
}

function LocationForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: "", address: "" });
  const [errors, setErrors] = React.useState<Partial<Record<"name" | "address", string>>>({});
  const submit = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Name the office, e.g. Hyderabad.";
    else if (data.locations.some((l) => l.name.toLowerCase() === form.name.trim().toLowerCase())) e.name = "This office already exists.";
    if (!form.address.trim()) e.address = "Enter the address.";
    setErrors(e);
    if (Object.keys(e).length) return;
    set("locations", (all) => [...all, { name: form.name.trim(), address: form.address.trim(), employees: 0, primary: false }]);
    log(`Added the ${form.name.trim()} office`, "green");
    notify(`${form.name.trim()} office added.`);
    onClose();
  };
  return (
    <Modal title="Add Office Location" icon={MapPin} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Add Location" />}>
      <div className="space-y-4">
        <TextField label="Office name" value={form.name} onChange={(v) => setForm((x) => ({ ...x, name: v }))} error={errors.name} placeholder="e.g. Hyderabad" />
        <TextField label="Address" value={form.address} onChange={(v) => setForm((x) => ({ ...x, address: v }))} error={errors.address} placeholder="Building, street, city" />
      </div>
    </Modal>
  );
}

/* ---------- Billing ---------- */
function Billing() {
  const { data, set, log, notify } = useOrg();
  const seatsUsed = data.employees.filter((e) => e.status !== "Inactive").length;
  const pay = (id: string) => {
    set("invoices", (all) => all.map((i) => (i.id === id ? { ...i, status: "Paid" } : i)));
    log(`Paid invoice ${id}`, "green");
    notify(`Invoice ${id} marked as paid.`);
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.3fr]">
      <Card>
        <CardTitle icon={CreditCard} title="Current Plan" action={<Pill text="Active" tone="green" />} />
        <p className="mt-4 text-[26px] font-extrabold text-[#10284A]">{data.plan.name}</p>
        <p className="text-[13px] text-[#617492]">{inr(data.plan.price)} per employee / month · billed monthly</p>
        <div className="mt-5">
          <div className="flex justify-between text-[12px]"><span className="text-[#617492]">Seats used</span><b>{seatsUsed} of {data.plan.seats}</b></div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EEF2F7]"><div className={`h-full rounded-full ${seatsUsed / data.plan.seats > 0.9 ? "bg-[#F59E42]" : "bg-[#1F63E8]"}`} style={{ width: `${Math.min(100, (seatsUsed / data.plan.seats) * 100)}%` }} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">{data.plan.seats - seatsUsed} seats left before you need to upgrade.</p>
        </div>
        <KeyValues rows={[["Renews on", fmtDate(data.plan.renewal)], ["This month", inr(seatsUsed * data.plan.price)], ["Payment method", "Visa ending 4242"]]} />
        <button type="button" onClick={() => notify("Our team will reach out to change your plan — contact support@onexhr.com.")} className="mt-5 flex h-10 items-center gap-2 rounded-lg border border-[#1F63E8] bg-white px-4 text-[13px] font-bold text-[#1F63E8] hover:bg-[#EEF4FF]"><Users size={15} />Change Plan</button>
      </Card>
      <Card>
        <CardTitle icon={Wallet} title="Invoices" />
        <DataTable
          rows={data.invoices}
          rowKey={(i) => i.id}
          minWidth={520}
          empty="No invoices yet."
          columns={[
            { label: "Invoice", render: (i) => <span className="font-semibold">{i.id}</span> },
            { label: "Date", render: (i) => fmtDate(i.date) },
            { label: "Amount", render: (i) => inr(i.amount) },
            { label: "Status", render: (i) => <Pill text={i.status} tone={i.status === "Paid" ? "green" : "orange"} /> },
            { label: "Action", render: (i) => (i.status === "Due" ? <SmallButton tone="solid" onClick={() => pay(i.id)}>Pay now</SmallButton> : <SmallButton onClick={() => { downloadCsv(`${i.id}.csv`, [["Invoice", "Date", "Amount (₹)", "Status"], [i.id, i.date, i.amount, i.status]]); notify(`${i.id} downloaded.`); }}><Download size={12} />Download</SmallButton>) },
          ]}
        />
      </Card>
    </div>
  );
}

/* ---------- Security ---------- */
function Security() {
  const { data, set, log, notify } = useOrg();
  const [pw, setPw] = React.useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof pw, string>>>({});
  const s = data.security;
  const update = (patch: Partial<OrgData["security"]>, message: string) => {
    set("security", (x) => ({ ...x, ...patch }));
    log(message);
    notify(`${message}.`);
  };
  const changePassword = () => {
    const e: typeof errors = {};
    if (!pw.current) e.current = "Enter your current password.";
    const problems = [pw.next.length < 10 && "10+ characters", !/[A-Z]/.test(pw.next) && "an uppercase letter", !/[a-z]/.test(pw.next) && "a lowercase letter", !/\d/.test(pw.next) && "a number", !/[^A-Za-z0-9]/.test(pw.next) && "a symbol"].filter(Boolean);
    if (problems.length) e.next = `Needs ${problems.join(", ")}.`;
    else if (pw.next === pw.current) e.next = "Choose a password you haven't just used.";
    if (pw.confirm !== pw.next) e.confirm = "The two new passwords don't match.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setPw({ current: "", next: "", confirm: "" });
    log("Changed the organization admin password");
    notify("Password changed. Other sessions have been signed out.");
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card>
        <CardTitle icon={KeyRound} title="Change Password" />
        <div className="mt-4 space-y-4">
          <TextField label="Current password" type="password" value={pw.current} onChange={(v) => setPw((x) => ({ ...x, current: v }))} error={errors.current} />
          <TextField label="New password" type="password" value={pw.next} onChange={(v) => setPw((x) => ({ ...x, next: v }))} error={errors.next} hint="10+ characters with upper and lower case, a number and a symbol." />
          <TextField label="Confirm new password" type="password" value={pw.confirm} onChange={(v) => setPw((x) => ({ ...x, confirm: v }))} error={errors.confirm} />
          <button type="button" onClick={changePassword} className="flex h-10 items-center gap-2 rounded-lg bg-[#1F63E8] px-4 text-[13px] font-bold text-white hover:bg-[#1850C0]"><LockKeyhole size={15} />Update Password</button>
        </div>
      </Card>
      <Card>
        <CardTitle icon={ShieldCheck} title="Organization Security" />
        <div className="mt-2 divide-y divide-[#F0F3F8]">
          <ToggleRow icon={Smartphone} label="Require two-factor sign-in" detail="For every admin, HR and manager account" checked={s.twoFactor} onChange={() => update({ twoFactor: !s.twoFactor }, `${s.twoFactor ? "Disabled" : "Enabled"} two-factor sign-in for admins`)} />
          <ToggleRow icon={Globe2} label="Sign in with Google / Microsoft" detail="Let people use their work account instead of a password" checked={s.sso} onChange={() => update({ sso: !s.sso }, `${s.sso ? "Disabled" : "Enabled"} single sign-on`)} />
          <ToggleRow icon={Bell} label="New sign-in alerts" detail="Email me when someone signs in from a new device" checked={s.loginAlerts} onChange={() => update({ loginAlerts: !s.loginAlerts }, `${s.loginAlerts ? "Disabled" : "Enabled"} new sign-in alerts`)} />
          <div className="py-3"><PreferenceSelect label="Session timeout" icon={Clock3} value={s.sessionTimeout} onChange={(v) => update({ sessionTimeout: v }, `Set session timeout to ${v}`)} options={["1 hour", "4 hours", "8 hours", "24 hours"]} /></div>
          <div className="py-3"><PreferenceSelect label="Password policy" icon={KeyRound} value={s.passwordPolicy} onChange={(v) => update({ passwordPolicy: v }, `Set password policy to ${v}`)} options={["Standard (8+ chars)", "Strong (10+ chars, mixed)", "Very strong (14+ chars, mixed)"]} /></div>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Notifications ---------- */
function Notifications() {
  const { data, set, notify } = useOrg();
  const n = data.notifications;
  const flip = (key: keyof OrgData["notifications"], label: string) => {
    set("notifications", (x) => ({ ...x, [key]: !x[key] }));
    notify(`${label} ${n[key] ? "turned off" : "turned on"}.`);
  };
  const rows: Array<[keyof OrgData["notifications"], string, string, React.ElementType]> = [
    ["email", "Email notifications", "Important updates to your inbox", Mail],
    ["push", "Browser notifications", "Pop-ups while the dashboard is open", Bell],
    ["leave", "Leave & attendance requests", "When something needs your approval", CalendarDays],
    ["payroll", "Payroll reminders", "Three days before each pay date", Wallet],
    ["joiners", "Joiners & leavers", "When someone joins or resigns", Users],
    ["weekly", "Weekly summary", "A Monday digest of last week", FileClock],
  ];
  return (
    <Card>
      <CardTitle icon={Bell} title="Notification Preferences" />
      <div className="mt-2 grid grid-cols-1 divide-y divide-[#F0F3F8] lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0">
        {rows.map(([key, label, detail, icon]) => <ToggleRow key={key} icon={icon} label={label} detail={detail} checked={n[key]} onChange={() => flip(key, label)} />)}
      </div>
    </Card>
  );
}

/* ---------- Integrations ---------- */
function Integrations() {
  const { data, set, log, notify } = useOrg();
  const toggle = (name: string, connected: boolean) => {
    set("integrations", (all) => all.map((i) => (i.name === name ? { ...i, connected: !connected } : i)));
    log(`${connected ? "Disconnected" : "Connected"} ${name}`, connected ? "red" : "green");
    notify(`${name} ${connected ? "disconnected" : "connected"}.`);
  };
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {data.integrations.map((i) => (
        <Card key={i.name}>
          <div className="flex items-start justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EFF5FF] text-[#1F63E8]"><Plug size={20} /></span>
            {i.connected && <Pill text="Connected" tone="green" />}
          </div>
          <p className="mt-4 text-[14px] font-extrabold">{i.name}</p>
          <p className="mt-1 min-h-[40px] text-[12px] leading-5 text-[#617492]">{i.description}</p>
          <button type="button" onClick={() => toggle(i.name, i.connected)} className={`mt-4 h-9 w-full rounded-lg text-[12px] font-bold transition ${i.connected ? "border border-[#DCE6F7] text-[#40577A] hover:bg-[#F3F6FC]" : "bg-[#1F63E8] text-white hover:bg-[#1850C0]"}`}>{i.connected ? "Disconnect" : "Connect"}</button>
        </Card>
      ))}
    </div>
  );
}

/* ---------- Audit log ---------- */
function Audit() {
  const { data, notify } = useOrg();
  const [search, setSearch] = React.useState("");
  const rows = data.audit.filter((a) => !search.trim() || `${a.who} ${a.action} ${a.target}`.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <Card>
      <CardTitle icon={FileClock} title="Audit Log" action={<SmallButton onClick={() => { downloadCsv("audit-log.csv", [["When", "Who", "Action", "Details"], ...rows.map((a) => [a.at, a.who, a.action, a.target])]); notify(`Exported ${rows.length} audit entries.`); }}><Download size={12} />Export</SmallButton>} />
      <p className="mt-1 text-[12px] text-[#617492]">Every change made in this dashboard — who did it and when.</p>
      <div className="mt-4"><SearchBox value={search} onChange={setSearch} placeholder="Search by person or change..." className="max-w-sm" /></div>
      <DataTable
        rows={rows}
        rowKey={(a) => a.id}
        noun="entries"
        minWidth={640}
        empty="No entries match this search."
        columns={[
          { label: "When", render: (a) => <span className="whitespace-nowrap text-[#617492]">{a.at}</span> },
          { label: "Who", render: (a) => <span className="font-semibold">{a.who}</span> },
          { label: "Change", render: (a) => a.target },
        ]}
      />
    </Card>
  );
}

/* ---------- Help ---------- */
const FAQ = [
  ["How do I give my HR team access?", "Open HR & Managers and choose Invite Admin. They'll get an email to set a password, and you can tune what their role can do in Roles & Permissions."],
  ["How do I add employees in bulk?", "Add them one by one from Employees → Add Employee for now. Bulk import arrives when the dashboard connects to the OnexHR backend."],
  ["Who approves leave requests?", "Managers approve their team's leave. As the organization admin you can approve or reject any request from Leave Management."],
  ["Can I undo a change?", "Every change is recorded in Settings → Audit Log. Most changes can simply be made again the other way."],
  ["How do I run payroll?", "Open Payroll, check the current pay run and choose Start Processing, then Mark as Paid once salaries are credited. The register CSV is ready at every step."],
  ["How do I offboard someone?", "Go to Employees → Onboarding & Exits and choose Start Exit. Tick off the checklist; when every step is done their profile becomes inactive."],
  ["Where do I change our company details?", "Settings → Organization holds the legal name, GSTIN, PAN, address and office locations."],
] as const;

function Help() {
  const { reset } = useOrg();
  const [confirming, setConfirming] = React.useState(false);
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.4fr]">
      <div className="space-y-5">
        <Card>
          <CardTitle icon={LifeBuoy} title="Contact OnexHR Support" />
          <ul className="mt-3 space-y-3">
            {([[Mail, "Email support", "support@onexhr.com", "Replies within 4 working hours"], [Phone, "Phone support", "+91 80 4718 2200", "Mon–Sat, 9 AM – 7 PM IST"]] as const).map(([Icon, title, value, note]) => (
              <li key={title} className="flex items-center gap-3 rounded-xl border border-[#E1EAF8] bg-[#F8FAFD] p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-[#1F63E8] shadow-sm"><Icon size={17} /></span>
                <div><p className="text-[12px] font-bold">{title}</p><p className="text-[13px] font-semibold text-[#1F63E8]">{value}</p><p className="text-[11px] text-[#8795AA]">{note}</p></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardTitle icon={RotateCcw} title="Demo Data" />
          <p className="mt-2 text-[12px] leading-5 text-[#617492]">This dashboard runs on sample data saved in your browser. Reset it to start again from the original sample organization.</p>
          <button type="button" onClick={() => setConfirming(true)} className="mt-4 flex h-10 items-center gap-2 rounded-lg border border-[#F7C9CD] px-4 text-[13px] font-bold text-[#D2444F] hover:bg-[#FFF5F5]"><RotateCcw size={15} />Reset demo data</button>
        </Card>
      </div>
      <Card>
        <CardTitle icon={LifeBuoy} title="Frequently Asked Questions" />
        <div className="mt-3 space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-[#E6ECF6] bg-white px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-bold text-[#10284A]">{q}<ChevronDown size={16} className="shrink-0 text-[#617492] transition group-open:rotate-180" /></summary>
              <p className="mt-2 text-[12px] leading-5 text-[#617492]">{a}</p>
            </details>
          ))}
        </div>
      </Card>
      {confirming && (
        <Modal title="Reset demo data?" icon={RotateCcw} onClose={() => setConfirming(false)} footer={<ModalButtons danger onCancel={() => setConfirming(false)} onSubmit={() => { reset(); setConfirming(false); }} submitLabel="Reset everything" />}>
          <p className="text-[13px] leading-6 text-[#4B5F7D]">Every change you've made — employees, approvals, announcements, settings — will be replaced with the original sample data. This can't be undone.</p>
        </Modal>
      )}
    </div>
  );
}

export default Settings;
