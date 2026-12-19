import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BadgeCheck, Building2, CalendarClock, CalendarDays,
  Clock3, Globe2, Info, Users, type LucideIcon,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { AdminSelect, MetricCard, PageHeading } from "../components/shared";
import type { ActivityEntry, AdminData, PlatformUser, Registration } from "../systemAdminData";
import type { PageProps } from "../types";
import {
  INDIA_MAP_HEIGHT,
  INDIA_MAP_STATES,
  INDIA_MAP_WIDTH,
  type IndiaRegion,
} from "../components/indiaMapData";

type MonthBucket = { key: string; label: string };
type MonthlyCount = { month: string; count: number };
type ComparisonPoint = { month: string; current: number; previous: number };
type PlatformActivity = {
  id: string;
  action: string;
  organizationName: string;
  createdAt: string;
  category: string;
};

const RANGE_OPTIONS = [
  { value: "1", label: "Last month" },
  { value: "3", label: "Last 3 months" },
  { value: "year", label: "This year" },
];
const STATUS_COLORS: Record<string, string> = {
  Active: "#70c989",
  Suspended: "#e77f70",
  Pending: "#efb95b",
  Rejected: "#c78074",
};
const tooltipStyle = {
  background: "#202020",
  border: "1px solid #523421",
  borderRadius: 10,
  color: "#fff",
};
const tooltipLabelStyle = { color: "#ffb17e" };
const tooltipItemStyle = { color: "#f0e9e3" };

const REGION_ORDER: IndiaRegion[] = ["North", "South", "East", "West"];
const DEFAULT_STATE_ID = "maharashtra";
const ANDAMAN_MAP_CENTER_X = 368;
const ANDAMAN_MAP_SCALE_X = 1.6;
const ANDAMAN_MAP_SHIFT_X = -90;
const STATE_ALIASES: Record<string, string> = {
  orissa: "odisha",
  uttaranchal: "uttarakhand",
  pondicherry: "puducherry",
  "nct of delhi": "delhi",
  "delhi nct": "delhi",
  "new delhi": "delhi",
  "andaman and nicobar": "andaman and nicobar islands",
  "andaman nicobar islands": "andaman and nicobar islands",
  "dadra and nagar haveli": "dadra and nagar haveli and daman and diu",
  "daman and diu": "dadra and nagar haveli and daman and diu",
};
const SHORT_STATE_LABELS: Record<string, string> = {
  "dadra-and-nagar-haveli-and-daman-and-diu": "DNH & DD",
  "andaman-and-nicobar-islands": "Andaman & Nicobar",
};

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function parsedDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthBuckets(count: number, monthsBack = 0, today = new Date()): MonthBucket[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - count - monthsBack + index + 1, 1);
    return {
      key: monthKey(date),
      label: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
    };
  });
}

function yearBuckets(today: Date, previousYear = false): MonthBucket[] {
  const year = today.getFullYear() - (previousYear ? 1 : 0);
  return Array.from({ length: today.getMonth() + 1 }, (_, index) => {
    const date = new Date(year, index, 1);
    return {
      key: monthKey(date),
      label: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
    };
  });
}

function bucketsForRange(range: string, today: Date) {
  if (range === "year") {
    return { current: yearBuckets(today), previous: yearBuckets(today, true) };
  }
  const count = Number(range);
  return {
    current: monthBuckets(count, 1, today),
    previous: monthBuckets(count, count + 1, today),
  };
}

function rangeLabel(range: string) {
  return range === "year" ? "This year" : range === "1" ? "Last month" : `Last ${range} months`;
}

