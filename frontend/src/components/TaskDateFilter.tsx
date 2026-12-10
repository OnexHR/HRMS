import LeaveDatePicker from "../pages/EmployeeDashboard/components/LeaveDatePicker";

export default function TaskDateFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="w-[210px]">
      <LeaveDatePicker
        label="Filter by due date"
        placeholder="Select date"
        value={value}
        onChange={onChange}
        calendarAlign="center"
        triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !px-3 !py-2.5 !text-sm !font-medium !shadow-none"
      />
    </div>
  );
}
