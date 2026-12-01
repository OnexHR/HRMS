
import React from "react";
import {
  Wallet,
  Users,
  Star,
  Gift,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Total Payroll Expense",
    value: "₹12,85,000",
    change: "+5.2%",
    icon: Wallet,
    bg: "bg-blue-50",
    border: "border-blue-200",
    color: "text-blue-600",
  },
  {
    title: "Average Salary",
    value: "₹58,200",
    change: "+3.1%",
    icon: Users,
    bg: "bg-green-50",
    border: "border-green-200",
    color: "text-green-600",
  },
  {
    title: "Total Employees",
    value: "48",
    change: "0%",
    icon: Star,
    bg: "bg-purple-50",
    border: "border-purple-200",
    color: "text-purple-600",
  },
  {
    title: "Bonus Distributed",
    value: "₹2,40,000",
    change: "+8.3%",
    icon: Gift,
    bg: "bg-orange-50",
    border: "border-orange-200",
    color: "text-orange-500",
  },
];

const PayrollStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border ${stat.border} ${stat.bg} p-5 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <Icon className={`h-8 w-8 ${stat.color}`} />
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <h3 className="mt-1 text-2xl font-bold text-slate-900">
              {stat.value}
            </h3>

            <p className="mt-2 text-sm font-semibold text-green-600">
              {stat.change === "0%" ? "→" : "↑"} {stat.change}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default PayrollStats;
