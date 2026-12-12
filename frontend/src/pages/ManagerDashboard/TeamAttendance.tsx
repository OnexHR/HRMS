import React from "react";
import {
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  CircleCheck,
  Clock3,
  Radio,
  UserX,
  Users,
} from "lucide-react";
import employeeApi from "../../lib/employeeApi";
import type { TeamAttendanceRow, TeamAttendanceStats } from "../../types/Employee";
import type {
  AttendanceDirectoryPerson,
  AttendanceRecord,
  AttendanceStatus,
} from "../../lib/attendanceApi";
import { Card, CardTitle, Legend, LineChart, Pill, downloadCsv } from "./ui";
import {
  DonutPanel,
  MiniFacts,
  OrgStatCard,
  PageShell,
} from "../OrgDashboard/Layout";
import StatCardPanel from "../../components/StatCardPanel";
import {
  TODAY,
  WEEK_LABELS,
  WEEK_PRESENT,
  fmtDate,
} from "../OrgDashboard/data";
import QuickActions from "../HR-Admin/Attendance/QuickActions";
import AttendanceInsights from "../HR-Admin/Attendance/AttendanceInsights";
import ManagerAttendanceOverview from "../HR-Admin/Attendance/ManagerAttendanceOverview";
import AttendanceRecords from "../HR-Admin/Attendance/AttendanceRecords";
import LateArrivals from "../HR-Admin/Attendance/LateArrivals";

type ManagerAttendanceRow = TeamAttendanceRow & {
  employeeCode: string;
  name: string;
  department: string;
  designation: string;
};

const DEMO_ROWS: ManagerAttendanceRow[] = [
  {
    _id: "EMP001",
    employeeCode: "EMP001",
    name: "Ayesha Khan",
    department: "Engineering",
    designation: "Software Engineer",
    attendance: "Present",
    checkIn: "09:02 AM",
    checkOut: "06:04 PM",
    workingMinutes: 540,
  },
  {
    _id: "EMP002",
    employeeCode: "EMP002",
    name: "Rahul Verma",
    department: "Product",
    designation: "Product Executive",
    attendance: "Present",
    checkIn: "09:10 AM",
    checkOut: "06:15 PM",
    workingMinutes: 545,
  },
  {
    _id: "EMP003",
    employeeCode: "EMP003",
    name: "Priya Sharma",
    department: "Design",
    designation: "UI/UX Designer",
    attendance: "On Leave",
    checkIn: "—",
    checkOut: "—",
    workingMinutes: 0,
  },
  {
    _id: "EMP004",
    employeeCode: "EMP004",
    name: "Daniel Lee",
    department: "Engineering",
    designation: "QA Engineer",
    attendance: "Late",
    checkIn: "09:42 AM",
    checkOut: "06:20 PM",
    workingMinutes: 518,
  },
  {
    _id: "EMP005",
    employeeCode: "EMP005",
    name: "Arjun Singh",
    department: "Product",
    designation: "Product Manager",
    attendance: "Present",
    checkIn: "08:48 AM",
    checkOut: "06:12 PM",
    workingMinutes: 564,
  },
  {
    _id: "EMP006",
    employeeCode: "EMP006",
    name: "Tanya Kapoor",
    department: "HR",
    designation: "HR Executive",
    attendance: "Present",
    checkIn: "09:00 AM",
    checkOut: "06:00 PM",
    workingMinutes: 540,
  },
  {
    _id: "EMP007",
    employeeCode: "EMP007",
    name: "Meera Nair",
    department: "Design",
    designation: "Product Designer",
    attendance: "Absent",
    checkIn: "—",
    checkOut: "—",
    workingMinutes: 0,
  },
  {
    _id: "EMP008",
    employeeCode: "EMP008",
    name: "Kabir Rao",
    department: "Engineering",
    designation: "QA Engineer",
    attendance: "Present",
    checkIn: "08:56 AM",
    checkOut: "06:10 PM",
    workingMinutes: 554,
  },
  {
    _id: "EMP009",
    employeeCode: "EMP009",
    name: "Ishita Verma",
    department: "Engineering",
    designation: "Data Analyst",
    attendance: "Present",
    checkIn: "08:50 AM",
    checkOut: "06:05 PM",
    workingMinutes: 555,
  },
  {
    _id: "EMP010",
    employeeCode: "EMP010",
    name: "Dev Patel",
    department: "HR",
    designation: "HR Specialist",
    attendance: "Present",
    checkIn: "09:05 AM",
    checkOut: "06:02 PM",
    workingMinutes: 537,
  },
  {
    _id: "EMP011",
    employeeCode: "EMP011",
    name: "Aisha Khan",
    department: "HR",
    designation: "HR Coordinator",
    attendance: "Late",
    checkIn: "09:26 AM",
    checkOut: "06:18 PM",
    workingMinutes: 532,
  },
  {
    _id: "EMP012",
    employeeCode: "EMP012",
    name: "Rahul Sen",
    department: "Product",
    designation: "Product Analyst",
    attendance: "Present",
    checkIn: "08:55 AM",
    checkOut: "06:08 PM",
    workingMinutes: 553,
  },
  {
    _id: "EMP013",
    employeeCode: "EMP013",
    name: "Meera Nair",
    department: "Design",
    designation: "Product Designer",
    attendance: "Present",
    checkIn: "08:58 AM",
    checkOut: "06:07 PM",
    workingMinutes: 549,
  },
  {
    _id: "EMP014",
    employeeCode: "EMP014",
    name: "Pooja Menon",
    department: "Operations",
    designation: "Operations Analyst",
    attendance: "Present",
    checkIn: "09:01 AM",
    checkOut: "06:03 PM",
    workingMinutes: 542,
  },
  {
    _id: "EMP015",
    employeeCode: "EMP015",
    name: "Farhan Ali",
    department: "Finance",
    designation: "Finance Analyst",
    attendance: "Late",
    checkIn: "09:24 AM",
    checkOut: "06:11 PM",
    workingMinutes: 527,
  },
  {
    _id: "EMP016",
    employeeCode: "EMP016",
    name: "Kavya Pillai",
    department: "Customer Success",
    designation: "Customer Success Associate",
    attendance: "Present",
    checkIn: "08:53 AM",
    checkOut: "06:09 PM",
    workingMinutes: 556,
  },
];

