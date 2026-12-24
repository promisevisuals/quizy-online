/**
 * Curiosity Corner: a place to check anything, any time (except while answering questions or playing).
 * Type a question → a short, checked answer with sources → "Tell me more" for detail.
 * Opens from the floating button, or from anywhere with: window.dispatchEvent(new CustomEvent("curiosity:ask", { detail: "question" })).
 */
import { type FormEvent, type PointerEvent as RPointerEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Flag, Loader2, Search, Send, Sparkles, Volume2, X } from "lucide-react";
import { sendQuizyFeedback } from "@/lib/quiz/cloud";
import { APP, APP_ID } from "@/lib/app";
import { useQuiz } from "@/lib/quiz/store";

type Answer = { q: string; short: string; long?: string; sources: { title: string; url: string }[] };

// Screens where someone is answering questions or playing: no corner there, so it can't be used to cheat.
const BUSY = new Set(["play", "daily", "weekly", "academy", "battle", "bonus", "snake", "memory", "label", "bricks", "whot", "match", "bounce", "command"]);

const IDEAS: Record<string, string[]> = {
  kings: ["Who wrote the book of Psalms?", "How many books are in the Bible?", "Where was Jesus born?", "What does 'Amen' mean?"],
  school: ["Why is the sky blue?", "How many states are in Nigeria?", "What do plants need to grow?", "Is a tomato a fruit?"],
  quizy: ["How far away is the Moon?", "Do fish sleep?", "Why do cats purr?", "What is the biggest animal ever?"],
};

const HISTORY_KEY = `curiosity:${APP_ID}:recent`;
const loadRecent = (): string[] => {
  try {
    return JSON.parse(window.localStorage.getItem(HISTORY_KEY) || "[]") as string[];
  } catch {
    return [];
  }
};

async function ask(question: string, detail: boolean, audience: string) {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, detail, audience, app: APP_ID }),
  });
  const data = (await res.json().catch(() => ({}))) as { answer?: string; sources?: { title: string; url: string }[]; error?: string };
  if (!res.ok || !data.answer) throw new Error(data.error || "upstream");
  return { answer: data.answer, sources: data.sources ?? [] };
}

function friendly(code: string) {
  if (code === "not_ready") return "Curiosity Corner is getting ready. Please try again soon.";
  if (code === "slow_down") return "That's a lot of questions! Take a little break and try again in a few minutes.";
  if (code === "too_short") return "Type a little more so I know what to check.";
  return "I couldn't check that just now. Please check your internet and try again.";
}

