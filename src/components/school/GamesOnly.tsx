/**
 * School @ Home games, on their own, for partner apps.
 *
 * Address: https://school.promisevisuals.com/play
 *   ?game=<id>          open one game straight away (bounce, match, snake, memory, bricks, whot, label)
 *   ?unlock=<id>,<id>   only these games can be opened (the rest show a lock); default: all open
 *
 * Messages this page sends to the app around it (all have source "school-games"):
 *   { type: "ready", games: [ids], unlocked: [ids] }
 *   { type: "game_started", game }
 *   { type: "game_won", game, big }            each time the child wins a round or level
 *   { type: "game_finished", game, wins, seconds }  when the child leaves a game
 *   { type: "exit" }                            the child tapped "Back" on the games list
 * They go to window.parent (iframe), window.ReactNativeWebView (React Native) and a JavaScript
 * channel named "SchoolGames" (Flutter, Android addJavascriptInterface, iOS WKScriptMessageHandler).
 *
 * Messages this page accepts (window "message" event, object or JSON string):
 *   { type: "unlock", games: [ids] }   set which games are open
 *   { type: "open", game: id }         open a game
 *   { type: "close" }                  close the game and return to the list
 *
 * Approved homes: inside another website (iframe) the games only open, and only talk, when that
 * website is listed in APPROVED_HOMES. Opened directly or inside a native app WebView, they always work.
 *
 * Nothing about the child is collected or sent anywhere else.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { Bounce } from "@/components/quiz/Bounce";
import { Bricks } from "@/components/quiz/Bricks";
import { Match3 } from "@/components/quiz/Match3";
import { MemoryMatch } from "@/components/quiz/MemoryMatch";
import { WordSnake } from "@/components/quiz/WordSnake";
import { Whot } from "@/components/quiz/Whot";
import { ChopAm } from "@/components/quiz/ChopAm";
import { LabelLab } from "@/components/quiz/LabelLab";
import { play as playSound, wireSound } from "@/lib/sound/engine";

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
const IDS = GAMES.map((g) => g.id) as readonly string[];
const isGame = (v: unknown): v is GameId => typeof v === "string" && IDS.includes(v);
const cleanList = (v: unknown): GameId[] => (Array.isArray(v) ? v.filter(isGame) : []);

/** Websites allowed to show these games inside their app. Add a partner's live address here when it is ready. */
const APPROVED_HOMES = [
  // Orbit AI (partner app): preview / dev and shared builds
  "https://ais-dev-iumdqymx5jvpcxmf2p7aad-120217694017.europe-west2.run.app",
  "https://ais-pre-iumdqymx5jvpcxmf2p7aad-120217694017.europe-west2.run.app",
  // PromiseVisuals' own sites
  "https://school.promisevisuals.com",
  "https://quizy.promisevisuals.com",
  "https://promisevisuals.com",
];
const isLocal = (o: string) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(o);
const approved = (o: string | null | undefined) => !!o && (APPROVED_HOMES.includes(o) || isLocal(o));

/** The website we are shown inside, or null when opened directly / in a native app. "" = can't tell. */
function hostOrigin(): string | null {
  if (typeof window === "undefined" || window.parent === window) return null;
  try {
    const a = (location as Location & { ancestorOrigins?: DOMStringList }).ancestorOrigins;
    if (a && a.length) return a[0] ?? "";
  } catch { /* ignore */ }
  try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; }
}
// Worked out on the device only (the server can't see the website around us).
const HOST = typeof window === "undefined" ? null : hostOrigin();
const ALLOWED = HOST === null || approved(HOST);

type Channel = { postMessage: (m: string) => void };
type Hosted = Window & { ReactNativeWebView?: Channel; SchoolGames?: Channel; webkit?: { messageHandlers?: { SchoolGames?: { postMessage: (m: unknown) => void } } } };

function tell(msg: Record<string, unknown>) {
  if (typeof window === "undefined" || !ALLOWED) return;
  const full = { source: "school-games", ...msg };
  const json = JSON.stringify(full);
  const w = window as Hosted;
  try {
    if (HOST && ALLOWED && window.parent !== window) window.parent.postMessage(full, HOST);
  } catch { /* ignore */ }
  try { w.ReactNativeWebView?.postMessage(json); } catch { /* ignore */ }
  try { w.SchoolGames?.postMessage(json); } catch { /* ignore */ }
  try { w.webkit?.messageHandlers?.SchoolGames?.postMessage(full); } catch { /* ignore */ }
}

