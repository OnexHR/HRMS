import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  Eye,
  Heart,
  MessageSquare,
  Send,
  Star,
  Users,
} from "lucide-react";
import AppreciationDetailsModal from "../../../components/engagement/AppreciationDetailsModal";
import Footer2 from "../../../components/Footer2";
import {
  ENGAGEMENT_DATA_EVENT,
  ensureDemoAppreciations,
  readTeamAssignments,
  resolveEngagementPerson,
  appendFeedback,
  type AppreciationRecord,
  type EngagementPerson,
  type TeamAssignment,
} from "../../../lib/engagementStore";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from "../../HR-Admin/directoryData";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_TEAM_TABS = 15;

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
  const [selectedAppreciation, setSelectedAppreciation] =
    useState<AppreciationRecord | null>(null);
  const [now, setNow] = useState(Date.now());
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);

  const refreshEngagementData = useCallback(() => {
    try {
      setPerson(resolveEngagementPerson(employee));
      setTeamAssignments(readTeamAssignments());
      setAppreciations(ensureDemoAppreciations());
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Could not load team and engagement data.",
      );
    }
  }, [employee]);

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
    return teamAssignments.filter((assignment) =>
      person.type === "manager"
        ? assignment.managerId === person.employeeCode
        : assignment.employeeCodes.includes(person.employeeCode),
    );
  }, [person, teamAssignments]);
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

  const managersTeamLabel =
    person?.type === "manager" ? "You are managing this team" : "Your manager";

  return (
    <div className={`${managerMode ? "" : "min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF]"} text-gray-800`}>
      {!managerMode && <Sidebar active="team" />}
      <main className={managerMode ? "min-w-0" : "ml-60 min-w-0"}>
        {!managerMode && <Header hideBanner />}
        <div className="space-y-6 p-6 pt-5">
          <section className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-4 shadow-[0_12px_30px_rgba(37,70,170,0.12)]">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
            <div className="relative flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/80 text-blue-700 shadow-sm">
                <Users size={24} />
              </span>
              <div>
                <h1 className="text-2xl font-extrabold text-[#14226B]">My Team</h1>
                <p className="mt-1 text-sm text-[#1D2A78]">
                  Your team, feedback and appreciation in one place.
                </p>
              </div>
            </div>
          </section>

          {loadError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {loadError}
            </p>
          )}

          <section className="overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
            <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <Users size={20} />
              </span>
              <div>
                <h2 className="text-[20px] font-extrabold text-[#14226B]">Team details</h2>
                <p className="text-xs text-slate-500">
                  Team, project, manager and the members you work with.
                </p>
              </div>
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
                      <div className="rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Team
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {activeTeam.teamName}
                        </p>
                      </div>
                      <div className="rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <Building2 size={13} /> Project
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">
                          {activeTeam.projectName || "No project assigned"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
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
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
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
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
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

              <div className="max-h-[400px] space-y-3 overflow-y-auto p-4">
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
                      className="rounded-xl border border-rose-100 bg-rose-50/40 p-3.5"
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
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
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
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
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
                  style={{ maxHeight: 312 }}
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
                            className="rounded-lg border border-blue-300 p-1.5 text-blue-600 transition hover:bg-blue-50"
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
