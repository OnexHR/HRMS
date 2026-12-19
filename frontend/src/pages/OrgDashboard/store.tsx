/* eslint-disable react-refresh/only-export-components -- provider and its hook belong together */
/**
 * Organization dashboard state. Front-end only: starts from `seed()` and is
 * kept in this browser's localStorage so changes survive a refresh.
 * Settings → Help & Support → "Reset demo data" restores the seed.
 * Replace `set`/`log` with API calls when the backend is connected.
 */
import React from "react";
import { useSearchParams } from "react-router-dom";
import { isHrTeamLeave, isManagerLeave, newId, seed } from "./data";
import type { Activity, OrgData, RequestStatus } from "./data";
import { ORG_DEMO_STORAGE_KEY } from "../../lib/orgTaskDemo";
import { showGlobalToast } from "../../components/toastEvents";

const KEY = ORG_DEMO_STORAGE_KEY; // bump when the data shape changes
const HR_ADMIN_SEED_MIGRATION_KEY = `${KEY}:hr-admin-seed-v1`;
const ANNOUNCEMENT_SEED_MIGRATION_KEY = `${KEY}:announcement-seed-v2`;
const ANNOUNCEMENT_DEMO_IDS = new Set(["AN-9", "AN-10", "AN-11", "AN-12", "AN-13", "AN-14", "AN-15"]);