const DEMO_STATS: TeamAttendanceStats = {
  total: 24,
  present: 18,
  late: 2,
  absent: 2,
  onLeave: 2,
};

function stringField(value: unknown, key: string) {
  if (typeof value !== "object" || value === null || !(key in value)) return "";
  const field = value[key as keyof typeof value];
  return typeof field === "string" ? field : "";
}

function rowName(row: TeamAttendanceRow, index: number) {
  return (
    row.name ||
    [row.firstName, row.lastName].filter(Boolean).join(" ") ||
    `Employee ${index + 1}`
  );
}

function rowStatus(value?: string): AttendanceStatus {
  const status = (value ?? "").toLowerCase();
  if (status === "late") return "late";
  if (status === "absent") return "absent";
  if (status === "leave" || status === "on leave") return "leave";
  if (status === "half day" || status === "half_day") return "half_day";
  return "present";
}

function toTimestamp(date: string, value: string) {
  const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(value.trim());
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return new Date(
    `${date}T${String(hour).padStart(2, "0")}:${match[2]}:00+05:30`,
  ).toISOString();
}

function seedAttendanceRecords(rows: ManagerAttendanceRow[]): AttendanceRecord[] {
  return rows.map((row, index) => {
    const status = rowStatus(row.attendance);
    const checkIn =
      row.checkIn && row.checkIn !== "—"
        ? row.checkIn
        : status === "present"
          ? "08:52 AM"
          : status === "late"
            ? "09:28 AM"
            : "";
    return {
      _id: `manager-employee-${row.employeeCode}-${TODAY}`,
      employeeCode: row.employeeCode,
      personRole: "employee",
      date: TODAY,
      status,
      checkIn: toTimestamp(TODAY, checkIn),
      checkOut: null,
      breakMinutes: 0,
      workingMinutes: row.workingMinutes ?? 0,
      overtimeMinutes: index > 0 && index % 4 === 0 ? 45 : 0,
      manualOverride: false,
      manualOvertime: index > 0 && index % 4 === 0,
    };
  });
}

