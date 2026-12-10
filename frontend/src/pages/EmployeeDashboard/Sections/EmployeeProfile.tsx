import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  Camera,
  Hash,
  Info,
  Loader2,
  Lock,
  Mail,
  Pencil,
  Phone,
  Trash2,
  User,
  UserRound,
  UsersRound,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer2 from "../../../components/Footer2";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import employeeApi from "../../../lib/employeeApi";
import { getInitials } from "../../../utils/getInitials";
import { getProfileImageUrl } from "../../../utils/getImageUrl";
import type { EmployeeUser } from "../../../types/Employee";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const MAX_SIZE_MB = 2;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PROFILE_CACHE_KEY = "hrms_employee_profile_v1";
type EmployeeFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  employeeCode: string;
  reportingManager: string;
  role: string;
  joinDate: string;
  status: string;
  bio: string;
  imageUrl: string;
};

type ProfileEditableField = keyof EmployeeFormData | "fullName";

const EMPTY: EmployeeFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  employeeCode: "",
  reportingManager: "",
  role: "",
  joinDate: "",
  status: "",
  bio: "",
  imageUrl: "",
};

const dateLabel = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const toFormData = (employee: EmployeeUser | null): EmployeeFormData => {
  if (!employee) return EMPTY;
  const managerName =
    employee.manager && typeof employee.manager === "object"
      ? `${employee.manager.firstName ?? ""} ${employee.manager.lastName ?? ""}`.trim()
      : "";

  return {
    firstName: employee.firstName ?? "",
    lastName: employee.lastName ?? "",
    email: employee.email ?? "",
    phone: employee.phone ?? "",
    department: employee.department ?? "",
    designation: employee.designation ?? "",
    employeeCode: employee.employeeCode ?? "",
    reportingManager: managerName,
    role: employee.role ?? "",
    joinDate: dateLabel(employee.job?.joinDate),
    status: employee.job?.status ?? "",
    bio: employee.profile?.bio ?? "",
    imageUrl: employee.profile?.imageUrl ?? "",
  };
};

function getSessionProfileFallback(employee: EmployeeUser | null): EmployeeFormData {
  const fallback = toFormData(employee);
  try {
    const rawUser = sessionStorage.getItem("hrms.demo.user");
    if (!rawUser) return fallback;

    const user: unknown = JSON.parse(rawUser);
    if (typeof user !== "object" || user === null || Array.isArray(user)) return fallback;
    const sessionUser = user as Record<string, unknown>;
    const identifier = typeof sessionUser.id === "string" ? sessionUser.id : "";
    const sessionName =
      (typeof sessionUser.name === "string" && sessionUser.name) ||
      (typeof sessionUser.fullName === "string" && sessionUser.fullName) ||
      "";
    const explicitFirstName =
      typeof sessionUser.firstName === "string" ? sessionUser.firstName : "";
    const explicitLastName =
      typeof sessionUser.lastName === "string" ? sessionUser.lastName : "";
    const nameParts = (sessionName || identifier.split("@")[0])
      .split(/[.\s_-]+/)
      .filter(Boolean);
    const titleCase = (part: string) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    const role = typeof sessionUser.role === "string" ? sessionUser.role : "";
    const firstName = explicitFirstName || (nameParts.length > 1 ? titleCase(nameParts[0]) : "");
    const lastName =
      explicitLastName ||
      (sessionName && nameParts.length > 1
        ? nameParts.slice(1).map(titleCase).join(" ")
        : nameParts.length > 1
          ? nameParts.slice(1).map(titleCase).join(" ")
          : "");

    return {
      ...fallback,
      firstName: fallback.firstName || firstName,
      lastName: fallback.lastName || lastName,
      email: fallback.email || (identifier.includes("@") ? identifier : ""),
      employeeCode:
        fallback.employeeCode ||
        (typeof sessionUser.employeeCode === "string" ? sessionUser.employeeCode : "") ||
        (/^ADM-/i.test(identifier) ? identifier : ""),
      role: fallback.role || role,
    };
  } catch (error) {
    console.error("Could not read the signed-in employee identity.", error);
    return fallback;
  }
}

