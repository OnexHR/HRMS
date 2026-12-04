
import React, { useState } from "react";
import { Palette, Sun, Moon, Check } from "lucide-react";

const AppearanceSettings: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const [theme, setTheme] = useState("light");
  const [savedTheme, setSavedTheme] = useState("light");
  const hasChanges = theme !== savedTheme;

  return (
    <div
      className={`flex w-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${
        compact ? "" : "h-full"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Palette className="h-7 w-7 shrink-0 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Appearance Settings
            </h2>
            <p className="text-xs text-slate-500">
              Preview the Light and Dark interface styles.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSavedTheme(theme)}
          disabled={!hasChanges}
          className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            hasChanges
              ? "employee-primary-action"
              : "cursor-not-allowed bg-slate-200 text-slate-400"
          }`}
        >
          Apply
        </button>
      </div>

      <div
        className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
          compact ? "" : "flex-1"
        }`}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          aria-pressed={theme === "light"}
          className={`flex ${
            compact ? "h-40" : "min-h-44"
          } flex-col items-stretch rounded-lg border p-3 text-left transition ${
            theme === "light"
              ? "border-blue-500 bg-blue-50"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <div
            className={`flex flex-col rounded-md border border-slate-200 bg-white ${
              compact ? "mb-3 h-20 shrink-0 p-2" : "mb-3 flex-1 p-3"
            }`}
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="h-1.5 w-16 rounded-full bg-slate-200" />
            </div>
            <div
              className={`flex flex-1 items-end gap-2 ${
                compact ? "pt-2" : "pt-3"
              }`}
            >
              <span
                className={`w-1/3 rounded bg-blue-100 ${
                  compact ? "h-4" : "h-6"
                }`}
              />
              <span
                className={`flex-1 rounded bg-slate-100 ${
                  compact ? "h-6" : "h-10"
                }`}
              />
              <span
                className={`flex-1 rounded bg-slate-50 ${
                  compact ? "h-5" : "h-8"
                }`}
              />
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-50">
              <Sun className="text-amber-500" size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold leading-5 text-slate-700">
                Light
              </span>
              <span className="block text-xs leading-4 text-slate-500">
                Bright, clean surfaces
              </span>
            </span>
            {theme === "light" && (
              <Check className="ml-auto shrink-0 text-blue-600" size={17} />
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTheme("dark")}
          aria-pressed={theme === "dark"}
          className={`flex ${
            compact ? "h-40" : "min-h-44"
          } flex-col items-stretch rounded-lg border p-3 text-left transition ${
            theme === "dark"
              ? "border-blue-500 bg-blue-50"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <div
            className={`flex flex-col rounded-md border border-slate-700 bg-slate-900 ${
              compact ? "mb-3 h-20 shrink-0 p-2" : "mb-3 flex-1 p-3"
            }`}
          >
            <div className="flex items-center gap-2 border-b border-slate-700 pb-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              <span className="h-1.5 w-16 rounded-full bg-slate-600" />
            </div>
            <div
              className={`flex flex-1 items-end gap-2 ${
                compact ? "pt-2" : "pt-3"
              }`}
            >
              <span
                className={`w-1/3 rounded bg-indigo-900 ${
                  compact ? "h-4" : "h-6"
                }`}
              />
              <span
                className={`flex-1 rounded bg-slate-700 ${
                  compact ? "h-6" : "h-10"
                }`}
              />
              <span
                className={`flex-1 rounded bg-slate-800 ${
                  compact ? "h-5" : "h-8"
                }`}
              />
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-50">
              <Moon className="text-indigo-500" size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold leading-5 text-slate-700">
                Dark
              </span>
              <span className="block text-xs leading-4 text-slate-500">
                Comfortable in low light
              </span>
            </span>
            {theme === "dark" && (
              <Check className="ml-auto shrink-0 text-blue-600" size={17} />
            )}
          </div>
        </button>
      </div>
    </div>
  );
};

export default AppearanceSettings;
