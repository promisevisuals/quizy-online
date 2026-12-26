import { useCallback, useEffect, useRef, useState } from "react";
import { SoundButton } from "@/components/SoundButton";
import { play as playSound } from "@/lib/sound/engine";
import { useQuizSounds } from "@/lib/sound/useQuizSounds";
import { LegalLink } from "@/components/LegalNotice";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CircleHelp,
  Coins,
  Dices,
  Flame,
  Gamepad2,
  Heart,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Play as PlayIcon,
  Medal,
  Shield,
  Sparkles,
  Swords,
  Tent,
  Ticket,
  Trophy,
  UserRound,
  Volume2,
  VolumeX,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ShareQuizyButton } from "@/components/quiz/ShareQuizy";
import { acknowledgeMessage, listMessages, signOut, trackVisit, useQuizSession, type PublicFlags, type QuizMessage } from "@/lib/quiz/cloud";
import { startEngagement } from "@/lib/quiz/engage";
import {
  ADVANCED_MODES,
  BADGES,
  academySubjects,
  lands,
  speak,
  stopSpeak,
  todayKey,
  weekKey,
  type Age,
  type Difficulty,
  type PlayItem,
} from "@/lib/quiz/logic";
import { seasonTwoKey, seasonTwoPass, seasonTwoSeconds, useQuiz, type Round } from "@/lib/quiz/store";
import { JourneyMap, starsFor } from "@/components/quiz/Journey";
import { BattleRoom } from "@/components/quiz/BattleRoom";
import { CloudSync } from "@/components/quiz/CloudSync";
import { CommandCenter } from "@/components/quiz/CommandCenter";
import { HelpMap } from "@/components/quiz/HelpMap";
import { LabelLab } from "@/components/quiz/LabelLab";
import { MemoryMatch } from "@/components/quiz/MemoryMatch";
import { WonderWorld } from "@/components/quiz/WonderWorld";
import { LAND_LINKS } from "@/lib/quiz/landLinks";
import { SkillTrack } from "@/components/skills/SkillTrack";
import { SPEAK } from "@/lib/skills/speak";
import { CHARM } from "@/lib/skills/charm";
import { WORLD_PACKS } from "@/lib/quiz/wonders";
import { WordSnake } from "@/components/quiz/WordSnake";
import { Bricks } from "@/components/quiz/Bricks";
import { Whot } from "@/components/quiz/Whot";
import { Match3 } from "@/components/quiz/Match3";
import { Bounce } from "@/components/quiz/Bounce";
import { FUN_GAMES, gameAccess, passMark, passedLands } from "@/lib/quiz/unlocks";
import { Weekly } from "@/components/quiz/WeeklyChallenge";
import { QuickFeedback } from "@/components/quiz/QuickFeedback";
import { TopicPicker } from "@/components/quiz/TopicPicker";
import { topicsFor } from "@/lib/quiz/topics";
import { WHATSAPP_LINK } from "@/lib/quiz/contact";
import { APP, IS_KINGS, landArtFor } from "@/lib/app";

/** Screens where a child is answering: no moving creatures there, so nothing competes with the question. */
const QUIET_SCREENS = new Set(["play", "battle", "command", "certificate", "snake", "memory", "label", "bricks", "whot", "match", "bounce"]);

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AGES: { id: Age; label: string; note: string }[] = [
  { id: "young", label: APP.ages.young, note: APP.ages.youngNote },
  { id: "old", label: APP.ages.old, note: APP.ages.oldNote },
];

const LEVELS: { id: Difficulty; label: string; note: string }[] = [
  { id: "easy", label: "Easy", note: "Warm-up" },
  { id: "medium", label: "Medium", note: "Think it through" },
  { id: "difficult", label: "Difficult", note: "Challenge" },
  { id: "advanced", label: "Advanced", note: IS_KINGS ? "The hardest questions in the Book." : "Beast through Volcano — the harder add-on bank." },
];

const OPEN_FLAGS: PublicFlags = {
  maintenance: false,
  registrationsEnabled: true,
  featureBattle: true,
  featureDaily: true,
  featureAcademy: APP.academy,
  featureNews: true,
  featureSports: true,
  announcement: "",
  forceUpdate: false,
  minAppVersion: "",
};

