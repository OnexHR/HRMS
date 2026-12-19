import React from "react";
import axios from "axios";
import {
  BadgeCheck,
  BriefcaseBusiness,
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
  UserRound,
  UsersRound,
  VenusAndMars,
} from "lucide-react";
import { useEmployeeAuth } from "../../contexts/EmployeeAuthContext";
import employeeApi from "../../lib/employeeApi";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import type { EmployeeUser } from "../../types/Employee";
import { getInitials } from "../../utils/getInitials";
import { getProfileImageUrl } from "../../utils/getImageUrl";
import { formatProfileId } from "../../lib/sessionIdentity";
import {
  getManagerProfileStorageKey,
  readManagerProfileEdits,
  type ManagerProfileEdits,
} from "./managerProfileStorage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const MAX_SIZE_MB = 2;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PROFILE_CARD =
  "rounded-2xl border border-white/80 bg-white/85 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";
const PROFILE_ROW =
  "flex min-w-0 items-center gap-3 rounded-xl border border-blue-100 bg-[#F1F5FD] px-4 py-3";

const displayDate = (value?: string) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const dateInputValue = (value?: string) => {
  if (!value) return "";
  const isoDate = /^(\d{4}-\d{2}-\d{2})/.exec(value)?.[1];
  if (isoDate) return isoDate;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const getManagerName = (manager: EmployeeUser["manager"], fallback?: unknown) => {
  const name = manager && typeof manager === "object"
    ? `${manager.firstName ?? ""} ${manager.lastName ?? ""}`.trim()
    : "";
  if (name) return name;
  return typeof fallback === "string" && fallback.trim() ? fallback.trim() : "Not assigned";
};

const ManagerProfile: React.FC = () => {
  const { employee, setEmployee } = useEmployeeAuth();
  const [profileStorageKey] = React.useState(
    () => getManagerProfileStorageKey(employee),
  );
  const [storedProfileEdits, setStoredProfileEdits] = React.useState<{ key: string; value: ManagerProfileEdits } | null>(null);
  const localProfileEdits = storedProfileEdits?.key === profileStorageKey
    ? storedProfileEdits.value
    : readManagerProfileEdits(profileStorageKey);
  const firstName = localProfileEdits.firstName ?? employee?.firstName ?? "";
  const lastName = localProfileEdits.lastName ?? employee?.lastName ?? "";
  const email = localProfileEdits.email ?? employee?.email ?? "";
  const dateOfBirth = localProfileEdits.dateOfBirth ?? employee?.dateOfBirth ?? employee?.personal?.dateOfBirth ?? employee?.profile?.dateOfBirth;
  const emergencyContact = localProfileEdits.emergencyContact ?? employee?.emergencyContact ?? employee?.personal?.emergencyContact ?? "";
  const address = localProfileEdits.address ?? employee?.address ?? employee?.personal?.address ?? employee?.profile?.address ?? "";
  const [editingPhone, setEditingPhone] = React.useState(false);
  const [editingBio, setEditingBio] = React.useState(false);
  const [editingFullName, setEditingFullName] = React.useState(false);
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [editingDateOfBirth, setEditingDateOfBirth] = React.useState(false);
  const [editingEmergencyContact, setEditingEmergencyContact] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState(false);
  const [editingSkills, setEditingSkills] = React.useState(false);
  const [phone, setPhone] = React.useState(() => employee?.phone ?? "");
  const [bio, setBio] = React.useState(() => employee?.profile?.bio ?? employee?.bio ?? "");
  const [fullNameDraft, setFullNameDraft] = React.useState("");
  const [emailDraft, setEmailDraft] = React.useState("");
  const [dateOfBirthDraft, setDateOfBirthDraft] = React.useState("");
  const [emergencyContactDraft, setEmergencyContactDraft] = React.useState("");
  const [addressDraft, setAddressDraft] = React.useState("");
  const [skillsDraft, setSkillsDraft] = React.useState("");
  const [phoneChanged, setPhoneChanged] = React.useState(false);
  const [bioChanged, setBioChanged] = React.useState(false);
  const [fullNameChanged, setFullNameChanged] = React.useState(false);
  const [emailChanged, setEmailChanged] = React.useState(false);
  const [dateOfBirthChanged, setDateOfBirthChanged] = React.useState(false);
  const [emergencyContactChanged, setEmergencyContactChanged] = React.useState(false);
  const [addressChanged, setAddressChanged] = React.useState(false);
  const [skillsChanged, setSkillsChanged] = React.useState(false);
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileMessage, setProfileMessage] = React.useState("");
  const [profileError, setProfileError] = React.useState("");
  const [profileImage, setProfileImage] = React.useState<{ imageUrl?: string; src: string }>({ src: "" });
  const [localPreview, setLocalPreview] = React.useState("");
  const [imageLoading, setImageLoading] = React.useState<"upload" | "remove" | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    let active = true;
    const imageUrl = employee?.profile?.imageUrl;
    if (!imageUrl) return () => { active = false; };
    getProfileImageUrl(imageUrl).then(
      (url) => { if (active) setProfileImage({ imageUrl, src: url }); },
      () => { if (active) setProfileImage({ imageUrl, src: "" }); },
    );
    return () => { active = false; };
  }, [employee?.profile?.imageUrl]);

  const fullName = `${firstName} ${lastName}`.trim() ||
    employee?.email?.split("@")[0] ||
    "Manager";
  const reportingManager = getManagerName(employee?.manager, employee?.reportingTo);
  const joinDate = employee?.job?.joinDate ?? employee?.joinDate;
  const profileImageSrc = profileImage.imageUrl === employee?.profile?.imageUrl ? profileImage.src : "";
  const avatar = localPreview || profileImageSrc;
  const gender = employee?.gender ?? employee?.personal?.gender;
  const rawSkills: unknown = employee?.skills ?? employee?.profile?.skills;
  const skills = localProfileEdits.skills ?? (Array.isArray(rawSkills)
    ? rawSkills.filter((skill): skill is string => typeof skill === "string").join(", ")
    : typeof rawSkills === "string" ? rawSkills : "");
  const profileChanged = phoneChanged || bioChanged || fullNameChanged || emailChanged || dateOfBirthChanged ||
    emergencyContactChanged || addressChanged || skillsChanged;
  const saveProfile = async () => {
    const localProfileChanged = fullNameChanged || emailChanged || dateOfBirthChanged || emergencyContactChanged ||
      addressChanged || skillsChanged;
    if (fullNameChanged && !fullNameDraft.trim()) {
      setProfileError("Full name cannot be empty.");
      return;
    }
    if (emailChanged && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailDraft.trim())) {
      setProfileError("Enter a valid email address.");
      return;
    }

    const nextPhone = phoneChanged ? phone.trim() : employee?.phone ?? "";
    const nextBio = bioChanged ? bio.trim() : employee?.profile?.bio ?? employee?.bio ?? "";
    setSavingProfile(true);
    setProfileMessage("");
    setProfileError("");
    try {
      let updatedEmployee: EmployeeUser = employee ? { ...employee } : {};
      if (phoneChanged || bioChanged) {
        const response = await employeeApi.put<{ employee?: EmployeeUser }>("/me", {
          phone: nextPhone,
          bio: nextBio,
        });
        updatedEmployee = response.data?.employee ?? {
          ...updatedEmployee,
          phone: nextPhone,
          bio: nextBio,
          profile: { ...updatedEmployee.profile, bio: nextBio },
        };
      }

      const nextLocalEdits: ManagerProfileEdits = { ...localProfileEdits };
      if (fullNameChanged) {
        const [nextFirstName = "", ...lastNameParts] = fullNameDraft.trim().split(/\s+/);
        nextLocalEdits.firstName = nextFirstName;
        nextLocalEdits.lastName = lastNameParts.join(" ");
      }
      if (emailChanged) {
        nextLocalEdits.email = emailDraft.trim();
      }
      if (dateOfBirthChanged) {
        nextLocalEdits.dateOfBirth = dateOfBirthDraft;
      }
      if (emergencyContactChanged) {
        nextLocalEdits.emergencyContact = emergencyContactDraft.trim();
      }
      if (addressChanged) {
        nextLocalEdits.address = addressDraft.trim();
      }
      if (skillsChanged) {
        nextLocalEdits.skills = skillsDraft.trim();
      }

      if (localProfileChanged) {
        try {
          localStorage.setItem(profileStorageKey, JSON.stringify(nextLocalEdits));
        } catch {
          setProfileError(phoneChanged || bioChanged
            ? "Phone/Bio were saved, but the other changes could not be saved on this device."
            : "Could not save your changes on this device.");
          return;
        }
        setStoredProfileEdits({ key: profileStorageKey, value: nextLocalEdits });
      }

      setEmployee(updatedEmployee);
      setEditingPhone(false);
      setEditingBio(false);
      setEditingFullName(false);
      setEditingEmail(false);
      setEditingDateOfBirth(false);
      setEditingEmergencyContact(false);
      setEditingAddress(false);
      setEditingSkills(false);
      setPhoneChanged(false);
      setBioChanged(false);
      setFullNameChanged(false);
      setEmailChanged(false);
      setDateOfBirthChanged(false);
      setEmergencyContactChanged(false);
      setAddressChanged(false);
      setSkillsChanged(false);
      setPhone(nextPhone);
      setBio(nextBio);
      setFullNameDraft("");
      setEmailDraft("");
      setDateOfBirthDraft("");
      setEmergencyContactDraft("");
      setAddressDraft("");
      setSkillsDraft("");
      setProfileMessage(localProfileChanged
        ? "Personal changes saved on this device only; HR records were not updated."
        : "Manager profile updated successfully.");
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      setProfileError(message ?? "Could not update your profile. Please try again.");
    } finally {
      setSavingProfile(false);
    }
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

  const persistPicture = async (nextKey: string) => {
    const previousKey = employee?.profile?.imageUrl ?? "";
    const response = await employeeApi.put<{ employee?: EmployeeUser }>("/me", { imageUrl: nextKey });
    const updatedEmployee = response.data?.employee ?? (
      employee
        ? { ...employee, profile: { ...employee.profile, imageUrl: nextKey } }
        : null
    );
    if (!updatedEmployee) throw new Error("The Manager profile could not be updated.");

    setEmployee(updatedEmployee);
    setProfileImage({ imageUrl: nextKey, src: "" });
    setLocalPreview("");

    if (previousKey && previousKey !== nextKey) {
      try {
        await axios.delete(`${API_BASE_URL}/api/upload/delete-file`, { data: { fileKey: previousKey } });
      } catch {
        setProfileError("The picture was updated, but the previous image could not be removed.");
      }
    }
  };

  const handlePictureSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setProfileError("Only JPG, PNG or WebP files are allowed.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setProfileError(`The image must be smaller than ${MAX_SIZE_MB}MB.`);
      return;
    }

    const preview = URL.createObjectURL(file);
    try {
      setProfileError("");
      setProfileMessage("");
      setImageLoading("upload");
      setLocalPreview(preview);
      const imageKey = await uploadImage(file);
      await persistPicture(imageKey);
      URL.revokeObjectURL(preview);
      setProfileMessage("Profile picture updated.");
    } catch (error) {
      URL.revokeObjectURL(preview);
      setLocalPreview("");
      setProfileError(error instanceof Error ? error.message : "Could not update the profile picture.");
    } finally {
      setImageLoading(null);
    }
  };

  const handleRemovePicture = async () => {
    if (!employee?.profile?.imageUrl) return;
    try {
      setProfileError("");
      setProfileMessage("");
      setImageLoading("remove");
      await persistPicture("");
      setProfileMessage("Profile picture removed.");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not remove the profile picture.");
    } finally {
      setImageLoading(null);
    }
  };

  const cancelProfileEdit = () => {
    setPhone(employee?.phone ?? "");
    setBio(employee?.profile?.bio ?? employee?.bio ?? "");
    setFullNameDraft(fullName);
    setEmailDraft(email);
    setDateOfBirthDraft(dateInputValue(dateOfBirth));
    setEmergencyContactDraft(emergencyContact);
    setAddressDraft(address);
    setSkillsDraft(skills);
    setEditingPhone(false);
    setEditingBio(false);
    setEditingFullName(false);
    setEditingEmail(false);
    setEditingDateOfBirth(false);
    setEditingEmergencyContact(false);
    setEditingAddress(false);
    setEditingSkills(false);
    setPhoneChanged(false);
    setBioChanged(false);
    setFullNameChanged(false);
    setEmailChanged(false);
    setDateOfBirthChanged(false);
    setEmergencyContactChanged(false);
    setAddressChanged(false);
    setSkillsChanged(false);
    setProfileError("");
    setProfileMessage("");
  };

  const togglePhoneEdit = () => {
    if (!editingPhone && !phoneChanged) setPhone(employee?.phone ?? "");
    setEditingPhone((value) => !value);
  };

  const toggleBioEdit = () => {
    if (!editingBio && !bioChanged) setBio(employee?.profile?.bio ?? employee?.bio ?? "");
    setEditingBio((value) => !value);
  };

  const toggleFullNameEdit = () => {
    if (!editingFullName && !fullNameChanged) setFullNameDraft(fullName);
    setEditingFullName((value) => !value);
  };

  const toggleEmailEdit = () => {
    if (!editingEmail && !emailChanged) setEmailDraft(email);
    setEditingEmail((value) => !value);
  };

  const toggleDateOfBirthEdit = () => {
    if (!editingDateOfBirth && !dateOfBirthChanged) setDateOfBirthDraft(dateInputValue(dateOfBirth));
    setEditingDateOfBirth((value) => !value);
  };

  const toggleEmergencyContactEdit = () => {
    if (!editingEmergencyContact && !emergencyContactChanged) setEmergencyContactDraft(emergencyContact);
    setEditingEmergencyContact((value) => !value);
  };

  const toggleAddressEdit = () => {
    if (!editingAddress && !addressChanged) setAddressDraft(address);
    setEditingAddress((value) => !value);
  };

  const toggleSkillsEdit = () => {
    if (!editingSkills && !skillsChanged) setSkillsDraft(skills);
    setEditingSkills((value) => !value);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
        <div className="space-y-5">
          {profileError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{profileError}</p>}
          {profileMessage && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{profileMessage}</p>}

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
                  aria-label="Change manager profile picture"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imageLoading !== null}
                  className="employee-primary-action absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white transition disabled:opacity-50"
                >
                  {imageLoading === "upload" ? <Loader2 size={17} className="animate-spin" /> : <Camera size={17} />}
                </button>
                <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES.join(",")} onChange={handlePictureSelected} className="hidden" />
              </div>

              <div className="min-w-0 flex-1 text-center sm:pr-36 sm:text-left">
                <h3 className="flex flex-wrap items-center justify-center gap-2 text-[30px] font-extrabold leading-tight !text-white sm:justify-start">
                  {fullName}
                  <BadgeCheck size={24} className="shrink-0 fill-[#1D5BFF] text-white" />
                </h3>
                <p className="mt-1 text-[16px] text-blue-100">{employee?.designation || "Manager"}</p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">Manager</span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
                    <Hash size={14} className="text-blue-200" /> Manager ID: {formatProfileId(employee?.employeeCode, "manager")}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <button
                    type="button"
                    onClick={handleRemovePicture}
                    disabled={imageLoading !== null || !employee?.profile?.imageUrl}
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
            <ManagerSectionTitle icon={<UserRound size={24} />} title="Personal Information" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <ManagerEditableField
                label="Full Name"
                value={fullName}
                editValue={fullNameDraft}
                active={editingFullName}
                icon={UserRound}
                onChange={(value) => {
                  setFullNameDraft(value);
                  setFullNameChanged(value.trim() !== fullName.trim());
                }}
                onClick={toggleFullNameEdit}
              />
              <ManagerProfileField label="Manager ID" value={formatProfileId(employee?.employeeCode, "manager")} icon={Hash} />
              <ManagerProfileField label="Gender" value={gender || "—"} icon={VenusAndMars} />
              <ManagerEditableField
                label="Date of Birth"
                value={displayDate(dateOfBirth)}
                editValue={dateOfBirthDraft}
                active={editingDateOfBirth}
                icon={CalendarDays}
                type="date"
                onChange={(value) => {
                  setDateOfBirthDraft(value);
                  setDateOfBirthChanged(value !== dateInputValue(dateOfBirth));
                }}
                onClick={toggleDateOfBirthEdit}
              />
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ManagerSectionTitle icon={<Phone size={24} />} title="Contact Information" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <ManagerEditableField
                label="Email Address"
                value={email || "—"}
                editValue={emailDraft}
                active={editingEmail}
                icon={Mail}
                type="email"
                onChange={(value) => {
                  setEmailDraft(value);
                  setEmailChanged(value.trim() !== email.trim());
                }}
                onClick={toggleEmailEdit}
              />
              <div className="min-w-0">
                <ManagerFieldLabel label="Phone Number" />
                <div className="mt-1.5 flex min-w-0 items-center gap-3">
                  <div className={`${PROFILE_ROW} min-w-0 flex-1 focus-within:ring-2 focus-within:ring-blue-100 ${editingPhone ? "border-[#1D5BFF] bg-white" : ""}`}>
                    <Phone size={18} className="shrink-0 text-[#14226B]" />
                    <input
                      type="tel"
                      aria-label="Phone Number"
                      value={phone}
                      readOnly={!editingPhone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        setPhoneChanged(event.target.value !== (employee?.phone ?? ""));
                      }}
                      placeholder="Enter phone number"
                      className="profile-field-control w-full min-w-0 flex-1 bg-transparent text-sm font-medium text-[#14226B] outline-none placeholder:font-normal placeholder:text-gray-400"
                    />
                  </div>
                  <ManagerFieldAction active={editingPhone} label="Phone Number" onClick={togglePhoneEdit} />
                </div>
              </div>
              <ManagerEditableField
                label="Emergency Contact"
                value={emergencyContact || "—"}
                editValue={emergencyContactDraft}
                active={editingEmergencyContact}
                icon={Phone}
                type="tel"
                onChange={(value) => {
                  setEmergencyContactDraft(value);
                  setEmergencyContactChanged(value !== emergencyContact);
                }}
                onClick={toggleEmergencyContactEdit}
              />
              <ManagerEditableField
                label="Address"
                value={address || "—"}
                editValue={addressDraft}
                active={editingAddress}
                icon={MapPin}
                onChange={(value) => {
                  setAddressDraft(value);
                  setAddressChanged(value !== address);
                }}
                onClick={toggleAddressEdit}
              />
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ManagerSectionTitle icon={<BriefcaseBusiness size={24} />} title="Employment Details" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <ManagerProfileField label="Department" value={employee?.department || "—"} icon={BriefcaseBusiness} />
              <ManagerProfileField label="Designation" value={employee?.designation || "—"} icon={UserRound} />
              <ManagerProfileField label="Reporting HR/Admin" value={reportingManager} icon={UsersRound} />
              <ManagerProfileField label="Join Date" value={displayDate(joinDate)} icon={CalendarDays} />
            </div>
          </section>

          <section className={`${PROFILE_CARD} p-6`}>
            <ManagerSectionTitle icon={<Info size={24} />} title="About Me" />
            <div className="mt-4">
              <ManagerEditableField
                label="Skills"
                value={skills || "—"}
                editValue={skillsDraft}
                active={editingSkills}
                icon={Code2}
                onChange={(value) => {
                  setSkillsDraft(value);
                  setSkillsChanged(value.trim() !== skills.trim());
                }}
                onClick={toggleSkillsEdit}
              />
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-[#F1F5FD] px-4 py-3 focus-within:ring-2 focus-within:ring-blue-100">
              <textarea
                value={bio}
                readOnly={!editingBio}
                onChange={(event) => {
                  setBio(event.target.value);
                  setBioChanged(event.target.value !== (employee?.profile?.bio ?? employee?.bio ?? ""));
                }}
                placeholder="Write a short introduction..."
                rows={3}
                maxLength={500}
                aria-label="About me"
                className="profile-field-control w-full flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-[#14226B] outline-none placeholder:text-gray-400"
              />
              <ManagerFieldAction active={editingBio} label="About Me" onClick={toggleBioEdit} />
            </div>
          </section>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button type="button" onClick={saveProfile} disabled={savingProfile || !profileChanged} className="employee-primary-action w-40 rounded-xl py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50">
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={cancelProfileEdit} disabled={savingProfile || !profileChanged} className="w-40 rounded-xl border border-[#1D5BFF] bg-white py-3 text-sm font-semibold text-[#1D4ED8] transition hover:bg-blue-50 disabled:opacity-50">
              Discard
            </button>
          </div>

        </div>
    </div>
  );
};

function ManagerSectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-blue-100 pb-3">
      <span className="text-[#1D4ED8]">{icon}</span>
      <h3 className="text-[20px] font-extrabold text-[#14226B]">{title}</h3>
    </div>
  );
}

function ManagerFieldLabel({ label }: { label: string }) {
  return <label className="text-[14px] font-bold text-[#14226B]">{label}</label>;
}

function ManagerProfileField({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div>
      <ManagerFieldLabel label={label} />
      <div className="mt-1.5 flex items-center gap-3">
        <div className={`${PROFILE_ROW} flex-1`}>
          <Icon size={18} className="shrink-0 text-[#14226B]" />
          <span className={`min-w-0 truncate text-sm font-medium ${value && value !== "—" ? "text-[#14226B]" : "text-gray-400"}`}>
            {value || "—"}
          </span>
        </div>
        <span title={`${label} is maintained by HR`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF1F7] text-gray-400">
          <LockKeyhole size={15} />
        </span>
      </div>
    </div>
  );
}

function ManagerEditableField({
  label,
  value,
  editValue,
  active,
  icon: Icon,
  type = "text",
  onChange,
  onClick,
}: {
  label: string;
  value: string;
  editValue: string;
  active: boolean;
  icon: React.ElementType;
  type?: React.HTMLInputTypeAttribute;
  onChange: (value: string) => void;
  onClick: () => void;
}) {
  const inputId = `manager-profile-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className="min-w-0">
      {active
        ? <label htmlFor={inputId} className="text-[14px] font-bold text-[#14226B]">{label}</label>
        : <p className="text-[14px] font-bold text-[#14226B]">{label}</p>}
      <div className="mt-1.5 flex min-w-0 items-center gap-3">
        <div className={`${PROFILE_ROW} min-w-0 flex-1 focus-within:ring-2 focus-within:ring-blue-100 ${active ? "border-[#1D5BFF] bg-white" : ""}`}>
          {!(active && type === "date") && <Icon size={18} className="shrink-0 text-[#14226B]" />}
          {active ? (
            type === "date" ? (
              <LeaveDatePicker
                id={inputId}
                value={editValue}
                onChange={onChange}
                label={label}
                placeholder="dd-mm-yyyy"
                triggerClassName="!border-0 !bg-transparent !px-0 !py-0 !shadow-none !ring-0"
              />
            ) : (
              <input
                id={inputId}
                type={type}
                aria-label={label}
                value={editValue}
                onChange={(event) => onChange(event.target.value)}
                className="profile-field-control w-full min-w-0 flex-1 bg-transparent text-sm font-medium text-[#14226B] outline-none"
              />
            )
          ) : (
            <span className={`min-w-0 flex-1 truncate text-sm font-medium ${value && value !== "—" ? "text-[#14226B]" : "text-gray-400"}`}>
              {value || "—"}
            </span>
          )}
        </div>
        <ManagerFieldAction active={active} label={label} onClick={onClick} />
      </div>
    </div>
  );
}

function ManagerFieldAction({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`${active ? "Finish editing" : "Edit"} ${label}`}
      onClick={onClick}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
        active ? "employee-primary-action" : "bg-[#E1EAFF] text-[#1D4ED8] hover:bg-[#D3E0FF]"
      }`}
    >
      <Pencil size={17} />
    </button>
  );
}

export default ManagerProfile;
