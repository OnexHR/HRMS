import { useMemo, useState, type FormEvent } from "react";
import type { ReactNode } from "react";
import {
  BadgeCheck, Ban, Bell, Building2, Eye, Mail, Pencil, Phone, Play, RotateCcw, Send, ShieldCheck, UserRound, Users, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ActivityEntry, GlobalNotification, PlatformUser } from "../systemAdminData";
import { AdminSelect, MetricCard, PageHeading, SearchBox, StatusBadge } from "../components/shared";
import type { PageProps } from "../types";
import { idFor, shortDate } from "../utils";
import { DesignationBadge } from "../../OrgDashboard/DesignationBadge";
import { getDesignationColorMap } from "../../OrgDashboard/designationUtils";
import { showGlobalToast } from "../../../components/toastEvents";

const PREDEFINED_DESIGNATIONS = [
  "Founder", "Co-Founder", "CEO", "Managing Director", "Director", "Chairman",
  "Owner", "Proprietor", "Partner", "Principal", "Trustee", "Other",
];

function fullDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export default function UserAdminManagement({ data, setData }: PageProps) {
  const [search, setSearch] = useState("");
  const [organizationFilter, setOrganizationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("name");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editDesignation, setEditDesignation] = useState("");
  const [pendingLifecycle, setPendingLifecycle] = useState<PlatformUser | null>(null);
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false);
  const [notificationType, setNotificationType] = useState<"Notification" | "Complaint">("Notification");
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationChannel, setNotificationChannel] = useState<GlobalNotification["channel"]>("Both");

  const admins = useMemo(
    () => data.users.filter((user) => user.role === "Organization Admin"),
    [data.users],
  );
  const designationColors = useMemo(
    () => getDesignationColorMap(admins.map((user) =>
      user.designation || data.requests.find((request) => request.organizationName === user.organization)?.authorizedRepresentative.designation || "Founder",
    )),
    [admins, data.requests],
  );

  const organizationFor = (name: string) => data.organizations.find((organization) => organization.name === name);
  const registrationFor = (name: string) => data.requests.find((request) => request.organizationName === name);

  const profileDefaults = (user: PlatformUser) => {
    const registration = registrationFor(user.organization);
    const organization = organizationFor(user.organization);
    return {
      ...user,
      designation: user.designation || registration?.authorizedRepresentative.designation || "Founder",
      phone: user.phone || registration?.authorizedRepresentative.mobileNumber || registration?.contactNumber || "—",
      createdAt: user.createdAt || registration?.createdAt || organization?.createdAt || new Date().toISOString(),
      primaryAdmin: user.primaryAdmin ?? true,
    };
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rows = admins.filter((user) => {
      const designation = user.designation || data.requests.find((request) => request.organizationName === user.organization)?.authorizedRepresentative.designation || "";
      const matchesQuery = !query || `${user.name} ${user.email} ${user.organization} ${designation}`.toLowerCase().includes(query);
      return matchesQuery
        && (!organizationFilter || user.organization === organizationFilter)
        && (!statusFilter || user.status === statusFilter);
    });
    return [...rows].sort((a, b) => {
      if (sort === "organization") return a.organization.localeCompare(b.organization);
      if (sort === "designation") {
        const aDesignation = a.designation || data.requests.find((request) => request.organizationName === a.organization)?.authorizedRepresentative.designation || "";
        const bDesignation = b.designation || data.requests.find((request) => request.organizationName === b.organization)?.authorizedRepresentative.designation || "";
        return aDesignation.localeCompare(bDesignation);
      }
      if (sort === "lastLogin") return Date.parse(b.lastLogin) - Date.parse(a.lastLogin);
      return a.name.localeCompare(b.name);
    });
  }, [admins, search, organizationFilter, statusFilter, sort, data.requests]);

  const selectedUser = selectedUserId ? admins.find((user) => user.id === selectedUserId) : undefined;
  const organizationsCovered = new Set(admins.map((user) => user.organization)).size;
  const organizations = [...new Set(admins.map((user) => user.organization))].sort();

  function resetFilters() {
    setSearch("");
    setOrganizationFilter("");
    setStatusFilter("");
    setSort("name");
  }

  function updateUser(updated: PlatformUser) {
    setData((current) => ({
      ...current,
      users: current.users.map((user) => user.id === updated.id ? updated : user),
    }));
  }

  function toggleStatus(user: PlatformUser) {
    updateUser({ ...user, status: user.status === "Active" ? "Suspended" : "Active" });
    setPendingLifecycle(null);
  }

  function beginEdit() {
    if (!selectedProfile) return;
    setEditDesignation(
      PREDEFINED_DESIGNATIONS.includes(selectedProfile.designation)
        ? selectedProfile.designation
        : "Other",
    );
    setEditing(true);
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUser) return;
    const form = new FormData(event.currentTarget);
    const predefinedDesignation = String(form.get("designation") || "");
    const customDesignation = String(form.get("customDesignation") || "").trim();
    updateUser({
      ...selectedUser,
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      designation: predefinedDesignation === "Other" ? customDesignation : predefinedDesignation,
    });
    setEditing(false);
  }

  function sendNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUser || !selectedProfile) return;
    const title = notificationTitle.trim();
    const message = notificationMessage.trim();
    if (!title || !message) return;

    const createdAt = new Date().toISOString();
    const notification: GlobalNotification = {
      id: idFor("NTF"),
      title: notificationType === "Complaint" ? `Complaint: ${title}` : title,
      message,
      audience: `${selectedProfile.name} — ${selectedProfile.email}`,
      recipientUserId: selectedUser.id,
      recipientEmail: selectedProfile.email,
      channel: notificationChannel,
      status: "Sent",
      createdAt,
    };
    const activity: ActivityEntry = {
      id: idFor("ACT"),
      actor: "Platform Admin",
      action: notificationType === "Complaint" ? "Complaint Sent" : "Organization Admin Notification Sent",
      target: selectedProfile.email,
      category: "User",
      createdAt,
    };
    setData((current) => ({
      ...current,
      notifications: [notification, ...current.notifications],
      activities: [activity, ...current.activities],
    }));
    setNotificationDialogOpen(false);
    setNotificationTitle("");
    setNotificationMessage("");
    setNotificationType("Notification");
    setNotificationChannel("Both");
    showGlobalToast(`${notificationType} recorded for ${selectedProfile.name} in notification history.`);
  }

  const selectedProfile = selectedUser ? profileDefaults(selectedUser) : null;

  return (
    <>
      <PageHeading eyebrow="PLATFORM DIRECTORY" title="User Admin Management" description="Manage Organization Admin accounts across registered organizations." icon={Users} iconTone="blue" />

      <section className="sa-metric-grid sa-mini-metrics">
        <MetricCard label="Total Org Admins" value={admins.length} helper="Organization admin accounts" icon={Users} tone="orange" />
        <MetricCard label="Active Admins" value={admins.filter((user) => user.status === "Active").length} helper="Currently enabled" icon={BadgeCheck} tone="green" />
        <MetricCard label="Suspended Admins" value={admins.filter((user) => user.status === "Suspended").length} helper="Access disabled" icon={X} tone="red" />
        <MetricCard label="Organizations Covered" value={organizationsCovered} helper="With organization admins" icon={Building2} tone="amber" />
      </section>

      <section className="sa-panel sa-table-panel">
        <div className="sa-table-toolbar sa-user-management-toolbar">
          <SearchBox value={search} onChange={setSearch} placeholder="Search admin, email, organization or designation" />
          <AdminSelect ariaLabel="Filter by organization" value={organizationFilter} onChange={setOrganizationFilter}
            options={[{ value: "", label: "All organizations" }, ...organizations.map((organization) => ({ value: organization, label: organization }))]} />
          <AdminSelect ariaLabel="Filter by account status" value={statusFilter} onChange={setStatusFilter}
            options={[{ value: "", label: "All statuses" }, { value: "Active", label: "Active" }, { value: "Suspended", label: "Suspended" }]} />
          <AdminSelect ariaLabel="Sort organization admins" value={sort} onChange={setSort}
            options={[
              { value: "name", label: "Sort: Name" },
              { value: "organization", label: "Sort: Organization" },
              { value: "designation", label: "Sort: Designation" },
              { value: "lastLogin", label: "Sort: Last login" },
            ]} />
          <button type="button" className="sa-request-reset sa-user-management-reset" aria-label="Reset filters" onClick={resetFilters} disabled={!search && !organizationFilter && !statusFilter && sort === "name"}><RotateCcw size={14} />Reset Filter</button>
        </div>
        <div className="sa-table-wrap">
          <table className="sa-table sa-user-management-table">
            <thead><tr><th>ADMIN</th><th>ORGANIZATION</th><th>DESIGNATION</th><th>OFFICIAL EMAIL</th><th>LAST LOGIN</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filtered.map((user) => {
                const designation = user.designation || registrationFor(user.organization)?.authorizedRepresentative.designation || "Founder";
                return (
                  <tr key={user.id}>
                    <td>
                      <div className="sa-user-admin-cell">
                        <span className="sa-user-avatar">{initials(user.name)}</span>
                        <div className="sa-table-primary">{user.name}</div>
                      </div>
                    </td>
                    <td>{user.organization}</td>
                    <td>{designation}</td>
                    <td>{user.email}</td>
                    <td>{shortDate(user.lastLogin)}</td>
                    <td><StatusBadge status={user.status} /></td>
                    <td>
                      <div className="sa-user-actions">
                        <button type="button" className="sa-icon-button sa-org-view-action" aria-label={`View ${user.name}`} title={`View ${user.name}`} onClick={() => { setSelectedUserId(user.id); setEditing(false); }}>
                          <Eye size={16} />
                        </button>
                        <button type="button" className={`sa-icon-button ${user.status === "Active" ? "sa-org-suspend-action" : "sa-org-activate-action"}`} aria-label={`${user.status === "Active" ? "Suspend" : "Restore"} ${user.name}`} title={`${user.status === "Active" ? "Suspend" : "Restore"} ${user.name}`} onClick={() => setPendingLifecycle(user)}>
                          {user.status === "Active" ? <Ban size={16} /> : <Play size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && <tr><td className="sa-table-empty" colSpan={7}>No Organization Admin accounts match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {selectedProfile && (
        <div className="sa-modal-backdrop sa-review-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedUserId(null);
        }}>
          <section
            className={`sa-user-profile-copy-modal${editing ? " is-editing" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sa-user-profile-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="sa-user-profile-copy-header">
              <div>
                <p>People · Profile</p>
                <h2 id="sa-user-profile-title">Organization Admin Profile</h2>
              </div>
              {editing ? (
                <button type="button" onClick={() => setEditing(false)} aria-label="Return to profile"><X size={18} /></button>
              ) : (
                <button type="button" onClick={() => setSelectedUserId(null)} aria-label="Close profile"><X size={18} /></button>
              )}
            </header>
            <div className="sa-user-profile-copy-body">
            {editing ? (
              <form className="sa-user-profile-copy-edit" onSubmit={saveEdit}>
                <div className="sa-user-profile-copy-edit-heading">
                  <div><span>Edit organization admin</span><h3>{selectedProfile.name}</h3></div>
                  <p>Update authorized profile details.</p>
                </div>
                <div className="sa-user-profile-copy-edit-grid">
                  <label><span>Full name</span><input name="name" defaultValue={selectedProfile.name} required /></label>
                  <label><span>Official email</span><input name="email" type="email" defaultValue={selectedProfile.email} required /></label>
                  <label><span>Contact number</span><input name="phone" defaultValue={selectedProfile.phone === "—" ? "" : selectedProfile.phone} /></label>
                  <label><span>Designation</span>
                    <AdminSelect
                      name="designation"
                      ariaLabel="Designation"
                      value={editDesignation}
                      options={PREDEFINED_DESIGNATIONS.map((designation) => ({ value: designation, label: designation }))}
                      onChange={setEditDesignation}
                    />
                  </label>
                  <label className="is-wide"><span>Custom designation</span><input name="customDesignation" defaultValue={!PREDEFINED_DESIGNATIONS.includes(selectedProfile.designation) ? selectedProfile.designation : ""} /></label>
                </div>
                <div className="sa-user-profile-copy-edit-actions">
                  <button type="button" className="sa-secondary-button" onClick={() => setEditing(false)}>Cancel</button>
                  <button type="submit" className="sa-primary-button"><Pencil size={14} />Save details</button>
                </div>
              </form>
            ) : (
              <div className="sa-user-profile-copy-grid">
                <aside className="sa-user-profile-copy-left">
                  <span className="sa-user-profile-copy-avatar">{initials(selectedProfile.name)}</span>
                  <h3>{selectedProfile.name}</h3>
                  <div className="sa-user-profile-copy-designation">
                    <DesignationBadge
                      designation={selectedProfile.designation}
                      customColor={designationColors.get(selectedProfile.designation)}
                      compactText
                    />
                  </div>
                  <span className="sa-user-profile-copy-department">{selectedProfile.organization}</span>
                  <StatusBadge status={selectedProfile.status} />
                  <div className="sa-user-profile-copy-contact">
                    <p><Mail size={14} /><span>{selectedProfile.email}</span></p>
                    <p><Phone size={14} /><span>{selectedProfile.phone || "—"}</span></p>
                  </div>
                </aside>
                <div className="sa-user-profile-copy-right">
                  <div className="sa-user-profile-copy-stats">
                    <div><i /><strong>{organizationFor(selectedProfile.organization)?.id || "—"}</strong><span>Org ID</span></div>
                    <div><i /><strong>{organizationFor(selectedProfile.organization)?.createdAt ? shortDate(organizationFor(selectedProfile.organization)!.createdAt) : "—"}</strong><span>Join date</span></div>
                    <div><i /><strong>{selectedProfile.designation}</strong><span>Designation</span></div>
                    <div><i /><strong>{organizationFor(selectedProfile.organization)?.users ?? "—"}</strong><span>People</span></div>
                  </div>
                  <div className="sa-user-profile-copy-sections">
                    <ProfileSection title="Personal Information" icon={UserRound}>
                      <ProfileDetail label="Full Name" value={selectedProfile.name} />
                      <ProfileDetail label="Designation" value={selectedProfile.designation} />
                      <ProfileDetail label="Official Email" value={selectedProfile.email} />
                      <ProfileDetail label="Contact Number" value={selectedProfile.phone || "—"} />
                      <ProfileDetail label="Role" value="Organization Admin" />
                      <ProfileDetail label="Primary Admin" value={selectedProfile.primaryAdmin ? "Yes" : "No"} />
                      <ProfileDetail label="Reporting to" value="Platform Administrator" />
                      <ProfileDetail label="Gender" value="—" />
                      <ProfileDetail label="Date of Birth" value="—" />
                      <ProfileDetail label="Address" value={registrationFor(selectedProfile.organization)?.registeredAddress || "—"} wide />
                    </ProfileSection>
                    <ProfileSection title="Organization Information" icon={Building2}>
                      <ProfileDetail label="Organization" value={selectedProfile.organization} />
                      <ProfileDetail label="Organization ID" value={organizationFor(selectedProfile.organization)?.id || "—"} />
                      <ProfileDetail label="Organization Type" value={registrationFor(selectedProfile.organization)?.organizationType || "—"} />
                      <ProfileDetail label="Industry" value={registrationFor(selectedProfile.organization)?.industry || "—"} />
                      <ProfileDetail label="Registered Address" value={registrationFor(selectedProfile.organization)?.registeredAddress || "—"} wide />
                      <ProfileDetail label="Website" value={registrationFor(selectedProfile.organization)?.website || "—"} wide />
                      <ProfileDetail label="People in Organization" value={String(organizationFor(selectedProfile.organization)?.users ?? "—")} />
                      <ProfileDetail label="Organization Status" value={organizationFor(selectedProfile.organization)?.status || "—"} />
                    </ProfileSection>
                    <ProfileSection title="Account Information" icon={ShieldCheck}>
                      <ProfileDetail label="Account Status" value={selectedProfile.status} />
                      <ProfileDetail label="Account Created" value={fullDate(selectedProfile.createdAt)} />
                      <ProfileDetail label="Last Login" value={fullDate(selectedProfile.lastLogin)} />
                    </ProfileSection>
                    <ProfileSection title="Platform Access" icon={BadgeCheck}>
                      <ProfileDetail label="Role" value="Organization Admin" />
                      <ProfileDetail label="Workspace Status" value={organizationFor(selectedProfile.organization)?.status || "Active"} />
                      <ProfileDetail label="Account Activity" value={`${selectedProfile.status === "Active" ? "Enabled" : "Suspended"} · last login ${shortDate(selectedProfile.lastLogin)}`} wide />
                    </ProfileSection>
                  </div>
                </div>
              </div>
            )}
            </div>
            {!editing && (
              <footer className="sa-user-profile-copy-footer">
                <button type="button" className="sa-primary-button sa-user-profile-notify-button" onClick={() => setNotificationDialogOpen(true)}>
                  <Bell size={14} />Send complaint / notification
                </button>
                <button type="button" className="sa-secondary-button" onClick={beginEdit}><Pencil size={14} />Edit Details</button>
                <button type="button" className={selectedProfile.status === "Active" ? "sa-danger-button" : "sa-primary-button"} onClick={() => setPendingLifecycle(selectedProfile)}>
                  {selectedProfile.status === "Active" ? "Suspend Account" : "Restore Account"}
                </button>
              </footer>
            )}
          </section>
        </div>
      )}

      {notificationDialogOpen && selectedProfile && (
        <div
          className="sa-action-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setNotificationDialogOpen(false);
          }}
        >
          <section className="sa-action-dialog sa-fixed-action-dialog" role="dialog" aria-modal="true" aria-labelledby="sa-user-notification-title">
            <header>
              <div>
                <span className="sa-eyebrow">ORGANIZATION ADMIN ACTION</span>
                <h3 id="sa-user-notification-title">Send complaint / notification</h3>
              </div>
              <button type="button" className="sa-icon-button" onClick={() => setNotificationDialogOpen(false)} aria-label="Close message dialog"><X size={16} /></button>
            </header>
            <form onSubmit={sendNotification}>
              <p className="sa-notice sa-notice-info">
                This message is recorded in local notification history for {selectedProfile.name} ({selectedProfile.email}); no live email or in-app alert is sent.
              </p>
              <div className="sa-form-grid">
                <AdminSelect
                  name="notification-type"
                  value={notificationType}
                  options={[
                    { value: "Notification", label: "General notification" },
                    { value: "Complaint", label: "Complaint / concern" },
                  ]}
                  onChange={(value) => setNotificationType(value === "Complaint" ? "Complaint" : "Notification")}
                  ariaLabel="Message type"
                />
                <AdminSelect
                  name="notification-channel"
                  value={notificationChannel}
                  options={[
                    { value: "Both", label: "In-app and email" },
                    { value: "In-app", label: "In-app only" },
                    { value: "Email", label: "Email only" },
                  ]}
                  onChange={(value) => setNotificationChannel(
                    value === "Email" || value === "In-app" ? value : "Both",
                  )}
                  ariaLabel="Delivery channel"
                />
              </div>
              <label className="sa-dialog-field">
                <span>Subject</span>
                <input
                  value={notificationTitle}
                  onChange={(event) => setNotificationTitle(event.target.value)}
                  required
                  maxLength={120}
                  placeholder={notificationType === "Complaint" ? "Describe the concern" : "Notification subject"}
                />
              </label>
              <label className="sa-dialog-field">
                <span>Message</span>
                <textarea
                  value={notificationMessage}
                  onChange={(event) => setNotificationMessage(event.target.value)}
                  required
                  rows={4}
                  placeholder="Write the message for this Organization Admin."
                />
              </label>
              <footer>
                <button type="button" className="sa-secondary-button" onClick={() => setNotificationDialogOpen(false)}>Cancel</button>
                <button type="submit" className="sa-primary-button" disabled={!notificationTitle.trim() || !notificationMessage.trim()}>
                  <Send size={14} />Send message
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {pendingLifecycle && (
        <div
          className="sa-action-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingLifecycle(null);
          }}
        >
          <section className="sa-action-dialog" role="alertdialog" aria-modal="true">
            <header>
              <div>
                <span className="sa-eyebrow">ACCOUNT ACTION</span>
                <h3>{pendingLifecycle.status === "Active" ? "Suspend account?" : "Restore account?"}</h3>
              </div>
              <button className="sa-icon-button" onClick={() => setPendingLifecycle(null)} aria-label="Close confirmation" type="button"><X size={16} /></button>
            </header>
            <div className="sa-action-confirm-content"><p>{pendingLifecycle.status === "Active"
              ? <>Suspend <strong>{pendingLifecycle.name}</strong>? The Organization Admin account will be disabled.</>
              : <>Restore <strong>{pendingLifecycle.name}</strong>? The Organization Admin account will be enabled.</>}</p></div>
            <footer>
              <button type="button" className="sa-secondary-button sa-lifecycle-confirm-button" onClick={() => setPendingLifecycle(null)}>Cancel</button>
              <button type="button" className={`${pendingLifecycle.status === "Active" ? "sa-danger-button" : "sa-primary-button"} sa-lifecycle-confirm-button`} onClick={() => toggleStatus(pendingLifecycle)}>
                {pendingLifecycle.status === "Active" ? "Suspend" : "Restore"}
              </button>
            </footer>
          </section>
        </div>
      )}

    </>
  );
}

function ProfileSection({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="sa-user-profile-copy-section">
      <h4><Icon size={16} />{title}</h4>
      <dl>{children}</dl>
    </section>
  );
}

function ProfileDetail({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "is-wide" : undefined}>
      <dt>{label}</dt>
      <dd title={value}>{value}</dd>
    </div>
  );
}