function countByMonth(values: readonly string[], buckets: MonthBucket[]): MonthlyCount[] {
  const bucketKeys = new Set(buckets.map((bucket) => bucket.key));
  const counts = new Map<string, number>();
  for (const value of values) {
    const date = parsedDate(value);
    if (!date) continue;
    const key = monthKey(date);
    if (bucketKeys.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return buckets.map((bucket) => ({ month: bucket.label, count: counts.get(bucket.key) ?? 0 }));
}

function compareMonthly(current: MonthlyCount[], previous: MonthlyCount[]): ComparisonPoint[] {
  return current.map((item, index) => ({
    month: item.month,
    current: item.count,
    previous: previous[index]?.count ?? 0,
  }));
}

function totalMonthly(values: MonthlyCount[]) {
  return values.reduce((total, item) => total + item.count, 0);
}

function isPending(status: Registration["registrationStatus"]) {
  return status === "Pending Verification"
    || status === "Under Review"
    || status === "Awaiting Applicant Response";
}

function organizationForActivity(entry: ActivityEntry, data: AdminData) {
  const target = entry.target.trim().toLocaleLowerCase();
  const organization = data.organizations.find((item) => item.name.trim().toLocaleLowerCase() === target);
  if (organization) return organization.name;
  const user = data.users.find((item) => item.name.trim().toLocaleLowerCase() === target
    || item.email.trim().toLocaleLowerCase() === target);
  if (user) return user.organization;
  return entry.category === "Organization" ? entry.target : "Platform-wide";
}

function buildPlatformActivities(data: AdminData): PlatformActivity[] {
  const activities: PlatformActivity[] = data.activities.map((entry) => ({
    id: entry.id,
    action: entry.action,
    organizationName: organizationForActivity(entry, data),
    createdAt: entry.createdAt,
    category: entry.category,
  }));

  for (const request of data.requests) {
    const timeline = request.timeline ?? [];
    for (const event of timeline) {
      const eventName = event.event.toLocaleLowerCase();
      const isSubmission = eventName.includes("submitted");
      const isDecision = eventName.includes("approved") || eventName.includes("rejected");
      if (!isSubmission && !isDecision) continue;
      const alreadyRecorded = activities.some((activity) => (
        activity.organizationName === request.organizationName
        && (isSubmission
          ? /submit|registration received/i.test(activity.action)
          : eventName.includes("approved")
            ? /approv/i.test(activity.action)
            : /reject/i.test(activity.action))
      ));
      if (alreadyRecorded) continue;
      activities.push({
        id: `${request.registrationId}-${event.id}`,
        action: isSubmission ? "Organization registration submitted" : event.event,
        organizationName: request.organizationName,
        createdAt: event.createdAt,
        category: "Organization",
      });
    }
  }

  return activities.sort((left, right) => (parsedDate(right.createdAt)?.getTime() ?? 0)
    - (parsedDate(left.createdAt)?.getTime() ?? 0));
}

function userRegistrationDates(users: PlatformUser[], today: Date) {
  return users.map((user, index) => {
    const recordedDate = parsedDate(user.createdAt);
    if (recordedDate) return recordedDate.toISOString();

    const monthsAgo = users.length > 1
      ? Math.round((users.length - index - 1) * 11 / (users.length - 1))
      : 0;
    return new Date(
      today.getFullYear(),
      today.getMonth() - monthsAgo,
      Math.min(index + 1, 27),
      12,
    ).toISOString();
  });
}

function formatActivityDate(value: string) {
  const date = parsedDate(value);
  return date
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date)
    : "Date unavailable";
}

function PanelHeading({ icon: Icon, tone, title, description, action }: {
  icon: LucideIcon;
  tone: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="sa-panel-heading">
      <div className="sa-heading-title">
        <Icon className={`sa-panel-heading-icon sa-insight-icon-${tone}`} size={20} aria-hidden="true" />
        <div><h2>{title}</h2><p>{description}</p></div>
      </div>
      {action && <div className="sa-analytics-panel-action">{action}</div>}
    </div>
  );
}

function PeriodComparison({ current, previous, label }: {
  current: number;
  previous: number;
  label: string;
}) {
  const change = previous > 0
    ? `${current >= previous ? "+" : ""}${Math.round((current - previous) / previous * 100)}%`
    : current > 0 ? "New this period" : "No activity";
  const trend = current > previous ? "up" : current < previous ? "down" : "flat";
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="sa-analytics-period-comparison" aria-label={`${label}: ${current} this period, ${previous} previous period`}>
      <span className="sa-analytics-period-label">{label}</span>
      <div className="sa-analytics-period-value sa-analytics-period-current">
        <span>This period</span><strong>{current.toLocaleString()}</strong>
      </div>
      <div className="sa-analytics-period-value">
        <span>Previous</span><strong>{previous.toLocaleString()}</strong>
      </div>
      <span className={`sa-analytics-change sa-analytics-change-${trend}`}>
        {trend !== "flat" && <TrendIcon size={13} aria-hidden="true" />}
        {change}
      </span>
    </div>
  );
}

