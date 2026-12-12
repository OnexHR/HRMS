import React from "react";
import {
  BarChart3, CalendarDays, CalendarRange, CircleCheck, CircleX, ClipboardList, Clock3,
  Coins, Pencil, Scale, UserCheck, Wallet,
} from "lucide-react";
import EmployeeLeaveRequests, {
  type EmployeeLeaveRequest,
} from "../HR-Admin/LeaveManagement/EmployeeLeaveRequests";
import LeaveHistory, {
  type LeaveHistoryEntry,
} from "../HR-Admin/LeaveManagement/LeaveHistory";
import LeavePolicySummary, {
  type LeavePolicyKey,
  type LeavePolicySummaryItem,
  type LeavePolicySummaryPerson,
} from "../HR-Admin/LeaveManagement/LeavePolicySummary";
import RecentLeaveActivity, {
  type LeaveActivity,
} from "../HR-Admin/LeaveManagement/RecentLeaveActivity";
import TeamLeaveOverview, {
  type UpcomingLeave,
} from "../HR-Admin/LeaveManagement/TeamLeaveOverview";
import { Card, CardTitle, Legend, LineChart } from "../ManagerDashboard/ui";
import {
  Modal, ModalButtons, OrgStatCard, PageShell, SelectField, SmallButton, TextField, ToggleRow,
  MiniFacts,
} from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import {
  adminForPerson, fmtDate, getLeaveRequesterGroup, TODAY,
} from "./data";
import type {
  LeavePolicy, LeaveRequest, LeaveRules, RequestStatus,
} from "./data";
import { useOrg } from "./store";

const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const monthName = (ym: string) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", { month: "short" });

type LeavesProps = {
  employeeOnly?: boolean;
};

