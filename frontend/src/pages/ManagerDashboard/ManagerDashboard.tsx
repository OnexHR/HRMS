import React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  Clock3,
  History,
  PieChart,
  Plane,
  TrendingUp,
  Users2,
  Zap,
} from "lucide-react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import TodayAttendance from "../EmployeeDashboard/components/TodayAttendance";
import DashboardOverviewCards from "../EmployeeDashboard/components/DashboardOverviewCards";
import Reports from "./Reports";
import TeamAttendance from "./TeamAttendance";
import LeaveRequests from "./LeaveRequests";
import Performance from "./Performance";
import GoalsTasks from "./section/GoalsTasks";
import ManageShifts from "./section/ManageShifts";
import ApplyLeave from "./section/ApplyLeave";
import AssignTask from "./section/AssignTask";
import Footer2 from "../../components/Footer2";
import employeeApi from "../../lib/employeeApi";
import useMyAttendance from "../../hooks/useMyAttendance";
import type { ManagerDashboardData, TeamAttendanceRow, TeamAttendanceStats } from "../../types/Employee";
import { Card as OrgCard, CardTitle as OrgCardTitle, Donut, Legend, LineChart, LinkButton, StatCard } from "./ui";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { DataTable, LeaveRequestActions, MiniFacts, PersonCell } from "../OrgDashboard/Layout";
import { LeaveRequestDetailsModal as OrgLeaveRequestDetailsModal } from "../OrgDashboard/Home";
import type { Employee as OrgEmployee, LeaveRequest as OrgLeaveRequest } from "../OrgDashboard/data";
import { fmtDate, WEEK_LABELS, WEEK_PRESENT } from "../OrgDashboard/data";
import EmployeeAnnouncements from "../EmployeeDashboard/Sections/Announcements";
import EmployeeHolidays from "../EmployeeDashboard/Sections/Holidays";
import EmployeePasswordSettings from "../EmployeeDashboard/Sections/EmployeePasswordSetting";
import ManagerProfile from "./ManagerProfile";
import EmployeeManagement from "../HR-Admin/EmployeeManagement/EmployeeManagement";
import EmployeeSalaryPage from "../EmployeeDashboard/Sections/EmployeeSalaryPage";
import EmployeeTeam from "../EmployeeDashboard/Sections/EmployeeTeam";
import Worklist from "./Worklist";
import HelpSupport from "../HR-Admin/HelpSupport";

function formatLeaveDate(value: string) {
  return fmtDate(value.slice(0, 10), false);
}

function leaveDayCount(fromDate: string, toDate: string) {
  const elapsed = new Date(toDate).getTime() - new Date(fromDate).getTime();
  return Number.isFinite(elapsed) && elapsed >= 0 ? Math.floor(elapsed / 86_400_000) + 1 : null;
}

function formatLeaveDuration(fromDate: string, toDate: string) {
  const days = leaveDayCount(fromDate, toDate);
  return `${formatLeaveDate(fromDate)} – ${formatLeaveDate(toDate)}${days ? ` · ${days}d` : ""}`;
}

function formatFullDate(value: string) {
  if (!value || value === "—") return "—";
  return fmtDate(value.slice(0, 10));
}

const LEAVE_LABELS: Record<string, string> = {
  casual: "Casual Leave",
  sick: "Sick Leave",
  earned: "Earned Leave",
  unpaid: "Unpaid Leave",
  personal: "Personal Leave",
};

type TrendPeriod = "week" | "month" | "last3months";
const TREND_PERIOD_OPTIONS = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "last3months", label: "Last 3 Months" },
];
const today = new Date();
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });
const fullMonthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const currentMonthLabel = fullMonthFormatter.format(today);
const lastThreeMonthDates = [-2, -1, 0].map((offset) =>
  new Date(today.getFullYear(), today.getMonth() + offset, 1),
);
const lastThreeMonthLabels = lastThreeMonthDates.map((date) => monthFormatter.format(date));
const lastThreeMonthTooltipLabels = lastThreeMonthDates.map((date) => fullMonthFormatter.format(date));
const weekStart = new Date(today);
weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
const weekDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const weekTooltipLabels = WEEK_LABELS.map((_, offset) => {
  const date = new Date(weekStart);
  date.setDate(weekStart.getDate() + offset);
  return weekDateFormatter.format(date);
});
const monthWeekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"];
const ATTENDANCE_TRENDS: Record<TrendPeriod, { labels: string[]; values: number[]; tooltipLabels: string[] }> = {
  week: { labels: WEEK_LABELS, values: WEEK_PRESENT, tooltipLabels: weekTooltipLabels },
  month: {
    labels: monthWeekLabels,
    values: [89, 92, 87, 91],
    tooltipLabels: monthWeekLabels.map((week) => `${currentMonthLabel} · ${week}`),
  },
  last3months: { labels: lastThreeMonthLabels, values: [87, 89, 91], tooltipLabels: lastThreeMonthTooltipLabels },
};

