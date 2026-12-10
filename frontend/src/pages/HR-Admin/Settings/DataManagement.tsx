
import React, { useState } from "react";
import {
  Database,
  Download,
  Upload,
  Trash2,
  RefreshCw,
} from "lucide-react";
import ConfirmationModal from "../../../components/ConfirmationModal";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

const DataManagement: React.FC = () => {
  const [notice, setNotice] = useState<string | null>(null);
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
    <>
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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

      <div className="flex flex-1 flex-col justify-between gap-5">
        <div className="rounded-lg border border-slate-300 p-5">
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
              <StyledSelect
                value={backupFrequency}
                onChange={setBackupFrequency}
                options={[
                  { value: "Daily", label: "Daily" },
                  { value: "Weekly", label: "Weekly" },
                  { value: "Monthly", label: "Monthly" },
                ]}
                ariaLabel="Backup frequency"
                triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
              />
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
            className="flex items-center gap-3 rounded-lg border border-slate-300 p-5 text-left transition hover:bg-slate-50"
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
            onClick={() => setNotice("Data import is not connected yet.")}
            className="flex items-center gap-3 rounded-lg border border-slate-300 p-5 text-left transition hover:bg-slate-50"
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

        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 p-5">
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
            onClick={() => setNotice("Data cleanup is not connected to the database.")}
            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Manage
          </button>
        </div>
      </div>
    </div>
    {notice && (
      <ConfirmationModal
        eyebrow="Data management"
        title="Information"
        message={notice}
        confirmLabel="OK"
        icon={Database}
        danger={false}
        showCancel={false}
        onCancel={() => setNotice(null)}
        onConfirm={() => setNotice(null)}
      />
    )}
    </>
  );
};

export default DataManagement;
