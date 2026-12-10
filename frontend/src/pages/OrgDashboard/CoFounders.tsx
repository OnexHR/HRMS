import React from "react";
import { Building2, Crown, Eye, Globe, LockKeyhole, Mail, Pencil, Phone, ShieldCheck, Trash2, UserRound, UserRoundPlus, Users2 } from "lucide-react";
import { Avatar, Card, CardTitle, PrimaryButton } from "../ManagerDashboard/ui";
import StatCardPanel from "../../components/StatCardPanel";
import { DataTable, Modal, ModalButtons, OrgStatCard, PageShell, PersonCell, RoleBadge } from "./Layout";
import { fmtDate, newId, TODAY } from "./data";
import type { CoFounder } from "./data";
import ConfirmationModal from "../../components/ConfirmationModal";
import { resolveActionActor, useOrg } from "./store";

const CoFounders: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [adding, setAdding] = React.useState(false);
  const [viewing, setViewing] = React.useState<CoFounder | null>(null);
  const [editing, setEditing] = React.useState<CoFounder | null>(null);
  const [removing, setRemoving] = React.useState<CoFounder | null>(null);
  const isFounder = resolveActionActor(data).role === "Founder";

  const removeCoFounder = () => {
    if (!isFounder || !removing) return;
    set("coFounders", (coFounders) => coFounders.filter((coFounder) => coFounder.id !== removing.id));
    log(`Removed co-founder ${removing.name}`, "red");
    notify(`${removing.name} was removed from the organization.`);
    setRemoving(null);
  };

  return (
    <PageShell
      crumb="Co-Founders"
      title="Co-Founders"
      subtitle="Add co-founders with the same organization-wide access as the founder."
      icon={Users2}
      actions={isFounder ? <PrimaryButton onClick={() => setAdding(true)}><UserRoundPlus size={16} />Add Co-Founder</PrimaryButton> : undefined}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OrgStatCard label="Co-Founders" value={data.coFounders.length} sub="Added to this organization" icon={Users2} tone="purple" />
        <OrgStatCard label="Organization Admin Access" value={data.coFounders.length} sub="Full access to every module" icon={ShieldCheck} tone="blue" />
        <OrgStatCard label="Founder" value={data.admin.name} sub={data.admin.title} icon={Crown} tone="orange" />
      </StatCardPanel>

      <Card>
        <CardTitle icon={Users2} title="Organization Co-Founders" />
        <p className="mt-2 text-[12px] text-[#617492]">
          Co-founders receive Organization Admin access. Their only role-label difference is “Co-founder.”
        </p>
        <DataTable<CoFounder>
          rows={data.coFounders}
          rowKey={(coFounder) => coFounder.id}
          empty="No co-founders have been added yet. Use Add Co-Founder to create the first profile."
          columns={[
            { label: "Co-Founder", render: (coFounder) => <PersonCell name={coFounder.name} sub={coFounder.email} align="left" wrapSub /> },
            { label: "Role", render: (coFounder) => <RoleBadge label={coFounder.role} icon={Crown} variant="coFounder" /> },
            { label: "Access", render: (coFounder) => <span className="font-semibold text-[#14226B]">{coFounder.access}</span> },
            { label: "Phone", render: (coFounder) => coFounder.phone || "—" },
            { label: "Added On", render: (coFounder) => fmtDate(coFounder.addedAt) },
            {
              label: "Actions",
              render: (coFounder) => (
                <div className="flex items-center justify-center gap-1">
                  <button type="button" onClick={() => setViewing(coFounder)} title="View co-founder" aria-label={`View ${coFounder.name}`} className="rounded-lg border border-blue-200 p-1.5 text-[#2459A6] transition hover:bg-blue-50">
                    <Eye size={15} />
                  </button>
                  {isFounder && (
                    <>
                      <button type="button" onClick={() => setEditing(coFounder)} title="Edit co-founder" aria-label={`Edit ${coFounder.name}`} className="rounded-lg border border-blue-200 p-1.5 text-[#2459A6] transition hover:bg-blue-50">
                        <Pencil size={15} />
                      </button>
                      <button type="button" onClick={() => setRemoving(coFounder)} title="Remove co-founder" aria-label={`Remove ${coFounder.name}`} className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50">
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      {adding && <CoFounderForm onClose={() => setAdding(false)} />}
      {editing && <CoFounderForm key={editing.id} coFounder={editing} onClose={() => setEditing(null)} />}
      {viewing && <CoFounderProfile coFounder={viewing} onClose={() => setViewing(null)} />}
      {removing && (
        <ConfirmationModal
          eyebrow="Co-founder access"
          subtitle={removing.name}
          title="Remove co-founder?"
          message={<>Remove {removing.name} from this organization? Their Organization Admin access will be removed.</>}
          confirmLabel="Remove co-founder"
          icon={Trash2}
          onCancel={() => setRemoving(null)}
          onConfirm={removeCoFounder}
        />
      )}
    </PageShell>
  );
};

function CoFounderForm({ onClose, coFounder }: { onClose: () => void; coFounder?: CoFounder }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState(() => ({
    name: coFounder?.name ?? "",
    email: coFounder?.email ?? "",
    phone: coFounder?.phone ?? "",
    personalEmail: coFounder?.personalEmail ?? "",
    title: coFounder?.title ?? "",
    officePhone: coFounder?.officePhone ?? data.company.phone,
    companyName: coFounder?.companyName ?? data.company.name,
    companyEmail: coFounder?.companyEmail ?? data.company.email,
    website: coFounder?.website ?? data.company.website,
  }));
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});

  const submit = () => {
    const nextErrors: typeof errors = {};
    const email = form.email.trim().toLowerCase();
    const personalEmail = form.personalEmail.trim();
    if (!form.name.trim()) nextErrors.name = "Enter the co-founder's name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) nextErrors.phone = "Use 10–15 digits, e.g. +91 98450 12345.";
    if (personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail)) nextErrors.personalEmail = "Enter a valid email address.";
    if (!/^\+?[\d\s-]{10,15}$/.test(form.officePhone.trim())) nextErrors.officePhone = "Use 10–15 digits, e.g. +91 98450 12345.";
    if (!form.companyName.trim()) nextErrors.companyName = "Enter the organization name.";
    if (form.companyEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.companyEmail.trim())) nextErrors.companyEmail = "Enter a valid email address.";
    const emailInUse = data.admin.email.toLowerCase() === email
      || data.admins.some((admin) => admin.email.toLowerCase() === email)
      || data.coFounders.some((existing) => existing.id !== coFounder?.id && existing.email.toLowerCase() === email);
    if (email && emailInUse) nextErrors.email = "This email already has organization access.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const name = form.name.trim();
    const phone = form.phone.trim();
    const title = form.title.trim() || "Co-Founder";
    const profileFields = {
      personalEmail,
      officePhone: form.officePhone.trim(),
      companyName: form.companyName.trim(),
      companyEmail: form.companyEmail.trim(),
      website: form.website.trim(),
    };
    if (coFounder) {
      set("coFounders", (current) => current.map((item) =>
        item.id === coFounder.id ? { ...item, name, email, phone, title, ...profileFields } : item,
      ));
      log(`Updated co-founder ${name}`, "purple");
      notify(`${name}'s profile was updated.`);
    } else {
      const newCoFounder: CoFounder = {
        id: newId("COF"),
        name,
        email,
        phone,
        title,
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: TODAY,
        ...profileFields,
      };
      set("coFounders", (current) => [...current, newCoFounder]);
      log(`Added ${newCoFounder.name} as a co-founder with Organization Admin access`, "purple");
      notify(`${newCoFounder.name} added as a co-founder.`);
    }
    onClose();
  };

  return (
    <Modal
      title={coFounder ? "Edit Co-Founder" : "Add Co-Founder"}
      icon={UserRoundPlus}
      onClose={onClose}
      large
      footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel={coFounder ? "Save Changes" : "Add Co-Founder"} />}
    >
      <div className="space-y-4">
        <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">01 · Account</p>
              <h3 className="mt-0.5 text-sm font-bold text-slate-900">Identity and sign-in</h3>
            </div>
            <LockKeyhole size={17} className="text-[#A7B8DA]" />
          </div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
            <CoFounderInput label="Full name" value={form.name} onChange={(name) => setForm((current) => ({ ...current, name }))} error={errors.name} icon={UserRound} placeholder="Enter full name" required />
            <CoFounderInput label="Sign-in email" type="email" value={form.email} onChange={(email) => setForm((current) => ({ ...current, email }))} error={errors.email} icon={Mail} placeholder="name@company.com" required />
          </div>
        </section>

        <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">02 · Personal</p>
              <h3 className="mt-0.5 text-sm font-bold text-slate-900">Contact and role</h3>
            </div>
            <UserRound size={17} className="text-[#A7B8DA]" />
          </div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
            <CoFounderInput label="Personal phone" value={form.phone} onChange={(phone) => setForm((current) => ({ ...current, phone }))} error={errors.phone} icon={Phone} placeholder="+91 98450 12345" required />
            <CoFounderInput label="Personal email" type="email" value={form.personalEmail} onChange={(personalEmail) => setForm((current) => ({ ...current, personalEmail }))} error={errors.personalEmail} icon={Mail} placeholder="name@example.com" />
            <div className="flex items-center gap-3 rounded-xl border border-[#C9D8F7] bg-[#F7F9FE] px-3 py-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#1D4ED8] shadow-sm"><Crown size={16} /></span>
              <div><p className="text-[11px] font-semibold text-slate-500">Organization role</p><p className="text-sm font-bold text-[#14226B]">Co-Founder</p></div>
            </div>
          </div>
        </section>

        {coFounder && (
          <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">03 · Organization</p>
                <h3 className="mt-0.5 text-sm font-bold text-slate-900">Organization contact details</h3>
              </div>
              <Building2 size={17} className="text-[#A7B8DA]" />
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
              <CoFounderInput label="Office phone" value={form.officePhone} onChange={(officePhone) => setForm((current) => ({ ...current, officePhone }))} error={errors.officePhone} icon={Phone} placeholder="+91 80 4567 1200" required />
              <CoFounderInput label="Organization name" value={form.companyName} onChange={(companyName) => setForm((current) => ({ ...current, companyName }))} error={errors.companyName} icon={Building2} placeholder="Organization name" required />
              <CoFounderInput label="Organization email" type="email" value={form.companyEmail} onChange={(companyEmail) => setForm((current) => ({ ...current, companyEmail }))} error={errors.companyEmail} icon={Mail} placeholder="hello@company.com" />
              <CoFounderInput label="Website" value={form.website} onChange={(website) => setForm((current) => ({ ...current, website }))} icon={Globe} placeholder="www.company.com" />
              <CoFounderInput label="Title (optional)" value={form.title} onChange={(title) => setForm((current) => ({ ...current, title }))} icon={UserRound} placeholder="e.g. Co-Founder & CTO" />
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}

function CoFounderProfile({ coFounder, onClose }: { coFounder: CoFounder; onClose: () => void }) {
  const { data } = useOrg();
  return (
    <Modal
      title="Co-Founder Profile"
      icon={Crown}
      onClose={onClose}
      large
    >
      <div className="grid gap-4 md:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#14226B] to-[#1D5BFF] p-5 text-center text-white shadow-sm">
          <div className="grid h-[88px] w-[88px] place-items-center rounded-full border-4 border-white/90 bg-white shadow-md">
            <Avatar name={coFounder.name} size={80} />
          </div>
          <h3 className="mt-3 break-words text-lg font-bold">{coFounder.name}</h3>
          <p className="mt-1 text-sm font-medium text-blue-100">{coFounder.title || "Co-Founder"}</p>
          <RoleBadge label="Co-founder" icon={Crown} variant="coFounder" />

          <div className="mt-5 w-full space-y-2 border-t border-white/20 pt-4 text-left">
            <ContactChip icon={Mail} label="Personal email" value={coFounder.personalEmail || "Not provided"} />
            <ContactChip icon={Phone} label="Personal phone" value={coFounder.phone || "Not provided"} />
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <ProfileStat label="Organization role" value="Co-Founder" />
            <ProfileStat label="Access" value={coFounder.access} />
            <ProfileStat label="Added on" value={fmtDate(coFounder.addedAt)} />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h4 className="mb-3 text-sm font-bold text-[#14226B]">Profile details</h4>
            <dl className="grid gap-2 sm:grid-cols-2">
              <ProfileDetail label="Full name" value={coFounder.name} />
              <ProfileDetail label="Title" value={coFounder.title || "Co-Founder"} />
              <ProfileDetail label="Organization role" value={coFounder.role} />
              <ProfileDetail label="Office phone" value={coFounder.officePhone || data.company.phone || "Not provided"} />
              <ProfileDetail label="Organization name" value={coFounder.companyName || data.company.name || "Not provided"} />
              <ProfileDetail label="Organization email" value={coFounder.companyEmail || data.company.email || "Not provided"} />
              <ProfileDetail label="Website" value={coFounder.website || data.company.website || "Not provided"} />
            </dl>
          </section>
        </div>
      </div>
    </Modal>
  );
}

function CoFounderInput({
  label,
  value,
  onChange,
  icon: Icon,
  error,
  type = "text",
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ElementType;
  error?: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className={`relative rounded-xl border bg-[#F7F9FE] transition focus-within:border-[#1D5BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 ${error ? "border-rose-400" : "border-[#C9D8F7] hover:border-[#8EAAE2]"}`}>
        <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1D4ED8]" />
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-sm text-[#14226B] outline-none placeholder:text-slate-400"
        />
      </div>
      {error && <p role="alert" className="mt-1 text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

function ContactChip({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2.5 text-left shadow-sm">
      <Icon size={14} className="shrink-0 text-blue-100" />
      <div className="min-w-0">
        <p className="text-[10px] font-medium text-blue-100">{label}</p>
        <p className="break-all text-xs font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-[88px] min-w-0 flex-col justify-between rounded-xl border border-blue-100 border-t-[3px] border-t-blue-500 bg-blue-50/60 p-3">
      <span aria-hidden="true" className="h-1 w-8 rounded-full bg-blue-500" />
      <div className="min-w-0">
        <p className="break-words text-sm font-bold leading-tight text-slate-900">{value}</p>
        <p className="break-words text-xs font-medium leading-tight text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function ProfileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-blue-200 bg-white px-3 py-2.5 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50/40">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

export default CoFounders;