export function QuizApp() {
  const screen = useQuiz((s) => s.screen);
  const round = useQuiz((s) => s.round);
  const [help, setHelp] = useState(false);
  // Opening: the Quizy card ("The trail is open"), then the app.
  const [gate, setGate] = useState<"card" | null>("card");
  const [flags, setFlags] = useState<PublicFlags>(OPEN_FLAGS);
  const onFlags = useCallback((next: PublicFlags) => setFlags(next), []);
  useQuizSounds();

  useEffect(() => {
    const t = window.setTimeout(() => {
      trackVisit();
      startEngagement();
    }, 800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const ready = useQuiz.persist.rehydrate();
    void Promise.resolve(ready).then(() => {
      const params = new URLSearchParams(window.location.search);
      const st = useQuiz.getState();
      // Returning explorers open straight onto their journey, not the name form.
      if (st.screen === "camp" && st.name.trim() && Object.keys(st.landDone).length > 0) st.go("map");
      if (params.has("room")) {
        useQuiz.getState().go("battle");
      } else if (params.has("weekly") && !useQuiz.getState().round) {
        // Friends arrive here from a shared score card.
        useQuiz.getState().go("weekly");
      }
    });
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = window.setTimeout(() => setGate(null), reduce ? 1600 : 3200);
    return () => window.clearTimeout(done);
  }, []);

  const playLand = screen === "play" && round?.mode === "land" && round.landId ? round.landId : "";
  const scene = screen === "play" ? biomeFor(playLand, round?.mode) : "";

  return (
    <main
      className={cn(
        "expedition-app qz-app min-h-screen text-fg",
        screen === "camp" && "is-camp",
        screen === "map" && "is-map",
        screen === "play" && "is-play",
      )}
      data-scene={scene || undefined}
    >
      {screen === "play" ? <PlayBackdrop scene={scene} /> : <div className="qz-world" aria-hidden="true" />}
      <CloudSync onFlags={onFlags} />
      {screen === "map" ? (
        <Trail flags={flags} onHelp={() => setHelp(true)} />
      ) : screen === "camp" ? (
        <Camp flags={flags} />
      ) : (
        <div className="app-shell mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
          {screen !== "play" && <ScreenBar onHelp={() => setHelp(true)} />}
          {flags.announcement && (
            <p className="qz-note mt-3 rounded-2xl border border-gold bg-surface px-4 py-3 text-sm font-bold">{flags.announcement}</p>
          )}
          {flags.maintenance && (
            <p className="qz-note mt-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
              The expedition is in maintenance. Practice on this device still works. Online rooms may be paused.
            </p>
          )}
          {flags.forceUpdate && (
            <p className="qz-note mt-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
              The expedition asked for version {flags.minAppVersion || "the current one"}. Update the installed app when
              you can. This page still opens.
            </p>
          )}
          <div key={`${screen}-${round?.index ?? "x"}-${round?.title ?? ""}`} className={cn("screen-in flex flex-1 flex-col", screen === "play" ? "mt-0" : "mt-4")}>
            {screen === "play" && <Play />}
            {screen === "shop" && <Shop />}
            {screen === "bonus" && <Bonus />}
            {screen === "break" && <Break />}
            {screen === "badges" && <Badges />}
            {screen === "daily" && <Daily />}
            {screen === "weekly" && <Weekly />}
            {screen === "board" && <Board />}
            {screen === "academy" && <Academy />}
            {screen === "summary" && <Summary />}
            {screen === "certificate" && <Certificate />}
            {screen === "battle" && <BattleRoom />}
            {screen === "command" && <CommandCenter />}
            {["snake", "memory", "label", "bricks", "whot", "match", "bounce"].includes(screen) && (
              <div data-sfx="off" style={{ display: "contents" }}>
                {screen === "snake" && <WordSnake />}
                {screen === "memory" && <MemoryMatch />}
                {screen === "label" && <LabelLab />}
                {screen === "bricks" && <Bricks />}
                {screen === "whot" && <Whot />}
                {screen === "match" && <Match3 />}
                {screen === "bounce" && <Bounce />}
              </div>
            )}
            {screen === "wonders" && <WonderWorld audiences={[{ id: "all", label: "All", packs: WORLD_PACKS }]} storageKey="quizy-wonders" onBack={() => useQuiz.getState().go("map")} />}
            {(screen === "speak" || screen === "charm") && (
              <SkillTrack
                key={screen}
                track={screen === "speak" ? SPEAK : CHARM}
                storageKey="quizy-skills"
                onBack={() => useQuiz.getState().go("map")}
                onEarn={(first, score) => {
                  if (first && score === 3) useQuiz.setState((x) => ({ tickets: x.tickets + 1 }));
                }}
              />
            )}
          </div>
          {screen !== "play" && <PvCredit className="app-footer-credit" />}
          {screen !== "play" && <LegalLink className="app-footer-legal" />}
        </div>
      )}
      {gate && (
        <TrailGate
          onEnter={() => {
            playSound("newLand");
            setGate(null);
          }}
        />
      )}
      {help && <HelpMap onClose={() => setHelp(false)} />}
    </main>
  );
}

type Scene = "ocean" | "space" | "savanna" | "lab" | "meadow" | "arena";

/** Each land plays in its own place: the sea for Ocean Deep, the stars for Space Station, and so on. */
function biomeFor(landId: string, mode?: string): Scene {
  if (mode && mode !== "land") return "meadow";
  if (landId === "ocean") return "ocean";
  if (landId === "space" || landId === "tech" || landId === "news") return "space";
  if (landId === "animal" || landId === "africa" || landId === "world") return "savanna";
  if (landId === "science" || landId === "body" || landId === "logic") return "lab";
  if (landId === "sports") return "arena";
  return "meadow";
}

function PlayBackdrop({ scene }: { scene: string }) {
  return (
    <div className={cn("qz-scene", `is-${scene}`)} aria-hidden="true">
      {scene === "ocean" && (
        <>
          <i className="qz-rays" />
          <i className="qz-bubble b1" />
          <i className="qz-bubble b2" />
          <i className="qz-bubble b3" />
          <svg className="qz-fish f1" viewBox="0 0 60 34"><path d="M8 17 Q24 0 44 12 L58 4 L54 17 L58 30 L44 22 Q24 34 8 17Z" fill="#ffb347" /><path d="M26 6 Q30 17 26 28" stroke="#fff" strokeWidth="3" fill="none" opacity=".8" /><circle cx="15" cy="15" r="2.6" fill="#2a1d10" /></svg>
          <svg className="qz-fish f2" viewBox="0 0 60 34"><path d="M8 17 Q24 0 44 12 L58 4 L54 17 L58 30 L44 22 Q24 34 8 17Z" fill="#ff7aa8" /><circle cx="15" cy="15" r="2.6" fill="#2a1d10" /></svg>
          <svg className="qz-floor" viewBox="0 0 400 160" preserveAspectRatio="none"><path d="M0 160 L0 120 Q60 100 120 118 T260 112 T400 120 L400 160Z" fill="#f1d9a0" /><g strokeLinecap="round" fill="none"><path d="M30 130 Q20 90 36 60 Q48 40 38 20" stroke="#2f8a55" strokeWidth="7" /><path d="M50 130 Q60 100 50 80" stroke="#3fa36a" strokeWidth="6" /><path d="M350 128 Q360 90 344 60" stroke="#2f8a55" strokeWidth="7" /><path d="M372 128 Q366 100 378 84" stroke="#3fa36a" strokeWidth="6" /></g></svg>
        </>
      )}
      {scene === "space" && (
        <>
          <i className="qz-stars" />
          <i className="qz-planet" />
          <svg className="qz-rocket" viewBox="0 0 40 70"><path d="M20 2 Q34 18 32 46 L8 46 Q6 18 20 2Z" fill="#fff" /><circle cx="20" cy="24" r="6" fill="#5ec8ff" stroke="#f07f2a" strokeWidth="3" /><path d="M8 38 L0 52 L8 48Z M32 38 L40 52 L32 48Z" fill="#f07f2a" /><path d="M12 46 Q20 70 28 46Z" fill="#ffc65a" /></svg>
        </>
      )}
      {scene === "savanna" && (
        <>
          <i className="qz-sun" />
          <svg className="qz-floor" viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 200 L0 90 Q120 50 240 86 T400 76 L400 200Z" fill="#e2ad45" /><path d="M0 200 L0 140 Q140 110 260 136 T400 130 L400 200Z" fill="#c98f33" /><g transform="translate(300 30)"><path d="M38 60 L40 24 M40 30 L26 18 M40 28 L56 16" stroke="#5b3a1c" strokeWidth="4" fill="none" strokeLinecap="round" /><ellipse cx="40" cy="14" rx="38" ry="9" fill="#4f7d2a" /></g><g transform="translate(30 56)"><path d="M14 40 L14 62 M20 42 L20 62 M30 42 L30 62 M36 40 L36 62" stroke="#a8692a" strokeWidth="3.5" strokeLinecap="round" /><ellipse cx="25" cy="40" rx="14" ry="7" fill="#e0a23f" /><path d="M34 38 L38 10" stroke="#e0a23f" strokeWidth="6" strokeLinecap="round" /><ellipse cx="40" cy="8" rx="5" ry="3.5" fill="#e0a23f" /></g></svg>
        </>
      )}
      {(scene === "meadow" || scene === "lab" || scene === "arena") && (
        <>
          <i className="qz-cloud c1" />
          <i className="qz-cloud c2" />
          <svg className="qz-floor" viewBox="0 0 400 180" preserveAspectRatio="none"><path d="M0 180 L0 80 Q110 40 220 74 T400 60 L400 180Z" fill={scene === "lab" ? "#9fc6b8" : scene === "arena" ? "#79b04a" : "#9cc44f"} /><path d="M0 180 L0 128 Q130 100 250 124 T400 118 L400 180Z" fill={scene === "lab" ? "#7aa898" : scene === "arena" ? "#5e9636" : "#77a83c"} /></svg>
        </>
      )}
    </div>
  );
}

function TrailDrift() {
  return (
    <div className="trail-drift" aria-hidden="true">
      <span className="lantern-glow" />
      <i className="leaf l1" />
      <i className="leaf l2" />
      <i className="leaf l3" />
      <i className="leaf l4" />
    </div>
  );
}

function TrailGate({ onEnter }: { onEnter: () => void }) {
  return (
    <button type="button" className="trail-gate qz-gate" onClick={onEnter} aria-label={`${APP.name} is opening. Tap to enter`}>
      <span className="qz-gate-sky" aria-hidden="true">
        <i className="qz-gate-sun" />
        <i className="qz-cloud c1" />
        <i className="qz-cloud c2" />
        <img src="/art/horizon.jpg" alt="" className="qz-gate-land" />
      </span>
      <span className="qz-gate-card">
        <span className="qz-gate-medal">
          <img src={APP.mark} alt="" />
        </span>
        <span className="qz-gate-name">{APP.name}</span>
        <span className="qz-gate-tag">{APP.tagline}</span>
        <span className="qz-gate-path" aria-hidden="true">
          <i /><i /><i /><i /><i />
        </span>
        <span className="qz-gate-tap">{APP.gateNote}</span>
      </span>
      <PvCredit className="qz-gate-credit" />
    </button>
  );
}

export function PvCredit({ className = "" }: { className?: string }) {
  return (
    <span className={cn("pv-credit", className)}>
      <span>A product of</span>
      <strong>PROMISEVISUALS</strong>
    </span>
  );
}

const SCREEN_TITLES: Partial<Record<string, string>> = {
  shop: "Camp shop",
  bonus: "Bonus question",
  break: "Round complete",
  badges: "Badges",
  daily: "Daily challenge",
  weekly: "Weekly challenge",
  board: "Leaderboard",
  academy: "Academy",
  summary: "Result",
  certificate: "Certificate",
  battle: "Play online",
  command: "Command Center",
  snake: "Word Snake",
  memory: "Memory Match",
  label: "Label Lab",
  bricks: "Brick Drop",
  whot: "WHOT!",
  match: "Dannyland",
  bounce: "Bouncy Ball",
};

/** The bar on every inner screen: back to the journey, the screen's name, and the explorer's lives, coins and streak. */
function ScreenBar({ onHelp }: { onHelp: () => void }) {
  const screen = useQuiz((s) => s.screen);
  const lives = useQuiz((s) => s.lives);
  const coins = useQuiz((s) => s.coins);
  const streak = useQuiz((s) => s.streak);
  const shopForced = useQuiz((s) => s.shopForced);
  const park = useQuiz((s) => s.park);
  const go = useQuiz((s) => s.go);
  return (
    <header className="sb">
      {!shopForced && (
        <button type="button" className="sb-back" onClick={() => park("map")} aria-label="Back to my journey">
          <ArrowLeft aria-hidden />
        </button>
      )}
      <span className="sb-title">
        <img src={APP.mark} alt="" />
        <b>{SCREEN_TITLES[screen] ?? APP.name}</b>
      </span>
      <span className="jr-chips">
        <button type="button" className="jr-chip" onClick={() => go("shop")} aria-label={`${lives} lives`}>
          <Heart className="is-heart" aria-hidden />
          {lives}
        </button>
        <button type="button" className="jr-chip" onClick={() => go("shop")} aria-label={`${coins} coins`}>
          <Coins className="is-coin" aria-hidden />
          {coins}
        </button>
        <span className="jr-chip is-wide" aria-label={`Streak ${streak}`}>
          <Flame className="is-flame" aria-hidden />
          {streak}
        </span>
      </span>
      <SoundButton className="jr-help" />
      <button type="button" className="jr-help" onClick={onHelp} aria-label="Help: how to play">
        ?
      </button>
    </header>
  );
}

function TopBar({ onHelp }: { onHelp: () => void }) {
  const screen = useQuiz((s) => s.screen);
  const name = useQuiz((s) => s.name);
  const role = useQuiz((s) => s.role);
  const voiceOn = useQuiz((s) => s.voiceOn);
  const toggleVoice = useQuiz((s) => s.toggleVoice);
  const park = useQuiz((s) => s.park);
  const go = useQuiz((s) => s.go);
  const shopForced = useQuiz((s) => s.shopForced);
  const onTrail = screen !== "camp";

  return (
    <header className="trail-bar flex flex-nowrap items-center justify-between gap-2">
      <button type="button" className="flex shrink-0 items-center gap-3" onClick={() => park(name ? "map" : "camp")}>
        <span className="logo-plate">
          <img src={APP.mark} alt="" />
        </span>
        <span className="text-left">
          <span className="block font-display text-xl font-semibold leading-none">{APP.name}</span>
          <span className="hidden text-sm text-muted sm:block">{APP.tagline}</span>
        </span>
      </button>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
        {role === "owner" && (
          <button
            type="button"
            onClick={() => go("command")}
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-gold px-3 text-sm font-extrabold text-gold"
          >
            <Shield className="size-4" aria-hidden />
            Command
          </button>
        )}
        {onTrail && !shopForced && (
          <button
            type="button"
            onClick={() => park(screen === "map" ? "camp" : "map")}
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {screen === "map" ? (IS_KINGS ? "Home" : "Camp") : IS_KINGS ? "Sections" : "Trail"}
          </button>
        )}
        <button
          type="button"
          onClick={onHelp}
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-line"
          aria-label="Help map"
        >
          <CircleHelp className="size-5" />
        </button>
        <ShareQuizyButton />
        <SoundButton className="inline-flex size-11 items-center justify-center rounded-2xl border border-line" />
        <button
          type="button"
          aria-pressed={voiceOn}
          onClick={() => {
            if (voiceOn) stopSpeak();
            toggleVoice();
          }}
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-line"
          aria-label={voiceOn ? "Turn voice off" : "Turn voice on"}
        >
          {voiceOn ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
        </button>
        <AccountChip />
      </div>
    </header>
  );
}

export function AccountChip() {
  const { user, pending } = useQuizSession();
  const [busy, setBusy] = useState(false);
  if (pending) return null;
  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex min-h-11 items-center rounded-2xl bg-primary px-3 text-sm font-extrabold text-primary-fg"
      >
        Sign in
      </Link>
    );
  }
  const label = user.email ?? "Account";
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        signOut()
          .catch(() => {})
          .finally(() => setBusy(false));
      }}
      className="inline-flex min-h-11 max-w-44 items-center truncate rounded-2xl border border-line px-3 text-sm font-extrabold"
      title={`Sign out of this ${APP.name} account`}
    >
      {busy ? "Signing out" : label}
    </button>
  );
}