export function GamesOnly() {
  const [game, setGame] = useState<GameId | null>(null);
  const [unlocked, setUnlocked] = useState<GameId[]>([...IDS] as GameId[]);
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(true);
  useEffect(() => setAllowed(ALLOWED), []);
  const session = useRef<{ game: GameId; wins: number; start: number } | null>(null);

  const finish = useCallback(() => {
    const s = session.current;
    if (s) tell({ type: "game_finished", game: s.game, wins: s.wins, seconds: Math.round((Date.now() - s.start) / 1000) });
    session.current = null;
  }, []);

  const open = useCallback(
    (id: GameId) => {
      finish();
      session.current = { game: id, wins: 0, start: Date.now() };
      try { playSound("newLand"); } catch { /* sound is optional */ }
      setGame(id);
      tell({ type: "game_started", game: id });
    },
    [finish],
  );

  const close = useCallback(() => {
    finish();
    setGame(null);
  }, [finish]);

  // Read the address once, on the device.
  useEffect(() => {
    if (!ALLOWED) return;
    wireSound();
    const q = new URLSearchParams(location.search);
    const only = (q.get("unlock") || "").split(",").map((x) => x.trim()).filter(isGame);
    const list = only.length ? only : ([...IDS] as GameId[]);
    setUnlocked(list);
    const first = q.get("game");
    if (isGame(first) && list.includes(first)) open(first);
    setReady(true);
    tell({ type: "ready", games: IDS, unlocked: list });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wins come from the games' win sounds.
  useEffect(() => {
    const onWin = (e: Event) => {
      const s = session.current;
      if (!s) return;
      s.wins += 1;
      tell({ type: "game_won", game: s.game, big: !!(e as CustomEvent).detail?.big });
    };
    window.addEventListener("pv:game-win", onWin);
    return () => window.removeEventListener("pv:game-win", onWin);
  }, []);

  // Instructions from the app around us.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!ALLOWED) return;
      // From the website around us: only its own approved address. Native app WebViews send no origin.
      if (HOST && e.origin && e.origin !== HOST) return;
      let d: unknown = e.data;
      if (typeof d === "string") {
        try { d = JSON.parse(d); } catch { return; }
      }
      if (!d || typeof d !== "object") return;
      const m = d as { type?: string; games?: unknown; game?: unknown };
      if (m.type === "unlock") {
        const list = cleanList(m.games);
        setUnlocked(list);
        if (session.current && !list.includes(session.current.game)) close();
      } else if (m.type === "open" && isGame(m.game)) {
        open(m.game);
      } else if (m.type === "close") {
        close();
      }
    };
    window.addEventListener("message", onMsg);
    document.addEventListener("message", onMsg as EventListener); // older Android WebViews
    return () => {
      window.removeEventListener("message", onMsg);
      document.removeEventListener("message", onMsg as EventListener);
    };
  }, [open, close]);

  // Leaving the page counts as finishing the game.
  useEffect(() => {
    const bye = () => finish();
    window.addEventListener("pagehide", bye);
    return () => window.removeEventListener("pagehide", bye);
  }, [finish]);

  if (!allowed) {
    return (
      <main className="sh-root" data-app="school">
        <div className="app-shell mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-6 text-center">
          <h1 className="sh-h2">Games by School @ Home</h1>
          <p style={{ marginTop: "0.6rem", maxWidth: "26rem" }}>
            These games can only be opened inside approved apps. Visit school.promisevisuals.com to play.
          </p>
        </div>
      </main>
    );
  }

  if (game) {
    return (
      <main className="sh-root sh-gameroom" data-app="school">
        <div className="app-shell mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
          <button type="button" className="sh-back sh-back-game" onClick={close}>
            <ArrowLeft className="size-5" aria-hidden /> Back to the games
          </button>
          <div className="mt-3 flex flex-1 flex-col" data-sfx="off">
            {game === "bounce" && <Bounce />}
            {game === "match" && <Match3 />}
            {game === "snake" && <WordSnake />}
            {game === "memory" && <MemoryMatch />}
            {game === "bricks" && <Bricks />}
            {game === "whot" && <Whot />}
            {game === "chopam" && <ChopAm />}
            {game === "label" && <LabelLab />}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="sh-root" data-app="school">
      <div className="app-shell mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-4 sm:px-6">
        <button type="button" className="sh-back sh-back-game" onClick={() => tell({ type: "exit" })}>
          <ArrowLeft className="size-5" aria-hidden /> Back
        </button>
        <h1 className="sh-h2" style={{ marginTop: "0.8rem" }}>Games</h1>
        <div className="sh-games" aria-busy={!ready}>
          {GAMES.map((g) => {
            const open_ = unlocked.includes(g.id);
            return (
              <button key={g.id} type="button" className="sh-game" onClick={() => open_ && open(g.id)} disabled={!open_} aria-label={open_ ? g.name : `${g.name}, locked`}>
                <img src={g.art} alt="" loading="lazy" />
                <b>
                  {!open_ && <Lock className="mr-1 inline size-4 align-[-2px]" aria-hidden />}
                  {g.name}
                </b>
                <small>{open_ ? g.note : "Finish a lesson to unlock"}</small>
              </button>
            );
          })}
        </div>
        <p style={{ marginTop: "auto", paddingTop: "1.5rem", textAlign: "center", fontSize: "0.8rem", opacity: 0.7 }}>
          Games by School @ Home · PromiseVisuals™
        </p>
      </div>
    </main>
  );
}
