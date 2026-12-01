
import React, { useState } from "react";
import {
  Database,
  Download,
  Upload,
  Trash2,
  RefreshCw,
  FileSpreadsheet,
} from "lucide-react";

const DataManagement: React.FC = () => {
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupFrequency, setBackupFrequency] = useState("Weekly");
  const [lastBackup] = useState("23 Nov 2026, 10:30 AM");

  const handleExport = () => {
    const data = [
      ["Employee ID", "Employee Name", "Department"],
      ["EMP001", "Rahul Sharma", "Engineering"],
      ["EMP002", "Priya Verma", "Human Resources"],
      ["EMP003", "Amit Kumar", "Finance"],
    ];

    const csv = data.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "employee-data.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Database className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Data Management
          </h2>
          <p className="text-xs text-slate-500">
            Manage backups, exports, and organizational data.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <RefreshCw className="text-blue-600" size={21} />
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Automatic Backup
              </h3>
              <p className="text-xs text-slate-500">
                Configure your backup preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAutoBackup(!autoBackup)}
              className={`ml-auto h-6 w-11 rounded-full p-1 transition ${
                autoBackup ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white transition ${
                  autoBackup ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {autoBackup && (
            <div className="mt-4">
              <label className="mb-2 block text-xs font-medium text-slate-600">
                Backup Frequency
              </label>
              <select
                value={backupFrequency}
                onChange={(e) => setBackupFrequency(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:w-56"
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </select>
            </div>
          )}

          <p className="mt-3 text-xs text-slate-500">
            Last backup: {lastBackup}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 text-left transition hover:bg-slate-50"
          >
            <Download className="text-green-600" size={22} />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Export Data
              </p>
              <p className="text-xs text-slate-500">
                Download sample employee data as CSV.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => alert("Data import is not connected yet.")}
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 text-left transition hover:bg-slate-50"
          >
            <Upload className="text-blue-600" size={22} />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Import Data
              </p>
              <p className="text-xs text-slate-500">
                Import employee records.
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
          <FileSpreadsheet className="mt-0.5 text-blue-600" size={20} />
          <div>
            <p className="text-sm font-semibold text-blue-800">
              Data Export Information
            </p>
            <p className="mt-1 text-xs text-blue-700">
              The export currently downloads demonstration employee records.
              It is not connected to your database.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-100 p-4">
          <div className="flex items-center gap-2">
            <Trash2 className="text-red-500" size={20} />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Data Cleanup
              </p>
              <p className="text-xs text-slate-500">
                Remove outdated records.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              alert("Data cleanup is not connected to the database.")
            }
            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Manage
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataManagement;
