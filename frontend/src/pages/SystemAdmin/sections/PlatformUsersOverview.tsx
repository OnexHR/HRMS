import { Users } from "lucide-react";
import type { AdminData } from "../systemAdminData";

export default function PlatformUsersOverview({ data }: { data: AdminData }) {
  const roles = [
    { label: "Organization Admins", count: data.users.filter((item) => item.role === "Organization Admin").length, color: "#ff9457" },
    { label: "HR Admins", count: data.users.filter((item) => item.role === "HR Admin").length, color: "#c084fc" },
    { label: "Managers", count: data.users.filter((item) => item.role === "Manager").length, color: "#75c987" },
    { label: "Employees", count: data.users.filter((item) => item.role === "Employee").length, color: "#82aee3" },
  ];
  return (
    <article className="sa-panel sa-insight-card sa-platform-users-overview">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-orange"><Users size={17} /></span>
        <div><h2>Platform Users Overview</h2><p>Role distribution</p></div>
      </div>
      <div className="sa-role-list">
        {roles.map((role) => (
          <div className="sa-role-item" key={role.label}>
            <div className="sa-role-label"><span>{role.label}</span><strong>{role.count}</strong></div>
            <div className="sa-role-track"><span style={{ width: `${role.count / Math.max(data.users.length, 1) * 100}%`, backgroundColor: role.color }} /></div>
          </div>
        ))}
      </div>
      <div className="sa-insight-total"><span>Total platform users</span><strong>{data.users.length}</strong></div>
    </article>
  );
}
