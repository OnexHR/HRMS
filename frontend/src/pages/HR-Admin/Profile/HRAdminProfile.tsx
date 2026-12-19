import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  Camera,
  Code2,
  Hash,
  Info,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
  UserRound,
  UsersRound,
  VenusAndMars,
} from "lucide-react";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import employeeApi from "../../../lib/employeeApi";
import type { EmployeeUser } from "../../../types/Employee";
import { getInitials } from "../../../utils/getInitials";
import { getProfileImageUrl } from "../../../utils/getImageUrl";
import { formatProfileId } from "../../../lib/sessionIdentity";
import { getHrAdminProfileCacheKey } from "./hrAdminProfileStorage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const MAX_SIZE_MB = 2;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EDITABLE_FIELDS = new Set<EditableField>([
  "fullName",
  "email",
  "dateOfBirth",
  "phone",
  "emergencyContact",
  "address",
  "skills",
  "bio",
]);

type AdminProfileData = {
  firstName: string;
  lastName: string;
  employeeCode: string;
  gender: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  emergencyContact: string;
  address: string;
  department: string;
  designation: string;
  reportingTo: string;
  role: string;
  joinDate: string;
  status: string;
  skills: string;
  bio: string;
  imageUrl: string;
};

type EditableField = keyof AdminProfileData | "fullName";

const EMPTY_PROFILE: AdminProfileData = {
  firstName: "",
  lastName: "",
  employeeCode: "",
  gender: "",
  dateOfBirth: "",
  email: "",
  phone: "",
  emergencyContact: "",
  address: "",
  department: "",
  designation: "",
  reportingTo: "",
  role: "",
  joinDate: "",
  status: "",
  skills: "",
  bio: "",
  imageUrl: "",
};

const PROFILE_CARD =
  "rounded-2xl border border-white/80 bg-white/85 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";
const PROFILE_ROW =
  "flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-blue-100 bg-[#F1F5FD] px-4 py-3";

const dateInputValue = (value?: string | null) => {
  if (!value) return "";
  const isoDate = /^(\d{4}-\d{2}-\d{2})/.exec(value)?.[1];
  if (isoDate) return isoDate;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const displayDate = (value?: string) => {
  const inputValue = dateInputValue(value);
  if (!inputValue) return "Not available";
  const [year, month, day] = inputValue.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const toAdminProfile = (employee: EmployeeUser | null): AdminProfileData => {
  if (!employee) return EMPTY_PROFILE;
  const manager =
    employee.manager && typeof employee.manager === "object"
      ? `${employee.manager.firstName ?? ""} ${employee.manager.lastName ?? ""}`.trim()
      : typeof employee.manager === "string"
        ? employee.manager
        : "";
  const skills = employee.skills ?? employee.profile?.skills;

  return {
    firstName: employee.firstName ?? "",
    lastName: employee.lastName ?? "",
    employeeCode: employee.employeeCode ?? "",
    gender: employee.gender ?? employee.personal?.gender ?? "",
    dateOfBirth: dateInputValue(
      employee.dateOfBirth ?? employee.personal?.dateOfBirth ?? employee.profile?.dateOfBirth,
    ),
    email: employee.email ?? "",
    phone: employee.phone ?? "",
    emergencyContact: employee.emergencyContact ?? employee.personal?.emergencyContact ?? "",
    address: employee.address ?? employee.personal?.address ?? employee.profile?.address ?? "",
    department: employee.department ?? "",
    designation: employee.designation ?? "",
    reportingTo: manager || (typeof employee.reportingTo === "string" ? employee.reportingTo : ""),
    role: employee.role ?? "",
    joinDate: displayDate(employee.job?.joinDate ?? employee.joinDate) === "Not available"
      ? ""
      : dateInputValue(employee.job?.joinDate ?? employee.joinDate),
    status: employee.job?.status ?? employee.status ?? (employee.job?.isActive ? "Active" : ""),
    skills: Array.isArray(skills) ? skills.join(", ") : typeof skills === "string" ? skills : "",
    bio: employee.profile?.bio ?? employee.bio ?? "",
    imageUrl: employee.profile?.imageUrl ?? "",
  };
};

const isAdminProfileData = (value: unknown): value is AdminProfileData => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return Object.keys(EMPTY_PROFILE).every((key) => typeof record[key] === "string");
};

function ProfileSectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-blue-100 pb-3">
      <span className="text-[#1D4ED8]">{icon}</span>
      <h3 className="text-[20px] font-extrabold text-[#14226B]">{title}</h3>
    </div>
  );
}

