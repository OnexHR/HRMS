import type { Dispatch, SetStateAction } from "react";
import type { AdminData } from "./systemAdminData";

export type PageSlug =
  | "dashboard" | "organization-requests" | "organization-management" | "user-management"
  | "system-announcements" | "global-notifications" | "platform-analytics" | "activity-logs" | "settings";

export type PageProps = {
  data: AdminData;
  setData: Dispatch<SetStateAction<AdminData>>;
  onNavigate: (page: PageSlug) => void;
};
