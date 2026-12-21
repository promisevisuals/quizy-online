import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LevelId } from "./lessons";

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);

/** One child's progress. The active child's copy lives at the top level of the store; the others wait in `profiles`. */
export type Child = {
  name: string;
  level: LevelId | null;
  /** Best stars per lesson key. */
  stars: Record<string, number>;
  streak: number;
  lastDay: string;
  /** Lessons finished per day. */
  days: Record<string, number>;
  wordsSaid: number;
  /** Words practised in "Say it right". */
  said: Record<string, 1>;
  /** Perfect (3-star) lessons. */
  perfect: number;
  /** Game tickets belong to each child. */
  tickets: number;
  /** Last day a word was practised in "Say it right". */
  saidDay?: string;
  /** Times-table trainer: best score per table ("2".."12", "mix"). */
  ttBest?: Record<string, number>;
  /** Days the times-table trainer was used. */
  ttDays?: Record<string, number>;
  /** Bedtime stories read to the end. */
  storiesRead?: Record<string, string>;
  /** Handwriting: best tracing stars per character. */
  traced?: Record<string, number>;
  /** Learning pass code for this child (paid plan), if any. */
  pass?: string;
};

const blank = (name = "", level: LevelId | null = null): Child => ({
  name,
  level,
  stars: {},
  streak: 0,
  lastDay: "",
  days: {},
  wordsSaid: 0,
  said: {},
  perfect: 0,
  tickets: 0,
  ttBest: {},
  ttDays: {},
  storiesRead: {},
  traced: {},
  pass: "",
});

type SchoolState = Child & {
  id: string;
  profiles: Record<string, Child>;
  sound: boolean;
  slowVoice: boolean;
  setName: (name: string) => void;
  setLevel: (level: LevelId | null) => void;
  /** Saves a result; returns how many new stars were earned. */
  record: (key: string, stars: number) => number;
  saidWord: (word: string) => void;
  /** Saves the active child (with the current ticket count) and switches to another. Returns that child's tickets. */
  switchTo: (id: string, ticketsNow: number) => number;
  addChild: (ticketsNow: number) => void;
  removeChild: (id: string) => void;
  setSound: (on: boolean) => void;
  setSlowVoice: (on: boolean) => void;
  /** Saves a times-table round; returns true when it beats the child's best. */
  ttRecord: (table: string, score: number) => boolean;
  storyRead: (id: string) => void;
  traceRecord: (ch: string, stars: number) => void;
  setPass: (code: string) => void;
};

const pickChild = (s: Child): Child => ({
  name: s.name,
  level: s.level,
  stars: s.stars,
  streak: s.streak,
  lastDay: s.lastDay,
  days: s.days,
  wordsSaid: s.wordsSaid,
  said: s.said ?? {},
  perfect: s.perfect ?? 0,
  tickets: s.tickets ?? 0,
  saidDay: s.saidDay ?? "",
  ttBest: s.ttBest ?? {},
  ttDays: s.ttDays ?? {},
  storiesRead: s.storiesRead ?? {},
  traced: s.traced ?? {},
  pass: s.pass ?? "",
});

export const useSchool = create<SchoolState>()(
  persist(
    (set, get) => ({
      ...blank(),
      id: "c1",
      profiles: {},
      sound: true,
      slowVoice: false,
      setName: (name) => set({ name: name.trim().slice(0, 24) }),
      setLevel: (level) => set({ level }),
      record: (key, stars) => {
        const s = get();
        const prev = s.stars[key] ?? 0;
        const d = today();
        const streak = s.lastDay === d ? s.streak : s.lastDay === yesterday() ? s.streak + 1 : 1;
        set({
          stars: stars > prev ? { ...s.stars, [key]: stars } : s.stars,
          streak,
          lastDay: d,
          days: { ...s.days, [d]: (s.days[d] ?? 0) + 1 },
          perfect: (s.perfect ?? 0) + (stars === 3 ? 1 : 0),
        });
        return Math.max(0, stars - prev);
      },
      saidWord: (word) => set((s) => ({ wordsSaid: s.wordsSaid + 1, saidDay: today(), said: { ...(s.said ?? {}), [word]: 1 } })),
      switchTo: (id, ticketsNow) => {
        const s = get();
        if (id === s.id || !s.profiles[id]) return ticketsNow;
        const next = s.profiles[id]!;
        const profiles = { ...s.profiles, [s.id]: { ...pickChild(s), tickets: ticketsNow } };
        delete profiles[id];
        set({ ...blank(), ...next, id, profiles });
        return next.tickets ?? 0;
      },
      addChild: (ticketsNow) => {
        const s = get();
        const id = "c" + Date.now().toString(36);
        set({ ...blank(), id, profiles: { ...s.profiles, [s.id]: { ...pickChild(s), tickets: ticketsNow } } });
      },
      removeChild: (id) =>
        set((s) => {
          const profiles = { ...s.profiles };
          delete profiles[id];
          return { profiles };
        }),
      setSound: (sound) => set({ sound }),
      setSlowVoice: (slowVoice) => set({ slowVoice }),
      ttRecord: (table, score) => {
        const s = get();
        const best = s.ttBest?.[table] ?? 0;
        const d = today();
        set({ ttBest: score > best ? { ...(s.ttBest ?? {}), [table]: score } : (s.ttBest ?? {}), ttDays: { ...(s.ttDays ?? {}), [d]: (s.ttDays?.[d] ?? 0) + 1 } });
        return score > best && score > 0;
      },
      storyRead: (id) => set((s) => ({ storiesRead: { ...(s.storiesRead ?? {}), [id]: today() } })),
      setPass: (code) => set({ pass: code.trim().toUpperCase() }),
      traceRecord: (ch, stars) => set((s) => ({ traced: stars > (s.traced?.[ch] ?? 0) ? { ...(s.traced ?? {}), [ch]: stars } : (s.traced ?? {}) })),
    }),
    {
      name: "school-at-home",
      version: 2,
      // Version 1 kept one child; it becomes the first child of the family.
      migrate: (old: unknown) => {
        const o = (old ?? {}) as Partial<SchoolState>;
        return { ...blank(), ...o, id: o.id ?? "c1", profiles: o.profiles ?? {}, said: o.said ?? {}, perfect: o.perfect ?? 0, tickets: o.tickets ?? 0, sound: o.sound ?? true, slowVoice: o.slowVoice ?? false } as SchoolState;
      },
    },
  ),
);