function load(): OrgData {
  try {
    const raw = localStorage.getItem(KEY);
    const defaults = seed();
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OrgData>;
      // Merge with the seed so a stored copy from an older shape never leaves a key undefined.
      const rawSavedAdmins = Array.isArray(parsed.admins) ? parsed.admins : defaults.admins;
      const managerIdMigrations = new Map<string, string>();
      const savedAdmins = rawSavedAdmins.map((admin) => {
        const legacyManagerId = admin.role === "Manager" ? admin.id.match(/^ADM[-_]?(\d+)$/i) : null;
        if (!legacyManagerId) return admin;
        const id = `MGR-${legacyManagerId[1]}`;
        managerIdMigrations.set(admin.id, id);
        return { ...admin, id };
      });
      const migrateManagerId = (id: string) => managerIdMigrations.get(id) ?? id;
      const savedLeaves = (Array.isArray(parsed.leaves) ? parsed.leaves : defaults.leaves)
        .map((leave) => ({ ...leave, employeeId: migrateManagerId(leave.employeeId) }));
      const savedTasks = (Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks)
        .map((task) => ({ ...task, assignedTo: migrateManagerId(task.assignedTo) }));
      const savedEmployees = Array.isArray(parsed.employees) ? parsed.employees : defaults.employees;
      const savedCandidates = Array.isArray(parsed.candidates) ? parsed.candidates : defaults.candidates;
      const savedAnnouncements = Array.isArray(parsed.announcements) ? parsed.announcements : defaults.announcements;
      const savedEvents = Array.isArray(parsed.events) ? parsed.events : defaults.events;
      const savedInvoices = Array.isArray(parsed.invoices) ? parsed.invoices : defaults.invoices;
      const savedRegularizations = (Array.isArray(parsed.regularizations) ? parsed.regularizations : defaults.regularizations)
        .map((item) => ({ ...item, employeeId: migrateManagerId(item.employeeId) }));
      const savedTransitions = (Array.isArray(parsed.transitions) ? parsed.transitions : defaults.transitions)
        .map((item) => item.employeeId ? { ...item, employeeId: migrateManagerId(item.employeeId) } : item);
      const savedReviews = (Array.isArray(parsed.reviews) ? parsed.reviews : defaults.reviews)
        .map((item) => ({ ...item, employeeId: migrateManagerId(item.employeeId) }));
      const migrationDone = localStorage.getItem(HR_ADMIN_SEED_MIGRATION_KEY) === "1";
      const demoHrAdminIds = new Set(["ADM-9", "ADM-10"]);
      const savedAdminIds = new Set(savedAdmins.map((admin) => admin.id));
      const admins = migrationDone
        ? savedAdmins
        : [
            ...savedAdmins,
            ...defaults.admins.filter((admin) => demoHrAdminIds.has(admin.id) && !savedAdminIds.has(admin.id)),
          ];
      localStorage.setItem(HR_ADMIN_SEED_MIGRATION_KEY, "1");
      const savedCandidateIds = new Set(savedCandidates.map((candidate) => candidate.id));
      const candidates = [
        ...savedCandidates,
        ...defaults.candidates.filter((candidate) =>
          ["CN-10", "CN-11", "CN-12", "CN-13"].includes(candidate.id) && !savedCandidateIds.has(candidate.id),
        ),
      ];
      const employees = savedEmployees.map((employee) => {
        const defaultEmployee = defaults.employees.find((candidate) => candidate.id === employee.id);
        return defaultEmployee
          ? { ...defaultEmployee, ...employee, dateOfBirth: employee.dateOfBirth ?? defaultEmployee.dateOfBirth }
          : employee;
      });
      const savedAnnouncementsById = new Map(savedAnnouncements.map((announcement) => [announcement.id, announcement]));
      const announcements = [
        ...savedAnnouncements.map((announcement) => {
          const defaultAnnouncement = defaults.announcements.find((candidate) => candidate.id === announcement.id);
          return defaultAnnouncement
            ? { ...defaultAnnouncement, ...announcement, eventDate: announcement.eventDate ?? defaultAnnouncement.eventDate }
            : announcement;
        }),
        ...defaults.announcements.filter((announcement) => announcement.category === "Event" && !savedAnnouncementsById.has(announcement.id)),
        ...(localStorage.getItem(ANNOUNCEMENT_SEED_MIGRATION_KEY) === "1"
          ? []
          : defaults.announcements.filter((announcement) =>
              ANNOUNCEMENT_DEMO_IDS.has(announcement.id) && !savedAnnouncementsById.has(announcement.id),
            )),
      ];
      localStorage.setItem(ANNOUNCEMENT_SEED_MIGRATION_KEY, "1");
      const savedAdmin = { ...defaults.admin, ...parsed.admin };
      const savedCompany = {
        ...defaults.company,
        ...parsed.company,
        branches: Array.isArray(parsed.company?.branches) ? parsed.company.branches : defaults.company.branches,
        authorizedRepresentative: {
          ...defaults.company.authorizedRepresentative,
          ...parsed.company?.authorizedRepresentative,
        },
        companyLogo: parsed.company?.companyLogo ?? defaults.company.companyLogo,
        registrationDocuments: Array.isArray(parsed.company?.registrationDocuments)
          ? parsed.company.registrationDocuments
          : defaults.company.registrationDocuments,
      };
      const savedPreferences = {
        language: parsed.preferences?.language ?? defaults.preferences.language,
        timeZone: parsed.preferences?.timeZone ?? defaults.preferences.timeZone,
        dateFormat: parsed.preferences?.dateFormat ?? defaults.preferences.dateFormat,
        currency: parsed.preferences?.currency ?? defaults.preferences.currency,
        workWeek: parsed.preferences?.workWeek ?? defaults.preferences.workWeek,
      };
      const savedSecurity = { ...defaults.security, ...parsed.security };
      const security = {
        twoFactor: savedSecurity.twoFactor,
        sessionTimeout: savedSecurity.sessionTimeout,
        passwordPolicy: savedSecurity.passwordPolicy,
        loginAlerts: savedSecurity.loginAlerts,
      };
      if (savedAdmin.role === "Founder" && savedAdmin.title === "Founder & CEO") {
        savedAdmin.title = defaults.admin.title;
      } else if (savedAdmin.role !== "Co-founder" && savedAdmin.title === "Co-founder & CEO") {
        savedAdmin.title = defaults.admin.title;
      }
      if (savedCompany.authorizedRepresentative.designation === "Founder & CEO") {
        savedCompany.authorizedRepresentative.designation = defaults.admin.title;
      }
      if (savedCompany.authorizedRepresentative.relationshipWithOrganization === "Founder & CEO") {
        savedCompany.authorizedRepresentative.relationshipWithOrganization = defaults.admin.title;
      }
      const savedLeaveIds = new Set(savedLeaves.map((leave) => leave.id));
      const savedTaskIds = new Set(savedTasks.map((task) => task.id));
      const savedInvoiceIds = new Set(savedInvoices.map((invoice) => invoice.id));
      return {
        ...defaults,
        ...parsed,
        company: savedCompany,
        admin: savedAdmin,
        preferences: savedPreferences,
        security,
        admins,
        invoices: [
          ...savedInvoices,
          ...defaults.invoices.filter((invoice) => !savedInvoiceIds.has(invoice.id)),
        ],
        employees,
        candidates,
        regularizations: savedRegularizations,
        transitions: savedTransitions,
        reviews: savedReviews,
        announcements,
        events: savedEvents,
        coFounders: (() => {
          const savedCoFounders = Array.isArray(parsed.coFounders) ? parsed.coFounders : [];
          return [
            ...savedCoFounders,
            ...defaults.coFounders.filter((coFounder) =>
              !savedCoFounders.some((savedCoFounder) => savedCoFounder.id === coFounder.id),
            ),
          ];
        })(),
        leaves: [
          ...savedLeaves,
          ...defaults.leaves.filter((leave) =>
            (isHrTeamLeave(leave, defaults.admins, defaults.employees) || isManagerLeave(leave, defaults.admins, defaults.employees))
            && !savedLeaveIds.has(leave.id),
          ),
        ],
        tasks: [
          ...savedTasks,
          ...defaults.tasks.filter((task) => !savedTaskIds.has(task.id)),
        ],
      };
    }
    localStorage.setItem(HR_ADMIN_SEED_MIGRATION_KEY, "1");
    localStorage.setItem(ANNOUNCEMENT_SEED_MIGRATION_KEY, "1");
    return defaults;
  } catch {
    /* storage blocked or corrupt — fall back to the seed */
  }
  return seed();
}

