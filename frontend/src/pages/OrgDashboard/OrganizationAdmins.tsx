import React from "react";
import {
  Crown, Eye, Mail, Phone, ShieldCheck, Trash2,
  UserRoundPlus, Users2, Pencil, KeyRound, Building2, Check,
} from "lucide-react";
import { Avatar, Card, CardTitle, PrimaryButton } from "../ManagerDashboard/ui";
import StatCardPanel from "../../components/StatCardPanel";
import { DataTable, Modal, ModalButtons, PageShell, PersonCell, TextField } from "./Layout";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { fmtDate, newId, TODAY } from "./data";
import type { CoFounder } from "./data";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useOrg } from "./store";
import { isOrganizationFounder } from "../../lib/sessionIdentity";
import {
  DesignationBadge,
  NoAdditionalDesignationBadge,
} from "./DesignationBadge";
import { ADMIN_DESIGNATIONS, getDesignationColorMap, getFounderDesignation, type OtherDesignationColor } from "./designationUtils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*?]).{8,}$/;
const PASSWORD_HINT = "At least 8 characters with uppercase, lowercase, number and special character.";

const OrganizationAdmins: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [adding, setAdding] = React.useState(false);
  const [editing, setEditing] = React.useState<CoFounder | null>(null);
  const [viewing, setViewing] = React.useState<CoFounder | null>(null);
  const [removing, setRemoving] = React.useState<CoFounder | null>(null);
  const isFounder = isOrganizationFounder(data.admin);
  const customDesignationColors = getDesignationColorMap([
    getFounderDesignation(data.admin.title, data.admin.role),
    data.admin.secondaryTitle ?? "",
    ...data.coFounders.flatMap((admin) => [admin.title, admin.secondaryTitle ?? ""]),
  ]);

  const removeCoFounder = () => {
    if (!isFounder || !removing) return;
    set("coFounders", (coFounders) => coFounders.filter((coFounder) => coFounder.id !== removing.id));
    log(`Removed organization admin ${removing.name}`, "red");
    notify(`${removing.name}'s Organization Admin access was removed.`);
    setRemoving(null);
  };

  return (
    <PageShell
      crumb="Organization Administrators"
      title="Organization Administrators"
      subtitle="Add organization administrators with organization-wide access."
      icon={Users2}
      actions={isFounder ? (
        <PrimaryButton onClick={() => setAdding(true)}><UserRoundPlus size={16} />Add Organization Admin</PrimaryButton>
      ) : undefined}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <article className="relative min-h-[152px] overflow-hidden rounded-2xl border border-purple-200 bg-gradient-to-br from-[#F7F0FF] via-white to-[#EDE3FF] p-5 shadow-sm">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-purple-300/20" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-purple-700">Organization Administrators</p>
              <strong className="mt-3 block text-4xl font-black tracking-tight text-[#231552]">{data.coFounders.length}</strong>
              <p className="mt-2 text-[12px] font-medium text-[#6B5A89]">Profiles added to this organization</p>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-purple-200 bg-white/80 text-purple-600 shadow-sm"><Users2 size={21} /></span>
          </div>
        </article>

        <article className="relative min-h-[152px] overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-[#EDF5FF] via-white to-[#DDEAFF] p-5 shadow-sm">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-blue-300/20" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-700">Organization Admin Access</p>
              <strong className="mt-3 block text-4xl font-black tracking-tight text-[#102C69]">{data.coFounders.length}</strong>
              <p className="mt-2 text-[12px] font-medium text-[#5A7196]">Full access to every module</p>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-blue-200 bg-white/80 text-blue-600 shadow-sm"><ShieldCheck size={21} /></span>
          </div>
        </article>

        <article className="relative min-h-[152px] overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-[#FFF7DA] via-white to-[#F8E5A5] p-5 shadow-sm">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-amber-300/20" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-700">Founder</p>
              <strong className="mt-3 block truncate text-2xl font-black tracking-tight text-[#3D2A00]">{data.admin.name}</strong>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <DesignationBadge
                  designation={getFounderDesignation(data.admin.title, data.admin.role)}
                  customColor={customDesignationColors.get(getFounderDesignation(data.admin.title, data.admin.role))}
                />
                {data.admin.secondaryTitle && (
                  <DesignationBadge
                    designation={data.admin.secondaryTitle}
                    customColor={customDesignationColors.get(data.admin.secondaryTitle)}
                  />
                )}
              </div>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200 bg-white/80 text-amber-600 shadow-sm"><Crown size={21} /></span>
          </div>
        </article>
      </StatCardPanel>

      <Card>
        <CardTitle
          icon={Users2}
          title="Organization Administrators"
        />
        <p className="mt-2 text-[12px] text-[#617492]">
          Organization administrators receive Organization Admin access.
        </p>
        <DataTable<CoFounder>
          rows={data.coFounders}
          rowKey={(coFounder) => coFounder.id}
          empty="No organization administrators have been added yet."
          scrollAll
          pageSize={data.coFounders.length || 1}
          columns={[
            { label: "Organization Admin", render: (coFounder) => <PersonCell name={coFounder.name} sub={coFounder.email} align="left" wrapSub /> },
            { label: "Designation", render: (coFounder) => {
              const primaryDesignation = (coFounder.title || coFounder.role).trim();
              return (
                <span className="flex flex-wrap items-center justify-center gap-1.5">
                  <DesignationBadge designation={primaryDesignation} customColor={customDesignationColors.get(primaryDesignation)} />
                  {coFounder.secondaryTitle && (
                    <DesignationBadge
                      designation={coFounder.secondaryTitle}
                      customColor={customDesignationColors.get(coFounder.secondaryTitle)}
                    />
                  )}
                </span>
              );
            } },
            { label: "Phone", render: (coFounder) => coFounder.phone || "—" },
            { label: "Added On", render: (coFounder) => fmtDate(coFounder.addedAt) },
            {
              label: "Actions",
              render: (coFounder) => (
                <div className="flex items-center justify-center gap-1">
                  <button type="button" onClick={() => setViewing(coFounder)} title="View organization admin" aria-label={`View ${coFounder.name}`} className="org-admin-action-button org-admin-view-action"><Eye size={15} /></button>
                  {isFounder && (
                    <>
                      <button type="button" onClick={() => setEditing(coFounder)} title="Edit organization admin" aria-label={`Edit ${coFounder.name}`} className="org-admin-action-button org-admin-view-action"><Pencil size={15} /></button>
                      <button type="button" onClick={() => setRemoving(coFounder)} title="Remove organization admin" aria-label={`Remove ${coFounder.name}`} className="org-admin-action-button org-admin-remove-action"><Trash2 size={15} style={{ color: "#dc2626" }} /></button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      {adding && <OrganizationAdminForm key="new-admin" onClose={() => setAdding(false)} />}
      {editing && <OrganizationAdminForm key={editing.id} coFounder={editing} onClose={() => setEditing(null)} />}
      {viewing && (
        <CoFounderProfile
          coFounder={viewing}
          designationColor={customDesignationColors.get((viewing.title || viewing.role).trim())}
          secondaryDesignationColor={viewing.secondaryTitle ? customDesignationColors.get(viewing.secondaryTitle) : undefined}
          onClose={() => setViewing(null)}
          onEdit={isFounder ? () => { setViewing(null); setEditing(viewing); } : undefined}
        />
      )}
      {removing && (
        <ConfirmationModal
          eyebrow="Organization Admin access"
          subtitle={removing.name}
          title="Remove organization admin?"
          message={<>Remove {removing.name} from this organization? Their Organization Admin access will be removed.</>}
          confirmLabel="Remove organization admin"
          icon={Trash2}
          onCancel={() => setRemoving(null)}
          onConfirm={removeCoFounder}
        />
      )}
    </PageShell>
  );
};

type OrganizationAdminFormValues = {
  name: string;
  email: string;
  personalEmail: string;
  phone: string;
  officePhone: string;
  companyName: string;
  companyEmail: string;
  website: string;
  designation: string;
  customDesignation: string;
  secondaryDesignation: string;
  customSecondaryDesignation: string;
  password: string;
  confirmPassword: string;
};

type OrganizationAdminFormErrors = Partial<Record<keyof OrganizationAdminFormValues, string>>;

function makeAdminFormValues(coFounder: CoFounder | undefined, company: ReturnType<typeof useOrg>["data"]["company"]): OrganizationAdminFormValues {
  const designation = coFounder
    ? (ADMIN_DESIGNATIONS.includes(coFounder.title) ? coFounder.title : "Other")
    : "Co-Founder";
  const secondaryDesignation = coFounder?.secondaryTitle
    ? (ADMIN_DESIGNATIONS.includes(coFounder.secondaryTitle) ? coFounder.secondaryTitle : "Other")
    : "";
  return {
    name: coFounder?.name ?? "",
    email: coFounder?.email ?? "",
    personalEmail: coFounder?.personalEmail ?? "",
    phone: coFounder?.phone ?? "",
    officePhone: coFounder?.officePhone ?? company.phone,
    companyName: coFounder?.companyName ?? company.name,
    companyEmail: coFounder?.companyEmail ?? company.email,
    website: coFounder?.website ?? company.website,
    designation,
    customDesignation: coFounder && designation === "Other" ? coFounder.title : "",
    secondaryDesignation,
    customSecondaryDesignation: coFounder && secondaryDesignation === "Other" ? coFounder.secondaryTitle ?? "" : "",
    password: "",
    confirmPassword: "",
  };
}

function OrganizationAdminForm({ coFounder, onClose }: { coFounder?: CoFounder; onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const canManageProfiles = isOrganizationFounder(data.admin);
  const canEditDesignations = canManageProfiles;
  const isEditing = Boolean(coFounder);
  const modalBoundaryRef = React.useRef<HTMLElement>(null);
  const [form, setForm] = React.useState(() => makeAdminFormValues(coFounder, data.company));
  const [errors, setErrors] = React.useState<OrganizationAdminFormErrors>({});

  const setField = (field: keyof OrganizationAdminFormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = () => {
    if (!canManageProfiles) {
      notify("Only the Founder can add, edit, or remove Organization Admin profiles.", "danger");
      return;
    }
    const nextErrors: OrganizationAdminFormErrors = {};
    const requestedTitle = form.designation === "Other" ? form.customDesignation.trim() : form.designation;
    const requestedSecondaryTitle = form.secondaryDesignation === "Other"
      ? form.customSecondaryDesignation.trim()
      : form.secondaryDesignation;
    const title = canEditDesignations ? requestedTitle : coFounder?.title || coFounder?.role || form.designation;
    const secondaryTitle = canEditDesignations ? requestedSecondaryTitle : coFounder?.secondaryTitle ?? "";
    const email = form.email.trim().toLowerCase();
    const personalEmail = form.personalEmail.trim().toLowerCase();
    const companyEmail = form.companyEmail.trim().toLowerCase();
    const website = form.website.trim();

    if (!form.name.trim()) nextErrors.name = "Full name is required.";
    if (!EMAIL_RE.test(email)) nextErrors.email = "Enter a valid login email.";
    if (data.admin.email.toLowerCase() === email || data.coFounders.some((item) => item.email.toLowerCase() === email && item.id !== coFounder?.id)) {
      nextErrors.email = "This email is already used by the founder or another Organization Admin.";
    }
    if (personalEmail && !EMAIL_RE.test(personalEmail)) nextErrors.personalEmail = "Enter a valid personal email.";
    if (companyEmail && !EMAIL_RE.test(companyEmail)) nextErrors.companyEmail = "Enter a valid organization email.";
    if (website && !/^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i.test(website)) {
      nextErrors.website = "Enter a valid website address.";
    }
    if (canEditDesignations && form.designation === "Other" && !form.customDesignation.trim()) {
      nextErrors.customDesignation = "Enter the preferred designation.";
    }
    if (canEditDesignations && form.secondaryDesignation === "Other" && !form.customSecondaryDesignation.trim()) {
      nextErrors.customSecondaryDesignation = "Enter the preferred additional designation.";
    }
    if (canEditDesignations && secondaryTitle && secondaryTitle.toLowerCase() === title.toLowerCase()) {
      nextErrors.secondaryDesignation = "Choose a different additional designation.";
    }
    if (!isEditing && !PASSWORD_RE.test(form.password)) nextErrors.password = PASSWORD_HINT;
    if (!isEditing && !form.confirmPassword) nextErrors.confirmPassword = "Confirm the initial password.";
    else if (!isEditing && form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const savedAdmin: CoFounder = {
      id: coFounder?.id ?? newId("COF"),
      name: form.name.trim(),
      email,
      phone: form.phone.trim(),
      title,
      secondaryTitle: secondaryTitle || undefined,
      role: "Co-founder",
      access: "Organization Admin",
      addedAt: coFounder?.addedAt ?? TODAY,
      personalEmail: personalEmail || undefined,
      officePhone: form.officePhone.trim() || undefined,
      companyName: form.companyName.trim() || undefined,
      companyEmail: companyEmail || undefined,
      website: website || undefined,
    };
    set("coFounders", (current) => coFounder
      ? current.map((item) => item.id === coFounder.id ? savedAdmin : item)
      : [...current, savedAdmin]);
    const additionalDesignationActivity =
      secondaryTitle
        ? ` as ${title} and ${secondaryTitle}`
        : ` as ${title}${coFounder?.secondaryTitle ? " (removed additional designation)" : ""}`;
    log(`${isEditing ? "Updated" : "Added"} ${savedAdmin.name}${additionalDesignationActivity}`, "purple");
    notify("Profile saved locally. Login and email delivery are not connected yet.");
    onClose();
  };

  return (
    <Modal
      title={isEditing ? "Edit Organization Admin" : "Add Organization Admin"}
      icon={isEditing ? Pencil : UserRoundPlus}
      onClose={onClose}
      wide
      boundaryRef={modalBoundaryRef}
      footer={<OrganizationAdminFormButtons onCancel={onClose} onSubmit={submit} submitLabel={isEditing ? "Save changes" : "Create Admin"} />}
    >
      <div className="space-y-3.5">
        <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-700"><ShieldCheck size={16} /></span>
            <div>
              <h3 className="text-sm font-bold text-[#14226B]">Identity &amp; access</h3>
              <p className="text-[11px] text-slate-500">The admin will receive organization-wide access.</p>
            </div>
          </div>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <TextField label="Full name *" value={form.name} onChange={(value) => setField("name", value)} placeholder="Enter full name" error={errors.name} />
            <TextField label="Login email *" type="email" value={form.email} onChange={(value) => setField("email", value)} placeholder="name@organization.com" error={errors.email} />
            <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Designation *</span>
              <StyledSelect
                value={form.designation}
                onChange={(value) => { setField("designation", value); if (value !== "Other") setField("customDesignation", ""); }}
                disabled={!canEditDesignations}
                options={ADMIN_DESIGNATIONS.map((designation) => ({ value: designation, label: designation }))}
                ariaLabel="Organization Admin designation"
                triggerClassName="mt-1.5"
                menuPlacement="bottom"
                menuBoundaryRef={modalBoundaryRef}
                maxMenuHeight={380}
                renderValue={(option) => option ? <DesignationBadge designation={option.label} /> : "Choose designation"}
                renderOption={(option, selected) => (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <DesignationBadge designation={option.label} />
                    {selected && <Check size={15} className="shrink-0 text-blue-700" />}
                  </span>
                )}
              />
            </label>
            <TextField
              label={`Other designation title${form.designation === "Other" ? " *" : ""}`}
              value={form.customDesignation}
              onChange={(value) => setField("customDesignation", value)}
              placeholder={form.designation === "Other" ? "Enter designation title" : "Choose Other to enable"}
              error={form.designation === "Other" ? errors.customDesignation : undefined}
              inputClassName="!h-[54px]"
              disabled={!canEditDesignations || form.designation !== "Other"}
            />
            {canEditDesignations && <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Additional designation (optional)</span>
              <StyledSelect
                value={form.secondaryDesignation}
                onChange={(value) => {
                  setField("secondaryDesignation", value);
                  if (value !== "Other") setField("customSecondaryDesignation", "");
                }}
                options={[
                  { value: "", label: "No designation" },
                  ...ADMIN_DESIGNATIONS.map((designation) => ({ value: designation, label: designation })),
                ]}
                ariaLabel="Additional organization admin designation"
                triggerClassName="mt-1.5"
                menuPlacement="bottom"
                menuBoundaryRef={modalBoundaryRef}
                maxMenuHeight={380}
                renderValue={(option) => option?.value
                  ? <DesignationBadge designation={option.label} />
                  : <NoAdditionalDesignationBadge />}
                renderOption={(option, selected) => (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    {option.value
                      ? <DesignationBadge designation={option.label} />
                      : <NoAdditionalDesignationBadge />}
                    {selected && <Check size={15} className="shrink-0 text-blue-700" />}
                  </span>
                )}
              />
              {errors.secondaryDesignation && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.secondaryDesignation}</p>}
            </label>}
            {canEditDesignations && <TextField
              label={`Other additional designation title${form.secondaryDesignation === "Other" ? " *" : ""}`}
              value={form.customSecondaryDesignation}
              onChange={(value) => setField("customSecondaryDesignation", value)}
              placeholder={form.secondaryDesignation === "Other" ? "Enter additional designation title" : "Choose Other to enable"}
              error={form.secondaryDesignation === "Other" ? errors.customSecondaryDesignation : undefined}
              inputClassName="!h-[54px]"
              disabled={form.secondaryDesignation !== "Other"}
            />}
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5 sm:col-span-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-blue-700">Access role</p>
              <p className="mt-0.5 text-[13px] font-semibold text-[#14226B]">Organization Admin</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Phone size={16} /></span>
            <div>
              <h3 className="text-sm font-bold text-[#14226B]">Contact details</h3>
              <p className="text-[11px] text-slate-500">Add personal and organization contact information.</p>
            </div>
          </div>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <TextField label="Personal email" type="email" value={form.personalEmail} onChange={(value) => setField("personalEmail", value)} placeholder="Personal email address" error={errors.personalEmail} />
            <TextField label="Personal phone" type="tel" value={form.phone} onChange={(value) => setField("phone", value)} placeholder="Phone number" />
            <TextField label="Office phone" type="tel" value={form.officePhone} onChange={(value) => setField("officePhone", value)} placeholder="Organization contact number" />
          </div>
        </section>

        <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-700"><Building2 size={16} /></span>
            <div>
              <h3 className="text-sm font-bold text-[#14226B]">Organization details</h3>
              <p className="text-[11px] text-slate-500">These details appear on the Organization Admin profile.</p>
            </div>
          </div>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <TextField label="Organization name" value={form.companyName} onChange={(value) => setField("companyName", value)} placeholder="Organization name" />
            <TextField label="Organization email" type="email" value={form.companyEmail} onChange={(value) => setField("companyEmail", value)} placeholder="office@organization.com" error={errors.companyEmail} />
            <TextField label="Website" type="url" value={form.website} onChange={(value) => setField("website", value)} placeholder="https://organization.com" error={errors.website} />
          </div>
        </section>

        {!isEditing ? (
          <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-700"><KeyRound size={16} /></span>
              <div>
                <h3 className="text-sm font-bold text-[#14226B]">Initial login password</h3>
                <p className="text-[11px] text-slate-500">The admin can change this after login is connected.</p>
              </div>
            </div>
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <TextField label="Initial password *" type="password" value={form.password} onChange={(value) => setField("password", value)} placeholder="Create a strong password" error={errors.password} hint={PASSWORD_HINT} />
              <TextField label="Confirm password *" type="password" value={form.confirmPassword} onChange={(value) => setField("confirmPassword", value)} placeholder="Re-enter initial password" error={errors.confirmPassword} />
            </div>
          </section>
        ) : (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-900">
            Password changes, login account creation, and credential emails are not connected in this frontend-only flow.
          </p>
        )}

        {!isEditing && (
          <p className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 text-[11px] leading-5 text-blue-900">
            Frontend-only: the profile is saved locally. The initial password is not stored or emailed; backend login and email delivery need to be connected separately.
          </p>
        )}
      </div>
    </Modal>
  );
}

function OrganizationAdminFormButtons({ onCancel, onSubmit, submitLabel }: { onCancel: () => void; onSubmit: () => void; submitLabel: string }) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex h-10 w-32 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-extrabold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSubmit}
        className="inline-flex h-10 w-32 items-center justify-center rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-sm font-extrabold text-white shadow-md shadow-blue-200 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
      >
        {submitLabel}
      </button>
    </>
  );
}

function CoFounderProfile({
  coFounder,
  designationColor,
  secondaryDesignationColor,
  onClose,
  onEdit,
}: {
  coFounder: CoFounder;
  designationColor?: OtherDesignationColor;
  secondaryDesignationColor?: OtherDesignationColor;
  onClose: () => void;
  onEdit?: () => void;
}) {
  const { data } = useOrg();
  const primaryDesignation = coFounder.title || coFounder.role;
  return (
    <Modal title="Organization Admin Profile" icon={Crown} onClose={onClose} large footer={onEdit ? <ModalButtons onCancel={onClose} onSubmit={onEdit} submitLabel="Edit profile" /> : undefined}>
      <div className="grid gap-4 md:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#14226B] to-[#1D5BFF] p-5 text-center text-white shadow-sm">
          <div className="grid h-[88px] w-[88px] place-items-center rounded-full border-4 border-white/90 bg-white shadow-md">
            <Avatar name={coFounder.name} size={80} />
          </div>
          <h3 className="mt-3 break-words text-lg font-bold">{coFounder.name}</h3>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
            <DesignationBadge designation={primaryDesignation} customColor={designationColor} />
            {coFounder.secondaryTitle && (
              <DesignationBadge
                designation={coFounder.secondaryTitle}
                customColor={secondaryDesignationColor}
              />
            )}
          </div>
          <div className="mt-5 w-full space-y-2 border-t border-white/20 pt-4 text-left">
            <ContactChip icon={Mail} label="Login email" value={coFounder.email || "Not provided"} />
            <ContactChip icon={Mail} label="Personal email" value={coFounder.personalEmail || "Not provided"} />
            <ContactChip icon={Phone} label="Personal phone" value={coFounder.phone || "Not provided"} />
            <ContactChip icon={Phone} label="Office phone" value={coFounder.officePhone || "Not provided"} />
            <ContactChip icon={ShieldCheck} label="Access" value={coFounder.access} />
          </div>
        </aside>
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <ProfileStat label="Designation" value={primaryDesignation} />
            <ProfileStat label="Additional designation" value={coFounder.secondaryTitle || "—"} />
            <ProfileStat label="Access" value={coFounder.access} />
            <ProfileStat label="Added on" value={fmtDate(coFounder.addedAt)} />
          </div>
          <section className="min-h-[296px] rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h4 className="mb-3 text-sm font-bold text-[#14226B]">Profile details</h4>
            <dl className="grid gap-3 sm:grid-cols-2">
              <ProfileDetail label="Full name" value={coFounder.name} />
              <ProfileDetail label="Login email" value={coFounder.email || "Not provided"} />
              <ProfileDetail label="Designation" value={coFounder.title || "Co-Founder"} />
              <ProfileDetail label="Additional designation" value={coFounder.secondaryTitle || "Not provided"} />
              <ProfileDetail label="Organization role" value="Co-founder" />
              <ProfileDetail label="Organization access" value={coFounder.access} />
              <ProfileDetail label="Personal email" value={coFounder.personalEmail || "Not provided"} />
              <ProfileDetail label="Personal phone" value={coFounder.phone || "Not provided"} />
              <ProfileDetail label="Office phone" value={coFounder.officePhone || "Not provided"} />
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
    <div className="min-h-[76px] min-w-0 rounded-xl border border-blue-200 bg-white px-4 py-3.5 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

export default OrganizationAdmins;
