
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRoundCog,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  HeartHandshake,
  Wallet,
  Megaphone,
  ShieldCheck,
  Settings,
  CircleHelp,
  LogOut,
  UserRoundCheck,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { name: "Employee Management", icon: Users, path: "/admin/employees" },
  { name: "Manager Management", icon: UserRoundCog, path: "/admin/managers" },
  { name: "Recruitment & Hiring", icon: BriefcaseBusiness, path: "/admin/recruitment" },
  { name: "Onboarding & Offboarding", icon: UserRoundCheck, path: "/admin/onboarding" },
  { name: "Attendance", icon: CalendarCheck, path: "/admin/attendance" },
  { name: "Leave Management", icon: CalendarDays, path: "/admin/leaves" },
  { name: "Employee Engagement", icon: HeartHandshake, path: "/admin/engagement" },
  { name: "Payroll & Compensation", icon: Wallet, path: "/admin/payroll" },
  { name: "Announcements", icon: Megaphone, path: "/admin/announcements" },
  { name: "Roles & Permission", icon: ShieldCheck, path: "/admin/roles-permissions" },
  { name: "Settings", icon: Settings, path: "/admin/settings" },
];

const AdminSidebar: React.FC = () => {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#092653] text-white">
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500">
          <span className="text-xl font-bold">O</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Onex<span className="text-cyan-400">HR</span>
        </h1>
      </div>

      <div className="flex items-center gap-3 px-6 py-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-blue-950">
          HA
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-300">Hello,</p>
          <p className="text-sm font-semibold">Aditya Sharma</p>
          <p className="text-xs text-slate-300">HR / Administrator</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-blue-600 font-semibold text-white"
                    : "text-slate-200 hover:bg-blue-900"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-blue-900 px-3 py-4">
        <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-200">
          <CircleHelp size={20} />
          Help & Support
        </div>
        <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-200">
          <LogOut size={20} />
          Logout
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
