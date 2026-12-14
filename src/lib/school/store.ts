import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LevelId } from "./lessons";

const today = () => new Date().toISOString().slice(0, 10);

type SchoolState = {
  name: string;
  level: LevelId | null;
  /** Best stars per lesson key. */
  stars: Record<string, number>;
  streak: number;
  lastDay: string;
  /** Lessons finished per day, for the parent summary. */
  days: Record<string, number>;
  wordsSaid: number;
  setName: (name: string) => void;
  setLevel: (level: LevelId | null) => void;
  /** Saves a result; returns how many new stars were earned. */
  record: (key: string, stars: number) => number;
  saidWord: () => void;
};

export const useSchool = create<SchoolState>()(
  persist(
    (set, get) => ({
      name: "",
      level: null,
      stars: {},
      streak: 0,
      lastDay: "",
      days: {},
      wordsSaid: 0,
      setName: (name) => set({ name: name.trim().slice(0, 24) }),
      setLevel: (level) => set({ level }),
      record: (key, stars) => {
        const s = get();
        const prev = s.stars[key] ?? 0;
        const d = today();
        const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
        const streak = s.lastDay === d ? s.streak : s.lastDay === y ? s.streak + 1 : 1;
        set({
          stars: stars > prev ? { ...s.stars, [key]: stars } : s.stars,
          streak,
          lastDay: d,
          days: { ...s.days, [d]: (s.days[d] ?? 0) + 1 },
        });
        return Math.max(0, stars - prev);
      },
      saidWord: () => set((s) => ({ wordsSaid: s.wordsSaid + 1 })),
    }),
    { name: "school-at-home" },
  ),
);

export const totalStars = (stars: Record<string, number>, prefix = "") =>
  Object.entries(stars).reduce((a, [k, v]) => (k.startsWith(prefix) ? a + v : a), 0);

export function weekLessons(days: Record<string, number>) {
  let n = 0;
  for (let i = 0; i < 7; i++) n += days[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] ?? 0;
  return n;
}
