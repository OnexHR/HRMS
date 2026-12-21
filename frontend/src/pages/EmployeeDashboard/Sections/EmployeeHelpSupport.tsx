import React from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer2 from "../../../components/Footer2";
import HelpSupport from "../../HR-Admin/HelpSupport";

const EmployeeHelpSupport: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active="help-support" />
      <main className="ml-60 flex min-h-screen flex-col">
        <Header hideBanner />
        <div className="flex-1 p-4 pt-5 sm:p-6">
          <HelpSupport role="employee" />
        </div>
        <Footer2 />
      </main>
    </div>
  );
};

export default EmployeeHelpSupport;
