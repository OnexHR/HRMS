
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
    color: "text-blue-600",
    bg: "bg-blue-50",
    cardBg: "bg-blue-50/70",
  },
  {
    name: "Policy",
    count: 5,
    icon: CalendarDays,
    color: "text-green-600",
    bg: "bg-green-50",
    cardBg: "bg-green-50/70",
  },
  {
    name: "HR",
    count: 4,
    icon: Gift,
    color: "text-orange-500",
    bg: "bg-orange-50",
    cardBg: "bg-orange-50/70",
  },
  {
    name: "Company",
    count: 3,
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
    cardBg: "bg-sky-50/70",
  },
  {
    name: "Events",
    count: 2,
    icon: Star,
    color: "text-amber-500",
    bg: "bg-amber-50",
    cardBg: "bg-amber-50/70",
  },
  {
    name: "Others",
    count: 2,
    icon: Bell,
    color: "text-orange-500",
    bg: "bg-orange-50",
    cardBg: "bg-rose-50/70",
  },
];

const AnnouncementCategories: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-bold text-slate-900">
        Announcement Categories
      </h2>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <button
              key={category.name}
              type="button"
              className={`flex flex-col items-center justify-center rounded-lg border border-slate-200 p-2.5 transition hover:border-blue-300 hover:shadow-sm ${category.cardBg}`}
            >
              <div className={`mb-1.5 rounded-md p-2 ${category.bg}`}>
                <Icon className={`h-5 w-5 ${category.color}`} />
              </div>

              <p className="text-sm font-semibold text-slate-800">
                {category.name}
              </p>

              <p className="text-xs text-slate-500">
                ({category.count})
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AnnouncementCategories;
