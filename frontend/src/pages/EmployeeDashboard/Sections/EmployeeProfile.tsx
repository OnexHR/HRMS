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
  Lock,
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
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import LeaveDatePicker from "../components/LeaveDatePicker";
import Footer2 from "../../../components/Footer2";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import employeeApi from "../../../lib/employeeApi";
import { getInitials } from "../../../utils/getInitials";
import { getProfileImageUrl } from "../../../utils/getImageUrl";
import { formatProfileId } from "../../../lib/sessionIdentity";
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
  gender: string;
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  skills: string;
  bio: string;
  imageUrl: string;
};

type EmployeeLocalEdits = Partial<
  Pick<EmployeeFormData, "firstName" | "lastName" | "email" | "dateOfBirth" | "emergencyContact" | "address" | "skills">
>;
type EditableField = "fullName" | "email" | "dateOfBirth" | "emergencyContact" | "address" | "skills";

const EDITABLE_FIELDS = new Set<EditableField>([
  "fullName",
  "email",
  "dateOfBirth",
  "emergencyContact",
  "address",
  "skills",
]);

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
  gender: "",
  dateOfBirth: "",
  emergencyContact: "",
  address: "",
  skills: "",
  bio: "",
  imageUrl: "",
};

const readLocalEdits = (key: string): EmployeeLocalEdits => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const record = parsed as Record<string, unknown>;
    return {
      ...(typeof record.firstName === "string" ? { firstName: record.firstName } : {}),
      ...(typeof record.lastName === "string" ? { lastName: record.lastName } : {}),
      ...(typeof record.email === "string" ? { email: record.email } : {}),
      ...(typeof record.dateOfBirth === "string" ? { dateOfBirth: record.dateOfBirth } : {}),
      ...(typeof record.emergencyContact === "string" ? { emergencyContact: record.emergencyContact } : {}),
      ...(typeof record.address === "string" ? { address: record.address } : {}),
      ...(typeof record.skills === "string" ? { skills: record.skills } : {}),
    };
  } catch (error) {
    console.error("Could not read the employee's saved personal profile edits.", error);
    return {};
  }
};

