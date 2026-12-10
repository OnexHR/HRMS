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
    className={`group flex h-[42px] items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-all duration-200 ${
      disabled
        ? "cursor-not-allowed border-gray-100 text-gray-300"
        : "border-blue-200 text-[#0B1F4D] hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
    }`}
  >
    <RotateCcw
      size={15}
      className={`transition-transform duration-300 ${disabled ? "" : "group-hover:-rotate-180"}`}
    />
    {label}
  </button>
);

export default FilterResetButton;
