
import React from "react";
import {
  Mail,
  Phone,
  Users,
  CalendarDays,
  Star,
  ArrowRight,
} from "lucide-react";

const ManagerProfile: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-blue-950">
          Manager Profile
        </h2>

        <button className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          View Full Profile
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row">
        <img
          src="https://i.pravatar.cc/200?img=12"
          alt="Rohan Mehta"
          className="h-36 w-36 rounded-full border-4 border-blue-50 object-cover"
        />

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-bold text-blue-950">
              Rohan Mehta
            </h3>

            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Active
            </span>
          </div>

          <p className="mt-2 text-sm text-slate-600">
            Senior Manager · EMP003
          </p>

          <p className="mt-1 text-sm text-slate-600">
            Engineering Department
          </p>

          <div className="mt-5 space-y-3">
            <p className="flex items-center gap-3 text-sm text-slate-600">
              <Mail size={17} className="text-blue-600" />
              rohan.mehta@company.com
            </p>

            <p className="flex items-center gap-3 text-sm text-slate-600">
              <Phone size={17} className="text-blue-600" />
              +91 98765 43210
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 border-t border-slate-100 pt-5">
        <div className="text-center">
          <Users className="mx-auto text-blue-600" size={23} />
          <p className="mt-2 text-2xl font-bold text-blue-950">24</p>
          <p className="text-xs text-slate-500">Team Members</p>
        </div>

        <div className="border-x border-slate-200 text-center">
          <CalendarDays className="mx-auto text-blue-600" size={23} />
          <p className="mt-2 text-2xl font-bold text-blue-950">5+</p>
          <p className="text-xs text-slate-500">Years Experience</p>
        </div>

        <div className="text-center">
          <Star className="mx-auto fill-blue-600 text-blue-600" size={23} />
          <p className="mt-2 text-2xl font-bold text-blue-950">4.8</p>
          <p className="text-xs text-slate-500">Performance Rating</p>
        </div>
      </div>
    </div>
  );
};

export default ManagerProfile;