function isEmployeeFormData(value: unknown): value is EmployeeFormData {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.firstName === "string" &&
    typeof record.lastName === "string" &&
    typeof record.email === "string" &&
    typeof record.phone === "string" &&
    typeof record.department === "string" &&
    typeof record.designation === "string" &&
    typeof record.employeeCode === "string" &&
    typeof record.reportingManager === "string" &&
    typeof record.role === "string" &&
    typeof record.joinDate === "string" &&
    typeof record.status === "string" &&
    typeof record.bio === "string" &&
    typeof record.imageUrl === "string"
  );
}

function storedProfileOr(
  employee: EmployeeUser | null,
  cacheKey = PROFILE_CACHE_KEY,
): EmployeeFormData {
  const fallback = getSessionProfileFallback(employee);
  const cached = localStorage.getItem(cacheKey);
  if (!cached) return fallback;

  try {
    const parsed: unknown = JSON.parse(cached);
    if (isEmployeeFormData(parsed)) return parsed;
  } catch (error) {
    console.error("Could not read the cached employee profile.", error);
  }
  return fallback;
}

const CARD =
  "rounded-2xl border border-white/80 bg-white/85 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";

const ROW_BOX =
  "flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-blue-100 bg-[#F1F5FD] px-4 py-3";

// Square action button next to a field: pencil when editable, lock when it is not.
const FieldAction: React.FC<{ editable?: boolean; active?: boolean; onClick?: () => void; label: string }> = ({
  editable,
  active,
  onClick,
  label,
}) =>
  editable ? (
    <button
      type="button"
      aria-label={`Edit ${label}`}
      onClick={onClick}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
        active
          ? "employee-primary-action"
          : "bg-[#E1EAFF] text-[#1D4ED8] hover:bg-[#D3E0FF]"
      }`}
    >
      <Pencil size={17} />
    </button>
  ) : (
    <span
      title={`${label} is maintained by HR`}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF1F7] text-gray-400"
    >
      <Lock size={15} />
    </span>
  );

const FieldLabel: React.FC<{ children: React.ReactNode; note?: string }> = ({ children, note }) => (
  <label className="flex items-center gap-2 text-[14px] font-bold text-[#14226B]">
    {children}
    {note && (
      <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
        <Lock size={9} /> {note}
      </span>
    )}
  </label>
);

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
  <div className="flex items-center gap-3 border-b border-blue-100 pb-3">
    <span className="text-[#1D4ED8]">{icon}</span>
    <h3 className="text-[20px] font-extrabold text-[#14226B]">{title}</h3>
  </div>
);

const EmployeeProfile: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { employee: authenticatedEmployee, refreshEmployee } = useEmployeeAuth();
  const profileCacheKey = (() => {
    if (!embedded) return PROFILE_CACHE_KEY;
    const storedEmployee = authenticatedEmployee?._id || authenticatedEmployee?.email;
    if (storedEmployee) {
      return `hrms_hr_admin_profile_v1:${encodeURIComponent(storedEmployee.toLowerCase())}`;
    }
    try {
      const rawUser = sessionStorage.getItem("hrms.demo.user");
      if (rawUser) {
        const user = JSON.parse(rawUser) as Record<string, unknown>;
        const identity =
          (typeof user.email === "string" && user.email) ||
          (typeof user.id === "string" && user.id) ||
          "current";
        return `hrms_hr_admin_profile_v1:${encodeURIComponent(identity.toLowerCase())}`;
      }
    } catch (error) {
      console.error("Could not identify the signed-in HR Admin profile.", error);
    }
    return "hrms_hr_admin_profile_v1:current";
  })();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState<EmployeeFormData>(EMPTY);
  const [initialFormData, setInitialFormData] = useState<EmployeeFormData>(EMPTY);
  const [previewLink, setPreviewLink] = useState("");
  const [localPreview, setLocalPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [imageLoading, setImageLoading] = useState<"upload" | "remove" | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [editingFields, setEditingFields] = useState<Partial<Record<ProfileEditableField, boolean>>>({});
  // Employee accounts edit these one at a time; the embedded HR Admin profile is editable inline.
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const bioRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    let active = true;
    employeeApi
      .get<{ employee: EmployeeUser }>("/me")
      .then(async (res) => {
        const cachedProfile = storedProfileOr(authenticatedEmployee, profileCacheKey);
        const hasCachedProfile = Boolean(localStorage.getItem(profileCacheKey));
        const serverProfile = res.data?.employee ? toFormData(res.data.employee) : null;
        const next = serverProfile
          ? embedded && hasCachedProfile
            ? { ...serverProfile, ...cachedProfile }
            : serverProfile
          : cachedProfile;
        if (!active) return;
        setError("");
        setFormData(next);
        setInitialFormData(next);
        localStorage.setItem(profileCacheKey, JSON.stringify(next));
        setLocalPreview("");
        const image = next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "";
        if (active) setPreviewLink(image);
      })
      .catch(async (loadError) => {
        console.error("Could not load the employee profile from the server.", loadError);
        const next = storedProfileOr(authenticatedEmployee, profileCacheKey);
        if (!active) return;
        setFormData(next);
        setInitialFormData(next);
        const image = next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "";
        if (active) setPreviewLink(image);
      })
      .catch((fallbackError) => {
        console.error("Could not initialize the employee profile fallback.", fallbackError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authenticatedEmployee, profileCacheKey]);

  useEffect(() => {
    if (editingPhone) phoneRef.current?.focus();
  }, [editingPhone]);

  useEffect(() => {
    if (editingBio) bioRef.current?.focus();
  }, [editingBio]);

  const isFormChanged = JSON.stringify(formData) !== JSON.stringify(initialFormData);
  const avatar = localPreview || previewLink;

  const handleChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleFieldEdit = (field: ProfileEditableField) => {
    setEditingFields((current) => ({ ...current, [field]: !current[field] }));
    setError("");
    setSuccess("");
  };

  const uploadImage = async (file: File) => {
    const { data } = await axios.post(`${API_BASE_URL}/api/upload/get-upload-url`, {
      fileName: file.name,
      fileType: file.type,
      folderMain: "employees",
    });

    const response = await fetch(data.uploadUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });

    if (!response.ok) throw new Error("Image upload failed");

    return data.key as string;
  };

  // The picture is persisted on its own rather than waiting for Save Changes, so
  // picking an image immediately updates the backend and the header. The previous
  // object is deleted from R2 too, otherwise every replacement leaks a file.
  const persistPicture = async (nextKey: string) => {
    const previousKey = formData.imageUrl;
    const res = await employeeApi.put<{ employee: EmployeeUser }>("/me", { imageUrl: nextKey });

    const next = toFormData(res.data?.employee ?? null);
    setFormData(next);
    setInitialFormData(next);
    setLocalPreview("");
    setPreviewLink(next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "");

    await refreshEmployee().catch(() => null);

    if (previousKey && previousKey !== nextKey) {
      axios
        .delete(`${API_BASE_URL}/api/upload/delete-file`, { data: { fileKey: previousKey } })
        .catch(() => null);
    }
  };

  const handlePictureSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG or WebP files are allowed.");
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Max file size is ${MAX_SIZE_MB}MB.`);
      return;
    }

    try {
      setError("");
      setSuccess("");
      setImageLoading("upload");

      const preview = URL.createObjectURL(file);
      setLocalPreview(preview);

      const finalKey = await uploadImage(file);

      try {
        await persistPicture(finalKey);
        setSuccess("Profile picture updated successfully!");
      } catch (err) {
        // The object reached R2 but the profile write failed, so roll the local
        // state back rather than showing a picture the backend does not have.
        URL.revokeObjectURL(preview);
        setLocalPreview("");
        setError(err instanceof Error ? err.message : "Could not save your profile picture.");
      }
    } catch (err) {
      console.error("Upload failed", err);
      setError("Failed to upload image.");
    } finally {
      setImageLoading(null);
    }
  };

  const handleRemovePicture = async () => {
    const previousKey = formData.imageUrl;
    if (!previousKey) return;

    try {
      setError("");
      setSuccess("");
      setImageLoading("remove");
      await persistPicture("");
      setSuccess("Profile picture removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove your profile picture.");
    } finally {
      setImageLoading(null);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setLocalPreview("");
    setPreviewLink(initialFormData.imageUrl ? previewLink : "");
    setError("");
    setSuccess("");
    setEditingFields({});
    setEditingPhone(false);
    setEditingBio(false);
  };

  const handleSave = async () => {
    const saveLocally = () => {
      localStorage.setItem(profileCacheKey, JSON.stringify(formData));
      setInitialFormData(formData);
      setEditingPhone(false);
      setEditingBio(false);
      setSuccess("Profile saved on this device.");
    };

    if (embedded) {
      try {
        setSaving(true);
        setError("");
        setSuccess("");

        await employeeApi.put<{ employee: EmployeeUser }>("/me", {
          phone: formData.phone.trim(),
          bio: formData.bio.trim(),
          imageUrl: formData.imageUrl,
        });
        localStorage.setItem(profileCacheKey, JSON.stringify(formData));
        setInitialFormData(formData);
        setSuccess("Admin profile saved on this device.");
        await refreshEmployee().catch((refreshError) => {
          console.error("Could not refresh the signed-in admin profile.", refreshError);
        });
      } catch (saveError) {
        console.error("Could not update the server profile fields; saving the editable admin profile locally.", saveError);
        try {
          saveLocally();
          setSuccess("Admin profile saved on this device. Some server-managed fields could not be updated.");
        } catch (storageError) {
          setError(storageError instanceof Error ? storageError.message : "Could not save your admin profile.");
        }
      } finally {
        setSaving(false);
      }
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Only the fields PUT /me accepts; name, email and employee code are
      // server-managed, and department/designation are admin-only.
      const res = await employeeApi.put<{ employee: EmployeeUser }>("/me", {
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
        imageUrl: formData.imageUrl,
      });

      const next = res.data?.employee ? toFormData(res.data.employee) : formData;
      localStorage.setItem(profileCacheKey, JSON.stringify(next));
      setFormData(next);
      setInitialFormData(next);
      setLocalPreview("");
      setPreviewLink(next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "");

      // Keep the header in sync without a full reload.
      await refreshEmployee().catch(() => null);

      setEditingPhone(false);
      setEditingBio(false);
      setSuccess("Profile updated successfully!");
    } catch {
      try {
        saveLocally();
      } catch (storageError) {
        setError(storageError instanceof Error ? storageError.message : "Could not save your profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    `${formData.firstName} ${formData.lastName}`.trim() ||
    `${authenticatedEmployee?.firstName ?? ""} ${authenticatedEmployee?.lastName ?? ""}`.trim() ||
    authenticatedEmployee?.email?.split("@")[0] ||
    (embedded ? "Administrator" : "My Profile");
  const roleLabel = embedded
    ? formData.role.toLowerCase() === "admin"
      ? "HR Admin"
      : formData.role
        ? formData.role.charAt(0).toUpperCase() + formData.role.slice(1)
        : "HR Admin"
    : formData.role
    ? formData.role.charAt(0).toUpperCase() + formData.role.slice(1)
    : "Employee";
  const statusLabel = formData.status ? formData.status.charAt(0).toUpperCase() + formData.status.slice(1) : "";

  const readField = (
    label: string,
    value: string,
    icon: React.ReactNode,
    placeholder = "-",
    note?: string,
    onEdit?: (nextValue: string) => void,
    editableField?: ProfileEditableField,
  ) => (
    <div>
      {embedded ? (
        <label className="text-[14px] font-bold text-[#14226B]">{label}</label>
      ) : (
        <FieldLabel note={note}>{label}</FieldLabel>
      )}
      <div className="mt-1.5 flex items-center gap-3">
        <div className={`${ROW_BOX} ${embedded && editableField && editingFields[editableField] ? "!border-[#1D5BFF] !bg-white ring-2 ring-blue-100" : ""}`}>
          <span className="shrink-0 text-[#14226B]">{icon}</span>
          {embedded && editableField && editingFields[editableField] ? (
            <input
              aria-label={label}
              value={value}
              onChange={(event) => onEdit?.(event.target.value)}
              placeholder={placeholder}
              className="w-full min-w-0 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
            />
          ) : (
            <span className={`min-w-0 truncate text-sm font-medium ${value ? "text-[#14226B]" : "text-gray-400"}`}>
              {value || placeholder}
            </span>
          )}
        </div>
        {embedded && editableField ? (
          <FieldAction
            editable
            active={Boolean(editingFields[editableField])}
            onClick={() => toggleFieldEdit(editableField)}
            label={label}
          />
        ) : !embedded ? (
          <FieldAction label={label} />
        ) : null}
      </div>
    </div>
  );

  const updateFullName = (value: string) => {
    const [firstName = "", ...lastName] = value.trimStart().split(/\s+/);
    setFormData((previous) => ({
      ...previous,
      firstName,
      lastName: lastName.join(" "),
    }));
  };

  const PageMain = embedded ? "div" : "main";

  return (
    <div className={embedded ? "space-y-6" : "flex min-h-screen flex-col bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800"}>
      {!embedded && <Sidebar active="profile" />}

      <PageMain className={embedded ? "min-w-0" : "ml-60 flex flex-1 flex-col"}>
        {!embedded && <Header hideBanner />}

        <div className={embedded ? "space-y-6" : "flex-1 space-y-6 p-6 pt-4"}>
          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className={`${CARD} flex items-center gap-2 px-5 py-6 text-sm text-gray-500`}>
              <Loader2 size={16} className="animate-spin" />
              Loading your profile...
            </div>
          ) : (
            <>
              {/* Profile banner */}
              <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B2A6B] via-[#10358A] to-[#1B3FAF] p-6 text-white shadow-[0_12px_36px_rgba(15,42,122,0.3)]">
                <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/5" />
                <div className="pointer-events-none absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-white/5" />

                <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className="flex h-[132px] w-[132px] items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-[#10284A] text-3xl font-bold text-white shadow-xl">
                      {avatar ? (
                        <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        getInitials(fullName)
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label="Change profile picture"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={imageLoading !== null}
                      className="employee-primary-action absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white transition disabled:opacity-50"
                    >
                      {imageLoading === "upload" ? <Loader2 size={17} className="animate-spin" /> : <Camera size={17} />}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={ACCEPTED_TYPES.join(",")}
                      onChange={handlePictureSelected}
                      className="hidden"
                    />
                  </div>

                  {/* Identity */}
                  <div className="min-w-0 flex-1 text-center sm:pr-36 sm:text-left">
                    <h3
                      className="flex flex-wrap items-center justify-center gap-2 text-[30px] font-extrabold leading-tight text-white sm:justify-start"
                      style={embedded ? { color: "#FFFFFF" } : undefined}
                    >
                      {fullName || (embedded ? "Administrator" : "Employee")}
                      <BadgeCheck size={24} className="shrink-0 fill-[#1D5BFF] text-white" />
                    </h3>

                    <p className="mt-1 text-[16px] text-blue-100">
                      {embedded
                        ? formData.designation || "HR Admin"
                        : formData.designation || <span className="capitalize">{formData.role}</span>}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                        {!embedded && <Briefcase size={14} className="text-blue-200" />}
                        {embedded ? "HR Admin" : roleLabel}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                        <Hash size={14} className="text-blue-200" />
                        {embedded ? "Admin ID" : "Emp ID"}: {formData.employeeCode || "—"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={handleRemovePicture}
                        disabled={imageLoading !== null || !formData.imageUrl}
                        className="flex items-center gap-2 rounded-lg border border-white/40 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10  disabled:opacity-40"
                      >
                        {imageLoading === "remove" ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Remove Picture
                      </button>
                      <span className="text-xs text-blue-200">JPG, PNG or WebP · Max {MAX_SIZE_MB}MB</span>
                    </div>
                  </div>

                </div>
              </section>

              {/* Personal Information */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<User size={24} />} title="Personal Information" />

                <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                  {readField("Full Name", fullName, <User size={18} />, "Enter your name", undefined, updateFullName, "fullName")}
                  {readField(embedded ? "Admin ID" : "Employee ID", formData.employeeCode, <Hash size={18} />, embedded ? "Enter admin ID" : "e.g. EMP001", undefined, (value) => handleChange("employeeCode", value), "employeeCode")}
                  {readField("Department", formData.department, <Briefcase size={18} />, "Enter department", "Admin only", (value) => handleChange("department", value), "department")}
                  {readField("Designation", formData.designation, <UserRound size={18} />, "Enter designation", "Admin only", (value) => handleChange("designation", value), "designation")}
                </div>

                {!embedded && (
                  <p className="mt-4 text-xs text-gray-400">
                    Name, email and employee ID are maintained by the HR admin and cannot be edited here.
                  </p>
                )}
              </section>

              {/* Contact Information */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Phone size={24} />} title="Contact Information" />

                <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                  {readField("Email Address", formData.email, <Mail size={18} />, "Enter email address", undefined, (value) => handleChange("email", value), "email")}

                  {embedded ? (
                    readField("Phone Number", formData.phone, <Phone size={18} />, "Enter phone number", undefined, (value) => handleChange("phone", value), "phone")
                  ) : <div>
                    <FieldLabel>Phone Number</FieldLabel>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className={`${ROW_BOX} ${editingPhone ? "border-[#1D5BFF] bg-white" : ""}`}>
                        <Phone size={18} className="shrink-0 text-[#14226B]" />
                        <input
                          ref={phoneRef}
                          type="tel"
                          value={formData.phone}
                          readOnly={!editingPhone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="Enter phone number"
                          className="w-full min-w-0 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
                        />
                      </div>
                      <FieldAction editable active={editingPhone} onClick={() => setEditingPhone((v) => !v)} label="Phone Number" />
                    </div>
                  </div>}
                </div>
              </section>

              {/* Employment Details */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Briefcase size={24} />} title={embedded ? "HR Admin Details" : "Employment Details"} />

                <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                  {readField("Reporting Manager", formData.reportingManager, <UserRound size={18} />, "Enter reporting manager", undefined, (value) => handleChange("reportingManager", value), "reportingManager")}
                  {readField("Role", roleLabel, <UsersRound size={18} />, "Enter role", undefined, (value) => handleChange("role", value), "role")}
                  {readField("Join Date", formData.joinDate, <CalendarDays size={18} />, "Enter join date", undefined, (value) => handleChange("joinDate", value), "joinDate")}
                  {readField("Status", statusLabel, <Building2 size={18} />, "Enter status", undefined, (value) => handleChange("status", value), "status")}
                </div>
              </section>

              {/* About Me (bio) */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Info size={24} />} title="About Me" />

                <div
                  className={`mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 ${
                    embedded && editingFields.bio
                      ? "border-[#1D5BFF] bg-white ring-2 ring-blue-100"
                      : editingBio
                        ? "border-[#1D5BFF] bg-white"
                        : "border-blue-100 bg-[#F1F5FD]"
                  }`}
                >
                  <textarea
                    ref={bioRef}
                    value={formData.bio}
                    readOnly={embedded ? !editingFields.bio : !editingBio}
                    onChange={(e) => handleChange("bio", e.target.value)}
                    placeholder="Write a short bio..."
                    rows={3}
                    className="w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#14226B] outline-none placeholder:text-gray-400"
                  />
                  {embedded ? (
                    <FieldAction
                      editable
                      active={Boolean(editingFields.bio)}
                      onClick={() => toggleFieldEdit("bio")}
                      label="Bio"
                    />
                  ) : (
                    <FieldAction editable active={editingBio} onClick={() => setEditingBio((v) => !v)} label="Bio" />
                  )}
                </div>
              </section>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !isFormChanged}
                  className={`employee-primary-action w-40 rounded-xl py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    embedded && !isFormChanged ? "!bg-gray-300 !text-gray-500" : ""
                  }`}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving || (!embedded && !isFormChanged)}
                  className="w-40 rounded-xl border border-[#1D5BFF] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-blue-50  disabled:opacity-50"
                >
                  {embedded ? "Cancel" : "Discard"}
                </button>
              </div>

            </>
          )}
        </div>

        {!embedded && <Footer2 />}
      </PageMain>
    </div>
  );
};

export default EmployeeProfile;