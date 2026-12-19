import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AdminSelect } from "../components/shared";
import { REGISTRATION_CHART } from "../systemAdminData";

export default function RegistrationActivity() {
  const [range, setRange] = useState("12");
  const chartData = useMemo(() => REGISTRATION_CHART.slice(-Number(range)), [range]);
  return (
    <article className="sa-panel sa-chart-panel">
      <div className="sa-panel-heading">
        <div className="sa-heading-title"><Activity className="sa-panel-heading-icon sa-insight-icon-orange" size={20} /><div><h2>Organization registrations</h2><p>Monthly registration activity</p></div></div>
        <div className="sa-chart-period"><AdminSelect ariaLabel="Registration chart period" value={range} onChange={setRange} options={[{ value: "3", label: "Last 3 months" }, { value: "6", label: "Last 6 months" }, { value: "12", label: "Last 12 months" }]} /></div>
      </div>
      <div className="sa-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 12, right: 10, left: -18, bottom: 0 }}>
            <defs><linearGradient id="saRegistrationFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff642d" stopOpacity={0.3} /><stop offset="95%" stopColor="#ff642d" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#292929" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: "#777", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: "#777", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#202020", border: "1px solid #343434", borderRadius: 10, color: "#fff" }} />
            <Area type="monotone" dataKey="count" name="Registrations" stroke="#ff642d" strokeWidth={2.5} fill="url(#saRegistrationFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
