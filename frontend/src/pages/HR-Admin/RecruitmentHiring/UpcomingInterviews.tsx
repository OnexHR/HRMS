
import React from "react";
import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
} from "lucide-react";

const interviews = [
  {
    candidate: "Rahul Verma",
    position: "Software Developer",
    interviewer: "Rohan Mehta",
    date: "24 Nov 2026",
    time: "10:00 AM",
    type: "Technical",
    mode: "Online",
    status: "Scheduled",
  },
  {
    candidate: "Ananya Roy",
    position: "UI/UX Designer",
    interviewer: "Priya Das",
    date: "24 Nov 2026",
    time: "11:30 AM",
    type: "Design",
    mode: "Online",
    status: "Scheduled",
  },
  {
    candidate: "Amit Sharma",
    position: "Product Manager",
    interviewer: "Arjun Singh",
    date: "25 Nov 2026",
    time: "02:00 PM",
    type: "Managerial",
    mode: "On-site",
    status: "Scheduled",
  },
];

const UpcomingInterviews: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <CalendarDays size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Upcoming Interviews</h2>
        </div>

        <button className="text-sm font-semibold text-blue-600">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-blue-50 text-sm text-blue-950">
            <tr>
              <th className="px-5 py-4">Candidate</th>
              <th className="px-5 py-4">Position</th>
              <th className="px-5 py-4">Interviewer</th>
              <th className="px-5 py-4">Date & Time</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Mode</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {interviews.map((interview) => (
              <tr key={interview.candidate} className="hover:bg-slate-50">
                <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                  {interview.candidate}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {interview.position}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {interview.interviewer}
                </td>

                <td className="px-5 py-4">
                  <p className="flex items-center gap-2 text-sm text-slate-700">
                    <CalendarDays size={14} />
                    {interview.date}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={13} />
                    {interview.time}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {interview.type}
                </td>

                <td className="px-5 py-4">
                  <span className="flex items-center gap-2 text-sm text-slate-600">
                    {interview.mode === "Online" ? (
                      <Video size={15} />
                    ) : (
                      <MapPin size={15} />
                    )}
                    {interview.mode}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    {interview.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UpcomingInterviews;
