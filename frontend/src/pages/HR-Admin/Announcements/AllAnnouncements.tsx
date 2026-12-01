
import React, { useState } from "react";
import { Megaphone, Search, Eye, Pencil, Trash2 } from "lucide-react";

const announcements = [
  {
    id: 1,
    title: "Welcome to TechNova!",
    category: "General",
    date: "Jun 20, 2025",
    audience: "All Employees",
    views: 2400,
    status: "Published",
  },
  {
    id: 2,
    title: "New Attendance Policy",
    category: "Policy",
    date: "Jun 18, 2025",
    audience: "All Employees",
    views: 1200,
    status: "Published",
  },
  {
    id: 3,
    title: "Monthly Team Celebration",
    category: "Events",
    date: "Jun 15, 2025",
    audience: "All Employees",
    views: 850,
    status: "Published",
  },
  {
    id: 4,
    title: "Health Insurance Updates",
    category: "HR",
    date: "Jun 12, 2025",
    audience: "All Employees",
    views: 620,
    status: "Draft",
  },
];

const AllAnnouncements: React.FC = () => {
  const [search, setSearch] = useState("");

  const filteredAnnouncements = announcements.filter((item) =>
    `${item.title} ${item.category} ${item.audience}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            All Announcements
          </h2>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search announcements..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-700">
              <th className="px-3 py-3 font-semibold">Title</th>
              <th className="px-3 py-3 font-semibold">Category</th>
              <th className="px-3 py-3 font-semibold">Date</th>
              <th className="px-3 py-3 font-semibold">Audience</th>
              <th className="px-3 py-3 font-semibold">Views</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAnnouncements.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="px-3 py-3 font-semibold text-slate-800">
                  {item.title}
                </td>
                <td className="px-3 py-3 text-slate-600">{item.category}</td>
                <td className="px-3 py-3 text-slate-600">{item.date}</td>
                <td className="px-3 py-3 text-slate-600">{item.audience}</td>
                <td className="px-3 py-3 text-slate-700">
                  {item.views.toLocaleString("en-IN")}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "Published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button type="button" aria-label="View announcement" className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50">
                      <Eye size={16} />
                    </button>
                    <button type="button" aria-label="Edit announcement" className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100">
                      <Pencil size={16} />
                    </button>
                    <button type="button" aria-label="Delete announcement" className="rounded-md p-1.5 text-red-600 hover:bg-red-50">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredAnnouncements.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                  No announcements found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllAnnouncements;
