import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Eye,
  Home,
  Heart,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  Star,
  Trash2,
  X,
  Users,
} from "lucide-react";
import AppreciationDetailsModal from "../../../components/engagement/AppreciationDetailsModal";
import Footer2 from "../../../components/Footer2";
import {
  ENGAGEMENT_DATA_EVENT,
  ensureDemoAppreciations,
  readTeamAssignments,
  saveTeamAssignments,
  resolveEngagementPerson,
  appendAppreciation,
  appendFeedback,
  type AppreciationRecord,
  type EngagementPerson,
  type TeamAssignment,
} from "../../../lib/engagementStore";
import StyledSelect from "../components/StyledSelect";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from "../../HR-Admin/directoryData";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_TEAM_TABS = 15;

function ensureManagerDemoAppreciations(
  person: EngagementPerson,
  records: AppreciationRecord[],
) {
  let next = records;
  const ensure = (
    recipientEmployeeCode: string,
    senderName: string,
    senderRole: string,
    reason: string,
    message: string,
    hoursAgo: number,
  ) => {
    const exists = next.some(
      (record) =>
        record.recipientEmployeeCode === recipientEmployeeCode &&
        record.senderName === senderName &&
        record.reason === reason,
    );
    if (exists) return;
    const recipient = INITIAL_EMPLOYEES.find(
      (employee) => employee.employeeCode === recipientEmployeeCode,
    );
    if (!recipient) return;
    next = appendAppreciation({
      recipientEmployeeCode,
      recipientName: recipient.name,
      recipientType: "employee",
      recipientDepartment: recipient.department,
      recipientDesignation: recipient.designation,
      senderName,
      senderRole,
      reason,
      message,
      createdAt: new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString(),
    });
  };

  ensure("EMP002", person.name, "Manager", "Reliable delivery", "You delivered the sprint work carefully and kept the team updated.", 5);
  ensure("EMP004", person.name, "Manager", "Creative problem solving", "Your solution simplified the workflow and improved the final result.", 18);
  ensure("EMP005", person.name, "Manager", "Team collaboration", "You supported your peers and helped the team stay aligned.", 36);
  ensure("EMP006", person.name, "Manager", "Thoughtful communication", "Your clear updates made the handoff smooth for everyone involved.", 58);
  ensure("EMP003", "HR Admin", "HR Admin", "Strong leadership", "Your leadership helped the team stay focused and confident.", 3);
  ensure("EMP003", "Ananya Bose", "Manager", "Excellent mentorship", "Your guidance helped new team members become productive quickly.", 24);
  ensure("EMP003", "Tanya Kapoor", "Manager", "Cross-team support", "You made time to support another team and kept the work on track.", 72);
  ensure("EMP003", "Priya Das", "Employee", "Creative problem solving", "Your creative feedback helped us simplify the final solution.", 2);
  ensure("EMP003", "Sneha Roy", "Employee", "Team collaboration", "Thanks for keeping everyone aligned during the sprint.", 4);
  ensure("EMP003", "Aditya Sharma", "Employee", "Proactive support", "You stepped in early and helped the team avoid a blocker.", 6);
  ensure("EMP003", "Arjun Singh", "Manager", "Great presentation", "You presented the project results clearly and confidently.", 8);
  ensure("EMP003", "Meera Nair", "Employee", "Design excellence", "Your design work strengthened the final experience.", 10);
  ensure("EMP003", "Kavya Pillai", "Employee", "Customer focus", "You kept the customer needs clear throughout the project.", 12);
  return next;
}

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const getTimeRemaining = (createdAt: string, now: number) => {
  const createdTime = new Date(createdAt).getTime();
  if (!Number.isFinite(createdTime)) return "";
  const remaining = DAY_MS - (now - createdTime);
  if (remaining <= 0) return "Expired";
  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  return `${hours}h ${minutes}m left`;
};