function ResumeCard() {
  const round = useQuiz((s) => s.round);
  const shopForced = useQuiz((s) => s.shopForced);
  const go = useQuiz((s) => s.go);
  const abandon = useQuiz((s) => s.abandon);
  if (!round) return null;
  return (
    <div className="mt-4 rounded-card border border-gold bg-surface p-4">
      <p className="text-sm font-extrabold uppercase tracking-widest text-gold">Still open</p>
      <p className="mt-1 font-display text-2xl font-semibold">{round.title}</p>
      <p className="text-muted">
        Question {round.index + 1} of {round.items.length}. Leave or refresh and this question stays.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => go(shopForced ? "shop" : "play")}
          className="min-h-11 rounded-2xl bg-primary px-4 font-extrabold text-primary-fg"
        >
          Open this question
        </button>
        <button type="button" onClick={abandon} className="min-h-11 rounded-2xl border border-line px-4 font-extrabold">
          Stop this round
        </button>
      </div>
    </div>
  );
}

export function Inbox({ onCount }: { onCount?: (n: number) => void } = {}) {
  const { user } = useQuizSession();
  const [rows, setRows] = useState<QuizMessage[]>([]);
  useEffect(() => onCount?.(user ? rows.length : 0), [rows.length, user, onCount]);
  useEffect(() => {
    if (!user) {
      setRows([]);
      return;
    }
    listMessages(user.id)
      .then((notes) => setRows(notes.slice(0, 2)))
      .catch(() => setRows([]));
  }, [user?.id]);
  if (!user || rows.length === 0) return null;
  return (
    <div className="mt-4 space-y-2">
      {rows.map((row) => (
        <article key={row.id} className="rounded-2xl border border-gold bg-surface px-4 py-3">
          <p className="text-sm font-extrabold uppercase tracking-widest text-gold">{row.subject}</p>
          <p className="mt-1 text-sm leading-relaxed">{row.message}</p>
          <button
            type="button"
            onClick={() => {
              acknowledgeMessage(row.id)
                .then(() => setRows((current) => current.filter((item) => item.id !== row.id)))
                .catch(() => {});
            }}
            className="mt-2 text-sm font-extrabold text-muted"
          >
            Read
          </button>
        </article>
      ))}
    </div>
  );
}

export function InstallButton() {
  const [prompt, setPrompt] = useState<(Event & { prompt: () => Promise<void> }) | null>(null);
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as Event & { prompt: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  if (!prompt) return null;
  return (
    <button
      type="button"
      onClick={() => {
        void prompt.prompt();
        setPrompt(null);
      }}
      className="mt-4 inline-flex min-h-11 items-center rounded-2xl border border-line px-4 font-extrabold"
    >
      Add {APP.name} to this device
    </button>
  );
}

function Stats() {
  const lives = useQuiz((s) => s.lives);
  const coins = useQuiz((s) => s.coins);
  const streak = useQuiz((s) => s.streak);
  const hints = useQuiz((s) => s.hints);
  const screen = useQuiz((s) => s.screen);
  const round = useQuiz((s) => s.round);
  const go = useQuiz((s) => s.go);
  const useHint = useQuiz((s) => s.useHint);

  const pills: { label: string; value: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: "Lives", value: String(lives), icon: Heart, onClick: () => go("shop") },
    { label: "Coins", value: String(coins), icon: Coins, onClick: () => go("shop") },
    { label: "Streak", value: String(streak), icon: Flame, onClick: () => go("badges") },
    {
      label: "Hints",
      value: String(hints),
      icon: Lightbulb,
      onClick: () => {
        if (screen === "play" && round && round.mode !== "battle" && round.mode !== "daily" && round.mode !== "weekly") useHint();
        else go("shop");
      },
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {pills.map((pill) => (
        <button
          key={pill.label}
          type="button"
          onClick={pill.onClick}
          className="stat-pill rounded-2xl border border-line px-2 py-2 text-left"
        >
          <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-muted">
            <pill.icon className="size-3.5 text-gold" aria-hidden />
            {pill.label}
          </span>
          <span className="mt-1 block font-display text-xl font-semibold leading-none">{pill.value}</span>
        </button>
      ))}
    </div>
  );
}

function Camp({ flags }: { flags: PublicFlags }) {
  const name = useQuiz((s) => s.name);
  const age = useQuiz((s) => s.age);
  const difficulty = useQuiz((s) => s.difficulty);
  const challenge = useQuiz((s) => s.challenge);
  const round = useQuiz((s) => s.round);
  const setName = useQuiz((s) => s.setName);
  const setAge = useQuiz((s) => s.setAge);
  const setDifficulty = useQuiz((s) => s.setDifficulty);
  const setChallenge = useQuiz((s) => s.setChallenge);
  const begin = useQuiz((s) => s.begin);
  const totalStars = useQuiz((s) => s.totalStars);
  const landDone = useQuiz((s) => s.landDone);
  const ticked = lands.filter((land) => landDone[land.id]).length;
  const { level } = useLevel();
  // A returning explorer sees a welcome card first; the settings open on request.
  const [editing, setEditing] = useState(!name.trim());
  const returning = !!name.trim() && !editing;
  const tones = ["is-sun", "is-sky", "is-leaf", "is-ember"];

  return (
    <div className="cp">
      <div className="cp-scene" aria-hidden="true">
        <img src="/art/horizon.jpg" alt="" />
      </div>
      <div className="cp-inner">
        <header className="cp-brand">
          <span className="cp-logo">
            <img src={APP.mark} alt="" />
          </span>
          <span>
            <b>{APP.name}</b>
            <small>{APP.tagline}</small>
          </span>
        </header>

        {returning ? (
          <section className="cp-card cp-welcome">
            <p className="cp-kicker">Welcome back</p>
            <h1 className="cp-title">{name}!</h1>
            <div className="cp-stats">
              <span><b>{level}</b><small>Level</small></span>
              <span><b>{totalStars}</b><small>Stars</small></span>
              <span><b>{ticked}/{lands.length}</b><small>{APP.landsWord} ticked</small></span>
            </div>
            <button type="button" className="cp-go" onClick={begin}>
              {round ? "Finish my round" : "Continue my journey"}
              <PlayIcon aria-hidden />
            </button>
            <button type="button" className="cp-link" onClick={() => setEditing(true)}>
              Change name, age or difficulty
            </button>
          </section>
        ) : (
          <form
            className="cp-card"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              begin();
            }}
          >
            <h1 className="cp-title">{name.trim() ? "Your explorer" : "Hello, explorer!"}</h1>
            <p className="cp-lede">Three quick choices and your journey begins.</p>

            <label className="cp-step" htmlFor="explorer">
              <span className="cp-num">1</span> What's your name?
            </label>
            <input
              id="explorer"
              value={name}
              maxLength={24}
              autoComplete="given-name"
              onChange={(event) => setName(event.target.value)}
              placeholder="Type your name"
              className="cp-input"
            />

            <p className="cp-step">
              <span className="cp-num">2</span> How old are you?
            </p>
            <div className="cp-ages">
              {AGES.map((item, i) => (
                <button key={item.id} type="button" aria-pressed={age === item.id} onClick={() => setAge(item.id)} className={cn("cp-age", i ? "is-old" : "is-young")}>
                  <span className="cp-age-art" aria-hidden>{i ? "🧑🏾‍🎓" : "🧒🏾"}</span>
                  <b>{item.label}</b>
                </button>
              ))}
            </div>

            <p className="cp-step">
              <span className="cp-num">3</span> How hard should it be?
            </p>
            <div className="cp-levels">
              {LEVELS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={difficulty === item.id}
                  onClick={() => setDifficulty(item.id)}
                  className={cn("cp-level", tones[i])}
                >
                  <span className="cp-dots" aria-hidden>
                    {[0, 1, 2, 3].map((k) => (
                      <i key={k} className={k <= i ? "on" : ""} />
                    ))}
                  </span>
                  <b>{item.label}</b>
                  <small>{i === 3 ? "Hardest" : item.note}</small>
                </button>
              ))}
            </div>
            {difficulty === "advanced" && (
              <div className="cp-modes">
                {ADVANCED_MODES.map((mode) => (
                  <button key={mode} type="button" aria-pressed={challenge === mode} onClick={() => setChallenge(mode)}>
                    {mode}
                  </button>
                ))}
              </div>
            )}
            {!flags.registrationsEnabled && <p className="cp-note">New accounts are paused. Explorers who already have an account can still sign in.</p>}
            <button type="submit" className="cp-go" disabled={!name.trim()}>
              {round ? "Open my question" : name.trim() && ticked ? "Save and continue" : "Start my journey"}
              <PlayIcon aria-hidden />
            </button>
            {name.trim() && ticked > 0 && (
              <button type="button" className="cp-link" onClick={() => setEditing(false)}>
                Back
              </button>
            )}
          </form>
        )}

        <div className="cp-extras">
          <Inbox />
          <InstallButton />
          <div className="cp-row">
            <AccountChip />
            <ShareQuizyButton />
          </div>
          <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="cp-whatsapp">
            Parents: questions or ideas? Chat with us on WhatsApp
          </a>
          <PvCredit className="app-footer-credit" />
        </div>
      </div>
    </div>
  );
}

const LAND_BLURBS: Record<string, string> = APP.blurbs;

function landArt(id: string) {
  return landArtFor(id);
}

type TrailTab = "lands" | "weekly" | "games" | "more";

function Trail({ flags, onHelp }: { flags: PublicFlags; onHelp: () => void }) {
  const [tab, setTab] = useState<TrailTab>("lands");
  const tabs: { id: TrailTab; label: string; icon: LucideIcon }[] = [
    { id: "lands", label: "Journey", icon: MapIcon },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "weekly", label: "Weekly", icon: Trophy },
    { id: "more", label: "Me", icon: UserRound },
  ];
  return (
    <div className={cn("jr-app", `is-${tab}`)}>
      {tab === "lands" ? (
        <JourneyHome flags={flags} />
      ) : (
        <div className={cn("jr-panel", tab === "games" && "is-fair")}>
          <div key={tab} className="jr-panel-inner tab-in">
            {tab === "games" && <FunFair />}
            {tab === "weekly" && <WeeklyPanel flags={flags} />}
            {tab === "more" && <MePanel flags={flags} onHelp={onHelp} />}
          </div>
        </div>
      )}
      <Hud onHelp={onHelp} />
      <nav className="jr-dock" aria-label="Sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => setTab(item.id)}
            className={cn("jr-tab", tab === item.id && "is-on")}
          >
            <item.icon aria-hidden />
            {item.label}
          </button>
        ))}
        <button type="button" onClick={() => useQuiz.getState().go("wonders")} className="jr-tab jr-tab-wonder">
          <Sparkles aria-hidden />
          Wonders
        </button>
        <button type="button" onClick={() => useQuiz.getState().go("speak")} className="jr-tab jr-tab-wonder">
          <span aria-hidden>🎤</span>
          Speak Up
        </button>
        <button type="button" onClick={() => useQuiz.getState().go("charm")} className="jr-tab jr-tab-wonder">
          <span aria-hidden>🎩</span>
          Charm School
        </button>
      </nav>
    </div>
  );
}

