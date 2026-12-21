/**
 * Learning time for School at Home, like a daily and weekly allowance.
 *
 * Free: a short time each day and week, counted per device.
 * Learning pass (paid, per child, per class, per month): much more time, counted per pass on every device it is used on.
 *
 * Only active time counts: the app is on screen and the child touched it in the last minute.
 * Time is counted here every few seconds and sent to the server about once a minute; the server's
 * total is the one that counts, so clearing the screen or switching phones doesn't reset a pass.
 * Days and weeks follow Nigerian time (Africa/Lagos); a week starts on Monday.
 */
import { create } from "zustand";
import { supabase } from "@/lib/quiz/cloud";

export type PlanProblem = "not_found" | "expired" | "too_many_devices" | "other_class" | null;
export type PlanSnapshot = {
  paid: boolean;
  problem: PlanProblem;
  pass: { child: string; levels: string[]; ends_on: string } | null;
  day_limit: number;
  week_limit: number;
  used_day: number;
  used_week: number;
  today: string;
  week_start: string;
  whatsapp: string;
  price: number;
  free_day: number;
  free_week: number;
  paid_day: number;
  paid_week: number;
};

const VISITOR_KEY = "quizy-visitor";
const LOCAL_KEY = "sh-learning-time";
const TICK = 5;

export const FALLBACK: PlanSnapshot = {
  paid: false,
  problem: null,
  pass: null,
  day_limit: 30 * 60,
  week_limit: 120 * 60,
  used_day: 0,
  used_week: 0,
  today: "",
  week_start: "",
  whatsapp: "2347064242015",
  price: 1000,
  free_day: 30,
  free_week: 120,
  paid_day: 120,
  paid_week: 600,
};

/** Today's date and the Monday of this week, in Nigerian time. */
export function lagosDates(now = Date.now()) {
  const d = new Date(now + 3600_000);
  const today = d.toISOString().slice(0, 10);
  const dow = (d.getUTCDay() + 6) % 7;
  const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow));
  return { today, week: mon.toISOString().slice(0, 10) };
}
/** When the day (midnight) and the week (Monday midnight) come back, as times on this device. */
export function resetTimes(now = Date.now()) {
  const d = new Date(now + 3600_000);
  const dayEnd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - 3600_000;
  const dow = (d.getUTCDay() + 6) % 7;
  const weekEnd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 7 - dow) - 3600_000;
  return { dayEnd, weekEnd };
}

export function visitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9]/g, "").slice(0, 32);
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "nostorage00";
  }
}

type Local = Record<string, { today: string; week: string; day: number; wk: number }>;
function readLocal(): Local {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}") as Local;
  } catch {
    return {};
  }
}
function bumpLocal(key: string, s: number) {
  const all = readLocal();
  const { today, week } = lagosDates();
  const cur = all[key];
  const day = cur && cur.today === today ? cur.day : 0;
  const wk = cur && cur.week === week ? cur.wk : 0;
  all[key] = { today, week, day: day + s, wk: wk + s };
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked */
  }
  return all[key]!;
}
function localUsed(key: string) {
  const cur = readLocal()[key];
  const { today, week } = lagosDates();
  return { day: cur && cur.today === today ? cur.day : 0, wk: cur && cur.week === week ? cur.wk : 0 };
}

type PlanStore = {
  snap: PlanSnapshot;
  /** Whose time this is: the pass code (if any) and the class. */
  code: string;
  level: string;
  pending: number;
  local: { day: number; wk: number };
  loaded: boolean;
  syncing: boolean;
  setContext: (code: string, level: string) => void;
  tick: () => void;
  sync: () => Promise<void>;
};

const localKey = (s: { snap: PlanSnapshot; code: string }) => (s.snap.paid && s.code ? `pass:${s.code}` : "free");

export const usePlan = create<PlanStore>()((set, get) => ({
  snap: FALLBACK,
  code: "",
  level: "",
  pending: 0,
  local: { day: 0, wk: 0 },
  loaded: false,
  syncing: false,
  setContext: (code, level) => {
    const s = get();
    if (s.code === code && s.level === level && s.loaded) return;
    set({ code, level, local: localUsed(code ? `pass:${code}` : "free") });
    void get().sync();
  },
  tick: () => {
    const s = get();
    const l = bumpLocal(localKey(s), TICK);
    set({ pending: Math.min(s.pending + TICK, 900), local: { day: l.day, wk: l.wk } });
    if (get().pending >= 60) void get().sync();
  },
  sync: async () => {
    const s = get();
    if (s.syncing || !s.level) return;
    const add = Math.min(s.pending, 120);
    set({ syncing: true });
    try {
      const { data, error } = await supabase.rpc("school_plan_state", { p_visitor: visitorId(), p_code: s.code || null, p_level: s.level, p_add: add });
      if (error || !data) throw error ?? new Error("no data");
      const snap = data as PlanSnapshot;
      const now = get();
      set({ snap, loaded: true, pending: Math.max(0, now.pending - add), local: localUsed(snap.paid && now.code ? `pass:${now.code}` : "free") });
    } catch {
      /* offline: keep counting here and send it later */
    } finally {
      set({ syncing: false });
    }
  },
}));

/** Seconds used and allowed, combining the server's total with what hasn't been sent yet. */
export function usage(s: Pick<PlanStore, "snap" | "pending" | "local">) {
  const day = Math.max(s.snap.used_day + s.pending, s.local.day);
  const week = Math.max(s.snap.used_week + s.pending, s.local.wk);
  const dayLeft = Math.max(0, s.snap.day_limit - day);
  const weekLeft = Math.max(0, s.snap.week_limit - week);
  const left = Math.min(dayLeft, weekLeft);
  const out = left <= 0;
  const { dayEnd, weekEnd } = resetTimes();
  const backAt = weekLeft <= 0 ? weekEnd : dayEnd;
  return { day, week, dayLeft, weekLeft, left, out, backAt, weekOut: weekLeft <= 0 };
}

export function minutes(sec: number) {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** "at midnight tonight", "on Monday at midnight" … */
export function backText(at: number, now = Date.now()) {
  const hours = (at - now) / 3600_000;
  if (hours <= 24.1) return `at midnight tonight (in ${minutes(Math.max(60, (at - now) / 1000))})`;
  const day = new Date(at + 60_000).toLocaleDateString("en-GB", { weekday: "long" });
  return `on ${day} (in ${Math.ceil(hours / 24)} days)`;
}

export function whatsappLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "234");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
