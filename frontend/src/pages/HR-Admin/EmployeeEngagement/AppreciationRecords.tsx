import React, { useCallback, useEffect, useState } from "react";
import { Eye, Heart, Users } from "lucide-react";
import AppreciationDetailsModal from "../../../components/engagement/AppreciationDetailsModal";
import {
  ENGAGEMENT_DATA_EVENT,
  ensureDemoAppreciations,
  type AppreciationRecord,
} from "../../../lib/engagementStore";

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const AppreciationRecords: React.FC = () => {
  const [records, setRecords] = useState<AppreciationRecord[]>([]);
  const [selectedRecord, setSelectedRecord] =
    useState<AppreciationRecord | null>(null);
  const [error, setError] = useState("");

  const refreshRecords = useCallback(() => {
    try {
      const nextRecords = ensureDemoAppreciations();
      setRecords(nextRecords);
      setSelectedRecord((current) =>
        current
          ? nextRecords.find((record) => record.id === current.id) ?? null
          : null,
      );
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load appreciation records.",
      );
    }
  }, []);

  useEffect(() => {
    refreshRecords();
    window.addEventListener("storage", refreshRecords);
    window.addEventListener(ENGAGEMENT_DATA_EVENT, refreshRecords);
    return () => {
      window.removeEventListener("storage", refreshRecords);
      window.removeEventListener(ENGAGEMENT_DATA_EVENT, refreshRecords);
    };
  }, [refreshRecords]);

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-rose-50 p-2 text-rose-600">
              <Heart className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Appreciation Records
              </h2>
              <p className="text-xs text-slate-500">
                Complete history of appreciations sent to employees and managers.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Users size={14} />
            {records.length} {records.length === 1 ? "record" : "records"}
          </span>
        </header>

        {error && (
          <p role="alert" className="mx-5 mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="overflow-x-auto">
          <div
            role="table"
            aria-label="Appreciation records"
            className="w-full min-w-[900px] text-sm"
          >
            <div role="rowgroup" className="bg-blue-100 text-slate-700">
              <div
                role="row"
                className="grid h-[52px] grid-cols-[22%_14%_16%_20%_20%_8%] pr-[10px]"
              >
                {["Recipient", "Department", "Given by", "Date and time", "Reason", "View"].map(
                  (heading) => (
                    <div
                      key={heading}
                      role="columnheader"
                      className="flex items-center justify-center px-2 text-center text-xs font-semibold"
                    >
                      {heading}
                    </div>
                  ),
                )}
              </div>
            </div>

            <div
              role="rowgroup"
              className="announcement-table-scroll bg-white"
              style={{ maxHeight: 312 }}
            >
              {records.length === 0 ? (
                <div role="row" className="flex h-20 items-center justify-center text-slate-500">
                  <div role="cell">No appreciations have been sent yet.</div>
                </div>
              ) : (
                records.map((record) => (
                  <div
                    key={record.id}
                    role="row"
                    className="grid h-[52px] grid-cols-[22%_14%_16%_20%_20%_8%] border-b border-slate-100 text-center transition-colors hover:bg-slate-50"
                  >
                    <div
                      role="cell"
                      className="flex min-w-0 flex-col items-center justify-center px-2"
                    >
                      <span className="block w-full truncate text-xs font-semibold text-slate-800">
                        {record.recipientName}
                      </span>
                      <span className="block w-full truncate text-[10px] text-slate-500">
                        {record.recipientEmployeeCode} · {record.recipientType}
                      </span>
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center px-2 text-xs text-slate-600"
                    >
                      <span className="block w-full truncate">
                        {record.recipientDepartment || "—"}
                      </span>
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center px-2 text-xs text-slate-600"
                    >
                      <span className="block w-full truncate">{record.senderName}</span>
                    </div>
                    <div
                      role="cell"
                      className="flex items-center justify-center px-2 text-[11px] text-slate-600"
                    >
                      {formatDateTime(record.createdAt)}
                    </div>
                    <div
                      role="cell"
                      className="flex min-w-0 items-center justify-center px-2 text-xs text-slate-700"
                    >
                      <span className="block w-full truncate" title={record.reason}>
                        {record.reason}
                      </span>
                    </div>
                    <div role="cell" className="flex items-center justify-center px-1">
                      <button
                        type="button"
                        aria-label={`View appreciation details for ${record.recipientName}`}
                        onClick={() => setSelectedRecord(record)}
                        title="View appreciation details"
                        className="rounded-lg border border-blue-300 p-1.5 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {selectedRecord && (
        <AppreciationDetailsModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
};

export default AppreciationRecords;