const EmployeeTeam: React.FC<{ managerMode?: boolean }> = ({ managerMode = false }) => {
  const { employee } = useEmployeeAuth();
  const [person, setPerson] = useState<EngagementPerson | null>(null);
  const [teamAssignments, setTeamAssignments] = useState<TeamAssignment[]>([]);
  const [appreciations, setAppreciations] = useState<AppreciationRecord[]>([]);
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [regarding, setRegarding] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [appreciationEmployee, setAppreciationEmployee] = useState("EMP001");
  const [appreciationReason, setAppreciationReason] = useState("Outstanding delivery");
  const [appreciationMessage, setAppreciationMessage] = useState("Excellent ownership, quality and teamwork throughout the latest project.");
  const [appreciationStatus, setAppreciationStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [selectedAppreciation, setSelectedAppreciation] =
    useState<AppreciationRecord | null>(null);
  const [now, setNow] = useState(Date.now());
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);
  const [editingTeam, setEditingTeam] = useState(false);
  const [teamNameDraft, setTeamNameDraft] = useState("");
  const [projectNameDraft, setProjectNameDraft] = useState("");
  const [employeeCodesDraft, setEmployeeCodesDraft] = useState<string[]>([]);

  const refreshEngagementData = useCallback(() => {
    try {
      let resolvedPerson = resolveEngagementPerson(employee);
      if (!managerMode && resolvedPerson) {
        const employeePerson = INITIAL_EMPLOYEES.find(
          (item) =>
            item.employeeCode === resolvedPerson?.employeeCode ||
            item.name.toLowerCase() === resolvedPerson?.name.toLowerCase(),
        );
        resolvedPerson = employeePerson
          ? {
              employeeCode: employeePerson.employeeCode,
              name: employeePerson.name,
              department: employeePerson.department,
              designation: employeePerson.designation,
              type: "employee",
            }
          : resolvedPerson.type === "manager"
            ? null
            : resolvedPerson;
      }
      if (managerMode && resolvedPerson) {
        const manager = INITIAL_MANAGERS.find(
          (item) => item.employeeCode === resolvedPerson?.employeeCode,
        );
        if (manager) {
          resolvedPerson = {
            employeeCode: manager.employeeCode,
            name: manager.name,
            department: manager.department,
            designation: manager.designation,
            type: "manager",
          };
        }
      }
      const assignments = readTeamAssignments();
      let nextAssignments = assignments;
      if (managerMode && resolvedPerson?.type === "manager") {
        const managerAssignments = assignments.filter(
          (assignment) => assignment.managerId === resolvedPerson.employeeCode,
        );
        const firstTeam = managerAssignments[0];
        const firstEmployeeCodes = firstTeam?.employeeCodes.length
          ? firstTeam.employeeCodes
          : ["EMP001", "EMP002", "EMP015"];
        if (managerAssignments.length < 2) {
          const demoTeams: TeamAssignment[] = [
            {
              managerId: resolvedPerson.employeeCode,
              teamName: "Engineering Core Team",
              projectName: "Q4 HRMS Delivery",
              employeeCodes: firstEmployeeCodes,
              updatedAt: firstTeam?.updatedAt ?? null,
            },
            {
              managerId: resolvedPerson.employeeCode,
              teamName: "Platform Delivery Team",
              projectName: "Employee Experience Portal",
              employeeCodes: ["EMP004", "EMP005", "EMP006"],
              updatedAt: null,
            },
          ];
          nextAssignments = [
            ...assignments.filter(
              (assignment) => assignment.managerId !== resolvedPerson.employeeCode,
            ),
            ...demoTeams,
          ];
          saveTeamAssignments(nextAssignments);
        }
      }
      setPerson(resolvedPerson);
      setTeamAssignments(nextAssignments);
      const demoAppreciations = ensureDemoAppreciations();
      setAppreciations(
        managerMode && resolvedPerson?.type === "manager"
          ? ensureManagerDemoAppreciations(resolvedPerson, demoAppreciations)
          : demoAppreciations,
      );
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Could not load team and engagement data.",
      );
    }
  }, [employee, managerMode]);

  useEffect(() => {
    refreshEngagementData();
    window.addEventListener("storage", refreshEngagementData);
    window.addEventListener(ENGAGEMENT_DATA_EVENT, refreshEngagementData);
    return () => {
      window.removeEventListener("storage", refreshEngagementData);
      window.removeEventListener(ENGAGEMENT_DATA_EVENT, refreshEngagementData);
    };
  }, [refreshEngagementData]);

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  const myTeams = useMemo(() => {
    if (!person) return [];
    if (person.type === "employee" && !managerMode) {
      const existing = teamAssignments.filter((assignment) =>
        assignment.employeeCodes.includes(person.employeeCode),
      );
      const demoTeams: TeamAssignment[] = [
        {
          managerId: "MGR011",
          teamName: "Engineering Core Team",
          projectName: "Q4 HRMS Delivery",
          employeeCodes: [person.employeeCode, "EMP001", "EMP002"].filter(
            (code, index, codes) => codes.indexOf(code) === index,
          ),
          updatedAt: null,
        },
        {
          managerId: "MGR012",
          teamName: "Platform Delivery Team",
          projectName: "Employee Experience Portal",
          employeeCodes: [person.employeeCode, "EMP004", "EMP005"].filter(
            (code, index, codes) => codes.indexOf(code) === index,
          ),
          updatedAt: null,
        },
      ];
      return existing.length >= 2 ? existing.slice(0, 2) : demoTeams;
    }
    return teamAssignments.filter((assignment) =>
      person.type === "manager"
        ? assignment.managerId === person.employeeCode
        : assignment.employeeCodes.includes(person.employeeCode),
    );
  }, [person, teamAssignments, managerMode]);
  const visibleTeams = myTeams.slice(0, MAX_TEAM_TABS);

  const activeTeamIndex = Math.min(
    selectedTeamIndex,
    Math.max(visibleTeams.length - 1, 0),
  );
  const activeTeam = visibleTeams[activeTeamIndex];
  const activeTeamManager = activeTeam
    ? INITIAL_MANAGERS.find(
        (manager) => manager.employeeCode === activeTeam.managerId,
      )
    : undefined;
  const activeTeamMembers = activeTeam
    ? activeTeam.employeeCodes
        .map((code) =>
          INITIAL_EMPLOYEES.find(
            (candidate) => candidate.employeeCode === code,
          ),
        )
        .filter((member) => member !== undefined)
    : [];

  const startEditingTeam = () => {
    if (!activeTeam) return;
    setTeamNameDraft(activeTeam.teamName);
    setProjectNameDraft(activeTeam.projectName);
    setEmployeeCodesDraft(activeTeam.employeeCodes);
    setEditingTeam(true);
  };

  const saveTeamDetails = () => {
    if (!activeTeam || !person) return;
    const updatedTeam: TeamAssignment = {
      ...activeTeam,
      teamName: teamNameDraft.trim() || activeTeam.teamName,
      projectName: projectNameDraft.trim() || "No project assigned",
      employeeCodes: employeeCodesDraft,
      updatedAt: new Date().toISOString(),
    };
    const nextAssignments = teamAssignments.map((assignment) =>
      assignment.managerId === activeTeam.managerId &&
      assignment.teamName === activeTeam.teamName
        ? updatedTeam
        : assignment,
    );
    saveTeamAssignments(nextAssignments);
    setTeamAssignments(nextAssignments);
    setEditingTeam(false);
  };

  const addDraftEmployee = (employeeCode: string) => {
    if (!employeeCode || employeeCodesDraft.includes(employeeCode)) return;
    setEmployeeCodesDraft((current) => [...current, employeeCode]);
  };

  const removeDraftEmployee = (employeeCode: string) => {
    if (!employeeCode) return;
    setEmployeeCodesDraft((current) =>
      current.filter((code) => code !== employeeCode),
    );
  };

  const appreciationOptions = activeTeamMembers.length > 0
    ? activeTeamMembers
    : INITIAL_EMPLOYEES.slice(0, 8);
  const sentAppreciations = managerMode && person
    ? appreciations.filter(
        (record) =>
          record.senderName === person.name &&
          record.senderRole.toLowerCase() === "manager",
      )
    : [];

  const myAppreciations = person
    ? appreciations.filter(
        (record) => record.recipientEmployeeCode === person.employeeCode,
      )
    : [];
  const recentAppreciations = myAppreciations.filter((record) => {
    const createdTime = new Date(record.createdAt).getTime();
    return Number.isFinite(createdTime) && now >= createdTime && now - createdTime < DAY_MS;
  });

  const submitFeedback = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedbackStatus(null);
    if (!person) {
      setFeedbackStatus({
        type: "error",
        text: "Your employee profile could not be identified.",
      });
      return;
    }
    if (rating < 1 || rating > 5) {
      setFeedbackStatus({ type: "error", text: "Select a star rating from 1 to 5." });
      return;
    }
    if (!regarding.trim() || !feedbackMessage.trim()) {
      setFeedbackStatus({
        type: "error",
        text: "Complete both the feedback regarding and message fields.",
      });
      return;
    }

    try {
      appendFeedback({
        employeeCode: person.employeeCode,
        employeeName: person.name,
        department: person.department,
        rating,
        regarding: regarding.trim(),
        message: feedbackMessage.trim(),
        createdAt: new Date().toISOString(),
      });
      setRating(0);
      setRegarding("");
      setFeedbackMessage("");
      setFeedbackStatus({
        type: "success",
        text: "Your feedback has been submitted.",
      });
    } catch (error) {
      setFeedbackStatus({
        type: "error",
        text:
          error instanceof Error ? error.message : "Could not save your feedback.",
      });
    }
  };

  const submitAppreciation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppreciationStatus(null);
    if (!person || person.type !== "manager") {
      setAppreciationStatus({ type: "error", text: "Manager profile could not be identified." });
      return;
    }
    const recipient = appreciationOptions.find(
      (member) => member.employeeCode === appreciationEmployee,
    );
    if (!recipient) {
      setAppreciationStatus({ type: "error", text: "Select an employee to appreciate." });
      return;
    }
    if (!appreciationReason.trim() || !appreciationMessage.trim()) {
      setAppreciationStatus({ type: "error", text: "Complete the reason and appreciation message." });
      return;
    }

    try {
      const next = appendAppreciation({
        recipientEmployeeCode: recipient.employeeCode,
        recipientName: recipient.name,
        recipientType: "employee",
        recipientDepartment: recipient.department,
        recipientDesignation: recipient.designation,
        senderName: person.name,
        senderRole: person.type === "manager" ? "Manager" : "Employee",
        reason: appreciationReason.trim(),
        message: appreciationMessage.trim(),
        createdAt: new Date().toISOString(),
      });
      setAppreciations(next);
      setAppreciationStatus({
        type: "success",
        text: `Appreciation sent to ${recipient.name}.`,
      });
    } catch (error) {
      setAppreciationStatus({
        type: "error",
        text: error instanceof Error ? error.message : "Could not save appreciation.",
      });
    }
  };

  const managersTeamLabel =
    person?.type === "manager" ? "You are managing this team" : "Your manager";

  return (
    <div className={`${managerMode ? "" : "min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF]"} text-gray-800`}>
      {!managerMode && <Sidebar active="team" />}
      <main className={managerMode ? "min-w-0" : "ml-60 min-w-0"}>
        {!managerMode && <Header hideBanner />}
        <div className="space-y-6 p-6 pt-5">
            <div className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
              <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
              <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />

              <div className="relative flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
                  <Users size={25} strokeWidth={2} />
                </span>
                <div>
                  <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
                    My Team
                  </h2>
                  <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
                    Your team, feedback and appreciation in one place.
                  </p>
                </div>
              </div>
            </div>
          {loadError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {loadError}
            </p>
          )}

          <section className="team-new-section flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Users size={20} />
                </span>
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#14226B]">Team details</h2>
                  <p className="text-xs text-slate-500">
                    Team, project, manager and the members you work with.
                  </p>
                </div>
              </div>
              {managerMode && person?.type === "manager" && (
                <button
                  type="button"
                  onClick={startEditingTeam}
                  className="manager-team-edit-button inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-xs font-bold text-white shadow-[0_6px_16px_rgba(29,91,255,.28)] transition hover:brightness-110"
                >
                  <Pencil size={14} /> Edit Team Details
                </button>
              )}
            </header>

            {!person ? (
              <p className="px-5 py-8 text-sm text-slate-600">
                Your employee profile could not be matched to the team directory.
              </p>
            ) : myTeams.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-600">
                You are not assigned to a team yet.
              </p>
            ) : (
              <div className="space-y-4 p-5">
                <div
                  role="tablist"
                  aria-label="Your teams"
                  className="flex flex-wrap gap-2"
                >
                  {visibleTeams.map((team, teamIndex) => (
                    <button
                      key={`${team.managerId}-${teamIndex}`}
                      id={`employee-team-tab-${teamIndex}`}
                      type="button"
                      role="tab"
                      aria-selected={activeTeamIndex === teamIndex}
                      aria-controls="employee-team-panel"
                      onClick={() => setSelectedTeamIndex(teamIndex)}
                      className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                        activeTeamIndex === teamIndex
                          ? "border-blue-700 bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-sm"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      Team {teamIndex + 1}
                    </button>
                  ))}
                </div>

                {activeTeam && (
                  <div
                    id="employee-team-panel"
                    role="tabpanel"
                    aria-labelledby={`employee-team-tab-${activeTeamIndex}`}
                    className="space-y-4 rounded-2xl border border-blue-200 bg-white/70 p-4 shadow-sm"
                  >
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Team
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {activeTeam.teamName}
                        </p>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <Building2 size={13} /> Project
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {activeTeam.projectName || "No project assigned"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {managersTeamLabel}
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {person.type === "manager"
                            ? person.name
                            : activeTeamManager?.name ?? activeTeam.managerId}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {activeTeamManager?.designation ?? person.designation}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-bold text-slate-800">
                          Team members
                        </h3>
                        <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-xs font-bold !text-white shadow-sm">
                          {activeTeamMembers.length}{" "}
                          {activeTeamMembers.length === 1 ? "member" : "members"}
                        </span>
                      </div>
                      {activeTeamMembers.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-500">
                          No team members have been added yet.
                        </p>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                          {activeTeamMembers.map((member) => {
                            const isCurrentPerson =
                              member.employeeCode === person.employeeCode;
                            return (
                              <div
                                key={member.employeeCode}
                                className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 ${
                                  isCurrentPerson
                                    ? "border-blue-300 bg-blue-50/70"
                                    : "border-slate-200 bg-white"
                                }`}
                              >
                                <img
                                  src={member.image}
                                  alt=""
                                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {member.name}
                                    {isCurrentPerson && (
                                      <span className="ml-1.5 text-xs font-medium text-blue-700">
                                        (You)
                                      </span>
                                    )}
                                  </p>
                                  <p className="truncate text-xs text-slate-500">
                                    {member.designation} · {member.department}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {managerMode && person && (
            <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
              <section className="team-new-section flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
                <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-600">
                    <Heart size={20} />
                  </span>
                  <div>
                    <h2 className="text-[20px] font-extrabold text-[#14226B]">Appreciate an employee</h2>
                    <p className="text-xs text-slate-500">Recognize a team member's work and contribution.</p>
                  </div>
                </header>
                <form className="space-y-4 p-5" onSubmit={submitAppreciation}>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-800">Employee</span>
                    <StyledSelect
                      value={appreciationEmployee}
                      onChange={setAppreciationEmployee}
                      options={appreciationOptions.map((member) => ({
                        value: member.employeeCode,
                        label: `${member.name} · ${member.department}`,
                      }))}
                      ariaLabel="Employee to appreciate"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-800">Reason</span>
                    <input
                      value={appreciationReason}
                      onChange={(event) => setAppreciationReason(event.target.value)}
                      maxLength={100}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-800">Appreciation message</span>
                    <textarea
                      value={appreciationMessage}
                      onChange={(event) => setAppreciationMessage(event.target.value)}
                      maxLength={1000}
                      rows={4}
                      className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  {appreciationStatus && (
                    <p
                      role={appreciationStatus.type === "error" ? "alert" : "status"}
                      className={`rounded-lg px-3 py-2 text-sm ${
                        appreciationStatus.type === "error"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {appreciationStatus.text}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    <Heart size={15} />
                    Send appreciation
                  </button>
                </form>
              </section>

              <section className="team-new-section flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
                <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                      <Heart size={20} />
                    </span>
                    <div>
                      <h2 className="text-[20px] font-extrabold text-[#14226B]">Sent appreciation history</h2>
                      <p className="text-xs text-slate-500">Appreciations sent to your team members.</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-xs font-bold !text-white shadow-sm">
                    {sentAppreciations.length} total
                  </span>
                </header>
                <div className="team-scroll h-[370px] min-h-0 flex-none overflow-y-scroll px-4 py-4 pr-5">
                  {sentAppreciations.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">No appreciations have been sent yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {sentAppreciations.map((record) => (
                        <article key={record.id} className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-800">{record.recipientName}</p>
                              <p className="mt-1 text-xs font-semibold text-blue-700">{record.reason}</p>
                              <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">{record.message}</p>
                            </div>
                            <span className="shrink-0 text-[11px] text-slate-500">{formatDateTime(record.createdAt)}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          <div className="grid items-stretch gap-6 xl:grid-cols-2">
            <section className="overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
              <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <Star size={20} />
                </span>
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#14226B]">
                    Share feedback
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tell us what is going well and what could improve.
                  </p>
                </div>
              </header>

              <form className="space-y-4 p-5" onSubmit={submitFeedback}>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-800">
                    Your rating
                  </legend>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      const isActive = value <= (hoverRating || rating);
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={`Rate ${value} out of 5`}
                          aria-pressed={rating === value}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(0)}
                          onFocus={() => setHoverRating(value)}
                          onBlur={() => setHoverRating(0)}
                          onClick={() => setRating(value)}
                          className="rounded-md p-1 text-amber-400 outline-none transition hover:scale-110 focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <Star
                            size={26}
                            className={isActive ? "fill-amber-400" : "fill-transparent"}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      {rating ? `${rating} of 5` : "Select 1–5 stars"}
                    </span>
                  </div>
                </fieldset>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-800">
                    Feedback regarding
                  </span>
                  <input
                    value={regarding}
                    onChange={(event) => setRegarding(event.target.value)}
                    maxLength={100}
                    placeholder="e.g. Team collaboration, workplace, manager support"
                    disabled={!person}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-800">
                    Feedback message
                  </span>
                  <textarea
                    value={feedbackMessage}
                    onChange={(event) => setFeedbackMessage(event.target.value)}
                    maxLength={1000}
                    rows={4}
                    placeholder="Write your feedback..."
                    disabled={!person}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  />
                  <span className="mt-1 block text-right text-[11px] text-slate-400">
                    {feedbackMessage.length}/1000
                  </span>
                </label>

                {feedbackStatus && (
                  <p
                    role={feedbackStatus.type === "error" ? "alert" : "status"}
                    className={`rounded-lg px-3 py-2 text-sm ${
                      feedbackStatus.type === "error"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {feedbackStatus.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!person}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(29,91,255,0.20)] transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={15} />
                  Submit feedback
                </button>
              </form>
            </section>

            <section className="overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
              <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-600">
                    <Heart size={20} />
                  </span>
                  <div>
                    <h2 className="text-[20px] font-extrabold text-[#14226B]">
                      Received appreciations
                    </h2>
                    <p className="text-xs text-slate-500">
                      Recent recognitions stay here for 24 hours.
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                  24 hours
                </span>
              </header>

              <div className="team-scroll h-[370px] min-h-0 flex-1 space-y-3 overflow-y-scroll px-4 pb-7 pt-4">
                {!person ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    Sign in with your employee profile to see appreciations.
                  </p>
                ) : recentAppreciations.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No new appreciations in the last 24 hours.
                  </p>
                ) : (
                  recentAppreciations.map((record) => (
                    <article
                      key={record.id}
                      className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">
                            From {record.senderName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {formatDateTime(record.createdAt)} ·{" "}
                            {getTimeRemaining(record.createdAt, now)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`View appreciation from ${record.senderName}`}
                          onClick={() => setSelectedAppreciation(record)}
                          className="org-task-view-button grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-blue-200 bg-white text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                      <p className="mt-3 text-sm font-medium text-slate-800">
                        {record.reason}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {record.message}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>

          <section className="overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
                  <MessageSquare size={20} />
                </span>
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#14226B]">
                    My Appreciations
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your full appreciation history.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-xs font-bold !text-white shadow-sm">
                {myAppreciations.length} total
              </span>
            </header>

            <div className="overflow-x-auto">
              <div
                role="table"
                aria-label="My appreciation history"
                className="w-full min-w-[700px] text-sm"
              >
                <div role="rowgroup" className="bg-blue-100 text-slate-700">
                  <div
                    role="row"
                    className="grid h-[52px] grid-cols-[25%_27%_40%_8%] pr-[10px]"
                  >
                    {["Date", "Appreciated by", "Reason", "View"].map((heading) => (
                      <div
                        key={heading}
                        role="columnheader"
                        className="flex items-center justify-center px-2 text-center text-xs font-semibold"
                      >
                        {heading}
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  role="rowgroup"
                  className="announcement-table-scroll bg-white"
                  style={{ maxHeight: 260 }}
                >
                  {!person || myAppreciations.length === 0 ? (
                    <div role="row" className="flex h-20 items-center justify-center px-4 text-center text-sm text-slate-500">
                      <div role="cell">
                        {person
                          ? "No appreciation records yet."
                          : "Your appreciation history will appear when your employee profile is available."}
                      </div>
                    </div>
                  ) : (
                    myAppreciations.map((record) => (
                      <div
                        key={record.id}
                        role="row"
                        className="grid h-[52px] grid-cols-[25%_27%_40%_8%] border-b border-slate-100 text-center transition-colors hover:bg-slate-50"
                      >
                        <div
                          role="cell"
                          className="flex items-center justify-center px-2 text-[11px] text-slate-600"
                        >
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <CalendarDays size={13} className="shrink-0 text-slate-400" />
                            {formatDateTime(record.createdAt)}
                          </span>
                        </div>
                        <div
                          role="cell"
                          className="flex items-center justify-center px-2 text-xs font-medium text-slate-800"
                        >
                          <span className="block w-full truncate">{record.senderName}</span>
                        </div>
                        <div
                          role="cell"
                          className="flex min-w-0 items-center justify-center px-2 text-xs text-slate-700"
                        >
                          <span className="block w-full truncate" title={record.reason}>
                            {record.reason}
                          </span>
                        </div>
                        <div role="cell" className="flex items-center justify-center px-1">
                          <button
                            type="button"
                            aria-label={`View appreciation from ${record.senderName}`}
                            onClick={() => setSelectedAppreciation(record)}
                            title="View appreciation details"
                            className="org-task-view-button grid h-8 w-8 place-items-center rounded-xl border border-blue-200 bg-white text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>

        </div>
        {!managerMode && <Footer2 />}
      </main>

      {editingTeam && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditingTeam(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-team-title"
            className="team-edit-modal flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
          >
            <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
              <div>
                <h2 id="edit-team-title" className="!text-white text-xl font-extrabold">Edit Team Details</h2>
                <p className="mt-1 text-sm text-blue-100">Update the team name, project and members.</p>
              </div>
              <button
                type="button"
                aria-label="Close team editor"
                onClick={() => setEditingTeam(false)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#F5F7FF] p-5 sm:p-7">
              <div className="grid gap-5">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Team name</span>
                <input
                  value={teamNameDraft}
                  onChange={(event) => setTeamNameDraft(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-400"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Project</span>
                <input
                  value={projectNameDraft}
                  onChange={(event) => setProjectNameDraft(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-400"
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <section className="rounded-2xl border border-blue-100 bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#14226B]">Current team members</h3>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{employeeCodesDraft.length}</span>
                  </div>
                  <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1">
                    {employeeCodesDraft.map((code) => {
                      const member = INITIAL_EMPLOYEES.find((item) => item.employeeCode === code);
                      return (
                        <div key={code} className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#14226B]">{member?.name ?? code}</p>
                            <p className="truncate text-[11px] text-slate-500">{member?.designation ?? "Employee"} · {member?.department ?? "Team"}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeDraftEmployee(code)}
                            aria-label={`Remove ${member?.name ?? code}`}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-rose-300 text-rose-600 transition hover:bg-rose-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
                <section className="rounded-2xl border border-blue-100 bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#14226B]">Available employees</h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      {INITIAL_EMPLOYEES.filter((member) => !employeeCodesDraft.includes(member.employeeCode)).length}
                    </span>
                  </div>
                  <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1">
                    {INITIAL_EMPLOYEES
                      .filter((member) => !employeeCodesDraft.includes(member.employeeCode))
                      .map((member) => (
                        <div key={member.employeeCode} className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#14226B]">{member.name}</p>
                            <p className="truncate text-[11px] text-slate-500">{member.designation} · {member.department}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => addDraftEmployee(member.employeeCode)}
                            aria-label={`Add ${member.name}`}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-300 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ))}
                  </div>
                </section>
              </div>
              </div>
            </div>
            <footer className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={() => setEditingTeam(false)}
                className="h-10 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveTeamDetails}
                className="h-10 rounded-lg bg-blue-700 px-4 text-xs font-bold text-white hover:bg-blue-800"
              >
                Save Team Details
              </button>
            </footer>
          </section>
        </div>
      )}

      {selectedAppreciation && (
        <AppreciationDetailsModal
          key={selectedAppreciation.id}
          record={selectedAppreciation}
          canRespond
          onRecordUpdated={(updated) => {
            setAppreciations((current) =>
              current.map((record) =>
                record.id === updated.id ? updated : record,
              ),
            );
            setSelectedAppreciation(updated);
          }}
          onClose={() => setSelectedAppreciation(null)}
        />
      )}
    </div>
  );
};

export default EmployeeTeam;
