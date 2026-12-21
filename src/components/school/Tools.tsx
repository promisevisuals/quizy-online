import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { create } from "zustand";
import { ChevronLeft, ChevronRight, Delete, GripHorizontal, Volume2, X } from "lucide-react";
import { useSchool } from "@/lib/school/store";
import { canSpeak, speak } from "@/lib/school/speech";
import { type LevelId, levelOf } from "@/lib/school/lessons";

/* ------------------------------------------------------------------ */
/* Which tool is open (only one at a time).                            */
/* ------------------------------------------------------------------ */
type ToolId = "calc" | "cal" | null;
export const useTools = create<{ open: ToolId; set: (t: ToolId) => void }>()((set) => ({ open: null, set: (t) => set({ open: t }) }));
export const openTool = (t: Exclude<ToolId, null>) => useTools.getState().set(t);

/**
 * Whether a maths question is one where a calculator genuinely helps.
 * Only from Year 3 up, and only for money, percentages, ratio, averages, decimals or big numbers,
 * so younger children (and simple sums) are still worked out by hand.
 */
export function calcHelps(level: LevelId | null, subject: string, question: string, show = ""): boolean {
  const text = `${show} ${question}`;
  if (subject !== "maths" || !level) return false;
  const g = levelOf(level)?.g ?? 0;
  if (g < 4) return false;
  // Questions about reading numbers are worked out in the head, never on a calculator.
  if (/digit|value of \d|in words|comes (before|after)|round|nearest|angle|odd|even|ordinal|which is (more|less|bigger|smaller|greater)|largest|smallest/i.test(text)) return false;
  // There must be a sum to work out…
  const working = /[×÷+−-]|\btimes\b|share|each|altogether|in all|total|change|cost|how much|how many|%|percent|ratio|mean|average|area|perimeter|volume|profit|loss|discount/i.test(text);
  if (!working) return false;
  const nums = (text.replace(/,(?=\d{3})/g, "").match(/\d+(\.\d+)?/g) || []).map(Number);
  if (nums.length < 2 && !/%|percent|ratio|mean|average/i.test(text)) return false;
  // Plain sums ("What is 2,524 + 2,940?") are the skill being practised, so only very big ones get the calculator.
  if (/^\s*what is [\d,.\s+−×÷-]+\?\s*$/i.test(question.trim())) return nums.some((n) => n >= 10000);
  // …and it must be big enough that a calculator genuinely helps.
  return /%|percent|ratio|mean|average|\d\.\d/i.test(text) || nums.some((n) => n >= 100);
}

/* ------------------------------------------------------------------ */
/* A small floating card the child can drag out of the way.            */
/* ------------------------------------------------------------------ */
function useDrag(key: string) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const clamp = (x: number, y: number) => {
    const el = card.current;
    const w = el?.offsetWidth ?? 300;
    const h = el?.offsetHeight ?? 400;
    return { x: Math.min(Math.max(8, x), window.innerWidth - w - 8), y: Math.min(Math.max(8, y), window.innerHeight - h - 8) };
  };
  const onDown = (e: RPointerEvent<HTMLElement>) => {
    const r = card.current?.getBoundingClientRect();
    if (!r) return;
    start.current = { px: e.clientX, py: e.clientY, x: r.left, y: r.top };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLElement>) => {
    if (!start.current) return;
    setPos(clamp(start.current.x + e.clientX - start.current.px, start.current.y + e.clientY - start.current.py));
  };
  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    setPos((p) => {
      try {
        if (p) sessionStorage.setItem(key, JSON.stringify(p));
      } catch {
        /* ignore */
      }
      return p;
    });
  };
  const style = pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined;
  return { card, style, handle: { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } };
}

/* ------------------------------------------------------------------ */
/* Calculator: Basic and Science modes                                 */
/* ------------------------------------------------------------------ */
const BIN = "+−×÷^";

/**
 * Works out what was typed, the way a phone calculator does: brackets first, then powers and roots,
 * then × and ÷, then + and −. Supports √, ², %, π, and "2π" or "3(4)" meaning multiply. No eval.
 */
