import { useCallback, useEffect, useRef, useState } from "react";
import { Hammer, Plus, Shuffle, Star, Timer } from "lucide-react";
import { LEVEL_NAMES, loadLevel, saveLevel, type ArcadeLevel } from "@/lib/quiz/arcade";
import {
  SIZE,
  adjacent,
  cheer,
  collapse,
  ensureMove,
  finaleStep,
  findMove,
  goalDone,
  goalProgress,
  levelFor,
  matchStep,
  newMatch,
  shuffleNow,
  smash,
  stars as starsFor,
  trySwap,
  type Match,
  type Piece,
  type Pos,
  type Step,
} from "@/lib/quiz/match3";
import { sfx } from "@/lib/quiz/sfx";
import { useQuiz } from "@/lib/quiz/store";
import { GameStage } from "@/components/quiz/GameStage";
import { LevelChoice, MadeBy, NoTickets, TicketCount, TicketHint, useTicket } from "@/components/quiz/FunGameKit";

type Boosters = { hammer: number; shuffle: number; moves: number };
const BOOST_KEY = "quizy-sweet-boosters";
const BONUS_KEY = "dannyland-bonus";
function loadBonus(): number {
  try {
    return Math.max(0, Number(localStorage.getItem(BONUS_KEY) ?? "1") || 0);
  } catch {
    return 1;
  }
}
function saveBonus(n: number) {
  try {
    localStorage.setItem(BONUS_KEY, String(n));
  } catch {
    /* storage may be off */
  }
}
const BONUS_SECONDS = 60;

/** Dannyland's lands: eight levels each, then the next land opens. */
export const LANDS = [
  { name: "Danny's Nursery", emoji: "🍼", sky: ["#ffe3f1", "#ffc3df"] },
  { name: "Playground Park", emoji: "🛝", sky: ["#dff4ff", "#b6e2ff"] },
  { name: "Flower Garden", emoji: "🌻", sky: ["#ecffdc", "#c6efa3"] },
  { name: "Sunny Beach", emoji: "🏖️", sky: ["#fff5d1", "#ffdf8a"] },
  { name: "Toy Town", emoji: "🧸", sky: ["#ffebd9", "#ffc796"] },
  { name: "Bubble Bath", emoji: "🫧", sky: ["#e3fbff", "#b0ecf6"] },
  { name: "Rainbow Hills", emoji: "🌈", sky: ["#f4e7ff", "#d9bcff"] },
  { name: "Teddy Forest", emoji: "🌳", sky: ["#e6f8e1", "#b4e1a8"] },
  { name: "Starry Sky", emoji: "⭐", sky: ["#dde2fb", "#a9b3ef"] },
  { name: "Danny's Castle", emoji: "🏰", sky: ["#ffe8f7", "#f4b3dd"] },
];
const PER_LAND = 8;
function landFor(n: number) {
  const i = Math.floor((n - 1) / PER_LAND);
  const land = LANDS[i % LANDS.length]!;
  const round = Math.floor(i / LANDS.length);
  return { ...land, index: i, name: round ? `${land.name} ${round + 1}` : land.name, first: i * PER_LAND + 1 };
}

const FACE_NAMES = ["blue hoodie babies", "yellow bow babies", "pink bow babies", "winking babies", "red cap babies", "overalls babies"];
let faceImgs: HTMLImageElement[] | null = null;
function faceImages() {
  if (!faceImgs && typeof Image !== "undefined")
    faceImgs = [0, 1, 2, 3, 4, 5].map((i) => {
      const im = new Image();
      im.src = `/art/danny/face${i}.webp`;
      return im;
    });
  return faceImgs ?? [];
}
type Spark = { x: number; y: number; vx: number; vy: number; t0: number; c: string; heart: boolean };
function loadBoosters(): Boosters {
  try {
    const raw = JSON.parse(localStorage.getItem(BOOST_KEY) ?? "null");
    if (raw && typeof raw.hammer === "number") return raw;
  } catch {
    /* fresh start */
  }
  return { hammer: 2, shuffle: 1, moves: 1 };
}
function saveBoosters(b: Boosters) {
  try {
    localStorage.setItem(BOOST_KEY, JSON.stringify(b));
  } catch {
    /* storage may be off */
  }
}

// each baby's own colour: blue hoodie, yellow bow, pink bows, wink (purple), red cap, overalls (green)
const COLORS = ["#3a86e8", "#f5b818", "#f062aa", "#9a52d9", "#e8413f", "#3dbb5c"];
const DARK = ["#1d58a8", "#b98400", "#b8306f", "#6a2ba3", "#a51f22", "#1f7c39"];
const BLURBS: Record<ArcadeLevel, string> = {
  easy: "Lots of moves and five babies for longer",
  medium: "A few extra moves",
  hard: "Just enough moves",
  expert: "Fewer moves: plan your specials",
};