function managerAttendanceFacts(rows: ManagerAttendanceRow[]) {
  const working = rows.filter((row) => row.attendance !== "Inactive");
  const inside = working.filter(
    (row) => rowStatus(row.attendance) === "present" || rowStatus(row.attendance) === "late",
  );
  const late = working.filter((row) => rowStatus(row.attendance) === "late").length;
  const times = inside
    .map((row) => {
      const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(row.checkIn ?? "");
      if (!match) return null;
      let hour = Number(match[1]) % 12;
      if (match[3].toUpperCase() === "PM") hour += 12;
      return hour * 60 + Number(match[2]);
    })
    .filter((value): value is number => value !== null);
  const average = times.length
    ? Math.round(times.reduce((sum, value) => sum + value, 0) / times.length)
    : null;
  const clock = average === null
    ? "—"
    : `${String(Math.floor(average / 60) % 12 || 12).padStart(2, "0")}:${String(average % 60).padStart(2, "0")} ${average >= 720 ? "PM" : "AM"}`;

  return [
    { label: "Late arrivals", value: late, hint: "After 09:15 AM", color: late ? "#E57F1F" : undefined },
    { label: "Avg. check-in", value: clock, hint: `${times.length} checked in` },
    { label: "On time", value: inside.length ? `${Math.round(((inside.length - late) / inside.length) * 100)}%` : "—", hint: "Of those present", color: "#169A5F" },
    { label: "Corrections pending", value: 0, hint: "Regularization requests" },
  ];
}

