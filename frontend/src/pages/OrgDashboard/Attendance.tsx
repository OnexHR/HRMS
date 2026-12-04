import React from "react";
import { BarChart3, CalendarCheck2, CalendarDays, Check, CircleCheck, Clock3, Download, Radio, UserX, Users, X } from "lucide-react";
import { Card, CardTitle, Legend, LineChart, Pill, PrimaryButton, StatCard, downloadCsv } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, MiniFacts, PageShell, PersonCell, SmallButton, Tabs, DonutPanel, DetailDialog } from "./Layout";
import { TODAY, WEEK_LABELS, WEEK_PRESENT, attendanceFacts, fmtDate, weekFacts } from "./data";
import type { AttendanceMark, Employee, Regularization } from "./data";
import { useOrg, useTab } from "./store";

const MARKS: AttendanceMark[] = ["Present", "Late", "Absent", "On Leave"];

const Attendance: React.FC = () => {
  const { data, nameOf, decide, notify } = useOrg();
  const [tab, setTab] = useTab(["today", "department", "regularizations"] as const, "today");
  const [department, setDepartment] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [detail, setDetail] = React.useState<Employee | null>(null);

  const working = data.employees.filter((e) => e.status !== "Inactive");
  const total = working.length;
  const n = (mark: AttendanceMark) => working.filter((e) => e.attendance === mark).length;
  const present = n("Present") + n("Late");
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0);
  const rows = working.filter((e) => (!department || e.department === department) && (!status || e.attendance === status) && (!search.trim() || e.name.toLowerCase().includes(search.trim().toLowerCase())));
  const byDepartment = data.departments.map((d) => {
    const people = working.filter((e) => e.department === d.name);
    return { name: d.name, total: people.length, present: people.filter((e) => e.attendance === "Present").length, late: people.filter((e) => e.attendance === "Late").length, absent: people.filter((e) => e.attendance === "Absent").length, leave: people.filter((e) => e.attendance === "On Leave").length };
  });

  const exportReport = () => {
    downloadCsv(`attendance-${TODAY}.csv`, [["Employee ID", "Name", "Department", "Check In", "Check Out", "Status"], ...rows.map((e) => [e.id, e.name, e.department, e.checkIn, e.checkOut, e.attendance])]);
    notify(`Exported today's attendance for ${rows.length} employees.`);
  };

  return (
    <PageShell
      crumb="Attendance"
      title="Attendance Management"
      subtitle="Track attendance across the organization and fix missed punches."
      icon={CalendarCheck2}
      actions={<span className="flex h-10 items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[13px] font-semibold text-[#10284A]"><CalendarDays size={15} className="text-[#2459A6]" />{fmtDate(TODAY)}</span>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={total} sub="Expected today" icon={Users} tone="blue" />
        <StatCard label="Present Today" value={present} sub={`${pct(present)}% of workforce`} icon={CircleCheck} tone="green" />
        <StatCard label="Absent Today" value={n("Absent")} sub={`${pct(n("Absent"))}% · no leave applied`} icon={UserX} tone="red" />
        <StatCard label="Late Today" value={n("Late")} sub="Checked in after 09:15 AM" icon={Clock3} tone="orange" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Attendance Trends" />
          <div className="mt-3"><Legend items={[["Present (%)", "#2F6BEA"]]} /></div>
          <div className="mt-2"><LineChart labels={WEEK_LABELS} series={[{ name: "Present", color: "#2F6BEA", values: WEEK_PRESENT, fill: true }]} yMin={60} yMax={100} suffix="%" dashed={90} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">This week, % of employees present. Dashed line: 90% target.</p>
          <MiniFacts columns={4} items={weekFacts()} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={Radio} title="Live Attendance" action={<Pill text="Live" tone="green" />} />
          <DonutPanel
            max={total}
            segments={[{ value: present, color: "#22B573" }, { value: n("On Leave"), color: "#F59E42" }, { value: n("Absent"), color: "#EF5B67" }]}
            center={<div><p className="text-[24px] font-extrabold leading-none">{pct(present)}%</p><p className="mt-1 text-[12px] font-bold">Present</p></div>}
            legend={[{ label: "Present", value: present, color: "#22B573" }, { label: "On Leave", value: n("On Leave"), color: "#F59E42" }, { label: "Absent", value: n("Absent"), color: "#EF5B67" }, { label: "Checked in", value: `${present}/${total}`, color: "#2F6BEA" }]}
          />
          <MiniFacts items={attendanceFacts(data)} />
        </Card>
      </div>

      <Card>
        <Tabs
          tabs={[["today", "Today's Attendance"], ["department", "Department View"], ["regularizations", `Regularizations (${data.regularizations.filter((r) => r.status === "Pending").length})`]] as const}
          value={tab}
          onChange={setTab}
          right={<PrimaryButton outline onClick={exportReport}><Download size={16} /> Export Report</PrimaryButton>}
        />

        {tab === "today" && (
          <>
            <div className="mt-4">
              <FilterRow
                filters={[{ value: department, onChange: setDepartment, allLabel: "All Departments", options: data.departments.map((d) => d.name) }, { value: status, onChange: setStatus, allLabel: "All Status", options: MARKS }]}
                search={{ value: search, onChange: setSearch, placeholder: "Search employee..." }}
              />
            </div>
            <DataTable<Employee>
              rows={rows}
              rowKey={(e) => e.id}
              noun="employees"
              minWidth={820}
              empty="No attendance records match these filters."
              columns={[
                { label: "Employee", render: (e) => <PersonCell name={e.name} sub={e.id} /> },
                { label: "Department", render: (e) => e.department },
                { label: "Designation", render: (e) => e.designation },
                { label: "Check In", render: (e) => e.checkIn },
                { label: "Check Out", render: (e) => e.checkOut },
                { label: "Status", render: (e) => <Pill text={e.attendance} /> },
                { label: "Action", render: (e) => <SmallButton onClick={() => setDetail(e)}>View</SmallButton> },
              ]}
            />
          </>
        )}

        {tab === "department" && (
          <DataTable<(typeof byDepartment)[number]>
            rows={byDepartment}
            rowKey={(d) => d.name}
            minWidth={600}
            empty="No departments yet."
            columns={[
              { label: "Department", render: (d) => <span className="font-semibold">{d.name}</span> },
              { label: "Total", render: (d) => d.total },
              { label: "Present", render: (d) => d.present },
              { label: "Late", render: (d) => d.late },
              { label: "Absent", render: (d) => d.absent },
              { label: "On Leave", render: (d) => d.leave },
              { label: "Attendance", render: (d) => <b>{d.total ? Math.round(((d.present + d.late) / d.total) * 100) : 0}%</b> },
            ]}
          />
        )}

        {tab === "regularizations" && (
          <DataTable<Regularization>
            rows={data.regularizations}
            rowKey={(r) => r.id}
            minWidth={820}
            empty="No correction requests — employees raise these when they miss a check-in."
            columns={[
              { label: "Employee", render: (r) => <PersonCell name={nameOf(r.employeeId)} /> },
              { label: "Date", render: (r) => fmtDate(r.date) },
              { label: "Requested Time", render: (r) => r.requested },
              { label: "Reason", render: (r) => r.reason },
              { label: "Status", render: (r) => <Pill text={r.status} /> },
              {
                label: "Action",
                render: (r) => (r.status === "Pending" ? (
                  <div className="flex gap-2">
                    <SmallButton tone="solid" onClick={() => decide("regularizations", r.id, "Approved")}><Check size={13} />Approve</SmallButton>
                    <SmallButton onClick={() => decide("regularizations", r.id, "Rejected")}><X size={13} />Reject</SmallButton>
                  </div>
                ) : <span className="text-[12px] text-[#8795AA]">Decided</span>),
              },
            ]}
          />
        )}
      </Card>

      {detail && (
        <DetailDialog title={detail.name} subtitle={`${detail.designation} · ${detail.department}`} onClose={() => setDetail(null)}
          rows={[["Date", fmtDate(TODAY)], ["Status", detail.attendance], ["Check In", detail.checkIn], ["Check Out", detail.checkOut], ["Location", detail.location], ["Reports To", detail.manager]]} />
      )}
    </PageShell>
  );
};

export default Attendance;
