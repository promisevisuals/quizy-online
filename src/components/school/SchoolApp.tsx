/**
 * School at Home: week-by-week lessons for Pre-nursery to Year 5, built from the Nigerian curriculum.
 * The home screen is a house: each window is a subject room, the door is the pronunciation corner
 * and the yard is play time, where tickets earned from lessons unlock the Quizy games.
 */
import { type CSSProperties, type ChangeEvent, type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bell, Sparkles, BookOpen, Calculator, CalendarDays, Check, Grid3x3, MoonStar, PenLine, Megaphone, Crown, ChevronDown, ChevronRight, CircleHelp, FlaskConical, Gamepad2, Globe, GraduationCap, House, Lock, Menu, Play, Settings as Cog, TrendingUp, Trophy, Flame, Heart, MessageCircle, Mic, Plus, RotateCcw, Share2, Shield, Star, Ticket, UserRound, Users, Volume2, X } from "lucide-react";
import { DateChip, SchoolTools, calcHelps, openTool, useTools } from "./Tools";
import { BedtimeStories, Certificates, Handwriting, OfflineNote, TimesTables, WeeklyReport } from "./Extras";
import { signOut, trackVisit, useQuizSession, type PublicFlags } from "@/lib/quiz/cloud";
import { notePlay, startEngagement } from "@/lib/quiz/engage";
import { LearnMore } from "@/components/school/LearnMore";
import { LanguageButton } from "@/components/school/LanguagePicker";
import { LegalLink } from "@/components/LegalNotice";
import { GrownUpsButton } from "@/components/school/GrownUps";
import { dateLocale, initLang, useLang } from "@/lib/school/i18n";
import { HeroArt, Photo, SubjectArt, SUBJECT_PHOTO, photoUrl, type PhotoName } from "@/components/school/Art";
import { SkillTrack } from "@/components/skills/SkillTrack";
import { SPEAK } from "@/lib/skills/speak";
import { CHARM } from "@/lib/skills/charm";
import { GetMoreTime, LearningTimeCard, TimeLeftNote, TimeUp, useLearningTime, useTimeState } from "@/components/school/Plan";
import { WHATSAPP_LINK } from "@/lib/quiz/contact";
import { CloudSync } from "@/components/quiz/CloudSync";
import { CommandCenter } from "@/components/quiz/CommandCenter";
import { QuickFeedback } from "@/components/quiz/QuickFeedback";
import { ShareQuizyButton } from "@/components/quiz/ShareQuizy";
import { Inbox, PvCredit } from "@/components/quiz/QuizApp";
import { useQuiz } from "@/lib/quiz/store";
import { sfx } from "@/lib/quiz/sfx";
import { SoundButton } from "@/components/SoundButton";
import { getSoundSettings, play as playSound, setSoundSettings, wantMusic, wireSound } from "@/lib/sound/engine";
import type { SQ } from "@/lib/school/core";
import {
  LEVELS,
  type LevelId,
  type SubjectId,
  type Term,
  TERM_NAMES,
  allLessons,
  buildQuiz,
  isNursery,
  lessonContent,
  lessonKey,
  levelOf,
  starsFor,
  subjectOf,
  subjectsFor,
  weeksOf,
} from "@/lib/school/lessons";
import { SAY_GROUPS, type SayWord, isStressed, sayParts, sayPlain } from "@/lib/school/sayit";
import { canListen, canSpeak, listenFor, setSlowVoice, speak, speakSyllables, stopSpeaking } from "@/lib/school/speech";
import { DAILY_GOAL, JOURNEY, family, isToday, journeyLevel, lessonsDone, stickers, streakAlive, todayCount, totalStars, useSchool, weekLessons } from "@/lib/school/store";
import { Bounce } from "@/components/quiz/Bounce";
import { Bricks } from "@/components/quiz/Bricks";
import { Match3 } from "@/components/quiz/Match3";
import { MemoryMatch } from "@/components/quiz/MemoryMatch";
import { WonderWorld } from "@/components/quiz/WonderWorld";
import { WORLD_PACKS } from "@/lib/quiz/wonders";
import { WordSnake } from "@/components/quiz/WordSnake";
import { Whot } from "@/components/quiz/Whot";
import { ChopAm } from "@/components/quiz/ChopAm";
import { LabelLab } from "@/components/quiz/LabelLab";

type View =
  | { k: "home" }
  | { k: "classes" }
  | { k: "subject"; s: SubjectId; t?: Term }
  | { k: "lesson"; s: SubjectId; t: Term; i: number }
  | { k: "quiz"; s: SubjectId; t: Term; i: number; run: number }
  | { k: "result"; s: SubjectId; t: Term; i: number; correct: number; total: number; lives: number; newStars: number; tickets: number; missed: Missed[]; fresh: string[] }
  | { k: "children" }
  | { k: "sayit"; g?: string }
  | { k: "play" }
  | { k: "parents" }
  | { k: "stickers" }
  | { k: "wonders" }
  | { k: "settings" }
  | { k: "tables" }
  | { k: "stories" }
  | { k: "trace" }
  | { k: "time" }
  | { k: "speak" }
  | { k: "charm" };

/** Each screen gets its own real photo, faded in behind the top of the page. */
const SCREEN_PHOTO: Partial<Record<View["k"], PhotoName>> = {
  stories: "stars", trace: "pencils", sayit: "mic", speak: "mic", charm: "books", stickers: "trophies", tables: "abacus",
  play: "pencils", wonders: "globe", classes: "books", children: "pencils", parents: "seedlings", settings: "globe", time: "trophies",
};
function screenStyle(v: View): CSSProperties | undefined {
  if (v.k === "home") return undefined;
  const n = "s" in v && v.s ? SUBJECT_PHOTO[v.s] : SCREEN_PHOTO[v.k];
  return n ? ({ "--scr-photo": `url("${photoUrl(n)}")` } as CSSProperties) : undefined;
}


const NO_WORDS: Record<string, 1> = {};
type Missed = { q: string; show?: string; picked: string; right: string; exp?: string };

/** Where the phone's back button (and the ← button) takes you from each screen. */
function parentOf(v: View): View {
  switch (v.k) {
    case "lesson":
      return { k: "subject", s: v.s, t: v.t };
    case "quiz":
      return { k: "lesson", s: v.s, t: v.t, i: v.i };
    case "result":
      return { k: "subject", s: v.s, t: v.t };
    default:
      return { k: "home" };
  }
}

/** Stickers for the active child, from their progress. */
function useStickers(level: LevelId | null) {
  const st = useSchool();
  if (!level) return [];
  let termsDone = 0;
  let tried = 0;
  for (const sub of subjectsFor(level)) {
    if (Object.keys(st.stars).some((k) => k.startsWith(`${level}.${sub.id}.`))) tried++;
    for (const t of ["1", "2", "3"] as Term[]) {
      const ws = weeksOf(level, sub.id, t);
      if (ws.length && ws.every((_, i) => st.stars[lessonKey(level, sub.id, t, i)])) termsDone++;
    }
  }
  return stickers(st, termsDone, tried);
}

const GAMES = [
  { id: "chopam", name: "CHOP AM!", art: "/art/chopam/icon.webp", note: "Drop the bone into Bingo's mouth" },
  { id: "bounce", name: "Bouncy Ball", art: "/art/games/bounce.svg", note: "Explore six worlds and unlock new balls" },
  { id: "match", name: "Dannyland", art: "/art/danny/icon.webp", note: "Match the babies" },
  { id: "snake", name: "Word Snake", art: "/art/games/snake.svg", note: "Spell words as you slither" },
  { id: "memory", name: "Memory Match", art: "/art/games/memory.svg", note: "Find the pairs" },
  { id: "bricks", name: "Brick Drop", art: "/art/games/bricks.svg", note: "Clear the rows" },
  { id: "whot", name: "WHOT!", art: "/art/games/whot.svg", note: "The Naija card game" },
  { id: "label", name: "Label Lab", art: "/art/games/label.svg", note: "Label the body, plants and more" },
] as const;
type GameId = (typeof GAMES)[number]["id"];
const GAME_IDS = GAMES.map((g) => g.id) as readonly string[];

/* Install: Chrome fires beforeinstallprompt once, soon after the page loads, so it is caught here at
   start-up (not when a screen mounts) and offered at the top of the home screen. */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> };
let installEvent: InstallEvent | null = null;
const installListeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e as InstallEvent;
    installListeners.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    installListeners.forEach((f) => f());
  });
}
const isStandalone = () =>
  typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
const isIos = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