type Phase = "ready" | "playing" | "won" | "lost" | "bonusDone";
type Drawn = { x: number; y: number };
type Dying = { piece: Piece; x: number; y: number; t0: number };

export function Match3() {
  const age = useQuiz((s) => s.age);
  const park = useQuiz((s) => s.park);
  const arcadeReward = useQuiz((s) => s.arcadeReward);
  const ticket = useTicket();
  const [diff, setDiff] = useState<ArcadeLevel>(() => loadLevel("match", age));
  const best = useQuiz((s) => s.arcadeBest[`match-${diff}`] ?? 0);
  const [levelN, setLevelN] = useState(1);
  const matchRef = useRef<Match>(newMatch(levelFor(1, diff)));
  const [phase, setPhaseState] = useState<Phase>("ready");
  const phaseRef = useRef<Phase>("ready");
  const [, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const [noTicket, setNoTicket] = useState(false);
  const [runCoins, setRunCoins] = useState(0);
  const [toast, setToast] = useState("");
  const [boosters, setBoostersState] = useState<Boosters>({ hammer: 0, shuffle: 0, moves: 0 });
  const [hammerOn, setHammerOn] = useState(false);
  const hammerRef = useRef(false);
  hammerRef.current = hammerOn;
  const [gift, setGift] = useState("");
  const [bonusTickets, setBonusTickets] = useState(0);
  const bonusRef = useRef(false);
  const bonusEnd = useRef(0);
  const [bonusLeft, setBonusLeft] = useState(0);
  const sparks = useRef<Spark[]>([]);
  useEffect(() => {
    setBoostersState(loadBoosters());
    setBonusTickets(loadBonus());
    faceImages();
  }, []);
  const setBoosters = useCallback((fn: (b: Boosters) => Boosters) => {
    setBoostersState((b) => {
      const next = fn(b);
      saveBoosters(next);
      return next;
    });
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wrapEl, setWrapEl] = useState<HTMLDivElement | null>(null);
  const sizeRef = useRef({ cell: 40, w: 320 });
  const drawn = useRef(new Map<number, Drawn>());
  const dying = useRef<Dying[]>([]);
  const busy = useRef(false);
  const selected = useRef<Pos | null>(null);
  const shake = useRef<{ cells: Pos[]; until: number } | null>(null);
  const hint = useRef<[Pos, Pos] | null>(null);
  const lastAction = useRef(performance.now());
  const diffRef = useRef(diff);
  diffRef.current = diff;

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? "" : t)), 1300);
  }, []);

  function snapDrawn() {
    const m = matchRef.current;
    drawn.current.clear();
    m.grid.forEach((row, y) => row.forEach((p, x) => p && drawn.current.set(p.id, { x, y: y - SIZE - 1 + (SIZE - y) * 0.0 })));
  }

  function loadLevelN(n: number) {
    bonusRef.current = false;
    matchRef.current = newMatch(levelFor(n, diffRef.current));
    setLevelN(n);
    dying.current = [];
    selected.current = null;
    hint.current = null;
    snapDrawn(); // sweets drop in from the top
    lastAction.current = performance.now();
    bump();
  }

  function startRun(from = 1) {
    if (!ticket.spend()) {
      setNoTicket(true);
      return;
    }
    setNoTicket(false);
    setRunCoins(0);
    setHammerOn(false);
    loadLevelN(from);
    sfx.start();
    setPhase("playing");
  }

  /** Bonus Garden: one free minute, no moves to count, every point turns into coins. */
  function startBonus() {
    if (bonusTickets <= 0) return;
    const next = bonusTickets - 1;
    setBonusTickets(next);
    saveBonus(next);
    const base = levelFor(Math.max(1, best), diffRef.current);
    matchRef.current = newMatch({ ...base, moves: 999, crates: 0, jelly: 0, colors: 5, goal: { kind: "score", target: 999999 }, target: 6000 });
    bonusRef.current = true;
    bonusEnd.current = performance.now() + BONUS_SECONDS * 1000;
    setBonusLeft(BONUS_SECONDS);
    setRunCoins(0);
    dying.current = [];
    selected.current = null;
    hint.current = null;
    snapDrawn();
    lastAction.current = performance.now();
    sfx.fanfare();
    setPhase("playing");
    bump();
  }

  function endBonus() {
    if (phaseRef.current !== "playing" || !bonusRef.current) return;
    const m = matchRef.current;
    const coins = Math.min(80, Math.round(m.score / 120));
    setRunCoins(coins);
    arcadeReward("match-bonus", m.score, coins);
    // a strong bonus round also gives a booster
    if (m.score >= 4000) {
      setBoosters((b) => ({ ...b, hammer: b.hammer + 1 }));
      setGift("🔨 Hammer");
    } else setGift("");
    sfx.win();
    setPhase("bonusDone");
  }

  function chooseDiff(l: ArcadeLevel) {
    setDiff(l);
    saveLevel("match", l);
    diffRef.current = l;
    matchRef.current = newMatch(levelFor(1, l));
    snapDrawn();
    bump();
  }

  /* ---------- sizing ---------- */
  useEffect(() => {
    const wrap = wrapEl;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => {
      const side = Math.max(200, Math.min(wrap.clientWidth, wrap.clientHeight, 640));
      const cell = Math.floor(side / SIZE);
      const w = cell * SIZE;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = w * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${w}px`;
      canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { cell, w };
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [wrapEl]);

  /* ---------- resolving a move: pop, fall, repeat ---------- */
  const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
  const settled = () => {
    const m = matchRef.current;
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const p = m.grid[y]![x];
        const d = p && drawn.current.get(p.id);
        if (d && (Math.abs(d.x - x) > 0.03 || Math.abs(d.y - y) > 0.03)) return false;
      }
    return true;
  };
  async function untilSettled() {
    for (let i = 0; i < 40 && !settled(); i++) await wait(16);
  }

  function addDying(step: Step) {
    const now = performance.now();
    for (const c of step.cleared) {
      dying.current.push({ piece: c.piece, x: c.x, y: c.y, t0: now });
      drawn.current.delete(c.piece.id);
      if (sparks.current.length < 140)
        for (let k = 0; k < 3; k++) {
          const a = Math.random() * Math.PI * 2;
          sparks.current.push({ x: c.x + 0.5, y: c.y + 0.5, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 1.5, t0: now, c: c.piece.color >= 0 ? COLORS[c.piece.color]! : "#c98a4b", heart: k === 0 });
        }
    }
    if (step.blasts) {
      sfx.blast();
      sfx.rattle();
    }
  }

  function placeNewPieces() {
    const m = matchRef.current;
    for (let x = 0; x < SIZE; x++) {
      let fresh = 0;
      for (let y = 0; y < SIZE; y++) if (m.grid[y]![x] && !drawn.current.has(m.grid[y]![x]!.id)) fresh++;
      for (let y = 0; y < SIZE; y++) {
        const p = m.grid[y]![x];
        if (p && !drawn.current.has(p.id)) drawn.current.set(p.id, { x, y: y - fresh - 0.5 });
      }
    }
  }

  async function resolve(first: Step) {
    busy.current = true;
    let step: Step | null = first;
    let cascade = 0;
    let blasts = 0;
    let said = "";
    const m = matchRef.current;
    while (step) {
      addDying(step);
      sfx.pop(cascade);
      blasts += step.blasts;
      const word = cheer(cascade + 1, blasts);
      if (word && word !== said) {
        said = word;
        showToast(word);
        sfx.levelUp();
      }
      bump();
      await wait(190);
      collapse(m);
      placeNewPieces();
      bump();
      await untilSettled();
      step = matchStep(m);
      cascade++;
    }
    if (cascade >= 2) sfx.giggle();
    if (bonusRef.current) {
      if (performance.now() >= bonusEnd.current) endBonus();
      else if (ensureMove(m)) {
        snapToGrid();
        bump();
      }
    } else if (goalDone(m)) {
      await wait(250);
      await finale();
      levelWon();
    } else if (m.movesLeft <= 0) {
      await wait(250);
      levelLost();
    } else if (ensureMove(m)) {
      showToast("No moves left. Mixing!");
      snapToGrid();
      bump();
    }
    hint.current = null;
    lastAction.current = performance.now();
    busy.current = false;
    bump();
  }

  function snapToGrid() {
    const m = matchRef.current;
    m.grid.forEach((row, y) => row.forEach((p, x) => p && drawn.current.set(p.id, { x: x + (Math.random() - 0.5) * 2, y: y + (Math.random() - 0.5) * 2 })));
  }

  /** Giggle Party: every move left becomes a rattle that goes off. */
  async function finale() {
    const m = matchRef.current;
    if (m.movesLeft > 0 || m.grid.some((row) => row.some((p) => p?.special))) {
      showToast("Giggle Party!");
      sfx.fanfare();
      await wait(600);
    }
    let guard = 0;
    let step = finaleStep(m);
    while (step && guard++ < 60) {
      addDying(step);
      sfx.pop(Math.min(guard, 10));
      bump();
      await wait(140);
      collapse(m);
      placeNewPieces();
      bump();
      await untilSettled();
      let cascade = matchStep(m);
      while (cascade) {
        addDying(cascade);
        bump();
        await wait(120);
        collapse(m);
        placeNewPieces();
        bump();
        await untilSettled();
        cascade = matchStep(m);
      }
      step = finaleStep(m);
    }
  }

  function levelWon() {
    const m = matchRef.current;
    const st = starsFor(m);
    // a little gift: a booster for 3 stars, and another every 5 levels
    const gifts: string[] = [];
    if (st === 3) gifts.push("hammer");
    if (m.level.n % 5 === 0) gifts.push(["shuffle", "moves", "hammer"][Math.floor(m.level.n / 5) % 3]!);
    // finishing a land opens the Bonus Garden once more
    const landDone = m.level.n % PER_LAND === 0;
    if (landDone) {
      setBonusTickets((t) => {
        saveBonus(t + 1);
        return t + 1;
      });
    }
    if (gifts.length) {
      setBoosters((b) => {
        const next = { ...b };
        for (const g of gifts) next[g as keyof Boosters] += 1;
        return next;
      });
      setGift([...gifts.map((g) => (g === "hammer" ? "🔨 Hammer" : g === "shuffle" ? "🔀 Shuffle" : "➕ 5 moves")), ...(landDone ? ["🌼 Bonus Garden ticket"] : [])].join(" + "));
    } else setGift(landDone ? "🌼 Bonus Garden ticket" : "");
    const coins = 10 + st * 5;
    setRunCoins((c) => c + coins);
    const reached = m.level.n;
    arcadeReward(`match-${diffRef.current}`, reached, 0);
    arcadeReward("match", reached, coins);
    sfx.win();
    setPhase("won");
  }

  function levelLost() {
    sfx.gameOver();
    setPhase("lost");
  }

  function smashAt(pos: Pos) {
    const m = matchRef.current;
    const p = m.grid[pos[1]]![pos[0]];
    if (!p || busy.current) return;
    setHammerOn(false);
    setBoosters((b) => ({ ...b, hammer: Math.max(0, b.hammer - 1) }));
    sfx.blast();
    const step = smash(m, pos);
    if (step) void resolve(step);
  }

  function doShuffle() {
    if (busy.current || boosters.shuffle <= 0 || phaseRef.current !== "playing") return;
    setBoosters((b) => ({ ...b, shuffle: b.shuffle - 1 }));
    shuffleNow(matchRef.current);
    snapToGrid();
    sfx.draw();
    bump();
  }

  function addMoves() {
    if (busy.current || boosters.moves <= 0 || phaseRef.current !== "playing") return;
    setBoosters((b) => ({ ...b, moves: b.moves - 1 }));
    matchRef.current.movesLeft += 5;
    sfx.levelUp();
    showToast("+5 moves!");
    bump();
  }

  function attempt(a: Pos, b: Pos) {
    if (busy.current || phaseRef.current !== "playing") return;
    lastAction.current = performance.now();
    hint.current = null;
    selected.current = null;
    const step = trySwap(matchRef.current, a, b);
    if (!step) {
      sfx.wrong();
      shake.current = { cells: [a, b], until: performance.now() + 320 };
      bump();
      return;
    }
    bump();
    void resolve(step);
  }

  /* ---------- drawing loop ---------- */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      const m = matchRef.current;
      // ease every sweet toward its cell
      const k = 1 - Math.pow(0.0001, dt / 1000 / 0.35);
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const p = m.grid[y]![x];
          if (!p) continue;
          const d = drawn.current.get(p.id);
          if (!d) {
            drawn.current.set(p.id, { x, y });
            continue;
          }
          d.x += (x - d.x) * Math.min(1, k * 1.4);
          // falling speeds up a little, like gravity
          const fall = y - d.y;
          d.y += fall > 0 ? Math.min(fall, Math.max(fall * k * 1.4, (dt / 1000) * 14)) : fall * Math.min(1, k * 1.4);
        }
      if (!busy.current && phaseRef.current === "playing" && now - lastAction.current > 6000 && !hint.current) hint.current = findMove(m.grid);
      if (bonusRef.current && phaseRef.current === "playing") {
        const left = Math.max(0, Math.ceil((bonusEnd.current - now) / 1000));
        setBonusLeft((v) => (v === left ? v : left));
        if (left <= 0 && !busy.current) endBonus();
      }
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw(now: number) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { cell, w } = sizeRef.current;
    const m = matchRef.current;
    ctx.clearRect(0, 0, w, w);
    // board
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        ctx.fillStyle = (x + y) % 2 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.38)";
        rr(ctx, x * cell + 1, y * cell + 1, cell - 2, cell - 2, cell * 0.18);
        ctx.fill();
        if (m.jelly[y]?.[x]) drawMud(ctx, x * cell, y * cell, cell, x * 7 + y * 13);
      }
    const sel = selected.current;
    if (sel) {
      ctx.strokeStyle = "#fffaf0";
      ctx.lineWidth = 3;
      rr(ctx, sel[0] * cell + 2, sel[1] * cell + 2, cell - 4, cell - 4, cell * 0.2);
      ctx.stroke();
    }
    const sh = shake.current && now < shake.current.until ? shake.current : null;
    const hintOn = hint.current && Math.floor(now / 400) % 2 === 0 ? hint.current : null;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, w);
    ctx.clip();
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const p = m.grid[y]![x];
        if (!p) continue;
        const d = drawn.current.get(p.id) ?? { x, y };
        let ox = 0;
        if (sh?.cells.some(([sx, sy]) => sx === x && sy === y)) ox = Math.sin(now / 25) * cell * 0.08;
        const hinted = hintOn?.some(([hx, hy]) => hx === x && hy === y);
        const isSel = sel && sel[0] === x && sel[1] === y;
        // babies breathe gently, peek up when they're the hint, and lift when picked
        const breathe = 1 + Math.sin(now / 520 + p.id * 1.7) * 0.025;
        const scale = (hinted ? 1.12 : 1) * (isSel ? 1.1 : breathe);
        const tilt = hinted ? Math.sin(now / 90) * 0.12 : 0;
        drawPiece(ctx, p, (d.x + 0.5) * cell + ox, (d.y + 0.5) * cell - (isSel ? cell * 0.06 : 0), cell * 0.44 * scale, now, tilt);
      }
    // popping babies: a happy bounce up, a spin, and they float away
    dying.current = dying.current.filter((dd) => now - dd.t0 < 300);
    for (const dd of dying.current) {
      const t = (now - dd.t0) / 300;
      ctx.globalAlpha = 1 - t;
      drawPiece(ctx, dd.piece, (dd.x + 0.5) * cell, (dd.y + 0.5 - t * 0.5) * cell, cell * 0.44 * (1 + Math.sin(t * Math.PI) * 0.35), now, t * 1.2);
      ctx.globalAlpha = 1;
    }
    // hearts and sparkles
    sparks.current = sparks.current.filter((sp) => now - sp.t0 < 650);
    for (const sp of sparks.current) {
      const t = (now - sp.t0) / 1000;
      const px = (sp.x + sp.vx * t) * cell;
      const py = (sp.y + sp.vy * t + 2.4 * t * t) * cell;
      ctx.globalAlpha = Math.max(0, 1 - (now - sp.t0) / 650);
      ctx.fillStyle = sp.c;
      if (sp.heart) drawHeart(ctx, px, py, cell * 0.14);
      else {
        ctx.beginPath();
        ctx.arc(px, py, cell * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* ---------- input: drag a sweet, or tap two neighbours ---------- */
  const press = useRef<{ pos: Pos; x: number; y: number; used: boolean } | null>(null);
  function cellAt(e: React.PointerEvent): Pos | null {
    const rect = canvasRef.current!.getBoundingClientRect();
    const { cell } = sizeRef.current;
    const x = Math.floor((e.clientX - rect.left) / cell);
    const y = Math.floor((e.clientY - rect.top) / cell);
    return x >= 0 && y >= 0 && x < SIZE && y < SIZE ? [x, y] : null;
  }
  function onDown(e: React.PointerEvent) {
    if (busy.current || phaseRef.current !== "playing") return;
    const pos = cellAt(e);
    if (!pos) return;
    if (hammerRef.current) {
      smashAt(pos);
      return;
    }
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    press.current = { pos, x: e.clientX, y: e.clientY, used: false };
  }
  function onMove(e: React.PointerEvent) {
    const p = press.current;
    if (!p || p.used) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const min = sizeRef.current.cell * 0.35;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return;
    p.used = true;
    const to: Pos = Math.abs(dx) > Math.abs(dy) ? [p.pos[0] + Math.sign(dx), p.pos[1]] : [p.pos[0], p.pos[1] + Math.sign(dy)];
    if (to[0] < 0 || to[1] < 0 || to[0] >= SIZE || to[1] >= SIZE) return;
    attempt(p.pos, to);
  }
  function onUp() {
    const p = press.current;
    press.current = null;
    if (!p || p.used) return;
    const sel = selected.current;
    if (sel && adjacent(sel, p.pos)) attempt(sel, p.pos);
    else {
      selected.current = sel && sel[0] === p.pos[0] && sel[1] === p.pos[1] ? null : p.pos;
      sfx.tick();
    }
  }

  const m = matchRef.current;
  const prog = goalProgress(m);
  const goal = m.level.goal;
  const isBonus = bonusRef.current;
  const goalText = isBonus
    ? "Bonus Garden: score all you can!"
    : goal.kind === "score"
      ? `Score ${goal.target.toLocaleString()}`
      : goal.kind === "collect"
        ? `Match ${goal.count} ${FACE_NAMES[goal.color]}`
        : goal.kind === "jelly"
          ? `Wash ${goal.count} mud splashes`
          : `Knock down ${goal.count} toy blocks`;
  const st = starsFor(m);
  const land = landFor(levelN);
  const nextLevel = best + 1;
  const sky = isBonus ? ["#fff7d6", "#ffd9f0"] : land.sky;

  return (
    <GameStage
      title="Dannyland"
      heading={<img src="/art/danny/logo.webp" alt="Dannyland" className="dl-bar-logo" />}
      onBack={() => park("map")}
      stats={
        <>
          <TicketCount />
          {isBonus ? (
            <span className="snake-score">
              <b>{bonusLeft}</b>
              <small>seconds</small>
            </span>
          ) : (
            <span className="snake-score">
              <b>{m.movesLeft}</b>
              <small>moves</small>
            </span>
          )}
        </>
      }
    >
      <div className="dl-sky" style={{ background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]})` }} aria-hidden>
        <span className="dl-sky-emoji">{isBonus ? "🌼" : land.emoji}</span>
      </div>
      {phase === "playing" && (
        <p className="dl-land">
          {isBonus ? (
            <>
              <Timer className="size-4" aria-hidden /> Bonus Garden
            </>
          ) : (
            <>
              {land.emoji} {land.name} · level {levelN - land.first + 1} of {PER_LAND}
            </>
          )}
        </p>
      )}
      <div className="match-goal">
        <span className="match-level">{isBonus ? "Bonus" : `Level ${levelN}`}</span>
        <span className="min-w-0 flex-1">
          <b className="flex items-center gap-1 text-sm">
            {isBonus ? null : goal.kind === "collect" ? (
              <img src={`/art/danny/face${goal.color}.webp`} alt="" className="dl-goal-face" style={{ borderColor: COLORS[goal.color] }} />
            ) : goal.kind === "crates" ? (
              <span aria-hidden>🧱</span>
            ) : goal.kind === "jelly" ? (
              <span aria-hidden>💧</span>
            ) : null}
            {goalText}
          </b>
          <span className="match-bar" aria-hidden>
            <span style={{ width: isBonus ? `${(bonusLeft / BONUS_SECONDS) * 100}%` : `${(prog.have / prog.need) * 100}%` }} />
          </span>
        </span>
        <span className="text-right">
          <b className="block font-display text-lg leading-none">{m.score.toLocaleString()}</b>
          <small className="text-xs font-bold text-muted">
            {isBonus || goal.kind === "score" ? "" : `${prog.have}/${prog.need}`}
          </small>
        </span>
      </div>
      <div ref={setWrapEl} className="match-wrap">
        <canvas
          ref={canvasRef}
          className="match-board"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => (press.current = null)}
          aria-label="Dannyland board. Drag a baby onto its neighbour, or tap two neighbours, to swap them."
        />
        {toast ? (
          <p key={toast} className="match-toast">
            {toast}
          </p>
        ) : null}
        {hammerOn ? <p className="match-hint">Tap a baby or block to clear it 🔨</p> : null}
        {phase !== "playing" && (
          <div className="snake-overlay" role="status">
            <div className="snake-card">
              {phase === "ready" && (
                <>
                  <img src="/art/danny/logo.webp" alt="Dannyland" className="dl-logo" />
                  <img src="/art/danny/hero.webp" alt="Two smiling babies in front of a fairy-tale castle" className="dl-hero" />
                  <p className="dl-tagline">Match the babies, light up the land</p>
                  <p className="mt-1 text-sm">Swap two babies to line up 3 or more of the same friend. Beat each level's goal before your moves run out.</p>
                  <ul className="dl-specials">
                    <li><span aria-hidden>🪇</span><b>Rattle</b> match 4 in a line: clears a whole row</li>
                    <li><span aria-hidden>🧸</span><b>Teddy hug</b> match an L or T: clears all around it</li>
                    <li><span aria-hidden>🎈</span><b>Rainbow balloon</b> match 5: pops every baby of one kind</li>
                  </ul>
                  <div className="dl-lands" aria-label="Lands">
                    {LANDS.map((l, i) => {
                      const first = i * PER_LAND + 1;
                      const done = Math.max(0, Math.min(PER_LAND, best - first + 1));
                      const open = first <= nextLevel;
                      return (
                        <button
                          key={l.name}
                          type="button"
                          disabled={!open || noTicket}
                          className={done >= PER_LAND ? "is-done" : open ? "is-open" : ""}
                          style={{ background: `linear-gradient(160deg, ${l.sky[0]}, ${l.sky[1]})` }}
                          onClick={() => startRun(Math.max(first, Math.min(nextLevel, first + PER_LAND - 1)))}
                        >
                          <span className="dl-land-emoji" aria-hidden>{open ? l.emoji : "🔒"}</span>
                          <b>{l.name}</b>
                          <small>{done}/{PER_LAND}</small>
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" className="dl-bonus" disabled={bonusTickets <= 0} onClick={startBonus}>
                    <span aria-hidden>🌼</span>
                    <span>
                      <b>Bonus Garden</b>
                      <small>{bonusTickets > 0 ? `${bonusTickets} free ${bonusTickets === 1 ? "visit" : "visits"}: one minute, no tickets` : "Finish a land to open it"}</small>
                    </span>
                  </button>
                  <div className="mt-3">
                    <LevelChoice level={diff} onChange={chooseDiff} blurb={`${BLURBS[diff]}. Best: level ${best}`} />
                  </div>
                </>
              )}
              {phase === "bonusDone" && (
                <>
                  <p className="font-display text-2xl font-semibold">Time's up! 🌼</p>
                  <p className="mt-1 font-extrabold">{m.score.toLocaleString()} points in the Bonus Garden</p>
                  <p className="mt-1 text-lg font-extrabold text-gold">+{runCoins} coins</p>
                  {gift ? <p className="mt-1 text-sm font-extrabold text-gold">Gift: {gift}!</p> : null}
                  <button type="button" onClick={() => { bonusRef.current = false; setPhase("ready"); loadLevelN(Math.max(1, best)); setPhase("ready"); }} className="mt-3 min-h-12 rounded-2xl bg-primary px-8 font-extrabold text-primary-fg">
                    Back to the lands
                  </button>
                </>
              )}
              {phase === "won" && (
                <>
                  <p className="font-display text-2xl font-semibold">{levelN % PER_LAND === 0 ? `${land.name} complete! ${land.emoji}` : `Level ${levelN} done!`}</p>
                  <p className="mt-1 flex justify-center gap-1" aria-label={`${st} stars`}>
                    {[1, 2, 3].map((i) => (
                      <Star key={i} className={i <= st ? "size-8 fill-gold text-gold" : "size-8 text-line"} aria-hidden />
                    ))}
                  </p>
                  <p className="mt-1 font-extrabold">
                    {m.score.toLocaleString()} points · {runCoins} coins so far
                  </p>
                  {gift ? <p className="mt-1 text-sm font-extrabold text-gold">Gift: {gift}!</p> : null}
                  <button type="button" onClick={() => { loadLevelN(levelN + 1); setPhase("playing"); sfx.start(); }} className="mt-3 min-h-12 rounded-2xl bg-primary px-8 font-extrabold text-primary-fg">
                    Next level
                  </button>
                  <p className="mt-1 text-xs font-bold text-muted">Keep going on this ticket until a level beats you</p>
                </>
              )}
              {phase === "lost" && (
                <>
                  <p className="font-display text-2xl font-semibold">Out of moves</p>
                  <p className="mt-1 text-sm">
                    {goalText}: {prog.have.toLocaleString()} of {prog.need.toLocaleString()}
                  </p>
                  <p className="mt-1 font-extrabold">
                    You reached level {levelN} · {runCoins} coins
                  </p>
                  <p className="text-xs font-bold text-muted">
                    {LEVEL_NAMES[diff]} best: level {Math.max(best, levelN - 1)}
                  </p>
                  <div className="mt-3">
                    <LevelChoice level={diff} onChange={chooseDiff} />
                  </div>
                </>
              )}
              {phase !== "won" && phase !== "bonusDone" &&
                (noTicket ? (
                  <NoTickets />
                ) : (
                  <>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {phase === "lost" ? (
                        <button type="button" onClick={() => startRun(levelN)} className="min-h-12 rounded-2xl bg-primary px-6 font-extrabold text-primary-fg">
                          Try level {levelN} again
                        </button>
                      ) : best >= 1 ? (
                        <button type="button" onClick={() => startRun(best + 1)} className="min-h-12 rounded-2xl bg-primary px-6 font-extrabold text-primary-fg">
                          Continue at level {best + 1}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => startRun(1)}
                        className={phase === "lost" || best >= 1 ? "min-h-12 rounded-2xl border border-line px-5 font-extrabold" : "min-h-12 rounded-2xl bg-primary px-8 font-extrabold text-primary-fg"}
                      >
                        {phase === "lost" || best >= 1 ? "Level 1" : "Start"}
                      </button>
                    </div>
                    <TicketHint />
                  </>
                ))}
              <MadeBy />
            </div>
          </div>
        )}
      </div>
      <div className="match-boosters" aria-label="Boosters">
        <button type="button" className={hammerOn ? "is-on" : ""} disabled={boosters.hammer <= 0 || phase !== "playing"} onClick={() => setHammerOn((h) => !h)} aria-label={`Hammer, ${boosters.hammer} left`}>
          <Hammer className="size-5" aria-hidden />
          <span>Hammer</span>
          <b>{boosters.hammer}</b>
        </button>
        <button type="button" disabled={boosters.shuffle <= 0 || phase !== "playing"} onClick={doShuffle} aria-label={`Shuffle, ${boosters.shuffle} left`}>
          <Shuffle className="size-5" aria-hidden />
          <span>Shuffle</span>
          <b>{boosters.shuffle}</b>
        </button>
        <button type="button" disabled={boosters.moves <= 0 || phase !== "playing"} onClick={addMoves} aria-label={`Five more moves, ${boosters.moves} left`}>
          <Plus className="size-5" aria-hidden />
          <span>5 moves</span>
          <b>{boosters.moves}</b>
        </button>
      </div>
    </GameStage>
  );
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
  ctx.fill();
}

/** A mud splash under a baby: match on it to wash it away. */
function drawMud(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number, seed: number) {
  ctx.fillStyle = "rgba(122,78,40,0.55)";
  ctx.beginPath();
  const cx = x + cell / 2;
  const cy = y + cell / 2;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rad = cell * (0.4 + 0.07 * Math.sin(seed + i * 2.3));
    ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(122,78,40,0.45)";
  ctx.beginPath();
  ctx.arc(x + cell * 0.15, y + cell * 0.2, cell * 0.06, 0, Math.PI * 2);
  ctx.arc(x + cell * 0.86, y + cell * 0.78, cell * 0.05, 0, Math.PI * 2);
  ctx.fill();
}

const BLOCK_COLORS = ["#ef6b5b", "#4aa3e8", "#f5b818", "#5cc27a"];

function drawPiece(ctx: CanvasRenderingContext2D, p: Piece, cx: number, cy: number, r: number, now: number, tilt = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  if (tilt) ctx.rotate(tilt);
  if (p.color === -1) {
    // a wooden toy block with a letter
    const c = BLOCK_COLORS[p.id % BLOCK_COLORS.length]!;
    ctx.fillStyle = "#f3d9a6";
    rr(ctx, -r, -r, r * 2, r * 2, r * 0.2);
    ctx.fill();
    ctx.strokeStyle = "#b07a3a";
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.stroke();
    ctx.fillStyle = c;
    rr(ctx, -r * 0.72, -r * 0.72, r * 1.44, r * 1.44, r * 0.16);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 ${Math.round(r * 1.1)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ABCD"[p.id % 4]!, 0, r * 0.06);
    ctx.restore();
    return;
  }
  if (p.special === "rainbow") {
    // rainbow balloon
    const grad = ctx.createConicGradient?.((now / 700) % (Math.PI * 2), 0, -r * 0.1);
    if (grad) {
      COLORS.forEach((c, i) => grad.addColorStop(i / COLORS.length, c));
      grad.addColorStop(1, COLORS[0]!);
      ctx.fillStyle = grad;
    } else ctx.fillStyle = "#9a52d9";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.12, r * 0.78, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.45, r * 0.16, r * 0.26, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6b5a3a";
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.78);
    ctx.quadraticCurveTo(r * 0.2, r * 0.9, 0, r * 1.02);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const c = COLORS[p.color]!;
  const img = faceImages()[p.color];
  // the baby's own coloured frame
  ctx.fillStyle = c;
  rr(ctx, -r, -r, r * 2, r * 2, r * 0.42);
  ctx.fill();
  ctx.save();
  rr(ctx, -r * 0.86, -r * 0.86, r * 1.72, r * 1.72, r * 0.34);
  ctx.clip();
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, -r * 0.86, -r * 0.86, r * 1.72, r * 1.72);
  else {
    ctx.fillStyle = "#fff";
    ctx.fillRect(-r, -r, r * 2, r * 2);
  }
  // soft shine on top
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.25, -r * 0.6, r * 0.6, r * 0.22, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (p.special === "row" || p.special === "col") {
    // rattle: glowing stripes across the tile
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    const shift = ((now / 120) % 1) * r * 0.5;
    for (let i = -3; i <= 3; i++) {
      if (p.special === "row") ctx.fillRect(-r, i * r * 0.5 + shift - r * 0.07, r * 2, r * 0.14);
      else ctx.fillRect(i * r * 0.5 + shift - r * 0.07, -r, r * 0.14, r * 2);
    }
  }
  ctx.restore();
  ctx.strokeStyle = DARK[p.color]!;
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  rr(ctx, -r, -r, r * 2, r * 2, r * 0.42);
  ctx.stroke();
  if (p.special === "row" || p.special === "col" || p.special === "bomb") {
    // a badge: rattle or teddy
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(r * 0.62, r * 0.62, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `${Math.round(r * 0.58)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.special === "bomb" ? "🧸" : "🪇", r * 0.62, r * 0.66);
  }
  if (p.special === "bomb") {
    ctx.strokeStyle = "#fffaf0";
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.setLineDash([r * 0.25, r * 0.18]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.08, now / 300, now / 300 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}