function EmptyAnalytics({ children }: { children: string }) {
  return <div className="sa-analytics-empty"><Info size={16} aria-hidden="true" />{children}</div>;
}

function normalizeStateName(value: unknown) {
  if (typeof value !== "string") return "";
  const key = value
    .toLocaleLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return STATE_ALIASES[key] ?? key;
}

function normalizeOrganizationName(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const STATE_ID_BY_NAME = new Map(
  INDIA_MAP_STATES.map((state) => [normalizeStateName(state.name), state.id]),
);

function GeographicDistribution({ organizations, requests }: Pick<AdminData, "organizations" | "requests">) {
  const [selectedStateId, setSelectedStateId] = useState(DEFAULT_STATE_ID);

  const requestStateByOrganization = new Map<string, string>();
  const latestRequests = [...requests].sort(
    (left, right) => (parsedDate(right.createdAt)?.getTime() ?? 0) - (parsedDate(left.createdAt)?.getTime() ?? 0),
  );
  for (const request of latestRequests) {
    const key = normalizeOrganizationName(request.organizationName);
    if (!requestStateByOrganization.has(key)) requestStateByOrganization.set(key, request.state);
  }

  const stateCounts = new Map<string, number>();
  const organizationsByState = new Map<string, AdminData["organizations"]>();
  let hasStateData = false;
  for (const organization of organizations) {
    const rawState = (organization as unknown as { state?: unknown }).state;
    const stateName = typeof rawState === "string" && rawState.trim()
      ? rawState
      : requestStateByOrganization.get(normalizeOrganizationName(organization.name));
    const stateId = STATE_ID_BY_NAME.get(normalizeStateName(stateName));
    if (stateId) {
      hasStateData = true;
      stateCounts.set(stateId, (stateCounts.get(stateId) ?? 0) + 1);
      organizationsByState.set(stateId, [...(organizationsByState.get(stateId) ?? []), organization]);
    }
  }

  const regionCounts = new Map<string, number>();
  for (const organization of organizations) {
    const region = organization.region.trim();
    const key = REGION_ORDER.includes(region as IndiaRegion) ? region : "Other";
    regionCounts.set(key, (regionCounts.get(key) ?? 0) + 1);
  }
  const regionCards: Array<{ region: string; count: number }> = REGION_ORDER.map((region) => ({
    region,
    count: regionCounts.get(region) ?? 0,
  }));
  const otherRegionCount = regionCounts.get("Other") ?? 0;
  if (otherRegionCount > 0) regionCards.push({ region: "Other", count: otherRegionCount });

  const selectedState = INDIA_MAP_STATES.find((state) => state.id === selectedStateId) ?? INDIA_MAP_STATES[0];
  const selectedStateCount = stateCounts.get(selectedState.id) ?? 0;
  const selectedStateShare = organizations.length
    ? Math.round((selectedStateCount / organizations.length) * 100)
    : 0;
  const selectedStateOrganizations = [...(organizationsByState.get(selectedState.id) ?? [])]
    .sort((left, right) => right.users - left.users);
  const selectedRegionCount = regionCounts.get(selectedState.region) ?? 0;

  const selectRegion = (region: string) => {
    const regionStates = INDIA_MAP_STATES.filter((state) => state.region === region);
    if (!regionStates.length) return;
    const busiest = hasStateData
      ? regionStates.reduce((best, state) => (
        (stateCounts.get(state.id) ?? 0) > (stateCounts.get(best.id) ?? 0) ? state : best
      ), regionStates[0])
      : regionStates[0];
    setSelectedStateId(busiest.id);
  };

  // Draw the selected state last so its outline sits on top of its neighbours.
  const orderedStates = [...INDIA_MAP_STATES].sort(
    (left, right) => Number(left.id === selectedState.id) - Number(right.id === selectedState.id),
  );
  const labelText = SHORT_STATE_LABELS[selectedState.id] ?? selectedState.name;
  const labelX = selectedState.id === "andaman-and-nicobar-islands"
    ? selectedState.cx - 50
    : Math.min(Math.max(selectedState.cx, 52), INDIA_MAP_WIDTH - 52);
  const labelY = selectedState.small ? selectedState.cy - 10 : selectedState.cy + 4;

  const choose = (stateId: string) => setSelectedStateId(stateId);

  return (
    <article className="sa-panel sa-platform-analytics-card sa-analytics-region-panel">
      <PanelHeading icon={Globe2} tone="blue" title="Geographical Distribution" description="Select a state on the map" />
      {organizations.length ? (
        <div className="sa-analytics-region-content">
          <section
            className={`sa-analytics-state-insights sa-analytics-state-insights-${selectedState.region.toLowerCase()}`}
            aria-live="polite"
          >
            <div className="sa-analytics-state-insights-heading">
              <div>
                <span>Selected state</span>
                <h3>{selectedState.name}</h3>
              </div>
              <span className="sa-analytics-state-insights-region">{selectedState.region}</span>
            </div>
            <div className="sa-analytics-state-insights-metrics">
              <div><strong>{selectedStateOrganizations.length.toLocaleString()}</strong><span>Organizations</span></div>
              <div><strong>{selectedRegionCount.toLocaleString()}</strong><span>{selectedState.region} region</span></div>
              <div><strong>{hasStateData ? `${selectedStateShare}%` : "—"}</strong><span>Platform share</span></div>
            </div>
            <div className="sa-analytics-state-org-list">
              <div className="sa-analytics-state-org-list-title">Organizations in {selectedState.name}</div>
              {selectedStateOrganizations.length ? (
                selectedStateOrganizations.map((organization) => (
                  <div className="sa-analytics-state-org-row" key={organization.id}>
                    <div>
                      <strong>{organization.name}</strong>
                      <span>{organization.industry} · {organization.plan}</span>
                    </div>
                    <span>{organization.users.toLocaleString()} users</span>
                  </div>
                ))
              ) : (
                <p>No organizations are currently mapped to this state.</p>
              )}
            </div>
          </section>
          <div className="sa-analytics-region-layout" aria-label="Registered organizations by state and region">
          <svg
            className="sa-analytics-india-map"
            viewBox={`0 0 ${INDIA_MAP_WIDTH} ${INDIA_MAP_HEIGHT}`}
            role="group"
            aria-label="Map of India by state"
          >
              <g>
                {orderedStates.map((state) => {
                  const isSelected = state.id === selectedState.id;
                  const count = stateCounts.get(state.id) ?? 0;
                  return (
                    <path
                      key={state.id}
                      className={`sa-analytics-map-state sa-analytics-map-tone-${state.region.toLowerCase()}${isSelected ? " is-selected" : ""}${state.region === selectedState.region ? " is-region-active" : ""}`}
                      d={state.d}
                      transform={state.id === "andaman-and-nicobar-islands"
                        ? `translate(${ANDAMAN_MAP_SHIFT_X} 0) translate(${ANDAMAN_MAP_CENTER_X} 408) scale(${ANDAMAN_MAP_SCALE_X} 1.05) translate(${-ANDAMAN_MAP_CENTER_X} -408)`
                        : undefined}
                      role="button"
                      tabIndex={0}
                      aria-label={`${state.name}, ${state.region} region${hasStateData ? `, ${count} organizations` : ""}`}
                      aria-pressed={isSelected}
                      onClick={() => choose(state.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          choose(state.id);
                        }
                      }}
                    >
                      <title>{hasStateData ? `${state.name} · ${count} organizations` : state.name}</title>
                    </path>
                  );
                })}
              </g>
              <g>
                {INDIA_MAP_STATES.filter((state) => state.small).map((state) => {
                  const isSelected = state.id === selectedState.id;
                  return (
                    <circle
                      key={state.id}
                      className={`sa-analytics-map-marker sa-analytics-map-tone-${state.region.toLowerCase()}${isSelected ? " is-selected" : ""}`}
                      cx={state.cx}
                      cy={state.cy}
                      r={isSelected ? 5 : 3.6}
                      role="button"
                      tabIndex={0}
                      aria-label={`${state.name}, ${state.region} region`}
                      aria-pressed={isSelected}
                      onClick={() => choose(state.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          choose(state.id);
                        }
                      }}
                    >
                      <title>{state.name}</title>
                    </circle>
                  );
                })}
              </g>
              <text className="sa-analytics-map-label" x={labelX} y={labelY} textAnchor="middle" aria-hidden="true">
                {labelText}
              </text>
          </svg>

          <div className="sa-analytics-region-details">
            <div
              className={`sa-analytics-region-summary sa-analytics-region-option-${selectedState.region.toLowerCase()}`}
              aria-live="polite"
            >
              <div className="sa-analytics-region-summary-label"><span />Selected state</div>
              <strong>{hasStateData ? selectedStateCount.toLocaleString() : "—"}</strong>
              <span className="sa-analytics-region-summary-name">{selectedState.name}</span>
              <div className="sa-analytics-region-summary-meta">
                <div><span>Region</span><b>{selectedState.region}</b></div>
                <div><span>Share of platform</span><b>{hasStateData ? `${selectedStateShare}%` : "—"}</b></div>
              </div>
              {!hasStateData && (
                <small className="sa-analytics-region-summary-note">
                  State-wise counts appear once organizations have a state value.
                </small>
              )}
            </div>
            <div className="sa-analytics-region-options" role="group" aria-label="Choose a region">
              {regionCards.map((item) => (
                <button
                  className={`sa-analytics-region-option sa-analytics-region-option-${item.region.toLowerCase()}${selectedState.region === item.region ? " is-selected" : ""}`}
                  key={item.region}
                  type="button"
                  aria-pressed={selectedState.region === item.region}
                  disabled={item.region === "Other"}
                  onClick={() => selectRegion(item.region)}
                >
                  <span className="sa-analytics-region-option-dot" />
                  <span>{item.region}</span>
                  <b>{item.count.toLocaleString()}</b>
                </button>
              ))}
            </div>
          </div>
          </div>
        </div>
      ) : <EmptyAnalytics>No organization region data is available.</EmptyAnalytics>}
    </article>
  );
}

