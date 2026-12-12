import React from "react";
import OrgPerformance from "../OrgDashboard/Performance";
import { OrgProvider } from "../OrgDashboard/store";

const Performance: React.FC = () => (
  <div className="p-4 sm:p-6">
    <OrgProvider>
      <OrgPerformance employeeOnly />
    </OrgProvider>
  </div>
);

export default Performance;