type ToastTone = "success" | "danger" | "info";
export type ActionActor = { name: string; role: string };
type Ctx = {
  data: OrgData;
  /** Update one slice of the data. */
  set: <K extends keyof OrgData>(key: K, update: (current: OrgData[K]) => OrgData[K]) => void;
  /** Add a line to Recent Activity and the audit log. */
  log: (text: string, tone?: Activity["tone"], who?: string) => void;
  /** Short dashboard confirmation; decision outcomes use colored banners. */
  notify: (message: string, tone?: ToastTone) => void;
  reset: () => void;
  nameOf: (employeeId: string) => string;
  /** Approve or reject a leave request or an attendance regularization. */
  decide: (kind: "leaves" | "regularizations", id: string, status: RequestStatus) => void;
};

const OrgContext = React.createContext<Ctx | null>(null);

function recordValue(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function storedActorProfile(): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.sessionStorage.getItem("hrms.demo.user") ??
    window.localStorage.getItem("employee");
  if (!raw) return null;
  try {
    return recordValue(JSON.parse(raw));
  } catch {
    return null;
  }
}

function profileText(profile: Record<string, unknown>, key: string) {
  const value = profile[key];
  return typeof value === "string" ? value.trim() : "";
}

export type OrgTheme = "light" | "dark";
type OrgThemeChangeDetail = { userId: string; theme: OrgTheme };
const ORG_THEME_EVENT = "org-appearance-change";

export function getOrgPreferenceUserId(data: OrgData): string {
  const profile = storedActorProfile();
  return (
    (profile && (profileText(profile, "id") || profileText(profile, "_id") || profileText(profile, "email")))
    || data.admin.email
    || data.admin.name
    || "organization-admin"
  ).toLowerCase();
}

function orgThemeStorageKey(userId: string) {
  return `${KEY}:appearance:${userId}`;
}

export function getOrgTheme(userId: string): OrgTheme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(orgThemeStorageKey(userId)) === "dark" ? "dark" : "light";
}

export function setOrgTheme(userId: string, theme: OrgTheme) {
  window.localStorage.setItem(orgThemeStorageKey(userId), theme);
  window.dispatchEvent(new CustomEvent<OrgThemeChangeDetail>(ORG_THEME_EVENT, { detail: { userId, theme } }));
}

