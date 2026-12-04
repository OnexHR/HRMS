import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BriefcaseBusiness,
  Check,
  CircleAlert,
  Filter,
  MoreVertical,
  Pencil,
  GripVertical,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from "../directoryData";
import {
  createDefaultTeamAssignments,
  TEAM_ASSIGNMENTS_STORAGE_KEY as STORAGE_KEY,
  type TeamAssignment,
} from "../../../lib/engagementStore";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

type Feedback = {
  type: "success" | "error";
  message: string;
};

type TeamMenu = {
  team: TeamAssignment;
  step: "actions" | "delete";
};

const managerIds = new Set(INITIAL_MANAGERS.map((manager) => manager.employeeCode));
const eligibleEmployees = INITIAL_EMPLOYEES.filter(
  (employee) => !managerIds.has(employee.employeeCode) && employee.status === "Active",
);
const departments = [...new Set(eligibleEmployees.map((employee) => employee.department))].sort();
const managerDepartments = [
  ...new Set(INITIAL_MANAGERS.map((manager) => manager.department)),
].sort();

function isTeamAssignmentList(value: unknown): value is TeamAssignment[] {
  if (!Array.isArray(value)) return false;
  const knownManagerIds = new Set(INITIAL_MANAGERS.map((manager) => manager.employeeCode));
  const assignedManagers = new Set<string>();
  const assignedEmployees = new Set<string>();

  return value.every((item: unknown) => {
    if (typeof item !== "object" || item === null) return false;
    const team = item as Record<string, unknown>;
    if (
      typeof team.managerId !== "string" ||
      !knownManagerIds.has(team.managerId) ||
      assignedManagers.has(team.managerId) ||
      typeof team.teamName !== "string" ||
      typeof team.projectName !== "string" ||
      !Array.isArray(team.employeeCodes) ||
      !team.employeeCodes.every((code) => typeof code === "string") ||
      (team.updatedAt !== null && typeof team.updatedAt !== "string")
    ) {
      return false;
    }

    assignedManagers.add(team.managerId);
    return team.employeeCodes.every((code: string) => {
      if (
        !eligibleEmployees.some((employee) => employee.employeeCode === code) ||
        assignedEmployees.has(code)
      ) {
        return false;
      }
      assignedEmployees.add(code);
      return true;
    });
  });
}

function readSavedAssignments(): {
  assignments: TeamAssignment[];
  error: string;
} {
  const defaults = createDefaultTeamAssignments();
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { assignments: defaults, error: "" };

    const parsed: unknown = JSON.parse(saved);
    if (!isTeamAssignmentList(parsed)) {
      return {
        assignments: defaults,
        error: "Saved team assignments are invalid. Review and confirm the assignments again.",
      };
    }
    return { assignments: parsed, error: "" };
  } catch {
    return {
      assignments: defaults,
      error: "Saved team assignments could not be read from this browser.",
    };
  }
}

