import React from "react";
import { RotateCcw } from "lucide-react";

type FilterResetButtonProps = {
  onClick: () => void;
  disabled: boolean;
  label?: string;
};

const FilterResetButton: React.FC<FilterResetButtonProps> = ({
  onClick,
  disabled,
  label = "Reset",
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`group flex h-[46px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border pl-2 pr-4 text-sm font-bold transition-all duration-200 ${
      disabled
        ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"
        : "border-blue-200/80 bg-white text-[#1D4ED8] shadow-[0_6px_18px_rgba(37,70,170,0.10)] hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-[0_10px_22px_rgba(37,70,170,0.16)]"
    }`}
  >
    <span
      className={`grid h-9 w-9 place-items-center rounded-full transition-all duration-300 ${
        disabled
          ? "bg-slate-100"
          : "bg-gradient-to-br from-[#DDE8FF] to-[#BFD2FF] text-[#2459A6] group-hover:rotate-[-180deg]"
      }`}
    >
      <RotateCcw size={17} strokeWidth={2.2} />
    </span>
    {label}
  </button>
);

export default FilterResetButton;
