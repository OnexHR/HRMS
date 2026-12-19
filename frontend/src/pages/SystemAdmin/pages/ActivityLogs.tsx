import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity, AlertTriangle, Building2, CalendarDays,
  Download, FileText, RotateCcw, Settings2, ShieldCheck, UserRound, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ActivityEntry, AdminData } from "../systemAdminData";
import { AdminSelect, MetricCard, PageHeading, SearchBox } from "../components/shared";
import type { PageProps } from "../types";
import { dateLabel } from "../utils";

type ActivityCategory = "Organization" | "User" | "Announcement" | "Notification" | "System" | "Security";
type ActivityAction = "Created" | "Updated" | "Deleted" | "Approved" | "Rejected" | "Suspended" | "Restored" | "Published" | "Sent";
type TargetType = "Organization" | "User" | "Announcement" | "Notification" | "Settings";
type DateRange = "Today" | "Last 7 Days" | "Last 30 Days" | "Last 60 Days" | "Last 90 Days";

type ActivityRecord = {
  id: string;
  title: string;
  description: string;
  actor: "Platform Admin" | "System";
  actorRole: string;
  targetName: string;
  targetType: TargetType;
  targetId: string;
  category: ActivityCategory;
  actionType: ActivityAction;
  createdAt: string;
  previousValue?: string;
  newValue?: string;
  metadata: Record<string, string>;
};

