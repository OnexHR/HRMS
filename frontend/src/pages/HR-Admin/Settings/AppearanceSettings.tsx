
import React, { useState } from "react";
import { Palette, Monitor, Sun, Moon, Check } from "lucide-react";

const AppearanceSettings: React.FC = () => {
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  const [accentColor, setAccentColor] = useState("blue");

  const colors = [
    { name: "blue", className: "bg-blue-600" },
    { name: "purple", className: "bg-purple-600" },
    { name: "green", className: "bg-green-600" },
    { name: "orange", className: "bg-orange-500" },
    { name: "rose", className: "bg-rose-600" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Palette className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Appearance Settings
          </h2>
          <p className="text-xs text-slate-500">
            Customize how your HRMS interface looks.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Theme
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center gap-3 rounded-lg border p-4 ${
                theme === "light"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200"
              }`}
            >
              <Sun className="text-amber-500" size={22} />
              <span className="text-sm font-medium text-slate-700">
                Light Mode
              </span>
              {theme === "light" && (
                <Check className="ml-auto text-blue-600" size={17} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-3 rounded-lg border p-4 ${
                theme === "dark"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200"
              }`}
            >
              <Moon className="text-indigo-500" size={22} />
              <span className="text-sm font-medium text-slate-700">
                Dark Mode
              </span>
              {theme === "dark" && (
                <Check className="ml-auto text-blue-600" size={17} />
              )}
            </button>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Interface Density
          </h3>

          <div className="flex flex-wrap gap-3">
            {["comfortable", "compact"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDensity(option)}
                className={`rounded-lg border px-4 py-2 text-sm capitalize ${
                  density === option
                    ? "border-blue-500 bg-blue-50 font-semibold text-blue-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Accent Color
          </h3>

          <div className="flex flex-wrap items-center gap-4">
            {colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setAccentColor(color.name)}
                aria-label={`${color.name} accent color`}
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  color.className
                } ${
                  accentColor === color.name
                    ? "ring-2 ring-slate-400 ring-offset-2"
                    : ""
                }`}
              >
                {accentColor === color.name && (
                  <Check className="text-white" size={17} />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          <Monitor size={16} />
          <span>
            These preferences are currently stored only in this page's local
            state. They do not change the entire application theme.
          </span>
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;
