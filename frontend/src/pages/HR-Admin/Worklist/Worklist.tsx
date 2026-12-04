import React, { useCallback, useState } from "react";
import { ClipboardList } from "lucide-react";
import { employeeAdminApi } from "../../../lib/employeeApi";
import { DEMO_HR_ADMIN_TASKS } from "../../../lib/hrAdminTaskDemo";
import { getDemoTaskSummary, type DemoEmployeeTask } from "../../../lib/employeeTaskDemo";
import AllQueries from "../../EmployeeDashboard/components/AllQueries";
import EmployeeQuery from "../../EmployeeDashboard/components/EmployeeQuery";
import TaskDetails from "../../EmployeeDashboard/components/TasksDetails";
import TodaysWorkSummary, {
  type TodayWorkSummaryData,
} from "../../EmployeeDashboard/components/TodaysWorkSummary";

const HR_ADMIN_QUERY_OWNER_ID = "hr-admin-worklist";

const Worklist: React.FC = () => {
  const [summary, setSummary] = useState<TodayWorkSummaryData>(() =>
    getDemoTaskSummary(DEMO_HR_ADMIN_TASKS),
  );

  const updateSummary = useCallback(
    (
      tasks?: ReadonlyArray<Pick<DemoEmployeeTask, "status">>,
    ) => {
      setSummary(getDemoTaskSummary(tasks ?? DEMO_HR_ADMIN_TASKS));
    },
    [],
  );

  return (
    <div className="space-y-6">
      <div className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />

        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <ClipboardList size={25} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
              Worklist
            </h2>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Work assigned to you by your Organization Admin.
            </p>
          </div>
        </div>
      </div>

      <TaskDetails
        api={employeeAdminApi}
        audience="hr-admin"
        demoTasks={DEMO_HR_ADMIN_TASKS}
        onStatusChanged={updateSummary}
        onTasksLoaded={updateSummary}
      />
      <TodaysWorkSummary summary={summary} />
      <EmployeeQuery
        api={employeeAdminApi}
        audience="hr-admin"
        sampleTasks={DEMO_HR_ADMIN_TASKS}
        ownerId={HR_ADMIN_QUERY_OWNER_ID}
      />
      <AllQueries
        api={employeeAdminApi}
        audience="hr-admin"
        ownerId={HR_ADMIN_QUERY_OWNER_ID}
      />
    </div>
  );
};

export default Worklist;