const categoryOptions = ["", "Organization", "User", "Announcement", "Notification", "System", "Security"];
const actionOptions = ["", "Created", "Updated", "Deleted", "Approved", "Rejected", "Suspended", "Restored", "Published", "Sent"];
const targetTypeOptions = ["", "Organization", "User", "Announcement", "Notification", "Settings"];
const dateRangeDays: Partial<Record<DateRange, number>> = {
  "Last 7 Days": 7,
  "Last 30 Days": 30,
  "Last 60 Days": 60,
  "Last 90 Days": 90,
};

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sampleTime(daysBack: number, hour: number, minute = 15) {
  const date = new Date();
  date.setDate(date.getDate() - daysBack);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function sampleRecords(): ActivityRecord[] {
  return [
    {
      id: "ACT-734", title: "Organization registration submitted",
      description: "A new organization registration was received for platform review.",
      actor: "System", actorRole: "Automated system", targetName: "Northstar Technologies",
      targetType: "Organization", targetId: "REG-2026-1048", category: "Organization",
      actionType: "Created", createdAt: sampleTime(0, 9, 42),
      metadata: { "Registration status": "Pending Verification", "Source": "Organization registration" },
    },
    {
      id: "ACT-733", title: "Organization registration approved",
      description: "The organization registration passed review and was approved.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Copperline Design Studio",
      targetType: "Organization", targetId: "REG-2026-1043", category: "Organization",
      actionType: "Approved", createdAt: sampleTime(1, 14, 8),
      previousValue: "Under Review", newValue: "Approved",
      metadata: { "Review stage": "Registration review", "Decision": "Approved" },
    },
    {
      id: "ACT-732", title: "Organization registration rejected",
      description: "The registration was rejected after the submitted details were reviewed.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Meridian Retail Labs",
      targetType: "Organization", targetId: "REG-2026-1044", category: "Organization",
      actionType: "Rejected", createdAt: sampleTime(3, 11, 24),
      previousValue: "Under Review", newValue: "Rejected",
      metadata: { "Review stage": "Registration review", "Reason": "Registration information requires correction" },
    },
    {
      id: "ACT-731", title: "Organization suspended",
      description: "Workspace access was suspended by a Platform Administrator.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Meridian Retail Labs",
      targetType: "Organization", targetId: "ORG-0211", category: "Organization",
      actionType: "Suspended", createdAt: sampleTime(2, 16, 5),
      previousValue: "Active", newValue: "Suspended",
      metadata: { "Access scope": "Organization workspace", "Initiated by": "Platform Administrator" },
    },
    {
      id: "ACT-730", title: "Organization restored",
      description: "Workspace access was restored after an administrative review.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Evergreen Energy",
      targetType: "Organization", targetId: "ORG-0210", category: "Organization",
      actionType: "Restored", createdAt: sampleTime(5, 10, 36),
      previousValue: "Suspended", newValue: "Active",
      metadata: { "Access scope": "Organization workspace" },
    },
    {
      id: "ACT-729", title: "Organization details updated",
      description: "Organization profile details were updated from the platform directory.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Blue Peak Logistics",
      targetType: "Organization", targetId: "ORG-0214", category: "Organization",
      actionType: "Updated", createdAt: sampleTime(0, 12, 18),
      previousValue: "Region: North", newValue: "Region: North · Contact details verified",
      metadata: { "Updated section": "Organization profile", "Source": "Organization Management" },
    },
    {
      id: "ACT-728", title: "Organization Admin account created",
      description: "An Organization Admin account was created for the registered workspace.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Kabir Sethi",
      targetType: "User", targetId: "USR-9081", category: "User",
      actionType: "Created", createdAt: sampleTime(6, 13, 5),
      newValue: "Organization Admin · Active",
      metadata: { Organization: "Blue Peak Logistics", Email: "kabir@bluepeak.example" },
    },
    {
      id: "ACT-727", title: "Organization Admin access suspended",
      description: "Platform access for an Organization Admin account was suspended.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Rehan Ali",
      targetType: "User", targetId: "USR-9076", category: "Security",
      actionType: "Suspended", createdAt: sampleTime(4, 15, 54),
      previousValue: "Active", newValue: "Suspended",
      metadata: { Organization: "Meridian Retail Labs", Email: "rehan@meridian.example" },
    },
    {
      id: "ACT-726", title: "Organization Admin access restored",
      description: "Platform access for an Organization Admin account was restored.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Rehan Ali",
      targetType: "User", targetId: "USR-9076", category: "Security",
      actionType: "Restored", createdAt: sampleTime(2, 10, 12),
      previousValue: "Suspended", newValue: "Active",
      metadata: { Organization: "Meridian Retail Labs", Email: "rehan@meridian.example" },
    },
    {
      id: "ACT-725", title: "System announcement created",
      description: "A draft announcement was created for Organization Admins.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Quarterly platform update",
      targetType: "Announcement", targetId: "ANN-028", category: "Announcement",
      actionType: "Created", createdAt: sampleTime(3, 9, 20),
      newValue: "Draft",
      metadata: { Audience: "All organizations", Status: "Draft" },
    },
    {
      id: "ACT-724", title: "System announcement published",
      description: "A platform announcement was published to its selected audience.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Platform maintenance window",
      targetType: "Announcement", targetId: "ANN-032", category: "Announcement",
      actionType: "Published", createdAt: sampleTime(1, 10, 42),
      previousValue: "Draft", newValue: "Published",
      metadata: { Audience: "All organizations", Status: "Published" },
    },
    {
      id: "ACT-723", title: "Platform settings updated",
      description: "The default plan and platform support settings were updated.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Platform settings",
      targetType: "Settings", targetId: "SET-0001", category: "System",
      actionType: "Updated", createdAt: sampleTime(7, 12, 31),
      previousValue: "Default plan: Starter", newValue: "Default plan: Professional",
      metadata: { "Settings area": "Platform configuration", "Updated by": "Platform Administrator" },
    },
    {
      id: "ACT-722", title: "Failed login attempt",
      description: "A sign-in attempt for the Platform Administrator panel was unsuccessful.",
      actor: "System", actorRole: "Automated security monitor", targetName: "Platform Admin sign-in",
      targetType: "User", targetId: "ADM-0001", category: "Security",
      actionType: "Rejected", createdAt: sampleTime(0, 8, 17),
      metadata: { "Result": "Denied", "Reason": "Invalid credentials", "Access granted": "No" },
    },
    {
      id: "ACT-721", title: "Platform security settings changed",
      description: "Security settings for the Platform Administrator account were updated.",
      actor: "Platform Admin", actorRole: "Platform Administrator", targetName: "Platform Admin security settings",
      targetType: "Settings", targetId: "SEC-0001", category: "Security",
      actionType: "Updated", createdAt: sampleTime(8, 16, 2),
      previousValue: "Multi-factor authentication: Off", newValue: "Multi-factor authentication: On",
      metadata: { "Security area": "Account protection", "Access changes": "No privilege change" },
    },
  ];
}

function inferredAction(action: string): ActivityAction {
  const normalized = action.toLowerCase();
  if (/restor|reactivat|activat/.test(normalized)) return "Restored";
  if (/suspend|disable|deactivat/.test(normalized)) return "Suspended";
  if (/approv/.test(normalized)) return "Approved";
  if (/reject|fail|denied/.test(normalized)) return "Rejected";
  if (/publish/.test(normalized)) return "Published";
  if (/send|notif/.test(normalized)) return "Sent";
  if (/delete|remov/.test(normalized)) return "Deleted";
  if (/creat|add/.test(normalized)) return "Created";
  return "Updated";
}

function actorName(actor: string): ActivityRecord["actor"] {
  return actor.toLowerCase().includes("system") ? "System" : "Platform Admin";
}

function recordsFromSharedData(data: AdminData): ActivityRecord[] {
  const organizationAdmins = data.users.filter((user) => user.role === "Organization Admin");
  const recordsFromActivities = data.activities.flatMap((entry: ActivityEntry): ActivityRecord[] => {
    if (entry.category === "User" && !organizationAdmins.some((user) => user.name === entry.target || user.email === entry.target)) {
      return [];
    }
    const category: ActivityCategory = /login|password|security|access/.test(entry.action.toLowerCase())
      ? "Security"
      : /notif|complaint/.test(entry.action.toLowerCase())
        ? "Notification"
        : entry.category;
    const targetType: TargetType = entry.category === "Organization" ? "Organization"
      : entry.category === "Announcement" ? "Announcement"
        : entry.category === "User" ? "User"
          : /setting/.test(entry.target.toLowerCase()) ? "Settings"
            : category === "Notification" ? "Notification" : "Settings";
    const organization = data.organizations.find((item) => item.name === entry.target);
    const user = organizationAdmins.find((item) => item.name === entry.target || item.email === entry.target);
    const actionType = inferredAction(entry.action);
    return [{
      id: entry.id,
      title: entry.action,
      description: `${entry.action} · ${entry.target}`,
      actor: actorName(entry.actor),
      actorRole: actorName(entry.actor) === "System" ? "Automated system" : "Platform Administrator",
      targetName: entry.target,
      targetType,
      targetId: organization?.id ?? user?.id ?? entry.id,
      category,
      actionType,
      createdAt: entry.createdAt,
      metadata: { "Recorded by": entry.actor, "Source": "Platform activity sample" },
    }];
  });

  const announcementRecords: ActivityRecord[] = data.announcements.map((announcement) => ({
    id: `LOG-${announcement.id}`,
    title: announcement.status === "Published" ? "System announcement published" : "System announcement created",
    description: announcement.message,
    actor: "Platform Admin",
    actorRole: "Platform Administrator",
    targetName: announcement.title,
    targetType: "Announcement",
    targetId: announcement.id,
    category: "Announcement",
    actionType: announcement.status === "Published" ? "Published" : "Created",
    createdAt: announcement.createdAt,
    metadata: { Audience: announcement.audience, Status: announcement.status },
  }));
  const notificationRecords: ActivityRecord[] = data.notifications.map((notification) => ({
    id: `LOG-${notification.id}`,
    title: notification.title.toLowerCase().startsWith("complaint:")
      ? "Organization Admin complaint sent"
      : "Global notification sent",
    description: notification.message,
    actor: "Platform Admin",
    actorRole: "Platform Administrator",
    targetName: notification.audience,
    targetType: "Notification",
    targetId: notification.id,
    category: "Notification",
    actionType: "Sent",
    createdAt: notification.createdAt,
    metadata: {
      Channel: notification.channel,
      Status: notification.status,
      ...(notification.recipientEmail ? { "Recipient email": notification.recipientEmail } : {}),
    },
  }));
  return [...recordsFromActivities, ...announcementRecords, ...notificationRecords];
}

function dateTimeLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" }).format(date);
}

