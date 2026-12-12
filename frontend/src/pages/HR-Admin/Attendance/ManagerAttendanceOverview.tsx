import React from "react";
import { Check, Search, UsersRound } from "lucide-react";
import AttendanceCalendar, { type AttendanceCalendarPerson } from "./AttendanceCalendar";
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS, type Employee, type Manager } from "../directoryData";
import type { AttendanceDirectoryPerson } from "../../../lib/attendanceApi";
import { formatProfileId } from "../../../lib/sessionIdentity";

type SelectablePerson = AttendanceCalendarPerson & {
  image?: string;
  department: string;
};

const toSelectablePerson = (person: Employee | Manager): SelectablePerson => ({
  employeeCode: person.employeeCode,
  name: person.name,
  role: person.type === "manager" ? "Manager" : "Employee",
  image: person.image,
  department: person.department,
});

const toDirectoryPerson = (person: AttendanceDirectoryPerson): SelectablePerson => ({
  ...person,
  role: person.role === "manager" ? "Manager" : person.role === "hr_admin" ? "HR Admin" : "Employee",
});

type ManagerAttendanceOverviewProps = {
  employees?: AttendanceDirectoryPerson[];
  managers?: AttendanceDirectoryPerson[];
  hrAdmins?: AttendanceDirectoryPerson[];
  initialDate?: string;
  employeeOnly?: boolean;
};

const PersonButton: React.FC<{
  person: SelectablePerson;
  selected: boolean;
  onClick: () => void;
}> = ({ person, selected, onClick }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={`group relative flex h-16 w-full shrink-0 items-center gap-2.5 rounded-xl border px-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
      selected
        ? "border-[#C9D8FF] bg-gradient-to-r from-[#EDF3FF] to-white text-[#14226B] shadow-[0_6px_18px_rgba(37,70,170,0.10)]"
        : "border-transparent text-slate-700 hover:border-blue-100 hover:bg-blue-50/60"
    }`}
  >
    {selected && (
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 rounded-l-xl bg-gradient-to-b from-[#0B1F4D] to-[#1D5BFF]"
      />
    )}
    {person.image ? (
      <img
        src={person.image}
        alt=""
        className={`h-9 w-9 shrink-0 rounded-full border-2 object-cover ${
          selected ? "border-blue-200" : "border-slate-100"
        }`}
      />
    ) : (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-blue-100 bg-white text-xs font-bold text-blue-700">
        {person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold leading-5">{person.name}</span>
      <span className="mt-0.5 block truncate text-[11px] text-slate-500">
        {person.role} · {person.department}
      </span>
    </span>
    {selected ? (
      <span className="employee-primary-action flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
        <Check size={12} />
      </span>
    ) : (
      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 group-hover:bg-white group-hover:text-blue-700">
        {formatProfileId(person.employeeCode, person.role)}
      </span>
    )}
  </button>
);

const PeopleSearchList: React.FC<{
  people: SelectablePerson[];
  selectedPerson?: SelectablePerson;
  onSelect: (person: SelectablePerson) => void;
  employeeOnly?: boolean;
}> = ({ people, selectedPerson, onSelect, employeeOnly = false }) => {
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"All" | SelectablePerson["role"]>("All");
  const filters: Array<{ label: "All" | SelectablePerson["role"]; count: number }> = [
    { label: "All", count: people.length },
    { label: "Manager", count: people.filter((person) => person.role === "Manager").length },
    { label: "Employee", count: people.filter((person) => person.role === "Employee").length },
    { label: "HR Admin", count: people.filter((person) => person.role === "HR Admin").length },
  ];
  const filteredPeople = people.filter((person) => {
    const search = query.trim().toLowerCase();
    const matchesRole = roleFilter === "All" || person.role === roleFilter;
    const matchesSearch =
      !search ||
      `${person.name} ${person.employeeCode} ${person.department} ${person.role}`
        .toLowerCase()
        .includes(search);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!employeeOnly && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {filters.map(({ label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={roleFilter === label}
            onClick={() => setRoleFilter(label)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              roleFilter === label
                ? "employee-primary-action border-transparent text-white shadow-sm"
                : "border-blue-100 bg-white text-slate-600 hover:bg-blue-50"
            }`}
          >
            {label === "All" ? "All People" : `${label}s`}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${roleFilter === label ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
              {count}
            </span>
          </button>
          ))}
        </div>
      )}
      <label className="relative mb-2 block">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, ID, or department..."
          aria-label="Search attendance people"
          className="h-10 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-50"
        />
      </label>
      {filteredPeople.length > 0 ? (
        <div className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-[#F8FAFF] p-1 ${employeeOnly ? "max-h-[520px]" : "max-h-[422px]"}`}>
          <ul className={`attendance-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto rounded-lg p-1 ${employeeOnly ? "max-h-[512px]" : "max-h-[414px]"}`}>
            {filteredPeople.map((person) => {
              const isSelected =
                selectedPerson?.role === person.role &&
                selectedPerson.employeeCode === person.employeeCode;
              return (
                <li key={`${person.role}-${person.employeeCode}`}>
                  <PersonButton
                    person={person}
                    selected={isSelected}
                    onClick={() => onSelect(person)}
                  />
                </li>
              );
            })}
            {filteredPeople.length === 0 && (
              <li className="rounded-xl border border-dashed border-slate-200 px-3 py-8 text-center text-xs text-slate-500">
                No matches found.
              </li>
            )}
          </ul>
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 py-8 text-center text-sm text-slate-500">
          No people match these filters.
        </p>
      )}
    </div>
  );
};

const ManagerAttendanceOverview: React.FC<ManagerAttendanceOverviewProps> = ({
  employees: orgEmployees,
  managers: orgManagers,
  hrAdmins: orgHrAdmins,
  initialDate,
  employeeOnly = false,
}) => {
  const [selectedPerson, setSelectedPerson] = React.useState<SelectablePerson | undefined>();
  const employees = orgEmployees?.map(toDirectoryPerson) ?? INITIAL_EMPLOYEES.map(toSelectablePerson);
  const managers = orgManagers?.map(toDirectoryPerson) ?? INITIAL_MANAGERS.map(toSelectablePerson);
  const hrAdmins = orgHrAdmins?.map(toDirectoryPerson) ?? [];

  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,2.2fr)_minmax(400px,0.8fr)]">
      <section className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#DCE6FF] bg-white shadow-[0_12px_30px_rgba(37,70,170,0.10)]">
        <div className="flex items-center gap-3 p-5">
          <UsersRound className="h-6 w-6 shrink-0 text-blue-600" />
          <div className="min-w-0 flex-1">
            <h2 className="whitespace-nowrap text-lg font-bold text-slate-900">
              {employeeOnly ? "Select an Employee" : "Select a Person"}
            </h2>
            {employeeOnly ? null : (
              <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                Choose a person to view their attendance calendar
              </p>
            )}
          </div>
          {employeeOnly && (
            <span className="shrink-0 rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-xs font-bold text-white shadow-sm">
              {employees.length}
            </span>
          )}
        </div>
        <div className="flex min-h-0 flex-1 px-4 pb-4">
          <div className="flex min-h-0 w-full flex-col rounded-2xl bg-[#EAF0FF] p-3">
            <PeopleSearchList
              people={[...managers, ...employees, ...hrAdmins]}
              selectedPerson={selectedPerson}
              onSelect={setSelectedPerson}
              employeeOnly={employeeOnly}
            />
          </div>
        </div>
      </section>
      <AttendanceCalendar person={selectedPerson} initialDate={initialDate} />
    </div>
  );
};

export default ManagerAttendanceOverview;
