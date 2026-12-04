import React from "react";
import { CalendarClock } from "lucide-react";
import LeaveBalance from "../../EmployeeDashboard/components/LeaveBalance";
import NewLeaveRequestForm from "../../EmployeeDashboard/components/NewLeaveRequestForm";
import LeaveHistoryTable from "../../EmployeeDashboard/components/LeaveHistoryTable";
import DraftRequests from "../../EmployeeDashboard/components/DraftRequests";

const LeaveRequest: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <CalendarClock size={25} strokeWidth={2} />
          </span>
          <div>
            <h1 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
              Leave Request
            </h1>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Submit your leave request to the Organization Admin.
            </p>
          </div>
        </div>
      </section>

      <p className="rounded-xl border border-blue-100 bg-white/70 px-4 py-3 text-sm text-slate-600">
        Leave requests and drafts are stored in this browser for the current demo.
      </p>
      <LeaveBalance />
      <NewLeaveRequestForm requestScope="hrAdmin" approvingAuthority="Organization Admin" />
      <LeaveHistoryTable requestScope="hrAdmin" />
      <DraftRequests requestScope="hrAdmin" />
    </div>
  );
};

export default LeaveRequest;
