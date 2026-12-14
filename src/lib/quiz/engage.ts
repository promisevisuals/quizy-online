/**
 * Counts real use for the Command Center, so the owner can tell a quick click from a child who
 * actually played. Time only counts while the page is on screen and someone touched it in the last
 * minute. "Plays" are finished rounds and games (Quizy, King's) or finished lessons (School at Home).
 * Uses the same random device id as visit counting; nothing personal is sent.
 */
import { APP_ID } from "@/lib/app";
import { supabase } from "@/lib/quiz/cloud";
import { useQuiz } from "@/lib/quiz/store";

const VISITOR_KEY = "quizy-visitor";
const GAMES = new Set(["bricks", "whot", "match", "bounce", "snake", "memory", "label", "battle"]);

let started = false;
let seconds = 0;
let plays = 0;
let lastTouch = 0;

function visitor() {
  try {
    const id = localStorage.getItem(VISITOR_KEY);
    return id && /^[A-Za-z0-9_-]{8,64}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function flush() {
  const id = visitor();
  if (!id || (seconds < 5 && plays === 0)) return;
  const s = Math.min(300, Math.round(seconds));
  const p = Math.min(20, plays);
  seconds = 0;
  plays = 0;
  void supabase.rpc("quizy_track_engagement", { p_visitor: id, p_app: APP_ID, p_seconds: s, p_plays: p }).then(
    () => undefined,
    () => undefined,
  );
}

/** A finished round, lesson or game. */
export function notePlay() {
  plays += 1;
  lastTouch = Date.now();
  if (plays >= 3) flush();
}

export function startEngagement() {
  if (started || typeof window === "undefined" || navigator.webdriver) return;
  started = true;
  lastTouch = Date.now();
  const touch = () => {
    lastTouch = Date.now();
  };
  for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"]) window.addEventListener(ev, touch, { passive: true });
  window.setInterval(() => {
    if (document.visibilityState === "visible" && Date.now() - lastTouch < 60_000) seconds += 5;
  }, 5000);
  window.setInterval(flush, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", flush);

  // Quizy and King's: a new result card means a finished round; entering a game counts as a play.
  useQuiz.subscribe((state, prev) => {
    if (state.lastResult && state.lastResult !== prev.lastResult) notePlay();
    if (state.screen !== prev.screen && GAMES.has(state.screen)) notePlay();
  });
}