const TeamAttendance: React.FC = () => {
  const [rows, setRows] = React.useState<ManagerAttendanceRow[]>(DEMO_ROWS);
  const [stats, setStats] = React.useState<TeamAttendanceStats | null>(DEMO_STATS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      const [statsResult, rowsResult] = await Promise.allSettled([
        employeeApi.get<{ stats: TeamAttendanceStats }>("/team/attendance/stats"),
        employeeApi.get<{ rows: TeamAttendanceRow[] }>("/team/attendance/rows"),
      ]);
      if (!active) return;

      if (statsResult.status === "fulfilled" && statsResult.value.data?.stats) {
        setStats(statsResult.value.data.stats);
      }
      if (rowsResult.status === "fulfilled" && rowsResult.value.data?.rows?.length) {
        setRows(
          rowsResult.value.data.rows.map((row, index) => ({
            ...row,
            _id: row._id || `employee-${index + 1}`,
            employeeCode:
              typeof row.employeeCode === "string"
                ? row.employeeCode
                : `EMP${String(index + 1).padStart(3, "0")}`,
            name: rowName(row, index),
            department: row.department || "General",
            designation: stringField(row, "designation") || "Employee",
          })),
        );
      }
      if (statsResult.status === "rejected" || rowsResult.status === "rejected") {
        setError("Live attendance data is unavailable. Sample employee data is shown.");
      }
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const total = stats?.total ?? rows.length;
  const present =
    stats?.present ??
    rows.filter((row) => rowStatus(row.attendance) === "present").length;
  const late =
    stats?.late ??
    rows.filter((row) => rowStatus(row.attendance) === "late").length;
  const absent =
    stats?.absent ??
    rows.filter((row) => rowStatus(row.attendance) === "absent").length;
  const onLeave =
    stats?.onLeave ??
    rows.filter((row) => rowStatus(row.attendance) === "leave").length;
  const presentAndLate = present + late;
  const percentage = (value: number) => (total ? Math.round((value / total) * 100) : 0);

  const attendancePeople: AttendanceDirectoryPerson[] = rows.map((row) => ({
    employeeCode: row.employeeCode,
    name: row.name,
    department: row.department,
    role: "employee",
  }));
  const manualAttendancePeople = attendancePeople.slice(0, 10);
  const initialRecords = React.useMemo(() => seedAttendanceRecords(rows), [rows]);

  const downloadAttendanceReport = () => {
    const names = new Map(attendancePeople.map((person) => [person.employeeCode, person]));
    downloadCsv(`attendance-${TODAY}.csv`, [
      ["Date", "ID", "Name", "Role", "Department", "Check In", "Check Out", "Status", "Overtime (minutes)"],
      ...initialRecords.map((record) => {
        const person = names.get(record.employeeCode);
        return [
          record.date,
          record.employeeCode,
          person?.name ?? record.employeeCode,
          "Employee",
          person?.department ?? "—",
          record.checkIn
            ? new Date(record.checkIn).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
          record.checkOut ?? "—",
          record.status,
          record.overtimeMinutes,
        ];
      }),
    ]);
  };

  return (
    <div className="p-4 pt-5 sm:p-6">
      <PageShell
        crumb="Attendance"
        title="Attendance Management"
        subtitle="Track attendance across your team and fix missed punches."
        icon={CalendarCheck2}
        actions={
          <span className="flex h-10 items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[13px] font-semibold text-[#10284A]">
            <CalendarDays size={15} className="text-[#2459A6]" />
            {fmtDate(TODAY)}
          </span>
        }
      >
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2 text-[12px] font-semibold text-rose-600">
          {error}
        </p>
      )}

      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Total Employees" value={loading ? "—" : total} sub="Expected today" icon={Users} tone="blue" />
        <OrgStatCard label="Present Today" value={loading ? "—" : presentAndLate} sub={`${percentage(presentAndLate)}% of team`} icon={CircleCheck} tone="green" />
        <OrgStatCard label="Absent Today" value={loading ? "—" : absent} sub={`${percentage(absent)}% · no leave applied`} icon={UserX} tone="red" />
        <OrgStatCard label="Late Today" value={loading ? "—" : late} sub="Checked in after 09:15 AM" icon={Clock3} tone="orange" />
      </StatCardPanel>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Attendance Trends" />
          <div className="mt-3">
            <Legend items={[["Present (%)", "#2F6BEA"]]} />
          </div>
          <div className="mt-2">
            <LineChart
              labels={WEEK_LABELS}
              series={[{ name: "Present", color: "#2F6BEA", values: WEEK_PRESENT, fill: true }]}
              yMin={60}
              yMax={100}
              suffix="%"
              dashed={90}
            />
          </div>
          <p className="mt-1 text-[11px] text-[#8795AA]">
            This week, % of employees present. Dashed line: 90% target.
          </p>
          <MiniFacts
            columns={4}
            items={[
              { label: "Best day", value: "92%", hint: "Monday", color: "#169A5F" },
              { label: "Lowest day", value: "79%", hint: "Saturday", color: "#E57F1F" },
              { label: "On target", value: "3/6", hint: "Days at 90% or more" },
              { label: "Late arrivals", value: late, hint: "After 09:15 AM", color: late ? "#E57F1F" : undefined },
            ]}
          />
        </Card>

        <Card className="flex flex-col">
          <CardTitle icon={Radio} title="Live Attendance" action={<Pill text="Live" tone="green" />} />
          <DonutPanel
            max={total}
            segments={[
              { value: presentAndLate, color: "#22B573" },
              { value: onLeave, color: "#F59E42" },
              { value: absent, color: "#EF5B67" },
            ]}
            center={
              <div>
                <p className="text-[24px] font-extrabold leading-none">{percentage(presentAndLate)}%</p>
                <p className="mt-1 text-[12px] font-bold">Present</p>
              </div>
            }
            legend={[
              { label: "Present", value: presentAndLate, color: "#22B573" },
              { label: "On Leave", value: onLeave, color: "#F59E42" },
              { label: "Absent", value: absent, color: "#EF5B67" },
              { label: "Checked in", value: `${presentAndLate}/${total}`, color: "#2F6BEA" },
            ]}
          />
          <MiniFacts items={managerAttendanceFacts(rows)} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <QuickActions onDownload={downloadAttendanceReport} />
        <AttendanceInsights />
      </div>

      <div id="attendance-calendar-select-person" className="scroll-mt-6">
        <ManagerAttendanceOverview
          employees={attendancePeople}
          managers={[]}
          hrAdmins={[]}
          initialDate={TODAY}
          employeeOnly
        />
      </div>

      <div id="manual-attendance" className="scroll-mt-6">
        <AttendanceRecords
          people={manualAttendancePeople}
          initialRecords={initialRecords}
          initialDate={TODAY}
          localOnly
          employeeOnly
        />
      </div>

      <LateArrivals
        people={attendancePeople}
        initialRecords={initialRecords}
        initialDate={TODAY}
        localOnly
      />
      </PageShell>
    </div>
  );
};

export default TeamAttendance;
