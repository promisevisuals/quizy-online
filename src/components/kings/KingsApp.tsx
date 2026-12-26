/**
 * King's Bible Quest: its own storybook look, built on the shared quiz engine (store + logic).
 * Screens here: opening, welcome, home (journey, challenges, games, more), question, break, results, shop.
 * Rarer screens (weekly card, online battle, command center, the fun games) reuse the shared components.
 */
import { SoundButton } from "@/components/SoundButton";
import { play as playSound } from "@/lib/sound/engine";
import { useQuizSounds } from "@/lib/sound/useQuizSounds";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpenText,
  CircleHelp,
  Hourglass,
  Waves,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Medal,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { seasonTwoKey, seasonTwoPass, seasonTwoSeconds, useQuiz } from "@/lib/quiz/store";
import { PAINTINGS, paintingUrl, sceneFallback } from "@/lib/kings-art";
import { ADVANCED_MODES, lands, speak, stopSpeak, todayKey, weekKey, type Age, type Difficulty, type PlayItem } from "@/lib/quiz/logic";
import { signOut, trackVisit, useQuizSession, type PublicFlags } from "@/lib/quiz/cloud";
import { startEngagement } from "@/lib/quiz/engage";
import { CloudSync } from "@/components/quiz/CloudSync";
import { HelpMap } from "@/components/quiz/HelpMap";
import { ShareQuizyButton } from "@/components/quiz/ShareQuizy";
import { BattleRoom } from "@/components/quiz/BattleRoom";
import { CommandCenter } from "@/components/quiz/CommandCenter";
import { Weekly } from "@/components/quiz/WeeklyChallenge";
import { Bricks } from "@/components/quiz/Bricks";
import { Whot } from "@/components/quiz/Whot";
import { Match3 } from "@/components/quiz/Match3";
import { Bounce } from "@/components/quiz/Bounce";
import { WordSnake } from "@/components/quiz/WordSnake";
import { WonderWorld } from "@/components/quiz/WonderWorld";
import { LAND_LINKS } from "@/lib/quiz/landLinks";
import { BIBLE_ADULTS, BIBLE_KIDS } from "@/lib/quiz/wonders";
import { LabelLab } from "@/components/quiz/LabelLab";
import { QuickFeedback } from "@/components/quiz/QuickFeedback";
import { Certificate, Duel, Inbox, InstallButton } from "@/components/quiz/QuizApp";
import { FUN_GAMES, gameAccess, passMark, passedLands } from "@/lib/quiz/unlocks";
import { WHATSAPP_LINK } from "@/lib/quiz/contact";
import { APP } from "@/lib/app";
import { KqStories } from "@/components/kings/Stories";
import { LegalLink } from "@/components/LegalNotice";

const OPEN_FLAGS: PublicFlags = {
  maintenance: false,
  registrationsEnabled: true,
  featureBattle: true,
  featureDaily: true,
  featureAcademy: false,
  featureNews: true,
  featureSports: true,
  announcement: "",
  forceUpdate: false,
  minAppVersion: "",
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

type Land = (typeof lands)[number];
type HomeTab = "journey" | "stories" | "challenge" | "games" | "more";

/** Bible sections grouped for the journey. */
const GROUPS: { id: string; title: string; note: string; ids: string[] }[] = [
  { id: "fe", title: "Christmas & Easter", note: "The great feasts of the year", ids: ["christmas", "easter"] },
  { id: "ot", title: "The Old Testament", note: "From the Garden to the prophets", ids: ["creation", "patriarchs", "exodus", "kings", "prophets", "psalms"] },
  { id: "nt", title: "The New Testament", note: "Jesus and the early church", ids: ["jesus", "miracles", "parables", "cross", "church"] },
  { id: "tr", title: "Bible Treasures", note: "People, words and wonders", ids: ["women", "families", "whosaid", "whywhen", "books", "verses", "animals"] },
];

/** Verse of the day (King James Version, public domain). */
const VERSES: [string, string][] = [
  ["Thy word is a lamp unto my feet, and a light unto my path.", "Psalm 119:105"],
  ["The LORD is my shepherd; I shall not want.", "Psalm 23:1"],
  ["I can do all things through Christ which strengtheneth me.", "Philippians 4:13"],
  ["Be ye kind one to another, tenderhearted, forgiving one another.", "Ephesians 4:32"],
  ["Trust in the LORD with all thine heart.", "Proverbs 3:5"],
  ["This is the day which the LORD hath made; we will rejoice and be glad in it.", "Psalm 118:24"],
  ["Suffer little children to come unto me.", "Matthew 19:14"],
  ["Be strong and of a good courage; be not afraid.", "Joshua 1:9"],
  ["God is love.", "1 John 4:8"],
  ["Children, obey your parents in the Lord: for this is right.", "Ephesians 6:1"],
  ["Let your light so shine before men.", "Matthew 5:16"],
  ["What time I am afraid, I will trust in thee.", "Psalm 56:3"],
  ["Be still, and know that I am God.", "Psalm 46:10"],
  ["A soft answer turneth away wrath.", "Proverbs 15:1"],
];

const PRAISE = ["Well done, good and faithful servant!", "Amen! That's right!", "Hallelujah! Correct!", "Wonderful! You know your Bible!", "Blessed! Spot on!"];
const COMFORT = ["Good try! Let's read it together.", "Not quite. Here's what the Bible says.", "Keep going. Every question teaches us something."];

const GEMS = [
  { name: "Ruby", cls: "is-ruby" },
  { name: "Sapphire", cls: "is-sapphire" },
  { name: "Emerald", cls: "is-emerald" },
  { name: "Topaz", cls: "is-topaz" },
];

const LEVEL_TEXT: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", difficult: "Hard", advanced: "Expert" };
const LEVEL_NOTE: Record<Difficulty, string> = {
  easy: "A small flame to start",
  medium: "A steady light",
  difficult: "A bright lamp",
  advanced: "A blazing lamp: the hardest questions",
};

/** A classic painting for a section, in a gilded frame. Falls back to the drawn scene if it can't load. */
function Painting({ id, className, eager, width = 640 }: { id: string; className?: string; eager?: boolean; width?: number }) {
  const [failed, setFailed] = useState(false);
  const art = PAINTINGS[id];
  const src = failed || !art ? sceneFallback(id) : paintingUrl(id, width);
  return (
    <img
      src={src}
      alt={art && !failed ? `${art.title}, by ${art.artist}` : ""}
      className={cx(className, (failed || !art) && "is-drawn")}
      style={art?.focus ? { objectPosition: art.focus } : undefined}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII"];

/** Deeper Waters opens after the original 16 sections, so the newer sections don't lock it again. */
const CORE_SECTIONS = ["creation", "patriarchs", "exodus", "kings", "prophets", "psalms", "jesus", "miracles", "parables", "cross", "church", "women", "whosaid", "books", "verses", "animals"];

/** Western Easter Sunday for a year (anonymous Gregorian algorithm). */
function easterDay(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}

/** Which feast is near: Christmas from 20 November to 6 January, Easter in the six weeks before it and the week after. */
function feastNow(now = new Date()): { id: "christmas" | "easter"; title: string; line: string } | null {
  const m = now.getMonth(), d = now.getDate();
  if ((m === 10 && d >= 20) || m === 11 || (m === 0 && d <= 6))
    return { id: "christmas", title: "Christmas is coming!", line: "Play the Christmas Story: the angels, the shepherds, the wise men and baby Jesus." };
  const easter = easterDay(now.getFullYear()).getTime();
  const days = (easter - now.getTime()) / 86400000;
  if (days <= 42 && days >= -8)
    return { id: "easter", title: days > 0 ? "Easter is coming!" : "He is risen!", line: "Play the Easter Story: Palm Sunday, the Last Supper, the cross and the empty tomb." };
  return null;
}

function pickOf<T>(list: T[], seed: number) {
  return list[Math.abs(seed) % list.length];
}

function dayNumber() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

// ───────────────────────── shell ─────────────────────────

export function KingsApp() {
  const screen = useQuiz((s) => s.screen);
  const round = useQuiz((s) => s.round);
  const [help, setHelp] = useState(false);
  const [gate, setGate] = useState(true);
  const [tab, setTab] = useState<HomeTab>("journey");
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
      if (params.has("room")) useQuiz.getState().go("battle");
      else if (params.has("weekly") && !useQuiz.getState().round) useQuiz.getState().go("weekly");
    });
  }, []);

  // The opening card waits until the reader taps "Tap to begin".
  const [gateLeaving, setGateLeaving] = useState(false);
  const enter = useCallback(() => {
    playSound("newLand");
    setGateLeaving(true);
    window.setTimeout(() => setGate(false), 450);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen, tab]);

  const immersive = screen === "play" || screen === "bonus" || ["bricks", "whot", "match", "bounce", "battle", "command"].includes(screen);

  return (
    <main className={cx("kq", `kq-on-${screen}`, immersive && "is-immersive")}>
      <KqSky dim={immersive} />
      <CloudSync onFlags={onFlags} />
      <div className="kq-shell">
        {!immersive && <KqHeader onHelp={() => setHelp(true)} />}
        {flags.announcement && <p className="kq-notice">{flags.announcement}</p>}
        {flags.maintenance && <p className="kq-notice">We are doing some work on the app. Playing on this phone still works.</p>}
        <div key={`${screen}-${screen === "map" ? tab : round?.index ?? ""}`} className="kq-screen">
          {screen === "camp" && <KqWelcome flags={flags} />}
          {screen === "map" && <KqHome tab={tab} flags={flags} onTab={setTab} onHelp={() => setHelp(true)} />}
          {screen === "play" && <KqPlay />}
          {screen === "break" && <KqBreak />}
          {screen === "summary" && <KqSummary />}
          {screen === "shop" && <KqShop />}
          {screen === "bonus" && <KqBonus />}
          {screen === "badges" && <KqBadges />}
          {screen === "board" && <KqBoard />}
          {screen === "daily" && <KqDaily />}
          {screen === "weekly" && (
            <KqLegacy title="This week's challenge">
              <Weekly />
            </KqLegacy>
          )}
          {screen === "certificate" && (
            <KqLegacy>
              <Certificate />
            </KqLegacy>
          )}
          {screen === "battle" && (
            <KqLegacy title="Battle a friend" back>
              <BattleRoom />
            </KqLegacy>
          )}
          {screen === "command" && (
            <KqLegacy title="Command Center" back>
              <CommandCenter />
            </KqLegacy>
          )}
          {screen === "academy" && <KqHome tab="journey" flags={flags} onTab={setTab} />}
          {screen === "bricks" && <KqGame><Bricks /></KqGame>}
          {screen === "whot" && <KqGame><Whot /></KqGame>}
          {screen === "match" && <KqGame><Match3 /></KqGame>}
          {screen === "bounce" && <KqGame><Bounce /></KqGame>}
          {screen === "wonders" && <KqWonders />}
          {screen === "snake" && <KqGame><WordSnake /></KqGame>}
          {screen === "label" && <KqGame><LabelLab /></KqGame>}
          {screen === "memory" && <KqHome tab="games" flags={flags} onTab={setTab} />}
        </div>
        {!immersive && <KqFooter />}
      </div>
      {screen === "map" && <KqNav tab={tab} onTab={setTab} />}
      {gate && <KqGate leaving={gateLeaving} onEnter={enter} />}
      {help && <HelpMap onClose={() => setHelp(false)} />}
    </main>
  );
}