function ProfileFieldAction({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${active ? "Finish editing" : "Edit"} ${label}`}
      onClick={onClick}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
        active
          ? "employee-primary-action"
          : "bg-[#E1EAFF] text-[#1D4ED8] hover:bg-[#D3E0FF]"
      }`}
    >
      <Pencil size={17} />
    </button>
  );
}

const HRAdminProfile: React.FC = () => {
  const { employee: authenticatedEmployee, setEmployee } = useEmployeeAuth();
  const [profileCacheKey] = useState(
    () => getHrAdminProfileCacheKey(authenticatedEmployee),
  );
  const [formData, setFormData] = useState<AdminProfileData>(() => toAdminProfile(authenticatedEmployee));
  const [initialFormData, setInitialFormData] = useState<AdminProfileData>(() => toAdminProfile(authenticatedEmployee));
  const [editingFields, setEditingFields] = useState<Partial<Record<EditableField, boolean>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageLoading, setImageLoading] = useState<"upload" | "remove" | null>(null);
  const [previewLink, setPreviewLink] = useState("");
  const [localPreview, setLocalPreview] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    const cachedProfile = (() => {
      try {
        const cached = localStorage.getItem(profileCacheKey);
        const parsed: unknown = cached ? JSON.parse(cached) : null;
        return isAdminProfileData(parsed) ? parsed : null;
      } catch (cacheError) {
        console.error("Could not read the cached HR Admin profile.", cacheError);
        return null;
      }
    })();

    employeeApi
      .get<{ employee: EmployeeUser }>("/me")
      .then(async (response) => {
        const serverProfile = toAdminProfile(response.data?.employee ?? authenticatedEmployee);
        const next = cachedProfile ? { ...serverProfile, ...cachedProfile } : serverProfile;
        if (!active) return;
        setFormData(next);
        setInitialFormData(next);
        setError("");
        const image = next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "";
        if (active) setPreviewLink(image);
      })
      .catch(async (loadError) => {
        console.error("Could not load the HR Admin profile from the server.", loadError);
        const fallback = cachedProfile ?? toAdminProfile(authenticatedEmployee);
        if (!active) return;
        setFormData(fallback);
        setInitialFormData(fallback);
        setError("Could not refresh the server profile. Showing the saved profile on this device.");
        const image = fallback.imageUrl ? await getProfileImageUrl(fallback.imageUrl) : "";
        if (active) setPreviewLink(image);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authenticatedEmployee, profileCacheKey]);

  const fullName =
    `${formData.firstName} ${formData.lastName}`.trim() ||
    authenticatedEmployee?.email?.split("@")[0] ||
    "Administrator";
  const roleLabel = formData.role.toLowerCase() === "admin"
    ? "HR Admin"
    : formData.role
      ? formData.role.charAt(0).toUpperCase() + formData.role.slice(1)
      : "HR Admin";
  const statusLabel = formData.status
    ? formData.status.charAt(0).toUpperCase() + formData.status.slice(1)
    : "Not available";
  const avatar = localPreview || previewLink;
  const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormData);

  const handleChange = (field: keyof AdminProfileData, value: string) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const updateFullName = (value: string) => {
    const [firstName = "", ...lastName] = value.trimStart().split(/\s+/);
    setFormData((previous) => ({ ...previous, firstName, lastName: lastName.join(" ") }));
  };

  const toggleEdit = (field: EditableField) => {
    setEditingFields((previous) => ({ ...previous, [field]: !previous[field] }));
    setSuccess("");
    setError("");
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
    if (!response.ok) throw new Error("Image upload failed.");
    return data.key as string;
  };

  const persistPicture = async (imageUrl: string) => {
    const previousKey = formData.imageUrl;
    const response = await employeeApi.put<{ employee: EmployeeUser }>("/me", { imageUrl });
    const next = {
      ...formData,
      imageUrl: response.data?.employee?.profile?.imageUrl ?? imageUrl,
    };
    localStorage.setItem(profileCacheKey, JSON.stringify(next));
    setFormData(next);
    setInitialFormData(next);
    setPreviewLink(next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "");
    setLocalPreview("");
    if (previousKey && previousKey !== imageUrl) {
      await axios
        .delete(`${API_BASE_URL}/api/upload/delete-file`, {
          data: { fileKey: previousKey },
        })
        .catch((deleteError) => {
          console.error("Could not delete the previous HR Admin profile picture.", deleteError);
        });
    }
  };

  const handlePictureSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG or WebP files are allowed.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Max file size is ${MAX_SIZE_MB}MB.`);
      return;
    }

    const preview = URL.createObjectURL(file);
    try {
      setError("");
      setSuccess("");
      setImageLoading("upload");
      setLocalPreview(preview);
      const imageUrl = await uploadImage(file);
      await persistPicture(imageUrl);
      URL.revokeObjectURL(preview);
      setSuccess("Profile picture updated.");
    } catch (uploadError) {
      URL.revokeObjectURL(preview);
      setLocalPreview("");
      setError(uploadError instanceof Error ? uploadError.message : "Could not update the profile picture.");
    } finally {
      setImageLoading(null);
    }
  };

  const handleRemovePicture = async () => {
    if (!formData.imageUrl) return;
    try {
      setError("");
      setSuccess("");
      setImageLoading("remove");
      await persistPicture("");
      setSuccess("Profile picture removed.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove the profile picture.");
    } finally {
      setImageLoading(null);
    }
  };

  const handleSave = async () => {
    if (!`${formData.firstName} ${formData.lastName}`.trim()) {
      setError("Full name cannot be empty.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await employeeApi.put("/me", {
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
        imageUrl: formData.imageUrl,
      });
      localStorage.setItem(profileCacheKey, JSON.stringify(formData));
      setInitialFormData(formData);
      setEditingFields({});
      setEmployee(authenticatedEmployee ? { ...authenticatedEmployee } : null);
      setSuccess("Profile saved. Personal and HR-managed fields are stored on this device only.");
    } catch (saveError) {
      console.error("Could not save server-managed HR Admin profile fields.", saveError);
      try {
        localStorage.setItem(profileCacheKey, JSON.stringify(formData));
        setInitialFormData(formData);
        setEditingFields({});
        setEmployee(authenticatedEmployee ? { ...authenticatedEmployee } : null);
        setError("The server did not accept phone or bio changes. Other profile edits were saved on this device only.");
      } catch (storageError) {
        setError(storageError instanceof Error ? storageError.message : "Could not save your profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingFields({});
    setError("");
    setSuccess("");
    setLocalPreview("");
    setPreviewLink(initialFormData.imageUrl ? previewLink : "");
  };

  const readField = (
    label: string,
    field: EditableField,
    icon: React.ReactNode,
    placeholder = "Not available",
  ) => {
    const value = field === "fullName"
      ? fullName
      : field === "employeeCode"
        ? formatProfileId(formData.employeeCode, "admin")
        : formData[field];
    const editValue = field === "fullName" ? fullName : formData[field];
    const editable = EDITABLE_FIELDS.has(field);
    const editing = editable && Boolean(editingFields[field]);
    const onChange = (nextValue: string) => {
      if (field === "fullName") updateFullName(nextValue);
      else handleChange(field, nextValue);
    };

    return (
      <div className="min-w-0">
        <label className="text-[14px] font-bold text-[#14226B]">{label}</label>
        <div className="mt-1.5 flex min-w-0 items-center gap-3">
          <div className={`${PROFILE_ROW} focus-within:ring-2 focus-within:ring-blue-100 ${editing ? "!border-[#1D5BFF] !bg-white ring-2 ring-blue-100" : ""}`}>
              {field === "dateOfBirth" && editing ? (
                <LeaveDatePicker
                  value={editValue}
                  onChange={onChange}
                  label={label}
                  placeholder="dd-mm-yyyy"
                  triggerClassName="!border-0 !bg-transparent !px-0 !py-0 !shadow-none !ring-0"
                />
              ) : (
                <>
                  <span className="shrink-0 text-[#14226B]">{icon}</span>
                  {editing ? (
                    <input
                      aria-label={label}
                      type={field === "email" ? "email" : field === "phone" || field === "emergencyContact" ? "tel" : "text"}
                      value={editValue}
                      onChange={(event) => onChange(event.target.value)}
                      placeholder={placeholder}
                      className="profile-field-control w-full min-w-0 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
                    />
                  ) : (
                    <span className={`min-w-0 truncate text-sm font-medium ${value ? "text-[#14226B]" : "text-gray-400"}`}>
                      {field === "dateOfBirth" || field === "joinDate" ? displayDate(value) : value || placeholder}
                    </span>
                  )}
                </>
              )}
          </div>
          {editable ? (
            <ProfileFieldAction active={editing} label={label} onClick={() => toggleEdit(field)} />
          ) : (
            <span
              title={`${label} is maintained by HR`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF1F7] text-gray-400"
            >
              <LockKeyhole size={15} />
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {success && <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <div className={`${PROFILE_CARD} flex items-center gap-2 px-5 py-6 text-sm text-gray-500`}>
          <Loader2 size={16} className="animate-spin" />
          Loading your profile...
        </div>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B2A6B] via-[#10358A] to-[#1B3FAF] p-6 text-white shadow-[0_12px_36px_rgba(15,42,122,0.3)]">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-white/5" />
            <div className="relative flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative shrink-0">
                <div className="hms-avatar-glow-profile flex h-[132px] w-[132px] items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-[#10284A] text-3xl font-bold text-white">
                  {avatar ? <img src={avatar} alt={fullName} className="h-full w-full object-cover" /> : getInitials(fullName)}
                </div>
                <button
                  type="button"
                  aria-label="Change administrator profile picture"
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

              <div className="min-w-0 flex-1 text-center sm:pr-36 sm:text-left">
                <h2 className="flex flex-wrap items-center justify-center gap-2 text-[30px] font-extrabold leading-tight !text-white sm:justify-start">
                  {fullName}
                  <BadgeCheck size={24} className="shrink-0 fill-[#1D5BFF] text-white" />
                </h2>
                <p className="mt-1 text-[16px] text-blue-100">{formData.designation || "HR Admin"}</p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">{roleLabel}</span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                    <Hash size={14} className="text-blue-200" /> Admin ID: {formatProfileId(formData.employeeCode, "admin")}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <button
                    type="button"
                    onClick={handleRemovePicture}
                    disabled={imageLoading !== null || !formData.imageUrl}
                    className="flex items-center gap-2 rounded-lg border border-white/40 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-40"
                  >
                    {imageLoading === "remove" ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    Remove Picture
                  </button>
                  <span className="text-xs text-blue-200">JPG, PNG or WebP · Max {MAX_SIZE_MB}MB</span>
                </div>
              </div>
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ProfileSectionTitle icon={<User size={24} />} title="Personal Information" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              {readField("Full Name", "fullName", <User size={18} />, "Enter your name")}
              {readField("Admin ID", "employeeCode", <Hash size={18} />, "Enter admin ID")}
              {readField("Gender", "gender", <VenusAndMars size={18} />)}
              {readField("Date of Birth", "dateOfBirth", <CalendarDays size={18} />, "Not available")}
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ProfileSectionTitle icon={<Phone size={24} />} title="Contact Information" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              {readField("Email Address", "email", <Mail size={18} />, "Enter email address")}
              {readField("Phone Number", "phone", <Phone size={18} />, "Enter phone number")}
              {readField("Emergency Contact", "emergencyContact", <Phone size={18} />, "Not available")}
              {readField("Address", "address", <MapPin size={18} />, "Not available")}
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ProfileSectionTitle icon={<Briefcase size={24} />} title="HR Admin Details" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              {readField("Department", "department", <Briefcase size={18} />, "Not available")}
              {readField("Designation", "designation", <UserRound size={18} />, "Not available")}
              {readField("Reporting To", "reportingTo", <UserRound size={18} />, "Not available")}
              {readField("Role", "role", <UsersRound size={18} />, "Not available")}
              {readField("Join Date", "joinDate", <CalendarDays size={18} />, "Not available")}
              {readField("Status", "status", <Building2 size={18} />, statusLabel)}
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ProfileSectionTitle icon={<Info size={24} />} title="About Me" />
            <div className="mt-4">
              {readField("Skills", "skills", <Code2 size={18} />, "Not available")}
            </div>
            <div className={`mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 focus-within:ring-2 focus-within:ring-blue-100 ${editingFields.bio ? "border-[#1D5BFF] bg-white ring-2 ring-blue-100" : "border-blue-100 bg-[#F1F5FD]"}`}>
              <textarea
                aria-label="Bio"
                value={formData.bio}
                readOnly={!editingFields.bio}
                onChange={(event) => handleChange("bio", event.target.value)}
                placeholder="Write a short bio..."
                rows={3}
                className="profile-field-control w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#14226B] outline-none placeholder:text-gray-400"
              />
              <ProfileFieldAction active={Boolean(editingFields.bio)} label="Bio" onClick={() => toggleEdit("bio")} />
            </div>
          </section>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className="employee-primary-action w-40 rounded-xl py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving || !hasChanges}
              className="w-40 rounded-xl border border-[#1D5BFF] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-blue-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default HRAdminProfile;
