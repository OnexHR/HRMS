import React from "react";
import { Clock3, Plus, Users2 } from "lucide-react";
import { Card, CardTitle, Pill, StatCard } from "../ui";

type Shift = { id: number; name: string; time: string; members: number; status: string };

const INITIAL_SHIFTS: Shift[] = [
  { id: 1, name: "Morning Shift", time: "09:00 – 18:00", members: 12, status: "Active" },
  { id: 2, name: "General Shift", time: "10:00 – 19:00", members: 8, status: "Active" },
  { id: 3, name: "Evening Shift", time: "14:00 – 23:00", members: 5, status: "Active" },
  { id: 4, name: "Weekend Shift", time: "09:00 – 17:00", members: 3, status: "Inactive" },
];

const ManageShifts: React.FC = () => {
  const [shifts] = React.useState<Shift[]>(INITIAL_SHIFTS);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <section className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <Clock3 size={25} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">Manage Shifts</h2>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Configure and review working shifts for your team.
            </p>
          </div>
        </div>
      </section>

      <div className="manager-stat-card-panel grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Shifts" value={shifts.length} sub="Configured shifts" icon={Clock3} tone="blue" />
        <StatCard label="Active Shifts" value={shifts.filter((s) => s.status === "Active").length} sub="Currently in use" icon={Users2} tone="green" />
        <StatCard label="Employees Assigned" value={shifts.reduce((sum, s) => sum + s.members, 0)} sub="Across all shifts" icon={Users2} tone="purple" />
      </div>

      <Card>
        <CardTitle icon={Plus} title="Shift schedule" />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead>
              <tr className="bg-[#F3F6FC] text-[12px] font-bold text-[#10284A]">
                <th className="rounded-l-md px-3 py-2.5">Shift name</th><th>Timings</th><th>Members</th><th className="rounded-r-md pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {shifts.map((shift) => (
                <tr key={shift.id} className="border-b border-[#F0F3F8] last:border-0">
                  <td className="px-3 py-3 font-semibold">{shift.name}</td>
                  <td>{shift.time}</td>
                  <td>{shift.members}</td>
                  <td className="pr-3"><Pill text={shift.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ManageShifts;
