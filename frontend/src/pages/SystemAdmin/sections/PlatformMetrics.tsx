import { Building2, FileText, Megaphone, Users } from "lucide-react";
import type { AdminData } from "../systemAdminData";
import { MetricCard } from "../components/shared";

export default function PlatformMetrics({ data, pendingRequests }: {
  data: AdminData; pendingRequests: number;
}) {
  const activeOrganizations = data.organizations.filter((item) => item.status === "Active").length;
  const publishedAnnouncements = data.announcements.filter((item) => item.status === "Published").length;
  return (
    <section className="sa-overview-metrics" aria-label="Platform overview">
      <div className="sa-metric-grid sa-overview-metric-grid">
        <MetricCard label="Organization Requests" value={data.requests.length} helper={`${pendingRequests} need review`} icon={FileText} tone="orange" />
        <MetricCard label="Active Organizations" value={activeOrganizations} helper={`${data.organizations.length} total workspaces`} icon={Building2} tone="green" />
        <MetricCard label="Platform Users" value={data.users.length.toLocaleString()} helper="Across all organizations" icon={Users} tone="amber" />
        <MetricCard label="Announcements" value={publishedAnnouncements} helper="Currently published" icon={Megaphone} tone="red" />
      </div>
    </section>
  );
}
