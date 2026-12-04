
import React from "react";
import {
  Heart,
  Home,
  Car,
  Utensils,
  GraduationCap,
} from "lucide-react";

const benefits = [
  {
    name: "Health Insurance",
    description: "Medical coverage for employees",
    amount: "₹5,000",
    icon: Heart,
    color: "text-red-500",
    bg: "bg-red-50",
  },
  {
    name: "House Rent Allowance",
    description: "Monthly housing allowance",
    amount: "₹12,000",
    icon: Home,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    name: "Transport Allowance",
    description: "Monthly travel support",
    amount: "₹2,500",
    icon: Car,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    name: "Meal Allowance",
    description: "Food and meal benefits",
    amount: "₹2,000",
    icon: Utensils,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    name: "Learning & Development",
    description: "Professional development support",
    amount: "₹3,000",
    icon: GraduationCap,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const BenefitsAllowances: React.FC = () => {
  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Benefits &amp; Allowances</h2>
          <p className="mt-0.5 text-xs text-slate-500">Monthly employee benefits</p>
        </div>
      </div>

      <div className="space-y-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div
              key={benefit.name}
              className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-blue-100 hover:bg-blue-50/30"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className={`shrink-0 rounded-lg p-2 ${benefit.bg}`}>
                  <Icon className={`h-5 w-5 ${benefit.color}`} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {benefit.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {benefit.description}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-sm font-bold text-slate-900">
                {benefit.amount}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BenefitsAllowances;
