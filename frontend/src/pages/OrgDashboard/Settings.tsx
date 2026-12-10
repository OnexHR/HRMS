import React from "react";
import {
  Bell, Building, Building2, CalendarDays, Check, ChevronDown, Clock3, CreditCard, Download, FileClock, Globe2, KeyRound, LifeBuoy, LockKeyhole,
  Mail, MapPin, Pencil, Phone, Plug, Plus, RotateCcw, Save, Settings as SettingsIcon, ShieldCheck, Smartphone, Users, Wallet,
  Trash2,
} from "lucide-react";
import { Card, CardTitle, Pill, PrimaryButton, downloadCsv } from "../ManagerDashboard/ui";
import StyledSelect, { type SelectOption } from "../EmployeeDashboard/components/StyledSelect";
import { DataTable, KeyValues, Modal, ModalButtons, MiniFacts, PageShell, SearchBox, SmallButton, TextField, ToggleRow } from "./Layout";
import ConfirmationModal from "../../components/ConfirmationModal";
import IntegrationsSettings from "../../components/IntegrationsSettings";
import type { IntegrationItem } from "../../components/IntegrationsSettings";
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
    <PageShell crumb="Settings" title="Settings & Configuration" subtitle="Organization-wide preferences, billing, security and support." icon={SettingsIcon}>
      <SettingsTabNavigation tab={tab} onChange={setTab} />
      <div id={`settings-panel-${tab}`} role="tabpanel" aria-labelledby={`settings-tab-${tab}`} className="min-w-0">
        {tab === "general" && <General />}
        {tab === "organization" && <Organization />}
        {tab === "billing" && <Billing />}
        {tab === "security" && <Security />}
        {tab === "notifications" && <Notifications />}
        {tab === "integrations" && <Integrations />}
        {tab === "audit" && <Audit />}
        {tab === "help" && <Help />}
      </div>
    </PageShell>
  );
};

