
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
  },
  {
    name: "Policy",
    count: 5,
    icon: CalendarDays,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    name: "HR",
    count: 4,
    icon: Gift,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    name: "Company",
    count: 3,
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    name: "Events",
    count: 2,
    icon: Star,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    name: "Others",
    count: 2,
    icon: Bell,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
];

const AnnouncementCategories: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-slate-900">
        Announcement Categories
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <button
              key={category.name}
              type="button"
              className="flex flex-col items-center justify-center rounded-xl border border-slate-100 p-4 transition hover:border-blue-300 hover:shadow-sm"
            >
              <div className={`mb-2 rounded-lg p-3 ${category.bg}`}>
                <Icon className={`h-6 w-6 ${category.color}`} />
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