function InstallBanner({ always = false }: { always?: boolean }) {
  const [, setTick] = useState(0);
  const [hidden, setHidden] = useState(() => {
    try {
      return !always && Number(localStorage.getItem("school-install-later") ?? 0) > Date.now();
    } catch {
      return false;
    }
  });
  const [iosHelp, setIosHelp] = useState(false);
  useEffect(() => {
    const f = () => setTick((t) => t + 1);
    installListeners.add(f);
    return () => {
      installListeners.delete(f);
    };
  }, []);
  if (hidden || isStandalone()) return null;
  const canPrompt = !!installEvent;
  if (!canPrompt && !isIos()) return null;
  const later = () => {
    try {
      localStorage.setItem("school-install-later", String(Date.now() + 3 * 864e5));
    } catch {
      /* private mode */
    }
    setHidden(true);
  };
  return (
    <div className="sh-install" role="region" aria-label="Install School at Home">
      <img src="/icons/school-brand-v4-192.png" alt="" width={52} height={52} />
      <div className="sh-install-text">
        <b>Add School at Home to your phone</b>
        {iosHelp ? (
          <p>Tap the Share button <span aria-hidden>⎋</span> at the bottom of Safari, then choose “Add to Home Screen”.</p>
        ) : (
          <p>It opens like an app from your home screen, with no app store needed.</p>
        )}
        <div className="sh-install-actions">
          <button
            type="button"
            className="sh-cta"
            onClick={() => {
              if (installEvent) {
                void installEvent.prompt();
                installEvent = null;
                setTick((t) => t + 1);
              } else setIosHelp(true);
            }}
          >
            {canPrompt ? "Install" : "Show me how"}
          </button>
          {!always && (
            <button type="button" className="sh-link" onClick={later}>
              Not now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 16 ? "Good afternoon" : "Good evening";
};

const OPEN_FLAGS: PublicFlags = {
  maintenance: false,
  registrationsEnabled: true,
  featureBattle: true,
  featureDaily: true,
  featureAcademy: true,
  featureNews: true,
  featureSports: true,
  announcement: "",
  forceUpdate: false,
  minAppVersion: "",
};

/**
 * School progress also lives in the shared Quizy store, so an account (CloudSync) saves it to the
 * cloud like Quizy and King's do: lesson stars in landStars, the class in `challenge`.
 */
function useSchoolCloudMirror() {
  useEffect(() => {
    const push = () => {
      const s = useSchool.getState();
      const q = useQuiz.getState();
      const stars = totalStars(s.stars);
      const same = q.name === s.name && q.challenge === (s.level ?? "") && q.totalStars === stars && JSON.stringify(q.landStars) === JSON.stringify(s.stars);
      if (!same) useQuiz.setState({ name: s.name, challenge: s.level ?? "", totalStars: stars, landStars: { ...s.stars }, bestStreak: Math.max(q.bestStreak, s.streak) });
    };
    const pull = () => {
      const q = useQuiz.getState();
      const s = useSchool.getState();
      let changed = false;
      const merged = { ...s.stars };
      for (const [k, v] of Object.entries(q.landStars ?? {})) {
        if (/^(pn|n1|n2|y[1-5])\./.test(k) && typeof v === "number" && v > (merged[k] ?? 0)) {
          merged[k] = Math.min(3, v);
          changed = true;
        }
      }
      const patch: Partial<ReturnType<typeof useSchool.getState>> = {};
      if (changed) patch.stars = merged;
      if (!s.level && LEVELS.some((l) => l.id === q.challenge)) patch.level = q.challenge as LevelId;
      if (!s.name && q.name) patch.name = q.name;
      if (Object.keys(patch).length) useSchool.setState(patch);
    };
    pull();
    push();
    const a = useSchool.subscribe(push);
    const b = useQuiz.subscribe((q, prev) => {
      if (q.landStars !== prev.landStars || q.challenge !== prev.challenge) pull();
    });
    return () => {
      a();
      b();
    };
  }, []);
}

export function SchoolApp() {
  const name = useSchool((s) => s.name);
  const level = useSchool((s) => s.level);
  const screen = useQuiz((s) => s.screen);
  const [view, setView] = useState<View>({ k: "home" });
  const [backTick, setBackTick] = useState(0);
  const sound = useSchool((s) => s.sound);
  const slow = useSchool((s) => s.slowVoice);
  useEffect(() => initLang(), []);
  // Music and sounds (shared engine). The old "Sound effects: off" choice carries over once.
  useEffect(() => {
    wireSound();
    try {
      if (!sound && !localStorage.getItem("pv-sound-v1")) setSoundSettings({ muted: true });
    } catch {
      /* ignore */
    }
    wantMusic(true);
    return () => wantMusic(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => setSlowVoice(slow), [slow]);
  const [ready, setReady] = useState(false);
  const [help, setHelp] = useState(false);
  const [menu, setMenu] = useState(false);
  const [gate, setGate] = useState(true);
  const enterSchool = useCallback(() => setGate(false), []);
  const [flags, setFlags] = useState<PublicFlags>(OPEN_FLAGS);
  const onFlags = useCallback((next: PublicFlags) => setFlags(next), []);
  useEffect(() => setReady(true), []);
  useSchoolCloudMirror();
  useLearningTime(!gate && ready && !!level && screen !== "command");
  const time = useTimeState();
  const locked = time.out;
  // When time runs out during a game, go back to the yard (which then shows the time-up screen).
  useEffect(() => {
    if (locked && GAME_IDS.includes(screen)) useQuiz.setState({ screen: "map" });
  }, [locked, screen]);
  useEffect(() => {
    const t = window.setTimeout(() => {
      trackVisit();
      startEngagement();
    }, 800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    stopSpeaking();
  }, [view.k, level]);

  // The Ask button only shows where a child is reading or exploring, never while the app opens or during activities.
  useEffect(() => {
    const el = document.documentElement;
    const ok = !locked && !gate && ready && !GAME_IDS.includes(screen) && screen !== "command" && ["home", "subject", "lesson", "wonders"].includes(view.k);
    if (ok) el.dataset.ask = "1";
    else delete el.dataset.ask;
  }, [gate, ready, screen, view.k, locked]);

  // The phone's back button moves back one screen inside the app instead of closing it.
  const viewRef = useRef(view);
  viewRef.current = view;
  const armed = useRef(false);
  const inside = view.k !== "home" || GAME_IDS.includes(screen) || screen === "command";
  useEffect(() => {
    if (inside && !armed.current) {
      history.pushState({ sh: 1 }, "");
      armed.current = true;
    }
  }, [inside, view]);
  useEffect(() => {
    const onPop = () => {
      armed.current = false;
      const sc = useQuiz.getState().screen;
      if (GAME_IDS.includes(sc) || sc === "command") {
        useQuiz.setState({ screen: "map" });
        return;
      }
      const v = viewRef.current!;
      if (v.k === "quiz") {
        setBackTick((n) => n + 1);
        history.pushState({ sh: 1 }, "");
        armed.current = true;
        return;
      }
      if (v.k !== "home") setView(parentOf(v));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (!ready) return <main className="sh-root"><SchoolGate ready={false} onEnter={enterSchool} /></main>;
  const shell = (body: ReactNode) => (
    <main className="sh-root">
      <CloudSync onFlags={onFlags} />
      {body}
      {help && <SchoolHelp onClose={() => setHelp(false)} />}
      <SchoolTools />
      {gate && <SchoolGate ready={ready} onEnter={enterSchool} />}
    </main>
  );
  if (flags.maintenance && useQuiz.getState().role !== "owner") {
    return shell(
      <div className="sh-page sh-welcome">
        <h1 className="sh-title">School at Home</h1>
        <p className="sh-lead">We're making School at Home better. Please come back in a little while.</p>
      </div>,
    );
  }
  if (screen === "command") {
    return shell(
      <div className="app-shell mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
        <button type="button" className="sh-back sh-back-game" onClick={() => useQuiz.setState({ screen: "map" })}>
          <ArrowLeft className="size-5" aria-hidden /> Back to School at Home
        </button>
        <div className="mt-3">
          <CommandCenter />
        </div>
      </div>,
    );
  }
  if (!level) return shell(<Welcome />);

  if (GAME_IDS.includes(screen)) {
    return (
      <main className="sh-root sh-gameroom">
        <div className="app-shell mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
          <button type="button" className="sh-back sh-back-game" onClick={() => useQuiz.setState({ screen: "map" })}>
            <ArrowLeft className="size-5" aria-hidden /> Back to the yard
          </button>
          <div className="mt-3 flex flex-1 flex-col" data-sfx="off">
            {screen === "bounce" && <Bounce />}
            {screen === "match" && <Match3 />}
            {screen === "snake" && <WordSnake />}
            {screen === "memory" && <MemoryMatch />}
            {screen === "bricks" && <Bricks />}
            {screen === "whot" && <Whot />}
            {screen === "chopam" && <ChopAm />}
            {screen === "label" && <LabelLab />}
          </div>
        </div>
      </main>
    );
  }

  const go = (v: View) => setView(v);
  // Out of learning time: only My Progress, Settings and the learning-pass page stay open.
  // A lesson quiz already in progress may be finished.
  if (locked && !["parents", "settings", "time", "children", "quiz", "result"].includes(view.k)) {
    return shell(
      <div className="sh-page">
        <TimeUp onProgress={() => go({ k: "parents" })} onSettings={() => go({ k: "settings" })} onUpgrade={() => go({ k: "time" })} />
        <PvCredit className="app-footer-credit sh-credit" />
      </div>,
    );
  }
  const withNav = view.k !== "quiz";
  return shell(
    <div className={withNav ? "sx-app" : ""}>
      {withNav && <SideNav view={view} go={go} open={menu} onClose={() => setMenu(false)} onHelp={() => setHelp(true)} />}
      <div className={`sh-page${view.k === "home" ? " sx-page" : ""}`} data-screen={view.k} style={screenStyle(view)}>
        <OfflineNote />
        <TimeLeftNote />
        {flags.announcement && view.k === "home" && <p className="sh-announce">{flags.announcement}</p>}
        {view.k === "home" && <Home name={name} level={level} go={go} onHelp={() => setHelp(true)} onMenu={() => setMenu(true)} />}
        {view.k === "classes" && <ClassPicker onDone={() => go({ k: "home" })} onBack={() => go({ k: "home" })} />}
        {view.k === "subject" && <SubjectMap level={level} s={view.s} t0={view.t} go={go} />}
        {view.k === "lesson" && <LessonCard level={level} s={view.s} t={view.t} i={view.i} go={go} />}
        {view.k === "quiz" && <Quiz key={view.run} level={level} s={view.s} t={view.t} i={view.i} go={go} backTick={backTick} />}
        {view.k === "result" && <Result level={level} {...view} go={go} />}
        {view.k === "sayit" && <SayIt level={level} g0={view.g} go={go} />}
        {view.k === "play" && <PlayYard go={go} />}
        {view.k === "parents" && (
          <>
            <Parents level={level} go={go} />
            <LearningTimeCard onUpgrade={() => go({ k: "time" })} />
          </>
        )}
        {view.k === "time" && (
          <>
            <TopBar title="More learning time" onBack={() => go({ k: "home" })} />
            <GetMoreTime onBack={() => go({ k: "home" })} />
          </>
        )}
        {view.k === "children" && <Children go={go} />}
        {view.k === "wonders" && (
          <WonderWorld
            title="Wonder World"
            tagline="Did you know? Hundreds of amazing facts about animals, space, food, inventions, Africa and more."
            audiences={[{ id: "all", label: "All", packs: WORLD_PACKS }]}
            storageKey="school-wonders"
            onBack={() => go({ k: "home" })}
          />
        )}
        {view.k === "stickers" && (
          <>
            <TopBar title="My Achievements" onBack={() => go({ k: "home" })} />
            <StickerBook level={level} />
            <Certificates level={level} />
          </>
        )}
        {view.k === "settings" && (
          <>
            <TopBar title="Settings" onBack={() => go({ k: "home" })} />
            <LearningTimeCard onUpgrade={() => go({ k: "time" })} />
            <Settings go={go} />
          </>
        )}
        {view.k === "tables" && <TimesTables onBack={() => go({ k: "home" })} />}
        {view.k === "stories" && <BedtimeStories onBack={() => go({ k: "home" })} />}
        {view.k === "trace" && <Handwriting onBack={() => go({ k: "home" })} />}
        {(view.k === "speak" || view.k === "charm") && (
          <SkillTrack
            key={view.k}
            track={view.k === "speak" ? SPEAK : CHARM}
            storageKey={`sh-skills-${useSchool.getState().id ?? "me"}`}
            onBack={() => go({ k: "home" })}
            onEarn={(first, score) => {
              if (first && score === 3) useQuiz.setState((x) => ({ tickets: x.tickets + 1 }));
            }}
          />
        )}
        {view.k !== "quiz" && <PvCredit className="app-footer-credit sh-credit" />}
      </div>
    </div>,
  );
}

/* ---------------- Shared bits ---------------- */

function TopBar({ title, onBack, children }: { title?: string; onBack?: () => void; children?: ReactNode }) {
  const stars = useSchool((s) => totalStars(s.stars));
  const tickets = useQuiz((s) => s.tickets);
  return (
    <header className="sh-top">
      {onBack ? (
        <button type="button" className="sh-back" onClick={onBack} aria-label="Back">
          <ArrowLeft className="size-5" aria-hidden />
        </button>
      ) : (
        <img className="sh-logo" src="/icons/school-brand-v4-192.png" alt="" width={192} height={192} />
      )}
      <p className="sh-top-title">{title ?? "School at Home"}</p>
      {children}
      <SoundButton className="sh-back sh-sound" />
      <span className="sh-chip" aria-label={`${stars} stars`}>
        <Star className="size-4 sh-star-ico" aria-hidden /> {stars}
      </span>
      <span className="sh-chip" aria-label={`${tickets} game tickets`}>
        <Ticket className="size-4" aria-hidden /> {tickets}
      </span>
    </header>
  );
}

function StarRow({ n, size = "sm" }: { n: number; size?: "sm" | "lg" }) {
  return (
    <span className={`sh-stars sh-stars-${size}`} aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} className={i < n ? "on" : ""} aria-hidden style={{ animationDelay: `${0.25 + i * 0.3}s` }} />
      ))}
    </span>
  );
}

function Speak({ text, label = "Read to me", slow }: { text: string; label?: string; slow?: boolean }) {
  if (!canSpeak()) return null;
  return (
    <button type="button" className="sh-speak" onClick={() => speak(text, { slow })}>
      <Volume2 className="size-5" aria-hidden /> {label}
    </button>
  );
}

/** Every word can be tapped to hear it: a help for children who get stuck on one word. */
function TapWords({ text }: { text: string }) {
  if (!canSpeak()) return <>{text}</>;
  return (
    <>
      {text.split(/(\s+)/).map((w, i) =>
        /\s+/.test(w) || !/[A-Za-z0-9]/.test(w) ? (
          <span key={i}>{w}</span>
        ) : (
          <button key={i} type="button" className="sh-word" onClick={() => speak(w.replace(/[^A-Za-z0-9'₦,.-]/g, "").replace(/[.,]$/, ""), { slow: true })}>
            {w}
          </button>
        ),
      )}
    </>
  );
}

/* ---------------- Welcome & class picker ---------------- */

function Welcome() {
  const setName = useSchool((s) => s.setName);
  const profiles = useSchool((s) => s.profiles);
  const others = Object.keys(profiles);
  const [n, setN] = useState("");
  const cancel = () => {
    const st = useSchool.getState();
    const blankId = st.id;
    const tix = st.switchTo(others[0]!, 0);
    useQuiz.setState({ tickets: tix });
    useSchool.getState().removeChild(blankId);
  };
  return (
    <div className="sh-page sh-welcome">
      {others.length > 0 && (
        <button type="button" className="sh-back sh-back-game" onClick={cancel}>
          <ArrowLeft className="size-5" aria-hidden /> Cancel
        </button>
      )}
      <div className="sh-welcome-art" aria-hidden>
        <HeroArt />
      </div>
      <LanguageButton className="sh-welcome-lang" />
      <h1 className="sh-title">School at Home</h1>
      <InstallBanner />
      <p className="sh-lead">Lessons for every week of the school year, from Pre-nursery to Year 5.</p>
      <label className="sh-field">
        <span>{others.length ? "What is this child's first name?" : "What is your first name?"}</span>
        <input value={n} onChange={(e: ChangeEvent<HTMLInputElement>) => setN(e.target.value)} placeholder="e.g. Amina" maxLength={24} autoComplete="given-name" />
      </label>
      <ClassPicker embedded onDone={() => setName(n || "Friend")} />
      <PvCredit className="app-footer-credit sh-credit" />
    </div>
  );
}

function ClassPicker({ embedded, onDone, onBack }: { embedded?: boolean; onDone: () => void; onBack?: () => void }) {
  const level = useSchool((s) => s.level);
  const setLevel = useSchool((s) => s.setLevel);
  return (
    <section className={embedded ? "sh-classes-embedded" : ""}>
      {!embedded && <TopBar title="Choose your class" onBack={onBack} />}
      <h2 className="sh-h2">{embedded ? "Which class are you in?" : "Choose your class"}</h2>
      <div className="sh-class-grid">
        {LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            className={`sh-class sh-tone-${["berry", "sky", "leaf", "mango"][i % 4]}${level === l.id ? " is-on" : ""}`}
            onClick={() => {
              setLevel(l.id);
              onDone();
            }}
          >
            <b>{l.name}</b>
            <small>{l.note}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Home: the house ---------------- */

function todaysLesson(level: LevelId) {
  const subs = subjectsFor(level);
  const day = Math.floor(Date.now() / 864e5);
  const stars = useSchool.getState().stars;
  for (let k = 0; k < subs.length; k++) {
    const s = subs[(day + k) % subs.length]!;
    const next = allLessons(level, s.id).find((l) => !stars[l.key]);
    if (next) return { s, ...next };
  }
  const s = subs[day % subs.length]!;
  return { s, ...allLessons(level, s.id)[0]! };
}


/** A heading with an arrow that opens to show what's inside, so screens stay short. */
function Fold({ title, icon, note, open = false, className = "", children }: { title: string; icon?: ReactNode; note?: ReactNode; open?: boolean; className?: string; children: ReactNode }) {
  return (
    <details className={`sh-fold ${className}`} open={open}>
      <summary>
        {icon && (
          <span className="sh-fold-ico" aria-hidden>
            {icon}
          </span>
        )}
        <span className="sh-fold-t">
          {title}
          {note != null && <small>{note}</small>}
        </span>
        <ChevronDown className="sh-fold-arrow" aria-hidden />
      </summary>
      <div className="sh-fold-body">{children}</div>
    </details>
  );
}

type NavItem = { k: string; label: string; icon: ReactNode; to: View; note?: string };

/** Everything a child can open, shared by the menu and the home screen's Explore section. */
function useNavItems(level: LevelId | null): NavItem[] {
  const today = useMemo(() => (level ? todaysLesson(level) : null), [level]);
  return [
    { k: "home", label: "Home", icon: <House aria-hidden />, to: { k: "home" } },
    ...(today ? [{ k: "subject", label: "Lessons", icon: <BookOpen aria-hidden />, to: { k: "subject", s: today.s.id } as View }] : []),
    { k: "wonders", label: "Did you know?", icon: <Sparkles aria-hidden />, to: { k: "wonders" }, note: "Amazing facts" },
    { k: "sayit", label: "Say it right", icon: <Mic aria-hidden />, to: { k: "sayit" }, note: "Practise sounds" },
    ...(level && (levelOf(level)?.g ?? 0) >= 2 ? [{ k: "tables", label: "Times tables", icon: <Grid3x3 aria-hidden />, to: { k: "tables" } as View, note: "Learn your tables" }] : []),
    { k: "stories", label: "Bedtime stories", icon: <MoonStar aria-hidden />, to: { k: "stories" } as View, note: "Read and listen" },
    { k: "trace", label: "Handwriting", icon: <PenLine aria-hidden />, to: { k: "trace" } as View, note: "Letters and joins" },
    { k: "speak", label: "Speak Up Stage", icon: <Megaphone aria-hidden />, to: { k: "speak" } as View, note: "Be a brave speaker" },
    { k: "charm", label: "Charm School", icon: <Crown aria-hidden />, to: { k: "charm" } as View, note: "Good manners" },
    { k: "play", label: "Play Yard", icon: <Gamepad2 aria-hidden />, to: { k: "play" }, note: "Games with tickets" },
    { k: "stickers", label: "Achievements", icon: <Trophy aria-hidden />, to: { k: "stickers" }, note: "Stickers and certificates" },
    { k: "parents", label: "My Progress", icon: <TrendingUp aria-hidden />, to: { k: "parents" } },
    { k: "settings", label: "Settings", icon: <Cog aria-hidden />, to: { k: "settings" } },
  ];
}

/** The menu: a side bar on wide screens, a slide-out drawer on phones. */
function SideNav({ view, go, open, onClose, onHelp }: { view: View; go: (v: View) => void; open: boolean; onClose: () => void; onHelp: () => void }) {
  const level = useSchool((s) => s.level);
  const items = useNavItems(level);
  return (
    <>
      {open && <button type="button" className="sx-scrim" aria-label="Close menu" onClick={onClose} />}
      <nav className={`sx-nav${open ? " is-open" : ""}`} aria-label="Menu">
        <div className="sx-brand">
          <img className="sx-word" src="/art/school/wordmark.png" alt="School @ Home" width={900} height={300} />
          <button type="button" className="sx-nav-close" onClick={onClose} aria-label="Close menu">
            <X aria-hidden />
          </button>
        </div>
        <ul>
          {items.map((it) => (
            <li key={it.k}>
              <button
                type="button"
                className={view.k === it.k ? "is-on" : ""}
                aria-current={view.k === it.k ? "page" : undefined}
                onClick={() => {
                  go(it.to);
                  onClose();
                }}
              >
                {it.icon}
                {it.label}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => {
                onClose();
                onHelp();
              }}
            >
              <CircleHelp aria-hidden />
              Help
            </button>
          </li>
        </ul>
        <LanguageButton className="sx-nav-lang" />
        <p className="sx-nav-sub">My tools</p>
        <div className="sx-tools">
          <button
            type="button"
            className="sx-tool is-calc"
            onClick={() => {
              onClose();
              openTool("calc");
            }}
          >
            <Calculator aria-hidden />
            <span>Calculator</span>
          </button>
          <button
            type="button"
            className="sx-tool is-cal"
            onClick={() => {
              onClose();
              openTool("cal");
            }}
          >
            <CalendarDays aria-hidden />
            <span>Calendar</span>
          </button>
        </div>
        <div className="sx-nav-share">
          <GrownUpsButton onOpen={onClose} />
          <ShareQuizyButton />
          <LegalLink className="sx-nav-legal" />
        </div>
      </nav>
    </>
  );
}

const TONE_OF: Record<SubjectId, string> = { english: "coral", maths: "blue", science: "teal", social: "amber" };

function Home({ name, level, go, onHelp, onMenu }: { name: string; level: LevelId; go: (v: View) => void; onHelp: () => void; onMenu: () => void }) {
  const owner = useQuiz((s) => s.role === "owner");
  const tickets = useQuiz((s) => s.tickets);
  const stars = useSchool((s) => s.stars);
  const saidDay = useSchool((s) => s.saidDay);
  const days = useSchool((s) => s.days);
  const kids = useSchool((s) => Object.keys(s.profiles).length + 1);
  const [notes, setNotes] = useState(0);
  const [noteTip, setNoteTip] = useState(false);
  const subs = subjectsFor(level);
  const today = useMemo(() => todaysLesson(level), [level, stars]);
  const lv = levelOf(level)!;
  const done = todayCount(days);
  const finished = lessonsDone(stars);
  const jl = journeyLevel(finished);
  const nextLevel = JOURNEY[jl + 1];
  const termWeeks = weeksOf(level, today.s.id, today.t);
  const termGot = termWeeks.filter((_, i) => stars[lessonKey(level, today.s.id, today.t, i)]).length;
  const pct = Math.round((termGot / Math.max(1, termWeeks.length)) * 100);
  const openToday = () => go({ k: "lesson", s: today.s.id, t: today.t, i: today.i });
  const goals = [
    { t: "Finish a lesson", sub: today.w.t, ok: done >= 1, icon: <Photo n="books" size={96} />, act: openToday },
    { t: "Practise Say it right", sub: "Say five words out loud", ok: isToday(saidDay), icon: <Photo n="mic" size={96} />, act: () => go({ k: "sayit" }) },
    { t: `Finish ${DAILY_GOAL} lessons`, sub: `${Math.min(done, DAILY_GOAL)} of ${DAILY_GOAL} lessons today`, ok: done >= DAILY_GOAL, icon: <Photo n="pencils" size={96} />, act: () => go({ k: "subject", s: today.s.id, t: today.t }) },
  ];
  const goalsDone = goals.filter((g) => g.ok).length;
  const now = new Date();
  const lang = useLang();
  const dateLine = now.toLocaleDateString(dateLocale(lang), { weekday: "long", day: "numeric", month: "long" });
  const ring = `${(goalsDone / goals.length) * 360}deg`;
  const onBell = () => {
    if (notes > 0) document.getElementById("sx-inbox")?.scrollIntoView({ behavior: "smooth", block: "center" });
    else {
      setNoteTip(true);
      window.setTimeout(() => setNoteTip(false), 2600);
    }
  };
  return (
    <div className="sx-home">
      <header className="sx-top">
        <button type="button" className="sx-icon sx-menu-btn hx-menu-btn" onClick={onMenu} aria-label="Open menu">
          <Menu aria-hidden />
        </button>
        <span className="sx-top-brand">
          <img className="sx-word" src="/art/school/wordmark.png" alt="School @ Home" width={900} height={300} />
        </span>
        <span className="sx-top-gap" />
        <DateChip />
        <SoundButton className="sx-icon" />
        <span className="sx-bell-wrap">
          <button type="button" className="sx-icon" onClick={onBell} aria-label={notes > 0 ? `${notes} new messages` : "Messages"}>
            <Bell aria-hidden />
            {notes > 0 && <i className="sx-badge">{notes}</i>}
          </button>
          {noteTip && (
            <span className="sx-tip" role="status">
              No new messages
            </span>
          )}
        </span>
        <button type="button" className="sx-kid hx-kid" onClick={() => go({ k: "children" })} aria-label={kids > 1 ? "Switch child" : "Add a child"}>
          <span className="sx-avatar" aria-hidden>
            {(name || "F").slice(0, 1).toUpperCase()}
          </span>
          <span className="sx-kid-name">{name || "Friend"}</span>
          <ChevronDown aria-hidden />
        </button>
      </header>
      <InstallBanner />

      <div className="sx-grid">
        <section className="sx-welcome" aria-labelledby="sx-hello">
          <div className="sx-welcome-text">
            <p className="sx-date">{dateLine}</p>
            <h1 id="sx-hello">
              {greeting()}, {name || "friend"}!
            </h1>
            <p className="sx-welcome-lead">{done > 0 ? `You've finished ${done} ${done === 1 ? "lesson" : "lessons"} today. Keep going!` : "Ready to learn something new today?"}</p>
            <button type="button" className="sx-class hx-class" onClick={() => go({ k: "classes" })}>
              <GraduationCap aria-hidden />
              <span>
                <small>My class</small>
                <b>{lv.name}</b>
              </span>
              <em>Change</em>
            </button>
            <dl className="sx-stats">
              <div>
                <dt>Stars</dt>
                <dd>
                  <Star className="sx-stat-star" aria-hidden /> {totalStars(stars)}
                </dd>
              </div>
              <div>
                <dt>Tickets</dt>
                <dd>
                  <Ticket aria-hidden /> {tickets}
                </dd>
              </div>
              <div>
                <dt>Lessons</dt>
                <dd>
                  <Check aria-hidden /> {finished}
                </dd>
              </div>
            </dl>
          </div>
          <HeroArt className="sx-hero-art" />
        </section>

        <section className="sx-card sx-plan" aria-labelledby="sx-plan-h">
          <div className="sx-plan-head">
            <span className="sx-ring" style={{ "--p": ring } as CSSProperties} aria-hidden>
              <b>{goalsDone}</b>
              <small>/{goals.length}</small>
            </span>
            <span>
              <h2 id="sx-plan-h">Today's learning plan</h2>
              <small>{goalsDone === goals.length ? "All done. Brilliant work today!" : `${goalsDone} done, ${goals.length - goalsDone} to go`}</small>
            </span>
          </div>
          <ul className="sx-plan-list">
            {goals.map((g) => (
              <li key={g.t}>
                <button type="button" className={g.ok ? "is-ok" : ""} onClick={g.act}>
                  <span className="sx-plan-ico" aria-hidden>
                    {g.ok ? <Check /> : g.icon}
                  </span>
                  <span className="sx-plan-text">
                    <b>{g.t}</b>
                    <small>{g.sub}</small>
                  </span>
                  <span className="sr-only">{g.ok ? "(done)" : "(to do)"}</span>
                  <ChevronRight className="sx-chev" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="sx-card sx-continue" aria-labelledby="sx-cont-h">
          <div className="sx-sec-head">
            <h2 id="sx-cont-h">Continue learning</h2>
          </div>
          <div className={`sx-cont sx-tone-${TONE_OF[today.s.id]}`}>
            <span className="sx-cont-art">
              <SubjectArt s={today.s.id} />
            </span>
            <span className="sx-cont-main">
              <span className="sx-chip">{today.s.name}</span>
              <b>{today.w.t}</b>
              <small>
                {`${TERM_NAMES[today.t]}, week ${today.i + 1}`}
              </small>
              <span className="sx-bar" aria-label={`${pct}% of this term done`}>
                <i style={{ width: `${pct}%` }} />
              </span>
              <small className="sx-bar-note">{`${pct}% of this term done`}</small>
            </span>
            <button type="button" className="sx-btn sx-btn-primary" onClick={openToday}>
              <Play aria-hidden /> {stars[today.key] ? "Practise" : "Continue"}
            </button>
          </div>
        </section>

        <section className="sx-subjects" aria-labelledby="sx-subj-h">
          <div className="sx-sec-head">
            <h2 id="sx-subj-h">My subjects</h2>
            <small>{lv.name}</small>
          </div>
          <div className="sx-subj-grid" role="list">
            {subs.map((s) => {
              const all = allLessons(level, s.id);
              const got = all.filter((l) => stars[l.key]).length;
              const next = all.find((l) => !stars[l.key]);
              return (
                <button key={s.id} type="button" role="listitem" className={`sx-subj sx-tone-${TONE_OF[s.id]}`} onClick={() => go({ k: "subject", s: s.id })}>
                  <span className="sx-subj-art">
                    <SubjectArt s={s.id} />
                  </span>
                  <span className="sx-subj-body">
                    <b>{s.name}</b>
                    <small className="sx-subj-next">{next ? `Next: ${next.w.t}` : "Every lesson done!"}</small>
                    <span className="sx-bar" aria-label={`${got} of ${all.length} lessons done`}>
                      <i style={{ width: `${(got / Math.max(1, all.length)) * 100}%` }} />
                    </span>
                    <small>{`${got} of ${all.length} lessons`}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="sx-card sx-journey" aria-labelledby="sx-jour-h">
          <div className="sx-sec-head">
            <h2 id="sx-jour-h">My learning journey</h2>
          </div>
          <div className="sx-jour-now">
            <span className="sx-jour-badge" aria-hidden>
              <Photo n="trophies" size={120} />
            </span>
            <span>
              <small>{`Level ${jl + 1}`}</small>
              <b>{JOURNEY[jl]!.name}</b>
            </span>
          </div>
          {nextLevel ? (
            <>
              <span className="sx-bar sx-bar-amber" aria-label={`${finished} of ${nextLevel.at} lessons to the next level`}>
                <i style={{ width: `${Math.min(100, ((finished - JOURNEY[jl]!.at) / Math.max(1, nextLevel.at - JOURNEY[jl]!.at)) * 100)}%` }} />
              </span>
              <small className="sx-bar-note">
                {`${nextLevel.at - finished} more ${nextLevel.at - finished === 1 ? "lesson" : "lessons"} to become a ${nextLevel.name}`}
              </small>
            </>
          ) : (
            <small className="sx-bar-note">You reached the top level. Amazing!</small>
          )}
          <ol className="sx-jour-steps">
            {JOURNEY.map((j, i) => (
              <li key={j.name} className={i < jl ? "is-done" : i === jl ? "is-now" : "is-locked"}>
                <span className="sx-step" aria-hidden>
                  {i < jl ? <Check /> : i === jl ? <Star /> : <Lock />}
                </span>
                <span>
                  <b>{j.name}</b>
                  <small>{i === jl ? "You are here" : i > jl ? `After ${j.at} lessons` : "Done"}</small>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section id="sx-inbox" className="sx-inbox" aria-label="Messages">
          <Inbox onCount={setNotes} />
          {owner && (
            <button type="button" className="sx-btn sx-btn-ghost sx-wide" onClick={() => useQuiz.setState({ screen: "command" })}>
              <Shield aria-hidden /> Command Center
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Subject map ---------------- */

function SubjectMap({ level, s, t0, go }: { level: LevelId; s: SubjectId; t0?: Term; go: (v: View) => void }) {
  const sub = subjectOf(level, s);
  const stars = useSchool((st) => st.stars);
  const [t, setT] = useState<Term>(t0 ?? "1");
  const weeks = weeksOf(level, s, t);
  const firstOpen = weeks.findIndex((_, i) => !stars[lessonKey(level, s, t, i)]);
  return (
    <>
      <TopBar title={sub.name} onBack={() => go({ k: "home" })} />
      <div className={`sh-room-head sh-tone-${sub.tone}`}>
        <span aria-hidden>{sub.icon}</span>
        <div>
          <p className="sh-room-name">{sub.room}</p>
          <p className="sh-room-sub">
            {levelOf(level)!.name} · {totalStars(stars, `${level}.${s}.`)} stars
          </p>
        </div>
      </div>
      <div className="sh-terms" role="tablist">
        {(["1", "2", "3"] as Term[]).map((x) => {
          const ws = weeksOf(level, s, x);
          const n = ws.filter((_, i) => stars[lessonKey(level, s, x, i)]).length;
          return (
            <button key={x} type="button" role="tab" aria-selected={t === x} className={t === x ? "is-on" : ""} onClick={() => setT(x)}>
              {TERM_NAMES[x]}
              <small>{n === ws.length && n ? "✓ All done" : `${n} of ${ws.length}`}</small>
            </button>
          );
        })}
      </div>
      <ol className="sh-path">
        {weeks.map((w, i) => {
          const k = lessonKey(level, s, t, i);
          const got = stars[k] ?? 0;
          return (
            <li key={k} className={`${w.b ? "is-boss" : ""}${i === firstOpen ? " is-next" : ""}${got ? " is-done" : ""}`}>
              <button type="button" onClick={() => go({ k: "lesson", s, t, i })}>
                <span className="sh-step">{w.b ? "🏆" : i + 1}</span>
                <span className="sh-step-text">
                  <b>{w.b ? "Term challenge" : w.t}</b>
                  <small>{w.b ? `Everything from ${TERM_NAMES[t].toLowerCase()}` : `Week ${i + 1}`}</small>
                </span>
                {got ? <StarRow n={got} /> : i === firstOpen ? <span className="sh-next-tag">Next</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------------- Lesson card ---------------- */

function LessonCard({ level, s, t, i, go }: { level: LevelId; s: SubjectId; t: Term; i: number; go: (v: View) => void }) {
  const sub = subjectOf(level, s);
  const w = weeksOf(level, s, t)[i]!;
  const nursery = isNursery(level) || level === "n2";
  const best = useSchool((st) => st.stars[lessonKey(level, s, t, i)] ?? 0);
  const content = useMemo(() => lessonContent(level, s, t, i), [level, s, t, i]);
  const termTopics = w.b ? weeksOf(level, s, t).filter((x) => !x.b).map((x) => x.t) : [];
  const readAll = w.b
    ? `Term challenge! Twelve questions from everything you learnt in the ${TERM_NAMES[t].toLowerCase()}. You have three hearts.`
    : [w.t, content.note ?? "", ...content.learn, ...content.examples.map((e) => `Example: ${e.q} The answer is ${e.opts[e.a]}. ${e.exp ?? ""}`), ...content.facts.map((f) => `${f.q} ${f.a}.`)].join(" ");
  return (
    <>
      <TopBar title={sub.name} onBack={() => go({ k: "subject", s, t })} />
      <article className={`sh-lesson sh-tone-${sub.tone}`}>
        <p className="sh-lesson-week">
          {TERM_NAMES[t]} · {w.b ? "Term challenge" : `Week ${i + 1}`}
        </p>
        <h1 className="sh-lesson-title">
          <TapWords text={w.b ? `${TERM_NAMES[t]} challenge` : w.t} />
        </h1>
        <div className="sh-lesson-actions sh-lesson-top">
          <Speak text={readAll} label="Read the lesson to me" />
        </div>

        {w.b ? (
          <>
            <p className="sh-lesson-sub">This challenge mixes questions from:</p>
            <ul className="sh-lesson-list">
              {termTopics.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {(content.note || content.learn.length > 0) && (
              <Fold className="sh-learn" title="Let's learn" icon="📘" note="Read this first">
                {content.note && (
                  <p>
                    <TapWords text={content.note} />
                  </p>
                )}
                {content.learn.map((x) => (
                  <p key={x}>
                    <TapWords text={x} />
                  </p>
                ))}
              </Fold>
            )}
            {content.examples.length > 0 && (
              <Fold className="sh-examples" title="Examples" icon="✏️" note={`${content.examples.length} worked example${content.examples.length === 1 ? "" : "s"}`}>
                {content.examples.map((e, k) => (
                  <div key={k} className="sh-example">
                    {e.show && <p className={`sh-example-show${e.show.length > 60 ? " is-passage" : ""}`}>{e.show}</p>}
                    <p className="sh-example-q">
                      <TapWords text={e.q} />
                    </p>
                    <p className="sh-example-a">
                      Answer: <b>{e.opts[e.a]}</b>
                    </p>
                    {e.exp && <p className="sh-example-why">{e.exp}</p>}
                  </div>
                ))}
              </Fold>
            )}
            {content.facts.length > 0 && (
              <Fold className="sh-examples" title="Remember" icon="💡" note={`${content.facts.length} key fact${content.facts.length === 1 ? "" : "s"}`}>
                {content.facts.map((f) => (
                  <div key={f.q} className="sh-example">
                    <p className="sh-example-q">
                      <TapWords text={f.q} />
                    </p>
                    <p className="sh-example-a">
                      <b>{f.a}</b>
                    </p>
                  </div>
                ))}
              </Fold>
            )}
            {w.c.length > 0 && (
              <Fold className="sh-objectives" title="What you will learn" icon="🎯" note={`${w.c.length} goal${w.c.length === 1 ? "" : "s"} for this week`}>
                <ul className="sh-lesson-list">
                  {w.c.map((c) => (
                    <li key={c}>
                      <TapWords text={c} />
                    </li>
                  ))}
                </ul>
              </Fold>
            )}
          </>
        )}

        <p className="sh-lesson-rule">
          <Heart className="size-4" aria-hidden /> {`${w.b ? "12" : "8"} questions · 3 hearts · up to 3 stars`}
        </p>
        {best > 0 && (
          <p className="sh-lesson-best">
            Your best: <StarRow n={best} />
          </p>
        )}
        <div className="sh-lesson-actions">
          <button type="button" className="sh-cta" onClick={() => go({ k: "quiz", s, t, i, run: Date.now() })}>
            {best ? "Play again" : "Start the questions"}
          </button>
        </div>
        {nursery && <p className="sh-grownup">Grown-ups: read the lesson together first (or tap 🔊), then let your child answer.</p>}
        {!w.b && <LearnMore level={level} s={s} topic={w.t} onApp={(to) => go({ k: to })} />}
      </article>
    </>
  );
}

/* ---------------- Quiz ---------------- */

function Quiz({ level, s, t, i, go, backTick }: { level: LevelId; s: SubjectId; t: Term; i: number; go: (v: View) => void; backTick: number }) {
  // Curiosity Corner stays hidden while a lesson's questions are being answered.
  useEffect(() => {
    document.documentElement.dataset.busy = "1";
    return () => {
      delete document.documentElement.dataset.busy;
    };
  }, []);
  const [missed, setMissed] = useState<Missed[]>([]);
  const [confirm, setConfirm] = useState(false);
  const firstTick = useRef(backTick);
  useEffect(() => {
    if (backTick !== firstTick.current) setConfirm(true);
  }, [backTick]);
  const [qs] = useState<SQ[]>(() => buildQuiz(level, s, t, i));
  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [autoRead, setAutoRead] = useState(() => isNursery(level));
  const record = useSchool((st) => st.record);
  const calcOpen = useTools((st) => st.open === "calc");
  // Close the calculator when the lesson ends.
  useEffect(() => () => useTools.getState().set(null), []);
  const sub = subjectOf(level, s);
  const q = qs[idx];
  const readQ = (x: SQ) => speak(`${x.q} ${x.opts.map((o, j) => `${"ABCD"[j]}: ${o}`).join(". ")}`);

  useEffect(() => {
    if (autoRead && q) readQ(q);
  }, [idx, autoRead]);

  if (!q) {
    return (
      <>
        <TopBar title={sub.name} onBack={() => go({ k: "subject", s, t })} />
        <p className="sh-empty">Questions for this lesson are on the way. Try another week.</p>
      </>
    );
  }

  const finish = (c: number, l: number) => {
    const st = starsFor(c, qs.length, l);
    notePlay();
    const before = new Set(currentStickers(level).filter((x) => x.got).map((x) => x.id));
    const newStars = st ? record(lessonKey(level, s, t, i), st) : 0;
    const tickets = st ? 1 + newStars : 0;
    if (tickets) useQuiz.setState((x) => ({ tickets: x.tickets + tickets }));
    const fresh = currentStickers(level).filter((x) => x.got && !before.has(x.id)).map((x) => x.id);
    go({ k: "result", s, t, i, correct: c, total: qs.length, lives: l, newStars, tickets, missed, fresh });
  };

  const choose = (j: number) => {
    if (picked !== null) return;
    setPicked(j);
    stopSpeaking();
    if (j === q.a) {
      setCorrect((c) => c + 1);
      playSound("correct");
    } else {
      setLives((l) => l - 1);
      setMissed((m) => [...m, { q: q.q, show: q.show, picked: q.opts[j]!, right: q.opts[q.a]!, exp: q.exp }]);
      playSound("wrong");
    }
  };
  const next = () => {
    if (lives <= 0 || idx + 1 >= qs.length) return finish(correct, lives);
    playSound("next");
    setPicked(null);
    setIdx(idx + 1);
  };

  const right = picked !== null && picked === q.a;
  const calcOk = calcHelps(level, s, q.q, q.show);
  return (
    <div className={`sh-quiz sh-tone-${sub.tone}`}>
      <header className="sh-quiz-top">
        <button type="button" className="sh-back" onClick={() => (idx === 0 && picked === null ? go({ k: "lesson", s, t, i }) : setConfirm(true))} aria-label="Stop">
          <X className="size-5" aria-hidden />
        </button>
        <div className="sh-dots" aria-label={`Question ${idx + 1} of ${qs.length}`}>
          {qs.map((_, j) => (
            <i key={j} className={j < idx ? "done" : j === idx ? "now" : ""} />
          ))}
        </div>
        <span className="sh-hearts" aria-label={`${lives} hearts left`}>
          {[0, 1, 2].map((h) => (
            <Heart key={h} className={h < lives ? "on" : ""} aria-hidden />
          ))}
        </span>
      </header>

      <section className="sh-qcard">
        {q.show && <div className={`sh-show${q.show.length > 60 ? " is-passage" : ""}`}>{q.show.length > 60 ? <TapWords text={q.show} /> : q.show}</div>}
        <h2 className="sh-q">
          <TapWords text={q.q} />
        </h2>
        {(canSpeak() || calcOk) && (
          <div className="sh-q-tools">
            {canSpeak() && (
              <>
                <button type="button" className="sh-speak" onClick={() => readQ(q)}>
                  <Volume2 className="size-5" aria-hidden /> Read it to me
                </button>
                <label className="sh-auto">
                  <input type="checkbox" checked={autoRead} onChange={(e: ChangeEvent<HTMLInputElement>) => setAutoRead(e.target.checked)} /> Always read
                </label>
              </>
            )}
            {calcOk && (
              <button type="button" className={`sh-calc-chip${calcOpen ? " is-on" : ""}`} onClick={() => (calcOpen ? useTools.getState().set(null) : openTool("calc"))} aria-pressed={calcOpen}>
                <Calculator className="size-5" aria-hidden /> {calcOpen ? "Hide calculator" : "Use the calculator"}
              </button>
            )}
          </div>
        )}
        <div className={`sh-opts${q.opts.some((o) => o.length > 24) ? " is-long" : ""}`}>
          {q.opts.map((o, j) => {
            const state = picked === null ? "" : j === q.a ? " is-right" : j === picked ? " is-wrong" : " is-dim";
            return (
              <button key={j} type="button" className={`sh-opt${state}`} onClick={() => choose(j)} disabled={picked !== null}>
                <span className="sh-opt-l">{"ABCD"[j]}</span>
                <span>{o}</span>
              </button>
            );
          })}
        </div>
      </section>

      {picked !== null && (
        <div className={`sh-feedback ${right ? "is-right" : "is-wrong"}`} role="status">
          <p className="sh-fb-head">{right ? pick(["Well done!", "Correct!", "Brilliant!", "You got it!"]) : lives <= 0 ? "Out of hearts" : "Not quite"}</p>
          {!right && <p>The answer is: <b>{q.opts[q.a]}</b></p>}
          {q.exp && <p className="sh-fb-exp">{q.exp}</p>}
          <button type="button" className="sh-cta" onClick={next} autoFocus>
            {lives <= 0 ? "See how I did" : idx + 1 >= qs.length ? "Finish" : "Next"}
          </button>
        </div>
      )}
      {confirm && (
        <div className="sh-help" role="dialog" aria-modal="true" aria-label="Stop this lesson?">
          <div className="sh-help-card sh-confirm">
            <h2>Stop this lesson?</h2>
            <p>Your answers so far won't be saved.</p>
            <button type="button" className="sh-cta sh-wide" onClick={() => setConfirm(false)} autoFocus>
              Keep going
            </button>
            <button type="button" className="sh-ghost sh-wide" onClick={() => go({ k: "lesson", s, t, i })}>
              Stop the lesson
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]!;

/** Same as useStickers, for use outside render (before and after saving a result). */
function currentStickers(level: LevelId) {
  const st = useSchool.getState();
  let termsDone = 0;
  let tried = 0;
  for (const sub of subjectsFor(level)) {
    if (Object.keys(st.stars).some((k) => k.startsWith(`${level}.${sub.id}.`))) tried++;
    for (const t of ["1", "2", "3"] as Term[]) {
      const ws = weeksOf(level, sub.id, t);
      if (ws.length && ws.every((_, i) => st.stars[lessonKey(level, sub.id, t, i)])) termsDone++;
    }
  }
  return stickers(st, termsDone, tried);
}

/** One short burst of paper for a perfect lesson. */
function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 28 }, (_, k) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        color: ["#e8456b", "#2f8fe0", "#2fa36b", "#f5a623", "#5b5fd6"][k % 5],
        rot: Math.random() * 360,
      })),
    [],
  );
  return (
    <div className="sh-confetti" aria-hidden>
      {bits.map((b, k) => (
        <i key={k} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, background: b.color, transform: `rotate(${b.rot}deg)` }} />
      ))}
    </div>
  );
}

/* ---------------- Result ---------------- */

function Result({ level, s, t, i, correct, total, lives, newStars, tickets, missed, fresh, go }: Extract<View, { k: "result" }> & { level: LevelId; go: (v: View) => void }) {
  const all = useStickers(level);
  const won = all.filter((x) => fresh.includes(x.id));
  const done = useSchool((x) => todayCount(x.days));
  const st = starsFor(correct, total, lives);
  const weeks = weeksOf(level, s, t);
  const nextI = i + 1 < weeks.length ? i + 1 : null;
  const nextT = nextI === null && t !== "3" ? (String(Number(t) + 1) as Term) : null;
  const msg = st === 3 ? "Perfect! You are a star." : st === 2 ? "Great work!" : st === 1 ? "Good try! Play again for more stars." : "You ran out of hearts. Read the lesson again and have another go.";
  useEffect(() => {
    playSound(st === 3 ? "bigWin" : st ? "win" : "wrong");
    // New stickers get their own sparkle once the win has started.
    const t = won.length ? window.setTimeout(() => playSound("badge"), 1400) : 0;
    speak(`${correct} out of ${total}. ${msg}`);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <>
      <TopBar title={st ? "Lesson done" : "Out of hearts"} onBack={() => go({ k: "subject", s, t })} />
      <section className={`sh-result${st ? "" : " is-fail"}`}>
        {st === 3 && <Confetti />}
        <StarRow n={st} size="lg" />
        <p className="sh-result-score">
          {correct} out of {total}
        </p>
        <p className="sh-result-msg">{msg}</p>
        {tickets > 0 && (
          <p className="sh-result-tix">
            <Ticket className="size-5" aria-hidden /> +{tickets} game ticket{tickets > 1 ? "s" : ""}
            {newStars > 0 ? ` (${newStars} new star${newStars > 1 ? "s" : ""})` : ""}
          </p>
        )}
        {won.map((x) => (
          <p key={x.id} className="sh-result-sticker">
            <span aria-hidden>{x.icon}</span> New sticker: <b>{x.name}</b>
          </p>
        ))}
        {st > 0 && done === DAILY_GOAL && <p className="sh-result-goal">🎯 You reached today's goal of {DAILY_GOAL} lessons!</p>}
        <div className="sh-result-actions">
          {st > 0 && nextI !== null && (
            <button type="button" className="sh-cta" onClick={() => go({ k: "lesson", s, t, i: nextI })}>
              Next lesson
            </button>
          )}
          {st > 0 && nextT && (
            <button type="button" className="sh-cta" onClick={() => go({ k: "subject", s, t: nextT })}>
              On to {TERM_NAMES[nextT].toLowerCase()}
            </button>
          )}
          {st === 0 && (
            <button type="button" className="sh-cta" onClick={() => go({ k: "lesson", s, t, i })}>
              Read the lesson again
            </button>
          )}
          <button type="button" className="sh-ghost" onClick={() => go({ k: "quiz", s, t, i, run: Date.now() })}>
            <RotateCcw className="size-4" aria-hidden /> Try again
          </button>
          {tickets > 0 && (
            <button type="button" className="sh-ghost" onClick={() => go({ k: "play" })}>
              🛝 Play Yard
            </button>
          )}
        </div>
        {missed.length > 0 && (
          <section className="sh-review">
            <h2>Let's look again</h2>
            {missed.map((m, k) => (
              <div key={k} className="sh-review-item">
                {m.show && m.show.length <= 60 && <p className="sh-review-show">{m.show}</p>}
                <p className="sh-review-q">
                  <TapWords text={m.q} />
                </p>
                <p className="sh-review-no">
                  <X className="size-4" aria-hidden /> You chose: {m.picked}
                </p>
                <p className="sh-review-yes">
                  <Star className="size-4" aria-hidden /> Right answer: <b>{m.right}</b>
                </p>
                {m.exp && <p className="sh-review-why">{m.exp}</p>}
              </div>
            ))}
          </section>
        )}
        {weeks[i] && !weeks[i]!.b && <LearnMore level={level} s={s} topic={weeks[i]!.t} onApp={(to) => go({ k: to })} />}
        {st > 0 && <QuickFeedback context={`school:${level}.${s}.${t}.${i}`} />}
      </section>
    </>
  );
}

/* ---------------- Say it right ---------------- */

function SayIt({ level, g0, go }: { level: LevelId; g0?: string; go: (v: View) => void }) {
  const g = levelOf(level)!.g;
  const groups = SAY_GROUPS.filter((x) => (x.minG ?? -9) <= g);
  const [gid, setGid] = useState(g0 ?? groups[0]!.id);
  const group = groups.find((x) => x.id === gid) ?? groups[0]!;
  const [wi, setWi] = useState(0);
  const word = group.words[wi % group.words.length]!;
  const [mic, setMic] = useState<"idle" | "listening" | "yes" | "no" | "none">("idle");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const saidWord = useSchool((s) => s.saidWord);
  const saidMap = useSchool((s) => s.said);
  const said = saidMap ?? NO_WORDS;
  const plain = sayPlain(word.w);
  const parts = sayParts(word.w);
  useEffect(() => {
    setMic("idle");
    speak(plain);
  }, [gid, wi]);

  const tryMic = async () => {
    setMic("listening");
    stopSpeaking();
    const r = await listenFor(plain);
    setHeard(r.heard);
    setMic(r.result);
    if (r.result === "yes") {
      sfx.word();
      saidWord(plain);
    }
  };

  return (
    <>
      <TopBar title="Say it right" onBack={() => go({ k: "home" })} />
      <p className="sh-say-intro">Listen, clap the beats, then say the word out loud.</p>
      <div className="sh-say-groups" role="tablist">
        {groups.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={x.id === gid} className={x.id === gid ? "is-on" : ""} onClick={() => { setGid(x.id); setWi(0); }}>
            {x.name}
            <small>
              {x.words.filter((w) => said[sayPlain(w.w)]).length}/{x.words.length}
            </small>
          </button>
        ))}
      </div>
      <p className="sh-say-note">{group.note}</p>

      <section className="sh-say-card">
        <p className="sh-say-count">
          Word {(wi % group.words.length) + 1} of {group.words.length}
          {said[plain] ? " · ✓ practised" : ""}
        </p>
        <WordDisplay word={word} />
        {parts.length > 1 && (
          <p className="sh-say-beats">
            {parts.length} beats · say <b>{parts.find(isStressed)?.toLowerCase()}</b> loudest
          </p>
        )}
        {word.silent && (
          <p className="sh-say-beats">
            The <b>{word.silent}</b> is silent
          </p>
        )}
        <div className="sh-say-actions">
          <button type="button" className="sh-speak big" onClick={() => speak(plain)}>
            <Volume2 className="size-6" aria-hidden /> Hear it
          </button>
          <button type="button" className="sh-speak big" onClick={() => (parts.length > 1 && !group.whole ? speakSyllables(parts, plain) : speak(plain, { slow: true }))}>
            🐢 Slowly
          </button>
          {canListen() ? (
            <button type="button" className={`sh-mic${mic === "listening" ? " is-live" : ""}`} onClick={tryMic} disabled={mic === "listening"}>
              <Mic className="size-6" aria-hidden /> {mic === "listening" ? "Listening…" : "Now you say it"}
            </button>
          ) : (
            <button type="button" className="sh-mic" onClick={() => { saidWord(plain); sfx.word(); setMic("yes"); }}>
              <Mic className="size-6" aria-hidden /> I said it!
            </button>
          )}
        </div>
        {mic === "yes" && <p className="sh-say-ok">Well said! ⭐</p>}
        {mic === "no" && (
          <p className="sh-say-try">
            I heard “{heard}”. Listen again and try once more.
          </p>
        )}
        {mic === "none" && <p className="sh-say-try">I didn't hear you. Tap the microphone and speak clearly.</p>}
        <div className="sh-say-nav">
          <button type="button" className="sh-ghost" onClick={() => setWi((wi + group.words.length - 1) % group.words.length)}>
            Back
          </button>
          <button type="button" className="sh-cta" onClick={() => setWi(wi + 1)}>
            Next word
          </button>
        </div>
      </section>

      <form
        className="sh-type"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (typed.trim()) speak(typed.trim(), { slow: true });
        }}
      >
        <label htmlFor="sh-type">Stuck on a word? Type it and I'll say it.</label>
        <div>
          <input id="sh-type" value={typed} onChange={(e: ChangeEvent<HTMLInputElement>) => setTyped(e.target.value)} placeholder="Type a word or sentence" />
          <button type="submit" className="sh-cta">
            <Volume2 className="size-5" aria-hidden /> Say
          </button>
        </div>
      </form>
    </>
  );
}

function WordDisplay({ word }: { word: SayWord }) {
  const parts = sayParts(word.w);
  const multi = parts.length > 1;
  return (
    <p className="sh-say-word" aria-label={sayPlain(word.w)}>
      {parts.map((p, i) => {
        const text = i === 0 && sayPlain(word.w)[0] === sayPlain(word.w)[0]!.toUpperCase() ? p[0] + p.slice(1).toLowerCase() : p.toLowerCase();
        const letters = word.silent
          ? text.split("").map((ch, k) => (
              <span key={k} className={ch === word.silent && !silentSeen(parts, i, k, word.silent) ? "is-silent" : ""}>
                {ch}
              </span>
            ))
          : text;
        return (
          <span key={i} className={`sh-syl${multi && isStressed(p) ? " is-stress" : ""}`}>
            {letters}
            {i < parts.length - 1 && <span className="sh-syl-dot">·</span>}
          </span>
        );
      })}
    </p>
  );
}
/** Mark only the first occurrence of the silent letter. */
function silentSeen(parts: string[], pi: number, ci: number, letter: string) {
  const flat = parts.map((p) => p.toLowerCase()).join("");
  const pos = parts.slice(0, pi).join("").length + ci;
  return flat.indexOf(letter) !== pos;
}

/* ---------------- Play yard ---------------- */

function PlayYard({ go }: { go: (v: View) => void }) {
  const tickets = useQuiz((s) => s.tickets);
  const open = (id: GameId) => {
    playSound("newLand");
    useQuiz.setState({ screen: id as never });
  };
  return (
    <>
      <TopBar title="Play Yard" onBack={() => go({ k: "home" })} />
      <section className="sh-yard-head">
        <p className="sh-yard-count">
          <Ticket className="size-6" aria-hidden /> {tickets} ticket{tickets === 1 ? "" : "s"}
        </p>
        <p className="sh-yard-note">Each game costs one ticket. Finish a lesson to earn tickets: 1 for finishing, plus 1 for every new star.</p>
      </section>
      <div className="sh-games">
        {GAMES.map((g) => (
          <button key={g.id} type="button" className="sh-game" onClick={() => open(g.id)} disabled={tickets <= 0}>
            <img src={g.art} alt="" loading="lazy" />
            <b>{g.name}</b>
            <small>{g.note}</small>
          </button>
        ))}
      </div>
      {tickets <= 0 && (
        <button type="button" className="sh-cta sh-wide" onClick={() => go({ k: "home" })}>
          Do a lesson to earn tickets
        </button>
      )}
    </>
  );
}

/* ---------------- Parents ---------------- */

function Parents({ level, go }: { level: LevelId; go: (v: View) => void }) {
  const name = useSchool((s) => s.name);
  const stars = useSchool((s) => s.stars);
  const days = useSchool((s) => s.days);
  const streak = useSchool((s) => s.streak);
  const said = useSchool((s) => s.wordsSaid);
  const week = weekLessons(days);
  const lv = levelOf(level)!;
  const url = typeof location !== "undefined" ? location.origin : "";
  const text = `${name || "My child"} finished ${week} lesson${week === 1 ? "" : "s"} on School at Home this week and has ${totalStars(stars)} stars! 🌟 Free lessons for every week of the term, Pre-nursery to Year 5, with read-aloud and fun games. ${url}`;
  const share = async () => {
    const nav = navigator as Navigator & { share?: (d: { text: string; url?: string }) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ text });
        return;
      } catch {
        /* cancelled: fall through to WhatsApp */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <>
      <TopBar title="My Progress" onBack={() => go({ k: "home" })} />
      <section className="sh-parents">
        <h1 className="sh-h2">
          {name || "Learner"} · {lv.name}
        </h1>
        <dl className="sh-stats">
          <div>
            <dt>Lessons this week</dt>
            <dd>{week}</dd>
          </div>
          <div>
            <dt>Stars</dt>
            <dd>{totalStars(stars)}</dd>
          </div>
          <div>
            <dt>Days in a row</dt>
            <dd>{streak}</dd>
          </div>
          <div>
            <dt>Words said</dt>
            <dd>{said}</dd>
          </div>
        </dl>
        <WeeklyReport level={level} />
        <Fold title="Subjects" icon="📚" note="Lessons done in each subject">
        <ul className="sh-subj-progress">
          {subjectsFor(level).map((s) => {
            const all = allLessons(level, s.id);
            const got = all.filter((l) => stars[l.key]).length;
            return (
              <li key={s.id}>
                <span>
                  {s.icon} {s.name}
                </span>
                <span className="sh-window-bar">
                  <i style={{ width: `${(got / Math.max(1, all.length)) * 100}%` }} />
                </span>
                <small>
                  {got}/{all.length}
                </small>
              </li>
            );
          })}
        </ul>
        <button type="button" className="sh-cta sh-wide" onClick={share}>
          <Share2 className="size-5" aria-hidden /> Share progress on WhatsApp
        </button>
        </Fold>
        <Fold title="Tips for grown-ups" icon="💬" note="Getting the best from School at Home">
        <div className="sh-tips">
          <ul>
            <li>Fifteen minutes a day works better than two hours once a week.</li>
            <li>Lessons follow the Nigerian curriculum, week by week, for all three terms.</li>
            <li>Every word on the screen can be tapped to hear it, and 🔊 reads the whole question.</li>
            <li>Games cost tickets, and tickets come from lessons, so learning comes first.</li>
            <li>Little ones learn best with a grown-up beside them.</li>
          </ul>
          <p className="sh-tip-note">Progress is saved on this phone. With a free account it is also saved online, so it follows your child to another phone.</p>
        </div>
        </Fold>
        <Fold title="Achievements" icon="🏅" note="Stickers collected">
          <StickerBook level={level} />
        </Fold>
        <Fold title="Settings" icon="⚙️" note="Sound, reading voice and children">
          <Settings go={go} />
        </Fold>
        <Fold title="Save progress online" icon="☁️" note="Free account">
          <Account />
        </Fold>
        <Fold title="Install and share" icon="📲" note="Add to your phone, tell a friend">
          <InstallBanner always />
          <ShareQuizyButton variant="card" title="Share School at Home" />
        </Fold>
        <Fold title="Send us feedback" icon="✉️">
          <QuickFeedback context="school:parents" />
        </Fold>
        <button type="button" className="sh-ghost sh-wide" onClick={() => go({ k: "classes" })}>
          Change class
        </button>
      </section>
    </>
  );
}

/* ---------------- Account ---------------- */

function Account() {
  const { user, pending } = useQuizSession();
  if (pending) return null;
  return (
    <div className="sh-account">
      <UserRound className="size-6" aria-hidden />
      {user ? (
        <div>
          <b>Progress saved online</b>
          <p>Signed in as {user.email}. Stars and lessons follow this account to any phone.</p>
          <button type="button" className="sh-link" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      ) : (
        <div>
          <b>Save progress online</b>
          <p>Create a free account so your child's stars and lessons are kept safe, even on another phone.</p>
          <a className="sh-cta sh-account-btn" href="/login">
            Sign in or create an account
          </a>
        </div>
      )}
    </div>
  );
}

/* ---------------- Help ---------------- */

const HELP: [string, string][] = [
  ["Learning time", "Everyone gets free learning time: 30 minutes a day and 2 hours a week on each phone or tablet. Only time spent using the app counts. When it runs out, it comes back at midnight (or on Monday for the week). A learning pass gives a child 2 hours a day and 10 hours a week in their class. See it in Settings → Learning time."],
  ["How do lessons work?", "Pick a subject from the house, then a term and a week. Read what the lesson is about, then answer 8 questions. You have 3 hearts: a wrong answer loses one. The last lesson of each term is a Term challenge with 12 questions from the whole term."],
  ["Stars and tickets", "Get almost everything right for 3 stars. Finishing a lesson gives 1 game ticket, plus 1 for every new star. Spend tickets on the games in the Play Yard."],
  ["Help with reading", "Tap 🔊 Read it to me to hear the question and the answers. You can also tap any single word to hear just that word. For Pre-nursery and Nursery 1, questions are read aloud by themselves."],
  ["Say it right", "The green door is the pronunciation corner. Hear a word, hear it slowly beat by beat, then say it into the microphone. On some phones the microphone check isn't available; tap I said it! instead."],
  ["Which class should I choose?", "Choose the class the learner is in now. Lessons follow the Nigerian curriculum week by week for First, Second and Third term. You can change class any time from My Progress."],
  ["Saving progress", "Progress is kept on this phone. To keep it safe and use it on another phone, you can create a free account from My Progress."],
  ["Install it like an app", "On Android, tap Add School at Home to this device when you see it, or use the browser menu and choose Add to Home screen. On iPhone, tap Share, then Add to Home Screen."],
];

function SchoolHelp({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="sh-help" role="dialog" aria-modal="true" aria-label="Help">
      <div className="sh-help-card">
        <div className="sh-help-top">
          <h2>How School at Home works</h2>
          <button type="button" className="sh-back" onClick={onClose} aria-label="Close help">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <ul>
          {HELP.map(([q, a], i) => (
            <li key={q}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {q}
              </button>
              {open === i && <p>{a}</p>}
            </li>
          ))}
        </ul>
        <a className="sh-help-wa" href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
          <MessageCircle className="size-5" aria-hidden /> Need help? Chat with us on WhatsApp
        </a>
        <QuickFeedback context="school:help" />
      </div>
    </div>
  );
}

/* ---------------- Opening screen ---------------- */

/** Show the approved School splash while the app hydrates, then finish the bar and enter. */
function SchoolGate({ ready, onEnter }: { ready: boolean; onEnter: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [complete, setComplete] = useState(false);
  const leaveStarted = useRef(false);
  const mountedAt = useRef(Date.now());
  const leave = useCallback(() => {
    if (!ready || leaveStarted.current) return;
    leaveStarted.current = true;
    playSound("newLand");
    setLeaving(true);
    window.setTimeout(onEnter, 380);
  }, [onEnter, ready]);
  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, 2900 - (Date.now() - (mountedAt.current ?? Date.now())));
    let leaveTimer: number | undefined;
    const completeTimer = window.setTimeout(() => {
      setComplete(true);
      leaveTimer = window.setTimeout(leave, 250);
    }, wait);
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && ready) leave();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(completeTimer);
      if (leaveTimer !== undefined) window.clearTimeout(leaveTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [leave, ready]);
  return (
    <button type="button" className={`sh-gate${complete ? " is-ready" : ""}${leaving ? " is-leaving" : ""}`} onClick={leave} aria-label={ready ? "School at Home is ready. Tap to enter" : "School at Home is loading"}>
      <span className="sg-sky" aria-hidden="true">
        <span className="sg-sun" />
        <span className="sg-cloud sg-c1" />
        <span className="sg-cloud sg-c2" />
        <span className="sg-hill" />
      </span>
      <span className="sg-main" aria-hidden="true">
        <img className="sg-word" src="/art/school/wordmark.png" alt="" width={900} height={300} />
        <span className="sg-motto">
          <b>Education is power</b>
        </span>
        <span className="sg-bar"><span className="sh-gate-progress-fill" /></span>
      </span>
      <span className="sg-credit" aria-hidden="true">A product of Promise Visuals</span>
    </button>
  );
}

/* ---------------- Stickers, settings and children ---------------- */

function StickerBook({ level }: { level: LevelId }) {
  const all = useStickers(level);
  return (
    <ul className="sh-stickers">
      {all.map((x) => (
        <li key={x.id} className={x.got ? "is-got" : ""}>
          <span aria-hidden>{x.got ? x.icon : "🔒"}</span>
          <b>{x.name}</b>
          <small>{x.how}</small>
        </li>
      ))}
    </ul>
  );
}

function Settings({ go }: { go: (v: View) => void }) {
  const sound = useSchool((s) => s.sound);
  const slow = useSchool((s) => s.slowVoice);
  const setSound = useSchool((s) => s.setSound);
  const setSlow = useSchool((s) => s.setSlowVoice);
  return (
    <div className="sh-settings">
      <label>
        <input
          type="checkbox"
          checked={sound && !getSoundSettings().muted}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setSound(e.target.checked);
            setSoundSettings({ muted: !e.target.checked });
          }}
        />
        <span>
          <b>Music and sounds</b>
          <small>Music, dings for right answers and game sounds. Use the music button at the top to change the volume.</small>
        </span>
      </label>
      <label>
        <input type="checkbox" checked={slow} onChange={(e: ChangeEvent<HTMLInputElement>) => setSlow(e.target.checked)} />
        <span>
          <b>Slower reading voice</b>
          <small>For young children and new readers</small>
        </span>
      </label>
      <LanguageButton className="sh-settings-lang" />
      <button type="button" className="sh-ghost sh-wide" onClick={() => go({ k: "children" })}>
        <Users className="size-4" aria-hidden /> Children on this phone
      </button>
    </div>
  );
}

function Children({ go }: { go: (v: View) => void }) {
  const st = useSchool();
  const kids = family(st);
  const [removing, setRemoving] = useState<string | null>(null);
  const switchTo = (id: string) => {
    const tix = useSchool.getState().switchTo(id, useQuiz.getState().tickets);
    useQuiz.setState({ tickets: tix });
    go({ k: "home" });
  };
  const add = () => {
    useSchool.getState().addChild(useQuiz.getState().tickets);
    useQuiz.setState({ tickets: 0 });
    go({ k: "home" });
  };
  return (
    <>
      <TopBar title="Who's learning?" onBack={() => go({ k: "home" })} />
      <p className="sh-say-intro">Each child has their own class, stars, stickers and tickets.</p>
      <ul className="sh-kids">
        {kids.map((k) => (
          <li key={k.id} className={k.active ? "is-on" : ""}>
            <button type="button" className="sh-kid" onClick={() => (k.active ? go({ k: "home" }) : switchTo(k.id))}>
              <span className="sh-kid-face" aria-hidden>
                {(k.name || "?").slice(0, 1).toUpperCase()}
              </span>
              <span className="sh-kid-text">
                <b>{k.name || "New child"}</b>
                <small>
                  {levelOf(k.level)?.name ?? "No class yet"} · {totalStars(k.stars)} stars
                </small>
              </span>
              <span className="sh-kid-tag">{k.active ? "Learning now" : "Switch"}</span>
            </button>
            {!k.active && (
              <button type="button" className="sh-kid-remove" onClick={() => setRemoving(k.id)} aria-label={`Remove ${k.name}`}>
                <X className="size-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
      {kids.length < 6 && (
        <button type="button" className="sh-cta sh-wide" onClick={add}>
          <Plus className="size-5" aria-hidden /> Add a child
        </button>
      )}
      {removing && (
        <div className="sh-help" role="dialog" aria-modal="true" aria-label="Remove child">
          <div className="sh-help-card sh-confirm">
            <h2>Remove {st.profiles[removing]?.name || "this child"}?</h2>
            <p>Their stars and stickers on this phone will be deleted.</p>
            <button type="button" className="sh-cta sh-wide" onClick={() => setRemoving(null)} autoFocus>
              Keep them
            </button>
            <button
              type="button"
              className="sh-ghost sh-wide"
              onClick={() => {
                st.removeChild(removing);
                setRemoving(null);
              }}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </>
  );
}
