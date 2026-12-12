import React from "react";
import HRAdminAssignTask from "../../HR-Admin/AssignTask/AssignTask";

const AssignTask: React.FC = () => (
  <div className="admin-workspace org-dashboard p-4 pt-5 sm:p-6">
    <HRAdminAssignTask recipientMode="employee" />
  </div>
);

export default AssignTask;