function SettingsTabNavigation({ tab, onChange }: { tab: TabId; onChange: (tab: TabId) => void }) {
  return (
    <section className="rounded-2xl border border-[#DCE6F7] bg-white p-3 shadow-[0_4px_16px_rgba(30,64,120,.06)] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1D5BFF]">Workspace settings</p>
          <p className="mt-0.5 text-[12px] text-[#617492]">Choose a section to manage organization preferences.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-[#F5F8FF] px-3 py-1.5 text-[11px] font-bold text-[#14226B]">
          <ShieldCheck size={13} className="text-[#1D5BFF]" /> Changes recorded in Audit Log
        </span>
      </div>
      <nav aria-label="Settings sections" role="tablist" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TABS.map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              id={`settings-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`settings-panel-${id}`}
              onClick={() => onChange(id)}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[12px] font-bold transition ${
                active
                  ? "border-[#1D5BFF] bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-[0_5px_14px_rgba(29,91,255,0.2)]"
                  : "border-[#E2EAF7] bg-[#F8FAFE] text-[#40577A] hover:border-[#B8C9E8] hover:bg-[#EFF4FF] hover:text-[#14226B]"
              }`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${active ? "bg-white/15" : "bg-white text-[#1D5BFF] shadow-sm"}`}>
                <Icon size={16} />
              </span>
              <span className="min-w-0">{label}</span>
            </button>
          );
        })}
      </nav>
    </section>
  );
}

/* ---------- General ---------- */
function PreferenceSelect({ label, value, onChange, icon: Icon, options }: { label: string; value: string; onChange: (value: string) => void; icon: React.ElementType; options: string[] }) {
  const selectOptions: SelectOption[] = options.map((option) => ({ value: option, label: option }));
  return (
    <label className="grid min-w-0 grid-cols-1 gap-1.5 text-[13px] sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center">
      <span className="font-semibold text-[#10284A]">{label}</span>
      <StyledSelect
        value={value}
        onChange={onChange}
        options={selectOptions}
        ariaLabel={label}
        leadingIcon={<Icon size={17} />}
      />
    </label>
  );
}

function General() {
  const { data, set, log, notify } = useOrg();
  const [prefs, setPrefs] = React.useState(data.preferences);
  const dirty = JSON.stringify(prefs) !== JSON.stringify(data.preferences);
  const save = () => {
    set("preferences", () => prefs);
    log("Updated system preferences");
    notify("Preferences saved.");
  };
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.25fr_0.75fr]">
      <Card>
        <CardTitle icon={SettingsIcon} title="System Preferences" action={<button type="button" disabled={!dirty} onClick={save} className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3.5 text-[12px] font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"><Save size={14} />Save Changes</button>} />
        <p className="mt-1 text-[12px] text-[#617492]">These defaults are used throughout your organization workspace.</p>
        <div className="mt-4 space-y-3">
          <PreferenceSelect label="Default Language" icon={Globe2} value={prefs.language} onChange={(v) => setPrefs((p) => ({ ...p, language: v }))} options={["English", "Hindi", "Kannada", "Tamil"]} />
          <PreferenceSelect label="Time Zone" icon={Clock3} value={prefs.timeZone} onChange={(v) => setPrefs((p) => ({ ...p, timeZone: v }))} options={["IST (GMT+5:30)", "GST (GMT+4:00)", "SGT (GMT+8:00)", "GMT (GMT+0:00)"]} />
          <PreferenceSelect label="Date Format" icon={CalendarDays} value={prefs.dateFormat} onChange={(v) => setPrefs((p) => ({ ...p, dateFormat: v }))} options={["DD MMM, YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]} />
          <PreferenceSelect label="Currency" icon={Wallet} value={prefs.currency} onChange={(v) => setPrefs((p) => ({ ...p, currency: v }))} options={["INR (₹)", "USD ($)", "AED (د.إ)"]} />
          <PreferenceSelect label="Work Week" icon={CalendarDays} value={prefs.workWeek} onChange={(v) => setPrefs((p) => ({ ...p, workWeek: v }))} options={["Monday – Friday", "Monday – Saturday", "Sunday – Thursday"]} />
        </div>
        <p className="mt-3 text-[11px] text-[#8795AA]">{dirty ? "You have unsaved changes." : "Applies to everyone in your organization."}</p>
      </Card>
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-100/70" />
        <div className="relative">
          <CardTitle icon={Globe2} title="Workspace Summary" />
          <p className="mt-1 text-[12px] text-[#617492]">A quick view of your current defaults.</p>
          <MiniFacts
            columns={2}
            gridClass="grid-cols-2 items-stretch"
            cardClassName="min-h-[120px] !border-[#DCE6F7]"
            wrapContent
            items={[
              { label: "Language", value: prefs.language, hint: "Interface" },
              { label: "Time zone", value: prefs.timeZone, hint: "Organization clock" },
              { label: "Currency", value: prefs.currency, hint: "Displayed in reports" },
              { label: "Work week", value: prefs.workWeek, hint: "Attendance schedule" },
            ]}
          />
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] leading-5 text-[#52688A]">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-blue-700" />
            <p>Changes apply organization-wide after you save them.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Organization ---------- */
function Organization() {
  const { data, set, log, notify } = useOrg();
  const [editing, setEditing] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [removingLocation, setRemovingLocation] = React.useState<string | null>(null);
  const c = data.company;
  const totalLocationEmployees = data.locations.reduce((total, location) => total + location.employees, 0);
  const setupChecks = [
    { label: "Business", complete: Boolean(c.name.trim() && c.industry.trim() && c.size.trim()) },
    { label: "Legal", complete: Boolean(c.legalName.trim() && c.gstin.trim() && c.pan.trim()) },
    { label: "Contact", complete: Boolean(c.email.trim() && c.phone.trim() && c.address.trim()) },
  ];
  const completedSetupChecks = setupChecks.filter((check) => check.complete).length;
  const makePrimary = (name: string) => {
    set("locations", (all) => all.map((l) => ({ ...l, primary: l.name === name })));
    log(`Made ${name} the primary office`);
    notify(`${name} is now the primary office.`);
  };
  const removeLocation = () => {
    if (!removingLocation) return;
    const location = data.locations.find((item) => item.name === removingLocation);
    if (!location) {
      setRemovingLocation(null);
      return;
    }
    set("locations", (all) => {
      const remaining = all.filter((item) => item.name !== removingLocation);
      return location.primary && remaining.length > 0
        ? remaining.map((item, index) => ({ ...item, primary: index === 0 }))
        : remaining;
    });
    log(`Removed the ${location.name} office`, "red");
    notify(`${location.name} office removed.`);
    setRemovingLocation(null);
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_1fr]">
      <Card className="xl:flex xl:h-full xl:flex-col">
        <CardTitle icon={Building2} title="Company Information" action={<PrimaryButton gradient onClick={() => setEditing(true)}><Pencil size={14} /> Edit</PrimaryButton>} />
        <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            ["Company", c.name],
            ["Legal name", c.legalName],
            ["Industry", c.industry],
            ["Company size", c.size],
            ["Founded", c.founded],
            ["Website", c.website],
            ["Email", c.email],
            ["Phone", c.phone],
            ["Address", c.address],
            ["GSTIN", c.gstin],
            ["PAN", c.pan],
            ["Work week", data.preferences.workWeek],
            ["Time zone", data.preferences.timeZone],
          ].map(([label, value]) => (
            <div key={label} className={`min-w-0 rounded-xl border border-[#DCE6F7] bg-[#F8FAFD] px-3.5 py-3 ${label === "Address" ? "sm:col-span-2" : ""}`}>
              <dt className="text-[11px] font-semibold text-[#617492]">{label}</dt>
              <dd className="mt-1 break-words text-[13px] font-bold text-[#14226B]">{value || "Not provided"}</dd>
            </div>
          ))}
        </dl>
        <section className="mt-3 rounded-xl border border-[#DCE6F7] bg-[#F8FAFD] p-3 xl:mt-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[12px] font-extrabold text-[#14226B]">Company profile readiness</h3>
            <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-[10px] font-extrabold text-white shadow-sm">
              {completedSetupChecks} of {setupChecks.length} complete
            </span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {setupChecks.map((check) => (
              <div key={check.label} className="flex min-w-0 items-center gap-1.5 rounded-lg border border-[#E2EAF7] bg-white px-2 py-1.5">
                <ShieldCheck size={13} className={check.complete ? "shrink-0 text-emerald-600" : "shrink-0 text-[#9AA8BE]"} />
                <span className="min-w-0 flex-1 whitespace-nowrap text-[10px] font-semibold text-[#40577A]">{check.label}</span>
                <span className={`shrink-0 text-[9px] font-bold ${check.complete ? "text-emerald-700" : "text-[#8795AA]"}`}>
                  {check.complete ? "Ready" : "Missing"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </Card>
      <Card className="xl:flex xl:h-full xl:flex-col">
        <CardTitle
          icon={MapPin}
          title="Office Locations"
          action={
            <button type="button" onClick={() => setAdding(true)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3.5 text-[12px] font-bold text-white shadow-sm transition hover:brightness-110">
              <Plus size={14} />Add
            </button>
          }
        />
        <ul aria-label="Office locations" className="mt-3 max-h-[220px] overflow-y-auto pr-1 [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin]">
          {data.locations.length === 0 ? (
            <li className="rounded-xl border border-dashed border-[#C9D8F7] bg-[#F8FAFD] px-4 py-6 text-center text-[12px] text-[#617492]">
              No office locations yet. Add one to get started.
            </li>
          ) : data.locations.map((l) => (
            <li key={l.name} className="flex flex-wrap items-center gap-3 border-b border-[#F0F3F8] py-3 last:border-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[#1F63E8]"><MapPin size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[13px] font-bold">{l.name}{l.primary && <Pill text="Primary" tone="blue" />}</p>
                <p className="break-words text-[11px] text-[#617492]">{l.address}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {!l.primary && (
                  <button type="button" onClick={() => makePrimary(l.name)} className="h-9 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 text-[12px] font-bold text-white shadow-sm transition hover:brightness-110">
                    Make primary
                  </button>
                )}
                <button type="button" onClick={() => setRemovingLocation(l.name)} aria-label={`Remove ${l.name}`} title="Remove location" className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 bg-gradient-to-br from-white to-rose-50 text-rose-700 transition hover:border-rose-300 hover:from-rose-50 hover:to-rose-100">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <MiniFacts cardClassName="!border-[#DCE6F7]" items={[
          { label: "Offices", value: data.locations.length, hint: "Including HQ" },
          { label: "Primary office", value: data.locations.find((l) => l.primary)?.name.replace(" HQ", "") ?? "—", hint: "Shown on payslips" },
          { label: "Employees", value: data.employees.filter((e) => e.status !== "Inactive").length, hint: "Across all offices" },
          { label: "Departments", value: data.departments.length, hint: `${new Set(data.departments.map((d) => d.location)).size} cities` },
        ]} />
        <section className="mt-3 rounded-xl border border-[#DCE6F7] bg-[#F8FAFD] p-3 xl:mt-auto">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#1D5BFF] shadow-sm"><Users size={15} /></span>
            <h3 className="text-[12px] font-extrabold text-[#14226B]">Employee distribution</h3>
          </div>
          {data.locations.length > 0 ? (
            <div className="mt-2.5 max-h-[150px] overflow-y-auto pr-1 [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin]">
              <div className="space-y-2">
              {data.locations.map((location) => {
                const share = totalLocationEmployees > 0
                  ? Math.round((location.employees / totalLocationEmployees) * 100)
                  : 0;
                return (
                    <div key={location.name} className="min-w-0 rounded-lg border border-[#E2EAF7] bg-white px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-[11px] font-bold text-[#40577A]" title={location.name}>{location.name}</span>
                        <span className="shrink-0 text-[10px] font-bold text-[#14226B]">{location.employees} employees · {share}%</span>
                    </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E7EDF8]">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] transition-[width]" style={{ width: `${share}%` }} />
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[12px] text-[#617492]">Add office locations to see employee distribution.</p>
          )}
        </section>
      </Card>
      {editing && <CompanyForm onClose={() => setEditing(false)} />}
      {adding && <LocationForm onClose={() => setAdding(false)} />}
      {removingLocation && (
        <ConfirmationModal
          eyebrow="Office locations"
          subtitle={removingLocation}
          title="Remove office location?"
          message={<>Remove {removingLocation} from this organization?{data.locations.find((location) => location.name === removingLocation)?.primary && data.locations.length > 1 ? " The first remaining office will become the primary location." : ""}</>}
          confirmLabel="Remove location"
          icon={Trash2}
          onCancel={() => setRemovingLocation(null)}
          onConfirm={removeLocation}
        />
      )}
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
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#E5EAF3] via-[#EDF1F7] to-[#E5EAF3]"><div className={`h-full rounded-full ${seatsUsed / data.plan.seats > 0.9 ? "bg-gradient-to-r from-[#F59E42] to-[#F97316]" : "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF]"}`} style={{ width: `${Math.min(100, (seatsUsed / data.plan.seats) * 100)}%` }} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">{data.plan.seats - seatsUsed} seats left before you need to upgrade.</p>
        </div>
        <KeyValues rows={[["Renews on", fmtDate(data.plan.renewal)], ["This month", inr(seatsUsed * data.plan.price)], ["Payment method", "Visa ending 4242"]]} />
        <button type="button" onClick={() => notify("Our team will reach out to change your plan — contact support@onexhr.com.", "info")} className="mt-5 flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-[13px] font-bold text-white shadow-sm transition hover:brightness-110"><Users size={15} />Change Plan</button>
      </Card>
      <Card>
        <CardTitle icon={Wallet} title="Invoices" />
        <DataTable
          rows={data.invoices}
          rowKey={(i) => i.id}
          empty="No invoices yet."
          pageSize={4}
          maxHeight="15.5rem"
          scrollAll
          columns={[
            { label: "Invoice", render: (i) => <span className="font-semibold">{i.id}</span> },
            { label: "Date", render: (i) => fmtDate(i.date) },
            { label: "Amount", render: (i) => inr(i.amount) },
            { label: "Status", render: (i) => <Pill text={i.status} tone={i.status === "Paid" ? "green" : "orange"} /> },
            { label: "Action", render: (i) => (i.status === "Due" ? <SmallButton tone="solid" onClick={() => pay(i.id)}>Pay now</SmallButton> : <SmallButton className="!h-[30px] !w-[72px] !justify-center !px-2 !py-0" onClick={() => { downloadCsv(`${i.id}.csv`, [["Invoice", "Date", "Amount (₹)", "Status"], [i.id, i.date, i.amount, i.status]]); notify(`${i.id} downloaded.`); }}>Download</SmallButton>) },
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
  const passwordRequirements = [
    { label: "At least 10 characters", error: "10+ characters", met: pw.next.length >= 10 },
    { label: "One uppercase letter", error: "an uppercase letter", met: /[A-Z]/.test(pw.next) },
    { label: "One lowercase letter", error: "a lowercase letter", met: /[a-z]/.test(pw.next) },
    { label: "One number", error: "a number", met: /\d/.test(pw.next) },
    { label: "One special character", error: "a symbol", met: /[^A-Za-z0-9]/.test(pw.next) },
  ];
  const canUpdatePassword = Boolean(
    pw.current && pw.confirm === pw.next && pw.next !== pw.current && passwordRequirements.every((requirement) => requirement.met),
  );
  const activeProtections = [s.twoFactor, s.loginAlerts].filter(Boolean).length;
  const securitySnapshot = [
    { label: "Two-factor sign-in", value: s.twoFactor ? "Enabled" : "Off", active: s.twoFactor, icon: Smartphone },
    { label: "Sign-in alerts", value: s.loginAlerts ? "Enabled" : "Off", active: s.loginAlerts, icon: Bell },
    { label: "Session timeout", value: s.sessionTimeout, active: true, icon: Clock3 },
    { label: "Password policy", value: s.passwordPolicy.replace(/\s*\(.*\)$/, ""), active: true, icon: KeyRound },
  ];
  const update = (patch: Partial<OrgData["security"]>, message: string) => {
    set("security", (x) => ({ ...x, ...patch }));
    log(message);
    notify(`${message}.`);
  };
  const changePassword = () => {
    const e: typeof errors = {};
    if (!pw.current) e.current = "Enter your current password.";
    const problems = passwordRequirements.filter((requirement) => !requirement.met).map((requirement) => requirement.error);
    if (problems.length) e.next = `Needs ${problems.join(", ")}.`;
    else if (pw.next === pw.current) e.next = "Choose a password you haven't just used.";
    if (pw.confirm !== pw.next) e.confirm = "The two new passwords don't match.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setPw({ current: "", next: "", confirm: "" });
    log("Changed the organization admin password");
    notify("Password changed. Other sessions have been signed out.");
  };
  const cancelPasswordChange = () => {
    setPw({ current: "", next: "", confirm: "" });
    setErrors({});
  };
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card>
        <CardTitle icon={KeyRound} title="Change Password" />
        <div className="mt-3 space-y-3">
          <TextField label="Current password" type="password" value={pw.current} onChange={(v) => { setPw((x) => ({ ...x, current: v })); setErrors((x) => ({ ...x, current: undefined })); }} error={errors.current} />
          <TextField label="New password" type="password" value={pw.next} onChange={(v) => { setPw((x) => ({ ...x, next: v })); setErrors((x) => ({ ...x, next: undefined, confirm: undefined })); }} error={errors.next ?? (pw.current && pw.next === pw.current ? "Choose a password you haven't just used." : undefined)} />
          <TextField label="Confirm new password" type="password" value={pw.confirm} onChange={(v) => { setPw((x) => ({ ...x, confirm: v })); setErrors((x) => ({ ...x, confirm: undefined })); }} error={errors.confirm ?? (pw.confirm && pw.confirm !== pw.next ? "The two new passwords don't match." : undefined)} />
          <div className="rounded-xl border border-blue-100 bg-[#F7F9FF] p-2.5">
            <p className="text-xs font-semibold text-[#14226B]">Password must include</p>
            <ul className="mt-1.5 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {passwordRequirements.map((requirement) => (
                <li key={requirement.label} className="flex items-center gap-2">
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${requirement.met ? "border-green-500 bg-green-500 text-white" : "border-gray-400 bg-white"}`}>
                    {requirement.met && <Check size={10} strokeWidth={4} />}
                  </span>
                  <span className={`text-xs ${requirement.met ? "font-semibold text-green-700" : "text-gray-600"}`}>{requirement.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={cancelPasswordChange} className="h-10 rounded-lg border border-[#DCE6F7] bg-white px-4 text-[13px] font-bold text-[#40577A] transition hover:bg-[#F8FAFD]">Cancel</button>
            <button type="button" onClick={changePassword} disabled={!canUpdatePassword} className={`flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold transition ${canUpdatePassword ? "bg-[#1F63E8] text-white hover:bg-[#1850C0]" : "cursor-not-allowed bg-gray-300 text-gray-500"}`}><LockKeyhole size={15} />Update Password</button>
          </div>
        </div>
      </Card>
      <Card className="xl:flex xl:h-full xl:flex-col">
        <CardTitle icon={ShieldCheck} title="Organization Security" />
        <div className="mt-1 divide-y divide-[#F0F3F8] [&>div]:py-2">
          <ToggleRow icon={Smartphone} label="Require two-factor sign-in" detail="For every admin, HR and manager account" checked={s.twoFactor} onChange={() => update({ twoFactor: !s.twoFactor }, `${s.twoFactor ? "Disabled" : "Enabled"} two-factor sign-in for admins`)} />
          <ToggleRow icon={Bell} label="New sign-in alerts" detail="Email me when someone signs in from a new device" checked={s.loginAlerts} onChange={() => update({ loginAlerts: !s.loginAlerts }, `${s.loginAlerts ? "Disabled" : "Enabled"} new sign-in alerts`)} />
          <div className="py-2"><PreferenceSelect label="Session timeout" icon={Clock3} value={s.sessionTimeout} onChange={(v) => update({ sessionTimeout: v }, `Set session timeout to ${v}`)} options={["1 hour", "4 hours", "8 hours", "24 hours"]} /></div>
          <div className="py-2"><PreferenceSelect label="Password policy" icon={KeyRound} value={s.passwordPolicy} onChange={(v) => update({ passwordPolicy: v }, `Set password policy to ${v}`)} options={["Standard (8+ chars)", "Strong (10+ chars, mixed)", "Very strong (14+ chars, mixed)"]} /></div>
        </div>
        <section className="mt-4 rounded-xl border border-[#DCE6F7] bg-[#F8FAFD] p-3 xl:mt-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[12px] font-extrabold text-[#14226B]">Security snapshot</h3>
              <p className="mt-0.5 text-[10px] text-[#617492]">Current sign-in protections</p>
            </div>
            <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-[10px] font-extrabold text-white">
              {activeProtections} of 2 protections enabled
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {securitySnapshot.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex min-w-0 items-center gap-2 rounded-lg border border-[#E2EAF7] bg-white px-2.5 py-2">
                  <Icon size={15} className={`shrink-0 ${item.active ? "text-[#1D5BFF]" : "text-[#9AA8BE]"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-[#617492]">{item.label}</p>
                    <p className={`text-[11px] font-bold ${item.active ? "text-emerald-700" : "text-[#8795AA]"}`}>{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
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
  const integrations: IntegrationItem[] = data.integrations.map((integration) => ({
    ...integration,
    icon: Plug,
    color: "text-blue-600",
    bg: "bg-blue-50",
  }));
  const toggle = (name: string, connected: boolean) => {
    set("integrations", (all) => all.map((i) => (i.name === name ? { ...i, connected: !connected } : i)));
    log(`${connected ? "Disconnected" : "Connected"} ${name}`, connected ? "red" : "green");
    notify(`${name} ${connected ? "disconnected" : "connected"}.`, connected ? "danger" : "success");
  };
  const addIntegration = ({ name, description }: Pick<IntegrationItem, "name" | "description">) => {
    set("integrations", (all) => [...all, { name, description, connected: false }]);
    log(`Added integration ${name}`);
    notify(`${name} added to integrations.`, "success");
  };
  return <IntegrationsSettings integrations={integrations} onToggle={toggle} onAdd={addIntegration} />;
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
        pageSize={8}
        maxHeight="min(62vh,560px)"
        scrollAll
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
  ["Who can add employees?", "Employee profiles are managed by the HR Admin team. Ask an HR Admin to create or update employee records."],
  ["Who approves leave requests?", "Managers approve their team's leave. As the organization admin you can approve or reject any request from Leave Management."],
  ["Can I undo a change?", "Every change is recorded in Settings → Audit Log. Most changes can simply be made again the other way."],
  ["How do I run payroll?", "Open Payroll, check the current pay run and choose Start Processing, then Mark as Paid once salaries are credited. The register CSV is ready at every step."],
  ["How do I offboard someone?", "Go to Employees → Onboarding & Exits and choose Start Exit. Tick off the checklist; when every step is done their profile becomes inactive."],
  ["Where do I change our company details?", "Settings → Organization holds the legal name, GSTIN, PAN, address and office locations."],
] as const;

function Help() {
  const { data, reset } = useOrg();
  const [confirming, setConfirming] = React.useState(false);
  const demoFacts = [
    { label: "Employees", value: data.employees.length },
    { label: "HR admins", value: data.admins.length },
    { label: "Locations", value: data.locations.length },
    { label: "Connected apps", value: data.integrations.filter((integration) => integration.connected).length },
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-blue-100/70" />
          <div className="relative">
            <CardTitle icon={LifeBuoy} title="Contact OnexHR Support" />
            <p className="mt-1 text-[12px] text-[#617492]">Talk to our team whenever you need a hand.</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([
                [Mail, "Email support", "support@onexhr.com", "Replies within 4 working hours", "mailto:support@onexhr.com", "Send an email"],
                [Phone, "Phone support", "+91 80 4718 2200", "Mon–Sat, 9 AM – 7 PM IST", "tel:+918047182200", "Call support"],
              ] as const).map(([Icon, title, value, note, href, action]) => (
                <li key={title} className="flex min-w-0 flex-col rounded-xl border border-[#AFC2E0] bg-[#F8FAFD] p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#1F63E8] shadow-sm"><Icon size={18} /></span>
                  <p className="mt-3 text-[12px] font-bold text-[#10284A]">{title}</p>
                  <p className="mt-1 break-all text-[13px] font-bold text-[#1F63E8]">{value}</p>
                  <p className="mt-1 min-h-8 text-[11px] leading-4 text-[#8795AA]">{note}</p>
                  <a href={href} className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-blue-100 bg-white px-3 py-2 text-[11px] font-bold text-[#1D5BFF] transition hover:border-blue-300 hover:bg-blue-50">
                    {action}<ChevronDown size={13} className="-rotate-90" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50/80 px-3 py-2 text-[11px] font-medium text-[#52688A]">
              <Clock3 size={14} className="shrink-0 text-[#1D5BFF]" />
              Support is available Monday through Saturday.
            </div>
          </div>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-indigo-100/70" />
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CardTitle icon={RotateCcw} title="Demo Data" />
              <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                Browser workspace
              </span>
            </div>
            <p className="mt-1 max-w-xl text-[12px] leading-5 text-[#617492]">
              Sample organization data is saved in this browser. Resetting restores the original demo setup.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {demoFacts.map((fact) => (
                <div key={fact.label} className="rounded-xl border border-[#AFC2E0] bg-[#F8FAFD]/90 px-3 py-2.5">
                  <p className="text-lg font-extrabold leading-6 text-[#14226B]">{fact.value}</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#617492]">{fact.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5ECF7] pt-3">
              <p className="flex items-center gap-1.5 text-[10px] leading-4 text-[#8795AA]">
                <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
                Reset affects this browser's demo data only.
              </p>
              <button type="button" onClick={() => setConfirming(true)} className="flex h-10 items-center gap-2 rounded-lg border border-[#F7C9CD] bg-white px-4 text-[12px] font-bold text-[#D2444F] transition hover:bg-[#FFF5F5]"><RotateCcw size={14} />Reset demo data</button>
            </div>
          </div>
        </Card>
      </div>
      <Card>
        <CardTitle icon={LifeBuoy} title="Frequently Asked Questions" action={<span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1D5BFF]">{FAQ.length} quick answers</span>} />
        <p className="mt-1 text-[12px] text-[#617492]">Quick guidance for common organization tasks.</p>
        <div className="mt-4 grid grid-cols-1 items-start gap-2.5">
          {FAQ.map(([q, a], index) => (
            <details key={q} className="group self-start rounded-xl border border-[#BDCCE4] bg-white px-4 py-3 transition hover:border-[#91A9D1] open:border-[#91A9D1] open:shadow-[0_6px_18px_rgba(29,91,255,0.08)]">
              <summary className="flex cursor-pointer list-none items-center gap-3 text-[12px] font-bold text-[#10284A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[10px] font-extrabold text-[#1D5BFF]">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1">{q}</span>
                <ChevronDown size={15} className="shrink-0 text-[#617492] transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 border-t border-[#E8EEF8] pl-10 pt-2.5 text-[11px] leading-5 text-[#617492]">{a}</p>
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