const DEMO_TEAM_OVERVIEW = { total: 24, present: 18, late: 2, onLeave: 2, absent: 2 };
const DEMO_OVERVIEW_STATS = { total: 24, present: 18, onLeave: 2, pending: 9 };
const DEMO_ALERTS = [
  { category: "Leave", text: "Riya Mehta requested casual leave", time: "10 min ago" },
  { category: "Attendance", text: "Ayesha Khan checked in at 09:02 AM", time: "24 min ago" },
  { category: "Task", text: "Review December leave calendar is in progress", time: "1 hr ago" },
  { category: "Team", text: "Priya Sharma joined the Design team", time: "2 hrs ago" },
];

function leaveLabel(type: unknown) {
  const key = typeof type === "string" ? type.toLowerCase() : "";
  return LEAVE_LABELS[key] ?? (key ? key.charAt(0).toUpperCase() + key.slice(1) : "—");
}

function stringField(value: unknown, key: string) {
  return typeof value === "object" && value !== null && key in value && typeof value[key as keyof typeof value] === "string"
    ? value[key as keyof typeof value] as string
    : "—";
}

function apiErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (typeof response === "object" && response !== null && "data" in response) {
      const data = response.data;
      if (typeof data === "object" && data !== null && "message" in data && typeof data.message === "string") {
        return data.message;
      }
    }
  }
  return fallback;
}

function leaveEmployeeName(employee: unknown) {
  if (typeof employee !== "object" || employee === null) return "Employee";
  const firstName = "firstName" in employee && typeof employee.firstName === "string" ? employee.firstName : "";
  const lastName = "lastName" in employee && typeof employee.lastName === "string" ? employee.lastName : "";
  const name = "name" in employee && typeof employee.name === "string" ? employee.name : "";
  return `${firstName} ${lastName}`.trim() || name || "Employee";
}

type ManagerLeaveRequest = NonNullable<ManagerDashboardData["pendingLeaves"]>[number];
type OrgLeaveDetailsRequest = Omit<OrgLeaveRequest, "type"> & { type: string };

function orgLeaveStatus(status: string): OrgLeaveRequest["status"] {
  switch (status.toLowerCase()) {
    case "approved": return "Approved";
    case "rejected": return "Rejected";
    default: return "Pending";
  }
}

function orgLeaveDetails(leave: ManagerLeaveRequest): OrgLeaveDetailsRequest {
  const employeeId = stringField(leave.employee, "_id") !== "—"
    ? stringField(leave.employee, "_id")
    : stringField(leave.employee, "id") !== "—"
      ? stringField(leave.employee, "id")
      : stringField(leave, "_id");
  const reason = stringField(leave, "reason");
  const appliedOn = stringField(leave, "createdAt");
  const approvingAuthority = stringField(leave, "approvingAuthority");
  return {
    id: stringField(leave, "_id"),
    employeeId,
    type: leaveLabel(leave.leaveType),
    from: leave.fromDate,
    to: leave.toDate,
    days: leaveDayCount(leave.fromDate, leave.toDate) ?? 1,
    reason: reason === "—" ? "Not provided" : reason,
    appliedOn: appliedOn === "—" ? "" : appliedOn,
    status: orgLeaveStatus(leave.status),
    ...(approvingAuthority !== "—" ? { approvingAuthority } : {}),
  };
}