function evaluate(src: string): number | null {
  const toks = src.match(/\d*\.?\d+|[+−×÷^()√²%π]/g);
  if (!toks || !toks.length) return null;
  let i = 0;
  const peek = () => toks[i];
  const fail = (): never => {
    throw new Error("bad");
  };
  const startsValue = (t?: string) => !!t && (/^[\d.]/.test(t) || t === "(" || t === "π" || t === "√");
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "−") v = toks[i++] === "+" ? v + term() : v - term();
    return v;
  }
  function term(): number {
    let v = power();
    for (;;) {
      const t = peek();
      if (t === "×") { i++; v *= power(); }
      else if (t === "÷") { i++; const d = power(); v = d === 0 ? NaN : v / d; }
      else if (startsValue(t)) v *= power(); // 2π, 3(4), 2√9
      else return v;
    }
  }
  function power(): number {
    const b = unary();
    if (peek() === "^") {
      i++;
      return Math.pow(b, power());
    }
    return b;
  }
  function unary(): number {
    const t = peek();
    if (t === "−") { i++; return -unary(); }
    if (t === "+") { i++; return unary(); }
    if (t === "√") { i++; const v = unary(); return v < 0 ? NaN : Math.sqrt(v); }
    return postfix();
  }
  function postfix(): number {
    let v = primary();
    for (;;) {
      if (peek() === "²") { i++; v = v * v; }
      else if (peek() === "%") { i++; v = v / 100; }
      else return v;
    }
  }
  function primary(): number {
    const t = toks[i++];
    if (t === undefined) return fail();
    if (t === "π") return Math.PI;
    if (t === "(") {
      const v = expr();
      if (peek() === ")") i++;
      return v; // a missing ")" at the end is fine
    }
    if (/^[\d.]/.test(t)) return Number(t);
    return fail();
  }
  try {
    const v = expr();
    while (peek() === ")") i++;
    if (i < toks.length) return null;
    return Number.isFinite(v) ? Math.round(v * 1e10) / 1e10 : NaN;
  } catch {
    return null;
  }
}

const show = (n: number) => (Number.isNaN(n) ? "Not possible" : Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0) ? n.toExponential(4) : n.toLocaleString("en-NG", { maximumFractionDigits: 8 }));
const sayable = (expr: string) =>
  expr.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/\+/g, " plus ").replace(/√/g, " the square root of ").replace(/²/g, " squared ").replace(/\^/g, " to the power of ").replace(/%/g, " percent ").replace(/π/g, " pi ").replace(/[()]/g, " ");

