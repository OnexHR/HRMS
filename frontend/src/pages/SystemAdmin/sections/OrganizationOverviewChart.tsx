import { useState } from "react";
import { BadgeCheck, Building2, FileText, Megaphone } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { AdminData } from "../systemAdminData";

export default function OrganizationOverviewChart({ data, pendingRequests }: {
  data: AdminData; pendingRequests: number;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const statuses = (["Active", "Suspended"] as const).map((status) => ({
    status,
    count: data.organizations.filter((item) => item.status === status).length,
  }));
  const overview = [...statuses, { status: "Pending", count: pendingRequests }];
  const maxCount = Math.max(...overview.map(({ count }) => count), 1);
  const total = overview.reduce((sum, item) => sum + item.count, 0);
  return (
    <article className="sa-panel sa-organization-overview">
      <div className="sa-panel-heading"><div className="sa-heading-title"><Building2 className="sa-panel-heading-icon sa-insight-icon-green" size={20} /><div><h2>Organization overview</h2><p>Organizations and pending requests</p></div></div></div>
      <div className="sa-org-overview-content">
        <div className="sa-org-overview-chart" aria-label="Organization and pending request distribution chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={overview} dataKey="count" nameKey="status" innerRadius={43} outerRadius={60} paddingAngle={3} stroke="none">
                {overview.map(({ status }) => <Cell key={status} fill={status === "Active" ? "#51c878" : status === "Suspended" ? "#eb7867" : "#f6b94d"} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#202020", border: "1px solid #523421", borderRadius: 10, color: "#fff" }}
                labelStyle={{ color: "#ffad76" }}
                itemStyle={{ color: "#f0e9e3" }}
                formatter={(value, name) => [value, name === "Pending" ? "Pending requests" : `${name} organizations`]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className={`sa-org-overview-chart-center${isHovered ? " sa-org-overview-chart-center-hidden" : ""}`}><strong>{total}</strong><span>Tracked total</span></div>
        </div>
        <div className="sa-org-overview-legend">{overview.map(({ status, count }) => (
          <div className={`sa-org-overview-row sa-org-overview-${status.toLowerCase()}`} key={status}>
            <span className="sa-org-overview-dot" /><span className="sa-org-overview-label">{status === "Pending" ? "Pending requests" : status}</span>
            <div className="sa-org-overview-bar"><i style={{ width: `${count / maxCount * 100}%` }} /></div>
            <strong>{count}</strong>
          </div>
        ))}</div>
      </div>
      <div className="sa-org-overview-stats" aria-label="Platform details">
        <div><Building2 size={15} /><span>Total organizations</span><strong>{data.organizations.length}</strong></div>
        <div><BadgeCheck size={15} /><span>Organization admins</span><strong>{data.users.filter((item) => item.role === "Organization Admin").length}</strong></div>
        <div><FileText size={15} /><span>Pending requests</span><strong>{pendingRequests}</strong></div>
        <div><Megaphone size={15} /><span>Announcements</span><strong>{data.announcements.filter((item) => item.status === "Published").length}</strong></div>
      </div>
    </article>
  );
}
