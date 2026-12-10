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
import { Card, CardTitle, Legend, LineChart, Pill, downloadCsv } from "../ManagerDashboard/ui";
import { DonutPanel, MiniFacts, OrgStatCard, PageShell } from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import { TODAY, WEEK_LABELS, WEEK_PRESENT, attendanceFacts, fmtDate } from "./data";
import type { Admin, AttendanceMark, Employee } from "./data";
import { useOrg } from "./store";
import QuickActions from "../HR-Admin/Attendance/QuickActions";
import AttendanceInsights from "../HR-Admin/Attendance/AttendanceInsights";
import ManagerAttendanceOverview from "../HR-Admin/Attendance/ManagerAttendanceOverview";
import AttendanceRecords from "../HR-Admin/Attendance/AttendanceRecords";
import LateArrivals from "../HR-Admin/Attendance/LateArrivals";
import type {
  AttendanceDirectoryPerson,
  AttendanceRecord,
  AttendanceStatus,
} from "../../lib/attendanceApi";

const adminAttendanceRoles = new Set<Admin["role"]>(["Manager", "HR Admin", "HR Manager"]);
const statusMap: Record<AttendanceMark, AttendanceStatus> = {
  Present: "present",
  Late: "late",
  Absent: "absent",
  "On Leave": "leave",
};
const adminStatusSamples: AttendanceStatus[] = ["present", "late", "present", "absent", "present"];

function orgAttendancePeople(employees: Employee[], admins: Admin[]) {
  const activeAttendanceAdmins = admins.filter(
    (admin) => admin.status === "Active" && adminAttendanceRoles.has(admin.role),
  );
  const adminNames = new Set(activeAttendanceAdmins.map((admin) => admin.name.trim().toLowerCase()));
  const employeePeople: AttendanceDirectoryPerson[] = employees
    .filter((employee) => employee.status !== "Inactive" && !adminNames.has(employee.name.trim().toLowerCase()))
    .map((employee) => ({
      employeeCode: employee.id,
      name: employee.name,
      department: employee.department,
      role: "employee",
    }));
  const managerPeople: AttendanceDirectoryPerson[] = activeAttendanceAdmins
    .filter((admin) => admin.role === "Manager")
    .map((admin) => ({
      employeeCode: admin.id,
      name: admin.name,
      department: admin.department,
      role: "manager",
      image: admin.image,
    }));
  const hrAdminPeople: AttendanceDirectoryPerson[] = activeAttendanceAdmins
    .filter((admin) => admin.role === "HR Admin" || admin.role === "HR Manager")
    .map((admin) => ({
      employeeCode: admin.id,
      name: admin.name,
      department: admin.department,
      role: "hr_admin",
      image: admin.image,
    }));
  return { employees: employeePeople, managers: managerPeople, hrAdmins: hrAdminPeople };
}

function toTimestamp(date: string, value: string) {
  const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(value.trim());
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return new Date(`${date}T${String(hour).padStart(2, "0")}:${match[2]}:00+05:30`).toISOString();
}

function seedAttendanceRecords(
  employees: Employee[],
  admins: Admin[],
  directory: ReturnType<typeof orgAttendancePeople>,
): AttendanceRecord[] {
  const allPeople = [...directory.employees, ...directory.managers, ...directory.hrAdmins];
  return allPeople.map((person, index) => {
    const employee = employees.find((candidate) => candidate.id === person.employeeCode);
    const admin = admins.find((candidate) => candidate.id === person.employeeCode);
    const status = employee
      ? statusMap[employee.attendance]
      : adminStatusSamples[index % adminStatusSamples.length];
    const checkIn = employee?.checkIn && employee.checkIn !== "—"
      ? employee.checkIn
      : status === "present" ? "08:52 AM" : status === "late" ? "09:28 AM" : "";
    const overtimeMinutes = admin && index % 4 === 0 ? 45 : 0;
    return {
      _id: `org-${person.role}-${person.employeeCode}-${TODAY}`,
      employeeCode: person.employeeCode,
      personRole: person.role,
      date: TODAY,
      status,
      checkIn: toTimestamp(TODAY, checkIn),
      checkOut: null,
      breakMinutes: 0,
      workingMinutes: 0,
      overtimeMinutes,
      manualOverride: false,
      manualOvertime: overtimeMinutes > 0,
    };
  });
}