const dateLabel = (value?: string | null) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const dateInputValue = (value?: string | null) => {
  if (!value) return "";
  const isoDate = /^(\d{4}-\d{2}-\d{2})/.exec(value)?.[1];
  if (isoDate) return isoDate;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const toFormData = (employee: EmployeeUser | null): EmployeeFormData => {
  if (!employee) return EMPTY;
  const managerName =
    employee.manager && typeof employee.manager === "object"
      ? `${employee.manager.firstName ?? ""} ${employee.manager.lastName ?? ""}`.trim()
      : "";
  const reportingManager =
    managerName ||
    (typeof employee.reportingTo === "string" ? employee.reportingTo : "");

  return {
    firstName: employee.firstName ?? "",
    lastName: employee.lastName ?? "",
    email: employee.email ?? "",
    phone: employee.phone ?? "",
    department: employee.department ?? "",
    designation: employee.designation ?? "",
    employeeCode: employee.employeeCode ?? "",
    reportingManager,
    role: employee.role ?? "",
    joinDate: dateLabel(employee.job?.joinDate ?? employee.joinDate),
    status: employee.job?.status ?? employee.status ?? "",
    gender: employee.gender ?? employee.personal?.gender ?? "",
    dateOfBirth: dateInputValue(employee.dateOfBirth ?? employee.personal?.dateOfBirth ?? employee.profile?.dateOfBirth),
    emergencyContact: employee.emergencyContact ?? employee.personal?.emergencyContact ?? "",
    address: employee.address ?? employee.personal?.address ?? employee.profile?.address ?? "",
    skills: Array.isArray(employee.skills)
      ? employee.skills.join(", ")
      : Array.isArray(employee.profile?.skills) ? employee.profile.skills.join(", ") : "",
    bio: employee.profile?.bio ?? employee.bio ?? "",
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
    typeof record.gender === "string" &&
    typeof record.dateOfBirth === "string" &&
    typeof record.emergencyContact === "string" &&
    typeof record.address === "string" &&
    typeof record.skills === "string" &&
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

const EmployeeProfile: React.FC = () => {
  const { employee: authenticatedEmployee, refreshEmployee, setEmployee } = useEmployeeAuth();
  const profileIdentity =
    authenticatedEmployee?._id ?? authenticatedEmployee?.email ?? authenticatedEmployee?.employeeCode ?? "current";
  const [profileCacheKey] = useState(
    () => `${PROFILE_CACHE_KEY}:${encodeURIComponent(profileIdentity.toLowerCase())}`,
  );
  const localEditsKey = `${profileCacheKey}:personal`;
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
  const [editingFields, setEditingFields] = useState<Partial<Record<EditableField, boolean>>>({});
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
        const serverProfile = res.data?.employee ? toFormData(res.data.employee) : null;
        const next = {
          ...(serverProfile ?? cachedProfile),
          ...readLocalEdits(localEditsKey),
        };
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
  }, [authenticatedEmployee, localEditsKey, profileCacheKey]);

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

  const toggleFieldEdit = (field: EditableField) => {
    setEditingFields((previous) => ({ ...previous, [field]: !previous[field] }));
    setError("");
    setSuccess("");
  };

  const updateFullName = (value: string) => {
    const [firstName = "", ...lastName] = value.trimStart().split(/\s+/);
    setFormData((previous) => ({ ...previous, firstName, lastName: lastName.join(" ") }));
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

    const next = {
      ...toFormData(res.data?.employee ?? null),
      ...readLocalEdits(localEditsKey),
      imageUrl: res.data?.employee?.profile?.imageUrl ?? nextKey,
    };
    localStorage.setItem(profileCacheKey, JSON.stringify(next));
    setFormData(next);
    setInitialFormData(next);
    setLocalPreview("");
    setPreviewLink(next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "");
    syncEmployeeContext(next, res.data?.employee ?? authenticatedEmployee);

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

  const syncEmployeeContext = (profile: EmployeeFormData, base = authenticatedEmployee) => {
    setEmployee({
      ...(base ?? {}),
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone,
      dateOfBirth: profile.dateOfBirth,
      emergencyContact: profile.emergencyContact,
      address: profile.address,
      skills: profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      profile: {
        ...(base?.profile ?? {}),
        bio: profile.bio,
        imageUrl: profile.imageUrl,
      },
    });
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

    const localEdits: EmployeeLocalEdits = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email.trim(),
      dateOfBirth: formData.dateOfBirth,
      emergencyContact: formData.emergencyContact,
      address: formData.address,
      skills: formData.skills,
    };
    const saveLocally = () => {
      localStorage.setItem(localEditsKey, JSON.stringify(localEdits));
      localStorage.setItem(profileCacheKey, JSON.stringify(formData));
      setInitialFormData(formData);
      setEditingFields({});
      setEditingPhone(false);
      setEditingBio(false);
      syncEmployeeContext(formData);
      setSuccess("Profile saved on this device. HR-managed records were not updated.");
    };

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

      localStorage.setItem(localEditsKey, JSON.stringify(localEdits));
      const serverProfile = res.data?.employee ? toFormData(res.data.employee) : formData;
      const next = { ...serverProfile, ...localEdits };
      localStorage.setItem(profileCacheKey, JSON.stringify(next));
      setFormData(next);
      setInitialFormData(next);
      setLocalPreview("");
      setPreviewLink(next.imageUrl ? await getProfileImageUrl(next.imageUrl) : "");

      // Keep the header in sync without a full reload.
      syncEmployeeContext(next, res.data?.employee ?? authenticatedEmployee);
      await refreshEmployee().catch((refreshError) => {
        console.error("Could not refresh the signed-in employee profile.", refreshError);
      });

      setEditingFields({});
      setEditingPhone(false);
      setEditingBio(false);
      setSuccess("Profile updated. Name, email, DOB, emergency contact, address and skills are stored on this device only.");
    } catch (saveError) {
      console.error("Could not update server-managed employee profile fields.", saveError);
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
    "My Profile";
  const roleLabel = formData.role
    ? formData.role.charAt(0).toUpperCase() + formData.role.slice(1)
    : "Employee";
  const statusLabel = formData.status ? formData.status.charAt(0).toUpperCase() + formData.status.slice(1) : "";

  const readField = (
    label: string,
    value: string,
    icon: React.ReactNode,
    placeholder = "-",
    note?: string,
    editableField?: EditableField,
  ) => {
    const editable = Boolean(editableField && EDITABLE_FIELDS.has(editableField));
    const editing = Boolean(editableField && editingFields[editableField]);
    const editValue = editableField === "fullName"
      ? `${formData.firstName} ${formData.lastName}`.trim()
      : editableField
        ? formData[editableField]
        : value;
    const onEdit = (nextValue: string) => {
      if (editableField === "fullName") updateFullName(nextValue);
      else if (editableField) handleChange(editableField, nextValue);
    };

    return (
      <div>
        <FieldLabel note={note}>{label}</FieldLabel>
        <div className="mt-1.5 flex items-center gap-3">
          <div className={`${ROW_BOX} focus-within:ring-2 focus-within:ring-blue-100 ${editing ? "border-[#1D5BFF] bg-white" : ""}`}>
            {!(editing && editableField === "dateOfBirth") && <span className="shrink-0 text-[#14226B]">{icon}</span>}
            {editing && editableField === "dateOfBirth" ? (
              <LeaveDatePicker
                value={editValue}
                onChange={onEdit}
                label={label}
                placeholder="dd-mm-yyyy"
                triggerClassName="!border-0 !bg-transparent !px-0 !py-0 !shadow-none !ring-0"
              />
            ) : editing ? (
              <input
                aria-label={label}
                type={editableField === "email" ? "email" : editableField === "emergencyContact" ? "tel" : "text"}
                value={editValue}
                onChange={(event) => onEdit(event.target.value)}
                placeholder={placeholder}
                className="profile-field-control w-full min-w-0 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
              />
            ) : (
              <span className={`min-w-0 truncate text-sm font-medium ${value ? "text-[#14226B]" : "text-gray-400"}`}>
                {value || placeholder}
              </span>
            )}
          </div>
          {editableField && editable ? (
            <FieldAction
              editable
              active={editing}
              onClick={() => toggleFieldEdit(editableField)}
              label={label}
            />
          ) : <FieldAction label={label} />}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active="profile" />

      <main className="ml-60 flex flex-1 flex-col">
        <Header hideBanner />

        <div className="flex-1 space-y-6 p-6 pt-4">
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
                    <div className="hms-avatar-glow-profile flex h-[132px] w-[132px] items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-[#10284A] text-3xl font-bold text-white">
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
                    <h3 className="flex flex-wrap items-center justify-center gap-2 text-[30px] font-extrabold leading-tight !text-white sm:justify-start">
                      {fullName || "Employee"}
                      <BadgeCheck size={24} className="shrink-0 fill-[#1D5BFF] text-white" />
                    </h3>

                    <p className="mt-1 text-[16px] text-blue-100">
                      {formData.designation || <span className="capitalize">{formData.role}</span>}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                        <Briefcase size={14} className="text-blue-200" />
                        {roleLabel}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                        <Hash size={14} className="text-blue-200" />
                        Emp ID: {formatProfileId(formData.employeeCode, "employee")}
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
                  {readField("Full Name", fullName, <User size={18} />, "Enter your name", undefined, "fullName")}
                  {readField("Employee ID", formatProfileId(formData.employeeCode, "employee"), <Hash size={18} />, "Not available")}
                  {readField("Gender", formData.gender, <VenusAndMars size={18} />)}
                  {readField("Date of Birth", dateLabel(formData.dateOfBirth), <CalendarDays size={18} />, "Not available", undefined, "dateOfBirth")}
                </div>

                <p className="mt-4 text-xs text-gray-400">
                  Name, email, date of birth, emergency contact, address and skills are saved on this device only.
                </p>
              </section>

              {/* Contact Information */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Phone size={24} />} title="Contact Information" />

                <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                  {readField("Email Address", formData.email, <Mail size={18} />, "Enter email address", undefined, "email")}

                  <div>
                    <FieldLabel>Phone Number</FieldLabel>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className={`${ROW_BOX} focus-within:ring-2 focus-within:ring-blue-100 ${editingPhone ? "border-[#1D5BFF] bg-white" : ""}`}>
                        <Phone size={18} className="shrink-0 text-[#14226B]" />
                        <input
                          ref={phoneRef}
                          type="tel"
                          value={formData.phone}
                          readOnly={!editingPhone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="Enter phone number"
                          className="profile-field-control w-full min-w-0 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
                        />
                      </div>
                      <FieldAction editable active={editingPhone} onClick={() => setEditingPhone((v) => !v)} label="Phone Number" />
                    </div>
                  </div>
                  {readField("Emergency Contact", formData.emergencyContact, <Phone size={18} />, "Enter emergency contact", undefined, "emergencyContact")}
                  {readField("Address", formData.address, <MapPin size={18} />, "Enter address", undefined, "address")}
                </div>
              </section>

              {/* Employment Details */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Briefcase size={24} />} title="Employment Details" />

                <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                  {readField("Department", formData.department, <Briefcase size={18} />, "Not available", "Admin only")}
                  {readField("Designation", formData.designation, <UserRound size={18} />, "Not available", "Admin only")}
                  {readField("Reporting Manager", formData.reportingManager, <UserRound size={18} />)}
                  {readField("Role", roleLabel, <UsersRound size={18} />)}
                  {readField("Join Date", formData.joinDate, <CalendarDays size={18} />)}
                  {readField("Status", statusLabel, <Building2 size={18} />)}
                </div>
              </section>

              {/* About Me (bio) */}
              <section className={`${CARD} p-6`}>
                <SectionTitle icon={<Info size={24} />} title="About Me" />
                <div className="mt-4">
                  {readField("Skills", formData.skills, <Code2 size={18} />, "Enter skills", undefined, "skills")}
                </div>

                <div
                  className={`mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 focus-within:ring-2 focus-within:ring-blue-100 ${
                    editingBio
                      ? "border-[#1D5BFF] bg-white"
                      : "border-blue-100 bg-[#F1F5FD]"
                  }`}
                >
                  <textarea
                    ref={bioRef}
                    value={formData.bio}
                    readOnly={!editingBio}
                    onChange={(e) => handleChange("bio", e.target.value)}
                    placeholder="Write a short bio..."
                    rows={3}
                    className="profile-field-control w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#14226B] outline-none placeholder:text-gray-400"
                  />
                  <FieldAction editable active={editingBio} onClick={() => setEditingBio((v) => !v)} label="Bio" />
                </div>
              </section>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !isFormChanged}
                  className="employee-primary-action w-40 rounded-xl py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving || !isFormChanged}
                  className="w-40 rounded-xl border border-[#1D5BFF] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-blue-50  disabled:opacity-50"
                >
                  Discard
                </button>
              </div>

            </>
          )}
        </div>

        <Footer2 />
      </main>
    </div>
  );
};

export default EmployeeProfile;