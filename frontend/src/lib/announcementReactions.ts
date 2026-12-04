import { useEffect, useState } from "react";

export const ANNOUNCEMENT_REACTIONS = [
  { type: "like", label: "Like", emoji: "👍" },
  { type: "love", label: "Love", emoji: "❤️" },
  { type: "haha", label: "Haha", emoji: "😂" },
  { type: "cry", label: "Cry", emoji: "😢" },
  { type: "wow", label: "Wow", emoji: "😮" },
] as const;

export type AnnouncementReactionType =
  (typeof ANNOUNCEMENT_REACTIONS)[number]["type"];

export type AnnouncementReaction = {
  announcementKey: string;
  announcementTitle: string;
  type: AnnouncementReactionType;
  employeeId: string;
  employeeName: string;
  department?: string;
  reactedAt: number;
};

export type AnnouncementReactionActivity = {
  id: string;
  announcementKey: string;
  announcementTitle: string;
  type: AnnouncementReactionType;
  employeeId: string;
  employeeName: string;
  createdAt: number;
};

type ReactionStore = {
  reactions: AnnouncementReaction[];
  activities: AnnouncementReactionActivity[];
};

type StoreSnapshot = {
  store: ReactionStore;
  error: string;
};

type ReactionActor = {
  id: string;
  name: string;
  department?: string;
};

const STORAGE_KEY = "hrms.announcement-reactions.v1";
const CHANGE_EVENT = "hrms:announcement-reactions-changed";
const EMPTY_STORE: ReactionStore = { reactions: [], activities: [] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isReactionType(value: unknown): value is AnnouncementReactionType {
  return ANNOUNCEMENT_REACTIONS.some((reaction) => reaction.type === value);
}

function isStoredReaction(value: unknown): value is AnnouncementReaction {
  if (!isRecord(value)) return false;
  return (
    typeof value.announcementKey === "string" &&
    typeof value.announcementTitle === "string" &&
    isReactionType(value.type) &&
    typeof value.employeeId === "string" &&
    typeof value.employeeName === "string" &&
    (value.department === undefined || typeof value.department === "string") &&
    typeof value.reactedAt === "number"
  );
}

function isStoredActivity(
  value: unknown,
): value is AnnouncementReactionActivity {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.announcementKey === "string" &&
    typeof value.announcementTitle === "string" &&
    isReactionType(value.type) &&
    typeof value.employeeId === "string" &&
    typeof value.employeeName === "string" &&
    typeof value.createdAt === "number"
  );
}

function readStore(): ReactionStore {
  const serialized = window.localStorage.getItem(STORAGE_KEY);
  if (!serialized) return EMPTY_STORE;

  const parsed: unknown = JSON.parse(serialized);
  if (
    !isRecord(parsed) ||
    !Array.isArray(parsed.reactions) ||
    !parsed.reactions.every(isStoredReaction) ||
    !Array.isArray(parsed.activities) ||
    !parsed.activities.every(isStoredActivity)
  ) {
    throw new Error("Saved announcement reactions have an invalid format.");
  }

  return {
    reactions: parsed.reactions,
    activities: parsed.activities,
  };
}

function readSnapshot(): StoreSnapshot {
  try {
    return { store: readStore(), error: "" };
  } catch (error) {
    console.error("Could not read announcement reactions.", error);
    return {
      store: EMPTY_STORE,
      error: "Could not load announcement reactions from this browser.",
    };
  }
}

export function getAnnouncementReactionKey(title: string): string {
  return title.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function useAnnouncementReactionStore() {
  const [snapshot, setSnapshot] = useState(readSnapshot);

  useEffect(() => {
    const refresh = () => setSnapshot(readSnapshot());
    const refreshForStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };

    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refreshForStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refreshForStorage);
    };
  }, []);

  const recordReaction = (
    announcementTitle: string,
    actor: ReactionActor,
    type: AnnouncementReactionType,
  ) => {
    const announcementKey = getAnnouncementReactionKey(announcementTitle);
    const now = Date.now();

    try {
      const current = readStore();
      const existing = current.reactions.find(
        (reaction) =>
          reaction.announcementKey === announcementKey &&
          reaction.employeeId === actor.id,
      );
      const isRemoving = existing?.type === type;
      const reactions = current.reactions.filter(
        (reaction) =>
          reaction.announcementKey !== announcementKey ||
          reaction.employeeId !== actor.id,
      );

      if (!isRemoving) {
        reactions.push({
          announcementKey,
          announcementTitle,
          type,
          employeeId: actor.id,
          employeeName: actor.name,
          department: actor.department,
          reactedAt: now,
        });
      }

      const activities = isRemoving
        ? current.activities
        : [
            ...current.activities,
            {
              id: `${now}-${actor.id}-${Math.random().toString(36).slice(2, 8)}`,
              announcementKey,
              announcementTitle,
              type,
              employeeId: actor.id,
              employeeName: actor.name,
              createdAt: now,
            },
          ].slice(-100);
      const next = { reactions, activities };

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSnapshot({ store: next, error: "" });
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch (error) {
      console.error("Could not save announcement reaction.", error);
      setSnapshot((current) => ({
        ...current,
        error: "Could not save your reaction. Check browser storage and try again.",
      }));
    }
  };

  return {
    reactions: snapshot.store.reactions,
    activities: snapshot.store.activities,
    error: snapshot.error,
    recordReaction,
  };
}

export function reactionEmoji(type: AnnouncementReactionType): string {
  return ANNOUNCEMENT_REACTIONS.find((reaction) => reaction.type === type)?.emoji ?? "";
}
