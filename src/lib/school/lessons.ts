/** Classes, subjects and lessons for School at Home, plus the question builder. */
import raw from "@/data/school.json";
import type { SQ } from "./core";
import { englishQuestions } from "./english";
import { factQuestions } from "./facts";
import { mathsQuestions } from "./maths";

export type LevelId = "pn" | "n1" | "n2" | "y1" | "y2" | "y3" | "y4" | "y5";
export type SubjectId = "english" | "maths" | "science" | "social";
export type Term = "1" | "2" | "3";
export type Week = { t: string; c: string[]; b?: 1 };

export const LEVELS: { id: LevelId; name: string; g: number; note: string }[] = [
  { id: "pn", name: "Pre-nursery", g: -1, note: "Letters, counting and good habits" },
  { id: "n1", name: "Nursery 1", g: 0, note: "Sounds, numbers to 100 and my world" },
  { id: "n2", name: "Nursery 2", g: 1, note: "Reading, sums and science" },
  { id: "y1", name: "Year 1", g: 2, note: "Tenses, tables and more" },
  { id: "y2", name: "Year 2", g: 3, note: "Place value, fractions, plurals" },
  { id: "y3", name: "Year 3", g: 4, note: "Decimals, homophones, energy" },
  { id: "y4", name: "Year 4", g: 5, note: "Percentages, letters, the body" },
  { id: "y5", name: "Year 5", g: 6, note: "Ratio, statistics, the solar system" },
];
export const levelOf = (id: LevelId | null | undefined) => LEVELS.find((l) => l.id === id) ?? null;
export const isNursery = (id: LevelId | null | undefined) => id === "pn" || id === "n1";

export type Subject = { id: SubjectId; name: string; room: string; icon: string; tone: string };
const PRIMARY: Subject[] = [
  { id: "english", name: "English", room: "Reading room", icon: "📖", tone: "berry" },
  { id: "maths", name: "Maths", room: "Number kitchen", icon: "🔢", tone: "sky" },
  { id: "science", name: "Basic Science", room: "Garden lab", icon: "🔬", tone: "leaf" },
  { id: "social", name: "Social Studies", room: "Sitting room", icon: "🌍", tone: "mango" },
];
const NURSERY: Subject[] = [
  { id: "english", name: "Letters & Sounds", room: "Reading room", icon: "🔤", tone: "berry" },
  { id: "maths", name: "Numbers", room: "Number kitchen", icon: "🔢", tone: "sky" },
  { id: "science", name: "My World", room: "Garden lab", icon: "🌱", tone: "leaf" },
  { id: "social", name: "Good Habits", room: "Sitting room", icon: "🧼", tone: "mango" },
];
export const subjectsFor = (lv: LevelId) => (isNursery(lv) ? NURSERY : PRIMARY);
export const subjectOf = (lv: LevelId, id: SubjectId) => subjectsFor(lv).find((s) => s.id === id)!;

export const TERM_NAMES: Record<Term, string> = { "1": "First term", "2": "Second term", "3": "Third term" };

type Data = Record<LevelId, Record<SubjectId, Record<Term, Week[]>>>;
const DATA = raw as unknown as Data;

export const weeksOf = (lv: LevelId, s: SubjectId, t: Term): Week[] => DATA[lv]?.[s]?.[t] ?? [];
export const lessonKey = (lv: LevelId, s: SubjectId, t: Term, i: number) => `${lv}.${s}.${t}.${i}`;

/** Every lesson in order: term 1 week 1 … term 3 last week. */
export function allLessons(lv: LevelId, s: SubjectId) {
  const out: { t: Term; i: number; w: Week; key: string }[] = [];
  for (const t of ["1", "2", "3"] as Term[]) weeksOf(lv, s, t).forEach((w, i) => out.push({ t, i, w, key: lessonKey(lv, s, t, i) }));
  return out;
}

export const QUIZ_LEN = 8;
export const BOSS_LEN = 12;

/** Questions for a lesson. A revision week becomes a term challenge that mixes the whole term. */
export function buildQuiz(lv: LevelId, s: SubjectId, t: Term, i: number): SQ[] {
  const g = levelOf(lv)!.g;
  const w = weeksOf(lv, s, t)[i];
  if (!w) return [];
  const boss = !!w.b;
  const topics = boss ? weeksOf(lv, s, t).filter((x) => !x.b).map((x) => x.t) : [w.t];
  const n = boss ? BOSS_LEN : QUIZ_LEN;
  const pool = topics.length ? topics : [w.t];
  if (s === "maths") return mathsQuestions(g, pool, n);
  if (s === "english") return englishQuestions(g, pool, n);
  return factQuestions(s, g, pool, n);
}

export function starsFor(correct: number, total: number, livesLeft: number) {
  if (livesLeft <= 0) return 0;
  const r = correct / Math.max(1, total);
  return r >= 0.95 ? 3 : r >= 0.75 ? 2 : 1;
}