function orgLeaveEmployee(leave: ManagerLeaveRequest): OrgEmployee | undefined {
  const source = leave.employee;
  if (typeof source !== "object" || source === null) return undefined;
  const field = (key: string) => {
    const value = stringField(source, key);
    return value === "—" ? "" : value;
  };
  const employeeId = stringField(source, "_id") !== "—" ? stringField(source, "_id") : stringField(source, "id");
  return {
    id: employeeId === "—" ? stringField(leave, "_id") : employeeId,
    name: leaveEmployeeName(source),
    email: field("email") || "Not provided",
    phone: field("phone"),
    department: field("department") || "Not provided",
    designation: field("designation") || "Employee",
    manager: field("manager"),
    status: "Active",
    joinDate: field("joinDate"),
    location: field("location"),
    salary: 0,
    attendance: "Absent",
    checkIn: "",
    checkOut: "",
    rating: 0,
  };
}

function dateOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const DEMO_PENDING_LEAVES: ManagerLeaveRequest[] = [
  {
    _id: "demo-leave-1",
    employee: { firstName: "Riya", lastName: "Mehta", designation: "HR Associate" },
    leaveType: "casual",
    fromDate: dateOffset(1),
    toDate: dateOffset(2),
    reason: "Family commitment",
    createdAt: dateOffset(-1),
    status: "Pending",
  },
  {
    _id: "demo-leave-2",
    employee: { firstName: "Arjun", lastName: "Kapoor", designation: "Operations Executive" },
    leaveType: "sick",
    fromDate: dateOffset(3),
    toDate: dateOffset(3),
    reason: "Medical appointment and recovery",
    createdAt: dateOffset(-2),
    status: "Pending",
  },
  {
    _id: "demo-leave-3",
    employee: { firstName: "Priya", lastName: "Nair", designation: "Finance Analyst" },
    leaveType: "earned",
    fromDate: dateOffset(6),
    toDate: dateOffset(8),
    reason: "Planned personal time",
    createdAt: dateOffset(-3),
    status: "Pending",
  },
  {
    _id: "demo-leave-4",
    employee: { firstName: "Dev", lastName: "Patel", designation: "Product Designer" },
    leaveType: "casual",
    fromDate: dateOffset(9),
    toDate: dateOffset(10),
    reason: "Family event",
    createdAt: dateOffset(-4),
    status: "Pending",
  },
  {
    _id: "demo-leave-5",
    employee: { firstName: "Sana", lastName: "Khan", designation: "Customer Success Executive" },
    leaveType: "earned",
    fromDate: dateOffset(12),
    toDate: dateOffset(14),
    reason: "Travel plans",
    createdAt: dateOffset(-5),
    status: "Pending",
  },
  {
    _id: "demo-leave-6",
    employee: { firstName: "Kabir", lastName: "Singh", designation: "Business Analyst" },
    leaveType: "personal",
    fromDate: dateOffset(15),
    toDate: dateOffset(15),
    reason: "Personal appointment",
    createdAt: dateOffset(-6),
    status: "Pending",
  },
  {
    _id: "demo-leave-7",
    employee: { firstName: "Neha", lastName: "Verma", designation: "Software Engineer" },
    leaveType: "sick",
    fromDate: dateOffset(17),
    toDate: dateOffset(18),
    reason: "Medical recovery",
    createdAt: dateOffset(-7),
    status: "Pending",
  },
  {
    _id: "demo-leave-8",
    employee: { firstName: "Vikram", lastName: "Rao", designation: "Payroll Specialist" },
    leaveType: "unpaid",
    fromDate: dateOffset(20),
    toDate: dateOffset(22),
    reason: "Personal travel",
    createdAt: dateOffset(-8),
    status: "Pending",
  },
  {
    _id: "demo-leave-9",
    employee: { firstName: "Aisha", lastName: "Khan", designation: "Recruiter" },
    leaveType: "casual",
    fromDate: dateOffset(24),
    toDate: dateOffset(24),
    reason: "Family commitment",
    createdAt: dateOffset(-9),
    status: "Pending",
  },
];

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <section className={`rounded-xl border border-[#E6ECF6] bg-white p-5 shadow-[0_2px_10px_rgba(30,64,120,.05)] ${className}`}>
    {children}
  </section>
);

const CardTitle: React.FC<{ icon: React.ElementType; title: string; action?: React.ReactNode }> = ({ icon: Icon, title, action }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <Icon size={20} className="text-[#2459A6]" />
      <h2 className="text-[20px] font-extrabold text-[#14226B]">{title}</h2>
    </div>
    {action}
  </div>
);