/** Explorer level: one level for every land ticked, in both seasons. */
function useLevel() {
  const landDone = useQuiz((s) => s.landDone);
  const ticked = Object.values(landDone).filter(Boolean).length;
  const total = lands.length * 2;
  return { level: 1 + ticked, pct: total ? Math.round((ticked / total) * 100) : 0 };
}

function Hud({ onHelp }: { onHelp: () => void }) {
  const name = useQuiz((s) => s.name);
  const lives = useQuiz((s) => s.lives);
  const coins = useQuiz((s) => s.coins);
  const streak = useQuiz((s) => s.streak);
  const go = useQuiz((s) => s.go);
  const park = useQuiz((s) => s.park);
  const { level, pct } = useLevel();
  return (
    <header className="jr-hud">
      <button type="button" className="jr-help" onClick={onHelp} aria-label="Help: how to play">
        ?
      </button>
      <SoundButton className="jr-help" />
      <button type="button" className="jr-me" onClick={() => park("camp")} aria-label="Change name and level">
        <span className="jr-avatar">
          <img src={APP.mark} alt="" />
        </span>
        <span className="min-w-0">
          <b>{name || APP.playerFallback}</b>
          <small>Level {level} explorer</small>
          <span className="jr-lvl" aria-hidden>
            <i style={{ width: `${Math.max(6, pct)}%` }} />
          </span>
        </span>
      </button>
      <div className="jr-chips">
        <button type="button" className="jr-chip" onClick={() => go("shop")} aria-label={`${lives} lives`}>
          <Heart className="is-heart" aria-hidden />
          {lives}
        </button>
        <button type="button" className="jr-chip" onClick={() => go("shop")} aria-label={`${coins} coins`}>
          <Coins className="is-coin" aria-hidden />
          {coins}
        </button>
        <button type="button" className="jr-chip" onClick={() => go("badges")} aria-label={`Streak ${streak}`}>
          <Flame className="is-flame" aria-hidden />
          {streak}
        </button>
      </div>
    </header>
  );
}

/** The order of the climb, so each land sits in its own part of the world: Ocean Deep on the sea, Space Station in the stars. */
const JOURNEY_ORDER = ["animal", "spelling", "number", "africa", "world", "ocean", "body", "science", "logic", "sports", "tech", "news", "space"];
function journeyRank(id: string) {
  const i = JOURNEY_ORDER.indexOf(id);
  return i < 0 ? JOURNEY_ORDER.length : i;
}