const Leaves: React.FC<LeavesProps> = ({ employeeOnly = false }) => {
  const { data, nameOf, decide } = useOrg();
  const [editingPolicy, setEditingPolicy] = React.useState(false);
  const [requesterFilter, setRequesterFilter] = React.useState<
    "all" | "employee" | "manager" | "admin"
  >(employeeOnly ? "employee" : "all");
  const allLeaves = employeeOnly
    ? data.leaves.filter(
        (leave) =>
          getLeaveRequesterGroup(leave.employeeId, data.admins, data.employees) === "employee",
      )
    : data.leaves;
  const byStatus = (status: LeaveRequest["status"]) =>
    allLeaves.filter((leave) => leave.status === status);
  const pendingLeaves = byStatus("Pending");
  const maxQuota = Math.max(1, ...data.leavePolicy.map((policy) => policy.quota));
  const trend = (status: LeaveRequest["status"]) =>
    MONTHS.map((month) =>
      allLeaves.filter((leave) => leave.status === status && leave.from.startsWith(month)).length,
    );
  const usedDays = (type: LeaveRequest["type"]) =>
    allLeaves
      .filter((leave) => leave.type === type && leave.status === "Approved")
      .reduce((sum, leave) => sum + leave.days, 0);

  const getPersonInfo = (leave: LeaveRequest) => {
    const admin = adminForPerson(leave.employeeId, data.admins, data.employees);
    const employee = data.employees.find((person) => person.id === leave.employeeId);
    return {
      admin,
      employee,
      name: nameOf(leave.employeeId),
      department: admin?.department ?? employee?.department ?? "—",
      reportingManager: admin?.reportingTo ?? employee?.manager ?? "Organization Admin",
    };
  };
  const requesterGroup = (leave: LeaveRequest) =>
    getLeaveRequesterGroup(leave.employeeId, data.admins, data.employees);
  const formatDates = (leave: LeaveRequest) =>
    leave.from === leave.to
      ? fmtDate(leave.from, false)
      : `${fmtDate(leave.from, false)} – ${fmtDate(leave.to, false)}`;

  const requesterRoleLabel = (leave: LeaveRequest) => {
    const group = requesterGroup(leave);
    return group === "employee"
      ? "Employee"
      : group === "manager"
        ? "Manager"
        : group === "hrAdmin"
          ? "HR Admin"
          : "Other Admin";
  };
  const toEmployeeRequest = (leave: LeaveRequest): EmployeeLeaveRequest => {
    const person = getPersonInfo(leave);
    return {
      requestId: leave.id,
      employeeId: leave.employeeId,
      name: person.name,
      role: requesterRoleLabel(leave),
      department: person.department,
      type: leave.type,
      dates: formatDates(leave),
      fromDate: leave.from,
      toDate: leave.to,
      days: leave.days,
      dayType: leave.dayType ?? "Full Day",
      reportingManager: person.reportingManager,
      contactWhileOnLeave: leave.contactWhileOnLeave ?? "Not provided",
      reason: leave.reason,
      attachments: leave.attachments ?? [],
      status: leave.status,
    };
  };
  const allRequesterRequests = allLeaves.map((leave) => ({
    group: requesterGroup(leave),
    request: toEmployeeRequest(leave),
  }));
  const visibleRequesterRequests = allRequesterRequests.filter(({ group }) =>
    requesterFilter === "all"
      ? true
      : requesterFilter === "admin"
        ? group === "hrAdmin" || group === "otherAdmin"
        : group === requesterFilter,
  );
  const requesterFilterOptions = [
    { value: "all" as const, label: "All", count: allRequesterRequests.length },
    {
      value: "employee" as const,
      label: "Employees",
      count: allRequesterRequests.filter(({ group }) => group === "employee").length,
    },
    {
      value: "manager" as const,
      label: "Managers",
      count: allRequesterRequests.filter(({ group }) => group === "manager").length,
    },
    {
      value: "admin" as const,
      label: "Admins",
      count: allRequesterRequests.filter(({ group }) => group === "hrAdmin" || group === "otherAdmin").length,
    },
  ];
  const requestToolbar = !employeeOnly ? (
    <div
      role="group"
      aria-label="Filter leave requests by requester type"
      className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-blue-100 bg-[#F8FAFF] p-1"
    >
      {requesterFilterOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={requesterFilter === option.value}
          onClick={() => setRequesterFilter(option.value)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
            requesterFilter === option.value
              ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-sm"
              : "text-[#2459A6] hover:bg-blue-100"
          }`}
        >
          {option.label}
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] ${
              requesterFilter === option.value ? "bg-white/20 text-white" : "bg-white text-[#2459A6]"
            }`}
          >
            {option.count}
          </span>
        </button>
      ))}
    </div>
  ) : undefined;

  const updateLeaveStatus = (requestId: string | undefined, status: RequestStatus) => {
    if (!requestId) throw new Error("Cannot update a leave request without its request ID.");
    decide("leaves", requestId, status);
  };

  const historicalEntries: LeaveHistoryEntry[] = allLeaves
    .filter((leave) => leave.status !== "Pending")
    .sort((a, b) => b.from.localeCompare(a.from))
    .map((leave) => {
      const person = getPersonInfo(leave);
      const group = requesterGroup(leave);
      const role: LeaveHistoryEntry["role"] =
        group === "employee"
          ? "Employee"
          : group === "manager"
            ? "Manager"
            : group === "hrAdmin"
              ? "HR Admin"
              : "Other Admin";
      return {
        requestId: leave.id,
        id: leave.employeeId,
        name: person.name,
        role,
        department: person.department,
        leaveType: leave.type,
        fromDate: leave.from,
        toDate: leave.to,
        days: leave.days,
        dayType: leave.dayType ?? "Full Day",
        reportingManager: person.reportingManager,
        contactWhileOnLeave: leave.contactWhileOnLeave ?? "Not provided",
        reason: leave.reason,
        attachments: leave.attachments ?? [],
        decision: leave.status as "Approved" | "Rejected",
        decidedBy: leave.approvingAuthority ?? data.admin.name,
        approverRole: leave.approvingAuthority ?? "Organization Admin",
      };
    });

  const currentRequests = allLeaves.filter(
    (leave) => leave.status === "Approved" && leave.from <= TODAY && leave.to >= TODAY,
  );
  const teamSize = employeeOnly
    ? data.employees.filter((employee) => employee.status !== "Inactive").length
    : data.employees.filter((employee) => employee.status !== "Inactive").length +
      data.admins.filter((admin) => admin.status === "Active").length;
  const peopleOnLeave = new Set(currentRequests.map((leave) => leave.employeeId)).size;
  const availablePeople = Math.max(0, teamSize - peopleOnLeave);
  const upcomingLeaves: UpcomingLeave[] = allLeaves
    .filter((leave) => leave.status === "Approved" && leave.to >= TODAY && leave.from > TODAY)
    .sort((a, b) => a.from.localeCompare(b.from))
    .slice(0, 8)
    .map((leave) => {
      const person = getPersonInfo(leave);
      return {
        id: leave.id,
        name: person.name,
        department: person.department,
        dates: formatDates(leave),
        type: leave.type,
      };
    });
  const recentActivities: LeaveActivity[] = [...allLeaves]
    .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))
    .slice(0, 8)
    .map((leave) => ({
      employee: nameOf(leave.employeeId),
      action:
        leave.status === "Pending"
          ? "Leave request submitted"
          : `Request currently ${leave.status.toLowerCase()}`,
      type: leave.type,
      date: `Applied ${fmtDate(leave.appliedOn)}`,
      status: leave.status,
    }));

  const policyKey = (type: LeavePolicy["type"]): LeavePolicyKey => {
    if (type === "Casual Leave") return "casual";
    if (type === "Sick Leave") return "sick";
    if (type === "Earned Leave") return "earned";
    return "unpaid";
  };
  const summaryPolicies: LeavePolicySummaryItem[] = data.leavePolicy.map((policy) => ({
    key: policyKey(policy.type),
    name: policy.type,
    days: policy.quota ? `${policy.quota} days / year` : "As approved",
    detail: [
      policy.paid ? "Paid leave" : "Unpaid leave",
      policy.carryForward ? `Carry forward ${policy.carryForward}` : "No carry forward",
      `Max ${policy.maxConsecutive} at a time`,
      policy.docAfterDays ? `Proof after ${policy.docAfterDays} days` : null,
    ]
      .filter(Boolean)
      .join(" · "),
    total: policy.quota ? policy.quota + policy.carryForward : null,
    color:
      policy.type === "Casual Leave"
        ? "bg-blue-500"
        : policy.type === "Sick Leave"
          ? "bg-green-500"
          : policy.type === "Earned Leave"
            ? "bg-purple-500"
            : "bg-orange-500",
  }));
  const summaryPeople: LeavePolicySummaryPerson[] = [
    ...data.employees.map((person) => ({
      id: person.id,
      name: person.name,
      role: "Employee" as const,
      department: person.department,
    })),
    ...(employeeOnly
      ? []
      : data.admins.map((person) => ({
          id: person.id,
          name: person.name,
          role:
            getLeaveRequesterGroup(person.id, data.admins, data.employees) === "hrAdmin"
              ? ("HR Admin" as const)
              : getLeaveRequesterGroup(person.id, data.admins, data.employees) === "manager"
                ? ("Manager" as const)
                : ("Other Admin" as const),
          department: person.department,
        }))),
  ].map((person) => ({
    ...person,
    usage: data.leavePolicy.reduce<Partial<Record<LeavePolicyKey, number>>>((usage, policy) => {
      usage[policyKey(policy.type)] = allLeaves
        .filter(
          (leave) =>
            leave.employeeId === person.id &&
            leave.type === policy.type &&
            leave.status === "Approved" &&
            leave.from.startsWith(String(new Date().getFullYear())),
        )
        .reduce((sum, leave) => sum + leave.days, 0);
      return usage;
    }, {}),
  }));

  return (
    <PageShell
      crumb="Leave Management"
      title="Leave Management"
      subtitle={
        employeeOnly
          ? "Review employee leave requests, approvals and leave policies."
          : "Review leave requests from employees, managers, and HR team members, and manage policy and holidays."
      }
      icon={ClipboardList}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard
          label="All Requests"
          value={allLeaves.length}
          sub={employeeOnly ? "Employee requests only" : "Employee, manager & HR team"}
          icon={CalendarDays}
          tone="blue"
        />
        <OrgStatCard
          label="Approved"
          value={byStatus("Approved").length}
          sub={`${byStatus("Approved").reduce((sum, leave) => sum + leave.days, 0)} days in total`}
          icon={CircleCheck}
          tone="green"
        />
        <OrgStatCard
          label="Pending Requests"
          value={pendingLeaves.length}
          sub="Awaiting your decision"
          icon={Clock3}
          tone="orange"
        />
        <OrgStatCard
          label="Rejected"
          value={byStatus("Rejected").length}
          sub="All requesters"
          icon={CircleX}
          tone="purple"
        />
      </StatCardPanel>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr] 2xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Leave Trends" />
          <div className="mt-3">
            <Legend
              items={[
                ["Approved", "#2F6BEA"],
                ["Pending", "#F59E42"],
                ["Rejected", "#EF5B67"],
              ]}
            />
          </div>
          <div className="mt-2">
            <LineChart
              labels={MONTHS.map(monthName)}
              yMax={
                Math.ceil(
                  Math.max(4, ...trend("Approved"), ...trend("Pending"), ...trend("Rejected")) / 4,
                ) * 4
              }
              showValues={false}
              series={[
                { name: "Approved", color: "#2F6BEA", values: trend("Approved") },
                { name: "Pending", color: "#F59E42", values: trend("Pending") },
                { name: "Rejected", color: "#EF5B67", values: trend("Rejected") },
              ]}
            />
          </div>
          <p className="mt-1 text-[11px] text-[#8795AA]">
            Requests counted by the month the leave starts.
          </p>
          <MiniFacts
            columns={4}
            items={(() => {
              const approved = byStatus("Approved");
              const decided = allLeaves.filter((leave) => leave.status !== "Pending");
              const byType = data.leavePolicy
                .map((policy) => ({
                  type: policy.type,
                  days: approved
                    .filter((leave) => leave.type === policy.type)
                    .reduce((sum, leave) => sum + leave.days, 0),
                }))
                .sort((a, b) => b.days - a.days);
              return [
                {
                  label: "Days taken",
                  value: approved.reduce((sum, leave) => sum + leave.days, 0),
                  hint: "All approved requests",
                },
                {
                  label: "Avg. request",
                  value: allLeaves.length
                    ? `${(allLeaves.reduce((sum, leave) => sum + leave.days, 0) / allLeaves.length).toFixed(1)}d`
                    : "—",
                  hint: "Length of a request",
                },
                {
                  label: "Most used",
                  value: byType[0]?.days ? byType[0].type.replace(" Leave", "") : "—",
                  hint: byType[0]?.days ? `${byType[0].days} days` : "No leave yet",
                },
                {
                  label: "Approval rate",
                  value: decided.length
                    ? `${Math.round((approved.length / decided.length) * 100)}%`
                    : "—",
                  hint: `${decided.length} decided`,
                  color: "#169A5F",
                },
              ];
            })()}
          />
        </Card>

        <Card className="flex flex-col">
          <CardTitle
            icon={Scale}
            title="Leave Policy"
            action={employeeOnly ? undefined : (
              <SmallButton onClick={() => setEditingPolicy(true)}>
                <Pencil size={12} />
                Edit
              </SmallButton>
            )}
          />
          <div className="mt-4 space-y-3.5">
            {data.leavePolicy.map((policy) => (
              <div key={policy.type}>
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <p className="flex items-center gap-2 font-bold">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: policy.color }} />
                    {policy.type}
                    {!policy.paid && (
                      <span className="rounded-full bg-[#F1F4F8] px-1.5 py-0.5 text-[9px] font-bold text-[#687990]">
                        UNPAID
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-[#8795AA]">
                      · {usedDays(policy.type)} taken
                    </span>
                  </p>
                  <span className="shrink-0 text-[11px] font-semibold text-[#4B5F7D]">
                    {policy.quota ? `${policy.quota} days / year` : "As approved"}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(policy.quota / maxQuota) * 100}%`,
                      background: policy.color,
                    }}
                  />
                </div>
                <p className="mt-1 truncate text-[11px] text-[#617492]">
                  {[
                    policy.carryForward ? `Carry forward ${policy.carryForward}` : "No carry forward",
                    `Max ${policy.maxConsecutive} at a time`,
                    `${policy.accrual} accrual`,
                    policy.docAfterDays ? `Proof after ${policy.docAfterDays}d` : null,
                    policy.encashable ? "Encashable" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-[#F8FAFD] px-4 py-3">
            {(
              [
                ["Entitlement", `${data.leavePolicy.reduce((sum, policy) => sum + policy.quota, 0)} days / person`],
                ["Leave year starts", data.leaveRules.yearStart],
                ["Approved by", data.leaveRules.approval],
                ["Planned-leave notice", `${data.leaveRules.noticeDays} days`],
                ["Half days", data.leaveRules.halfDay ? "Allowed" : "Not allowed"],
                ["Sandwich rule", data.leaveRules.sandwich ? "On — weekends count" : "Off"],
              ] as const
            ).map(([label, value], index) => (
              <div key={label} className={`min-w-0 ${index >= 4 ? "hidden 2xl:block" : ""}`}>
                <dt className="text-[10.5px] font-semibold text-[#6B7C99]">{label}</dt>
                <dd className="mt-0.5 text-[13px] font-bold leading-snug text-[#10284A]">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <EmployeeLeaveRequests
        title="Leave Requests"
        requesterLabel="Employee"
        showRole={!employeeOnly}
        toolbar={requestToolbar}
        requests={visibleRequesterRequests.map(({ request }) => request)}
        onStatusChange={(request, status) => updateLeaveStatus(request.requestId, status)}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TeamLeaveOverview
          summary={{
            teamMembers: teamSize,
            available: availablePeople,
            onLeave: peopleOnLeave,
          }}
          upcomingLeaves={upcomingLeaves}
        />
        <RecentLeaveActivity activities={recentActivities} />
      </div>

      <LeavePolicySummary
        people={summaryPeople}
        policies={summaryPolicies}
        employeeOnly={employeeOnly}
      />
      <LeaveHistory
        entries={historicalEntries}
        employeeOnly={employeeOnly}
        onStatusChange={(entry, status) => updateLeaveStatus(entry.requestId, status)}
      />

      {editingPolicy && <PolicyForm onClose={() => setEditingPolicy(false)} />}
    </PageShell>
  );
};

/* ---------- leave policy editor ---------- */
type NumKey = "quota" | "carryForward" | "maxConsecutive" | "docAfterDays";
const NUM_FIELDS: Array<[NumKey, string, string]> = [
  ["quota", "Days per year", "0 = no fixed quota (as approved)"],
  ["carryForward", "Carry forward (max days)", "Unused days moved to next year"],
  ["maxConsecutive", "Max days at a time", "Longest single request"],
  ["docAfterDays", "Proof needed after (days)", "0 = never ask for a document"],
];

function PolicyForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  type Draft = Omit<LeavePolicy, NumKey> & Record<NumKey, string>;
  const [rows, setRows] = React.useState<Draft[]>(() =>
    data.leavePolicy.map((policy) => ({
      ...policy,
      quota: String(policy.quota),
      carryForward: String(policy.carryForward),
      maxConsecutive: String(policy.maxConsecutive),
      docAfterDays: String(policy.docAfterDays),
    })),
  );
  const [rules, setRules] = React.useState<LeaveRules & { notice: string }>({
    ...data.leaveRules,
    notice: String(data.leaveRules.noticeDays),
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const update = (index: number, patch: Partial<Draft>) =>
    setRows((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    );

  const save = () => {
    const nextErrors: Record<string, string> = {};
    const whole = (value: string, min: number, max: number) =>
      /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max;
    rows.forEach((row, index) => {
      if (!whole(row.quota, 0, 365)) nextErrors[`${index}.quota`] = "Whole number, 0–365.";
      if (!whole(row.carryForward, 0, 365)) {
        nextErrors[`${index}.carryForward`] = "Whole number, 0–365.";
      } else if (Number(row.quota) > 0 && Number(row.carryForward) > Number(row.quota) * 3) {
        nextErrors[`${index}.carryForward`] = "Can't exceed 3× the yearly quota.";
      }
      if (!whole(row.maxConsecutive, 1, 365)) {
        nextErrors[`${index}.maxConsecutive`] = "Whole number, 1–365.";
      } else if (Number(row.quota) > 0 && Number(row.maxConsecutive) > Number(row.quota)) {
        nextErrors[`${index}.maxConsecutive`] = `Can't be more than the ${row.quota} days a year.`;
      }
      if (!whole(row.docAfterDays, 0, 365)) {
        nextErrors[`${index}.docAfterDays`] = "Whole number, 0–365.";
      }
    });
    if (!whole(rules.notice, 0, 90)) nextErrors.notice = "Whole number, 0–90.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      notify("Some values need fixing — they're highlighted in red.", "danger");
      return;
    }
    set("leavePolicy", () =>
      rows.map((row) => ({
        ...row,
        quota: Number(row.quota),
        carryForward: Number(row.carryForward),
        maxConsecutive: Number(row.maxConsecutive),
        docAfterDays: Number(row.docAfterDays),
      })),
    );
    set("leaveRules", () => ({
      yearStart: rules.yearStart,
      approval: rules.approval,
      noticeDays: Number(rules.notice),
      sandwich: rules.sandwich,
      halfDay: rules.halfDay,
    }));
    log("Updated the leave policy", "purple");
    notify("Leave policy saved. It applies to new requests from today.");
    onClose();
  };

  return (
    <Modal
      title="Edit Leave Policy"
      icon={Scale}
      onClose={onClose}
      xl
      footer={
        <ModalButtons
          gradient
          onCancel={onClose}
          onSubmit={save}
          submitLabel="Save Policy"
        />
      }
    >
      <p className="text-[12px] text-[#617492]">
        Set how much of each leave type people get, what carries over and what needs approval.
        Changes apply to new requests.
      </p>
      <div className="mt-4 space-y-4">
        {rows.map((row, index) => (
          <section key={row.type} className="rounded-xl border border-[#E6ECF6] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-[14px] font-extrabold text-[#10284A]">
                <span className="h-3 w-3 rounded-full" style={{ background: row.color }} />
                {row.type}
              </p>
              <span className="text-[11px] text-[#8795AA]">{usedLabel(data, row.type)}</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {NUM_FIELDS.map(([key, label, hint]) => (
                <TextField
                  key={key}
                  label={label}
                  type="number"
                  value={row[key]}
                  onChange={(value) => update(index, { [key]: value } as Partial<Draft>)}
                  error={errors[`${index}.${key}`]}
                  hint={hint}
                />
              ))}
              <SelectField
                label="Accrual"
                value={row.accrual}
                onChange={(value) =>
                  update(index, { accrual: (value || "Monthly") as LeavePolicy["accrual"] })
                }
                options={["Monthly", "Quarterly", "Yearly"]}
              />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#F0F3F8] pt-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-[#E6ECF6] bg-[#FBFDFF] px-3">
                <ToggleRow
                  icon={Wallet}
                  label="Paid leave"
                  detail="Salary isn't cut for these days"
                  checked={row.paid}
                  onChange={() => update(index, { paid: !row.paid })}
                  plain
                  spacious
                  gradientSwitch
                />
              </div>
              <div className="rounded-xl border border-[#E6ECF6] bg-[#FBFDFF] px-3">
                <ToggleRow
                  icon={Coins}
                  label="Encashable"
                  detail="Unused days paid out at year end"
                  checked={row.encashable}
                  onChange={() => update(index, { encashable: !row.encashable })}
                  plain
                  spacious
                  gradientSwitch
                />
              </div>
              <div className="rounded-xl border border-[#E6ECF6] bg-[#FBFDFF] px-3">
                <ToggleRow
                  icon={UserCheck}
                  label="During probation"
                  detail="New joiners can take it"
                  checked={row.duringProbation}
                  onChange={() => update(index, { duringProbation: !row.duringProbation })}
                  plain
                  spacious
                  gradientSwitch
                />
              </div>
            </div>
          </section>
        ))}

        <section className="rounded-xl border border-[#E6ECF6] p-4">
          <p className="text-[14px] font-extrabold text-[#10284A]">General rules</p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SelectField
              label="Leave year starts"
              value={rules.yearStart}
              onChange={(value) =>
                setRules((current) => ({ ...current, yearStart: value || "January" }))
              }
              options={["January", "April", "July", "October"]}
            />
            <SelectField
              label="Who approves"
              value={rules.approval}
              onChange={(value) =>
                setRules((current) => ({
                  ...current,
                  approval: value || "Reporting manager",
                }))
              }
              options={["Reporting manager", "Manager, then HR", "HR only"]}
            />
            <TextField
              label="Notice for planned leave (days)"
              type="number"
              value={rules.notice}
              onChange={(value) => setRules((current) => ({ ...current, notice: value }))}
              error={errors.notice}
              hint="Sick leave is exempt"
            />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#F0F3F8] pt-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E6ECF6] bg-[#FBFDFF] px-3">
              <ToggleRow
                icon={CalendarDays}
                label="Allow half days"
                detail="Morning or afternoon leave"
                checked={rules.halfDay}
                onChange={() => setRules((current) => ({ ...current, halfDay: !current.halfDay }))}
                plain
                spacious
                gradientSwitch
              />
            </div>
            <div className="rounded-xl border border-[#E6ECF6] bg-[#FBFDFF] px-3">
              <ToggleRow
                icon={CalendarRange}
                label="Sandwich rule"
                detail="Weekends between leave days count as leave"
                checked={rules.sandwich}
                onChange={() =>
                  setRules((current) => ({ ...current, sandwich: !current.sandwich }))
                }
                plain
                spacious
                gradientSwitch
              />
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
}

function usedLabel(data: { leaves: LeaveRequest[] }, type: string) {
  const days = data.leaves
    .filter((leave) => leave.type === type && leave.status === "Approved")
    .reduce((sum, leave) => sum + leave.days, 0);
  return `${days} day${days === 1 ? "" : "s"} taken this year across the team`;
}

export default Leaves;
