import React from "react";
import {
  BarChart3,
  ClipboardList,
  CheckCircle2,
  PlayCircle,
  PauseCircle,
  Clock3,
  CheckCheck,
  CircleDashed,
  Hourglass,
  Users2,
  Timer,
} from "lucide-react";
import UnifiedStatCard from "../../../components/UnifiedStatCard";

export type TodayWorkSummaryData = {
  totalTasks?: number;
  notStarted?: number;
  completed?: number;
  inProgress?: number;
  onHold?: number;
  pending?: number;
  workingMinutes?: number;
  breakMinutes?: number;
  overtimeMinutes?: number;
  meetingsCount?: number;
};

const formatMinutes = (minutes = 0) => {
  const hours = Math.floor(minutes / 60);
  const mins = Math.max(0, minutes % 60);
  return `${hours}h ${mins}m`;
};

const TodaysWorkSummary: React.FC<{ summary?: TodayWorkSummaryData }> = ({ summary }) => {
  const stats = [
    {
      label: "Total work",
      value: summary?.totalTasks ?? 0,
      icon: ClipboardList,
      bg: "bg-indigo-50",
      iconColor: "text-indigo-600",
    },
    {
      label: "Not started",
      value: summary?.notStarted ?? 0,
      icon: CircleDashed,
      bg: "bg-slate-100",
      iconColor: "text-slate-600",
    },
    {
      label: "Pending",
      value: summary?.pending ?? 0,
      icon: Hourglass,
      bg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
    {
      label: "In progress",
      value: summary?.inProgress ?? 0,
      icon: PlayCircle,
      bg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      label: "On hold",
      value: summary?.onHold ?? 0,
      icon: PauseCircle,
      bg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      label: "Completed",
      value: summary?.completed ?? 0,
      icon: CheckCircle2,
      bg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      label: "Working hours",
      value: formatMinutes(summary?.workingMinutes ?? 0),
      icon: Clock3,
      bg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      label: "Break time",
      value: formatMinutes(summary?.breakMinutes ?? 0),
      icon: CheckCheck,
      bg: "bg-cyan-50",
      iconColor: "text-cyan-600",
    },
    {
      label: "Meetings",
      value: summary?.meetingsCount ?? 0,
      icon: Users2,
      bg: "bg-fuchsia-50",
      iconColor: "text-fuchsia-600",
    },
    {
      label: "Overtime",
      value: formatMinutes(summary?.overtimeMinutes ?? 0),
      icon: Timer,
      bg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
        <BarChart3 size={20} className="text-[#2459A6]" />
        <h3 className="text-[20px] font-extrabold text-[#14226B]">
          Today's Work Summary
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((stat) => (
          <UnifiedStatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={<stat.icon size={18} className={stat.iconColor} />}
            tone={`${stat.bg} border-transparent`}
          />
        ))}
      </div>
    </section>
  );
};

export default TodaysWorkSummary;
