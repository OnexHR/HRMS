
import React, { useState } from "react";
import {
  BriefcaseBusiness,
  Eye,
  Pencil,
  MoreVertical,
  Filter,
} from "lucide-react";

const jobs = [
  {
    title: "Software Developer",
    department: "Engineering",
    location: "Kolkata",
    applicants: 48,
    deadline: "Dec 31, 2026",
    status: "Active",
  },
  {
    title: "UI/UX Designer",
    department: "Design",
    location: "Kolkata",
    applicants: 32,
    deadline: "Dec 25, 2026",
    status: "Active",
  },
  {
    title: "Product Manager",
    department: "Product",
    location: "Kolkata",
    applicants: 27,
    deadline: "Dec 20, 2026",
    status: "Active",
  },
  {
    title: "HR Executive",
    department: "HR",
    location: "Kolkata",
    applicants: 18,
    deadline: "Dec 18, 2026",
    status: "Active",
  },
  {
    title: "Data Analyst",
    department: "Analytics",
    location: "Kolkata",
    applicants: 21,
    deadline: "Dec 15, 2026",
    status: "Active",
  },
  {
    title: "Backend Developer",
    department: "Engineering",
    location: "Noida",
    applicants: 15,
    deadline: "Nov 15, 2026",
    status: "Closed",
  },
  {
    title: "Marketing Executive",
    department: "Marketing",
    location: "Delhi",
    applicants: 22,
    deadline: "Nov 10, 2026",
    status: "Closed",
  },
  {
    title: "Sales Associate",
    department: "Sales",
    location: "Kolkata",
    applicants: 19,
    deadline: "Nov 05, 2026",
    status: "Closed",
  },
];

const JobOpenings: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Active");

  const filteredJobs = jobs.filter((job) => {
    if (activeTab === "All Jobs") return true;
    return job.status === activeTab;
  });

  const tabs = [
    { label: "Active", count: 5 },
    { label: "Closed", count: 3 },
    { label: "All Jobs", count: 8 },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness size={23} className="text-blue-600" />
          <h2 className="text-lg font-bold text-blue-950">Job Openings</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(tab.label)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.label
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label === "All Jobs" ? tab.label : `${tab.label} (${tab.count})`}
            </button>
          ))}

          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Filter size={16} />
            Filter
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-blue-50 text-sm text-blue-950">
            <tr>
              <th className="px-5 py-4">#</th>
              <th className="px-5 py-4">Job Title</th>
              <th className="px-5 py-4">Department</th>
              <th className="px-5 py-4">Location</th>
              <th className="px-5 py-4">Applicants</th>
              <th className="px-5 py-4">Deadline</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredJobs.map((job, index) => (
              <tr key={job.title} className="hover:bg-slate-50">
                <td className="px-5 py-4 text-sm text-slate-600">
                  {index + 1}
                </td>

                <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                  {job.title}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {job.department}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {job.location}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {job.applicants}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {job.deadline}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      job.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button type="button" title="View job" className="rounded-lg border border-slate-200 p-2 text-blue-600">
                      <Eye size={15} />
                    </button>
                    <button type="button" title="Edit job" className="rounded-lg border border-slate-200 p-2 text-blue-600">
                      <Pencil size={15} />
                    </button>
                    <button type="button" title="More options" className="rounded-lg border border-slate-200 p-2 text-slate-600">
                      <MoreVertical size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
        Showing {filteredJobs.length} jobs
      </div>
    </div>
  );
};

export default JobOpenings;