export function CuriosityCorner() {
  const screen = useQuiz((s) => s.screen);
  const age = useQuiz((s) => s.age);
  const [open, setOpen] = useState(false);
  const [busyHere, setBusyHere] = useState(false);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState<"" | "short" | "long">("");
  const [err, setErr] = useState("");
  const [ans, setAns] = useState<Answer | null>(null);
  // Anyone can report an AI answer that is wrong or not right for children; it goes to the owner's feedback inbox.
  const [reported, setReported] = useState<"" | "sending" | "sent">("");
  const [recent, setRecent] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  // The Ask button can be dragged anywhere so it never hides a question. Its spot is remembered.
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef({ on: false, moved: false, dx: 0, dy: 0, sx: 0, sy: 0 });
  const POS_KEY = `cc-fab-pos-${APP_ID}`;
  function clampPos(x: number, y: number, el?: HTMLElement | null) {
    const w = el?.offsetWidth ?? 96;
    const h = el?.offsetHeight ?? 52;
    return { x: Math.min(Math.max(6, x), window.innerWidth - w - 6), y: Math.min(Math.max(6, y), window.innerHeight - h - 6) };
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POS_KEY) || "null") as { x: number; y: number } | null;
      if (saved && typeof saved.x === "number") setPos(clampPos(saved.x, saved.y));
    } catch {
      /* ignore */
    }
    const onResize = () => setPos((p) => (p ? clampPos(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function dragStart(e: RPointerEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { on: true, moved: false, dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function dragMove(e: RPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d.on) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
    d.moved = true;
    setPos(clampPos(e.clientX - d.dx, e.clientY - d.dy, e.currentTarget));
  }
  function dragEnd(e: RPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (d.moved) {
      const p = clampPos(e.clientX - d.dx, e.clientY - d.dy, e.currentTarget);
      setPos(p);
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(p));
      } catch {
        /* ignore */
      }
      // Let the click that follows a drag be ignored, then reset.
      window.setTimeout(() => (drag.current.moved = false), 0);
    }
  }
  const input = useRef<HTMLTextAreaElement>(null);
  const audience = APP_ID === "kings" && age === "old" ? "adults" : "kids";

  useEffect(() => {
    setMounted(true);
    setRecent(loadRecent());
    // School at Home marks its lesson quiz with data-busy on <html>, and an open calculator or calendar with data-tool.
    const el = document.documentElement;
    // In School at Home the button only appears on screens that ask for it (data-ask), never while the app is opening.
    const check = () => setBusyHere(el.dataset.busy === "1" || el.dataset.tool === "1" || el.dataset.focus === "1" || (APP_ID === "school" && el.dataset.ask !== "1"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(el, { attributes: true, attributeFilter: ["data-busy", "data-tool", "data-focus", "data-ask"] });
    const onAsk = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      setOpen(true);
      if (text) {
        setQ(text);
        void run(text);
      }
    };
    window.addEventListener("curiosity:ask", onAsk);
    return () => {
      mo.disconnect();
      window.removeEventListener("curiosity:ask", onAsk);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open && !ans) window.setTimeout(() => input.current?.focus(), 150);
  }, [open, ans]);

  const busy = busyHere || BUSY.has(screen);
  useEffect(() => {
    if (busy) setOpen(false);
  }, [busy]);

  function remember(text: string) {
    const next = [text, ...recent.filter((r) => r !== text)].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* storage may be off */
    }
  }

  async function run(text: string) {
    const question = text.trim();
    if (question.length < 3) {
      setErr(friendly("too_short"));
      return;
    }
    setErr("");
    setAns(null);
    setReported("");
    setLoading("short");
    try {
      const r = await ask(question, false, audience);
      setAns({ q: question, short: r.answer, sources: r.sources });
      remember(question);
    } catch (e) {
      setErr(friendly((e as Error).message));
    } finally {
      setLoading("");
    }
  }

  async function more() {
    if (!ans) return;
    setLoading("long");
    setErr("");
    try {
      const r = await ask(ans.q, true, audience);
      const seen = new Set(ans.sources.map((s) => s.url));
      setAns({ ...ans, long: r.answer, sources: [...ans.sources, ...r.sources.filter((s) => !seen.has(s.url))].slice(0, 6) });
    } catch (e) {
      setErr(friendly((e as Error).message));
    } finally {
      setLoading("");
    }
  }

  function speak(text: string) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch {
      /* no speech on this device */
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void run(q);
  }

  function reset() {
    setAns(null);
    setReported("");
    setQ("");
    setErr("");
    window.setTimeout(() => input.current?.focus(), 50);
  }

  if (!mounted) return null;
  const ideas = IDEAS[APP_ID] ?? IDEAS.quizy!;

  return createPortal(
    <>
      {!busy && !open && (
        <button
          type="button"
          className={`cc-fab${pos ? " is-placed" : ""}`}
          style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined}
          onPointerDown={dragStart}
          onPointerMove={dragMove}
          onPointerUp={dragEnd}
          onPointerCancel={dragEnd}
          onClick={() => {
            if (drag.current.moved) return;
            setOpen(true);
          }}
          aria-label="Open Curiosity Corner: ask and check anything. You can drag this button to move it."
        >
          <Sparkles aria-hidden />
          <span>Ask</span>
        </button>
      )}
      {open && (
        <div className="cc-wrap" role="dialog" aria-modal="true" aria-label="Curiosity Corner">
          <button type="button" className="cc-scrim" aria-label="Close" onClick={() => setOpen(false)} />
          <section className="cc-panel">
            <header className="cc-head">
              <span className="cc-orb" aria-hidden>
                🔎
              </span>
              <div className="cc-titles">
                <h2>Curiosity Corner</h2>
                <p>Ask anything you want to check. Answers are checked on the internet. Please don’t type your name, address or phone number.</p>
              </div>
              <button type="button" className="cc-close" onClick={() => setOpen(false)} aria-label="Close Curiosity Corner">
                <X aria-hidden />
              </button>
            </header>

            <form className="cc-form" onSubmit={submit}>
              <Search className="cc-search" aria-hidden />
              <textarea
                ref={input}
                value={q}
                maxLength={300}
                rows={2}
                placeholder={APP_ID === "kings" ? "e.g. Who was the oldest man in the Bible?" : "e.g. Can an octopus really change colour?"}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void run(q);
                  }
                }}
                aria-label="Your question"
              />
              <button type="submit" className="cc-send" disabled={!!loading} aria-label="Ask">
                {loading === "short" ? <Loader2 className="cc-spin" aria-hidden /> : <Send aria-hidden />}
              </button>
            </form>

            <div className="cc-body">
              {loading === "short" && (
                <p className="cc-thinking">
                  <Loader2 className="cc-spin" aria-hidden /> Checking trusted sources…
                </p>
              )}
              {err && (
                <p className="cc-err" role="alert">
                  {err}
                </p>
              )}

              {ans ? (
                <article className="cc-answer" aria-live="polite">
                  <p className="cc-q">“{ans.q}”</p>
                  <p className="cc-short">{ans.short}</p>
                  {ans.long && (
                    <div className="cc-long">
                      {ans.long.split(/\n+/).map((line, k) => (
                        <p key={k}>{line.replace(/^[-*•]\s*/, "• ")}</p>
                      ))}
                    </div>
                  )}
                  <div className="cc-actions">
                    <button type="button" onClick={() => speak(ans.long ? `${ans.short} ${ans.long}` : ans.short)}>
                      <Volume2 aria-hidden /> Read it
                    </button>
                    {!ans.long && (
                      <button type="button" className="is-main" onClick={() => void more()} disabled={!!loading}>
                        {loading === "long" ? <Loader2 className="cc-spin" aria-hidden /> : <Sparkles aria-hidden />} Tell me more
                      </button>
                    )}
                    <button type="button" onClick={reset}>
                      <Search aria-hidden /> New question
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cc-report"
                    disabled={reported !== ""}
                    onClick={() => {
                      setReported("sending");
                      sendQuizyFeedback({ kind: "problem", context: `${APP_ID}:curiosity-report`, comment: `Reported AI answer.\nQuestion: ${ans.q}\nAnswer: ${ans.short}${ans.long ? `\nMore: ${ans.long}` : ""}`.slice(0, 1900) })
                        .then(() => setReported("sent"))
                        .catch(() => setReported(""));
                    }}
                  >
                    <Flag aria-hidden /> {reported === "sent" ? "Thanks! We'll check this answer." : reported === "sending" ? "Sending…" : "Report this answer"}
                  </button>
                  {ans.sources.length > 0 && (
                    <div className="cc-sources">
                      <p>Checked with:</p>
                      <ul>
                        {ans.sources.map((s) => (
                          <li key={s.url}>
                            <a href={s.url} target="_blank" rel="noreferrer">
                              <ExternalLink aria-hidden /> {s.title.length > 60 ? `${s.title.slice(0, 57)}…` : s.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ) : (
                !loading && (
                  <>
                    <p className="cc-label">Try asking:</p>
                    <div className="cc-ideas">
                      {ideas.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setQ(t);
                            void run(t);
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    {recent.length > 0 && (
                      <>
                        <p className="cc-label">You asked:</p>
                        <div className="cc-ideas is-recent">
                          {recent.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setQ(t);
                                void run(t);
                              }}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )
              )}
            </div>
            <footer className="cc-foot">
              Answers come from AI that searches the web. For anything important, check with a teacher or parent. · {APP.name}
            </footer>
          </section>
        </div>
      )}
    </>,
    document.body,
  );
}

/** Open Curiosity Corner with a question already typed in. */
export function askCuriosity(question: string) {
  window.dispatchEvent(new CustomEvent("curiosity:ask", { detail: question }));
}
