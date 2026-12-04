import React from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Building2, CalendarDays, Check, ClipboardCheck, Clock3, History, Megaphone, PieChart, Plane, UserPlus, UserRoundPlus, Users2, Wallet, X, Zap } from "lucide-react";
import { Card, CardTitle, Legend, LineChart, LinkButton } from "../ManagerDashboard/ui";
import { ActivityList, BarList, DashStat, DataTable, Footer, MiniFacts, PersonCell, QuickTiles, SmallButton, DonutPanel } from "./Layout";
import { WEEK_LABELS, WEEK_PRESENT, attendanceFacts, fmtDate, orgPath, weekFacts } from "./data";
import type { LeaveRequest } from "./data";
import { useOrg } from "./store";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { data, nameOf, decide } = useOrg();

  const working = data.employees.filter((e) => e.status !== "Inactive");
  const total = working.length;
  const count = (mark: string) => working.filter((e) => e.attendance === mark).length;
  const present = count("Present") + count("Late");
  const onLeave = count("On Leave");
  const absent = count("Absent");
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const pendingLeaves = data.leaves.filter((l) => l.status === "Pending");
  const pendingRegs = data.regularizations.filter((r) => r.status === "Pending");
  const joinedThisMonth = data.employees.filter((e) => e.joinDate >= "2026-11-01").length;

  const departments = data.departments.map((d) => {
    const headcount = data.employees.filter((e) => e.department === d.name && e.status !== "Inactive").length;
    return { label: d.name, value: headcount, max: Math.max(d.budget, headcount), color: d.color, caption: `${headcount} of ${d.budget} budgeted roles filled`, right: `${headcount}` };
  });

  return (
    <div className="space-y-5 px-4 py-4 lg:px-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashStat label="Total Employees" value={total} sub={`${joinedThisMonth} joined in the last month`} tone="blue" icon={Users2} onClick={() => navigate(orgPath("employees"))} />
        <DashStat label="Present Today" value={present} sub={`${pct(present)}% of workforce · ${count("Late")} late`} tone="green" icon={ClipboardCheck} onClick={() => navigate(orgPath("attendance"))} />
        <DashStat label="On Leave" value={onLeave} sub={`${pct(onLeave)}% of workforce`} tone="orange" icon={Plane} onClick={() => navigate(orgPath("leaves"))} />
        <DashStat label="Pending Approvals" value={pendingLeaves.length + pendingRegs.length} sub={`${pendingLeaves.length} leave · ${pendingRegs.length} attendance`} tone="purple" icon={Clock3} onClick={() => navigate(orgPath("leaves"))} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Attendance Trends" action={<LinkButton onClick={() => navigate(orgPath("attendance"))}>View Details</LinkButton>} />
          <div className="mt-3"><Legend items={[["Present (%)", "#2F6BEA"]]} /></div>
          <div className="mt-2"><LineChart labels={WEEK_LABELS} series={[{ name: "Present", color: "#2F6BEA", values: WEEK_PRESENT, fill: true }]} yMin={60} yMax={100} suffix="%" /></div>
          <MiniFacts columns={4} items={weekFacts()} />
        </Card>

        <Card className="flex flex-col">
          <CardTitle icon={PieChart} title="Workforce Today" />
          <DonutPanel
            max={total}
            segments={[{ value: present, color: "#2F6BEA" }, { value: onLeave, color: "#F59E42" }, { value: absent, color: "#C5CEDC" }]}
            center={<div><p className="text-[24px] font-extrabold leading-none">{pct(present)}%</p><p className="mt-1 text-[12px] font-bold">Present</p></div>}
            legend={[{ label: "Present", value: present, color: "#2F6BEA" }, { label: "On Leave", value: onLeave, color: "#F59E42" }, { label: "Absent", value: absent, color: "#C5CEDC" }]}
          />
          <MiniFacts items={attendanceFacts(data)} />
        </Card>
      </div>

      <Card>
        <CardTitle icon={CalendarDays} title="Pending Leave Requests" action={<LinkButton onClick={() => navigate(orgPath("leaves"))}>View All</LinkButton>} />
        <DataTable<LeaveRequest>
          rows={pendingLeaves.slice(0, 4)}
          rowKey={(l) => l.id}
          minWidth={820}
          empty="No leave requests are waiting — new ones appear here as employees apply."
          columns={[
            { label: "Employee", render: (l) => <PersonCell name={nameOf(l.employeeId)} /> },
            { label: "Leave Type", render: (l) => l.type },
            { label: "Duration", render: (l) => `${fmtDate(l.from, false)} – ${fmtDate(l.to, false)} · ${l.days}d` },
            { label: "Reason", render: (l) => <span className="block max-w-[200px] truncate">{l.reason}</span> },
            { label: "Applied On", render: (l) => fmtDate(l.appliedOn) },
            {
              label: "Action",
              render: (l) => (
                <div className="flex items-center gap-2">
                  <SmallButton tone="solid" onClick={() => decide("leaves", l.id, "Approved")}><Check size={13} />Approve</SmallButton>
                  <SmallButton onClick={() => decide("leaves", l.id, "Rejected")}><X size={13} />Reject</SmallButton>
                </div>
              ),
            },
          ]}
        />
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle icon={Building2} title="Departments" action={<LinkButton onClick={() => navigate(orgPath("departments"))}>View All</LinkButton>} />
          <BarList items={departments} twoColumn />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={Zap} title="Quick Actions" />
          <QuickTiles
            items={[
              ["Add Employee", UserPlus, () => navigate(`${orgPath("employees")}?new=1`)],
              ["Invite HR / Manager", UserRoundPlus, () => navigate(`${orgPath("admins")}?new=1`)],
              ["Run Payroll", Wallet, () => navigate(orgPath("payroll"))],
              ["New Announcement", Megaphone, () => navigate(`${orgPath("announcements")}?new=1`)],
            ]}
          />
        </Card>
      </div>

      <Card>
        <CardTitle icon={History} title="Recent Activity" />
        <ActivityList items={data.activity.slice(0, 6)} empty="No activity yet — changes you make across the dashboard are listed here." />
      </Card>

      <Footer />
    </div>
  );
};

export default Home;