const TeamAssignmentStudio: React.FC<{
  onAssignmentsChange?: (
    managerByEmployee: Record<string, string>,
  ) => void;
}> = ({ onAssignmentsChange }) => {
  const [initialState] = useState(readSavedAssignments);
  const [teams, setTeams] = useState(initialState.assignments);
  const [storageError, setStorageError] = useState(initialState.error);
  const [managerId, setManagerId] = useState("");
  const [teamName, setTeamName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [memberCodes, setMemberCodes] = useState<string[]>([]);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [managerSearch, setManagerSearch] = useState("");
  const [selectedManagerDepartment, setSelectedManagerDepartment] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [teamMenu, setTeamMenu] = useState<TeamMenu | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);

  const selectedManager = INITIAL_MANAGERS.find(
    (manager) => manager.employeeCode === managerId,
  );
  const selectedEmployees = eligibleEmployees.filter((employee) =>
    memberCodes.includes(employee.employeeCode),
  );
  const filteredEmployees = useMemo(() => {
    const query = employeeSearch.trim().toLowerCase();
    return eligibleEmployees.filter(
      (employee) => {
        const matchesSearch =
          !query ||
          employee.name.toLowerCase().includes(query) ||
          employee.employeeCode.toLowerCase().includes(query) ||
          employee.department.toLowerCase().includes(query);
        const matchesDepartment =
          !selectedDepartment || employee.department === selectedDepartment;
        return matchesSearch && matchesDepartment;
      },
    );
  }, [employeeSearch, selectedDepartment]);
  const filteredManagers = useMemo(() => {
    const query = managerSearch.trim().toLowerCase();
    return INITIAL_MANAGERS.filter((manager) => {
      const matchesSearch =
        !query ||
        manager.name.toLowerCase().includes(query) ||
        manager.employeeCode.toLowerCase().includes(query) ||
        manager.department.toLowerCase().includes(query);
      const matchesDepartment =
        !selectedManagerDepartment ||
        manager.department === selectedManagerDepartment;
      return matchesSearch && matchesDepartment;
    });
  }, [managerSearch, selectedManagerDepartment]);

  useEffect(() => {
    if (!feedback) return;
    const timeoutId = window.setTimeout(() => setFeedback(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  useEffect(() => {
    if (!teamMenu) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !menuTriggerRef.current?.contains(target)
      ) {
        setTeamMenu(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTeamMenu(null);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [teamMenu]);

  useEffect(() => {
    const managerByEmployee: Record<string, string> = {};
    for (const employee of eligibleEmployees) {
      managerByEmployee[employee.employeeCode] = "";
    }
    for (const team of teams) {
      for (const employeeCode of team.employeeCodes) {
        managerByEmployee[employeeCode] = team.managerId;
      }
    }
    onAssignmentsChange?.(managerByEmployee);
  }, [teams, onAssignmentsChange]);

  const selectManager = (nextManagerId: string) => {
    const manager = INITIAL_MANAGERS.find(
      (candidate) => candidate.employeeCode === nextManagerId,
    );
    if (!manager || manager.status !== "Active") return;

    const team = teams.find((item) => item.managerId === nextManagerId);
    setManagerId(nextManagerId);
    setTeamName(team?.teamName || `${manager.name}'s team`);
    setProjectName(team?.projectName ?? "");
    setMemberCodes(team?.employeeCodes ?? []);
    setFeedback(null);
  };

  const addEmployee = (employeeCode: string) => {
    if (!managerId) {
      setFeedback({
        type: "error",
        message: "Choose or drop a manager into the team workspace first.",
      });
      return;
    }
    if (memberCodes.includes(employeeCode)) return;
    setMemberCodes((current) => [...current, employeeCode]);
    setFeedback(null);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLElement>,
    kind: "manager" | "employee",
    id: string,
  ) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/x-hrms-person-type", kind);
    event.dataTransfer.setData("application/x-hrms-person-id", id);
  };

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragOver(false);
    const kind = event.dataTransfer.getData("application/x-hrms-person-type");
    const id = event.dataTransfer.getData("application/x-hrms-person-id");

    if (
      kind === "manager" &&
      INITIAL_MANAGERS.some(
        (manager) => manager.employeeCode === id && manager.status === "Active",
      )
    ) {
      selectManager(id);
      return;
    }
    if (
      kind === "employee" &&
      eligibleEmployees.some((employee) => employee.employeeCode === id)
    ) {
      addEmployee(id);
    }
  };

  const confirmTeam = () => {
    if (
      !selectedManager ||
      !teamName.trim() ||
      !projectName.trim() ||
      memberCodes.length === 0
    ) {
      setFeedback({
        type: "error",
        message: "Add a manager, team name, project, and at least one employee before confirming.",
      });
      return;
    }

    const selectedCodes = new Set(memberCodes);
    const hasManagerTeam = teams.some((team) => team.managerId === managerId);
    const nextTeams = teams.map((team) =>
      team.managerId === managerId
        ? {
            ...team,
            teamName: teamName.trim(),
            projectName: projectName.trim(),
            employeeCodes: [...selectedCodes],
            updatedAt: new Date().toISOString(),
          }
        : {
            ...team,
            employeeCodes: team.employeeCodes.filter(
              (employeeCode) => !selectedCodes.has(employeeCode),
            ),
          },
    );
    if (!hasManagerTeam) {
      nextTeams.push({
        managerId,
        teamName: teamName.trim(),
        projectName: projectName.trim(),
        employeeCodes: [...selectedCodes],
        updatedAt: new Date().toISOString(),
      });
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTeams));
    } catch {
      setStorageError("Could not save assignments in this browser. Check available storage and try again.");
      return;
    }

    const successMessage = `${teamName.trim()} confirmed with ${memberCodes.length} employee${memberCodes.length === 1 ? "" : "s"}.`;
    setTeams(nextTeams);
    setStorageError("");
    setFeedback({
      type: "success",
      message: successMessage,
    });
    setManagerId("");
    setTeamName("");
    setProjectName("");
    setMemberCodes([]);
    setEmployeeSearch("");
    setDragOver(false);
  };

  const editTeam = (team: TeamAssignment) => {
    selectManager(team.managerId);
    setTeamMenu(null);
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const deleteTeam = () => {
    if (!teamMenu) return;
    const nextTeams = teams.filter(
      (team) => team.managerId !== teamMenu.team.managerId,
    );

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTeams));
    } catch {
      setStorageError("Could not delete this team from browser storage. Check available storage and try again.");
      return;
    }

    setTeams(nextTeams);
    setStorageError("");
    setFeedback({
      type: "success",
      message: `${teamMenu.team.teamName} deleted.`,
    });
    if (managerId === teamMenu.team.managerId) {
      setManagerId("");
      setTeamName("");
      setProjectName("");
      setMemberCodes([]);
    }
    setTeamMenu(null);
  };

  const openTeamMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    team: TeamAssignment,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    menuTriggerRef.current = event.currentTarget;
    setMenuPosition({
      top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 160)),
      left: Math.max(8, Math.min(rect.right - 192, window.innerWidth - 200)),
    });
    setTeamMenu((current) =>
      current?.team.managerId === team.managerId
        ? null
        : { team, step: "actions" },
    );
  };

  const canConfirm =
    Boolean(selectedManager) &&
    Boolean(teamName.trim()) &&
    Boolean(projectName.trim()) &&
    memberCodes.length > 0;

  return (
    <>
    <section
      ref={workspaceRef}
      className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={20} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#14226B]">
              Create team &amp; project assignment
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a manager and add employees by dragging them into the workspace.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {INITIAL_MANAGERS.filter((manager) => manager.status === "Active").length} active managers
        </span>
      </header>

      {storageError && (
        <p role="alert" className="mx-5 mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {storageError}
        </p>
      )}

      <div className="grid grid-cols-1 items-stretch gap-4 p-4 xl:h-[600px] xl:grid-cols-[minmax(260px,1fr)_minmax(360px,1.35fr)_minmax(260px,1fr)]">
        <aside className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Managers</h3>
              <p className="text-[11px] text-slate-500">Drag a manager into the workspace</p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-sm">
              {INITIAL_MANAGERS.filter((manager) => manager.status === "Active").length}
            </span>
          </div>
          <div className="mb-2 flex shrink-0 items-center gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search managers"
                value={managerSearch}
                onChange={(event) => setManagerSearch(event.target.value)}
                placeholder="Search name or ID"
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 text-[11px] text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <div className="w-9 shrink-0">
              <StyledSelect
                value={selectedManagerDepartment || "All Departments"}
                onChange={(value) =>
                  setSelectedManagerDepartment(
                    value === "All Departments" ? "" : value,
                  )
                }
                options={[
                  { value: "All Departments", label: "All Departments" },
                  ...managerDepartments.map((department) => ({
                    value: department,
                    label: department,
                  })),
                ]}
                leadingIcon={<Filter size={15} />}
                iconOnly
                menuWidth={176}
                maxMenuHeight={184}
                ariaLabel="Filter managers by department"
                triggerClassName="!h-9 !w-9 !justify-center !gap-0 !rounded-lg !border-slate-300 !p-0 !shadow-none"
              />
            </div>
          </div>
          <ul className="team-assignment-scrollbar team-assignment-list min-h-0 flex-1">
            {filteredManagers.map((manager) => {
              const team = teams.find((item) => item.managerId === manager.employeeCode);
              const isSelected = managerId === manager.employeeCode;
              const isActive = manager.status === "Active";
              return (
                <li key={manager.employeeCode}>
                  <div
                    draggable={isActive}
                    aria-label={`${manager.name}, ${isActive ? "drag to assign" : "on leave"}`}
                    onDragStart={(event) =>
                      handleDragStart(event, "manager", manager.employeeCode)
                    }
                    className={`team-assignment-card flex h-full w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      !isActive
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 opacity-60"
                        : isSelected
                          ? "cursor-grab border-blue-300 bg-blue-50 shadow-sm active:cursor-grabbing"
                          : "cursor-grab border-slate-300 bg-white shadow-sm hover:border-blue-300 hover:bg-blue-50/60 active:cursor-grabbing"
                    }`}
                  >
                    <GripVertical size={15} className="shrink-0 text-slate-400" />
                    <img
                      src={manager.image}
                      alt=""
                      className="h-9 w-9 shrink-0 rounded-full border border-white object-cover shadow-sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-slate-800">
                        {manager.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                        {manager.employeeCode} · {manager.department}
                      </span>
                      {!isActive && (
                        <span className="text-[10px] font-medium text-amber-700">On leave</span>
                      )}
                    </span>
                    <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {team?.employeeCodes.length ?? 0}
                    </span>
                  </div>
                </li>
              );
            })}
            {filteredManagers.length === 0 && (
              <li className="rounded-lg border border-dashed border-slate-300 bg-white px-2 py-5 text-center text-xs text-slate-500">
                No managers found.
              </li>
            )}
          </ul>
        </aside>

        <section
          aria-label="Team creation workspace"
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setDragOver(false);
            }
          }}
          onDrop={handleDrop}
          className={`min-w-0 flex min-h-0 flex-col rounded-xl border-2 border-dashed p-4 transition xl:h-full ${
            dragOver
              ? "border-blue-500 bg-blue-50/80"
              : "border-blue-200 bg-gradient-to-br from-blue-50/50 to-indigo-50/60"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#14226B]">Build a team</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Drop a manager and employees here.
              </p>
            </div>
            <GripVertical size={18} className="text-blue-400" />
          </div>

          <div className="mt-3 shrink-0 rounded-xl border border-blue-100 bg-white p-3">
            {selectedManager ? (
              <div className="flex items-center gap-3">
                <img
                  src={selectedManager.image}
                  alt=""
                  className="h-11 w-11 rounded-full border border-blue-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#14226B]">
                    {selectedManager.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    Team manager · {selectedManager.employeeCode}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Clear selected manager"
                  onClick={() => {
                    setManagerId("");
                    setTeamName("");
                    setProjectName("");
                    setMemberCodes([]);
                    setFeedback(null);
                  }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500">
                Drag a manager from the left into this workspace.
              </p>
            )}
          </div>

          <div className="mt-3 grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                Team name
              </span>
              <input
                value={teamName}
                onChange={(event) => setTeamName(event.target.value)}
                disabled={!selectedManager}
                placeholder="e.g. Platform Team"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                Project
              </span>
              <input
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                disabled={!selectedManager}
                placeholder="e.g. HRMS Mobile App"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </label>
          </div>

          <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-800">Team members</p>
                <p className="text-[10px] text-slate-500">
                  Drop employees here from the right.
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                {memberCodes.length} selected
              </span>
            </div>

            {selectedEmployees.length > 0 ? (
              <ul className="grid min-h-0 flex-1 grid-cols-3 content-start gap-2 overflow-y-auto pr-1">
                {selectedEmployees.map((employee) => (
                  <li
                    key={employee.employeeCode}
                    className="relative flex min-h-[82px] min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-center"
                  >
                    <div className="relative">
                      <img
                        src={employee.image}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${employee.name} from this team`}
                        onClick={() =>
                          setMemberCodes((current) =>
                            current.filter((code) => code !== employee.employeeCode),
                          )
                        }
                        className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <X size={11} />
                      </button>
                    </div>
                    <span className="mt-1 block max-w-full truncate text-[11px] font-bold text-slate-700">
                      {employee.name.split(/\s+/)[0]}
                    </span>
                    <span className="block max-w-full truncate text-[9px] text-slate-500">
                      {employee.employeeCode}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="grid min-h-[116px] flex-1 place-items-center rounded-lg border border-dashed border-blue-200 bg-blue-50/40 px-4 py-5 text-center">
                <p className="text-xs text-slate-500">
                  {selectedManager
                    ? "Drag employees here or use Add from the employee list."
                    : "Select a manager before dropping employees."}
                </p>
              </div>
            )}
          </div>

          <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-3">
            <p className="text-[10px] text-slate-500">
              Confirm to save this manager, project, and employee assignment.
            </p>
            <button
              type="button"
              onClick={confirmTeam}
              disabled={!canConfirm}
              className="employee-primary-action ml-auto inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={15} />
              Confirm team
            </button>
          </div>
        </section>

        <aside className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Employees</h3>
              <p className="text-[11px] text-slate-500">Drag employees into the team</p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-sm">
              {eligibleEmployees.length}
            </span>
          </div>
          <div className="mb-2 flex shrink-0 items-center gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search employees to assign"
                value={employeeSearch}
                onChange={(event) => setEmployeeSearch(event.target.value)}
                placeholder="Search name or ID"
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 text-[11px] text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <div className="w-9 shrink-0">
              <StyledSelect
                value={selectedDepartment || "All Departments"}
                onChange={(value) =>
                  setSelectedDepartment(value === "All Departments" ? "" : value)
                }
                options={[
                  { value: "All Departments", label: "All Departments" },
                  ...departments.map((department) => ({
                    value: department,
                    label: department,
                  })),
                ]}
                leadingIcon={<Filter size={15} />}
                iconOnly
                menuWidth={176}
                maxMenuHeight={184}
                ariaLabel="Filter employees by department"
                triggerClassName="!h-9 !w-9 !justify-center !gap-0 !rounded-lg !border-slate-300 !p-0 !shadow-none"
              />
            </div>
          </div>
          <ul className="team-assignment-scrollbar team-assignment-list min-h-0 flex-1">
            {filteredEmployees.map((employee) => {
              const assignedTeam = teams.find((team) =>
                team.employeeCodes.includes(employee.employeeCode),
              );
              const assignedManager = INITIAL_MANAGERS.find(
                (manager) => manager.employeeCode === assignedTeam?.managerId,
              );
              const alreadySelected = memberCodes.includes(employee.employeeCode);
              return (
                <li
                  key={employee.employeeCode}
                  draggable={!alreadySelected}
                  onDragStart={(event) =>
                    handleDragStart(event, "employee", employee.employeeCode)
                  }
                  className={`flex h-full items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition hover:border-blue-200 ${
                    alreadySelected ? "cursor-default opacity-70" : "cursor-grab active:cursor-grabbing"
                  }`}
                >
                  <GripVertical size={14} className="shrink-0 text-slate-400" />
                  <img
                    src={employee.image}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-800">
                      {employee.name}
                    </span>
                    <span className="block truncate text-[10px] text-slate-500">
                      {employee.employeeCode} · {employee.department}
                    </span>
                    {assignedManager && (
                      <span className="mt-0.5 block truncate text-[10px] text-blue-600">
                        Current: {assignedManager.name}
                      </span>
                    )}
                  </span>
                  <span
                    aria-label={
                      alreadySelected
                        ? `${employee.name} added to this team`
                        : `Drag ${employee.name} to add to this team`
                    }
                    title={alreadySelected ? "Added to team" : "Drag to add"}
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition ${
                      alreadySelected
                        ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                        : "border-blue-200 bg-blue-50 text-blue-600"
                    }`}
                  >
                    {alreadySelected ? <Check size={16} strokeWidth={2.5} /> : <Plus size={17} />}
                  </span>
                </li>
              );
            })}
            {filteredEmployees.length === 0 && (
              <li className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-8 text-center text-xs text-slate-500">
                No employees match that search.
              </li>
            )}
          </ul>
        </aside>
      </div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#14226B]">
            Teams &amp; project overview
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            See each project, its manager, and every assigned employee.
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {teams.length} teams
        </span>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {teams.map((team) => {
          const manager = INITIAL_MANAGERS.find(
            (item) => item.employeeCode === team.managerId,
          );
          const teamEmployees = eligibleEmployees.filter((employee) =>
            team.employeeCodes.includes(employee.employeeCode),
          );

          return (
            <article
              key={team.managerId}
              className="team-assignment-card relative overflow-visible rounded-xl border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.06)] transition hover:border-blue-200"
            >
              <div className="flex items-start gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <BriefcaseBusiness size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {team.teamName}
                  </h3>
                  <p className="mt-1 truncate text-xs text-blue-700">
                    {team.projectName || "Project not assigned"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Options for ${team.teamName}`}
                  aria-haspopup="menu"
                  aria-expanded={teamMenu?.team.managerId === team.managerId}
                  onClick={(event) => openTeamMenu(event, team)}
                  className="ml-auto shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <MoreVertical size={18} />
                </button>
              </div>

              <div className="p-4">
                <div className="mb-3 flex items-center gap-3 rounded-lg border border-blue-100 bg-gradient-to-r from-blue-50 to-white px-3 py-2 shadow-[0_2px_8px_rgba(37,70,170,0.06)]">
                  {manager?.image ? (
                    <img
                      src={manager.image}
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      —
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                      Team manager
                    </p>
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {manager?.name ?? "Manager unavailable"}
                    </p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full border border-blue-100 bg-white px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                    {teamEmployees.length} employees
                  </span>
                </div>

                <p className="mb-2 text-[11px] font-semibold text-slate-600">
                  Assigned employees
                </p>
                {teamEmployees.length > 0 ? (
                  <ul className="grid max-h-[176px] grid-cols-3 gap-2 overflow-y-auto pr-1">
                    {teamEmployees.map((employee) => (
                      <li
                        key={employee.employeeCode}
                        className="flex min-h-[82px] min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-center"
                      >
                        <img
                          src={employee.image}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                        <span className="mt-1 block max-w-full truncate text-[11px] font-bold text-slate-700">
                          {employee.name.split(/\s+/)[0]}
                        </span>
                        <span className="block max-w-full truncate text-[9px] text-slate-500">
                          {employee.employeeCode}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500">
                    No employees assigned yet.
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
    {feedback && (
      <div
        role={feedback.type === "error" ? "alert" : "status"}
        className={`fixed left-1/2 top-5 z-[110] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm font-medium shadow-[0_12px_36px_rgba(15,23,42,0.18)] ${
          feedback.type === "error"
            ? "border-rose-200 text-rose-700"
            : "border-emerald-200 text-emerald-800"
        }`}
      >
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
            feedback.type === "error"
              ? "bg-rose-100 text-rose-700"
              : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {feedback.type === "error" ? <CircleAlert size={16} /> : <Check size={16} />}
        </span>
        <span>{feedback.message}</span>
      </div>
    )}
    {teamMenu &&
      createPortal(
        <div
          ref={menuRef}
          role="menu"
          aria-label={`${teamMenu.team.teamName} actions`}
          style={{
            position: "fixed",
            top: menuPosition.top,
            left: menuPosition.left,
          }}
          className="z-[80] w-48 rounded-xl border border-blue-200 bg-white p-2 shadow-[0_14px_36px_rgba(20,34,107,0.16)]"
        >
          {teamMenu.step === "actions" ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => editTeam(teamMenu.team)}
                className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50"
              >
                <Pencil size={16} className="text-blue-600" />
                Edit
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  setTeamMenu({ team: teamMenu.team, step: "delete" })
                }
                className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </>
          ) : (
            <div className="px-2 py-1">
              <p className="text-sm font-semibold text-slate-800">Delete team?</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Its employees will be available for another assignment.
              </p>
              {storageError && (
                <p role="alert" className="mt-2 text-xs text-red-600">
                  {storageError}
                </p>
              )}
              <div className="mt-2 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setTeamMenu(null)}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={deleteTeam}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>,
        document.body,
      )}
    </>
  );
};

export default TeamAssignmentStudio;
