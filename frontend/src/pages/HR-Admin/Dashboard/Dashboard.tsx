
import React from "react";
import UpcomingEvents from "./UpcomingEvents";
import DashboardRecentActivities from "./DashboardRecentActivities";
import DashboardQuickActions from "./DashboardQuickActions";
import OrganizationOverview from "./OrganizationOverview";
import Announcements from "./Announcements";
import {
  Search,
  Bell,
  Sun,
  Building2,
  Users,
  CheckCircle2,
  CalendarClock,
  UserRoundPlus,
} from "lucide-react";
import AttendanceOverview from "./AttendanceOverview";
import LeaveSummary from "./LeaveSummary";

const Dashboard: React.FC = () => {
  const stats = [
    {
      title: "Total Employees",
      value: "248",
      change: "+2%",
      icon: Users,
      color: "blue",
    },
    {
      title: "Present Today",
      value: "221",
      change: "+1%",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Pending Leave Requests",
      value: "12",
      change: "View",
      icon: CalendarClock,
      color: "orange",
    },
    {
      title: "New Joiners",
      value: "08",
      change: "+3%",
      icon: UserRoundPlus,
      color: "purple",
    },
  ];

  const colors: Record<string, string> = {
    blue: "bg-blue-50 border-blue-100 text-blue-600",
    green: "bg-emerald-50 border-emerald-100 text-emerald-600",
    orange: "bg-orange-50 border-orange-100 text-orange-600",
    purple: "bg-purple-50 border-purple-100 text-purple-600",
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[250px] flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
          <input
            type="text"
            placeholder="Search anything... (Ctrl + K)"
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100">
            <Bell size={22} />
            <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              3
            </span>
          </button>

          <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">
            <Building2 size={18} />
            TechNova Pvt. Ltd.
            <span>⌄</span>
          </button>

          <button className="rounded-full p-2 text-slate-600 hover:bg-slate-100">
            <Sun size={22} />
          </button>
        </div>
      </header>

      <section className="rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-blue-600 px-7 py-8 text-white">
        <h1 className="text-2xl font-bold">
          Good Morning, Aditya! 👋
        </h1>
        <p className="mt-2 text-sm text-blue-100">
          Here's your organization overview for this month.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`rounded-xl border p-5 ${colors[stat.color]}`}
            >
              <div className="flex items-center justify-between">
                <Icon size={30} />
                <span className="text-sm font-semibold">{stat.change}</span>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                {stat.title}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <AttendanceOverview />
        <LeaveSummary />
      </section>
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UpcomingEvents />
        <DashboardRecentActivities />
      </section>
      <section>
        <DashboardQuickActions />
      </section>
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <OrganizationOverview />
        <Announcements />
      </section>
    </div>
  );
};

export default Dashboard;