/** All children on this phone, the active one first. */
export function family(s: SchoolState) {
  return [{ id: s.id, ...pickChild(s), active: true }, ...Object.entries(s.profiles).map(([id, c]) => ({ id, ...c, active: false }))];
}

export const totalStars = (stars: Record<string, number>, prefix = "") =>
  Object.entries(stars).reduce((a, [k, v]) => (k.startsWith(prefix) ? a + v : a), 0);

export function weekLessons(days: Record<string, number>) {
  let n = 0;
  for (let i = 0; i < 7; i++) n += days[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] ?? 0;
  return n;
}

export const DAILY_GOAL = 3;
export const isToday = (d?: string) => !!d && d === today();
export const lessonsDone = (stars: Record<string, number>) => Object.keys(stars).length;
/** Learning levels, from lessons finished. */
export const JOURNEY = [
  { name: "Explorer", at: 0 },
  { name: "Learner", at: 5 },
  { name: "Builder", at: 20 },
  { name: "Achiever", at: 50 },
  { name: "Master", at: 100 },
] as const;
export const journeyLevel = (n: number) => JOURNEY.reduce((k, j, i) => (n >= j.at ? i : k), 0);
export const todayCount = (days: Record<string, number>) => days[today()] ?? 0;
export const streakAlive = (lastDay: string) => lastDay === today() || lastDay === yesterday();

/** Stickers are earned from progress; nothing extra is stored. */
export type Sticker = { id: string; icon: string; name: string; how: string; got: boolean };
export function stickers(c: Pick<Child, "stars" | "streak" | "wordsSaid" | "perfect" | "days">, termsDone: number, subjectsTried: number): Sticker[] {
  const lessons = Object.keys(c.stars).length;
  const bestDay = Math.max(0, ...Object.values(c.days));
  const s = (id: string, icon: string, name: string, how: string, got: boolean): Sticker => ({ id, icon, name, how, got });
  return [
    s("first", "🌱", "First step", "Finish your first lesson", lessons >= 1),
    s("five", "📗", "Busy bee", "Finish 5 lessons", lessons >= 5),
    s("twenty", "📚", "Bookworm", "Finish 20 lessons", lessons >= 20),
    s("fifty", "🎓", "Scholar", "Finish 50 lessons", lessons >= 50),
    s("perfect", "⭐", "Perfect!", "Get 3 stars in a lesson", c.perfect >= 1),
    s("perfect10", "🌟", "Star pupil", "Get 3 stars 10 times", c.perfect >= 10),
    s("streak3", "🔥", "On fire", "Learn 3 days in a row", c.streak >= 3),
    s("streak7", "🏅", "Super week", "Learn 7 days in a row", c.streak >= 7),
    s("goal", "🎯", "Goal getter", `Finish ${DAILY_GOAL} lessons in one day`, bestDay >= DAILY_GOAL),
    s("words", "🗣️", "Clear speaker", "Say 20 words in Say it right", c.wordsSaid >= 20),
    s("all4", "🏠", "Every room", "Try all four subjects", subjectsTried >= 4),
    s("term", "🏆", "Term champion", "Finish every week of a term in one subject", termsDone >= 1),
  ];
}
