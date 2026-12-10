import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  UserPlus,
  X,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  BriefcaseBusiness,
  Award,
  VenusAndMars,
  MapPin,
  Code2,
  FileText,
  Save,
  Loader2,
  Users,
} from "lucide-react";
import { employeeAdminApi } from "../../../lib/employeeApi";
import type { ManagerOption } from "../../../types/Employee";
import StyledSelect, {
  type SelectOption,
} from "../../EmployeeDashboard/components/StyledSelect";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";

interface AddEmployeeModalProps {
  onClose: () => void;
  onCreated?: () => void;
  role?: "employee" | "manager";
  mode?: "create" | "edit";
  profileLabel?: string;
  availableDepartments?: string[];
  hideReportingField?: boolean;
  hidePasswordField?: boolean;
  recordId?: string;
  initialValues?: Partial<EmployeeFormValues>;
  initialReportingOption?: SelectOption;
  onSave?: (
    values: EmployeeFormValues,
    reportingLabel?: string,
  ) => void | Promise<void>;
}

export type EmployeeFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  department: string;
  gender: string;
  designation: string;
  joinDate: string;
  endDate: string;
  manager: string;
  phone: string;
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  skills: string;
  bio: string;
};

type EmployeeForm = EmployeeFormValues;

const INITIAL_FORM: EmployeeForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  department: "",
  gender: "",
  designation: "",
  joinDate: "",
  endDate: "",
  manager: "",
  phone: "",
  dateOfBirth: "",
  emergencyContact: "",
  address: "",
  skills: "",
  bio: "",
};

