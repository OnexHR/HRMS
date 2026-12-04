import React from "react";
import LeaveStats from "./LeaveStats";
import ManagerLeaveRequests from "./ManagerLeaveRequests";
import EmployeeLeaveRequests from "./EmployeeLeaveRequests";
import LeaveHistory from "./LeaveHistory";
import TeamLeaveOverview from "./TeamLeaveOverview";
import RecentLeaveActivity from "./RecentLeaveActivity";
import LeavePolicySummary from "./LeavePolicySummary";

const LeaveManagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-800">
          Leave Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage employee leave requests, approvals and leave policies
        </p>
      </div>

      <LeaveStats />

      <ManagerLeaveRequests />

      <EmployeeLeaveRequests />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TeamLeaveOverview />
        <RecentLeaveActivity />
      </div>

      <LeaveHistory />

      <LeavePolicySummary />
    </div>
  );
};

export default LeaveManagement;