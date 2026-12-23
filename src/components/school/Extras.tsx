import { Fragment, type PointerEvent as RPointerEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dateLocale } from "@/lib/school/i18n";
import { ArrowLeft, Award, ChevronLeft, ChevronRight, Delete, Download, Eraser, Mail, Pause, Play, Printer, RotateCcw, Share2, Volume2, X } from "lucide-react";
import { useSchool } from "@/lib/school/store";
import { useQuiz } from "@/lib/quiz/store";
import { sfx } from "@/lib/quiz/sfx";
import { canSpeak, speak, speakTracked, stopSpeaking } from "@/lib/school/speech";
import { STORIES, type Story } from "@/lib/school/stories";
import { type Check, type Pt, FAMILIES, GLYPHS, HANGING, JOIN_LESSONS, TALL, WORDS as HW_WORDS_LIST, charStrokes, checkStrokes, wordStrokes } from "@/lib/school/handwriting";
import { type LevelId, type Term, TERM_NAMES, lessonKey, levelOf, subjectsFor, weeksOf } from "@/lib/school/lessons";

/** The same top bar the rest of School at Home uses, with a back button and a title. */
function Bar({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return (
    <header className="sh-top">
      <button type="button" className="sh-back" onClick={onBack} aria-label="Back">
        <ArrowLeft className="size-5" aria-hidden />
      </button>
      <p className="sh-top-title">{title}</p>
      {children}
    </header>
  );
}

const giveTicket = (n = 1) => useQuiz.setState((x) => ({ tickets: x.tickets + n }));

/** Keeps the floating Ask button out of the way on full-attention screens (stories, drills, tracing). */
function useFocusMode(on = true) {
  useEffect(() => {
    if (!on) return;
    const el = document.documentElement;
    el.dataset.focus = "1";
    return () => {
      delete el.dataset.focus;
    };
  }, [on]);
}

/* =================================================================== */
/* Times-table trainer                                                  */
/* =================================================================== */
const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const ROUND = 60;

export function TimesTables({ onBack }: { onBack: () => void }) {
  const ttBest = useSchool((s) => s.ttBest ?? {});
  const ttRecord = useSchool((s) => s.ttRecord);
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [table, setTable] = useState<number | "mix">(2);
  const [q, setQ] = useState({ a: 2, b: 3 });
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [flash, setFlash] = useState<"" | "right" | "wrong">("");
  const [reveal, setReveal] = useState<string | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const last = useRef("");
  const scoreRef = useRef(0);
  useFocusMode(phase === "play");

  const nextQ = useCallback((t: number | "mix") => {
    let a = 0, b = 0, key = "";
    do {
      if (t === "mix") {
        a = 2 + Math.floor(Math.random() * 11);
        b = 2 + Math.floor(Math.random() * 11);
      } else {
        const n = 1 + Math.floor(Math.random() * 12);
        [a, b] = Math.random() < 0.5 ? [t, n] : [n, t];
      }
      key = `${a}x${b}`;
    } while (key === last.current);
    last.current = key;
    setQ({ a, b });
    setInput("");
  }, []);

  const start = (t: number | "mix") => {
    setTable(t);
    setScore(0);
    scoreRef.current = 0;
    setMissed([]);
    setLeft(ROUND);
    setNewBest(false);
    setReveal(null);
    nextQ(t);
    setPhase("play");
  };

  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && left <= 0) {
      const best = ttRecord(String(table), scoreRef.current);
      setNewBest(best);
      if (best) {
        giveTicket(1);
        sfx.word();
      } else sfx.gameOver();
      setPhase("done");
    }
  }, [left, phase, table, ttRecord]);

  const answer = q.a * q.b;
  const press = (k: string) => {
    if (phase !== "play" || reveal) return;
    if (k === "⌫") return setInput((x) => x.slice(0, -1));
    const next = (input + k).slice(0, 3);
    setInput(next);
    if (next.length < String(answer).length) return;
    // Show the whole answer the child typed first, then mark it.
    setReveal(next);
    if (next === String(answer)) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setFlash("right");
      sfx.chomp(Math.min(scoreRef.current, 12));
      window.setTimeout(() => {
        setFlash("");
        setReveal(null);
        nextQ(table);
      }, 450);
    } else {
      setFlash("wrong");
      sfx.wrong();
      setMissed((m) => (m.includes(`${q.a} × ${q.b} = ${answer}`) ? m : [...m, `${q.a} × ${q.b} = ${answer}`]));
      window.setTimeout(() => setReveal(`${next} → ${answer}`), 450);
      window.setTimeout(() => {
        setFlash("");
        setReveal(null);
        nextQ(table);
      }, 1500);
    }
  };

  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("⌫");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase === "pick") {
    return (
      <div className="xt-page">
        <Bar title="Times tables" onBack={onBack} />
        <section className="tt-hero">
          <span className="tt-hero-ico" aria-hidden>✖️</span>
          <div>
            <h1>60-second challenge</h1>
            <p>Pick a table. Answer as many as you can before the clock runs out. Beat your best to win a game ticket!</p>
          </div>
        </section>
        <div className="tt-grid">
          {TABLES.map((t) => (
            <button key={t} type="button" className="tt-pick" onClick={() => start(t)}>
              <b>{t}×</b>
              <small>{ttBest[String(t)] ? `Best ${ttBest[String(t)]}` : "Not tried"}</small>
            </button>
          ))}
          <button type="button" className="tt-pick is-mix" onClick={() => start("mix")}>
            <b>Mix</b>
            <small>{ttBest.mix ? `Best ${ttBest.mix}` : "All tables"}</small>
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const best = ttBest[String(table)] ?? score;
    return (
      <div className="xt-page">
        <Bar title="Times tables" onBack={() => setPhase("pick")} />
        <section className="tt-done">
          <p className="tt-done-k">{table === "mix" ? "Mixed tables" : `The ${table} times table`}</p>
          <div className={`tt-score${newBest ? " is-best" : ""}`}>
            <b>{score}</b>
            <span>correct in 60 seconds</span>
          </div>
          {newBest ? <p className="tt-badge">🏆 New personal best! +1 game ticket</p> : <p className="tt-sub">Your best is {best}. Try again to beat it!</p>}
          {missed.length > 0 && (
            <div className="tt-missed">
              <p>Practise these:</p>
              <ul>{missed.slice(0, 8).map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          )}
          <button type="button" className="sh-cta sh-wide" onClick={() => start(table)}>
            <RotateCcw className="size-5" aria-hidden /> Play again
          </button>
          <button type="button" className="sh-ghost sh-wide" onClick={() => setPhase("pick")}>
            Choose another table
          </button>
        </section>
      </div>
    );
  }

  const pct = (left / ROUND) * 100;
  return (
    <div className="xt-page">
      <Bar title={table === "mix" ? "Mixed tables" : `${table} times table`} onBack={() => setPhase("pick")}>
        <span className="tt-score-chip" aria-label={`${score} correct`}>✓ {score}</span>
      </Bar>
      <div className="tt-clock" style={{ ["--p" as string]: `${pct}%` }} aria-label={`${left} seconds left`}>
        <i />
        <span>{left}s</span>
      </div>
      <section className={`tt-card${flash ? ` is-${flash}` : ""}`} aria-live="polite">
        <p className="tt-q">
          {q.a} <span>×</span> {q.b} <span>=</span>
        </p>
        <p className={`tt-in${flash === "right" ? " is-right" : flash === "wrong" ? " is-reveal" : ""}`}>{reveal ?? (input || "?")}</p>
      </section>
      <div className="tt-pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map((k) => (
          <button key={k} type="button" className={`tt-key${k === "⌫" ? " is-del" : ""}`} onClick={() => press(k)} aria-label={k === "⌫" ? "Delete" : k}>
            {k === "⌫" ? <Delete aria-hidden /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}

/* =================================================================== */
/* Bedtime stories                                                      */
/* =================================================================== */
function StoryReader({ story, onClose }: { story: Story; onClose: () => void }) {
  const storyRead = useSchool((s) => s.storyRead);
  const [page, setPage] = useState(0);
  const [reading, setReading] = useState(false);
  const [word, setWord] = useState(-1);
  const [finished, setFinished] = useState(false);
  const auto = useRef(false);
  useFocusMode();
  const last = page === story.pages.length;
  const text = last ? story.lesson : story.pages[page]!;
  const tokens = useMemo(() => {
    const out: { t: string; at: number }[] = [];
    const re = /\S+|\s+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) out.push({ t: m[0], at: m.index });
    return out;
  }, [text]);

  const readPage = useCallback(
    (p: number) => {
      const t = p === story.pages.length ? `The lesson: ${story.lesson}` : story.pages[p]!;
      const offset = p === story.pages.length ? "The lesson: ".length : 0;
      setWord(-1);
      speakTracked(
        t,
        (i) => setWord(i - offset),
        () => {
          setWord(-1);
          if (!auto.current) return setReading(false);
          if (p < story.pages.length) {
            setPage(p + 1);
            window.setTimeout(() => auto.current && readPage(p + 1), 600);
          } else {
            auto.current = false;
            setReading(false);
          }
        },
      );
    },
    [story],
  );

  useEffect(() => () => stopSpeaking(), []);

  const toggle = () => {
    if (reading) {
      auto.current = false;
      stopSpeaking();
      setReading(false);
      setWord(-1);
      return;
    }
    auto.current = true;
    setReading(true);
    readPage(page);
  };
  const go = (p: number) => {
    auto.current = false;
    stopSpeaking();
    setReading(false);
    setWord(-1);
    setPage(Math.max(0, Math.min(story.pages.length, p)));
  };
  const finish = () => {
    if (!finished) {
      storyRead(story.id);
      sfx.word();
      setFinished(true);
    }
  };

  return (
    <div className="bs-reader" style={{ ["--sky1" as string]: story.sky[0], ["--sky2" as string]: story.sky[1] }} role="dialog" aria-label={story.title}>
      <div className="bs-stars" aria-hidden />
      <header className="bs-top">
        <button type="button" className="bs-x" onClick={onClose} aria-label="Close story">
          <X aria-hidden />
        </button>
        <p>{story.title}</p>
        {canSpeak() && (
          <button type="button" className={`bs-read${reading ? " is-on" : ""}`} onClick={toggle}>
            {reading ? <Pause aria-hidden /> : <Volume2 aria-hidden />} {reading ? "Pause" : "Read to me"}
          </button>
        )}
      </header>
      <main className="bs-page" key={page}>
        {page === 0 && (
          <div className="bs-cover" aria-hidden>
            {story.emoji}
          </div>
        )}
        {last && <p className="bs-lesson-k">The lesson</p>}
        <p className={`bs-text${last ? " is-lesson" : ""}`}>
          {tokens.map((tk, i) =>
            /\s/.test(tk.t) ? (
              tk.t
            ) : (
              <span key={i} className={word >= tk.at && word < tk.at + tk.t.length + 1 ? "is-word" : ""}>
                {tk.t}
              </span>
            ),
          )}
        </p>
        {last && (
          <button type="button" className={`bs-done${finished ? " is-done" : ""}`} onClick={finish}>
            {finished ? "⭐ Story added to your bookshelf" : "I finished the story ⭐"}
          </button>
        )}
      </main>
      <footer className="bs-foot">
        <button type="button" className="bs-nav" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
          <ChevronLeft aria-hidden />
        </button>
        <span className="bs-dots" aria-label={`Page ${page + 1} of ${story.pages.length + 1}`}>
          {[...story.pages, "lesson"].map((_, i) => (
            <i key={i} className={i === page ? "is-on" : i < page ? "is-past" : ""} />
          ))}
        </span>
        <button type="button" className="bs-nav" onClick={() => go(page + 1)} disabled={last} aria-label="Next page">
          <ChevronRight aria-hidden />
        </button>
      </footer>
    </div>
  );
}

export function BedtimeStories({ onBack }: { onBack: () => void }) {
  const read = useSchool((s) => s.storiesRead ?? {});
  const [open, setOpen] = useState<Story | null>(null);
  const done = STORIES.filter((s) => read[s.id]).length;
  return (
    <div className="xt-page">
      <Bar title="Bedtime stories" onBack={onBack} />
      <section className="bs-hero">
        <div className="bs-moon" aria-hidden />
        <div>
          <h1>Story time</h1>
          <p>Stories from Africa and around the world. Tap a book, then "Read to me" and follow the words.</p>
          <span className="bs-shelf-count">📚 {done} of {STORIES.length} read</span>
        </div>
      </section>
      <div className="bs-grid">
        {STORIES.map((s) => (
          <button key={s.id} type="button" className="bs-book" style={{ ["--sky1" as string]: s.sky[0], ["--sky2" as string]: s.sky[1] }} onClick={() => setOpen(s)}>
            <span className="bs-book-art" aria-hidden>
              {s.emoji}
            </span>
            <b>{s.title}</b>
            <small>{s.from}</small>
            {read[s.id] && <em className="bs-tick">⭐ Read</em>}
          </button>
        ))}
      </div>
      {open && <StoryReader story={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* =================================================================== */
/* Handwriting: Nelson-style print and joined writing                   */
/* =================================================================== */
type HwItem = { key: string; text: string; word: boolean; note?: string; group?: string };
const HW_WORDS: Record<string, string> = { a: "apple", b: "ball", c: "cat", d: "dog", e: "egg", f: "fish", g: "goat", h: "hat", i: "ink", j: "jug", k: "kite", l: "lion", m: "mango", n: "nest", o: "orange", p: "pen", q: "queen", r: "rabbit", s: "sun", t: "tree", u: "umbrella", v: "van", w: "water", x: "box", y: "yam", z: "zebra" };
const charItem = (c: string, group?: string, note?: string): HwItem => ({ key: c, text: c, word: false, group, note });
const HW_SETS: { id: string; label: string; items: HwItem[] }[] = [
  { id: "ABC", label: "ABC", items: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((c) => charItem(c)) },
  { id: "abc", label: "abc", items: "abcdefghijklmnopqrstuvwxyz".split("").map((c) => charItem(c)) },
  { id: "123", label: "123", items: "0123456789".split("").map((c) => charItem(c)) },
  { id: "fam", label: "Letter families", items: FAMILIES.flatMap((f) => f.chars.split("").map((c) => charItem(c, f.name, f.tip))) },
  { id: "join", label: "Joining", items: JOIN_LESSONS.flatMap((l) => l.items.map((w) => ({ key: `w:${w}`, text: w, word: true, group: l.name, note: l.tip }))) },
  { id: "words", label: "Words", items: HW_WORDS_LIST.map((w) => ({ key: `w:${w}`, text: w, word: true, group: "Joined words", note: "Keep your pencil on the paper until you reach a break letter. Dots and crosses go on at the end." })) },
];
const HW_S = 160; // canvas pixels per letter height
const HW_TOP = 0.25; // space above the top line, in letter heights
const HW_H = Math.round(1.95 * HW_S);

function sizeLine(ch: string) {
  if (/[0-9A-Z]/.test(ch)) return "Capital letters and numbers stand on the red line and reach the top line.";
  if (TALL.includes(ch)) return "A tall letter: it stands on the red line and reaches up to the top line.";
  if (HANGING.includes(ch)) return "A hanging letter: its tail hangs below the red line.";
  return "A small letter: it sits on the red line and reaches the middle line.";
}

export function Handwriting({ onBack }: { onBack: () => void }) {
  const traced = useSchool((s) => s.traced ?? {});
  const traceRecord = useSchool((s) => s.traceRecord);
  const [setId, setSetId] = useState("ABC");
  const set = HW_SETS.find((x) => x.id === setId) ?? HW_SETS[0]!;
  const [key, setKey] = useState(set.items[0]!.key);
  const item = set.items.find((i) => i.key === key) ?? set.items[0]!;
  const [result, setResult] = useState<null | Check>(null);
  const [demo, setDemo] = useState(false);
  const guide = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const drawn = useRef<Pt[][]>([]);
  const drawing = useRef(false);
  const anim = useRef(0);
  useFocusMode();

  const { target, width } = useMemo(() => {
    if (item.word) return { target: wordStrokes(item.text).strokes, width: wordStrokes(item.text).width };
    return { target: charStrokes(item.text), width: GLYPHS[item.text]?.w ?? 0.5 };
  }, [item.text, item.word]);
  const spanW = Math.max(width + 0.6, 1.4);
  const W = Math.round(spanW * HW_S);
  const ox = (spanW - width) / 2;
  const toPx = (q: Pt) => ({ x: (q.x + ox) * HW_S, y: (q.y + HW_TOP) * HW_S });

  const paintGuide = useCallback(
    (progress = 1, bad?: number) => {
      const g = guide.current?.getContext("2d");
      if (!g) return;
      g.clearRect(0, 0, W, HW_H);
      // The four writing lines.
      const lines: [number, string, number[]][] = [[0, "#9fc4ff", [10, 8]], [0.5, "#c4b8ff", [6, 8]], [1, "#ff6f8d", []], [1.5, "#9fc4ff", [10, 8]]];
      for (const [v, c, dash] of lines) {
        g.beginPath();
        g.setLineDash(dash);
        g.strokeStyle = c;
        g.lineWidth = v === 1 ? 3 : 2;
        g.moveTo(0, (v + HW_TOP) * HW_S);
        g.lineTo(W, (v + HW_TOP) * HW_S);
        g.stroke();
      }
      g.setLineDash([]);
      g.lineCap = "round";
      g.lineJoin = "round";
      const trace = (s: Pt[], upto = 1) => {
        const n = Math.max(1, Math.round((s.length - 1) * upto));
        g.beginPath();
        s.slice(0, n + 1).forEach((q, i) => {
          const { x, y } = toPx(q);
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        });
        if (s.length <= 2) {
          const { x, y } = toPx(s[0]!);
          g.lineTo(x + 0.5, y + 0.5);
        }
        g.stroke();
      };
      // Soft letter shape, then the dotted path on top.
      target.forEach((s, i) => {
        g.strokeStyle = i === bad ? "#ffd0d8" : "#eeeafd";
        g.lineWidth = 0.13 * HW_S;
        trace(s);
        g.strokeStyle = i === bad ? "#e0445f" : "#9b8cf0";
        g.lineWidth = 4;
        g.setLineDash([2, 9]);
        trace(s);
        g.setLineDash([]);
      });
      // Demo: draw the strokes in order.
      if (progress < 1) {
        const per = 1 / target.length;
        target.forEach((s, i) => {
          const local = Math.min(1, Math.max(0, (progress - i * per) / per));
          if (local <= 0) return;
          g.strokeStyle = "#ff8a3d";
          g.lineWidth = 0.075 * HW_S;
          trace(s, local);
        });
      }
      // Start dots with stroke numbers, and an arrow showing which way to go.
      target.forEach((s, i) => {
        const a = toPx(s[0]!);
        const k = Math.min(s.length - 1, Math.max(1, Math.round(s.length * 0.12)));
        const b = toPx(s[k]!);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        if (s.length > 2) {
          g.save();
          g.translate(b.x, b.y);
          g.rotate(ang);
          g.fillStyle = "#1fa463";
          g.beginPath();
          g.moveTo(9, 0);
          g.lineTo(-6, -7);
          g.lineTo(-6, 7);
          g.closePath();
          g.fill();
          g.restore();
        }
        g.fillStyle = "#1fa463";
        g.beginPath();
        g.arc(a.x, a.y, 13, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        g.font = "900 15px Nunito, Arial, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(i + 1), a.x, a.y + 1);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [target, W, ox],
  );

  const clear = useCallback(() => {
    drawn.current = [];
    ink.current?.getContext("2d")?.clearRect(0, 0, W, HW_H);
    setResult(null);
    paintGuide();
  }, [W, paintGuide]);

  useEffect(() => {
    cancelAnimationFrame(anim.current);
    setDemo(false);
    clear();
    document.fonts?.ready.then(() => paintGuide()).catch(() => {});
    return () => cancelAnimationFrame(anim.current);
  }, [clear, paintGuide]);

  const showMe = () => {
    if (demo) return;
    clear();
    setDemo(true);
    const total = 1100 * target.length;
    const t0 = performance.now();
    const step = (t: number) => {
      const pr = Math.min(1, (t - t0) / total);
      paintGuide(pr >= 1 ? 1 : pr);
      if (pr < 1) anim.current = requestAnimationFrame(step);
      else setDemo(false);
    };
    anim.current = requestAnimationFrame(step);
  };

  const unit = (e: RPointerEvent<HTMLCanvasElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * spanW - ox, y: ((e.clientY - r.top) / r.height) * (HW_H / HW_S) - HW_TOP };
  };
  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (demo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (result) {
      // Start again after a check.
      drawn.current = [];
      ink.current?.getContext("2d")?.clearRect(0, 0, W, HW_H);
      setResult(null);
      paintGuide();
    }
    drawing.current = true;
    drawn.current.push([unit(e)]);
    move(e);
  };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const s = drawn.current[drawn.current.length - 1]!;
    const q = unit(e);
    const prev = s[s.length - 1] ?? q;
    if (s.length > 1 && Math.hypot(q.x - prev.x, q.y - prev.y) < 0.008) return;
    s.push(q);
    const k = ink.current!.getContext("2d")!;
    const a = toPx(prev);
    const b = toPx(q);
    k.strokeStyle = "#4b3bd6";
    k.lineWidth = 0.07 * HW_S;
    k.lineCap = "round";
    k.lineJoin = "round";
    k.beginPath();
    k.moveTo(a.x, a.y);
    k.lineTo(b.x + 0.01, b.y);
    k.stroke();
  };
  const up = () => {
    drawing.current = false;
  };

  const check = () => {
    const r = checkStrokes(drawn.current, target);
    setResult(r);
    paintGuide(1, r.stars ? undefined : r.bad);
    if (r.stars) {
      traceRecord(item.key, r.stars);
      sfx.word();
      if (r.stars === 3 && (traced[item.key] ?? 0) < 3) giveTicket(1);
    } else sfx.wrong();
  };

  const say = (it: HwItem) => {
    if (it.word || /\d/.test(it.text)) speak(it.text);
    else speak(`${it.text.toLowerCase()}, for ${HW_WORDS[it.text.toLowerCase()]}`);
  };
  const idx = set.items.findIndex((i) => i.key === item.key);
  const pick = (it: HwItem) => {
    setKey(it.key);
    if (canSpeak()) say(it);
  };
  const strokesWord = target.length === 1 ? "1 stroke" : `${target.length} strokes`;

  return (
    <div className="xt-page">
      <Bar title="Handwriting" onBack={onBack} />
      <div className="hw-tabs" role="tablist">
        {HW_SETS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={setId === x.id} className={setId === x.id ? "is-on" : ""} onClick={() => { setSetId(x.id); pick(x.items[0]!); }}>
            {x.label}
          </button>
        ))}
      </div>
      <section className="hw-board">
        <div className="hw-head">
          <b className={`hw-ch${item.word ? " is-word" : ""}`}>{item.text}</b>
          <span>
            {item.group && <small className="hw-group">{item.group}</small>}
            {item.word ? `Write “${item.text}”` : /\d/.test(item.text) ? `The number ${item.text}` : `${item.text.toUpperCase()}${item.text.toLowerCase()} for ${HW_WORDS[item.text.toLowerCase()]}`}
            <small className="hw-tip">{item.note ?? (item.word ? "" : sizeLine(item.text))} Start at the green 1 and follow the arrows: {strokesWord}.</small>
          </span>
          {canSpeak() && (
            <button type="button" className="hw-say" onClick={() => say(item)} aria-label="Say it">
              <Volume2 aria-hidden />
            </button>
          )}
        </div>
        <div className={`hw-canvas${item.word ? " is-word" : ""}`} style={{ aspectRatio: `${W} / ${HW_H}` }}>
          <canvas ref={guide} width={W} height={HW_H} aria-hidden />
          <canvas ref={ink} width={W} height={HW_H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={`Write ${item.text}`} />
          {result && (
            <div className={`hw-result${result.stars ? " is-good" : ""}`} role="status">
              {result.stars > 0 && <p className="hw-stars">{"⭐".repeat(result.stars)}{"☆".repeat(3 - result.stars)}</p>}
              <p>{result.msg}</p>
            </div>
          )}
        </div>
        <div className="hw-actions">
          <button type="button" className="sh-ghost" onClick={showMe} disabled={demo}>
            <Play className="size-5" aria-hidden /> Show me
          </button>
          <button type="button" className="sh-ghost" onClick={clear}>
            <Eraser className="size-5" aria-hidden /> Clear
          </button>
          <button type="button" className="sh-cta" onClick={check} disabled={demo}>
            Check my writing
          </button>
          <button type="button" className="sh-ghost" onClick={() => pick(set.items[(idx + 1) % set.items.length]!)} aria-label="Next">
            Next <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </section>
      <div className={`hw-letters${set.items[0]!.word ? " is-words" : ""}`}>
        {set.items.map((c, i) => (
          <Fragment key={c.key}>
            {c.group && c.group !== set.items[i - 1]?.group && set.id !== "words" && <p className="hw-sep">{c.group}</p>}
            <button type="button" className={`${c.key === item.key ? "is-on" : ""}${traced[c.key] ? " is-done" : ""}`} onClick={() => pick(c)}>
              {c.text}
              {traced[c.key] ? <em aria-label={`${traced[c.key]} stars`}>{"★".repeat(traced[c.key]!)}</em> : null}
            </button>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/* =================================================================== */
/* Term certificates                                                    */
/* =================================================================== */
type Cert = { s: string; subject: string; t: Term; got: number; max: number };

export function earnedCertificates(level: LevelId, stars: Record<string, number>): Cert[] {
  const out: Cert[] = [];
  for (const sub of subjectsFor(level)) {
    for (const t of ["1", "2", "3"] as Term[]) {
      const weeks = weeksOf(level, sub.id, t);
      if (!weeks.length) continue;
      const keys = weeks.map((_, i) => lessonKey(level, sub.id, t, i));
      if (keys.every((k) => stars[k])) out.push({ s: sub.id, subject: sub.name, t, got: keys.reduce((a, k) => a + (stars[k] ?? 0), 0), max: keys.length * 3 });
    }
  }
  return out;
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement | null>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}

async function drawCertificate(name: string, level: LevelId, c: Cert) {
  const W = 1600, H = 1130;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  await document.fonts?.ready;
  // Paper
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#fffaf0");
  bg.addColorStop(1, "#fff1d6");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // Borders
  g.strokeStyle = "#2c2192";
  g.lineWidth = 22;
  g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = "#f5a623";
  g.lineWidth = 6;
  g.strokeRect(68, 68, W - 136, H - 136);
  // Corner stars
  g.fillStyle = "#f5a623";
  g.font = "60px serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const [x, y] of [[110, 112], [W - 110, 112], [110, H - 108], [W - 110, H - 108]] as const) g.fillText("★", x, y);
  // Logo
  const logo = await loadImg("/icons/school-brand-v4-192.png");
  if (logo) g.drawImage(logo, W / 2 - 70, 110, 140, 140);
  g.textBaseline = "alphabetic";
  g.fillStyle = "#2c2192";
  g.font = '800 40px "Nunito", Arial, sans-serif';
  g.fillText("SCHOOL AT HOME", W / 2, 300);
  g.fillStyle = "#1f2a4a";
  g.font = '800 92px "Baloo 2", "Nunito", Georgia, serif';
  g.fillText("Certificate of Achievement", W / 2, 410);
  g.fillStyle = "#6b6355";
  g.font = '600 38px "Nunito", Arial, sans-serif';
  g.fillText("This is proudly presented to", W / 2, 490);
  // Name
  g.fillStyle = "#e8456b";
  let size = 120;
  do {
    g.font = `800 ${size}px "Baloo 2", "Nunito", Georgia, serif`;
    size -= 6;
  } while (g.measureText(name).width > W - 360 && size > 60);
  g.fillText(name, W / 2, 625);
  g.strokeStyle = "#f5a623";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(W / 2 - 420, 655);
  g.lineTo(W / 2 + 420, 655);
  g.stroke();
  g.fillStyle = "#1f2a4a";
  g.font = '700 42px "Nunito", Arial, sans-serif';
  g.fillText(`for completing the ${TERM_NAMES[c.t]} of ${levelOf(level)?.name ?? ""} ${c.subject}`, W / 2, 735);
  g.fillStyle = "#8a5a00";
  g.font = '800 40px "Nunito", Arial, sans-serif';
  g.fillText(`★ ${c.got} of ${c.max} stars`, W / 2, 805);
  // Date and seal
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  g.fillStyle = "#1f2a4a";
  g.font = '700 32px "Nunito", Arial, sans-serif';
  g.fillText(date, 420, 950);
  g.fillText("Promise Visuals", W - 420, 950);
  g.strokeStyle = "#9aa0b8";
  g.lineWidth = 3;
  for (const x of [420, W - 420]) {
    g.beginPath();
    g.moveTo(x - 170, 905);
    g.lineTo(x + 170, 905);
    g.stroke();
  }
  g.fillStyle = "#6b6355";
  g.font = '600 26px "Nunito", Arial, sans-serif';
  g.fillText("Date", 420, 990);
  g.fillText("School at Home", W - 420, 990);
  // Gold seal
  const cx = W / 2, cy = 930;
  g.fillStyle = "#f5a623";
  g.beginPath();
  for (let i = 0; i < 32; i++) {
    const r = i % 2 ? 92 : 104;
    const a = (i / 32) * Math.PI * 2;
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  g.fillStyle = "#ffd36b";
  g.beginPath();
  g.arc(cx, cy, 78, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#8a5a00";
  g.font = "64px serif";
  g.fillText("★", cx, cy + 22);
  return cv.toDataURL("image/png");
}

function CertificateView({ name, level, cert, onClose }: { name: string; level: LevelId; cert: Cert; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useFocusMode();
  useEffect(() => {
    drawCertificate(name || "Our Star Learner", level, cert).then(setUrl);
  }, [name, level, cert]);
  const fileName = `${(name || "certificate").replace(/\s+/g, "-")}-${cert.subject.replace(/\s+/g, "-")}-${TERM_NAMES[cert.t].replace(/\s+/g, "-")}.png`;
  const print = () => {
    if (!url) return;
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
    document.body.appendChild(f);
    const doc = f.contentDocument!;
    doc.open();
    doc.write(`<!doctype html><html><head><title>Certificate</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;height:100%}img{width:100%;height:100%;object-fit:contain}</style></head><body><img src="${url}"></body></html>`);
    doc.close();
    const img = doc.querySelector("img")!;
    const go = () => {
      f.contentWindow?.focus();
      f.contentWindow?.print();
      window.setTimeout(() => f.remove(), 60000);
    };
    if (img.complete) go();
    else img.onload = go;
  };
  return (
    <div className="sh-help" role="dialog" aria-modal="true" aria-label="Certificate">
      <div className="ct-view">
        <button type="button" className="ct-x" onClick={onClose} aria-label="Close">
          <X aria-hidden />
        </button>
        {url ? <img src={url} alt={`Certificate for ${name}: ${TERM_NAMES[cert.t]} ${cert.subject}`} /> : <div className="ct-wait">Making your certificate…</div>}
        <div className="ct-actions">
          <a className={`sh-cta${url ? "" : " is-off"}`} href={url ?? undefined} download={fileName}>
            <Download className="size-5" aria-hidden /> Download
          </a>
          <button type="button" className="sh-ghost" onClick={print} disabled={!url}>
            <Printer className="size-5" aria-hidden /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

/** Certificates shelf, shown in Achievements. */
export function Certificates({ level }: { level: LevelId }) {
  const stars = useSchool((s) => s.stars);
  const name = useSchool((s) => s.name);
  const certs = useMemo(() => earnedCertificates(level, stars), [level, stars]);
  const [open, setOpen] = useState<Cert | null>(null);
  const subs = subjectsFor(level);
  return (
    <section className="ct-shelf">
      <h2>
        <Award aria-hidden /> My certificates
      </h2>
      {certs.length === 0 ? (
        <p className="ct-empty">Finish every lesson in a term to earn a certificate you can print. {subs.length * 3} to collect in {levelOf(level)?.name}!</p>
      ) : (
        <div className="ct-grid">
          {certs.map((c) => (
            <button key={`${c.s}${c.t}`} type="button" className="ct-card" onClick={() => setOpen(c)}>
              <span className="ct-ribbon" aria-hidden>🎖️</span>
              <b>{c.subject}</b>
              <small>{TERM_NAMES[c.t]}</small>
              <em>★ {c.got}/{c.max}</em>
            </button>
          ))}
        </div>
      )}
      {open && <CertificateView name={name} level={level} cert={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* =================================================================== */
/* Weekly report for parents                                            */
/* =================================================================== */
const dayKey = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).toISOString().slice(0, 10);
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function WeeklyReport({ level }: { level: LevelId }) {
  const s = useSchool();
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { d, k: dayKey(d), n: s.days[dayKey(d)] ?? 0, tt: s.ttDays?.[dayKey(d)] ?? 0 };
  });
  const prev = Array.from({ length: 7 }, (_, i) => s.days[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 - i))] ?? 0).reduce((a, b) => a + b, 0);
  const lessons = week.reduce((a, w) => a + w.n, 0);
  const active = week.filter((w) => w.n || w.tt).length;
  const weekAgo = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const stories = Object.values(s.storiesRead ?? {}).filter((d) => d >= weekAgo).length;
  const ttTop = Object.entries(s.ttBest ?? {}).sort((a, b) => b[1] - a[1])[0];
  const certs = earnedCertificates(level, s.stars).length;
  const letters = Object.keys(s.traced ?? {}).length;
  const name = s.name || "Your child";
  const trend = lessons > prev ? `up from ${prev} last week 📈` : lessons < prev ? `${prev} the week before` : prev ? "the same as last week" : "";
  const lines = [
    `📘 School at Home: weekly report for ${name} (${levelOf(level)?.name ?? ""})`,
    `• Lessons finished this week: ${lessons}${trend ? ` (${trend})` : ""}`,
    `• Days learning: ${active} of 7`,
    `• Stars so far: ${Object.values(s.stars).reduce((a, b) => a + b, 0)}`,
    ttTop ? `• Times tables best: ${ttTop[1]} in 60 seconds (${ttTop[0] === "mix" ? "mixed" : `${ttTop[0]}×`})` : "",
    stories ? `• Bedtime stories read this week: ${stories}` : "",
    letters ? `• Letters and numbers traced: ${letters}` : "",
    certs ? `• Certificates earned: ${certs}` : "",
    lessons === 0 ? "A few minutes a day makes a big difference. Let's start again this week! 💪" : "Keep it up! 🌟",
  ].filter(Boolean);
  const text = lines.join("\n");
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `Weekly report for ${name}`, text });
        return;
      } catch {
        /* closed */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <section className="wr-card">
      <header>
        <h2>This week</h2>
        <span>{week[0]!.d.toLocaleDateString(dateLocale(), { day: "numeric", month: "short" })} – {now.toLocaleDateString(dateLocale(), { day: "numeric", month: "short" })}</span>
      </header>
      <div className="wr-days" aria-label={`${active} of the last 7 days with learning`}>
        {week.map((w) => (
          <span key={w.k} className={w.n || w.tt ? "is-on" : ""}>
            <i>{w.n || w.tt ? "⭐" : ""}</i>
            {SHORT[w.d.getDay()]}
          </span>
        ))}
      </div>
      <dl className="wr-stats">
        <div><dt>Lessons</dt><dd>{lessons}</dd></div>
        <div><dt>Days</dt><dd>{active}/7</dd></div>
        <div><dt>Stories</dt><dd>{stories}</dd></div>
        <div><dt>Tables best</dt><dd>{ttTop ? ttTop[1] : "–"}</dd></div>
      </dl>
      {trend && <p className="wr-trend">{lessons} lessons this week, {trend}.</p>}
      <div className="wr-actions">
        <button type="button" className="sh-cta" onClick={share}>
          <Share2 className="size-5" aria-hidden /> Send the report
        </button>
        <a className="sh-ghost" href={`mailto:?subject=${encodeURIComponent(`School at Home: weekly report for ${name}`)}&body=${encodeURIComponent(text)}`}>
          <Mail className="size-5" aria-hidden /> Email
        </a>
      </div>
    </section>
  );
}

/** A small "you are offline" note; lessons keep working without data. */
export function OfflineNote() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const upd = () => setOff(!navigator.onLine);
    upd();
    window.addEventListener("online", upd);
    window.addEventListener("offline", upd);
    return () => {
      window.removeEventListener("online", upd);
      window.removeEventListener("offline", upd);
    };
  }, []);
  if (!off) return null;
  return (
    <p className="xt-offline" role="status">
      📴 No internet right now. Lessons, stories, times tables and handwriting still work. Your progress will sync later.
    </p>
  );
}

