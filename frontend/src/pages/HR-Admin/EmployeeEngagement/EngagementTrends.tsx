import React, { useState } from "react";
import { BarChart3, CalendarDays, HeartHandshake } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

export const monthlyEngagementData = [
  { month: "Jul", activityParticipation: 61, peerRecognition: 38 },
  { month: "Aug", activityParticipation: 63, peerRecognition: 40 },
  { month: "Sep", activityParticipation: 65, peerRecognition: 43 },
  { month: "Oct", activityParticipation: 67, peerRecognition: 45 },
  { month: "Nov", activityParticipation: 69, peerRecognition: 47 },
  { month: "Dec", activityParticipation: 70, peerRecognition: 49 },
  { month: "Jan", activityParticipation: 72, peerRecognition: 51 },
  { month: "Feb", activityParticipation: 74, peerRecognition: 53 },
  { month: "Mar", activityParticipation: 76, peerRecognition: 56 },
  { month: "Apr", activityParticipation: 78, peerRecognition: 58 },
  { month: "May", activityParticipation: 80, peerRecognition: 61 },
  { month: "Jun", activityParticipation: 82, peerRecognition: 64 },
];

const periodOptions = [
  { value: "3", label: "Last 3 Months" },
  { value: "6", label: "Last 6 Months" },
  { value: "12", label: "Last 12 Months" },
];

const EngagementTrends: React.FC = () => {
  const [period, setPeriod] = useState("6");
  const data = monthlyEngagementData.slice(-Number(period));
  const firstMonth = data[0];
  const latestMonth = data[data.length - 1];

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Activity &amp; Recognition Trends
            </h2>
          </div>
          <p className="ml-9 mt-1 text-xs text-slate-500">
            Monthly participation in activities and peer recognition.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <StyledSelect
            value={period}
            options={periodOptions}
            onChange={setPeriod}
            leadingIcon={<CalendarDays size={16} />}
            ariaLabel="Chart time period"
            triggerClassName="py-2.5"
          />
        </div>
      </div>

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Activity participation
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-xl font-bold text-slate-900">
              {latestMonth.activityParticipation}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              +{latestMonth.activityParticipation - firstMonth.activityParticipation} pts in period
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-violet-100 bg-violet-50/60 px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <HeartHandshake size={14} className="text-violet-600" />
            Peer recognition
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-xl font-bold text-slate-900">
              {latestMonth.peerRecognition}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              +{latestMonth.peerRecognition - firstMonth.peerRecognition} pts in period
            </span>
          </div>
        </div>
      </div>

      <div className="min-h-64 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: "#475569", fontSize: 11 }}
              width={42}
            />
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend
              verticalAlign="bottom"
              height={28}
              wrapperStyle={{ fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="activityParticipation"
              name="Activity participation"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="peerRecognition"
              name="Peer recognition"
              stroke="#a855f7"
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EngagementTrends;
