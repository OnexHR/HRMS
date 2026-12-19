
import React from "react";
import {
  Megaphone,
  CalendarDays,
  Gift,
  Info,
  Star,
  Bell,
} from "lucide-react";

const categories = [
  {
    name: "General",
    count: 8,
    icon: Megaphone,
    gradient: "from-blue-50 via-white to-blue-100",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    countBg: "bg-blue-100 text-blue-700",
  },
  {
    name: "Policy",
    count: 5,
    icon: CalendarDays,
    gradient: "from-emerald-50 via-white to-emerald-100",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    countBg: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "HR",
    count: 4,
    icon: Gift,
    gradient: "from-orange-50 via-white to-orange-100",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    countBg: "bg-orange-100 text-orange-700",
  },
  {
    name: "Company",
    count: 3,
    icon: Info,
    gradient: "from-cyan-50 via-white to-cyan-100",
    iconBg: "bg-cyan-100",
    iconColor: "text-cyan-600",
    countBg: "bg-cyan-100 text-cyan-700",
  },
  {
    name: "Events",
    count: 2,
    icon: Star,
    gradient: "from-amber-50 via-white to-amber-100",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    countBg: "bg-amber-100 text-amber-700",
  },
  {
    name: "Others",
    count: 2,
    icon: Bell,
    gradient: "from-violet-50 via-white to-violet-100",
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    countBg: "bg-violet-100 text-violet-700",
  },
];

const AnnouncementCategories: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(37,70,170,0.08)]">
      <h2 className="mb-4 text-lg font-extrabold text-slate-900">
        Announcement Categories
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <button
              key={category.name}
              type="button"
              className={`group relative flex min-h-[132px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br p-4 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_10px_24px_rgba(37,70,170,0.12)] ${category.gradient}`}
            >
              <span className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/55" />
              <div className={`relative mb-3 grid h-11 w-11 place-items-center rounded-xl shadow-sm ${category.iconBg}`}>
                <Icon className={`h-5 w-5 ${category.iconColor}`} />
              </div>

              <p className="relative text-sm font-extrabold text-slate-900">
                {category.name}
              </p>

              <span className={`relative mt-2 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${category.countBg}`}>
                {category.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AnnouncementCategories;