const Attendance: React.FC = () => {
  const { data } = useOrg();
  const directory = React.useMemo(
    () => orgAttendancePeople(data.employees, data.admins),
    [data.employees, data.admins],
  );
  const attendancePeople = React.useMemo(
    () => [...directory.employees, ...directory.managers, ...directory.hrAdmins],
    [directory],
  );
  const initialRecords = React.useMemo(
    () => seedAttendanceRecords(data.employees, data.admins, directory),
    [data.employees, data.admins, directory],
  );

  const working = data.employees.filter((employee) => employee.status !== "Inactive");
  const total = working.length;
  const count = (mark: AttendanceMark) => working.filter((employee) => employee.attendance === mark).length;
  const present = count("Present") + count("Late");
  const percentage = (value: number) => total ? Math.round((value / total) * 100) : 0;

  const downloadAttendanceReport = () => {
    const people = [...directory.employees, ...directory.managers, ...directory.hrAdmins];
    const names = new Map(people.map((person) => [`${person.role}:${person.employeeCode}`, person]));
    downloadCsv(`attendance-${TODAY}.csv`, [
      ["Date", "ID", "Name", "Role", "Department", "Check In", "Check Out", "Status", "Overtime (minutes)"],
      ...initialRecords.map((record) => {
        const person = names.get(`${record.personRole}:${record.employeeCode}`);
        return [
          record.date,
          record.employeeCode,
          person?.name ?? record.employeeCode,
          record.personRole === "hr_admin" ? "HR Admin" : record.personRole === "manager" ? "Manager" : "Employee",
          person?.department ?? "—",
          record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—",
          record.checkOut ?? "—",
          record.status,
          record.overtimeMinutes,
        ];
      }),
    ]);
  };

  return (
    <PageShell
      crumb="Attendance"
      title="Attendance Management"
      subtitle="Track attendance across the organization and fix missed punches."
      icon={CalendarCheck2}
      actions={
        <span className="flex h-10 items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[13px] font-semibold text-[#10284A]">
          <CalendarDays size={15} className="text-[#2459A6]" />
          {fmtDate(TODAY)}
        </span>
      }
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Total Employees" value={total} sub="Expected today" icon={Users} tone="blue" />
        <OrgStatCard label="Present Today" value={present} sub={`${percentage(present)}% of workforce`} icon={CircleCheck} tone="green" />
        <OrgStatCard label="Absent Today" value={count("Absent")} sub={`${percentage(count("Absent"))}% · no leave applied`} icon={UserX} tone="red" />
        <OrgStatCard label="Late Today" value={count("Late")} sub="Checked in after 09:15 AM" icon={Clock3} tone="orange" />
      </StatCardPanel>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Attendance Trends" />
          <div className="mt-3"><Legend items={[["Present (%)", "#2F6BEA"]]} /></div>
          <div className="mt-2"><LineChart labels={WEEK_LABELS} series={[{ name: "Present", color: "#2F6BEA", values: WEEK_PRESENT, fill: true }]} yMin={60} yMax={100} suffix="%" dashed={90} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">This week, % of employees present. Dashed line: 90% target.</p>
          <MiniFacts columns={4} items={[
            { label: "Best day", value: "92%", hint: "Monday", color: "#169A5F" },
            { label: "Lowest day", value: "79%", hint: "Saturday", color: "#E57F1F" },
            { label: "On target", value: "3/6", hint: "Days at 90% or more" },
            { label: "Late arrivals", value: count("Late"), hint: "After 09:15 AM", color: count("Late") ? "#E57F1F" : undefined },
          ]} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={Radio} title="Live Attendance" action={<Pill text="Live" tone="green" />} />
          <DonutPanel
            max={total}
            segments={[{ value: present, color: "#22B573" }, { value: count("On Leave"), color: "#F59E42" }, { value: count("Absent"), color: "#EF5B67" }]}
            center={<div><p className="text-[24px] font-extrabold leading-none">{percentage(present)}%</p><p className="mt-1 text-[12px] font-bold">Present</p></div>}
            legend={[
              { label: "Present", value: present, color: "#22B573" },
              { label: "On Leave", value: count("On Leave"), color: "#F59E42" },
              { label: "Absent", value: count("Absent"), color: "#EF5B67" },
              { label: "Checked in", value: `${present}/${total}`, color: "#2F6BEA" },
            ]}
          />
          <MiniFacts items={attendanceFacts(data)} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <QuickActions onDownload={downloadAttendanceReport} />
        <AttendanceInsights />
      </div>

      <div id="attendance-calendar-select-person" className="scroll-mt-6">
        <ManagerAttendanceOverview
          employees={directory.employees}
          managers={directory.managers}
          hrAdmins={directory.hrAdmins}
          initialDate={TODAY}
        />
      </div>

      <div id="manual-attendance" className="scroll-mt-6">
        <AttendanceRecords
          people={attendancePeople}
          initialRecords={initialRecords}
          initialDate={TODAY}
          localOnly
        />
      </div>

      <LateArrivals
        people={attendancePeople}
        initialRecords={initialRecords}
        initialDate={TODAY}
        localOnly
      />
    </PageShell>
  );
};

export default Attendance;