function JourneyHome({ flags }: { flags: PublicFlags }) {
  const landDone = useQuiz((s) => s.landDone);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const season = useQuiz((s) => s.season);
  const setSeason = useQuiz((s) => s.setSeason);
  const round = useQuiz((s) => s.round);
  const startLandNow = useQuiz((s) => s.startLand);
  const visible = lands
    .filter((land) => (land.id === "news" ? flags.featureNews : land.id === "sports" ? flags.featureSports : true))
    .sort((x, y) => journeyRank(x.id) - journeyRank(y.id));
  const key = (id: string) => (season === 2 ? seasonTwoKey(id) : id);
  const done = (id: string) => !!landDone[key(id)];
  const best = (id: string) => landCorrect[key(id)] ?? 0;
  const seasonOneCleared = visible.filter((land) => landDone[land.id]).length;
  const seasonTwoOpen = visible.length > 0 && seasonOneCleared === visible.length;
  const cleared = visible.filter((land) => done(land.id)).length;
  const next = visible.find((land) => !done(land.id)) ?? visible[visible.length - 1];
  const [selected, setSelected] = useState(next?.id ?? "");
  const [asking, setAsking] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    setSelected(next?.id ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season]);

  // A child who reached Season 1's end before Season 2 existed still lands on Season 1; nudge nothing.
  useEffect(() => {
    if (season === 2 && !seasonTwoOpen) setSeason(1);
  }, [season, seasonTwoOpen, setSeason]);

  const start = (id: string) => (topicsFor(id).length && season === 1 ? setAsking(id) : startLandNow(id));
  const land = visible.find((item) => item.id === selected) ?? next;

  const surprise = () => {
    if (spinning || !visible.length) return;
    const pool = visible.filter((item) => !done(item.id));
    const from = pool.length ? pool : visible;
    const target = from[Math.floor(Math.random() * from.length)];
    if (!target) return;
    setSpinning(true);
    let hops = 0;
    const id = window.setInterval(() => {
      hops += 1;
      const hop = visible[Math.floor(Math.random() * visible.length)];
      if (hop) setSelected(hop.id);
      if (hops >= 9) {
        window.clearInterval(id);
        setSelected(target.id);
        setSpinning(false);
      }
    }, 90);
  };

  if (!land) return null;
  const isDone = done(land.id);
  const stars = starsFor(isDone, best(land.id), land.count);
  return (
    <>
      <JourneyMap
        lands={visible}
        done={done}
        best={best}
        season={season}
        nextId={next?.id ?? ""}
        selectedId={land.id}
        onSelect={setSelected}
        onPlay={start}
        seasonTwoOpen={seasonTwoOpen}
        clearedCount={seasonOneCleared}
        onSeason={setSeason}
      />
      {seasonTwoOpen && (
        <div className="jr-season" role="group" aria-label="Choose a season">
          <button type="button" aria-pressed={season === 1} onClick={() => setSeason(1)}>
            ☀ Season 1
          </button>
          <button type="button" aria-pressed={season === 2} onClick={() => setSeason(2)}>
            ☾ Season 2
          </button>
        </div>
      )}
      {asking ? (
        <TopicPicker
          landId={asking}
          landName={visible.find((item) => item.id === asking)?.name ?? ""}
          onClose={() => setAsking(null)}
          onStart={(pick) => {
            setAsking(null);
            startLandNow(asking, pick);
          }}
        />
      ) : null}
      <div className="jr-bottom">
        {round ? (
          <ResumeCard />
        ) : (
          <div className="jr-next" aria-live="polite">
            <img src={landArt(land.id)} alt="" />
            <div className="min-w-0 flex-1">
              <small>
                {season === 2 ? "SEASON 2 · " : ""}
                {land.id === next?.id && !isDone ? "NEXT STOP" : isDone ? `${"★".repeat(stars)}${"☆".repeat(3 - stars)} · BEST ${best(land.id)}/${land.count}` : "READY"}
              </small>
              <b>{land.name.replace(" (2026)", "")}</b>
              <p>
                {season === 2
                  ? `Timed · pass ${seasonTwoPass(land.count)}/${land.count}`
                  : `${land.count} questions · ${cleared}/${visible.length} ticked`}
              </p>
            </div>
            <button type="button" className="jr-dice" onClick={surprise} aria-label={`Surprise me: pick a ${APP.landWord}`}>
              <Dices aria-hidden />
            </button>
            <button type="button" className="jr-go" disabled={spinning} onClick={() => start(land.id)}>
              {isDone ? "Again" : "Play"}
              <PlayIcon aria-hidden />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/** Games: a fun fair. Today's pick on top, the ticket games in a grid, the free learning games on a shelf. */
function FunFair() {
  const go = useQuiz((s) => s.go);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const tickets = useQuiz((s) => s.tickets);
  const owner = useQuiz((s) => s.role === "owner");
  const best = useQuiz((s) => s.arcadeBest);
  const passed = passedLands(landCorrect, lands);
  const [note, setNote] = useState("");
  const bestText: Record<string, string> = {
    bricks: best.bricks ? `Best ${best.bricks} lines` : "New!",
    whot: best["whot-wins"] ? `Won ${best["whot-wins"]}` : "New!",
    match: best.match ? `Level ${best.match}` : "New!",
    bounce: best.bounce ? `Level ${best.bounce}` : "New!",
  };
  const learning = [
    { id: "snake" as const, name: "Word Snake", art: "/art/games/snake.svg", best: best.snake ? `Best: ${best.snake} words` : "New game!" },
    { id: "label" as const, name: "Label Lab", art: "/art/games/label.svg", best: best.label ? `Best: stage ${best.label}` : "New game!" },
    { id: "memory" as const, name: "Memory Match", art: "/art/games/memory.svg", best: best.memory ? "★".repeat(best.memory) : "New game!" },
  ];
  const withAccess = FUN_GAMES.map((game) => ({ game, access: gameAccess(game, passed, tickets, owner) }));
  const open = withAccess.filter((g) => g.access.open || g.access.reason !== "locked");
  const day = Math.floor(Date.now() / 86_400_000);
  const pick = open.length ? open[day % open.length] : null;
  const rest = withAccess.filter((g) => g !== pick);

  const tap = (entry: (typeof withAccess)[number]) => {
    const { game, access } = entry;
    if (access.open) go(game.id);
    else if (access.reason === "locked")
      setNote(`${game.name} opens when you pass ${game.needLands} different ${game.needLands === 1 ? APP.landWord : APP.landsWord} with ${passMark(10)}/10 or more. You've passed ${passed}.`);
    else setNote(`No game tickets left. Play a ${APP.landWord} and score ${passMark(10)}/10 or more to earn 3 more.`);
  };

  return (
    <section className="ff">
      <div className="ff-lights" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ left: `${i * 6.6}%`, top: 18 + Math.sin((i / 15) * Math.PI) * 14 + (i % 2) * 3, animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <div className="ff-head">
        <div>
          <h2>Fun Fair</h2>
          <p>
            Pass a {APP.landWord} with {passMark(10)}/10 to win 3 tickets. Every new {APP.landWord} you pass opens another game.
          </p>
        </div>
        <span className="ff-ticket" aria-label={owner ? "Owner: free play" : `${tickets} game tickets`}>
          <b>{owner ? "∞" : tickets}</b>
          <small>{owner ? "FREE" : tickets === 1 ? "TICKET" : "TICKETS"}</small>
        </span>
      </div>
      {pick ? (
        <button type="button" className="ff-hero" onClick={() => tap(pick)}>
          <img src={pick.game.art} alt="" />
          <span className="min-w-0 text-left">
            <small>TODAY'S PICK</small>
            <b>{pick.game.name}</b>
            <span className="ff-hero-note">{pick.game.note}</span>
            <span className="jr-go is-inline">
              Play <PlayIcon aria-hidden />
            </span>
          </span>
        </button>
      ) : (
        <div className="ff-hero is-empty">
          <span className="text-left">
            <small>FIRST GAME</small>
            <b>Pass your first {APP.landWord}</b>
            <span className="ff-hero-note">
              Score {passMark(10)}/10 on any {APP.landWord} to open {FUN_GAMES[0]?.name ?? "the first game"} and win 3 tickets.
            </span>
          </span>
        </div>
      )}
      <div className="ff-grid">
        {rest.map((entry) => {
          const { game, access } = entry;
          const locked = !access.open && access.reason === "locked";
          return (
            <button key={game.id} type="button" className={cn("ff-card", locked && "is-locked")} onClick={() => tap(entry)} aria-label={`${game.name}${locked ? ", locked" : ""}`}>
              <span className="ff-art">
                <img src={game.art} alt="" />
                {locked ? (
                  <span className="ff-chain">
                    <Lock aria-hidden /> {Math.min(passed, game.needLands)} of {game.needLands} {APP.landsWord}
                  </span>
                ) : (
                  <span className="ff-pill">{bestText[game.id]}</span>
                )}
              </span>
              <b>{game.name}</b>
              <span className="ff-sub">{locked ? "Almost there!" : owner ? "Free play" : "1 ticket"}</span>
            </button>
          );
        })}
      </div>
      {note ? (
        <p className="ff-msg" role="status">
          {note}
        </p>
      ) : null}
      {APP.learningGames && (
        <>
          <div className="ff-shelf-head">
            <h3>Learn &amp; play · free</h3>
            <small>Always open</small>
          </div>
          <div className="ff-shelf">
            {learning.map((game) => (
              <button key={game.id} type="button" className="ff-mini" onClick={() => go(game.id)}>
                <img src={game.art} alt="" />
                <b>{game.name}</b>
                <small>{game.best}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function WeeklyPanel({ flags }: { flags: PublicFlags }) {
  const go = useQuiz((s) => s.go);
  return (
    <section className="jr-sheet">
      <h2 className="jr-title">This week</h2>
      <p className="jr-lede">One challenge for every explorer, new every week. Score it, share it, dare a friend.</p>
      <WeeklyBanner />
      <button type="button" className="ww-door mt-4" onClick={() => go("speak")}>
        <span className="ww-door-orb" aria-hidden>🎤</span>
        <span>
          <b>Speak Up Stage</b>
          <small>30 scenes to grow a big, brave voice: nerves, body talk, stories and big stage moments.</small>
        </span>
      </button>
      <button type="button" className="ww-door mt-4" onClick={() => go("charm")}>
        <span className="ww-door-orb" aria-hidden>🎩</span>
        <span>
          <b>Charm School</b>
          <small>36 charms of manners: greetings, table talk, digital manners and more.</small>
        </span>
      </button>
      <button type="button" className="ww-door mt-4" onClick={() => go("wonders")}>
        <span className="ww-door-orb" aria-hidden>💡</span>
        <span>
          <b>Did you know? Wonder World</b>
          <small>Over 900 amazing facts: rare animals, space, wonders of the world and more.</small>
        </span>
      </button>
      <div className="jr-tiles mt-4">
        {flags.featureDaily && (
          <button type="button" className="jr-tile" onClick={() => go("daily")}>
            <CalendarDays aria-hidden />
            <b>Daily challenge</b>
            <small>Five quick questions</small>
          </button>
        )}
        <button type="button" className="jr-tile" onClick={() => go("board")}>
          <Trophy aria-hidden />
          <b>Leaderboard</b>
          <small>Top explorers</small>
        </button>
        {flags.featureBattle && (
          <button type="button" className="jr-tile" onClick={() => go("battle")}>
            <Wifi aria-hidden />
            <b>Play online</b>
            <small>Battle a friend</small>
          </button>
        )}
      </div>
      <Duel />
    </section>
  );
}

function MePanel({ flags, onHelp }: { flags: PublicFlags; onHelp: () => void }) {
  const go = useQuiz((s) => s.go);
  const park = useQuiz((s) => s.park);
  const role = useQuiz((s) => s.role);
  const voiceOn = useQuiz((s) => s.voiceOn);
  const toggleVoice = useQuiz((s) => s.toggleVoice);
  const totalStars = useQuiz((s) => s.totalStars);
  const hints = useQuiz((s) => s.hints);
  const bestStreak = useQuiz((s) => s.bestStreak);
  const badges = useQuiz((s) => s.badges);
  const { level } = useLevel();
  return (
    <section className="jr-sheet">
      <h2 className="jr-title">My explorer</h2>
      <div className="jr-statgrid">
        <span><b>{level}</b><small>Level</small></span>
        <span><b>{totalStars}</b><small>Stars</small></span>
        <span><b>{badges.length}</b><small>Badges</small></span>
        <span><b>{bestStreak}</b><small>Best streak</small></span>
        <span><b>{hints}</b><small>Hints</small></span>
      </div>
      <div className="jr-tiles mt-4">
        <button type="button" className="jr-tile" onClick={() => go("badges")}>
          <Award aria-hidden />
          <b>Badges</b>
          <small>What you've earned</small>
        </button>
        <button type="button" className="jr-tile" onClick={() => go("shop")}>
          <Coins aria-hidden />
          <b>Shop</b>
          <small>Lives and hints</small>
        </button>
        {flags.featureAcademy && (
          <button type="button" className="jr-tile" onClick={() => go("academy")}>
            <BookOpen aria-hidden />
            <b>Academy</b>
            <small>Learn by subject</small>
          </button>
        )}
        <button type="button" className="jr-tile" onClick={() => park("camp")}>
          <Tent aria-hidden />
          <b>Name &amp; level</b>
          <small>Change your settings</small>
        </button>
        <button
          type="button"
          className="jr-tile"
          aria-pressed={voiceOn}
          onClick={() => {
            if (voiceOn) stopSpeak();
            toggleVoice();
          }}
        >
          {voiceOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          <b>Voice {voiceOn ? "on" : "off"}</b>
          <small>Read questions aloud</small>
        </button>
        <button type="button" className="jr-tile" onClick={onHelp}>
          <CircleHelp aria-hidden />
          <b>Help</b>
          <small>How {APP.name} works</small>
        </button>
        {role === "owner" && (
          <button type="button" className="jr-tile" onClick={() => go("command")}>
            <Shield aria-hidden />
            <b>Command</b>
            <small>Owner tools</small>
          </button>
        )}
      </div>
      <div className="jr-row mt-4">
        <AccountChip />
        <ShareQuizyButton />
      </div>
      <Inbox />
      <InstallButton />
      <ShareQuizyButton variant="card" />
      <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="jr-link">
        Parents: questions or ideas? Chat with us on WhatsApp
      </a>
      <PvCredit className="app-footer-credit" />
    </section>
  );
}

function LandPicker({
  lands: list,
  landDone,
  landCorrect,
}: {
  lands: typeof lands;
  landDone: Record<string, boolean>;
  landCorrect: Record<string, number>;
}) {
  const startLandNow = useQuiz((s) => s.startLand);
  // lands with topics (like Sports) ask what to play first
  const [asking, setAsking] = useState<string | null>(null);
  const startLand = (id: string) => (topicsFor(id).length ? setAsking(id) : startLandNow(id));
  const firstOpen = list.find((land) => !landDone[land.id]) ?? list[0];
  const [picked, setPicked] = useState(firstOpen?.id ?? "");
  const [spinning, setSpinning] = useState(false);
  const land = list.find((item) => item.id === picked) ?? list[0];

  const surprise = () => {
    if (spinning || list.length === 0) return;
    const pool = list.filter((item) => !landDone[item.id]);
    const from = pool.length ? pool : list;
    const target = from[Math.floor(Math.random() * from.length)];
    if (!target) return;
    setSpinning(true);
    let hops = 0;
    const id = window.setInterval(() => {
      hops += 1;
      const hop = list[Math.floor(Math.random() * list.length)];
      if (hop) setPicked(hop.id);
      if (hops >= 9) {
        window.clearInterval(id);
        setPicked(target.id);
        setSpinning(false);
      }
    }, 90);
  };

  if (!land) return null;
  const best = landCorrect[land.id] ?? 0;
  const done = !!landDone[land.id];

  return (
    <div className="land-picker">
      {asking ? (
        <TopicPicker
          landId={asking}
          landName={list.find((item) => item.id === asking)?.name ?? ""}
          onClose={() => setAsking(null)}
          onStart={(pick) => {
            setAsking(null);
            startLandNow(asking, pick);
          }}
        />
      ) : null}
      <div className={cn("land-spotlight", done && "is-cleared")} aria-live="polite">
        <span className={cn("land-emblem is-big", `land-${land.id}`, done && "is-cleared")}>
          <img src={landArt(land.id)} alt="" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold">
            {done ? "Cleared" : "Ready"} · best {best}/{land.count}
          </p>
          <h3 className="truncate font-display text-2xl font-semibold leading-tight">{land.name}</h3>
          <p className="spotlight-blurb text-sm text-muted">{LAND_BLURBS[land.id] ?? "Ten questions. Lives on the line."}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => startLand(land.id)}
              disabled={spinning}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 font-extrabold text-primary-fg"
            >
              <PlayIcon className="size-4" aria-hidden /> {done ? "Play again" : "Start"}
            </button>
            <button
              type="button"
              onClick={surprise}
              className={cn("inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line bg-surface-2 px-3 font-extrabold", spinning && "is-rolling")}
              aria-label={`Surprise me: pick a ${APP.landWord} for me`}
            >
              <Dices className="size-5 text-gold" aria-hidden />
              <span className="hidden sm:inline">Surprise me</span>
            </button>
          </div>
        </div>
      </div>
      <div className="land-bubbles" role="listbox" aria-label={`Choose a ${APP.landWord}`}>
        {list.map((item, index) => {
          const score = landCorrect[item.id] ?? 0;
          const isDone = !!landDone[item.id];
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === land.id}
              onClick={() => setPicked(item.id)}
              onDoubleClick={() => startLand(item.id)}
              className={cn("land-bubble stagger-item", item.id === land.id && "is-picked", isDone && "is-cleared")}
              style={{ animationDelay: `${index * 30}ms`, "--pct": `${Math.min(100, (score / item.count) * 100)}%` } as React.CSSProperties}
            >
              <span className={cn("land-emblem is-small", `land-${item.id}`)}>
                <img src={landArt(item.id)} alt="" />
              </span>
              {isDone && <span className="bubble-check" aria-hidden>✓</span>}
              <span className="bubble-name">{item.name.replace(" (2026)", "")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GameCorner() {
  const go = useQuiz((s) => s.go);
  const best = useQuiz((s) => s.arcadeBest);
  const games = [
    {
      id: "snake" as const,
      name: "Word Snake",
      art: "/art/games/snake.svg",
      note: "Eat the letters of the word in order. Four levels; on Hard the word hides and you spell it from memory.",
      best: best.snake ? `Best: ${best.snake} ${best.snake === 1 ? "word" : "words"}` : "New game!",
    },
    {
      id: "label" as const,
      name: "Label Lab",
      art: "/art/games/label.svg",
      note: "Label the picture before the clock runs out. Every stage brings new parts to learn, from your face to the heart, the brain and volcanoes.",
      best: best.label ? `Best: stage ${best.label}` : "New game!",
    },
    {
      id: "memory" as const,
      name: "Memory Match",
      art: "/art/games/memory.svg",
      note: "Find the matching pairs. Four levels, and more cards every round.",
      best: best.memory ? `Best: ${"★".repeat(best.memory)}` : "New game!",
    },
  ];
  return (
    <div className="grid gap-4">
      <FunGames />
      {APP.learningGames && <div>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-gold">Learning games · always open</p>
        <div className="game-corner grid gap-3 sm:grid-cols-3">      {games.map((game, index) => (
        <button
          key={game.id}
          type="button"
          onClick={() => go(game.id)}
          className="game-card stagger-item"
          style={{ animationDelay: `${index * 70}ms` }}
        >
          <span className="land-emblem is-big game-emblem">
            <img src={game.art} alt="" />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-xs font-extrabold uppercase tracking-widest text-gold">{game.best}</span>
            <span className="block font-display text-2xl font-semibold leading-tight">{game.name}</span>
            <span className="block text-sm text-muted">{game.note}</span>
            <span className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-2xl bg-primary px-4 font-extrabold text-primary-fg">
              <PlayIcon className="size-4" aria-hidden /> Play
            </span>
          </span>
        </button>
      ))}
      <p className="col-span-full text-sm text-muted">Every finished game earns coins for lives and hints. Pick Easy to Expert inside each game.</p>
        </div>
      </div>}
    </div>
  );
}

/** Brick Drop, WHOT, Dannyland and Bouncy Ball: unlocked by passing lands, played with tickets. */
export function FunGames() {
  const go = useQuiz((s) => s.go);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const tickets = useQuiz((s) => s.tickets);
  const owner = useQuiz((s) => s.role === "owner");
  const best = useQuiz((s) => s.arcadeBest);
  const passed = passedLands(landCorrect, lands);
  const [note, setNote] = useState("");
  const bestText: Record<string, string> = {
    bricks: best.bricks ? `Best: ${best.bricks} lines` : "New!",
    whot: best["whot-wins"] ? `Won ${best["whot-wins"]} ${best["whot-wins"] === 1 ? "game" : "games"}` : "New!",
    match: best.match ? `Best: level ${best.match}` : "New!",
    bounce: best.bounce ? `Reached level ${best.bounce}` : "New!",
  };
  return (
    <section className="fun-games" aria-label="Fun games">
      <div className="fun-head">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold">Fun games · earned by learning</p>
          <p className="text-sm text-muted">
            Score {passMark(10)}/10 or more on a {APP.landWord} to earn 3 game tickets. Each pass of a new {APP.landWord} unlocks another game.
          </p>
        </div>
        <span className="fun-tickets" aria-label={owner ? "Owner: free play" : `${tickets} game tickets`}>
          <Ticket className="size-5" aria-hidden />
          <b>{owner ? "Free" : tickets}</b>
          <small>{owner ? "owner" : tickets === 1 ? "ticket" : "tickets"}</small>
        </span>
      </div>
      <div className="fun-grid">
        {FUN_GAMES.map((game, index) => {
          const access = gameAccess(game, passed, tickets, owner);
          const locked = !access.open && access.reason === "locked";
          return (
            <button
              key={game.id}
              type="button"
              className={cn("fun-card stagger-item", locked && "is-locked")}
              style={{ animationDelay: `${index * 60}ms` }}
              onClick={() => {
                if (access.open) go(game.id);
                else if (access.reason === "locked")
                  setNote(`${game.name} opens when you pass ${game.needLands} different ${game.needLands === 1 ? APP.landWord : APP.landsWord} with ${passMark(10)}/10 or more. You've passed ${passed}.`);
                else setNote(`No game tickets left. Play a ${APP.landWord} and score 7/10 or more to earn 3 more.`);
              }}
              aria-label={`${game.name}${locked ? ", locked" : ""}`}
            >
              <span className="fun-art">
                <img src={game.art} alt="" />
                {locked ? (
                  <span className="fun-lock">
                    <Lock className="size-5" aria-hidden />
                    {passed}/{game.needLands}
                  </span>
                ) : null}
              </span>
              <span className="block font-display text-lg font-semibold leading-tight">{game.name}</span>
              <span className="block text-xs font-bold text-muted">
                {locked ? `Pass ${game.needLands} ${game.needLands === 1 ? APP.landWord : APP.landsWord} to open` : bestText[game.id]}
              </span>
              <span className="fun-note text-xs text-muted">{game.note}</span>
            </button>
          );
        })}
      </div>
      {note ? (
        <p className="fun-msg" role="status">
          {note}
        </p>
      ) : null}
    </section>
  );
}



function WeeklyBanner() {
  const weekly = useQuiz((s) => s.weekly);
  const startWeekly = useQuiz((s) => s.startWeekly);
  const go = useQuiz((s) => s.go);
  const done = weekly?.week === weekKey() ? weekly : null;
  return (
    <button
      type="button"
      onClick={() => (done ? go("weekly") : startWeekly())}
      className="jr-weekly"
    >
      <Medal className="jr-weekly-icon" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-semibold">This week's challenge</span>
        <span className="block text-sm text-muted">
          {done
            ? `You scored ${done.correct}/${done.total}. Share your card and dare a friend.`
            : "Ten questions, the same for every explorer. Score it, share it."}
        </span>
      </span>
      <span className="jr-go">{done ? "My card" : "Play"}</span>
    </button>
  );
}

export function Duel() {
  const startBattle = useQuiz((s) => s.startBattle);
  const [open, setOpen] = useState(false);
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface font-extrabold"
      >
        <Swords className="size-4 text-gold" aria-hidden />
        Pass-and-play duel
      </button>
    );
  }

  return (
    <form
      className="mt-4 grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-[1fr_1fr_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        startBattle(p1, p2);
      }}
    >
      <input
        value={p1}
        onChange={(event) => setP1(event.target.value)}
        placeholder="Player one"
        aria-label="Player one"
        className="min-h-11 rounded-2xl border border-line bg-surface-2 px-3 font-bold text-fg"
      />
      <input
        value={p2}
        onChange={(event) => setP2(event.target.value)}
        placeholder="Player two"
        aria-label="Player two"
        className="min-h-11 rounded-2xl border border-line bg-surface-2 px-3 font-bold text-fg"
      />
      <button type="submit" className="min-h-11 rounded-2xl bg-gold px-4 font-extrabold text-gold-fg">
        Start duel
      </button>
    </form>
  );
}

function Play() {
  const round = useQuiz((s) => s.round);
  const voiceOn = useQuiz((s) => s.voiceOn);
  const answerChoice = useQuiz((s) => s.answerChoice);
  const submitSpell = useQuiz((s) => s.submitSpell);
  const next = useQuiz((s) => s.next);
  const battlePick = useQuiz((s) => s.battlePick);
  const battleAdvance = useQuiz((s) => s.battleAdvance);
  const park = useQuiz((s) => s.park);
  const lives = useQuiz((s) => s.lives);
  const age = useQuiz((s) => s.age);
  const [draft, setDraft] = useState("");

  const item = round?.items[round.index];

  useEffect(() => {
    setDraft("");
  }, [round?.index, round?.mode]);

  useEffect(() => {
    if (!voiceOn || !item || round?.revealed) return;
    if (item.kind === "spell") speak(item.word);
  }, [voiceOn, item, round?.index, round?.revealed, round?.phase]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (!round || !item || item.kind !== "choice") return;
      const n = Number(event.key);
      if (n < 1 || n > item.opts.length) return;
      if (round.mode === "battle") battlePick(n - 1);
      else if (!round.revealed) answerChoice(n - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [round, item, answerChoice, battlePick]);

  if (!round || !item) {
    return <p className="text-muted">The trail is quiet. Head back and pick a land.</p>;
  }

  if (round.mode === "battle" && round.phase === "pass") {
    return (
      <section className="mx-auto max-w-xl rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-sm font-extrabold uppercase tracking-widest text-gold">Pass the device</p>
        <h2 className="mt-2 font-display text-3xl font-semibold">{round.p2Name}, you are up</h2>
        <p className="mt-2 text-muted">Do not peek at the first answer.</p>
        <button
          type="button"
          onClick={battleAdvance}
          className="mt-6 min-h-12 w-full rounded-2xl bg-primary font-extrabold text-primary-fg"
        >
          I am ready
        </button>
      </section>
    );
  }

  const asking =
    round.mode === "battle"
      ? round.phase === "p2"
        ? round.p2Name
        : round.p1Name
      : null;
  const showLives = round.mode !== "battle" && round.mode !== "daily" && round.mode !== "weekly" && round.mode !== "academy";

  return (
    <section className="qz-play mx-auto flex w-full max-w-2xl flex-1 flex-col">
      <div className="qz-playtop">
        <button type="button" className="qz-x" onClick={() => park("map")} aria-label="Back to the journey (this question stays open)">
          <X aria-hidden />
        </button>
        <div className="qz-pips" aria-label={`Question ${round.index + 1} of ${round.items.length}`}>
          {round.items.map((it, i) => {
            const pick = round.picks[i];
            const answered = i < round.index || (i === round.index && round.revealed);
            const right =
              answered && (it.kind === "choice" ? pick === it.a : typeof pick === "string" && pick.trim().toLowerCase() === it.word.toLowerCase());
            return <i key={it.id} className={cn(answered ? (right ? "is-ok" : "is-no") : i === round.index ? "is-now" : "")} />;
          })}
        </div>
        {round.season === 2 && !round.revealed && (
          <SeasonClock
            key={`${round.title}-${round.index}`}
            seconds={seasonTwoSeconds(age, item.kind === "spell")}
            onUp={() => (item.kind === "choice" ? answerChoice(-1) : submitSpell(draft))}
          />
        )}
        {showLives ? (
          <span className="qz-lives" aria-label={`${lives} lives`}>
            <Heart aria-hidden />
            {lives}
          </span>
        ) : (
          <span className="qz-lives">
            {round.index + 1}/{round.items.length}
          </span>
        )}
      </div>
      {asking && <p className="qz-turn">{asking}, your turn</p>}
      {item.kind === "choice" ? (
        <ChoiceCard
          item={item}
          round={round}
          voiceOn={voiceOn}
          onPick={(index) => (round.mode === "battle" ? battlePick(index) : answerChoice(index))}
        />
      ) : (
        <form
          className="qz-qcard qz-spell mt-10"
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            if (!round.revealed) submitSpell(draft);
          }}
        >
          <h2 className="font-display text-3xl font-semibold leading-tight">Spell the word</h2>
          <p className="mt-2 text-muted">{item.hint}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => speak(item.word)}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line px-4 font-extrabold"
            >
              <Volume2 className="size-4" aria-hidden />
              Hear it
            </button>
          </div>
          <input
            key={item.id}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            // a plain text box: the letters stay visible and no "save password" prompt appears
            type="text"
            name="quizy-spell-attempt"
            lang="zxx"
            inputMode="text"
            enterKeyHint="done"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Your spelling"
            data-1p-ignore="true"
            data-lpignore="true"
            data-form-type="other"
            disabled={round.revealed}
            className="spell-plain mt-4 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-2xl font-bold text-fg"
          />
          {round.revealed && (
            <p className={cn("mt-3 font-extrabold", draft.trim().toLowerCase() === item.word.toLowerCase() ? "text-good" : "text-bad")}>
              {draft.trim().toLowerCase() === item.word.toLowerCase() ? "Correct." : `The spelling is ${item.word}.`}
            </p>
          )}
          {!round.revealed && (
            <button type="submit" className="mt-4 min-h-12 w-full rounded-2xl bg-primary font-extrabold text-primary-fg">
              Check spelling
            </button>
          )}
        </form>
      )}
      {round.revealed && round.picks[round.index] === -1 && <p className="qz-timeup" role="status">⏰ Time's up!</p>}
      {!round.revealed && round.mode !== "battle" && <PlayTools item={item} round={round} />}
      {round.revealed && round.mode !== "battle" && (
        <button
          type="button"
          onClick={next}
          className="qz-next"
        >
          {round.index === round.items.length - 1 ? "Finish" : "Next question"}
        </button>
      )}
      {round.mode === "battle" && round.phase === "reveal" && item.kind === "choice" && (
        <div className="qz-qcard mt-4 text-center">
          <p className="text-muted">
            {round.p1Name} {round.p1Pick === item.a ? "correct" : "missed"} · {round.p2Name}{" "}
            {round.picks[round.index] === item.a ? "correct" : "missed"}
          </p>
          <p className="mt-1 font-extrabold">
            {round.p1Score} — {round.p2Score}
          </p>
          <button
            type="button"
            onClick={battleAdvance}
            className="qz-next"
          >
            {round.index === round.items.length - 1 ? "See the result" : "Next round"}
          </button>
        </div>
      )}
    </section>
  );
}

/** Season 2's countdown ring. When it reaches zero the question counts as wrong. */
function SeasonClock({ seconds, onUp }: { seconds: number; onUp: () => void }) {
  const [left, setLeft] = useState(seconds);
  const fired = useRef(false);
  const upRef = useRef(onUp);
  upRef.current = onUp;
  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => {
      const remaining = Math.max(0, seconds - (Date.now() - started) / 1000);
      setLeft(remaining);
      if (remaining <= 0 && !fired.current) {
        fired.current = true;
        window.clearInterval(id);
        upRef.current();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [seconds]);
  const pct = (left / seconds) * 100;
  return (
    <span className={cn("qz-clock", left <= 5 && "is-low")} style={{ "--pct": `${pct}%` } as React.CSSProperties} role="timer" aria-label={`${Math.ceil(left)} seconds left`}>
      <b>{Math.ceil(left)}</b>
    </span>
  );
}

function PlayTools({ item, round }: { item: PlayItem; round: Round }) {
  const hints = useQuiz((s) => s.hints);
  const takeHint = useQuiz((s) => s.useHint);
  const go = useQuiz((s) => s.go);
  const canHint = item.kind === "choice" && round.mode !== "daily" && round.mode !== "weekly";
  return (
    <div className="qz-tools">
      {canHint && (
        <button type="button" className="qz-tool" onClick={() => (hints > 0 ? takeHint() : go("shop"))}>
          <Lightbulb aria-hidden /> Hint <span className="qz-n">{hints}</span>
        </button>
      )}
      <button type="button" className="qz-tool" onClick={() => speak(item.kind === "choice" ? item.q : item.word)}>
        <Volume2 aria-hidden /> Read aloud
      </button>
    </div>
  );
}

function ChoiceCard({
  item,
  round,
  voiceOn,
  onPick,
}: {
  item: Extract<PlayItem, { kind: "choice" }>;
  round: Round;
  voiceOn: boolean;
  onPick: (index: number) => void;
}) {
  const locked = round.mode === "battle" ? round.phase === "reveal" || round.phase === "pass" : round.revealed;
  const picked = round.mode === "battle" && round.phase === "reveal" ? round.picks[round.index] : round.picks[round.index];

  return (
    <div className="qz-mid">
      {item.media && item.media.items.length > 0 && (
        <div className="mb-4 rounded-card border border-line bg-surface p-4">
          <p className="text-sm font-extrabold text-muted">{item.media.title}</p>
          <ul className="mt-3 space-y-2">
            {item.media.items.map(([label, value]) => {
              const max = Math.max(...item.media!.items.map((row) => Number(row[1]) || 0), 1);
              return (
                <li key={label}>
                  <div className="mb-1 flex justify-between text-sm font-bold">
                    <span>{label}</span>
                    <span className="text-muted">{value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(Number(value) / max) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="qz-qcard">
        {round.landId ? (
          <span className="qz-badge" aria-hidden>
            <img src={landArt(round.landId)} alt="" />
          </span>
        ) : null}
        <small className="qz-kicker">
          {round.title} · {round.index + 1} of {round.items.length}
        </small>
        <h2 className="qz-q">{item.q}</h2>
        {voiceOn && (
          <button type="button" onClick={() => speak(item.q)} className="qz-hear" aria-label="Hear the question">
            <Volume2 aria-hidden />
          </button>
        )}
      </div>
      <div className="qz-answers">
        {item.opts.map((option, index) => {
          const hidden = item.hidden.includes(index);
          const isPick = picked === index;
          const show = locked && round.mode !== "battle" ? true : round.mode === "battle" && round.phase === "reveal";
          const correct = show && index === item.a;
          const wrongPick = show && isPick && index !== item.a;
          return (
            <button
              key={`${item.id}-${index}`}
              type="button"
              disabled={hidden || locked}
              onClick={() => onPick(index)}
              className={cn("qz-ans stagger-item", hidden && "invisible", correct && "is-right", wrongPick && "is-wrong", show && !correct && !wrongPick && "is-dim")}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <span className={cn("qz-key", `k${index}`)}>{String.fromCharCode(65 + index)}</span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      {round.revealed && round.mode !== "battle" && item.exp && (
        <p className="qz-exp">{item.exp}</p>
      )}
    </div>
  );
}

function Shop() {
  const coins = useQuiz((s) => s.coins);
  const lives = useQuiz((s) => s.lives);
  const hints = useQuiz((s) => s.hints);
  const shopForced = useQuiz((s) => s.shopForced);
  const buyLife = useQuiz((s) => s.buyLife);
  const refillHints = useQuiz((s) => s.refillHints);
  const openBonus = useQuiz((s) => s.openBonus);
  const abandon = useQuiz((s) => s.abandon);
  const go = useQuiz((s) => s.go);

  return (
    <section className="sx">
      <header className={cn("sx-hero", shopForced ? "is-ember" : "is-sun")}>
        <span className="sx-hero-icon" aria-hidden>{shopForced ? <Heart /> : <Coins />}</span>
        <div>
          <h2>{shopForced ? "Out of lives" : "Camp shop"}</h2>
          <p>{shopForced ? "Buy a life, win one with a bonus question, or leave this land." : "Spend the coins you earn on the trail."}</p>
        </div>
      </header>
      <div className="sx-wallet">
        <span><Coins aria-hidden className="is-coin" /> <b>{coins}</b> coins</span>
        <span><Heart aria-hidden className="is-heart" /> <b>{lives}</b>/3 lives</span>
        <span><Lightbulb aria-hidden className="is-bulb" /> <b>{hints}</b>/3 hints</span>
      </div>
      <div className="sx-items">
        <div className="sx-item">
          <span className="sx-item-art is-heart" aria-hidden><Heart /></span>
          <span className="sx-item-text">
            <b>One life</b>
            <small>{lives >= 3 ? "Your lives are full" : "Keep exploring after a wrong answer"}</small>
          </span>
          <button type="button" className="sx-buy" disabled={lives >= 3 || coins < 10} onClick={buyLife}>
            <Coins aria-hidden /> 10
          </button>
        </div>
        <div className="sx-item">
          <span className="sx-item-art is-bulb" aria-hidden><Lightbulb /></span>
          <span className="sx-item-text">
            <b>Full set of hints</b>
            <small>{hints >= 3 ? "Your hints are full" : "Each hint hides a wrong answer"}</small>
          </span>
          <button type="button" className="sx-buy" disabled={hints >= 3 || coins < 20} onClick={refillHints}>
            <Coins aria-hidden /> 20
          </button>
        </div>
        {shopForced && (
          <button type="button" className="sx-item is-action" onClick={openBonus}>
            <span className="sx-item-art is-star" aria-hidden><Sparkles /></span>
            <span className="sx-item-text">
              <b>Bonus question</b>
              <small>Answer it right to win a free life</small>
            </span>
            <span className="sx-buy is-free">Free</span>
          </button>
        )}
      </div>
      <button type="button" className="sx-back" onClick={shopForced ? abandon : () => go("map")}>
        {shopForced ? "Leave this land" : "Back to my journey"}
      </button>
    </section>
  );
}

function Bonus() {
  const bonus = useQuiz((s) => s.bonus);
  const bonusPick = useQuiz((s) => s.bonusPick);
  const bonusRevealed = useQuiz((s) => s.bonusRevealed);
  const answerBonus = useQuiz((s) => s.answerBonus);
  const leaveBonus = useQuiz((s) => s.leaveBonus);
  if (!bonus || bonus.kind !== "choice") return null;
  return (
    <section className="sx qz-play">
      <div className="qz-mid">
        <div className="qz-qcard">
          <span className="qz-badge is-star" aria-hidden><Sparkles /></span>
          <small className="qz-kicker">Bonus question · win a life</small>
          <h2 className="qz-q">{bonus.q}</h2>
        </div>
        <div className="qz-answers">
          {bonus.opts.map((option, index) => {
            const correct = bonusRevealed && index === bonus.a;
            const wrong = bonusRevealed && bonusPick === index && index !== bonus.a;
            return (
              <button
                key={option}
                type="button"
                disabled={bonusRevealed}
                onClick={() => answerBonus(index)}
                className={cn("qz-ans", correct && "is-right", wrong && "is-wrong", bonusRevealed && !correct && !wrong && "is-dim")}
              >
                <span className={cn("qz-key", `k${index}`)}>{String.fromCharCode(65 + index)}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
        {bonusRevealed && (
          <button type="button" onClick={leaveBonus} className="qz-next">
            Continue
          </button>
        )}
      </div>
    </section>
  );
}

/** After a land: the score, stars and rewards, then a fun fact (the brain break). */
function Break() {
  const card = useQuiz((s) => s.breakCard);
  const shown = useQuiz((s) => s.breakShown);
  const revealBreak = useQuiz((s) => s.revealBreak);
  const continueBreak = useQuiz((s) => s.continueBreak);
  const clearTicketNote = useQuiz((s) => s.clearTicketNote);
  const result = useQuiz((s) => s.lastResult);
  const setSeason = useQuiz((s) => s.setSeason);
  const startLand = useQuiz((s) => s.startLand);
  if (!card) return null;
  const stars = result ? starsFor(result.ticked || result.season === 1, result.correct, result.count) : 0;
  const perfect = result && result.correct >= result.count;
  const headline = !result
    ? "Round complete"
    : perfect
      ? "Perfect round!"
      : result.season === 2 && !result.ticked
        ? "So close!"
        : result.correct >= passMark(result.count)
          ? "Great exploring!"
          : "Good try!";
  const sub = !result
    ? ""
    : result.season === 2 && !result.ticked
      ? `Season 2 needs ${seasonTwoPass(result.count)}/${result.count} to tick this land. Try again!`
      : `${APP.landWord[0].toUpperCase()}${APP.landWord.slice(1)} ticked on your journey.`;
  const onward = () => {
    clearTicketNote();
    continueBreak();
  };
  return (
    <section className="sx rs">
      {result && (
        <div className={cn("rs-card", perfect && "is-perfect", result.season === 2 && "is-moon")}>
          <span className="rs-rays" aria-hidden />
          <span className="rs-medal">
            <img src={landArt(result.landId)} alt="" />
          </span>
          <p className="rs-kicker">{result.title}</p>
          <h2 className="rs-title">{headline}</h2>
          <p className="rs-score">
            <b>{result.correct}</b>
            <span>/{result.count}</span>
          </p>
          <div className="rs-stars" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k < stars ? "on" : ""} style={{ animationDelay: `${300 + k * 220}ms` }}>
                ★
              </span>
            ))}
          </div>
          <p className="rs-sub">{sub}</p>
          <div className="rs-rewards">
            <span><Coins aria-hidden className="is-coin" /> +{result.coins} bonus coins</span>
            {result.tickets > 0 && <span><Ticket aria-hidden className="is-ticket" /> +{result.tickets} game tickets</span>}
          </div>
          <div className="rs-actions">
            <button type="button" className="sx-back" onClick={() => {
              clearTicketNote();
              setSeason(result.season);
              startLand(result.landId);
            }}>
              Play again
            </button>
            <button type="button" className="qz-next" onClick={onward}>
              Onward
            </button>
          </div>
          {(LAND_LINKS[result.landId] ?? []).length > 0 && (
            <div className="rs-more">
              <p className="rs-more-k">Learn more</p>
              {LAND_LINKS[result.landId]!.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                  <span aria-hidden>{l.icon}</span>
                  <b>{l.title}</b>
                  <small>{l.site}</small>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="rs-fact">
        <p className="rs-fact-kicker"><Tent aria-hidden /> Brain break</p>
        <h3>{card.text}</h3>
        {shown ? (
          <p className="rs-fact-answer">{card.answer}</p>
        ) : (
          <button type="button" onClick={revealBreak} className="rs-reveal">
            Show the answer · 3 coins
          </button>
        )}
        {!result && (
          <button type="button" onClick={onward} className="qz-next">
            Onward
          </button>
        )}
      </div>
    </section>
  );
}

export function Badges() {
  const earned = useQuiz((s) => s.badges);
  const best = useQuiz((s) => s.bestStreak);
  const tones = ["is-sun", "is-leaf", "is-sky", "is-ember", "is-grape"];
  return (
    <section className="sx">
      <header className="sx-hero is-grape">
        <span className="sx-hero-icon" aria-hidden><Award /></span>
        <div>
          <h2>Badges</h2>
          <p>{earned.length} of {BADGES.length} earned · best streak {best}</p>
        </div>
      </header>
      <ul className="bd-grid">
        {BADGES.map((badge, i) => {
          const has = earned.includes(badge.id);
          return (
            <li key={badge.id} className={cn("bd", has ? tones[i % tones.length] : "is-locked")}>
              <span className="bd-medal" aria-hidden>
                {has ? <Award /> : <Lock />}
              </span>
              <b>{badge.name}</b>
              <small>{has ? badge.detail : "Still locked"}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Daily() {
  const dailyDone = useQuiz((s) => s.dailyDone);
  const dailyDate = useQuiz((s) => s.dailyDate);
  const dailyScore = useQuiz((s) => s.dailyScore);
  const startDaily = useQuiz((s) => s.startDaily);
  const done = dailyDone && dailyDate === todayKey();
  const day = new Date();
  return (
    <section className="sx">
      <div className="dy">
        <span className="dy-cal" aria-hidden>
          <small>{day.toLocaleDateString("en", { month: "short" })}</small>
          <b>{day.getDate()}</b>
        </span>
        <h2>Daily challenge</h2>
        <p>Five fresh questions every day. Lives stay safe.</p>
        <div className="dy-chips">
          <span>5 questions</span>
          <span><Coins aria-hidden className="is-coin" /> 75 coins</span>
          <span><Heart aria-hidden className="is-heart" /> no lives lost</span>
        </div>
        {done ? (
          <p className="dy-done">
            Done for today! You scored <b>{dailyScore}/5</b>. Come back tomorrow.
          </p>
        ) : (
          <button type="button" onClick={startDaily} className="qz-next">
            Begin today's five
          </button>
        )}
      </div>
    </section>
  );
}

export function Board() {
  const board = useQuiz((s) => s.board);
  const podium = board.slice(0, 3);
  const rest = board.slice(3);
  return (
    <section className="sx">
      <header className="sx-hero is-sun">
        <span className="sx-hero-icon" aria-hidden><Trophy /></span>
        <div>
          <h2>Leaderboard</h2>
          <p>Explorers on this device who finished the whole trail.</p>
        </div>
      </header>
      {board.length === 0 ? (
        <div className="lb-empty">
          <Trophy aria-hidden />
          <b>No one has finished the trail yet</b>
          <small>Tick every {APP.landWord} to put your name here first.</small>
        </div>
      ) : (
        <>
          <ol className="lb-podium">
            {podium.map((row, i) => (
              <li key={`${row.name}-${row.at}`} className={`p${i + 1}`}>
                <span className="lb-medal">{i + 1}</span>
                <b>{row.name}</b>
                <small>{row.stars} ★</small>
              </li>
            ))}
          </ol>
          {rest.length > 0 && (
            <ol className="lb-list" start={4}>
              {rest.map((row, i) => (
                <li key={`${row.name}-${row.at}`}>
                  <span className="lb-n">{i + 4}</span>
                  <b>{row.name}</b>
                  <small>{row.stars} ★ · {row.coins} coins</small>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

function Academy() {
  const startAcademy = useQuiz((s) => s.startAcademy);
  const subjects = academySubjects();
  const tones = ["is-sky", "is-ember", "is-leaf", "is-grape", "is-sun"];
  return (
    <section className="sx">
      <header className="sx-hero is-sky">
        <span className="sx-hero-icon" aria-hidden><BookOpen /></span>
        <div>
          <h2>Academy</h2>
          <p>Primary Year 1 subjects. Six questions a sitting, no lives lost.</p>
        </div>
      </header>
      <div className="ac-grid">
        {subjects.map((subject, i) => (
          <button key={subject.subject} type="button" onClick={() => startAcademy(subject.subject)} className={cn("ac", tones[i % tones.length])}>
            <span className="ac-icon" aria-hidden><BookOpen /></span>
            <b>{subject.subject}</b>
            <small>{subject.count} questions</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function Summary() {
  const note = useQuiz((s) => s.summaryNote);
  const park = useQuiz((s) => s.park);
  const go = useQuiz((s) => s.go);
  return (
    <section className="sx rs">
      <div className="rs-card">
        <span className="rs-rays" aria-hidden />
        <span className="rs-medal is-icon" aria-hidden>
          <Trophy />
        </span>
        <h2 className="rs-title">Well done!</h2>
        <p className="rs-sub is-big">{note}</p>
        <div className="rs-actions">
          <button type="button" onClick={() => go("snake")} className="sx-back">
            <Gamepad2 aria-hidden /> Word Snake
          </button>
          <button type="button" onClick={() => park("map")} className="qz-next">
            Back to my journey
          </button>
        </div>
      </div>
      <QuickFeedback context="finished a land" />
    </section>
  );
}

export function Certificate() {
  const name = useQuiz((s) => s.name);
  const totalStars = useQuiz((s) => s.totalStars);
  const coins = useQuiz((s) => s.coins);
  const bestStreak = useQuiz((s) => s.bestStreak);
  const park = useQuiz((s) => s.park);
  const season = useQuiz((s) => s.season);
  return (
    <section className="sx">
      <div className="ct">
        <div className="ct-frame">
          <span className="ct-seal" aria-hidden>
            <img src={APP.mark} alt="" />
          </span>
          <p className="ct-kicker">{IS_KINGS ? "King's Bible Quest" : `${APP.name} expedition`}</p>
          <h2 className="ct-title">{IS_KINGS ? "Bible Quest certificate" : season === 2 ? "Moonlight Trail certificate" : "Trail certificate"}</h2>
          <p className="ct-line">This certifies that</p>
          <p className="ct-name">{name}</p>
          <p className="ct-line">
            ticked every {APP.landWord}{season === 2 ? " in Season 2" : ""} on the journey.
          </p>
          <div className="ct-stats">
            <span><b>{totalStars}</b><small>stars</small></span>
            <span><b>{coins}</b><small>coins</small></span>
            <span><b>{bestStreak}</b><small>best streak</small></span>
          </div>
          <p className="ct-date">{todayKey()}</p>
        </div>
        <button type="button" onClick={() => park("map")} className="qz-next">
          {season === 1 ? "On to Season 2" : "Back to my journey"}
        </button>
      </div>
    </section>
  );
}
