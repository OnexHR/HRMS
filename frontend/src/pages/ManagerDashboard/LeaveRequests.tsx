import React from "react";
import OrgLeaves from "../OrgDashboard/Leaves";
import { OrgProvider } from "../OrgDashboard/store";

type LeaveRequestsProps = {
  requests?: unknown;
  loading?: boolean;
  loadError?: string | null;
  onReviewed?: () => void | Promise<void>;
};

const LeaveRequests: React.FC<LeaveRequestsProps> = () => (
  <div className="p-4 sm:p-6">
    <OrgProvider>
      <OrgLeaves employeeOnly />
    </OrgProvider>
  </div>
);

export default LeaveRequests;
