import { useSyncExternalStore } from "react";

/** A value kept in localStorage that every component using it stays in sync with. */
function persisted<T>(key: string, fallback: T, parse: (saved: unknown) => T) {
  const listeners = new Set<() => void>();
  let value: T | undefined;

  const get = () => {
    if (value === undefined) {
      try {
        const saved = localStorage.getItem(key);
        value = saved === null ? fallback : parse(JSON.parse(saved));
      } catch {
        value = fallback;
      }
    }
    return value;
  };

  const set = (next: T) => {
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private browsing can refuse storage. The game still works until the tab closes.
    }
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const use = () => useSyncExternalStore(subscribe, get, () => fallback);

  return { get, set, use };
}

export type Team = "orange" | "purple";
export type Scores = Record<Team, number>;

export interface Settings {
  /** Seconds in a round. */
  roundTime: number;
  /** Score that wins the game. 0 means the game never ends. */
  goal: number;
  skipCost: number;
  sound: boolean;
  vibration: boolean;
  names: Record<Team, string>;
}

export const noScores: Scores = { orange: 0, purple: 0 };

const defaultSettings: Settings = {
  roundTime: Number(process.env.NEXT_PUBLIC_GAME_TIME) || 90,
  goal: 0,
  skipCost: 1,
  sound: true,
  vibration: true,
  names: { orange: "", purple: "" },
};

export const scores = persisted<Scores>("teamScores", noScores, (saved) => ({
  ...noScores,
  ...(saved as Partial<Scores>),
}));

export const settings = persisted<Settings>("settings", defaultSettings, (saved) => ({
  ...defaultSettings,
  ...(saved as Partial<Settings>),
}));

/** The team whose turn it is. */
export const turn = persisted<Team>("currentTeam", "orange", (saved) =>
  saved === "purple" ? "purple" : "orange",
);

export const seenWords = persisted<string[]>("seenWords", [], (saved) =>
  Array.isArray(saved) ? saved : [],
);

export function otherTeam(team: Team): Team {
  return team === "orange" ? "purple" : "orange";
}

export function teamName(team: Team, { names }: Settings) {
  return names[team].trim() || (team === "orange" ? "Orange" : "Purple");
}

export function newGame() {
  scores.set(noScores);
  turn.set("orange");
}

const never = () => () => {};

/** False on the server and during hydration, when localStorage can't be read yet. */
export function useHydrated() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