function csvCell(value: string) {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function SummaryCard({ label, value, helper, icon: Icon, tone }: {
  label: string;
  value: number;
  helper: string;
  icon: LucideIcon;
  tone: string;
}) {
  return <MetricCard label={label} value={value} helper={helper} icon={Icon} tone={tone} className="sa-activity-summary-card" />;
}

function ActivityDetailsModal({ record, onClose }: { record: ActivityRecord; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="sa-modal-backdrop sa-review-backdrop sa-activity-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="sa-modal sa-review-modal sa-activity-modal" role="dialog" aria-modal="true" aria-labelledby="sa-activity-modal-title">
        <header className="sa-modal-head sa-review-modal-head">
          <div>
            <span className="sa-eyebrow">PLATFORM AUDIT</span>
            <h2 id="sa-activity-modal-title">Activity details</h2>
          </div>
          <button type="button" className="sa-icon-button" aria-label="Close activity details" onClick={onClose}><X size={17} /></button>
        </header>
        <div className="sa-review-modal-body sa-activity-modal-content">
          <section className="sa-activity-detail-section">
            <h3><Activity size={16} />Event Information</h3>
            <DetailItem className="sa-activity-detail-title" label="Event title" value={record.title} />
            <DetailItem className="sa-activity-detail-description" label="Description" value={record.description} />
            <div className="sa-activity-detail-pair">
              <DetailItem label="Category" value={record.category} />
              <DetailItem label="Action type" value={record.actionType} />
            </div>
            <DetailItem className="sa-activity-detail-date" label="Event date and time" value={dateTimeLabel(record.createdAt)} />
          </section>
          <section className="sa-activity-detail-section">
            <h3><UserRound size={16} />Actor Information</h3>
            <DetailItem label="Actor name" value={record.actor} />
            <DetailItem label="Actor role" value={record.actorRole} />
          </section>
          <section className="sa-activity-detail-section">
            <h3><Building2 size={16} />Target Information</h3>
            <DetailItem className="sa-activity-detail-target-name" label="Target name" value={record.targetName} />
            <div className="sa-activity-detail-pair">
              <DetailItem label="Target type" value={record.targetType} />
              <DetailItem label="Target ID" value={record.targetId} />
            </div>
          </section>
          {(record.previousValue || record.newValue) && (
            <section className="sa-activity-detail-section">
              <h3><Settings2 size={16} />Change Details</h3>
              {record.previousValue && <DetailItem label="Previous value" value={record.previousValue} />}
              {record.newValue && <DetailItem label="New value" value={record.newValue} />}
            </section>
          )}
          <section className="sa-activity-detail-section">
            <h3><FileText size={16} />Additional Information</h3>
            {Object.entries(record.metadata).map(([label, value]) => <DetailItem key={label} label={label} value={value} />)}
            {!Object.keys(record.metadata).length && <p className="sa-activity-detail-empty">No additional metadata recorded.</p>}
          </section>
        </div>
      </section>
    </div>,
    document.body,
  );
}

function DetailItem({ label, value, className }: { label: string; value: string; className?: string }) {
  return <div className={`sa-activity-detail-item${className ? ` ${className}` : ""}`}><span>{label}</span><strong>{value || "—"}</strong></div>;
}

export default function ActivityLogs({ data }: PageProps) {
  const tableBodyRef = useRef<HTMLTableSectionElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [actionType, setActionType] = useState("");
  const [actor, setActor] = useState("");
  const [targetType, setTargetType] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | "">("");
  const [selectedRecord, setSelectedRecord] = useState<ActivityRecord | null>(null);

  const records = useMemo(() => {
    const seen = new Set<string>();
    return [...sampleRecords(), ...recordsFromSharedData(data)]
      .filter((record) => {
        if (seen.has(record.id)) return false;
        seen.add(record.id);
        return true;
      })
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  }, [data]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const todayKey = localDateKey(new Date());
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const fromDate = new Date(todayStart);
    const days = dateRange ? dateRangeDays[dateRange] : undefined;
    if (days) fromDate.setDate(fromDate.getDate() - (days - 1));
    return records.filter((record) => {
      const eventDate = new Date(record.createdAt);
      const eventDateKey = Number.isNaN(eventDate.getTime()) ? "" : localDateKey(eventDate);
      const searchMatch = !query || [
        record.title, record.description, record.actor, record.targetName, record.targetId,
      ].some((value) => value.toLowerCase().includes(query));
      const dateMatch = dateRange === "Today" ? eventDateKey === todayKey
        : days ? eventDate >= fromDate : true;
      return searchMatch
        && (!category || record.category === category)
        && (!actionType || record.actionType === actionType)
        && (!actor || record.actor === actor)
        && (!targetType || record.targetType === targetType)
        && dateMatch;
    });
  }, [records, search, category, actionType, actor, targetType, dateRange]);

  useLayoutEffect(() => {
    const body = tableBodyRef.current;
    if (!body) return;

    const updateScrollHeight = () => {
      const rows = [...body.rows].filter((row) => !row.querySelector("td[colspan]"));
      const visibleRows = rows.slice(0, 10);
      const height = visibleRows.length
        ? visibleRows.reduce((total, row) => total + row.getBoundingClientRect().height, 0)
        : 650;
      body.style.setProperty("--sa-activity-table-scroll-height", `${Math.ceil(height)}px`);
    };

    updateScrollHeight();
    window.addEventListener("resize", updateScrollHeight);
    return () => window.removeEventListener("resize", updateScrollHeight);
  }, [filtered]);

  const todayCount = useMemo(() => {
    const todayKey = localDateKey(new Date());
    return records.filter((record) => localDateKey(new Date(record.createdAt)) === todayKey).length;
  }, [records]);
  const organizationCount = records.filter((record) => record.targetType === "Organization").length;
  const securityCount = records.filter((record) => record.category === "Security").length;

  function changeFilter<T>(setter: (value: T) => void, value: T) {
    setter(value);
  }

  function resetFilters() {
    setSearch("");
    setCategory("");
    setActionType("");
    setActor("");
    setTargetType("");
    setDateRange("");
  }

  function exportCsv() {
    const headers = [
      "Event", "Description", "Actor", "Actor Role", "Target", "Target Type",
      "Target ID", "Category", "Action Type", "Date / Time", "Previous Value", "New Value", "Metadata",
    ];
    const lines = filtered.map((record) => [
      record.title, record.description, record.actor, record.actorRole,
      record.targetName, record.targetType, record.targetId, record.category, record.actionType,
      dateTimeLabel(record.createdAt), record.previousValue ?? "", record.newValue ?? "",
      Object.entries(record.metadata).map(([key, value]) => `${key}: ${value}`).join("; "),
    ]);
    const csv = [headers, ...lines].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "onexhr-activity-logs.csv";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <>
      <PageHeading className="sa-activity-page-heading" eyebrow="PLATFORM AUDIT" title="Activity Logs" description="Review and export System Admin activity history." icon={Activity} iconTone="green">
        <button className="sa-request-export-button sa-activity-export-button" onClick={exportCsv} type="button"><Download size={15} />Export CSV</button>
      </PageHeading>

      <section className="sa-metric-grid sa-activity-summary-grid" aria-label="Activity summary">
        <SummaryCard label="Total Events" value={records.length} helper="Platform audit sample" icon={Activity} tone="blue" />
        <SummaryCard label="Today's Events" value={todayCount} helper="Recorded today" icon={CalendarDays} tone="green" />
        <SummaryCard label="Organization Actions" value={organizationCount} helper="Workspace activity" icon={Building2} tone="orange" />
        <SummaryCard label="Security Events" value={securityCount} helper="Account protection" icon={ShieldCheck} tone="red" />
      </section>

      <section className="sa-panel sa-table-panel sa-activity-panel">
        <div className="sa-request-filter-panel sa-activity-filter-panel">
          <div className="sa-request-filter sa-activity-search-filter">
            <span>Search activity</span>
            <SearchBox value={search} onChange={(value) => changeFilter(setSearch, value)} placeholder="Search actor, event or target" />
          </div>
          <div className="sa-request-filter">
            <span>Category</span>
            <AdminSelect ariaLabel="Filter by activity category" value={category} onChange={(value) => changeFilter(setCategory, value)} options={categoryOptions.map((value) => ({ value, label: value || "All categories" }))} />
          </div>
          <div className="sa-request-filter">
            <span>Action</span>
            <AdminSelect ariaLabel="Filter by action type" value={actionType} onChange={(value) => changeFilter(setActionType, value)} options={actionOptions.map((value) => ({ value, label: value || "All actions" }))} />
          </div>
          <div className="sa-request-filter">
            <span>Actor</span>
            <AdminSelect ariaLabel="Filter by actor" value={actor} onChange={(value) => changeFilter(setActor, value)} options={["", "Platform Admin", "System"].map((value) => ({ value, label: value || "All actors" }))} />
          </div>
          <div className="sa-request-filter">
            <span>Target Type</span>
            <AdminSelect ariaLabel="Filter by target type" value={targetType} onChange={(value) => changeFilter(setTargetType, value)} options={targetTypeOptions.map((value) => ({ value, label: value || "All targets" }))} />
          </div>
          <div className="sa-request-filter">
            <span>Date Range</span>
            <AdminSelect
              ariaLabel="Filter by date range"
              value={dateRange}
              onChange={(value) => changeFilter(setDateRange, value as DateRange | "")}
              options={["", "Today", "Last 7 Days", "Last 30 Days", "Last 60 Days", "Last 90 Days"].map((value) => ({ value, label: value || "All dates" }))}
            />
          </div>
          <div className="sa-request-filter">
            <span>Actions</span>
            <button className="sa-request-reset" aria-label="Reset filters" type="button" onClick={resetFilters}><RotateCcw size={14} />Reset Filter</button>
          </div>
        </div>

        <div className="sa-table-wrap sa-activity-table-wrap">
          <table className="sa-table sa-activity-table">
            <thead>
              <tr><th><span>EVENT</span></th><th><span>ACTOR</span></th><th><span>TARGET</span></th><th><span>CATEGORY</span></th><th><span>ACTION</span></th><th><span>DATE / TIME</span></th><th><span>DETAILS</span></th></tr>
            </thead>
            <tbody ref={tableBodyRef}>
              {filtered.map((record) => (
                <tr key={record.id}>
                  <td data-label="Event">
                    <div className="sa-activity-event-cell">
                      <strong>{record.title}</strong>
                      <span>{record.description}</span>
                    </div>
                  </td>
                  <td data-label="Actor"><div className="sa-activity-actor-cell"><strong>{record.actor}</strong><span>{record.actorRole}</span></div></td>
                  <td data-label="Target"><div className="sa-activity-target-cell"><strong>{record.targetName}</strong><span>{record.targetType} · {record.targetId}</span></div></td>
                  <td data-label="Category"><span className={`sa-activity-category sa-activity-category-${record.category.toLowerCase()}`}>{record.category}</span></td>
                  <td data-label="Action"><span className={`sa-activity-action sa-activity-action-${record.actionType.toLowerCase()}`}>{record.actionType}</span></td>
                  <td data-label="Date / Time"><time dateTime={record.createdAt}>{dateLabel(record.createdAt)}<span>{new Date(record.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span></time></td>
                  <td data-label="Details"><button className="sa-secondary-button sa-small-button sa-request-review-button sa-activity-details-button" type="button" onClick={() => setSelectedRecord(record)}>View</button></td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td className="sa-table-empty sa-activity-empty" colSpan={7}>
                  <span><AlertTriangle size={18} />No matching activity records</span>
                  <small>Try changing your search or filters, or reset filters to view all events.</small>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {selectedRecord && <ActivityDetailsModal record={selectedRecord} onClose={() => setSelectedRecord(null)} />}
    </>
  );
}