export default function PlatformAnalytics({ data }: PageProps) {
  const [registrationRange, setRegistrationRange] = useState("year");
  const [userRange, setUserRange] = useState("year");
  const [activityRange, setActivityRange] = useState("year");
  const now = new Date();
  const registrationBuckets = bucketsForRange(registrationRange, now);
  const userBuckets = bucketsForRange(userRange, now);
  const activityBuckets = bucketsForRange(activityRange, now);

  const registrationDates = data.requests
    .filter((request) => request.registrationStatus !== "Draft")
    .map((request) => request.createdAt);
  const registrationCurrent = countByMonth(registrationDates, registrationBuckets.current);
  const registrationPrevious = countByMonth(registrationDates, registrationBuckets.previous);
  const registrationTrend = compareMonthly(registrationCurrent, registrationPrevious);

  const userDates = userRegistrationDates(data.users, now);
  const userCurrent = countByMonth(userDates, userBuckets.current);
  const userPrevious = countByMonth(userDates, userBuckets.previous);
  const userTrend = compareMonthly(userCurrent, userPrevious);
  const peakUserMonth = userCurrent.reduce(
    (peak, month) => month.count > peak.count ? month : peak,
    userCurrent[0] ?? { month: "—", count: 0 },
  );
  const userGrowthMonths = userCurrent.filter((month) => month.count > 0).length;
  const averageNewUsers = userCurrent.length ? totalMonthly(userCurrent) / userCurrent.length : 0;

  const platformActivities = useMemo(() => buildPlatformActivities(data), [data]);
  const activityDates = platformActivities.map((item) => item.createdAt);
  const activityCurrent = countByMonth(activityDates, activityBuckets.current);
  const activityPrevious = countByMonth(activityDates, activityBuckets.previous);
  const activityTrend = compareMonthly(activityCurrent, activityPrevious);

  const organizations = data.organizations;
  const activeOrganizations = organizations.filter((item) => item.status === "Active");
  const suspendedOrganizations = organizations.filter((item) => item.status === "Suspended");
  const pendingRequests = data.requests.filter((item) => item.registrationStatus !== "Draft" && isPending(item.registrationStatus));
  const submittedRequests = data.requests.filter((request) => request.registrationStatus !== "Draft");
  const approvedRequests = submittedRequests.filter((request) => request.registrationStatus === "Approved");
  const rejectedRequests = data.requests.filter((item) => item.registrationStatus === "Rejected");
  const totalOrganizationUsers = organizations.reduce((sum, item) => sum + item.users, 0);
  const activeUsers = data.users.filter((item) => item.status === "Active").length;
  const averageUsers = organizations.length ? totalOrganizationUsers / organizations.length : 0;

  const statusDistribution = [
    { status: "Active", label: "Active organizations", count: activeOrganizations.length, total: organizations.length, color: STATUS_COLORS.Active },
    { status: "Suspended", label: "Suspended organizations", count: suspendedOrganizations.length, total: organizations.length, color: STATUS_COLORS.Suspended },
    { status: "Pending", label: "Pending requests", count: pendingRequests.length, total: submittedRequests.length, color: STATUS_COLORS.Pending },
    { status: "Rejected", label: "Rejected requests", count: rejectedRequests.length, total: submittedRequests.length, color: STATUS_COLORS.Rejected },
  ].map((item) => ({
    ...item,
    share: item.total ? Math.round(item.count / item.total * 100) : 0,
  }));

  const organizationActivityCounts = new Map<string, number>();
  for (const activity of platformActivities) {
    if (organizations.some((organization) => organization.name === activity.organizationName)) {
      organizationActivityCounts.set(
        activity.organizationName,
        (organizationActivityCounts.get(activity.organizationName) ?? 0) + 1,
      );
    }
  }
  const rankedOrganizations = [...organizations]
    .map((organization) => ({
      ...organization,
      activityCount: organizationActivityCounts.get(organization.name) ?? 0,
    }))
    .sort((left, right) => right.activityCount - left.activityCount || right.users - left.users);
  const largestActivityCount = Math.max(...rankedOrganizations.map((item) => item.activityCount), 1);
  const dailyActivity = platformActivities.filter((item) => {
    const date = parsedDate(item.createdAt);
    return date !== null && date.getTime() <= now.getTime() && date.getTime() >= now.getTime() - 86_400_000;
  }).length;
  const weeklyActivity = platformActivities.filter((item) => {
    const date = parsedDate(item.createdAt);
    return date !== null && date.getTime() <= now.getTime() && date.getTime() >= now.getTime() - 7 * 86_400_000;
  }).length;
  const monthlyActivity = platformActivities.filter((item) => {
    const date = parsedDate(item.createdAt);
    return date !== null && date.getTime() <= now.getTime() && date.getTime() >= now.getTime() - 30 * 86_400_000;
  }).length;

  return (
    <div className="sa-platform-analytics-page">
      <PageHeading
        eyebrow="PLATFORM INSIGHTS"
        title="Platform Usage Analytics"
        description="Explore adoption, registrations and workspace activity across the platform."
        icon={Activity}
        iconTone="blue"
      />

      <section className="sa-metric-grid sa-platform-analytics-kpis" aria-label="Platform summary metrics">
        <MetricCard label="Organizations" value={organizations.length.toLocaleString()} helper="Registered workspaces · sample data" icon={Building2} tone="orange" />
        <MetricCard label="Active users" value={activeUsers.toLocaleString()} helper={`${data.users.length} sample accounts · ${activeUsers} active`} icon={Users} tone="green" />
        <MetricCard label="Organization users" value={totalOrganizationUsers.toLocaleString()} helper="Combined workspace user totals" icon={BadgeCheck} tone="amber" />
        <MetricCard label="Avg. users / org" value={averageUsers.toFixed(1)} helper="Workspace users ÷ organizations" icon={Activity} tone="red" />
      </section>

      <section className="sa-dashboard-grid sa-platform-analytics-grid" aria-label="Platform analytics">
        <article className="sa-panel sa-platform-analytics-card">
          <PanelHeading
            icon={Activity}
            tone="orange"
            title="Registration Trend"
            description={`Monthly submitted organization registrations · ${rangeLabel(registrationRange).toLowerCase()}`}
            action={<AdminSelect ariaLabel="Registration trend period" value={registrationRange} onChange={setRegistrationRange} options={RANGE_OPTIONS} />}
          />
          <PeriodComparison current={totalMonthly(registrationCurrent)} previous={totalMonthly(registrationPrevious)} label="Requests" />
          {registrationDates.length ? (
            <div className="sa-platform-analytics-chart" aria-label="Registration trend chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={registrationTrend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs><linearGradient id="saAnalyticsRegistrationFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff8b45" stopOpacity={0.28} /><stop offset="100%" stopColor="#ff8b45" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#292929" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} itemStyle={tooltipItemStyle} cursor={false} formatter={(value, name) => [Number(value ?? 0), String(name ?? "")]} />
                  <Area type="monotone" dataKey="current" name="Selected period" stroke="#ff8b45" strokeWidth={2.5} fill="url(#saAnalyticsRegistrationFill)" />
                  <Area type="monotone" dataKey="previous" name="Previous period" stroke="#b48b6d" strokeWidth={1.5} strokeDasharray="5 4" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyAnalytics>No registration requests are available for this period.</EmptyAnalytics>}
        </article>

        <article className="sa-panel sa-platform-analytics-card">
          <PanelHeading icon={Building2} tone="green" title="Organization Status Distribution" description="Current workspaces and the registration queue" />
          {statusDistribution.some((item) => item.count > 0) ? (
            <>
              <div className="sa-analytics-status-distribution" aria-label="Organization and registration status distribution">
                {statusDistribution.map((item) => (
                  <div className="sa-analytics-status-row" key={item.status}>
                    <div className="sa-analytics-status-label">
                      <span><i style={{ background: item.color }} />{item.label}</span>
                      <div className="sa-analytics-status-value">
                        <strong>{item.count.toLocaleString()}</strong>
                      </div>
                    </div>
                    <div className="sa-analytics-status-progress">
                      <div className="sa-analytics-status-track">
                        <span style={{ width: `${item.share}%`, background: item.color }} />
                      </div>
                      <small>{item.share}%</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="sa-analytics-status-totals">
                <div><span>Current organizations</span><strong>{organizations.length.toLocaleString()}</strong></div>
                <div><span>Approved requests</span><strong>{approvedRequests.length.toLocaleString()}</strong></div>
                <div><span>Submitted requests</span><strong>{submittedRequests.length.toLocaleString()}</strong></div>
              </div>
            </>
          ) : <EmptyAnalytics>No workspaces or registration requests are available.</EmptyAnalytics>}
        </article>

        <article className="sa-panel sa-platform-analytics-card">
          <PanelHeading
            icon={Users}
            tone="blue"
            title="User Growth Trend"
            description={`Monthly new accounts · ${rangeLabel(userRange).toLowerCase()}`}
            action={<AdminSelect ariaLabel="User growth period" value={userRange} onChange={setUserRange} options={RANGE_OPTIONS} />}
          />
          <PeriodComparison current={totalMonthly(userCurrent)} previous={totalMonthly(userPrevious)} label="New accounts" />
          {userDates.length ? (
            <div className="sa-platform-analytics-chart" aria-label="Monthly user growth chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userTrend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs><linearGradient id="saAnalyticsUserFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#79aee5" stopOpacity={0.25} /><stop offset="100%" stopColor="#79aee5" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#292929" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} itemStyle={tooltipItemStyle} cursor={false} formatter={(value, name) => [Number(value ?? 0), String(name ?? "")]} />
                  <Area type="monotone" dataKey="current" name="Selected period" stroke="#79aee5" strokeWidth={2.5} fill="url(#saAnalyticsUserFill)" />
                  <Area type="monotone" dataKey="previous" name="Previous period" stroke="#8c7869" strokeWidth={1.5} strokeDasharray="5 4" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyAnalytics>No sample user accounts are available.</EmptyAnalytics>}
          {userDates.length > 0 && (
            <div className="sa-analytics-user-summary" aria-label="User growth highlights">
              <div>
                <i className="sa-analytics-user-summary-icon sa-analytics-user-summary-icon-orange"><Activity size={15} aria-hidden="true" /></i>
                <span><small>Monthly average</small><strong>{averageNewUsers.toFixed(1)}</strong><em>new accounts</em></span>
              </div>
              <div>
                <i className="sa-analytics-user-summary-icon sa-analytics-user-summary-icon-amber"><CalendarDays size={15} aria-hidden="true" /></i>
                <span><small>Peak month</small><strong>{peakUserMonth.month}</strong><em>{peakUserMonth.count} new accounts</em></span>
              </div>
              <div>
                <i className="sa-analytics-user-summary-icon sa-analytics-user-summary-icon-green"><BadgeCheck size={15} aria-hidden="true" /></i>
                <span><small>Growth months</small><strong>{userGrowthMonths} / {userCurrent.length}</strong><em>with new accounts</em></span>
              </div>
            </div>
          )}
        </article>

        <article className="sa-panel sa-platform-analytics-card">
          <PanelHeading
            icon={Clock3}
            tone="amber"
            title="Platform Activity Overview"
            description={`Recorded platform events · ${rangeLabel(activityRange).toLowerCase()}`}
            action={<AdminSelect ariaLabel="Platform activity period" value={activityRange} onChange={setActivityRange} options={RANGE_OPTIONS} />}
          />
          <div className="sa-analytics-activity-stats">
            <div className="sa-analytics-period-tile tone-blue">
              <span><Clock3 size={18} aria-hidden="true" /></span>
              <strong>Daily</strong><b>{dailyActivity}</b><small>Last 24 hours</small>
            </div>
            <div className="sa-analytics-period-tile tone-green">
              <span><CalendarClock size={18} aria-hidden="true" /></span>
              <strong>Weekly</strong><b>{weeklyActivity}</b><small>Last 7 days</small>
            </div>
            <div className="sa-analytics-period-tile tone-amber">
              <span><CalendarDays size={18} aria-hidden="true" /></span>
              <strong>Monthly</strong><b>{monthlyActivity}</b><small>Last 30 days</small>
            </div>
          </div>
          <PeriodComparison current={totalMonthly(activityCurrent)} previous={totalMonthly(activityPrevious)} label="Recorded events" />
          {platformActivities.length ? (
            <div className="sa-platform-analytics-chart sa-platform-analytics-chart-activity" aria-label="Monthly platform activity chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityTrend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#292929" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#9b8c81", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} itemStyle={tooltipItemStyle} cursor={false} formatter={(value, name) => [Number(value ?? 0), String(name ?? "")]} />
                  <Bar dataKey="current" name="Selected period" fill="#ef995e" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="previous" name="Previous period" fill="#806b5d" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyAnalytics>No platform activity is recorded for this period.</EmptyAnalytics>}
        </article>

        <GeographicDistribution organizations={organizations} requests={data.requests} />

        <article className="sa-panel sa-platform-analytics-card sa-analytics-ranking-panel">
          <PanelHeading icon={Building2} tone="orange" title="Most Active Organizations" description="Ranked by all recorded platform events" />
          {rankedOrganizations.length ? (
            <>
              <div className="sa-analytics-org-list" role="table" aria-label="Most active organizations">
                <div className="sa-analytics-org-header" role="row">
                  <span role="columnheader">Organization</span><span role="columnheader">Users</span><span role="columnheader">Activity</span><span role="columnheader">Level</span>
                </div>
                <div className={`sa-analytics-org-scroll${rankedOrganizations.length > 5 ? " has-overflow" : ""}`} role="rowgroup">
                  {rankedOrganizations.map((organization, index) => {
                    const level = organization.activityCount >= 3 ? "High" : organization.activityCount > 0 ? "Moderate" : "No activity";
                    return (
                      <div className="sa-analytics-org-row" role="row" key={organization.id}>
                        <span className="sa-analytics-org-name" role="cell"><b>{String(index + 1).padStart(2, "0")}</b><span>{organization.name}</span></span>
                        <span role="cell">{organization.users.toLocaleString()}</span>
                        <span role="cell">{organization.activityCount.toLocaleString()}</span>
                        <span className={`sa-analytics-level sa-analytics-level-${level.toLowerCase().replace(" ", "-")}`} role="cell">{level}</span>
                        <i className="sa-analytics-org-meter" aria-hidden="true"><span style={{ width: `${organization.activityCount / largestActivityCount * 100}%` }} /></i>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : <EmptyAnalytics>No organizations are available to rank.</EmptyAnalytics>}
        </article>

        <article className="sa-panel sa-platform-analytics-card sa-platform-analytics-timeline">
          <PanelHeading icon={Activity} tone="blue" title="Platform Activity Timeline" description="Recent registrations, decisions and workspace/account events" />
          {platformActivities.length ? (
            <div className="sa-analytics-timeline-scroll">
              <ol className="sa-analytics-timeline">
                {platformActivities.map((item) => (
                  <li key={item.id}>
                    <span className={`sa-analytics-timeline-marker sa-analytics-timeline-${item.category.toLowerCase()}`} />
                    <div><strong>{item.action}</strong><span>{item.organizationName}</span></div>
                    <time dateTime={item.createdAt}>{formatActivityDate(item.createdAt)}</time>
                  </li>
                ))}
              </ol>
            </div>
          ) : <EmptyAnalytics>No platform activities have been recorded.</EmptyAnalytics>}
        </article>
      </section>
    </div>
  );
}