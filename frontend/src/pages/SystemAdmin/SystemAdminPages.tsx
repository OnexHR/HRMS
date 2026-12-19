import type { PageProps, PageSlug } from "./types";
import Dashboard from "./pages/Dashboard";
import OrganizationRequests from "./pages/OrganizationRequests";
import OrganizationManagement from "./pages/OrganizationManagement";
import UserAdminManagement from "./pages/UserAdminManagement";
import SystemAnnouncements from "./pages/SystemAnnouncements";
import GlobalNotifications from "./pages/GlobalNotifications";
import PlatformAnalytics from "./pages/PlatformAnalytics";
import ActivityLogs from "./pages/ActivityLogs";
import Settings from "./pages/Settings";

export default function SystemAdminPages({ page, ...props }: PageProps & { page: PageSlug }) {
  switch (page) {
    case "dashboard": return <Dashboard {...props} />;
    case "organization-requests": return <OrganizationRequests {...props} />;
    case "organization-management": return <OrganizationManagement {...props} />;
    case "user-management": return <UserAdminManagement {...props} />;
    case "system-announcements": return <SystemAnnouncements {...props} />;
    case "global-notifications": return <GlobalNotifications {...props} />;
    case "platform-analytics": return <PlatformAnalytics {...props} />;
    case "activity-logs": return <ActivityLogs {...props} />;
    case "settings": return <Settings {...props} />;
  }
}
