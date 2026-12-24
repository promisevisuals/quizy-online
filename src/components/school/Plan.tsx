import { useEffect, useState } from "react";
import { Clock, KeyRound, MessageCircle, TrendingUp, Cog, Check } from "lucide-react";
import { useSchool } from "@/lib/school/store";
import { useQuiz } from "@/lib/quiz/store";
import { levelOf } from "@/lib/school/lessons";
import { backText, minutes, usage, usePlan, whatsappLink } from "@/lib/school/plan";
import { isPlayApp } from "@/lib/school/playstore";

// In the Google Play app nothing points to buying (see playstore.ts).
const PLAY_PROBLEMS: Record<string, string> = {
  not_found: "We couldn't find that code. Check the letters and try again.",
  expired: "This learning pass has ended. Free learning time still works.",
  too_many_devices: "This pass is already being used on 2 phones or tablets.",
  other_class: "This pass is for a different class, so free time applies in this class.",
};
const problemText = (k: string) => (isPlayApp() ? PLAY_PROBLEMS : PROBLEMS)[k];

const PROBLEMS: Record<string, string> = {
  not_found: "We couldn't find that code. Check the letters and try again.",
  expired: "This learning pass has ended. Message us on WhatsApp to renew it.",
  too_many_devices: "This pass is already being used on 2 phones or tablets. Message us on WhatsApp if you changed your phone.",
  other_class: "This pass is for a different class, so free time applies in this class.",
};

/** Counts learning time while the app is on screen and being used. Owners and admins are never limited. */
export function useLearningTime(active: boolean) {
  const level = useSchool((s) => s.level);
  const code = useSchool((s) => s.pass ?? "");
  const setContext = usePlan((s) => s.setContext);
  useEffect(() => {
    if (level) setContext(code, level);
  }, [code, level, setContext]);
  useEffect(() => {
    if (!active) return;
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const evs = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"];
    for (const e of evs) window.addEventListener(e, touch, { passive: true });
    // Listening to a story counts too, even without touching the screen.
    const speaking = () => typeof window !== "undefined" && window.speechSynthesis?.speaking;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible" && (Date.now() - last < 60_000 || speaking())) usePlan.getState().tick();
    }, 5000);
    const sync = () => void usePlan.getState().sync();
    const onHide = () => document.visibilityState === "hidden" && sync();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("online", sync);
    return () => {
      for (const e of evs) window.removeEventListener(e, touch);
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("online", sync);
    };
  }, [active]);
}

export function useTimeState() {
  const snap = usePlan((s) => s.snap);
  const pending = usePlan((s) => s.pending);
  const local = usePlan((s) => s.local);
  const role = useQuiz((s) => s.role);
  const u = usage({ snap, pending, local });
  const exempt = role === "owner" || role === "admin";
  return { snap, ...u, out: u.out && !exempt, exempt };
}