const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*?]).{8,}$/;
const PASSWORD_HINT =
  "Use at least 8 characters, including uppercase, lowercase, a number and a symbol.";

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  onClose,
  onCreated,
  role = "employee",
  mode = "create",
  profileLabel,
  availableDepartments,
  hideReportingField = false,
  hidePasswordField = false,
  recordId,
  initialValues,
  initialReportingOption,
  onSave,
}) => {
  const [form, setForm] = useState<EmployeeForm>(() => ({
    ...INITIAL_FORM,
    ...initialValues,
    password: "",
  }));
  const [managers, setManagers] = useState<ManagerOption[]>([]);
  const [administrators, setAdministrators] = useState<ManagerOption[]>([]);
  const [reportingLoadError, setReportingLoadError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const personLabel = profileLabel ?? (role === "manager" ? "manager" : "employee");

  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    const scrollContainers = Array.from(
      document.querySelectorAll<HTMLElement>("[data-route-scroll-container]"),
    ).map((element) => ({ element, overflow: element.style.overflow }));
    let active = true;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    scrollContainers.forEach(({ element }) => {
      element.style.overflow = "hidden";
    });

    const loadReportingOptions = async () => {
      try {
        if (role === "manager") {
          const { data } = await employeeAdminApi.get<{
            employees: Array<ManagerOption & { role?: string }>;
          }>("/admin/employees", { params: { role: "admin", page: 1, limit: 100 } });
          if (!Array.isArray(data?.employees)) {
            throw new Error("The HR/admin list response was invalid.");
          }
          if (active) {
            setAdministrators(
              data.employees.filter((user) => user.role === "admin"),
            );
          }
          return;
        }

        const { data } = await employeeAdminApi.get<{ managers: ManagerOption[] }>(
          "/admin/managers",
        );
        if (!Array.isArray(data?.managers)) {
          throw new Error("The manager list response was invalid.");
        }
        if (active) setManagers(data.managers);
      } catch (loadError: unknown) {
        console.error("Could not load reporting options.", loadError);
        if (active && !initialReportingOption) {
          setReportingLoadError(
            role === "manager"
              ? mode === "edit"
                ? "HR/Admin list could not be loaded; the current reporting choice is kept."
                : "HR/Admin options could not be loaded. Try again before creating the manager."
              : "Reporting managers could not be loaded. You can still create the employee without one.",
          );
        }
      }
    };
    if (!hideReportingField) void loadReportingOptions();

    return () => {
      active = false;
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
      scrollContainers.forEach(({ element, overflow }) => {
        element.style.overflow = overflow;
      });
    };
  }, [hideReportingField, initialReportingOption, mode, role]);

  const setField = <K extends keyof EmployeeForm,>(field: K, value: EmployeeForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const inputClass =
    "w-full rounded-xl border border-[#C9D8F7] bg-[#F7F9FE] py-3 pl-10 pr-3 text-sm text-[#14226B] outline-none transition placeholder:text-slate-400 hover:border-[#8EAAE2] focus:border-[#1D5BFF] focus:bg-white focus:ring-4 focus:ring-blue-100";
  const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-700";
  const iconClass = "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1D4ED8]";

  const renderInput = (
    field: keyof EmployeeForm,
    label: string,
    placeholder: string,
    Icon: React.ElementType,
    type = "text",
    required = false,
    extraProps: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label className={labelClass} htmlFor={`employee-${field}`}>
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative">
        <Icon size={16} className={iconClass} />
        <input
          id={`employee-${field}`}
          type={type}
          value={form[field] as string}
          onChange={(event) => setField(field, event.target.value)}
          placeholder={placeholder}
          required={required}
          className={inputClass}
          {...extraProps}
        />
      </div>
    </div>
  );

  const renderDatePicker = (
    field: "joinDate" | "endDate" | "dateOfBirth",
    label: string,
    required = false,
    min?: string,
  ) => (
    <div>
      <label className={labelClass} htmlFor={`employee-${field}`}>
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <LeaveDatePicker
        id={`employee-${field}`}
        value={form[field]}
        onChange={(value) => setField(field, value)}
        label={label}
        min={min}
        placeholder="dd-mm-yyyy"
      />
    </div>
  );

  const departmentOptions: SelectOption[] = [
    ...new Set(availableDepartments ?? [
      "Engineering",
      "Human Resources",
      "Sales",
      "Marketing",
      "Finance",
      "Design",
      "Product",
      "Operations",
    ]),
  ].map((department) => ({ value: department, label: department }));
  const genderOptions: SelectOption[] = [
    "Male",
    "Female",
    "Others",
    "Prefer not to say",
  ].map((gender) => ({ value: gender, label: gender }));
  const managerOptions: SelectOption[] = [
    { value: "", label: "No manager" },
    ...(role === "employee" &&
    initialReportingOption &&
    !managers.some((manager) => manager._id === initialReportingOption.value)
      ? [initialReportingOption]
      : []),
    ...managers.map((manager) => ({
      value: manager._id,
      label:
        `${manager.firstName ?? ""} ${manager.lastName ?? ""}`.trim() ||
        "Manager",
    })),
  ];
  const administratorOptions: SelectOption[] = [
    ...(initialReportingOption &&
    !administrators.some((admin) => admin._id === initialReportingOption.value)
      ? [initialReportingOption]
      : []),
    ...administrators.map((admin) => {
      const name = `${admin.firstName ?? ""} ${admin.lastName ?? ""}`.trim();
      const email = typeof admin.email === "string" ? admin.email : "";
      return {
        value: admin._id,
        label: name ? (email ? `${name} · ${email}` : name) : email || "Admin",
      };
    }),
  ];
  const reportingOptions =
    role === "manager" ? administratorOptions : managerOptions;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.department || !form.gender) {
      setError("Please select a department and gender.");
      return;
    }

    if (!form.joinDate || !form.endDate) {
      setError("Join date and end date are required.");
      return;
    }

    if (role === "manager" && !form.manager) {
      setError("Please select a reporting HR/Admin.");
      return;
    }

    if (!hidePasswordField && (mode === "create" || form.password) && !PASSWORD_RE.test(form.password)) {
      setError(PASSWORD_HINT);
      return;
    }

    if (form.endDate < form.joinDate) {
      setError("End date must be on or after the join date.");
      return;
    }

    setSaving(true);
    try {
      const endpoint = role === "manager" ? "/admin/managers" : "/admin/employees";
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password || undefined,
        role,
        department: form.department,
        gender: form.gender,
        designation: form.designation.trim(),
        joinDate: form.joinDate,
        endDate: form.endDate,
        managerId: form.manager || null,
        phone: form.phone.trim(),
        status: "active",
        dateOfBirth: form.dateOfBirth || undefined,
        emergencyContact: form.emergencyContact.trim(),
        address: form.address.trim(),
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        bio: form.bio.trim(),
      };

      if (onSave) {
        const reportingLabel = reportingOptions.find(
          (option) => option.value === form.manager,
        )?.label;
        await onSave(form, reportingLabel);
      } else if (mode === "edit" && recordId) {
        await employeeAdminApi.put(`${endpoint}/${recordId}`, payload);
      } else if (mode === "edit") {
        throw new Error("Cannot update a profile without its record ID.");
      } else {
        await employeeAdminApi.post(endpoint, payload);
      }

      onCreated?.();
      onClose();
    } catch (submitError) {
      const response = (
        submitError as { response?: { data?: { message?: string } } } | null
      )?.response;
      setError(
        (submitError instanceof Error ? submitError.message : undefined) ??
          response?.data?.message ??
          `Could not ${mode === "edit" ? "update" : "create"} the ${role}. Please try again.`,
      );
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-[#0B1F4D]/55 p-3 backdrop-blur-md sm:p-5"
      onClick={() => !saving && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-person-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-4 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
              <UserPlus size={20} />
            </span>
            <div className="min-w-0">
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                People · New profile
              </p>
              <h2 id="add-person-title" className="text-lg font-extrabold tracking-tight text-white">
                {mode === "edit"
                  ? `Edit ${personLabel}`
                  : `Add ${personLabel}`}
              </h2>
              <p className="mt-0.5 text-[11px] text-blue-100">
                {mode === "edit"
                  ? "Update the profile details below."
                  : `Complete the details below to set up a ${personLabel} profile.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-gradient-to-br from-[#F5F7FF] to-[#EFF3FF] px-4 py-4 sm:px-7 sm:py-5">
            <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">01 · Account</p>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900">Identity and sign-in</h3>
                </div>
                <LockKeyhole size={17} className="text-[#A7B8DA]" />
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
                {renderInput("firstName", "First name", "Enter first name", UserRound, "text", true)}
                {renderInput("lastName", "Last name", "Enter last name", UserRound, "text", true)}
                {renderInput("email", "Email address", "name@company.com", Mail, "email", true)}
                {!hidePasswordField && <div>
                  <label className={labelClass} htmlFor="employee-password">
                    Password {mode === "create" && <span className="text-rose-500">*</span>}
                  </label>
                  <div className="relative">
                    <LockKeyhole size={16} className={iconClass} />
                    <input
                      id="employee-password"
                      type="password"
                      value={form.password}
                      onChange={(event) => setField("password", event.target.value)}
                      placeholder="Create a secure password"
                      autoComplete="new-password"
                      required={mode === "create"}
                      className={inputClass}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-4 text-slate-500">
                    {mode === "edit"
                      ? "Leave blank to keep the current password."
                      : PASSWORD_HINT}
                  </p>
                  </div>}
              </div>
            </section>

            <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                {!hideReportingField && <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">02 · Employment</p>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900">Role and dates</h3>
                </div>}
                <BriefcaseBusiness size={17} className="text-[#A7B8DA]" />
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <StyledSelect
                    value={form.department}
                    options={departmentOptions}
                    onChange={(value) => setField("department", value)}
                    placeholder="Choose a department"
                    menuBoundaryRef={dialogRef}
                    leadingIcon={<BriefcaseBusiness size={17} />}
                    ariaLabel="Department"
                  />
                </div>
                {renderInput("designation", "Designation", "Enter designation", Award, "text", true)}
                <div>
                  <label className={labelClass}>
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <StyledSelect
                    value={form.gender}
                    options={genderOptions}
                    onChange={(value) => setField("gender", value)}
                    placeholder="Choose gender"
                    disableMenuScroll
                    menuBoundaryRef={dialogRef}
                    leadingIcon={<VenusAndMars size={17} />}
                    ariaLabel="Gender"
                  />
                </div>
                {renderDatePicker("joinDate", "Join date", true)}
                {renderDatePicker("endDate", "End date", true, form.joinDate)}
                <div>
                  <label className={labelClass}>
                    {role === "manager" ? "Reporting HR/Admin" : "Reporting manager"}
                    {role === "manager" && (
                      <span className="text-rose-500"> *</span>
                    )}
                  </label>
                  <StyledSelect
                    value={form.manager}
                    options={reportingOptions}
                    onChange={(value) => setField("manager", value)}
                    placeholder={
                      role === "manager" ? "Choose HR/Admin" : "No manager"
                    }
                    menuBoundaryRef={dialogRef}
                    leadingIcon={<Users size={17} />}
                    ariaLabel={
                      role === "manager" ? "Reporting HR/Admin" : "Reporting manager"
                    }
                  />
                  {reportingLoadError && (
                    <p className="mt-1 text-[10px] leading-4 text-amber-700">
                      {reportingLoadError}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#DCE6F6] bg-white/95 p-4 shadow-sm shadow-blue-950/5 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">03 · Personal</p>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900">Contact and profile</h3>
                </div>
                <UserRound size={17} className="text-[#A7B8DA]" />
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
                {renderInput("phone", "Phone", "Enter phone number", Phone, "tel")}
                {renderDatePicker("dateOfBirth", "Date of birth")}
                {renderInput("emergencyContact", "Emergency contact", "Phone number", Phone)}
                {renderInput("skills", "Skills", "Separate skills with commas", Code2)}
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="employee-address">Address</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3.5 top-3.5 text-blue-500" />
                    <input
                      id="employee-address"
                      value={form.address}
                      onChange={(event) => setField("address", event.target.value)}
                      placeholder="Enter full address"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="employee-bio">About the {personLabel}</label>
                  <div className="relative">
                    <FileText size={16} className="absolute left-3.5 top-3.5 text-blue-500" />
                    <textarea
                      id="employee-bio"
                      rows={2}
                      value={form.bio}
                      onChange={(event) => setField("bio", event.target.value)}
                      placeholder="A short introduction (optional)"
                      className={`${inputClass} resize-none py-3`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
          </div>

          <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#DCE6F6] bg-white/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="text-[11px] text-slate-400"><span className="text-rose-500">*</span> Required fields</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#1D5BFF] px-4 py-2.5 text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#EAF1FF] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving
                ? mode === "edit"
                  ? "Saving..."
                  : `Creating ${personLabel}...`
                : mode === "edit"
                  ? "Save Changes"
                  : `Create ${personLabel.charAt(0).toUpperCase()}${personLabel.slice(1)}`}
            </button>
            </div>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default AddEmployeeModal;
