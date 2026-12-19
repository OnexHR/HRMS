import { Building2, ShieldCheck } from "lucide-react";
import { PageHeading } from "../components/shared";
import type { PageProps } from "../types";
import OrganizationOverviewChart from "../sections/OrganizationOverviewChart";
import PendingOrganizationRequests from "../sections/PendingOrganizationRequests";
import PlatformHealth from "../sections/PlatformHealth";
import PlatformMetrics from "../sections/PlatformMetrics";
import PlatformUsersOverview from "../sections/PlatformUsersOverview";
import MostActiveOrganizations from "../sections/MostActiveOrganizations";
import OrganizationsByIndustry from "../sections/OrganizationsByIndustry";
import RecentPlatformActivities from "../sections/RecentPlatformActivities";
import RegistrationActivity from "../sections/RegistrationActivity";
import SystemAnnouncementsOverview from "../sections/SystemAnnouncementsOverview";
import GlobalNotificationsOverview from "../sections/GlobalNotificationsOverview";
import QuickActions from "../sections/QuickActions";

export default function Dashboard({ data, setData, onNavigate }: PageProps) {
  const pendingRequests = data.requests.filter((item) => item.registrationStatus === "Pending Verification").length;

  return (
    <>
      <PageHeading eyebrow="PLATFORM OVERVIEW" title="Good morning, Admin" description="Monitor and manage your OnexHR ecosystem." icon={Building2} iconTone="orange">
        <div className="sa-admin-badge">
          <span className="sa-admin-badge-icon"><ShieldCheck size={16} aria-hidden="true" /></span>
          <span>ONEXHR PLATFORM ADMINISTRATOR</span>
        </div>
      </PageHeading>
      <PlatformMetrics data={data} pendingRequests={pendingRequests} />
      <section className="sa-dashboard-grid">
        <RegistrationActivity />
        <OrganizationOverviewChart data={data} pendingRequests={pendingRequests} />
      </section>
      <PendingOrganizationRequests
        requests={data.requests}
        setData={setData}
        onNavigate={onNavigate}
      />
      <section className="sa-dashboard-sections" aria-label="Platform insights">
        <MostActiveOrganizations data={data} />
        <div className="sa-dashboard-column">
          <QuickActions onNavigate={onNavigate} />
          <PlatformUsersOverview data={data} />
        </div>
        <OrganizationsByIndustry data={data} />
        <RecentPlatformActivities data={data} />
        <SystemAnnouncementsOverview data={data} onNavigate={onNavigate} />
        <GlobalNotificationsOverview data={data} onNavigate={onNavigate} />
        <PlatformHealth data={data} />
      </section>
    </>
  );
}