export function resolveActionActor(data: OrgData): ActionActor {
  const profile = storedActorProfile();
  if (!profile) return { name: data.admin.name, role: data.admin.role };

  const id = profileText(profile, "id") || profileText(profile, "_id");
  const email = profileText(profile, "email").toLowerCase();
  const profileName =
    profileText(profile, "name") ||
    profileText(profile, "fullName") ||
    [profileText(profile, "firstName"), profileText(profile, "lastName")]
      .filter(Boolean)
      .join(" ");
  const role = profileText(profile, "role").toLowerCase().replace(/[^a-z]/g, "");
  const admin = data.admins.find(
    (candidate) =>
      (id && candidate.id === id) ||
      (email && candidate.email.toLowerCase() === email) ||
      (profileName && candidate.name.toLowerCase() === profileName.toLowerCase()),
  );
  const isOrganizationAdmin =
    (email && data.admin.email.toLowerCase() === email) ||
    (profileName && data.admin.name.toLowerCase() === profileName.toLowerCase());
  const coFounder = data.coFounders.find(
    (candidate) =>
      (id && candidate.id === id) ||
      (email && candidate.email.toLowerCase() === email) ||
      (profileName && candidate.name.toLowerCase() === profileName.toLowerCase()),
  );
  const coFounderRole = role.includes("cofounder") || Boolean(coFounder);
  if (coFounderRole) {
    return {
      name: profileName || coFounder?.name || "Co-founder",
      role: "Co-founder",
    };
  }

  if (role === "manager" || admin?.role === "Manager" || admin?.role === "HR Manager") {
    return {
      name: profileName || admin?.name || "Manager",
      role: "Manager",
    };
  }

  if (role.includes("founder") || role.includes("organizationadmin") || isOrganizationAdmin) {
    return {
      name: profileName || data.admin.name,
      role: data.admin.role,
    };
  }

  if (
    role === "admin" ||
    role.includes("hradmin") ||
    admin?.role === "HR Admin"
  ) {
    return {
      name: profileName || admin?.name || "HR Admin",
      role: "HR Admin",
    };
  }

  if (profileName) {
    return { name: profileName, role: profileText(profile, "role") || "Admin" };
  }
  return { name: data.admin.name, role: data.admin.role };
}

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = React.useState<OrgData>(load);

  React.useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked — changes still apply for this visit */
    }
  }, [data]);

  const value = React.useMemo<Ctx>(() => {
    const set: Ctx["set"] = (key, update) => setData((current) => ({ ...current, [key]: update(current[key]) }));
    const now = () => new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    const nameOf = (employeeId: string) => data.employees.find((e) => e.id === employeeId)?.name ?? data.admins.find((a) => a.id === employeeId)?.name ?? "Former employee";
    const log: Ctx["log"] = (text, tone = "blue", who = resolveActionActor(data).name) =>
      setData((current) => ({
        ...current,
        activity: [{ id: newId("AC"), text, time: now(), tone }, ...current.activity].slice(0, 30),
        audit: [
          { id: newId("AU"), who, action: text.split(" ")[0], target: text, at: new Date().toISOString().slice(0, 16).replace("T", " ") },
          ...current.audit,
        ].slice(0, 100),
      }));
    return {
      data,
      set,
      decide: (kind, id, status) => {
        if (kind === "leaves") {
          const leave = data.leaves.find((request) => request.id === id);
          if (!leave || leave.status === status) return;
        } else {
          const regularization = data.regularizations.find((request) => request.id === id);
          if (!regularization || regularization.status !== "Pending") return;
        }
        const item = data[kind].find((r) => r.id === id);
        if (!item) return;
        const actor = resolveActionActor(data);
        if (kind === "leaves") {
          setData((current) => ({
            ...current,
            leaves: current.leaves.map((request) =>
              request.id === id
                ? {
                    ...request,
                    status,
                    approvingAuthority:
                      status === "Pending" ? undefined : `${actor.role}: ${actor.name}`,
                  }
                : request,
            ),
          }));
        } else {
          setData((current) => ({
            ...current,
            regularizations: current.regularizations.map((request) =>
              request.id === id ? { ...request, status } : request,
            ),
          }));
        }
        const what = kind === "leaves" ? `${(item as { type: string }).type.toLowerCase()} request` : "attendance regularization";
        const action = status === "Pending" ? "Reopened" : status;
        const logTone = status === "Approved" ? "green" : status === "Rejected" ? "red" : "blue";
        const message = `${action} ${nameOf(item.employeeId)}'s ${what} · by ${actor.name} (${actor.role})`;
        log(message, logTone, actor.name);
        showGlobalToast(
          `${action} ${nameOf(item.employeeId)}'s ${what} by ${actor.name} (${actor.role}).`,
          status === "Rejected" ? "error" : "success",
        );
      },
      log,
      notify: (message, tone = "success") => showGlobalToast(
        message,
        tone === "danger" ? "error" : tone,
      ),
      reset: () => {
        setData(seed());
        showGlobalToast("Demo data restored.", "success");
      },
      nameOf,
    };
  }, [data]);

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

/** Tab state kept in `?tab=` so links (search, notifications, Help) can open a specific tab. */
export function useTab<T extends string>(allowed: readonly T[], fallback: T): [T, (tab: T) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab");
  const tab = allowed.includes(raw as T) ? (raw as T) : fallback;
  const setTab = React.useCallback(
    (next: T) => setParams((current) => {
      const copy = new URLSearchParams(current);
      copy.set("tab", next);
      return copy;
    }, { replace: true }),
    [setParams],
  );
  return [tab, setTab];
}

export function useOrg(): Ctx {
  const ctx = React.useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside <OrgProvider> (mounted in pages/OrgDashboard/OrgDashboard.tsx).");
  return ctx;
}
