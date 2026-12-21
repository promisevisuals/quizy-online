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
/* Calculator                                                          */
/* ------------------------------------------------------------------ */
const OPS = "+−×÷";

/** Works out a sum typed on the keypad, with × and ÷ before + and −. No eval. */
function evaluate(expr: string): number | null {
  const toks = expr.match(/\d*\.?\d+|[+−×÷]/g);
  if (!toks || OPS.includes(toks[toks.length - 1]!)) return null;
  const nums: number[] = [];
  const ops: string[] = [];
  let neg = false;
  for (const t of toks) {
    if (OPS.includes(t)) {
      if (nums.length === ops.length) {
        if (t === "−") neg = !neg;
        continue;
      }
      ops.push(t);
    } else {
      nums.push(neg ? -Number(t) : Number(t));
      neg = false;
    }
  }
  if (nums.length !== ops.length + 1) return null;
  // × and ÷ first
  const n2 = [nums[0]!];
  const o2: string[] = [];
  ops.forEach((o, i) => {
    const b = nums[i + 1]!;
    if (o === "×") n2[n2.length - 1] = n2[n2.length - 1]! * b;
    else if (o === "÷") n2[n2.length - 1] = b === 0 ? NaN : n2[n2.length - 1]! / b;
    else {
      o2.push(o);
      n2.push(b);
    }
  });
  let r = n2[0]!;
  o2.forEach((o, i) => (r = o === "+" ? r + n2[i + 1]! : r - n2[i + 1]!));
  return Number.isFinite(r) ? Math.round(r * 1e8) / 1e8 : NaN;
}

const show = (n: number) => (Number.isNaN(n) ? "Can't divide by 0" : Math.abs(n) >= 1e12 ? n.toExponential(4) : n.toLocaleString("en-NG", { maximumFractionDigits: 6 }));
const sayable = (expr: string) => expr.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/\+/g, " plus ");

function CalculatorCard() {
  const set = useTools((s) => s.set);
  const [expr, setExpr] = useState("");
  const [ans, setAns] = useState<number | null>(null);
  const [pop, setPop] = useState(0);
  const { card, style, handle } = useDrag("sh-calc-pos");
  const live = useMemo(() => evaluate(expr), [expr]);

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
      const r = evaluate(expr);
      if (r === null) return;
      setAns(r);
      setPop((p) => p + 1);
      return;
    }
    setExpr((e) => {
      let base = e;
      if (ans !== null) {
        // After "=", an operator carries the answer on; a number starts afresh.
        base = OPS.includes(k) && !Number.isNaN(ans) ? String(ans) : "";
        setAns(null);
      }
      const last = base.slice(-1);
      if (OPS.includes(k)) {
        if (!base && k !== "−") return base;
        if (OPS.includes(last)) return base.slice(0, -1) + k;
        return base + k;
      }
      if (k === ".") {
        const tail = base.split(/[+−×÷]/).pop() ?? "";
        if (tail.includes(".")) return base;
        return base + (tail === "" ? "0." : ".");
      }
      if (base.replace(/[^\d]/g, "").length >= 15) return base;
      return base + k;
    });
  };

  useEffect(() => {
    const map: Record<string, string> = { "*": "×", x: "×", "/": "÷", "-": "−", "+": "+", Enter: "=", "=": "=", Backspace: "⌫", Escape: "C", ".": ".", ",": "." };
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

  const keys = ["C", "⌫", "÷", "×", "7", "8", "9", "−", "4", "5", "6", "+", "1", "2", "3", "=", "0", "."];
  const top = ans !== null ? `${expr} =` : expr || "0";
  const big = ans !== null ? show(ans) : live !== null && OPS.split("").some((o) => expr.includes(o)) ? show(live) : expr ? expr.split(/[+−×÷]/).pop() || "0" : "0";
  const preview = ans === null && live !== null && OPS.split("").some((o) => expr.includes(o));

  return (
    <div ref={card} className="st-card st-calc" style={style} role="dialog" aria-label="Calculator">
      <div className="st-bar" {...handle}>
        <GripHorizontal aria-hidden className="st-grip" />
        <b>Calculator</b>
        <button type="button" className="st-x" onClick={() => set(null)} aria-label="Close calculator">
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
      <div className="st-keys">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            className={`st-k${OPS.includes(k) ? " is-op" : ""}${k === "=" ? " is-eq" : ""}${k === "C" || k === "⌫" ? " is-fn" : ""}${k === "0" ? " is-zero" : ""}`}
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
const MONTH_ART = ["🎆", "💝", "🌱", "🌧️", "🌼", "☀️", "🌦️", "🌽", "📚", "🇳🇬", "🍂", "🎄"];

/** Easter Sunday (Gregorian), for Good Friday and Easter Monday. */
function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}

/** Special days that fall on the same date every year (plus Easter). Sallah dates move with the moon, so they are left out. */
function specialDays(y: number): Record<string, { e: string; n: string }> {
  const k = (m: number, d: number) => `${m}-${d}`;
  const out: Record<string, { e: string; n: string }> = {
    [k(0, 1)]: { e: "🎆", n: "New Year's Day" },
    [k(1, 14)]: { e: "💝", n: "Valentine's Day" },
    [k(2, 8)]: { e: "👩", n: "International Women's Day" },
    [k(3, 22)]: { e: "🌍", n: "Earth Day" },
    [k(4, 1)]: { e: "🛠️", n: "Workers' Day" },
    [k(4, 27)]: { e: "🎈", n: "Children's Day" },
    [k(5, 12)]: { e: "🗳️", n: "Democracy Day" },
    [k(5, 16)]: { e: "🌍", n: "Day of the African Child" },
    [k(8, 8)]: { e: "📖", n: "International Literacy Day" },
    [k(9, 1)]: { e: "🇳🇬", n: "Independence Day" },
    [k(9, 5)]: { e: "🍎", n: "World Teachers' Day" },
    [k(11, 25)]: { e: "🎄", n: "Christmas Day" },
    [k(11, 26)]: { e: "🎁", n: "Boxing Day" },
  };
  const ea = easter(y);
  const gf = new Date(ea); gf.setDate(ea.getDate() - 2);
  const em = new Date(ea); em.setDate(ea.getDate() + 1);
  out[k(gf.getMonth(), gf.getDate())] = { e: "✝️", n: "Good Friday" };
  out[k(ea.getMonth(), ea.getDate())] = { e: "🐣", n: "Easter Sunday" };
  out[k(em.getMonth(), em.getDate())] = { e: "🐣", n: "Easter Monday" };
  return out;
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