function KqSky({ dim }: { dim?: boolean }) {
  return (
    <div className={cx("kq-hall", dim && "is-dim")} aria-hidden="true">
      <span className="kq-hall-arches" />
      <span className="kq-hall-glow is-1" />
      <span className="kq-hall-glow is-2" />
      <span className="kq-hall-dust" />
    </div>
  );
}

function KqGate({ onEnter, leaving }: { onEnter: () => void; leaving: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && onEnter();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEnter]);
  return (
    <button type="button" className={cx("kq-gate", leaving && "is-leaving")} onClick={onEnter} aria-label="Tap to begin King's Bible Quest">
      <span className="kq-gate-sky" aria-hidden>
        {Array.from({ length: 40 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 53) % 100}%`, top: `${(i * 29) % 62}%`, animationDelay: `${(i % 9) * 0.35}s` }} />
        ))}
        <span className="kq-gate-dune" />
        <span className="kq-gate-dune is-back" />
      </span>
      <span className="kq-gate-card">
        <img src={APP.mark} alt="King's Bible Quest" className="kq-gate-logo" />
        <span className="kq-gate-verse">
          “Thy word is a lamp unto my feet, and a light unto my path.”
          <em>Psalm 119:105</em>
        </span>
        <span className="kq-gate-tap">Tap to begin</span>
      </span>
      <span className="kq-gate-credit">A PromiseVisuals app</span>
    </button>
  );
}

function KqHeader({ onHelp }: { onHelp: () => void }) {
  const screen = useQuiz((s) => s.screen);
  const name = useQuiz((s) => s.name);
  const role = useQuiz((s) => s.role);
  const voiceOn = useQuiz((s) => s.voiceOn);
  const toggleVoice = useQuiz((s) => s.toggleVoice);
  const park = useQuiz((s) => s.park);
  const go = useQuiz((s) => s.go);
  const shopForced = useQuiz((s) => s.shopForced);
  const showBack = screen !== "camp" && screen !== "map" && !shopForced;

  return (
    <header className="kq-header">
      <div className="kq-header-side">
        {showBack ? (
          <button type="button" className="kq-round" onClick={() => park("map")} aria-label="Back to home">
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        ) : (
          <button type="button" className="kq-round" onClick={onHelp} aria-label="How to play">
            <CircleHelp className="size-5" aria-hidden />
          </button>
        )}
        <SoundButton className="kq-round" />
      </div>
      <button type="button" className="kq-crest" onClick={() => park(name ? "map" : "camp")}>
        <img src={APP.mark} alt="" />
        <span>
          <small>King's</small>
          Bible Quest
        </span>
      </button>
      <div className="kq-header-side is-end">
        {role === "owner" && (
          <button type="button" className="kq-round is-gold" onClick={() => go("command")} aria-label="Command Center">
            <Shield className="size-5" aria-hidden />
          </button>
        )}
        <button
          type="button"
          className="kq-round"
          aria-pressed={voiceOn}
          onClick={() => {
            if (voiceOn) stopSpeak();
            toggleVoice();
          }}
          aria-label={voiceOn ? "Turn reading aloud off" : "Turn reading aloud on"}
        >
          {voiceOn ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
        </button>
      </div>
    </header>
  );
}

function KqFooter() {
  return (
    <div className="kq-footer">
      <p>
        A <b>PromiseVisuals</b> app · Scripture quotes from the King James Version
      </p>
      <LegalLink />
    </div>
  );
}

function KqMedals({ compact }: { compact?: boolean }) {
  const lives = useQuiz((s) => s.lives);
  const coins = useQuiz((s) => s.coins);
  const streak = useQuiz((s) => s.streak);
  const hints = useQuiz((s) => s.hints);
  const go = useQuiz((s) => s.go);
  const items: { label: string; value: number; icon: LucideIcon; cls: string; onClick: () => void }[] = [
    { label: "Hearts", value: lives, icon: Heart, cls: "is-heart", onClick: () => go("shop") },
    { label: "Coins", value: coins, icon: Coins, cls: "is-coin", onClick: () => go("shop") },
    { label: "Streak", value: streak, icon: Flame, cls: "is-flame", onClick: () => go("badges") },
    { label: "Hints", value: hints, icon: Lightbulb, cls: "is-hint", onClick: () => go("shop") },
  ];
  return (
    <div className={cx("kq-medals", compact && "is-compact")}>
      {items.map((m) => (
        <button key={m.label} type="button" className={cx("kq-medal", m.cls)} onClick={m.onClick} aria-label={`${m.label}: ${m.value}`}>
          <span className="kq-medal-coin">
            <m.icon className="size-4" aria-hidden />
          </span>
          <b>{m.value}</b>
          {!compact && <small>{m.label}</small>}
        </button>
      ))}
    </div>
  );
}

// ───────────────────────── welcome ─────────────────────────

function KqWelcome({ flags }: { flags: PublicFlags }) {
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
  const { user } = useQuizSession();

  const paths: { id: Age; title: string; sub: string; art: string }[] = [
    { id: "young", title: "Little Lambs", sub: "Kids", art: "/art/kings/kids.svg" },
    { id: "old", title: "Shepherds", sub: "Teens & grown-ups", art: "/art/kings/adults.svg" },
  ];
  const levels: Difficulty[] = ["easy", "medium", "difficult", "advanced"];

  return (
    <form
      className="kq-welcome"
      onSubmit={(event) => {
        event.preventDefault();
        begin();
      }}
    >
      <div className="kq-scroll">
        <p className="kq-eyebrow">Shalom! Welcome, friend</p>
        <h1 className="kq-title">Who is reading today?</h1>
        <label className="kq-name">
          <span>Your name</span>
          <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Type your name" autoComplete="off" />
        </label>
      </div>

      <h2 className="kq-step">
        <span>1</span> Choose your path
      </h2>
      <div className="kq-paths" role="radiogroup" aria-label="Who is playing">
        {paths.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={age === p.id} onClick={() => setAge(p.id)} className={cx("kq-path", age === p.id && "is-on")}>
            <img src={p.art} alt="" />
            <span className="kq-path-text">
              <b>{p.title}</b>
              <small>{p.sub}</small>
            </span>
            <span className="kq-path-tick" aria-hidden>
              ✓
            </span>
          </button>
        ))}
      </div>

      <h2 className="kq-step">
        <span>2</span> How bright is your lamp?
      </h2>
      <div className="kq-lamps" role="radiogroup" aria-label="Difficulty">
        {levels.map((lv, i) => (
          <button key={lv} type="button" role="radio" aria-checked={difficulty === lv} onClick={() => setDifficulty(lv)} className={cx("kq-lamp", difficulty === lv && "is-on")}>
            <img src={`/art/kings/lamp-${i + 1}.svg`} alt="" />
            <b>{LEVEL_TEXT[lv]}</b>
          </button>
        ))}
      </div>
      <p className="kq-hint">{LEVEL_NOTE[difficulty]}</p>
      {difficulty === "advanced" && (
        <div className="kq-modes">
          {ADVANCED_MODES.map((mode) => (
            <button key={mode} type="button" onClick={() => setChallenge(mode)} className={cx("kq-chip", challenge === mode && "is-on")}>
              {mode}
            </button>
          ))}
        </div>
      )}

      <button type="submit" className="kq-seal">
        <Crown className="size-5" aria-hidden />
        {round ? "Continue my quest" : "Begin the quest"}
      </button>

      <div className="kq-welcome-extra">
        {user ? (
          <button type="button" className="kq-link" onClick={() => void signOut().catch(() => {})}>
            Signed in as {user.email}. Sign out
          </button>
        ) : (
          <Link to="/login" className="kq-link">
            Sign in to keep your progress on every device
          </Link>
        )}
        {!flags.registrationsEnabled && <p className="kq-hint">New accounts are paused for now.</p>}
        <Inbox />
        <InstallButton />
      </div>
    </form>
  );
}

// ───────────────────────── home ─────────────────────────

function KqHome({ tab, flags, onTab, onHelp }: { tab: HomeTab; flags: PublicFlags; onTab: (t: HomeTab) => void; onHelp?: () => void }) {
  return (
    <div className="kq-home">
      {tab === "journey" && <KqJourney />}
      {tab === "stories" && <KqStories onQuiz={() => onTab("journey")} />}
      {tab === "challenge" && <KqChallenges flags={flags} />}
      {tab === "games" && <KqGames />}
      {tab === "more" && <KqMore onTab={onTab} onHelp={onHelp} />}
    </div>
  );
}

function KqPageTitle({ eyebrow, title, note }: { eyebrow?: string; title: string; note?: string }) {
  return (
    <div className="kq-pagetitle">
      {eyebrow && <p className="kq-eyebrow">{eyebrow}</p>}
      <h1 className="kq-title">{title}</h1>
      {note && <p className="kq-sub">{note}</p>}
    </div>
  );
}

function KqJourney() {
  const name = useQuiz((s) => s.name);
  const landDone = useQuiz((s) => s.landDone);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const totalStars = useQuiz((s) => s.totalStars);
  const round = useQuiz((s) => s.round);
  const season = useQuiz((s) => s.season);
  const setSeason = useQuiz((s) => s.setSeason);
  const go = useQuiz((s) => s.go);
  const abandon = useQuiz((s) => s.abandon);
  const shopForced = useQuiz((s) => s.shopForced);
  const [open, setOpen] = useState<string | null>(null);
  const [casting, setCasting] = useState<string | null>(null);
  const verse = pickOf(VERSES, dayNumber());
  const byId = useMemo(() => new Map(lands.map((l) => [l.id, l])), []);
  const deepOpen = CORE_SECTIONS.every((id) => landDone[id]);
  const feast = feastNow();
  const deep = season === 2 && deepOpen;
  const key = (id: string) => (deep ? seasonTwoKey(id) : id);
  const done = lands.filter((l) => landDone[key(l.id)]).length;
  const order = GROUPS.flatMap((g) => g.ids);
  const nextId = order.find((id) => !landDone[key(id)]) ?? null;

  useEffect(() => {
    if (season === 2 && !deepOpen) setSeason(1);
  }, [season, deepOpen, setSeason]);

  const castLots = () => {
    if (casting) return;
    const pool = lands.filter((l) => !landDone[key(l.id)]);
    const from = pool.length ? pool : lands;
    let hops = 0;
    const id = window.setInterval(() => {
      hops += 1;
      setCasting(lands[Math.floor(Math.random() * lands.length)]?.id ?? null);
      if (hops >= 10) {
        window.clearInterval(id);
        const target = from[Math.floor(Math.random() * from.length)];
        setCasting(null);
        if (target) setOpen(target.id);
      }
    }, 110);
  };

  let stationNo = 0;
  return (
    <section className={cx("kq-journey", deep && "is-deep")}>
      <div className="kq-pilgrim">
        <div className="kq-pilgrim-top">
          <div className="min-w-0">
            <p className="kq-pilgrim-hi">Shalom{name ? "," : ""}</p>
            <h1 className="kq-pilgrim-name">{name || "Friend"}</h1>
            <p className="kq-pilgrim-stars">
              <Sparkles className="size-4" aria-hidden /> {totalStars} {totalStars === 1 ? "star" : "stars"} · {deep ? "Deeper Waters" : "The Journey"}
            </p>
          </div>
          <div className="kq-progress-crown" style={{ "--pct": `${Math.round((done / lands.length) * 100)}%` } as CSSProperties}>
            {deep ? <Waves className="size-5" aria-hidden /> : <Crown className="size-5" aria-hidden />}
            <b>
              {done}/{lands.length}
            </b>
          </div>
        </div>
        <KqMedals compact />
      </div>

      <button type="button" className="ww-door kq-ww-door" onClick={() => go("wonders")}>
        <span className="ww-door-orb" aria-hidden>📜</span>
        <span>
          <b>Did you know? Bible Wonders</b>
          <small>Nearly 500 short, solid Bible facts, with a corner for children and one for grown-ups.</small>
        </span>
      </button>

      {deepOpen ? (
        <div className="kq-seasons" role="tablist" aria-label="Season">
          <button type="button" role="tab" aria-selected={!deep} className={cx("kq-season", !deep && "is-on")} onClick={() => setSeason(1)}>
            <Crown className="size-4" aria-hidden />
            <span>
              <b>The Journey</b>
              <small>Season 1 · complete</small>
            </span>
          </button>
          <button type="button" role="tab" aria-selected={deep} className={cx("kq-season is-deep", deep && "is-on")} onClick={() => setSeason(2)}>
            <Waves className="size-4" aria-hidden />
            <span>
              <b>Deeper Waters</b>
              <small>Season 2 · 8/10 to pass</small>
            </span>
          </button>
        </div>
      ) : (
        <p className="kq-deep-teaser">
          <Waves className="size-4" aria-hidden />
          <span>
            Finish the first {CORE_SECTIONS.length} sections to open <b>Deeper Waters</b>, Season 2. {CORE_SECTIONS.filter((id) => !landDone[id]).length} to go.
          </span>
        </p>
      )}

      <blockquote className="kq-verse">
        <span className="kq-verse-label">
          <BookOpenText className="size-4" aria-hidden /> Verse of the day
        </span>
        <p>“{verse[0]}”</p>
        <cite>{verse[1]}</cite>
      </blockquote>

      {feast && byId.get(feast.id) && (
        <button type="button" className={cx("kq-feast", `is-${feast.id}`)} onClick={() => setOpen(feast.id)}>
          <span className="kq-feast-art">
            <Painting id={feast.id} eager />
          </span>
          <span className="kq-feast-text">
            <b>{feast.title}</b>
            <small>{feast.line}</small>
            <span className="kq-feast-go">{landDone[key(feast.id)] ? "Play it again" : "Start now"}</span>
          </span>
        </button>
      )}

      {round && (
        <div className="kq-resume">
          <span className="kq-resume-art">
            <Painting key={round.landId ?? "verses"} id={round.landId ?? "verses"} />
          </span>
          <div className="min-w-0">
            <p className="kq-eyebrow">Still reading</p>
            <b>{round.title}</b>
            <small>
              Question {round.index + 1} of {round.items.length}
            </small>
          </div>
          <div className="kq-resume-actions">
            <button type="button" className="kq-btn is-royal" onClick={() => go(shopForced ? "shop" : "play")}>
              Continue
            </button>
            <button type="button" className="kq-btn is-plain" onClick={abandon}>
              Stop
            </button>
          </div>
        </div>
      )}

      <button type="button" className={cx("kq-lots", casting && "is-casting")} onClick={castLots}>
        <span className="kq-lots-dice" aria-hidden>
          <i />
          <i />
        </span>
        <span>
          <b>Cast lots</b>
          <small>Let the app choose a section for you</small>
        </span>
      </button>

      {GROUPS.map((group, gi) => {
        const groupDone = group.ids.filter((id) => landDone[key(id)]).length;
        const rows = group.ids.length;
        const path = Array.from({ length: rows }, (_, i) => {
          const x = i % 2 === 0 ? 28 : 72;
          const y = i * 100 + 50;
          if (i === 0) return `M ${x} 0 L ${x} ${y}`;
          const px = (i - 1) % 2 === 0 ? 28 : 72;
          return `C ${px} ${y - 50}, ${x} ${y - 50}, ${x} ${y}`;
        }).join(" ");
        return (
          <div key={group.id} className={cx("kq-chapter", `is-${group.id}`)}>
            <header className="kq-chapter-head">
              <span className="kq-chapter-cap" aria-hidden>
                {group.title.replace(/^The /, "")[0]}
              </span>
              <div className="min-w-0">
                <small>Book {ROMAN[gi]}</small>
                <h2>{group.title}</h2>
                <p>
                  {group.note} · {groupDone}/{rows} read
                </p>
              </div>
            </header>
            <div className="kq-road" style={{ "--rows": rows } as CSSProperties}>
              <svg className="kq-road-path" viewBox={`0 0 100 ${rows * 100}`} preserveAspectRatio="none" aria-hidden>
                <path d={path} className="kq-road-edge" vectorEffect="non-scaling-stroke" />
                <path d={path} className="kq-road-line" vectorEffect="non-scaling-stroke" />
              </svg>
              {group.ids.map((id, i) => {
                const land = byId.get(id);
                if (!land) return null;
                stationNo += 1;
                const best = landCorrect[key(id)] ?? 0;
                const isDone = !!landDone[key(id)];
                const crowns = Math.round((best / land.count) * 5);
                const isNext = id === nextId;
                return (
                  <button
                    key={id}
                    type="button"
                    className={cx("kq-station", i % 2 === 0 ? "is-left" : "is-right", isDone && "is-done", isNext && "is-next", casting === id && "is-lit")}
                    onClick={() => setOpen(id)}
                    aria-label={`${land.name}${isDone ? ", read" : ""}${isNext ? ", next" : ""}. Best ${best} of ${land.count}`}
                  >
                    <span className="kq-frame">
                      <Painting id={id} />
                      {isNext && <span className="kq-next-tag">Next</span>}
                    </span>
                    <span className="kq-plaque">
                      <small>{ROMAN[stationNo - 1]}</small>
                      <b>{land.name}</b>
                      <span className="kq-card-crowns" aria-hidden>
                        {Array.from({ length: 5 }, (_, k) => (
                          <i key={k} className={k < crowns ? "is-on" : ""} />
                        ))}
                      </span>
                    </span>
                    {isDone && (
                      <span className="kq-wax" aria-hidden>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {open && byId.get(open) && <KqSectionSheet land={byId.get(open)!} deep={deep} onClose={() => setOpen(null)} />}
    </section>
  );
}

function KqSectionSheet({ land, deep, onClose }: { land: Land; deep: boolean; onClose: () => void }) {
  const startLand = useQuiz((s) => s.startLand);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const landDone = useQuiz((s) => s.landDone);
  const age = useQuiz((s) => s.age);
  const difficulty = useQuiz((s) => s.difficulty);
  const k = deep ? seasonTwoKey(land.id) : land.id;
  const best = landCorrect[k] ?? 0;
  const done = !!landDone[k];
  const art = PAINTINGS[land.id];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="kq-sheet-wrap" role="dialog" aria-modal="true" aria-label={land.name} onClick={onClose}>
      <div className={cx("kq-sheet", deep && "is-deep")} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="kq-sheet-close" onClick={onClose} aria-label="Close">
          <X className="size-5" aria-hidden />
        </button>
        <figure className="kq-sheet-art">
          <span className="kq-frame is-big">
            <Painting id={land.id} eager width={960} />
          </span>
          {art && (
            <figcaption>
              <i>{art.title}</i> · {art.artist}, {art.year}
            </figcaption>
          )}
        </figure>
        <div className="kq-sheet-body">
          <p className="kq-eyebrow">
            {deep ? "Deeper Waters · " : ""}
            {done ? `Read · best ${best}/${land.count}` : `${land.count} questions`}
          </p>
          <h2 className="kq-title">{land.name}</h2>
          <p className="kq-sub">{APP.blurbs[land.id]}</p>
          <p className="kq-sheet-meta">
            <span>{age === "young" ? "Little Lambs" : "Shepherds"}</span>
            <span>{LEVEL_TEXT[difficulty]}{deep ? " +1" : ""}</span>
            <span>3 hearts</span>
            {deep && (
              <span className="is-deep">
                <Hourglass className="size-3.5" aria-hidden /> {seasonTwoSeconds(age)}s · pass {seasonTwoPass(land.count)}/{land.count}
              </span>
            )}
          </p>
          <button
            type="button"
            className="kq-seal"
            onClick={() => {
              onClose();
              startLand(land.id);
            }}
          >
            <BookOpenText className="size-5" aria-hidden />
            {done ? "Read it again" : "Start reading"}
          </button>
        </div>
      </div>
    </div>,
    document.querySelector("main.kq") ?? document.body,
  );
}

function KqChallenges({ flags }: { flags: PublicFlags }) {
  const dailyDone = useQuiz((s) => s.dailyDone);
  const dailyDate = useQuiz((s) => s.dailyDate);
  const dailyScore = useQuiz((s) => s.dailyScore);
  const startDaily = useQuiz((s) => s.startDaily);
  const weekly = useQuiz((s) => s.weekly);
  const startWeekly = useQuiz((s) => s.startWeekly);
  const go = useQuiz((s) => s.go);
  const dailyToday = dailyDone && dailyDate === todayKey();
  const weekDone = weekly?.week === weekKey() ? weekly : null;

  return (
    <section className="kq-panel">
      <KqPageTitle eyebrow="Challenges" title="The Arena of Faith" note="New questions every day and every week." />
      <div className="kq-tiles">
        {flags.featureDaily && (
          <button type="button" className="kq-tile is-dawn" onClick={() => (dailyToday ? go("daily") : startDaily())}>
            <span className="kq-tile-icon">
              <Sparkles className="size-7" aria-hidden />
            </span>
            <b>Daily Manna</b>
            <small>{dailyToday ? `Done today · ${dailyScore}/5` : "5 questions · 75 coins"}</small>
          </button>
        )}
        <button type="button" className="kq-tile is-royal" onClick={() => (weekDone ? go("weekly") : startWeekly())}>
          <span className="kq-tile-icon">
            <Medal className="size-7" aria-hidden />
          </span>
          <b>Weekly Challenge</b>
          <small>{weekDone ? `You scored ${weekDone.correct}/${weekDone.total}` : "10 questions · share your score"}</small>
        </button>
        {flags.featureBattle && (
          <button type="button" className="kq-tile is-sea" onClick={() => go("battle")}>
            <span className="kq-tile-icon">
              <Wifi className="size-7" aria-hidden />
            </span>
            <b>Play online</b>
            <small>Make a room and invite friends</small>
          </button>
        )}
        <button type="button" className="kq-tile is-olive" onClick={() => go("board")}>
          <span className="kq-tile-icon">
            <Trophy className="size-7" aria-hidden />
          </span>
          <b>Hall of Faith</b>
          <small>Top scores on this phone</small>
        </button>
      </div>
      <div className="kq-duel">
        <p className="kq-eyebrow">
          <Swords className="size-4" aria-hidden /> Two players, one phone
        </p>
        <Duel />
      </div>
    </section>
  );
}

function KqMore({ onTab, onHelp }: { onTab: (t: HomeTab) => void; onHelp?: () => void }) {
  const go = useQuiz((s) => s.go);
  const park = useQuiz((s) => s.park);
  const name = useQuiz((s) => s.name);
  const { user } = useQuizSession();
  return (
    <section className="kq-panel">
      <KqPageTitle eyebrow="Your scroll" title={name || "My things"} />
      <div className="kq-list">
        {onHelp && (
          <button type="button" className="kq-row" onClick={onHelp}>
            <CircleHelp className="size-5" aria-hidden /> <span>Help: how to play</span>
          </button>
        )}
        <button type="button" className="kq-row" onClick={() => go("badges")}>
          <Medal className="size-5" aria-hidden /> <span>My badges</span>
        </button>
        <button type="button" className="kq-row" onClick={() => go("shop")}>
          <ShoppingBag className="size-5" aria-hidden /> <span>Market (hearts and hints)</span>
        </button>
        <button type="button" className="kq-row" onClick={() => park("camp")}>
          <Users className="size-5" aria-hidden /> <span>Change name, path or lamp</span>
        </button>
        <button type="button" className="kq-row" onClick={() => go("wonders")}>
          <Sparkles className="size-5" aria-hidden /> <span>Did you know? Bible Wonders</span>
        </button>
        <button type="button" className="kq-row" onClick={() => onTab("games")}>
          <Gamepad2 className="size-5" aria-hidden /> <span>Game Courtyard</span>
        </button>
        {user ? (
          <button type="button" className="kq-row" onClick={() => void signOut().catch(() => {})}>
            <Shield className="size-5" aria-hidden /> <span>Sign out ({user.email})</span>
          </button>
        ) : (
          <Link to="/login" className="kq-row">
            <Shield className="size-5" aria-hidden /> <span>Sign in to save progress</span>
          </Link>
        )}
        <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="kq-row">
          <Heart className="size-5" aria-hidden /> <span>Parents: chat with us on WhatsApp</span>
        </a>
      </div>
      <div className="kq-share">
        <ShareQuizyButton variant="card" />
      </div>
      <InstallButton />
      <Inbox />
    </section>
  );
}

const GAME_ART_BG: Record<string, string> = { bricks: "is-night", whot: "is-sea", match: "is-dawn", bounce: "is-olive" };

function KqGames() {
  const go = useQuiz((s) => s.go);
  const landCorrect = useQuiz((s) => s.landCorrect);
  const tickets = useQuiz((s) => s.tickets);
  const owner = useQuiz((s) => s.role === "owner");
  const best = useQuiz((s) => s.arcadeBest);
  const passed = passedLands(landCorrect, lands);
  const [note, setNote] = useState("");
  const bestText: Record<string, string> = {
    bricks: best.bricks ? `Best: ${best.bricks} lines` : "New game",
    whot: best["whot-wins"] ? `Won ${best["whot-wins"]}` : "New game",
    match: best.match ? `Best: level ${best.match}` : "New game",
    bounce: best.bounce ? `Reached level ${best.bounce}` : "New game",
  };
  return (
    <section className="kq-panel">
      <div className="kq-games-head">
        <KqPageTitle eyebrow="Earned by learning" title="Game Courtyard" />
        <span className="kq-tickets" aria-label={owner ? "Owner: free play" : `${tickets} game tickets`}>
          <Ticket className="size-5" aria-hidden />
          <b>{owner ? "Free" : tickets}</b>
          <small>{owner ? "owner" : tickets === 1 ? "ticket" : "tickets"}</small>
        </span>
      </div>
      <p className="kq-sub">
        Score {passMark(10)}/10 or more in a section to win 3 tickets and open more ticket games.
      </p>
      <div className="kq-games">
        {FUN_GAMES.map((game, i) => {
          const access = gameAccess(game, passed, tickets, owner);
          const locked = !access.open && access.reason === "locked";
          return (
            <button
              key={game.id}
              type="button"
              className={cx("kq-game-card", GAME_ART_BG[game.id], locked && "is-locked")}
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => {
                if (access.open) go(game.id);
                else if (access.reason === "locked")
                  setNote(`${game.name} opens when you pass ${game.needLands} ${game.needLands === 1 ? "section" : "sections"} with ${passMark(10)}/10 or more. You have passed ${passed}.`);
                else setNote("No tickets left. Play a section and score 7/10 or more to win 3 more.");
              }}
            >
              <span className="kq-game-art">
                <img src={game.art} alt="" />
                {locked && (
                  <span className="kq-game-lock">
                    <Lock className="size-6" aria-hidden />
                    <small>
                      {passed}/{game.needLands}
                    </small>
                  </span>
                )}
              </span>
              <b>{game.name}</b>
              <small>{locked ? `Pass ${game.needLands} ${game.needLands === 1 ? "section" : "sections"}` : bestText[game.id]}</small>
            </button>
          );
        })}
      </div>
      <p className="kq-sub mt-4">Free learning games</p>
      <div className="kq-games">
        {[
          { id: "snake" as const, name: "Word Snake", art: "/art/games/snake.svg", note: "Spell words as you slither" },
          { id: "label" as const, name: "Label Lab", art: "/art/games/label.svg", note: "Explore body, plants and nature" },
        ].map((game, i) => (
          <button key={game.id} type="button" className={cx("kq-game-card", i === 0 ? "is-sea" : "is-dawn")} onClick={() => go(game.id)}>
            <span className="kq-game-art"><img src={game.art} alt="" /></span>
            <b>{game.name}</b>
            <small>{game.note}</small>
          </button>
        ))}
      </div>
      {note && (
        <p className="kq-scroll kq-done-note" role="status">
          {note}
        </p>
      )}
    </section>
  );
}

function KqNav({ tab, onTab }: { tab: HomeTab; onTab: (t: HomeTab) => void }) {
  const items: { id: HomeTab; label: string; icon: LucideIcon }[] = [
    { id: "journey", label: "Journey", icon: MapIcon },
    { id: "stories", label: "Stories", icon: BookOpenText },
    { id: "challenge", label: "Challenges", icon: Trophy },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "more", label: "Me", icon: Users },
  ];
  return (
    <nav className="kq-nav" aria-label="Main">
      {items.map((it) => (
        <button key={it.id} type="button" className={cx("kq-nav-btn", tab === it.id && "is-on")} aria-current={tab === it.id ? "page" : undefined} onClick={() => onTab(it.id)}>
          <it.icon className="size-5" aria-hidden />
          <span>{it.label}</span>
        </button>
      ))}
    </nav>
  );
}

// ───────────────────────── play ─────────────────────────

function KqHourglass({ seconds, onUp }: { seconds: number; onUp: () => void }) {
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
  return (
    <span className={cx("kq-hourglass", left <= 5 && "is-low")} style={{ "--sand": `${(left / seconds) * 100}%` } as CSSProperties} role="timer" aria-label={`${Math.ceil(left)} seconds left`}>
      <span className="kq-hourglass-glass" aria-hidden>
        <i className="is-top" />
        <i className="is-bottom" />
      </span>
      <b>{Math.ceil(left)}</b>
    </span>
  );
}

function KqPlay() {
  const age = useQuiz((s) => s.age);
  const round = useQuiz((s) => s.round);
  const voiceOn = useQuiz((s) => s.voiceOn);
  const hints = useQuiz((s) => s.hints);
  const lives = useQuiz((s) => s.lives);
  const answerChoice = useQuiz((s) => s.answerChoice);
  const submitSpell = useQuiz((s) => s.submitSpell);
  const useHint = useQuiz((s) => s.useHint);
  const next = useQuiz((s) => s.next);
  const park = useQuiz((s) => s.park);
  const battlePick = useQuiz((s) => s.battlePick);
  const battleAdvance = useQuiz((s) => s.battleAdvance);
  const [draft, setDraft] = useState("");
  const item = round?.items[round.index];

  useEffect(() => setDraft(""), [round?.index, round?.mode]);

  useEffect(() => {
    if (!voiceOn || !item || round?.revealed) return;
    speak(item.kind === "spell" ? item.word : item.q);
  }, [voiceOn, item, round?.index, round?.revealed, round?.phase]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement) return;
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
    return (
      <section className="kq-panel kq-center">
        <p className="kq-sub">No question is open. Pick a section on your journey.</p>
        <button type="button" className="kq-seal" onClick={() => park("map")}>
          Back to the journey
        </button>
      </section>
    );
  }

  if (round.mode === "battle" && round.phase === "pass") {
    return (
      <section className="kq-panel kq-center kq-pass">
        <p className="kq-eyebrow">Pass the phone</p>
        <h1 className="kq-title">{round.p2Name}, it's your turn</h1>
        <p className="kq-sub">No peeking at the first answer!</p>
        <button type="button" className="kq-seal" onClick={battleAdvance}>
          I am ready
        </button>
      </section>
    );
  }

  const isLand = round.mode === "land";
  const sceneId = round.landId ?? (round.mode === "weekly" ? "verses" : round.mode === "daily" ? "creation" : "books");
  const asking = round.mode === "battle" ? (round.phase === "p2" ? round.p2Name : round.p1Name) : null;
  const seed = round.index * 7 + round.correct * 3 + item.id.length;

  const longQ = item.kind === "choice" && (item.q.length > 110 || item.opts.some((o) => o.length > 42));
  return (
    <section className={cx("kq-play", round.revealed && "is-revealed", longQ && "is-long")}>
      <div className="kq-play-top">
        <button type="button" className="kq-round" onClick={() => park("map")} aria-label="Leave for now (your place is kept)">
          <X className="size-5" aria-hidden />
        </button>
        <div className="kq-play-title">
          <b>{round.title}</b>
          <span>
            Question {round.index + 1} of {round.items.length}
          </span>
        </div>
        {isLand ? (
          <span className="kq-hearts" aria-label={`${lives} hearts left`}>
            {[0, 1, 2].map((i) => (
              <Heart key={i} className={cx("size-5", i < lives ? "is-full" : "is-empty")} aria-hidden />
            ))}
          </span>
        ) : (
          <span className="kq-hearts" />
        )}
      </div>
      <div className="kq-pebbles" aria-hidden>
        {round.items.map((it, i) => {
          const pick = round.picks[i];
          const state =
            i < round.index || (i === round.index && round.revealed)
              ? it.kind === "choice" && pick === it.a
                ? "is-right"
                : "is-wrong"
              : i === round.index
                ? "is-now"
                : "";
          return <i key={it.id + i} className={state} />;
        })}
      </div>

      <div className={cx("kq-stage", round.season === 2 && "is-deep")}>
        <Painting key={sceneId} id={sceneId} className="kq-stage-art" eager width={960} />
        {asking && <p className="kq-asking">{asking}'s turn</p>}
        {round.season === 2 && !round.revealed && (
          <KqHourglass
            key={`${round.title}-${round.index}`}
            seconds={seasonTwoSeconds(age, item.kind === "spell")}
            onUp={() => (item.kind === "choice" ? answerChoice(-1) : submitSpell(draft))}
          />
        )}
      </div>

      {item.kind === "choice" ? (
        <KqChoice item={item} round={round} onPick={(i) => (round.mode === "battle" ? battlePick(i) : answerChoice(i))} seed={seed} />
      ) : (
        <form
          className="kq-scroll kq-question"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            if (!round.revealed) submitSpell(draft);
          }}
        >
          <h2>Spell the word</h2>
          <p className="kq-sub">{item.hint}</p>
          <button type="button" className="kq-btn is-plain" onClick={() => speak(item.word)}>
            <Volume2 className="size-4" aria-hidden /> Hear it
          </button>
          <input className="kq-spell" value={draft} onChange={(e) => setDraft(e.target.value)} disabled={round.revealed} aria-label="Your spelling" />
          {!round.revealed && (
            <button type="submit" className="kq-seal">
              Check
            </button>
          )}
        </form>
      )}

      {!round.revealed && round.mode === "land" && item.kind === "choice" && (
        <div className="kq-tools">
          <button type="button" className="kq-tool" onClick={useHint} disabled={hints <= 0}>
            <img src="/art/kings/lamp-2.svg" alt="" />
            <span>
              <b>Light a lamp</b>
              <small>Removes a wrong answer · {hints} left</small>
            </span>
          </button>
          {voiceOn && (
            <button type="button" className="kq-tool is-small" onClick={() => speak(item.q)} aria-label="Read the question aloud">
              <Volume2 className="size-5" aria-hidden />
            </button>
          )}
        </div>
      )}

      {round.revealed && round.mode !== "battle" && (
        <button type="button" className="kq-seal is-next" onClick={next}>
          {round.index === round.items.length - 1 ? "Finish the section" : "Next question"}
        </button>
      )}

      {round.mode === "battle" && round.phase === "reveal" && item.kind === "choice" && (
        <div className="kq-scroll kq-duel-result">
          <p>
            {round.p1Name} {round.p1Pick === item.a ? "✓" : "✗"} · {round.p2Name} {round.picks[round.index] === item.a ? "✓" : "✗"}
          </p>
          <b>
            {round.p1Score} – {round.p2Score}
          </b>
          <button type="button" className="kq-seal" onClick={battleAdvance}>
            {round.index === round.items.length - 1 ? "See who won" : "Next round"}
          </button>
        </div>
      )}
    </section>
  );
}

function KqChoice({
  item,
  round,
  onPick,
  seed,
}: {
  item: Extract<PlayItem, { kind: "choice" }>;
  round: NonNullable<ReturnType<typeof useQuiz.getState>["round"]>;
  onPick: (i: number) => void;
  seed: number;
}) {
  const locked = round.mode === "battle" ? round.phase === "reveal" || round.phase === "pass" : round.revealed;
  const picked = round.picks[round.index];
  const show = round.mode === "battle" ? round.phase === "reveal" : round.revealed;
  const right = show && picked === item.a;
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (show) window.setTimeout(() => feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
  }, [show, round.index]);

  return (
    <>
      <div className="kq-scroll kq-question">
        <h2>{item.q}</h2>
      </div>
      <div className="kq-answers">
        {item.opts.map((opt, i) => {
          const hidden = item.hidden.includes(i);
          const isRight = show && i === item.a;
          const isWrong = show && picked === i && i !== item.a;
          return (
            <button
              key={`${item.id}-${i}`}
              type="button"
              disabled={hidden || locked}
              onClick={() => onPick(i)}
              className={cx("kq-answer", GEMS[i]?.cls, hidden && "is-gone", isRight && "is-right", isWrong && "is-wrong", show && !isRight && !isWrong && "is-dim")}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="kq-gem" aria-hidden />
              <span className="kq-answer-text">{opt}</span>
              {isRight && <span className="kq-answer-mark">✓</span>}
              {isWrong && <span className="kq-answer-mark">✗</span>}
            </button>
          );
        })}
      </div>
      {show && round.mode !== "battle" && (
        <div ref={feedbackRef} className={cx("kq-feedback", right ? "is-right" : "is-wrong")} role="status">
          <p className="kq-feedback-head">{right ? pickOf(PRAISE, seed) : pickOf(COMFORT, seed)}</p>
          {item.exp && (
            <p className="kq-feedback-verse">
              <BookOpenText className="size-5 shrink-0" aria-hidden />
              <span>{item.exp}</span>
            </p>
          )}
        </div>
      )}
    </>
  );
}

// ───────────────────────── after a section ─────────────────────────

function KqBreak() {
  const card = useQuiz((s) => s.breakCard);
  const shown = useQuiz((s) => s.breakShown);
  const revealBreak = useQuiz((s) => s.revealBreak);
  const continueBreak = useQuiz((s) => s.continueBreak);
  const ticketNote = useQuiz((s) => s.ticketNote);
  const clearTicketNote = useQuiz((s) => s.clearTicketNote);
  const result = useQuiz((s) => s.lastResult);
  const setSeason = useQuiz((s) => s.setSeason);
  const startLand = useQuiz((s) => s.startLand);
  if (!card) return null;
  const crowns = result ? Math.round((result.correct / result.count) * 5) : 0;
  const perfect = !!result && result.correct >= result.count;
  const missedDeep = !!result && result.season === 2 && !result.ticked;
  const headline = !result ? "Section complete" : perfect ? "Perfect! Glory to God!" : missedDeep ? "So close!" : result.correct >= passMark(result.count) ? "Well done!" : "Good effort!";
  const sub = !result
    ? ticketNote
    : missedDeep
      ? `Deeper Waters needs ${seasonTwoPass(result.count)}/${result.count} to mark this section read. Try again!`
      : result.tickets > 0
        ? `Section read. You won ${result.tickets} game tickets!`
        : `Section read. Score ${passMark(result.count)} or more to win game tickets.`;
  return (
    <section className="kq-panel kq-center kq-break">
      {result && (
        <div className={cx("kq-result", result.season === 2 && "is-deep", perfect && "is-perfect")}>
          <span className="kq-result-rays" aria-hidden />
          <span className="kq-frame is-medal">
            <Painting id={result.landId} eager />
          </span>
          <p className="kq-eyebrow">{result.season === 2 ? `Deeper Waters · ${result.title}` : result.title}</p>
          <h1 className="kq-title">{headline}</h1>
          <p className="kq-result-score">
            <b>{result.correct}</b> / {result.count}
          </p>
          <div className="kq-result-crowns" aria-label={`${crowns} of 5 crowns`}>
            {Array.from({ length: 5 }, (_, k) => (
              <Crown key={k} className={cx("size-7", k < crowns && "is-on")} style={{ animationDelay: `${200 + k * 140}ms` }} aria-hidden />
            ))}
          </div>
          <p className="kq-sub">{sub}</p>
          <p className="kq-result-gifts">
            <span>
              <Coins className="size-4" aria-hidden /> +{result.coins} coins
            </span>
            {result.tickets > 0 && (
              <span>
                <Ticket className="size-4" aria-hidden /> +{result.tickets} tickets
              </span>
            )}
          </p>
          <div className="kq-result-actions">
            <button
              type="button"
              className="kq-btn is-plain"
              onClick={() => {
                clearTicketNote();
                setSeason(result.season);
                startLand(result.landId);
              }}
            >
              {missedDeep ? "Try again" : "Read it again"}
            </button>
            <button
              type="button"
              className="kq-btn is-royal"
              onClick={() => {
                clearTicketNote();
                continueBreak();
              }}
            >
              Onward
            </button>
          </div>
          {(LAND_LINKS[result.landId] ?? []).length > 0 && (
            <div className="rs-more kq-more">
              <p className="rs-more-k">Read more</p>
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
      <div className="kq-scroll kq-selah">
        <p className="kq-eyebrow">{card.type === "riddle" ? "Bible riddle" : "Selah · a little pause"}</p>
        <h2>{card.text}</h2>
        {shown ? (
          <p className="kq-selah-answer">{card.answer}</p>
        ) : (
          <button type="button" className="kq-btn is-plain" onClick={revealBreak}>
            {card.type === "riddle" ? "Show the answer" : "Tell me more"} · 3 coins
          </button>
        )}
      </div>
      {!result && (
        <button
          type="button"
          className="kq-seal"
          onClick={() => {
            clearTicketNote();
            continueBreak();
          }}
        >
          Continue the journey
        </button>
      )}
      <QuickFeedback context="finished a section" />
    </section>
  );
}

function KqSummary() {
  const note = useQuiz((s) => s.summaryNote);
  const park = useQuiz((s) => s.park);
  return (
    <section className="kq-panel kq-center">
      <Trophy className="kq-big-icon" aria-hidden />
      <p className="kq-eyebrow">Finished</p>
      <h1 className="kq-title">Well done!</h1>
      <p className="kq-sub">{note}</p>
      <button type="button" className="kq-seal" onClick={() => park("map")}>
        Back to the journey
      </button>
      <QuickFeedback context="finished a challenge" />
    </section>
  );
}

function KqDaily() {
  const dailyDone = useQuiz((s) => s.dailyDone);
  const dailyDate = useQuiz((s) => s.dailyDate);
  const dailyScore = useQuiz((s) => s.dailyScore);
  const startDaily = useQuiz((s) => s.startDaily);
  const done = dailyDone && dailyDate === todayKey();
  return (
    <section className="kq-panel kq-center">
      <p className="kq-eyebrow">Today</p>
      <h1 className="kq-title">Daily Manna</h1>
      <p className="kq-sub">Like manna each morning: five new questions every day. Finish them for 75 coins.</p>
      {done ? (
        <p className="kq-scroll kq-done-note">You've gathered today's manna: {dailyScore} of 5. Come back tomorrow!</p>
      ) : (
        <button type="button" className="kq-seal" onClick={startDaily}>
          Gather today's manna
        </button>
      )}
    </section>
  );
}

function KqShop() {
  const coins = useQuiz((s) => s.coins);
  const lives = useQuiz((s) => s.lives);
  const hints = useQuiz((s) => s.hints);
  const shopForced = useQuiz((s) => s.shopForced);
  const buyLife = useQuiz((s) => s.buyLife);
  const refillHints = useQuiz((s) => s.refillHints);
  const openBonus = useQuiz((s) => s.openBonus);
  const abandon = useQuiz((s) => s.abandon);
  const park = useQuiz((s) => s.park);
  return (
    <section className="kq-panel">
      <KqPageTitle
        eyebrow={shopForced ? "Out of hearts" : "The market"}
        title={shopForced ? "Rest a moment" : "Market Square"}
        note={shopForced ? "Buy a heart, win one with a bonus question, or leave this section." : "Spend the coins you earn from right answers."}
      />
      <KqMedals />
      <div className="kq-stalls">
        <button type="button" className="kq-stall" disabled={lives >= 3 || coins < 10} onClick={buyLife}>
          <Heart className="size-7" aria-hidden />
          <b>One heart</b>
          <small>10 coins</small>
        </button>
        <button type="button" className="kq-stall" disabled={hints >= 3 || coins < 20} onClick={refillHints}>
          <img src="/art/kings/lamp-3.svg" alt="" />
          <b>Fill all lamps</b>
          <small>20 coins · 3 hints</small>
        </button>
      </div>
      {shopForced && (
        <button type="button" className="kq-seal" onClick={openBonus}>
          Answer a bonus question for a heart
        </button>
      )}
      {shopForced ? (
        <button type="button" className="kq-btn is-plain is-wide" onClick={abandon}>
          Leave this section
        </button>
      ) : (
        <button type="button" className="kq-btn is-plain is-wide" onClick={() => park("map")}>
          Back to the journey
        </button>
      )}
    </section>
  );
}

function KqBonus() {
  const bonus = useQuiz((s) => s.bonus);
  const pick = useQuiz((s) => s.bonusPick);
  const revealed = useQuiz((s) => s.bonusRevealed);
  const answer = useQuiz((s) => s.answerBonus);
  const leave = useQuiz((s) => s.leaveBonus);
  if (!bonus || bonus.kind !== "choice") return null;
  return (
    <section className="kq-play">
      <p className="kq-eyebrow kq-center-text">Bonus question · win a heart</p>
      <div className="kq-scroll kq-question">
        <h2>{bonus.q}</h2>
      </div>
      <div className="kq-answers">
        {bonus.opts.map((opt, i) => {
          const isRight = revealed && i === bonus.a;
          const isWrong = revealed && pick === i && i !== bonus.a;
          return (
            <button
              key={opt}
              type="button"
              disabled={revealed}
              onClick={() => answer(i)}
              className={cx("kq-answer", GEMS[i]?.cls, isRight && "is-right", isWrong && "is-wrong", revealed && !isRight && !isWrong && "is-dim")}
            >
              <span className="kq-gem" aria-hidden />
              <span className="kq-answer-text">{opt}</span>
            </button>
          );
        })}
      </div>
      {revealed && (
        <button type="button" className="kq-seal is-next" onClick={leave}>
          Continue
        </button>
      )}
    </section>
  );
}

const KQ_BADGES: { id: string; name: string; detail: string }[] = [
  { id: "first", name: "First step of faith", detail: "Finish your first section." },
  { id: "sharp", name: "Wise as Solomon", detail: "Score 8 or more in a section." },
  { id: "streak", name: "Ten in a row", detail: "Ten right answers without a miss." },
  { id: "daily", name: "Manna gatherer", detail: "Finish a Daily Manna." },
  { id: "weekly", name: "Faithful every week", detail: "Finish a weekly challenge." },
  { id: "duel", name: "Brave as David", detail: "Win a two-player duel." },
  { id: "trail", name: "Genesis to Revelation", detail: "Finish every section." },
];

function KqBadges() {
  const earned = useQuiz((s) => s.badges);
  const best = useQuiz((s) => s.bestStreak);
  return (
    <section className="kq-panel">
      <KqPageTitle eyebrow="Treasures" title="My badges" note={`Best streak: ${best} in a row.`} />
      <ul className="kq-badges">
        {KQ_BADGES.map((b) => {
          const has = earned.includes(b.id);
          return (
            <li key={b.id} className={cx("kq-badge", has && "is-on")}>
              <span className="kq-badge-seal">
                <Crown className="size-6" aria-hidden />
              </span>
              <b>{b.name}</b>
              <small>{has ? b.detail : `Locked · ${b.detail}`}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function KqBoard() {
  const board = useQuiz((s) => s.board);
  return (
    <section className="kq-panel">
      <KqPageTitle eyebrow="On this phone" title="Hall of Faith" note="Names appear here when someone finishes every section." />
      {board.length === 0 ? (
        <p className="kq-scroll kq-done-note">No one has finished the whole journey yet. Will you be the first?</p>
      ) : (
        <ol className="kq-list">
          {board.map((row, i) => (
            <li key={`${row.name}-${row.at}`} className="kq-row">
              <b>{i + 1}.</b> <span>{row.name}</span>
              <small>
                {row.stars} stars · {row.coins} coins
              </small>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function KqLegacy({ title, back, children }: { title?: string; back?: boolean; children: ReactNode }) {
  const park = useQuiz((s) => s.park);
  return (
    <section className="kq-panel kq-legacy">
      {(title || back) && (
        <div className="kq-legacy-head">
          {back && (
            <button type="button" className="kq-round" onClick={() => park("map")} aria-label="Back to home">
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          )}
          {title && <h1 className="kq-title">{title}</h1>}
        </div>
      )}
      <div className="kq-legacy-body">{children}</div>
    </section>
  );
}

function KqGame({ children }: { children: ReactNode }) {
  return (
    <div className="kq-game" data-sfx="off">
      {children}
    </div>
  );
}

/** "Did you know?" Bible facts, opening on the side that matches the player's path. */
function KqWonders() {
  const age = useQuiz((s) => s.age);
  const go = useQuiz((s) => s.go);
  const kids = { id: "kids", label: "Children", packs: BIBLE_KIDS };
  const adults = { id: "adults", label: "Grown-ups", packs: BIBLE_ADULTS };
  return (
    <WonderWorld
      title="Bible Wonders"
      tagline="Short, solid facts about the Bible: its people, places, words and how it came to us."
      audiences={age === "old" ? [adults, kids] : [kids, adults]}
      storageKey="kings-wonders"
      onBack={() => go("map")}
    />
  );
}