const ManagerDashboard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const managerPath = location.pathname.replace(/\/+$/, "") || "/";
  const [trendPeriod, setTrendPeriod] = React.useState<TrendPeriod>("week");
  const { attendanceToday, loading: attendanceLoading, refresh: refreshAttendance } = useMyAttendance();
  const isEmployeeManagementPage = managerPath === "/manager/employee-management";
  const isMyTeamPage = managerPath === "/manager/team-members" || managerPath === "/manager/team";
  const isTeamAttendancePage = managerPath === "/manager/team-attendance";
  const isLeaveRequestsPage = managerPath === "/manager/leave-requests";
  const isPerformancePage = managerPath === "/manager/performance";
  const isGoalsTasksPage = managerPath === "/manager/goals-tasks";
  const isAnnouncementsPage = managerPath === "/manager/announcements";
  const isHolidaysPage = managerPath === "/manager/holidays";
  const isSalaryPage = managerPath === "/manager/salary";
  const isProfilePage = managerPath === "/manager/profile";
  const isEmployeeSettingsPage = managerPath === "/manager/settings";
  const isReportsPage = managerPath === "/manager/reports";
  const isScheduleReportPage = managerPath === "/manager/schedule-report";
  const isManageShiftsPage = managerPath === "/manager/manage-shifts";
  const isApplyLeavePage = managerPath === "/manager/apply-leave";
  const isDashboardPage = managerPath === "/manager";
  const isWorklistPage = managerPath === "/manager/worklist";
  const isAssignTaskPage = managerPath === "/manager/assign-task";
  const isHelpSupportPage = managerPath === "/manager/help-support";
  const isKnownManagerRoute = [
    isEmployeeManagementPage,
    isMyTeamPage,
    isTeamAttendancePage,
    isLeaveRequestsPage,
    isPerformancePage,
    isGoalsTasksPage,
    isAnnouncementsPage,
    isHolidaysPage,
    isSalaryPage,
    isProfilePage,
    isEmployeeSettingsPage,
    isReportsPage,
    isScheduleReportPage,
    isManageShiftsPage,
    isApplyLeavePage,
    isDashboardPage,
    isWorklistPage,
    isAssignTaskPage,
    isHelpSupportPage,
  ].some(Boolean);

  const [dashboard, setDashboard] = React.useState<ManagerDashboardData | null>(null);
  const [stats, setStats] = React.useState<TeamAttendanceStats | null>(null);
  const [rows, setRows] = React.useState<TeamAttendanceRow[]>([]);
  const [attendanceDataLoaded, setAttendanceDataLoaded] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [selectedLeave, setSelectedLeave] = React.useState<ManagerLeaveRequest | null>(null);

  const fetchDashboard = React.useCallback(async () => {
    if (isDashboardPage) {
      const [dashboardResult, statsResult, rowsResult] = await Promise.allSettled([
        employeeApi.get<ManagerDashboardData>("/managers-dashboard"),
        employeeApi.get<{ stats: TeamAttendanceStats }>("/team/attendance/stats"),
        employeeApi.get<{ rows: TeamAttendanceRow[] }>("/team/attendance/rows"),
      ]);
      if (dashboardResult.status === "fulfilled") setDashboard(dashboardResult.value.data);
      if (statsResult.status === "fulfilled") setStats(statsResult.value.data?.stats ?? null);
      if (rowsResult.status === "fulfilled") setRows(rowsResult.value.data?.rows ?? []);
      setAttendanceDataLoaded(statsResult.status === "fulfilled" || rowsResult.status === "fulfilled");
      const failures = [dashboardResult, statsResult, rowsResult].filter((result) => result.status === "rejected");
      setError(failures.length ? apiErrorMessage(failures[0].reason, "Some dashboard data could not be loaded.") : null);
    } else {
      const [dashboardResult] = await Promise.allSettled([
        employeeApi.get<ManagerDashboardData>("/managers-dashboard"),
      ]);
      if (dashboardResult.status === "fulfilled") {
        setDashboard(dashboardResult.value.data);
        setError(null);
      } else {
        setError(apiErrorMessage(dashboardResult.reason, "Could not load leave requests."));
      }
    }
    setLoading(false);
  }, [isDashboardPage]);

  React.useEffect(() => {
    if (isDashboardPage || isLeaveRequestsPage) void Promise.resolve().then(fetchDashboard);
  }, [fetchDashboard, isDashboardPage, isLeaveRequestsPage]);

  const reviewLeave = async (requestId: string, status: "approved" | "rejected") => {
    if (!requestId) return;
    setBusyId(requestId);
    try {
      await employeeApi.patch(`/team/leave/${requestId}/status`, { status });
      await fetchDashboard();
    } catch (reviewError) {
      setError(apiErrorMessage(reviewError, "Could not update the leave request."));
    } finally {
      setBusyId(null);
    }
  };

  const countAttendance = (status: string) => rows.filter((row) => row.attendance?.toLowerCase() === status).length;
  const present = stats?.present ?? Number(dashboard?.attendance?.present ?? countAttendance("present"));
  const absent = stats?.absent ?? Number(dashboard?.attendance?.absent ?? countAttendance("absent"));
  const total = stats?.total ?? rows.length;
  const late = stats?.late ?? countAttendance("late");
  const onLeave = stats?.onLeave ?? rows.filter((row) => ["leave", "on leave"].includes(row.attendance?.toLowerCase() ?? "")).length;
  const hasAttendanceData = attendanceDataLoaded || stats !== null || rows.length > 0 || dashboard?.attendance !== undefined;
  const usingDemoTeamOverview = !hasAttendanceData;
  const teamOverview = usingDemoTeamOverview
    ? DEMO_TEAM_OVERVIEW
    : {
        total: Math.max(total, present + late + onLeave + absent),
        present,
        late,
        onLeave,
        absent,
      };
  const teamOverviewCategories = [
    { label: "Present", value: teamOverview.present, color: "#2F6BEA" },
    { label: "Late", value: teamOverview.late, color: "#EAB308" },
    { label: "On Leave", value: teamOverview.onLeave, color: "#F59E42" },
    { label: "Absent", value: teamOverview.absent, color: "#C5CEDC" },
  ];
  const unclassifiedTeamCount = Math.max(
    0,
    teamOverview.total - teamOverviewCategories.reduce((sum, category) => sum + category.value, 0),
  );
  if (unclassifiedTeamCount > 0) {
    teamOverviewCategories.push({ label: "Other", value: unclassifiedTeamCount, color: "#94A3B8" });
  }
  const teamOverviewPresentPct = teamOverview.total
    ? Math.round((teamOverview.present / teamOverview.total) * 100)
    : 0;
  const pendingLeaves = dashboard?.pendingLeaves ?? [];
  const isShowingDemoLeaves = !loading && pendingLeaves.length === 0;
  const displayedLeaveRows = isShowingDemoLeaves ? DEMO_PENDING_LEAVES : pendingLeaves;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const presentPct = pct(present);
  const onLeavePct = pct(onLeave);

  const alerts = (dashboard?.alerts?.length ? dashboard.alerts : DEMO_ALERTS).slice(0, 4);
  const trend = ATTENDANCE_TRENDS[trendPeriod];
  const trendAverage = Math.round(trend.values.reduce((sum, value) => sum + value, 0) / trend.values.length);
  const bestTrendIndex = trend.values.indexOf(Math.max(...trend.values));
  const lowestTrendIndex = trend.values.indexOf(Math.min(...trend.values));
  const targetPeriods = trend.values.filter((value) => value >= 90).length;
  const trendUnit = trendPeriod === "week" ? "day" : trendPeriod === "month" ? "week" : "month";
  const trendPeriodLabel = trendPeriod === "last3months" ? "3-month" : trendPeriod;
  const trendFacts = [
    { label: `${trendPeriodLabel[0].toUpperCase()}${trendPeriodLabel.slice(1)} average`, value: `${trendAverage}%`, hint: "Present rate" },
    { label: `Best ${trendUnit}`, value: `${trend.values[bestTrendIndex]}%`, hint: trend.labels[bestTrendIndex], color: "#169A5F" },
    { label: `Lowest ${trendUnit}`, value: `${trend.values[lowestTrendIndex]}%`, hint: trend.labels[lowestTrendIndex], color: "#E57F1F" },
    { label: "On target", value: `${targetPeriods}/${trend.values.length}`, hint: `${trendUnit[0].toUpperCase()}${trendUnit.slice(1)}s at 90% or more` },
  ];

  if (!isKnownManagerRoute) return <Navigate to="/error404-not-found" replace />;

  const dash = loading || !hasAttendanceData;
  const activeSidebarItem = isAssignTaskPage
    ? "assign-task"
    : isHelpSupportPage
      ? "help-support"
    : isEmployeeManagementPage
      ? "employee-management"
    : isWorklistPage
      ? "worklist"
    : isMyTeamPage
      ? "team-members"
      : isSalaryPage
        ? "salary"
        : isHolidaysPage
          ? "holidays"
          : isTeamAttendancePage || isManageShiftsPage
            ? "team-attendance"
            : isLeaveRequestsPage
              ? "leave-requests"
              : isApplyLeavePage
                ? "apply-leave"
                : isPerformancePage
                  ? "performance"
                  : isReportsPage || isScheduleReportPage
                    ? "reports"
                    : isGoalsTasksPage
                        ? "goals"
                        : isAnnouncementsPage
                          ? "announcements"
                          : isProfilePage
                            ? "profile"
                            : isEmployeeSettingsPage
                              ? "settings"
                              : "dashboard";

  return (
    <div className="manager-panel min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active={activeSidebarItem} />
      <main className="ml-60 flex min-h-screen min-w-0 flex-col">
        <Header notifications={pendingLeaves} hideBanner={!isDashboardPage} />
        {isEmployeeManagementPage ? (
          <div className="space-y-6 p-4 sm:p-6">
            <EmployeeManagement />
          </div>
        ) : isWorklistPage ? (
          <Worklist />
        ) : isAssignTaskPage ? (
          <AssignTask />
        ) : isHelpSupportPage ? (
          <div className="flex-1 p-4 pt-5 sm:p-6">
            <HelpSupport role="manager" />
          </div>
        ) : isMyTeamPage ? (
          <EmployeeTeam managerMode />
        ) : isSalaryPage ? (
          <EmployeeSalaryPage managerMode />
        ) : isHolidaysPage ? (
          <EmployeeHolidays managerMode />
        ) : isTeamAttendancePage ? (
          <TeamAttendance />
        ) : isLeaveRequestsPage ? (
          <LeaveRequests
            requests={dashboard?.pendingLeaves}
            loading={loading}
            loadError={error}
            onReviewed={fetchDashboard}
          />
        ) : isPerformancePage ? (
          <Performance />
        ) : isReportsPage || isScheduleReportPage ? (
          <Reports />
        ) : isManageShiftsPage ? (
          <ManageShifts />
        ) : isApplyLeavePage ? (
          <ApplyLeave />
        ) : isGoalsTasksPage ? (
          <GoalsTasks />
        ) : isAnnouncementsPage ? (
          <EmployeeAnnouncements managerMode />
        ) : isProfilePage ? (
          <ManagerProfile />
        ) : isEmployeeSettingsPage ? (
          <EmployeePasswordSettings managerMode />
        ) : (
        <div className="space-y-6 p-4 sm:p-6">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-600">{error}</div>
          )}

          {/* Attendance summary */}
          <TodayAttendance
            attendanceToday={attendanceToday}
            loading={attendanceLoading}
            onRefresh={refreshAttendance}
            onLeaveRequest={() => navigate("/manager/apply-leave")}
          />

          {/* Stat cards */}
          <div className="manager-stat-card-panel grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Team" value={dash ? DEMO_OVERVIEW_STATS.total : total} sub="Current team size" tone="blue" icon={Users2} />
            <StatCard label="Present Today" value={dash ? DEMO_OVERVIEW_STATS.present : present} sub={dash ? "Today's attendance" : `${presentPct}% of team`} tone="green" icon={ClipboardCheck} />
            <StatCard label="On Leave" value={dash ? DEMO_OVERVIEW_STATS.onLeave : onLeave} sub={dash ? "Today's attendance" : `${onLeavePct}% of team`} tone="orange" icon={Plane} />
            <StatCard label="Pending Approvals" value={loading || !dashboard || isShowingDemoLeaves ? DEMO_OVERVIEW_STATS.pending : pendingLeaves.length} sub="Leave requests" tone="purple" icon={Clock3} />
          </div>

          {/* Attendance trends + Team overview */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
            <Card className="org-dashboard-admin-panel">
              <CardTitle
                icon={BarChart3}
                title="Attendance Trends"
                action={
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <div className="w-40">
                      <StyledSelect
                        value={trendPeriod}
                        options={TREND_PERIOD_OPTIONS}
                        onChange={(value) => {
                          if (value === "week" || value === "month" || value === "last3months") setTrendPeriod(value);
                        }}
                        leadingIcon={<CalendarDays size={14} />}
                        ariaLabel="Attendance trend period"
                        triggerClassName="!h-9 !rounded-lg !border-[#B8CDF2] !py-2 !pl-3 !pr-8 !text-[13px] !font-medium !shadow-none"
                      />
                    </div>
                    <LinkButton onClick={() => navigate("/manager/team-attendance")}>View Details</LinkButton>
                  </div>
                }
              />
              {trendPeriod === "month" && (
                <p className="mt-1 text-xs font-semibold text-[#617492]">Showing attendance for {currentMonthLabel}</p>
              )}
              <div className="mt-2">
                <LineChart
                  key={trendPeriod}
                  labels={trend.labels}
                  series={[{ name: "Present", color: "#2F6BEA", values: trend.values, fill: true }]}
                  tooltipLabels={trend.tooltipLabels}
                  yMin={60}
                  yMax={100}
                  suffix="%"
                  chartHeight={270}
                  showTooltip
                />
              </div>
              <div className="mt-1 flex justify-center"><Legend items={[["Present (%)", "#2F6BEA"]]} /></div>
              <MiniFacts columns={4} items={trendFacts} cardClassName="org-dashboard-admin-fact" />
            </Card>

            <div className="flex h-full min-h-0 flex-col gap-3">
              <Card className="flex flex-col">
                <CardTitle
                  icon={PieChart}
                  title="Team Overview"
                  action={<LinkButton onClick={() => navigate("/manager/team")}>View All</LinkButton>}
                />
                <div className="mt-5 grid grid-cols-[140px_minmax(0,1fr)] items-center gap-3">
                  <Donut
                    size={140}
                    thickness={20}
                    max={teamOverview.total}
                    segments={teamOverviewCategories}
                  >
                    <div>
                      <p className="text-[24px] font-extrabold leading-none">
                        {teamOverview.total ? `${teamOverviewPresentPct}%` : "—"}
                      </p>
                      <p className="mt-1 text-[12px] font-bold">Present</p>
                    </div>
                  </Donut>
                  <div className="min-w-0 space-y-3 text-[11px]">
                    {teamOverviewCategories.map(({ label, value, color }) => {
                      const percentage = teamOverview.total ? Math.round((value / teamOverview.total) * 100) : 0;
                      return (
                        <div key={label} className="grid grid-cols-[8px_minmax(0,1fr)_28px_34px] items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                          <span className="font-medium text-[#40577A]">{label}</span>
                          <strong className="text-right text-[#14226B]">{value}</strong>
                          <span className="text-right text-[#6B7C99]">{percentage}%</span>
                        </div>
                      );
                    })}
                    <div className="border-t border-[#EDF1F7] pt-2 text-[11px] font-semibold text-[#6B7C99]">
                      Team size <span className="float-right text-[#14226B]">{teamOverview.total}</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="flex min-h-0 flex-1 flex-col">
                <CardTitle icon={Zap} title="Quick Actions" />
                <div className="mt-3 grid flex-1 auto-rows-fr grid-cols-2 gap-2">
                  {([
                    ["View Team", Users2, "/manager/team"],
                    ["Approve Leaves", ClipboardCheck, "/manager/leave-requests"],
                    ["Check Attendance", ClipboardCheck, "/manager/team-attendance"],
                    ["Generate Report", BarChart3, "/manager/reports"],
                  ] as const).map(([label, Icon, to]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => navigate(to)}
                      className="manager-overview-quick-action flex min-h-10 min-w-0 items-center justify-start gap-2 whitespace-nowrap rounded-lg border border-[#DCE6F7] bg-[#F8FAFD] px-2.5 text-left text-[11px] font-bold text-[#10284A] transition hover:border-[#1F63E8] hover:bg-[#EEF4FF]"
                    >
                      <Icon size={15} className="shrink-0 text-[#1F63E8]" />
                      <span className="whitespace-nowrap">{label}</span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <OrgCard>
            <OrgCardTitle
              icon={CalendarDays}
              title="Pending Leave Requests"
              action={<LinkButton onClick={() => navigate("/manager/leave-requests")}>View All</LinkButton>}
            />
            <DataTable<ManagerLeaveRequest>
              rows={displayedLeaveRows}
              rowKey={(leave) => typeof leave._id === "string" ? leave._id : `${leave.leaveType}-${leave.fromDate}-${leave.toDate}`}
              empty={loading ? "Loading leave requests…" : "No leave requests are waiting."}
              pageSize={Math.max(displayedLeaveRows.length, 1)}
              maxHeight="min(62vh, 350px)"
              columns={[
                {
                  label: "Requester",
                  render: (leave) => <PersonCell name={leaveEmployeeName(leave.employee)} sub="Employee" centerText />,
                },
                { label: "Leave Type", render: (leave) => leaveLabel(leave.leaveType) },
                { label: "Duration", render: (leave) => formatLeaveDuration(leave.fromDate, leave.toDate) },
                { label: "Reason", render: (leave) => <span className="block max-w-[200px] truncate">{stringField(leave, "reason")}</span> },
                { label: "Applied On", render: (leave) => formatFullDate(stringField(leave, "createdAt")) },
                {
                  label: "Status",
                  render: (leave) => {
                    const status = leave.status || "Pending";
                    const normalized = status.toLowerCase();
                    const statusClass = normalized === "approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : normalized === "rejected"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700";
                    return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass}`}>{status}</span>;
                  },
                },
                {
                  label: "Actions",
                  render: (leave) => {
                    const requestId = typeof leave._id === "string" ? leave._id : "";
                    const busy = busyId === requestId;
                    const isPending = leave.status.toLowerCase() === "pending";
                    const name = leaveEmployeeName(leave.employee);
                    return (
                      <LeaveRequestActions
                        pending={isPending}
                        onView={() => setSelectedLeave(leave)}
                        onApprove={() => void reviewLeave(requestId, "approved")}
                        onReject={() => void reviewLeave(requestId, "rejected")}
                        viewTitle={`View ${name}'s leave request`}
                        viewAriaLabel={`View ${name}'s leave request details`}
                        approveTitle={isShowingDemoLeaves ? "Sample requests cannot be approved" : `Approve ${name}'s leave request`}
                        rejectTitle={isShowingDemoLeaves ? "Sample requests cannot be rejected" : `Reject ${name}'s leave request`}
                        disabled={busy || !requestId || isShowingDemoLeaves}
                      />
                    );
                  },
                },
              ]}
            />
          </OrgCard>
          {selectedLeave && (
            <OrgLeaveRequestDetailsModal
              leave={orgLeaveDetails(selectedLeave)}
              admin={undefined}
              employee={orgLeaveEmployee(selectedLeave)}
              onClose={() => setSelectedLeave(null)}
            />
          )}

          <Card>
            <CardTitle icon={TrendingUp} title="Team Performance" />
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <div className="grid h-[110px] w-[110px] shrink-0 place-items-center rounded-full border-[6px] border-[#E3EBF8] text-center">
                <div>
                  <p className="text-[24px] font-extrabold leading-none text-[#8795AA]">—</p>
                  <p className="mt-1 text-[10px] font-bold text-[#617492]">Overall</p>
                </div>
              </div>
              <p className="min-w-[200px] flex-1 rounded-lg bg-[#F5F8FE] p-4 text-[12px] leading-5 text-[#617492]">
                Performance scores are not available from the current manager API.
              </p>
            </div>
          </Card>

          <DashboardOverviewCards
            activities={dashboard?.recentActivity}
            meetings={dashboard?.meetings}
            loading={loading}
            announcementsPath="/manager/announcements"
            audienceRole="manager"
            recentActivityCard={
              <Card className="flex h-[396px] flex-col">
                <div className="flex items-center gap-3">
                  <History size={24} className="text-[#1D4ED8]" />
                  <h2 className="text-[20px] font-extrabold text-[#14226B]">Recent Activity</h2>
                </div>
                <ul className="mt-3 min-h-0 flex-1 overflow-y-auto">
                  {alerts.map((alert, index) => (
                    <li key={`${alert.category}-${index}`} className="flex items-center gap-3 border-b border-[#F0F3F8] py-2.5 text-[13px] last:border-0">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#1F63E8]" />
                      <span className="min-w-0 flex-1 truncate">{alert.text}</span>
                      <span className="shrink-0 text-[11px] text-[#8795AA]">{alert.time}</span>
                    </li>
                  ))}
                  {alerts.length === 0 && <li className="py-6 text-center text-[12px] text-[#8795AA]">No recent activity is available.</li>}
                </ul>
              </Card>
            }
          />

        </div>
        )}
        <div className="mt-auto">
          <Footer2 />
        </div>
      </main>
    </div>
  );
};

export default ManagerDashboard;