function CalculatorCard() {
  const set = useTools((s) => s.set);
  const [sci, setSci] = useState(() => {
    try {
      return localStorage.getItem("sh-calc-sci") === "1";
    } catch {
      return false;
    }
  });
  const [expr, setExpr] = useState("");
  const [ans, setAns] = useState<number | null>(null);
  const [pop, setPop] = useState(0);
  const { card, style, handle } = useDrag("sh-calc-pos");
  const live = useMemo(() => evaluate(expr), [expr]);
  const hasOp = /[+−×÷^√²%π(]/.test(expr.replace(/^−/, ""));

  const toggleSci = () => {
    setSci((v) => {
      try {
        localStorage.setItem("sh-calc-sci", v ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !v;
    });
  };

  const press = (k: string) => {
    if (k === "C") {
      setExpr("");
      setAns(null);
      return;
    }
    if (k === "⌫") {
      setAns(null);
      setExpr((e) => e.slice(0, -1));
      return;
    }
    if (k === "=") {
      const opens = (expr.match(/\(/g) || []).length - (expr.match(/\)/g) || []).length;
      const full = expr + ")".repeat(Math.max(0, opens));
      const r = evaluate(full);
      if (r === null) return;
      setExpr(full);
      setAns(r);
      setPop((p) => p + 1);
      return;
    }
    setExpr((e) => {
      let base = e;
      if (ans !== null) {
        // After "=", an operator carries the answer on; anything else starts afresh.
        const carry = (BIN.includes(k) || k === "²" || k === "%") && !Number.isNaN(ans);
        base = carry ? String(ans) : "";
        setAns(null);
      }
      const last = base.slice(-1);
      if (k === "±") {
        const m = base.match(/(\d*\.?\d+)$/);
        if (!m) return base + "−";
        const at = base.length - m[1]!.length;
        return base[at - 1] === "−" && (at - 1 === 0 || "(+−×÷^".includes(base[at - 2]!)) ? base.slice(0, at - 1) + m[1] : base.slice(0, at) + "−" + m[1];
      }
      if (BIN.includes(k)) {
        if (!base) return k === "−" ? "−" : base;
        if (k === "−" && "(×÷^".includes(last)) return base + k; // a negative number
        if (BIN.includes(last)) return base.slice(0, -1) + k;
        if (last === "(" ) return base;
        return base + k;
      }
      if (k === "²" || k === "%" || k === ")") {
        if (!base || BIN.includes(last) || last === "(" || last === "√") return base;
        if (k === ")" && (base.match(/\(/g) || []).length <= (base.match(/\)/g) || []).length) return base;
        return base + k;
      }
      if (k === ".") {
        const tail = base.split(/[^\d.]/).pop() ?? "";
        if (tail.includes(".")) return base;
        return base + (tail === "" ? "0." : ".");
      }
      if (base.replace(/[^\d]/g, "").length >= 20) return base;
      return base + k;
    });
  };

  useEffect(() => {
    const map: Record<string, string> = { "*": "×", x: "×", "/": "÷", "-": "−", "+": "+", Enter: "=", "=": "=", Backspace: "⌫", Escape: "C", ".": ".", ",": ".", "(": "(", ")": ")", "^": "^", "%": "%" };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.closest("input, textarea, [contenteditable]")) return;
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (!k) return;
      e.preventDefault();
      press(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const basic = ["C", "⌫", "÷", "×", "7", "8", "9", "−", "4", "5", "6", "+", "1", "2", "3", "=", "0", "."];
  const science: [string, string, string][] = [
    ["(", "(", "Open bracket"],
    [")", ")", "Close bracket"],
    ["x²", "²", "Squared"],
    ["√", "√", "Square root"],
    ["xʸ", "^", "To the power of"],
    ["%", "%", "Percent"],
    ["π", "π", "Pi"],
    ["±", "±", "Make negative or positive"],
  ];
  const top = ans !== null ? `${expr} =` : expr || "0";
  const big = ans !== null ? show(ans) : live !== null && hasOp ? show(live) : expr ? expr.split(/[^\d.]/).pop() || "0" : "0";
  const preview = ans === null && live !== null && hasOp;

  return (
    <div ref={card} className={`st-card st-calc${sci ? " is-sci" : ""}`} style={style} role="dialog" aria-label="Calculator">
      <div className="st-bar" {...handle}>
        <GripHorizontal aria-hidden className="st-grip" />
        <b>Calculator</b>
        <button type="button" className="st-mode" onPointerDown={(e) => e.stopPropagation()} onClick={toggleSci} aria-pressed={sci}>
          <span className={sci ? "" : "is-on"}>Basic</span>
          <span className={sci ? "is-on" : ""}>Science</span>
        </button>
        <button type="button" className="st-x" onPointerDown={(e) => e.stopPropagation()} onClick={() => set(null)} aria-label="Close calculator">
          <X aria-hidden />
        </button>
      </div>
      <div className="st-screen" aria-live="polite">
        <div className="st-expr">{top}</div>
        <div key={pop} className={`st-big${ans !== null ? " is-ans" : ""}${preview ? " is-preview" : ""}`}>
          {big}
        </div>
        {ans !== null && canSpeak() && !Number.isNaN(ans) && (
          <button type="button" className="st-say" onClick={() => speak(`${sayable(expr)} equals ${ans}`)} aria-label="Read the answer to me">
            <Volume2 aria-hidden />
          </button>
        )}
      </div>
      {sci && (
        <div className="st-keys st-sci">
          {science.map(([label, k, name]) => (
            <button key={label} type="button" className="st-k is-sci" onClick={() => press(k)} aria-label={name}>
              <span className="st-sym">{label === "x²" ? <>x<sup>2</sup></> : label === "xʸ" ? <>x<sup>y</sup></> : label === "√" ? <>√<span className="st-rad">x</span></> : label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="st-keys">
        {basic.map((k) => (
          <button
            key={k}
            type="button"
            className={`st-k${"+−×÷".includes(k) ? " is-op" : ""}${k === "=" ? " is-eq" : ""}${k === "C" || k === "⌫" ? " is-fn" : ""}${k === "0" ? " is-zero" : ""}`}
            onClick={() => press(k)}
            aria-label={k === "⌫" ? "Delete" : k === "C" ? "Clear" : k}
          >
            {k === "⌫" ? <Delete aria-hidden /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_ART = ["🎆", "🌱", "🌤️", "🌧️", "🌼", "☀️", "🌦️", "🌽", "📚", "🇳🇬", "🍂", "⭐"];

/** Special days that fall on the same date every year. National and international days only, so the calendar stays neutral for every family. */
function specialDays(_y: number): Record<string, { e: string; n: string }> {
  const k = (m: number, d: number) => `${m}-${d}`;
  return {
    [k(0, 1)]: { e: "🎆", n: "New Year's Day" },
    [k(1, 21)]: { e: "🗣️", n: "International Mother Language Day" },
    [k(2, 8)]: { e: "👩", n: "International Women's Day" },
    [k(2, 14)]: { e: "🥧", n: "Pi Day (3.14)" },
    [k(3, 7)]: { e: "🩺", n: "World Health Day" },
    [k(3, 22)]: { e: "🌍", n: "Earth Day" },
    [k(3, 23)]: { e: "📚", n: "World Book Day" },
    [k(4, 1)]: { e: "🛠️", n: "Workers' Day" },
    [k(4, 27)]: { e: "🎈", n: "Children's Day" },
    [k(5, 5)]: { e: "🌳", n: "World Environment Day" },
    [k(5, 8)]: { e: "🌊", n: "World Oceans Day" },
    [k(5, 12)]: { e: "🗳️", n: "Democracy Day" },
    [k(5, 16)]: { e: "🌍", n: "Day of the African Child" },
    [k(8, 8)]: { e: "📖", n: "International Literacy Day" },
    [k(8, 21)]: { e: "🕊️", n: "International Day of Peace" },
    [k(9, 1)]: { e: "🇳🇬", n: "Independence Day" },
    [k(9, 5)]: { e: "🍎", n: "World Teachers' Day" },
    [k(10, 20)]: { e: "🧒", n: "World Children's Day" },
    [k(11, 10)]: { e: "🤝", n: "Human Rights Day" },
  };
}

const ordinal = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th"][n % 10]);
/** Same day key the lesson tracker uses. */
const dayKey = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).toISOString().slice(0, 10);

function CalendarCard() {
  const set = useTools((s) => s.set);
  const days = useSchool((s) => s.days);
  const streak = useSchool((s) => s.streak);
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState<Date>(now);
  const [dir, setDir] = useState(0);
  const { card, style, handle } = useDrag("sh-cal-pos");
  const special = useMemo(() => specialDays(ym.y), [ym.y]);

  const first = new Date(ym.y, ym.m, 1);
  const total = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const move = (d: number) => {
    setDir(d);
    setYm(({ y, m }) => {
      const t = new Date(y, m + d, 1);
      return { y: t.getFullYear(), m: t.getMonth() };
    });
  };
  const isSame = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const learnedThisMonth = Object.entries(days).filter(([k, n]) => n > 0 && k.startsWith(`${ym.y}-${String(ym.m + 1).padStart(2, "0")}`)).length;

  const selSpecial = special[`${sel.getMonth()}-${sel.getDate()}`];
  const selLessons = days[dayKey(sel)] ?? 0;
  const dateWords = `${DAYS[sel.getDay()]}, the ${ordinal(sel.getDate())} of ${MONTHS[sel.getMonth()]}, ${sel.getFullYear()}`;
  const diff = Math.round((new Date(sel.getFullYear(), sel.getMonth(), sel.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5);
  const when = diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : diff > 0 ? `In ${diff} days` : `${-diff} days ago`;

  // Next special day, for a little countdown.
  const next = useMemo(() => {
    for (let i = 1; i <= 366; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const s = specialDays(d.getFullYear())[`${d.getMonth()}-${d.getDate()}`];
      if (s) return { d: i, ...s };
    }
    return null;
  }, [now.getDate()]);

  return (
    <div ref={card} className="st-card st-cal" style={style} role="dialog" aria-label="Calendar">
      <div className="st-bar" {...handle}>
        <GripHorizontal aria-hidden className="st-grip" />
        <b>My calendar</b>
        <button type="button" className="st-x" onClick={() => set(null)} aria-label="Close calendar">
          <X aria-hidden />
        </button>
      </div>

      <div className="st-today">
        <div className="st-page" aria-hidden>
          <span>{MONTHS[sel.getMonth()]!.slice(0, 3).toUpperCase()}</span>
          <b>{sel.getDate()}</b>
          <i>{DAYS[sel.getDay()]!.slice(0, 3)}</i>
        </div>
        <div className="st-today-t">
          <small>{when}{selSpecial ? ` · ${selSpecial.e} ${selSpecial.n}` : ""}</small>
          <p>{dateWords}</p>
          <span className="st-today-row">
            {canSpeak() && (
              <button type="button" className="st-chip" onClick={() => speak(`${when === "Today" ? "Today is" : ""} ${dateWords}${selSpecial ? `. It is ${selSpecial.n}` : ""}`)}>
                <Volume2 aria-hidden /> Read it to me
              </button>
            )}
            {selLessons > 0 && <span className="st-chip is-gold">⭐ {selLessons} lesson{selLessons > 1 ? "s" : ""}</span>}
          </span>
        </div>
      </div>

      <div className="st-month">
        <button type="button" className="st-nav" onClick={() => move(-1)} aria-label="Previous month">
          <ChevronLeft aria-hidden />
        </button>
        <b>
          <span aria-hidden>{MONTH_ART[ym.m]}</span> {MONTHS[ym.m]} {ym.y}
        </b>
        <button type="button" className="st-nav" onClick={() => move(1)} aria-label="Next month">
          <ChevronRight aria-hidden />
        </button>
      </div>

      <div key={`${ym.y}-${ym.m}`} className={`st-grid${dir > 0 ? " from-right" : dir < 0 ? " from-left" : ""}`} role="grid">
        {DAYS.map((d, i) => (
          <span key={d} className={`st-dow${i === 0 || i === 6 ? " is-we" : ""}`} aria-hidden>
            {d.slice(0, 2)}
          </span>
        ))}
        {cells.map((n, i) => {
          if (!n) return <span key={`e${i}`} />;
          const d = new Date(ym.y, ym.m, n);
          const sp = special[`${ym.m}-${n}`];
          const learned = (days[dayKey(d)] ?? 0) > 0;
          const cls = ["st-day", isSame(d, now) && "is-today", isSame(d, sel) && "is-sel", sp && "is-special", learned && "is-learned", (d.getDay() === 0 || d.getDay() === 6) && "is-we"].filter(Boolean).join(" ");
          return (
            <button key={n} type="button" className={cls} onClick={() => setSel(d)} aria-label={`${DAYS[d.getDay()]} ${n} ${MONTHS[ym.m]}${sp ? `, ${sp.n}` : ""}${learned ? ", you learned this day" : ""}`}>
              <span>{n}</span>
              {sp ? <em aria-hidden>{sp.e}</em> : learned ? <em aria-hidden>⭐</em> : null}
            </button>
          );
        })}
      </div>

      <div className="st-foot">
        {(learnedThisMonth > 0 || new Date(ym.y, ym.m, 1) <= now) && (
          <span>
            ⭐ <b>{learnedThisMonth}</b> learning day{learnedThisMonth === 1 ? "" : "s"} in {MONTHS[ym.m]}
          </span>
        )}
        {streak > 1 && <span>🔥 {streak}-day streak</span>}
        {next && (
          <span>
            {next.e} {next.n} in <b>{next.d}</b> day{next.d === 1 ? "" : "s"}
          </span>
        )}
      </div>
      {(ym.y !== now.getFullYear() || ym.m !== now.getMonth()) && (
        <button
          type="button"
          className="st-back-today"
          onClick={() => {
            setDir(0);
            setYm({ y: now.getFullYear(), m: now.getMonth() });
            setSel(now);
          }}
        >
          Back to today
        </button>
      )}
    </div>
  );
}

/** Renders whichever tool is open. Mounted once at the top of School at Home. */
export function SchoolTools() {
  const open = useTools((s) => s.open);
  // Keep the floating Ask button out of the way while a tool is open.
  useEffect(() => {
    const el = document.documentElement;
    if (open) el.dataset.tool = "1";
    else delete el.dataset.tool;
    return () => {
      delete el.dataset.tool;
    };
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && open === "cal" && useTools.getState().set(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (open === "calc") return <CalculatorCard />;
  if (open === "cal") return <CalendarCard />;
  return null;
}

/** The little tear-off date on the home screen that opens the calendar. */
export function DateChip() {
  const d = new Date();
  return (
    <button type="button" className="st-datechip" onClick={() => openTool("cal")} aria-label={`Today is ${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}. Open my calendar`}>
      <span>{MONTHS[d.getMonth()]!.slice(0, 3)}</span>
      <b>{d.getDate()}</b>
    </button>
  );
}
