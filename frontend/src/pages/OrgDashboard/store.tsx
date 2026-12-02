/* eslint-disable react-refresh/only-export-components -- provider and its hook belong together */
/**
 * Organization dashboard state. Front-end only: starts from `seed()` and is
 * kept in this browser's localStorage so changes survive a refresh.
 * Settings → Help & Support → "Reset demo data" restores the seed.
 * Replace `set`/`log` with API calls when the backend is connected.
 */
import React from "react";
import { useSearchParams } from "react-router-dom";
import { newId, seed } from "./data";
import type { Activity, OrgData } from "./data";

const KEY = "onexhr.org.demo.v2"; // bump when the data shape changes

function load(): OrgData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OrgData>;
      // Merge with the seed so a stored copy from an older shape never leaves a key undefined.
      return { ...seed(), ...parsed };
    }
  } catch {
    /* storage blocked or corrupt — fall back to the seed */
  }
  return seed();
}

type Ctx = {
  data: OrgData;
  /** Update one slice of the data. */
  set: <K extends keyof OrgData>(key: K, update: (current: OrgData[K]) => OrgData[K]) => void;
  /** Add a line to Recent Activity and the audit log. */
  log: (text: string, tone?: Activity["tone"]) => void;
  /** Short confirmation shown bottom-right. */
  notify: (message: string) => void;
  toast: string | null;
  reset: () => void;
  nameOf: (employeeId: string) => string;
  /** Approve or reject a leave request or an attendance regularization. */
  decide: (kind: "leaves" | "regularizations", id: string, status: "Approved" | "Rejected") => void;
};

const OrgContext = React.createContext<Ctx | null>(null);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = React.useState<OrgData>(load);
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked — changes still apply for this visit */
    }
  }, [data]);

  React.useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const value = React.useMemo<Ctx>(() => {
    const set: Ctx["set"] = (key, update) => setData((current) => ({ ...current, [key]: update(current[key]) }));
    const now = () => new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    const nameOf = (employeeId: string) => data.employees.find((e) => e.id === employeeId)?.name ?? "Former employee";
    const log: Ctx["log"] = (text, tone = "blue") =>
      setData((current) => ({
        ...current,
        activity: [{ id: newId("AC"), text, time: now(), tone }, ...current.activity].slice(0, 30),
        audit: [
          { id: newId("AU"), who: current.admin.name, action: text.split(" ")[0], target: text, at: new Date().toISOString().slice(0, 16).replace("T", " ") },
          ...current.audit,
        ].slice(0, 100),
      }));
    return {
      data,
      set,
      decide: (kind, id, status) => {
        const item = data[kind].find((r) => r.id === id);
        if (!item || item.status !== "Pending") return;
        setData((current) => ({ ...current, [kind]: current[kind].map((r) => (r.id === id ? { ...r, status } : r)) }));
        const what = kind === "leaves" ? `${(item as { type: string }).type.toLowerCase()} request` : "attendance regularization";
        log(`${status} ${nameOf(item.employeeId)}'s ${what}`, status === "Approved" ? "green" : "red");
        setToast(`${status} ${nameOf(item.employeeId)}'s ${what}.`);
      },
      log,
      notify: setToast,
      toast,
      reset: () => {
        setData(seed());
        setToast("Demo data restored.");
      },
      nameOf,
    };
  }, [data, toast]);

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

/** Tab state kept in `?tab=` so links (search, notifications, Help) can open a specific tab. */
export function useTab<T extends string>(allowed: readonly T[], fallback: T): [T, (tab: T) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab");
  const tab = allowed.includes(raw as T) ? (raw as T) : fallback;
  const setTab = React.useCallback(
    (next: T) => setParams((current) => {
      const copy = new URLSearchParams(current);
      copy.set("tab", next);
      return copy;
    }, { replace: true }),
    [setParams],
  );
  return [tab, setTab];
}

export function useOrg(): Ctx {
  const ctx = React.useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside <OrgProvider> (mounted in pages/OrgDashboard/OrgDashboard.tsx).");
  return ctx;
}