function Meter({ label, used, limit, note }: { label: string; used: number; limit: number; note: string }) {
  const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div className="lp-meter">
      <div className="lp-meter-top">
        <b>{label}</b>
        <span>{pct}% used</span>
      </div>
      <div className={`lp-bar${pct >= 100 ? " is-full" : pct >= 80 ? " is-high" : ""}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <i style={{ width: `${pct}%` }} />
      </div>
      <small>{note}</small>
    </div>
  );
}

/** The learning-time card for My Progress and Settings. */
export function LearningTimeCard({ onUpgrade }: { onUpgrade: () => void }) {
  const t = useTimeState();
  const level = useSchool((s) => s.level);
  const name = useSchool((s) => s.name);
  const cls = levelOf(level)?.name ?? "";
  const ends = t.snap.pass?.ends_on ? new Date(`${t.snap.pass.ends_on}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
  const now = Date.now();
  const midnight = backText(t.backAt, now);
  return (
    <section className="lp-card" aria-label="Learning time">
      <div className="lp-head">
        <span className="lp-ico" aria-hidden>
          <Clock />
        </span>
        <div>
          <h3>Learning time</h3>
          <p>{t.exempt ? "Owner account: no limits." : t.snap.paid ? `${name || "This child"} has a learning pass for ${cls}${ends ? ` until ${ends}` : ""}.` : `Free plan in ${cls}.`}</p>
        </div>
        <em className={`lp-plan${t.snap.paid ? " is-paid" : ""}`}>{t.snap.paid ? "Learning pass" : "Free"}</em>
      </div>
      <Meter label="Today" used={t.day} limit={t.snap.day_limit} note={`${minutes(t.dayLeft)} left of ${minutes(t.snap.day_limit)}. Resets at midnight.`} />
      <Meter label="This week" used={t.week} limit={t.snap.week_limit} note={`${minutes(t.weekLeft)} left of ${minutes(t.snap.week_limit)}. Resets on Monday.`} />
      {t.out && <p className="lp-out">Time's up. Learning time comes back {midnight}.</p>}
      {t.snap.problem && <p className="lp-warn">{problemText(t.snap.problem)}</p>}
      {!t.snap.paid && (
        <button type="button" className="sh-cta lp-more" onClick={onUpgrade}>
          {isPlayApp() ? "Have a pass code?" : "Get more learning time"}
        </button>
      )}
    </section>
  );
}

/** Shown in place of the app when today's or this week's time is used up. */
export function TimeUp({ onProgress, onSettings, onUpgrade }: { onProgress: () => void; onSettings: () => void; onUpgrade: () => void }) {
  const t = useTimeState();
  const name = useSchool((s) => s.name);
  const [, force] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => force((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <section className="lp-timeup">
      <div className="lp-moon" aria-hidden>
        🌙
      </div>
      <h1>Well done{name ? `, ${name}` : ""}!</h1>
      <p className="lp-lead">{t.weekOut ? "You've used all of this week's learning time." : "You've used all of today's learning time."}</p>
      <p className="lp-back">
        It comes back <b>{backText(t.backAt)}</b>.
      </p>
      <div className="lp-actions">
        <button type="button" className="sh-ghost" onClick={onProgress}>
          <TrendingUp className="size-5" aria-hidden /> My Progress
        </button>
        <button type="button" className="sh-ghost" onClick={onSettings}>
          <Cog className="size-5" aria-hidden /> Settings
        </button>
      </div>
      {!t.snap.paid && (
        <button type="button" className="sh-cta lp-more" onClick={onUpgrade}>
          {isPlayApp() ? "Have a pass code?" : "Get more learning time"}
        </button>
      )}
      <p className="lp-small">Grown-ups: free time is {t.snap.free_day} minutes a day and {minutes(t.snap.free_week * 60)} a week.</p>
    </section>
  );
}

/** A small note when only a few minutes are left today. */
export function TimeLeftNote() {
  const t = useTimeState();
  const [hidden, setHidden] = useState(false);
  if (t.exempt || t.out || hidden || t.left > 5 * 60) return null;
  return (
    <button type="button" className="lp-toast" onClick={() => setHidden(true)}>
      ⏳ About {minutes(Math.max(60, t.left))} of learning time left {t.weekLeft <= t.dayLeft ? "this week" : "today"}.
    </button>
  );
}

/** How to get a learning pass, and where to type its code. */
export function GetMoreTime({ onBack }: { onBack: () => void }) {
  const t = useTimeState();
  const name = useSchool((s) => s.name);
  const level = useSchool((s) => s.level);
  const saved = useSchool((s) => s.pass ?? "");
  const setPass = useSchool((s) => s.setPass);
  const cls = levelOf(level)?.name ?? "";
  const [code, setCode] = useState(saved);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const price = `₦${t.snap.price.toLocaleString("en-NG")}`;
  const text = `Hello! I'd like a School at Home learning pass (${price} a month).\nChild's name: ${name || "…"}\nClass: ${cls}`;

  const apply = async () => {
    const c = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{4}-?[A-Z0-9]{4}$/.test(c)) return setMsg("A pass code looks like ABCD-2345.");
    const formatted = c.includes("-") ? c : `${c.slice(0, 4)}-${c.slice(4)}`;
    setBusy(true);
    setMsg("");
    setPass(formatted);
    usePlan.getState().setContext(formatted, level ?? "");
    await usePlan.getState().sync();
    const s = usePlan.getState().snap;
    setBusy(false);
    if (s.paid) setMsg(`✓ Pass added for ${s.pass?.child}. Enjoy the extra learning time!`);
    else if (s.problem === "other_class") setMsg(`This pass is for ${s.pass?.levels.map((l) => levelOf(l as never)?.name ?? l).join(", ")}. Switch to that class to use it.`);
    else {
      setMsg(problemText(s.problem ?? "not_found") ?? "That code didn't work.");
      if (s.problem === "not_found") setPass("");
    }
  };

  const play = isPlayApp();
  return (
    <section className="lp-get">
      {!play && (
      <>
      <div className="lp-hero">
        <p className="lp-kicker">Learning pass</p>
        <h2>
          {price} <small>per child, per class, per month</small>
        </h2>
        <ul>
          <li>
            <Check aria-hidden /> {minutes(t.snap.paid_day * 60)} a day and {minutes(t.snap.paid_week * 60)} a week, instead of {t.snap.free_day} minutes a day
          </li>
          <li>
            <Check aria-hidden /> Every subject, lesson, story, game and tool in the class
          </li>
          <li>
            <Check aria-hidden /> Works on up to 2 phones or tablets
          </li>
          <li>
            <Check aria-hidden /> More classes for the same child: {price} each
          </li>
        </ul>
      </div>
      <div className="lp-steps">
        <h3>How to get it</h3>
        <ol>
          <li>Message us on WhatsApp. Your child's name and class are already in the message.</li>
          <li>We'll agree the payment with you and send you a pass code.</li>
          <li>Type the code below. That's it!</li>
        </ol>
        <a className="lp-wa" href={whatsappLink(t.snap.whatsapp, text)} target="_blank" rel="noreferrer">
          <MessageCircle aria-hidden /> Message us on WhatsApp
        </a>
      </div>
      </>
      )}
      {play && (
        <div className="lp-hero">
          <p className="lp-kicker">Learning time</p>
          <h2>Free learning time every day</h2>
          <p>{t.snap.free_day} minutes a day and {minutes(t.snap.free_week * 60)} a week, back every night and every Monday. If you already have a learning pass code, type it below to use it in this app.</p>
        </div>
      )}
      <div className="lp-code">
        <label htmlFor="lp-code">
          <KeyRound aria-hidden /> Have a pass code?
        </label>
        <div className="lp-code-row">
          <input id="lp-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABCD-2345" maxLength={9} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <button type="button" className="sh-cta" onClick={apply} disabled={busy}>
            {busy ? "Checking…" : "Use code"}
          </button>
        </div>
        {msg && <p className={`lp-msg${msg.startsWith("✓") ? " is-ok" : ""}`}>{msg}</p>}
      </div>
      <button type="button" className="sh-ghost lp-backbtn" onClick={onBack}>
        Back
      </button>
    </section>
  );
}
