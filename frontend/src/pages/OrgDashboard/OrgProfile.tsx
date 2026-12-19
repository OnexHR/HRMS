import React from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Camera,
  Check,
  Crown,
  Globe,
  LockKeyhole,
  Mail,
  Palette,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { Card, CardTitle, PrimaryButton } from "../ManagerDashboard/ui";
import { RoleBadge, Switch, TextField } from "./Layout";
import { getOrgPreferenceUserId, getOrgTheme, type OrgTheme, setOrgTheme, useOrg } from "./store";
import { isOrganizationFounder } from "../../lib/sessionIdentity";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import {
  DesignationBadge,
  NoAdditionalDesignationBadge,
} from "./DesignationBadge";
import { ADMIN_DESIGNATIONS, getDesignationColorMap, getFounderDesignation } from "./designationUtils";

function secondaryDesignationFormValue(title: string | undefined) {
  if (!title) return { secondaryDesignation: "", customSecondaryDesignation: "" };
  if (ADMIN_DESIGNATIONS.includes(title)) {
    return { secondaryDesignation: title, customSecondaryDesignation: "" };
  }
  return { secondaryDesignation: "Other", customSecondaryDesignation: title };
}

function primaryDesignationFormValue(title: string) {
  const designations = ["Founder", ...ADMIN_DESIGNATIONS];
  if (designations.includes(title) && title !== "Other") {
    return { designation: title, customDesignation: "" };
  }
  return { designation: "Other", customDesignation: title };
}

