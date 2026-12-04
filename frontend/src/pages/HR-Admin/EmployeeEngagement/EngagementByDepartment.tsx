import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Building2 } from "lucide-react";

export const engagementDepartmentData = [
  { name: "Engineering", activityParticipation: 84, peerRecognition: 72 },
  { name: "Product", activityParticipation: 78, peerRecognition: 65 },
  { name: "Design", activityParticipation: 73, peerRecognition: 69 },
  { name: "HR", activityParticipation: 88, peerRecognition: 82 },
  { name: "Operations", activityParticipation: 69, peerRecognition: 58 },
];

export const highestParticipation = engagementDepartmentData.reduce((highest, department) =>
  department.activityParticipation > highest.activityParticipation
    ? department
    : highest,
);
const lowestParticipation = engagementDepartmentData.reduce((lowest, department) =>
  department.activityParticipation < lowest.activityParticipation
    ? department
    : lowest,
);

const EngagementByDepartment: React.FC = () => {
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Building2 className="h-6 w-6 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Activity &amp; Recognition by Department
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Compare participation and peer recognition across teams.
          </p>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2">
          <p className="text-[11px] font-medium text-slate-500">
            Highest participation
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-800">
            {highestParticipation.name}
            <span className="ml-2 text-emerald-700">
              {highestParticipation.activityParticipation}%
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2">
          <p className="text-[11px] font-medium text-slate-500">
            Opportunity to improve
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-800">
            {lowestParticipation.name}
            <span className="ml-2 text-amber-700">
              {lowestParticipation.activityParticipation}%
            </span>
          </p>
        </div>
      </div>

      <div className="min-h-64 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={engagementDepartmentData}
            layout="vertical"
            margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: "#475569", fontSize: 10 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={84}
              tick={{ fill: "#475569", fontSize: 10 }}
            />
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend
              verticalAlign="bottom"
              height={28}
              wrapperStyle={{ fontSize: 11 }}
            />
            <Bar
              dataKey="activityParticipation"
              name="Activity participation"
              fill="#2563eb"
              radius={[0, 4, 4, 0]}
              barSize={10}
            />
            <Bar
              dataKey="peerRecognition"
              name="Peer recognition"
              fill="#a855f7"
              radius={[0, 4, 4, 0]}
              barSize={10}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EngagementByDepartment;
