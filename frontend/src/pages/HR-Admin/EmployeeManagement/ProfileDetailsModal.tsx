import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Mail, Phone, PhoneCall, X } from "lucide-react";
import { formatProfileId } from "../../../lib/sessionIdentity";

export type DirectoryProfile = {
  type: "employee" | "manager" | "admin";
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  status: string;
  image: string;
  joinDate?: string;
  endDate?: string;
  dateOfBirth?: string;
  teamSize?: number;
  yearsExperience?: string;
  rating?: string;
  gender?: string;
  emergencyContact?: string;
  address?: string;
  bio?: string;
  skills?: string | string[];
  reportingTo?: string;
};

interface ProfileDetailsModalProps {
  profile: DirectoryProfile;
  onClose: () => void;
}

const formatDate = (date?: string) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

const ProfileDetailsModal: React.FC<ProfileDetailsModalProps> = ({
  profile,
  onClose,
}) => {
  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    const scrollContainers = Array.from(
      document.querySelectorAll<HTMLElement>("[data-route-scroll-container]"),
    ).map((element) => ({ element, overflow: element.style.overflow }));

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    scrollContainers.forEach(({ element }) => {
      element.style.overflow = "hidden";
    });

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
      scrollContainers.forEach(({ element, overflow }) => {
        element.style.overflow = overflow;
      });
    };
  }, []);

  const isManager = profile.type === "manager";
  const isAdmin = profile.type === "admin";
  const stats = isManager
    ? [
        { label: "Manager ID", value: formatProfileId(profile.employeeCode, "manager") },
        { label: "Team Size", value: profile.teamSize ?? 0 },
        { label: "Start Date", value: formatDate(profile.joinDate) },
        { label: "End Date", value: formatDate(profile.endDate) },
      ]
    : isAdmin
      ? [
          { label: "HR Admin ID", value: formatProfileId(profile.employeeCode, "admin") },
          { label: "Join Date", value: formatDate(profile.joinDate) },
          { label: "Department", value: profile.department },
          { label: "End Date", value: formatDate(profile.endDate) },
        ]
      : [
        { label: "Employee ID", value: formatProfileId(profile.employeeCode, "employee") },
        { label: "Join Date", value: formatDate(profile.joinDate) },
        { label: "Department", value: profile.department },
        { label: "End Date", value: formatDate(profile.endDate) },
      ];
  const statAccents = [
    { border: "border-t-blue-500", bar: "bg-blue-500" },
    { border: "border-t-indigo-500", bar: "bg-indigo-500" },
    { border: "border-t-cyan-500", bar: "bg-cyan-500" },
    { border: "border-t-violet-500", bar: "bg-violet-500" },
  ];
  const skills = Array.isArray(profile.skills)
    ? profile.skills.join(", ")
    : profile.skills;
  const details = [
    { label: "Role", value: isAdmin ? "HR Admin" : isManager ? "Manager" : "Employee" },
    { label: "Date of birth", value: formatDate(profile.dateOfBirth) },
    { label: "Gender", value: profile.gender || "—" },
    {
      label: isAdmin ? "Reporting to" : isManager ? "Reporting HR/Admin" : "Reporting manager",
      value: profile.reportingTo || "—",
    },
    { label: "Address", value: profile.address || "—" },
    { label: "Skills", value: skills || "—" },
    { label: "About", value: profile.bio || "—" },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-details-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-4 text-white sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
              People · Profile
            </p>
            <h2
              id="profile-details-title"
              className="mt-0.5 text-lg font-extrabold tracking-tight text-white"
            >
              {isManager ? "Manager Profile" : isAdmin ? "HR Admin Profile" : "Employee Profile"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close profile"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#14226B] to-[#1D5BFF] p-5 text-center text-white shadow-sm">
              <img
                src={profile.image}
                alt={profile.name}
                className="h-20 w-20 rounded-full border-4 border-white/90 object-cover shadow-md"
              />
              <h3 className="mt-3 text-lg font-bold">{profile.name}</h3>
              <p className="mt-1 text-sm font-medium text-blue-100">
                {profile.designation}
              </p>
              <span className="mt-2 inline-flex max-w-full items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50">
                <span className="truncate">{profile.department}</span>
              </span>
              <span
                className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${
                  profile.status === "Active"
                    ? "bg-emerald-100 text-emerald-800"
                    : profile.status === "Suspended"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-orange-100 text-orange-800"
                }`}
              >
                {profile.status}
              </span>

              <div className="mt-5 w-full space-y-2 border-t border-white/20 pt-4 text-left">
                <p className="flex min-w-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2.5 text-white shadow-sm">
                  <Mail size={14} className="shrink-0 text-blue-100" />
                  <span className="whitespace-nowrap text-[11px] leading-none tracking-tight">
                    {profile.email || "—"}
                  </span>
                </p>
                <p className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs text-white shadow-sm">
                  <Phone size={14} className="shrink-0 text-blue-100" />
                  <span>{profile.phone || "—"}</span>
                </p>
                <p className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs text-white shadow-sm">
                  <PhoneCall size={14} className="shrink-0 text-blue-100" />
                  <span className="min-w-0">
                    <span className="block text-[10px] font-medium text-blue-100">
                      Emergency contact
                    </span>
                    <span className="mt-0.5 block font-semibold">
                      {profile.emergencyContact || "—"}
                    </span>
                  </span>
                </p>
              </div>
            </aside>

            <div className="min-w-0 space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stats.map(({ label, value }, index) => (
                  <div
                    key={label}
                    className={`flex h-[88px] min-w-0 flex-col justify-between rounded-xl border border-blue-100 border-t-[3px] bg-blue-50/60 p-3 ${statAccents[index % statAccents.length].border}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1 w-8 rounded-full ${statAccents[index % statAccents.length].bar}`}
                    />
                    <div className="min-w-0">
                      <p className="whitespace-nowrap text-sm font-bold leading-tight text-slate-900">
                        {value}
                      </p>
                      <p className="break-words text-xs font-medium leading-tight text-slate-500">
                        {label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-[#14226B]">
                      Profile details
                    </h4>
                  </div>
                </div>
                <dl className="grid gap-2 sm:grid-cols-2">
                  {details.map(({ label, value }) => (
                    <div
                      key={label}
                      className={`min-w-0 rounded-xl border border-blue-200 bg-white px-3 py-2.5 shadow-sm transition-colors hover:border-blue-300 hover:bg-blue-50/40 ${
                        label === "Address" ? "sm:col-span-2" : ""
                      }`}
                    >
                      <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {label}
                      </dt>
                      <dd
                        title={label === "Address" ? value : undefined}
                        className={`mt-1 text-sm font-medium text-slate-800 ${
                          label === "Address"
                            ? "truncate whitespace-nowrap"
                            : "break-words"
                        }`}
                      >
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
};

export default ProfileDetailsModal;