const OrgProfile: React.FC = () => {
  const { data, set, log } = useOrg();
  const userId = getOrgPreferenceUserId(data);
  const [theme, setTheme] = React.useState<OrgTheme>(() => getOrgTheme(userId));
  const [editing, setEditing] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [pictureError, setPictureError] = React.useState("");
  const pictureInputRef = React.useRef<HTMLInputElement | null>(null);
  const [form, setForm] = React.useState(() => ({
    name: data.admin.name,
    personalEmail: data.admin.personalEmail,
    phone: data.admin.phone,
    companyName: data.company.name,
    officePhone: data.company.phone,
    email: data.company.email,
    website: data.company.website,
    supportPhone: data.company.supportPhone,
    ...primaryDesignationFormValue(getFounderDesignation(data.admin.title || data.admin.role, data.admin.role)),
    ...secondaryDesignationFormValue(data.admin.secondaryTitle),
  }));
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const isFounderProfile = data.admin.role === "Founder";
  const canEditDesignations = isFounderProfile && isOrganizationFounder(data.admin);
  const primaryDesignation = getFounderDesignation(data.admin.title || data.admin.role, data.admin.role);
  const designationColors = getDesignationColorMap([
    primaryDesignation,
    data.admin.secondaryTitle ?? "",
    ...data.coFounders.flatMap((coFounder) => [coFounder.title, coFounder.secondaryTitle ?? ""]),
  ]);

  const handlePictureSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPictureError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setPictureError("Profile pictures must be 1 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = reader.result;
      if (typeof image !== "string") {
        setPictureError("Could not read the selected image.");
        return;
      }
      set("admin", (admin) => ({ ...admin, image }));
      setPictureError("");
      log("Updated the organization admin profile picture");
    };
    reader.onerror = () => setPictureError("Could not read the selected image.");
    reader.readAsDataURL(file);
  };

  React.useEffect(() => setTheme(getOrgTheme(userId)), [userId]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setOrgTheme(userId, next);
  };

  const update = (key: keyof typeof form) => (value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const beginEditing = () => {
    setForm({
      name: data.admin.name,
      personalEmail: data.admin.personalEmail,
      phone: data.admin.phone,
      companyName: data.company.name,
      officePhone: data.company.phone,
      email: data.company.email,
      website: data.company.website,
      supportPhone: data.company.supportPhone,
      ...primaryDesignationFormValue(getFounderDesignation(data.admin.title || data.admin.role, data.admin.role)),
      ...secondaryDesignationFormValue(data.admin.secondaryTitle),
    });
    setErrors({});
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setErrors({});
  };

  const saveChanges = () => {
    const nextErrors: typeof errors = {};
    const requestedPrimaryTitle = form.designation === "Other"
      ? form.customDesignation.trim()
      : form.designation;
    const requestedSecondaryTitle = form.secondaryDesignation === "Other"
      ? form.customSecondaryDesignation.trim()
      : form.secondaryDesignation;
    const primaryTitle = canEditDesignations ? requestedPrimaryTitle : data.admin.title;
    const secondaryTitle = canEditDesignations ? requestedSecondaryTitle : data.admin.secondaryTitle ?? "";
    if (!form.name.trim()) nextErrors.name = "Enter your name.";
    if (!form.companyName.trim()) nextErrors.companyName = "Enter the organization name.";
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) {
      nextErrors.phone = "Use 10–15 digits, e.g. +91 98450 12345.";
    }
    if (form.personalEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.personalEmail.trim())) {
      nextErrors.personalEmail = "Enter a valid email address.";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (canEditDesignations && form.designation === "Other" && !form.customDesignation.trim()) {
      nextErrors.customDesignation = "Enter the designation.";
    }
    if (form.supportPhone.trim() && !/^\+?[\d\s-]{10,15}$/.test(form.supportPhone.trim())) {
      nextErrors.supportPhone = "Use 10–15 digits, e.g. +91 98450 12345.";
    }
    if (canEditDesignations && form.secondaryDesignation === "Other" && !form.customSecondaryDesignation.trim()) {
      nextErrors.customSecondaryDesignation = "Enter the additional designation.";
    }
    if (canEditDesignations && secondaryTitle && secondaryTitle.toLowerCase() === primaryTitle.toLowerCase()) {
      nextErrors.secondaryDesignation = "Choose a different additional designation.";
    }
    if (!/^\+?[\d\s-]{10,15}$/.test(form.officePhone.trim())) {
      nextErrors.officePhone = "Use 10–15 digits, e.g. +91 98450 12345.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    set("admin", (admin) => ({
      ...admin,
      name: form.name.trim(),
      personalEmail: form.personalEmail.trim(),
      phone: form.phone.trim(),
      title: canEditDesignations ? primaryTitle : admin.title,
      secondaryTitle: canEditDesignations ? secondaryTitle || undefined : admin.secondaryTitle,
    }));
    set("company", (company) => ({
      ...company,
      name: form.companyName.trim(),
      phone: form.officePhone.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      supportPhone: form.supportPhone.trim(),
    }));
    const designationChanged = canEditDesignations && (
      data.admin.title !== primaryTitle ||
      (data.admin.secondaryTitle ?? "") !== secondaryTitle
    );
    log(
      designationChanged
        ? `Updated the founder designation to ${primaryTitle} and additional designation to ${secondaryTitle || "none"}`
        : "Updated the organization admin profile and contact details",
    );
    setSaved(true);
    window.setTimeout(() => {
      setSaved(false);
      setEditing(false);
    }, 900);
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] p-6 text-white shadow-[0_14px_34px_rgba(18,58,133,0.22)] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute right-6 top-6 z-10 sm:right-7 sm:top-7">
          <RoleBadge
            label="Organization Admin"
            icon={Building2}
            variant="standard"
          />
        </div>
        <div className="relative flex items-center gap-4 sm:gap-6">
          <div className="relative h-[112px] w-[112px] shrink-0">
            <div className="hms-avatar-glow-profile grid h-full w-full place-items-center overflow-hidden rounded-full border-[5px] border-white/95 bg-[#10284A]">
              {data.admin.image ? (
                <img src={data.admin.image} alt={`${data.admin.name} profile`} className="h-full w-full object-cover" />
              ) : (
                <span className="text-[30px] font-extrabold text-white">
                  {data.admin.name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => pictureInputRef.current?.click()}
              aria-label="Change profile picture"
              className="absolute -bottom-1 -right-1 grid h-12 w-12 place-items-center rounded-full border-[3px] border-white bg-[#123A85] text-white shadow-lg transition hover:bg-[#1D5BFF]"
            >
              <Camera size={20} />
            </button>
            <input
              ref={pictureInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePictureSelected}
              className="hidden"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="break-words text-[22px] font-extrabold tracking-tight !text-white sm:text-[26px]" style={{ color: "#FFFFFF" }}>{data.admin.name}</h2>
              <BadgeCheck size={24} strokeWidth={2.8} className="shrink-0 fill-[#0EA5E9] text-white" aria-label="Verified organization founder" />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <RoleBadge
                label={primaryDesignation}
                icon={isFounderProfile ? Crown : UserRound}
                variant={isFounderProfile ? "founder" : "standard"}
              />
              {data.admin.secondaryTitle && (
                <DesignationBadge
                  designation={data.admin.secondaryTitle}
                  customColor={designationColors.get(data.admin.secondaryTitle)}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                set("admin", (admin) => ({ ...admin, image: "" }));
                setPictureError("");
                log("Removed the organization admin profile picture");
              }}
              disabled={!data.admin.image}
              className="mt-3 inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-white/30 bg-white/10 px-3.5 text-xs font-bold text-white shadow-sm backdrop-blur-sm transition hover:border-rose-200/70 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={14} />
              Remove Picture
            </button>
          </div>
        </div>
        {pictureError && <p role="alert" className="relative mt-3 text-xs font-semibold text-rose-100">{pictureError}</p>}
      </section>

      <Card>
        <CardTitle
          icon={UserRound}
          title="Personal & Contact Information"
          size="large"
          action={
            editing ? (
              <div className="flex items-center gap-2">
                <button type="button" onClick={cancelEditing} className="h-10 rounded-lg border border-[#D6DEEC] bg-white px-4 text-[13px] font-bold text-[#617492] hover:bg-[#F7F9FC]">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveChanges}
                  className={`flex h-10 min-w-[118px] items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-bold transition ${
                    saved
                      ? "border border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "bg-[#1F63E8] text-white shadow-[0_4px_12px_rgba(31,99,232,.3)] hover:bg-[#1850C0]"
                  }`}
                >
                  {saved ? <><Check size={15} strokeWidth={3} /> Saved</> : "Save Changes"}
                </button>
              </div>
            ) : (
              <PrimaryButton onClick={beginEditing} outline>
                <Pencil size={15} /> Edit Profile
              </PrimaryButton>
            )
          }
        />
        <p className="mt-1 text-[12px] text-[#617492]">Founder details and organization contact information.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="space-y-4">
            <ProfileField label="Full name" value={editing ? form.name : data.admin.name} icon={UserRound} editing={editing} onChange={update("name")} error={errors.name} />
            <ProfileField label="Personal phone" value={editing ? form.phone : data.admin.phone} icon={Phone} editing={editing} onChange={update("phone")} error={errors.phone} />
            <ProfileField label="Personal email" value={editing ? form.personalEmail : data.admin.personalEmail} icon={Mail} editing={editing} onChange={update("personalEmail")} error={errors.personalEmail} />
          </div>
          <div className="space-y-4">
            <ProfileField label="Organization role" value={data.admin.role} icon={Crown} />
            <ProfileField label="Office phone" value={editing ? form.officePhone : data.company.phone} icon={Phone} editing={editing} onChange={update("officePhone")} error={errors.officePhone} />
            <ProfileField label="Sign-in email" value={data.admin.email} icon={Mail} />
          </div>
          <div className="space-y-4">
            <ProfileField label="Organization name" value={editing ? form.companyName : data.company.name} icon={Building2} editing={editing} onChange={update("companyName")} error={errors.companyName} />
            <ProfileField label="Organization email" value={editing ? form.email : data.company.email} icon={Mail} editing={editing} onChange={update("email")} error={errors.email} />
            <ProfileField label="Website" value={editing ? form.website : data.company.website} icon={Globe} editing={editing} onChange={update("website")} />
          </div>
        </div>
        {editing && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Designation *</span>
              <StyledSelect
                value={form.designation}
                onChange={(value) => {
                  update("designation")(value);
                  if (value !== "Other") update("customDesignation")("");
                  setErrors((current) => ({ ...current, customDesignation: undefined }));
                }}
                options={["Founder", ...ADMIN_DESIGNATIONS].map((designation) => ({ value: designation, label: designation }))}
                ariaLabel="Founder designation"
                menuPlacement="bottom"
                disabled={!canEditDesignations}
                renderValue={(option) => option
                  ? <DesignationBadge designation={option.label} customColor={designationColors.get(option.label)} />
                  : "Choose designation"}
                renderOption={(option, selected) => (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <DesignationBadge designation={option.label} customColor={designationColors.get(option.label)} />
                    {selected && <Check size={15} className="shrink-0 text-blue-700" />}
                  </span>
                )}
              />
            </label>
            <TextField
              label={`Other designation title${form.designation === "Other" ? " *" : ""}`}
              value={form.customDesignation}
              onChange={(value) => {
                update("customDesignation")(value);
                setErrors((current) => ({ ...current, customDesignation: undefined }));
              }}
              placeholder={form.designation === "Other" ? "Enter designation title" : "Choose Other to enable"}
              error={form.designation === "Other" ? errors.customDesignation : undefined}
              inputClassName="!h-[54px]"
              disabled={!canEditDesignations || form.designation !== "Other"}
            />
          </div>
        )}
        {editing && canEditDesignations && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Additional designation (optional)</span>
              <StyledSelect
                value={form.secondaryDesignation}
                onChange={(value) => {
                  update("secondaryDesignation")(value);
                  if (value !== "Other") update("customSecondaryDesignation")("");
                  setErrors((current) => ({
                    ...current,
                    secondaryDesignation: undefined,
                    customSecondaryDesignation: undefined,
                  }));
                }}
                options={[
                  { value: "", label: "No designation" },
                  ...ADMIN_DESIGNATIONS.map((designation) => ({ value: designation, label: designation })),
                ]}
                ariaLabel="Founder additional designation"
                menuPlacement="bottom"
                renderValue={(option) => option?.value
                  ? <DesignationBadge designation={option.label} customColor={designationColors.get(option.label)} />
                  : <NoAdditionalDesignationBadge />}
                renderOption={(option, selected) => (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    {option.value
                      ? <DesignationBadge designation={option.label} customColor={designationColors.get(option.label)} />
                      : <NoAdditionalDesignationBadge />}
                    {selected && <Check size={15} className="shrink-0 text-blue-700" />}
                  </span>
                )}
              />
              {errors.secondaryDesignation && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.secondaryDesignation}</p>}
            </label>
            <TextField
              label={`Other additional designation title${form.secondaryDesignation === "Other" ? " *" : ""}`}
              value={form.customSecondaryDesignation}
              onChange={(value) => {
                update("customSecondaryDesignation")(value);
                setErrors((current) => ({ ...current, customSecondaryDesignation: undefined }));
              }}
              placeholder={form.secondaryDesignation === "Other" ? "Enter additional designation title" : "Choose Other to enable"}
              error={form.secondaryDesignation === "Other" ? errors.customSecondaryDesignation : undefined}
              inputClassName="!h-[54px]"
              disabled={form.secondaryDesignation !== "Other"}
            />
          </div>
        )}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[12px] leading-5 text-[#52688A]">
          <LockKeyhole size={15} className="mt-0.5 shrink-0 text-blue-700" />
          <p>Sign-in email changes are handled by OnexHR support.</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE6F7] bg-[#F8FAFD] p-3">
          <div className="flex items-center gap-2.5">
            <Palette size={17} className="shrink-0 text-[#1D5BFF]" />
            <div>
              <p className="text-[12px] font-bold text-[#14226B]">Personal appearance</p>
              <p className="text-[11px] text-[#617492]">Only changes the theme for your account.</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[12px] font-semibold text-[#40577A]">Dark mode</span>
            <Switch checked={theme === "dark"} label="Dark mode" gradient onChange={toggleTheme} />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardTitle icon={Building2} title="Organization Overview & Access" size="large" />
        <p className="mt-1 text-[12px] text-[#617492]">Organization details are managed in Organization Settings.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded-2xl border border-[#C8D8F5] bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-[#E2ECFF] p-5">
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#AFC8FF]/35" />
              <div className="relative flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white bg-white text-[#1D5BFF] shadow-[0_8px_20px_rgba(37,99,235,0.12)]">
                  <ShieldCheck size={22} strokeWidth={2.2} />
                </span>
                <div>
                  <p className="text-[14px] font-extrabold text-[#14226B]">Organization Admin</p>
                  <p className="mt-1 text-[11px] leading-4 text-[#52688A]">Full access to every organization module</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#E2E8F3] bg-[#F8FAFD] px-4 py-3.5">
              <span className="text-[12px] font-semibold text-[#14226B]">Two-factor sign-in</span>
              {data.security.twoFactor ? (
                <span className="rounded-full border border-blue-100 bg-white px-3 py-1 text-[11px] font-extrabold text-[#1D5BFF] shadow-sm">On</span>
              ) : (
                <Link
                  to="/org/settings?tab=security"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-[12px] font-bold text-white shadow-[0_4px_12px_rgba(31,99,232,0.24)] transition hover:brightness-110"
                >
                  Setup
                </Link>
              )}
            </div>
            <div className="rounded-2xl border border-[#D6E0EE] bg-[#FFFFFF] p-4">
              <p className="text-[12px] font-extrabold text-[#14226B]">Founders &amp; Co-founders</p>
              <div
                role="region"
                aria-label="Founders and co-founders"
                tabIndex={0}
                className="mt-2 max-h-[88px] divide-y divide-[#EDF1F7] overflow-y-auto pr-1 [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin]"
              >
                {[
                  {
                    name: data.admin.name,
                    primaryDesignation,
                    secondaryDesignation: data.admin.secondaryTitle,
                    isFounder: true,
                  },
                  ...data.coFounders.map((coFounder) => ({
                    name: coFounder.name,
                    primaryDesignation: coFounder.title || coFounder.role,
                    secondaryDesignation: coFounder.secondaryTitle,
                    isFounder: false,
                  })),
                ].map(({ name, primaryDesignation, secondaryDesignation, isFounder: founder }) => (
                  <div key={`${primaryDesignation}-${name}`} className="flex items-center justify-between gap-2.5 py-2">
                    <span className="min-w-0 truncate text-[12px] font-bold text-[#14226B]">{name}</span>
                    <span className="flex flex-wrap items-center justify-end gap-1">
                      {founder
                        ? <RoleBadge label={primaryDesignation} icon={Crown} variant="founder" />
                        : <DesignationBadge
                          designation={primaryDesignation}
                          customColor={designationColors.get(primaryDesignation)}
                        />}
                      {secondaryDesignation && (
                        <DesignationBadge
                          designation={secondaryDesignation}
                          customColor={designationColors.get(secondaryDesignation)}
                        />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <OverviewItem label="Company" value={data.company.name} />
            <OverviewItem label="Legal name" value={data.company.legalName} />
            <OverviewItem label="Industry" value={data.company.industry} />
            <OverviewItem label="Company size" value={data.company.size} />
            <OverviewItem label="Founded" value={data.company.founded} />
            <OverviewItem label="Office phone" value={data.company.phone} />
            <OverviewItem label="Registered address" value={data.company.address} wide />
          </div>
        </div>
      </Card>

    </div>
  );
};

function OverviewItem({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`min-w-0 rounded-2xl border border-[#DCE6F7] bg-[#F8FAFD] px-4 py-3.5 transition-colors hover:border-[#B8C9E8] ${wide ? "sm:col-span-2" : ""}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#14226B]">{label}</p>
      <p className="mt-1.5 break-words text-[13px] font-bold leading-5 text-[#14226B]">{value || "Not provided"}</p>
    </div>
  );
}

function ProfileField({
  label,
  value,
  icon: Icon,
  editing = false,
  onChange,
  error,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  editing?: boolean;
  onChange?: (value: string) => void;
  error?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 flex items-center gap-2 text-[12px] font-bold text-[#14226B]">{label}</p>
      <div className={`flex min-h-[50px] min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${error ? "border-red-400 bg-white" : editing ? "border-[#1D4ED8] bg-[#EDF3FF] shadow-sm focus-within:border-[#0F3EA8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/20" : "border-blue-100 bg-[#F1F5FD] hover:border-blue-200"}`}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#1D4ED8] shadow-sm">
          <Icon size={16} />
        </span>
        {editing && onChange ? (
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Not provided"
            className="profile-field-control min-w-0 flex-1 bg-transparent text-[13px] font-bold text-[#10284A] outline-none placeholder:text-[#9AA6BA]"
          />
        ) : (
          <span className={`min-w-0 flex-1 break-words text-[13px] font-semibold ${value ? "text-[#14226B]" : "text-gray-400"}`}>
            {value || "Not provided"}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-[11px] font-semibold text-red-600">{error}</p>}
    </div>
  );
}

export default OrgProfile;
