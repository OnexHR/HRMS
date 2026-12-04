
import React from "react";
import EngagementStats from "./EngagementStats";
import EngagementTrends from "./EngagementTrends";
import EngagementByDepartment from "./EngagementByDepartment";
import EmployeeActivities from "./EmployeeActivities";
import EmployeeFeedback from "./EmployeeFeedback";
import EngagementQuickActions from "./EngagementQuickActions";
import AppreciationRecords from "./AppreciationRecords";
import TeamAssignmentStudio from "./TeamAssignmentStudio";

const EmployeeEngagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-900">
          Employee Engagement
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor employee satisfaction, participation, and workplace culture.
        </p>
      </div>

      <EngagementStats />

      <TeamAssignmentStudio />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EngagementTrends />
        <EngagementByDepartment />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <EmployeeActivities />
        <EmployeeFeedback />
      </div>

      <EngagementQuickActions />
      <AppreciationRecords />
    </div>
  );
};

export default EmployeeEngagement;
