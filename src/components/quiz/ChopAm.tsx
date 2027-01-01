import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Lock } from "lucide-react";
import { LEVEL_NAMES, loadLevel, saveLevel, type ArcadeLevel } from "@/lib/quiz/arcade";
import { sfx } from "@/lib/quiz/sfx";
import { useQuiz } from "@/lib/quiz/store";
import { GameStage } from "@/components/quiz/GameStage";
import { LevelChoice, MadeBy, NoTickets, TicketCount, TicketHint, useTicket } from "@/components/quiz/FunGameKit";

/**
 * CHOP AM! Food slides along a clothesline; tap to drop it into the animal's open mouth.
 * The animal and its yard are real animated clips (idle / catch / miss / spit) drawn onto
 * the canvas; the items on the line are drawn on top. Everything uses a 1080×1920
 * "virtual" portrait frame that is scaled to fit the screen.
 */

const VW = 1080;
const VH = 1920;

type ClipName = "idle" | "catch" | "miss" | "spit";
/** Where each reaction clip starts (the item is already in or past the mouth) and ends. */
const CLIP_RANGE: Record<Exclude<ClipName, "idle">, [number, number]> = {
  catch: [0.9, 9.9],
  miss: [1.25, 7.9],
  spit: [0.7, 7.9],
};
const CLIP_RATE = 1.6;

type StageDef = {
  id: string;
  name: string;
  blurb: string;
  ready: boolean;
  dir?: string;
  rope?: { a: number; b: number; c: number; xl: number; xr: number };
  mouth?: { x: number; y: number };
};

const STAGES: StageDef[] = [
  {
    id: "bingo",
    name: "Bingo the Dog",
    blurb: "Bones on the clothesline",
    ready: true,
    dir: "/art/chopam/",
    rope: { a: -0.0004917946258423653, b: 0.6331785902347649, c: 546.6716937435828, xl: 120, xr: 985 },
    mouth: { x: 641, y: 1393 },
  },
  { id: "ewu", name: "Ewu the Goat", blurb: "Plantain peels at the market", ready: false },
  { id: "agbogho", name: "Agbogho the Hen", blurb: "Corn on the farm", ready: false },
  { id: "mbe", name: "Mbe the Tortoise", blurb: "Fruit in the village square", ready: false },
  { id: "nwamba", name: "Nwamba the Cat", blurb: "Fish by the river", ready: false },
  { id: "owambe", name: "Owambe Finale", blurb: "Everybody chops!", ready: false },
];

const RULES: Record<ArcadeLevel, { speed: number; tol: number; decoy: number; target: number; blurb: string }> = {
  easy: { speed: 140, tol: 30, decoy: 0, target: 6, blurb: "Slow line, bones only" },
  medium: { speed: 175, tol: 25, decoy: 0.2, target: 8, blurb: "Watch out for slippers" },
  hard: { speed: 215, tol: 21, decoy: 0.28, target: 10, blurb: "Faster line, more slippers" },
  expert: { speed: 260, tol: 17, decoy: 0.35, target: 12, blurb: "Fast line, tiny window" },
};

/** Wrong things on the line. Each needs its own "spit it out" clip; only the slipper has one so far. */
const DECOYS = [{ img: "slipper", name: "slipper", w: 190 }];

type Item = { id: number; x: number; kind: "food" | number; state: "rope" | "fall" | "rest" | "gone"; y: number; vx: number; vy: number; rot: number; vr: number; alpha: number; judged: boolean; missed: boolean; restUntil: number; bounces: number };
type Confetti = { x: number; y: number; vx: number; vy: number; r: number; spin: number; color: string; size: number };
type Phase = "ready" | "playing" | "over" | "won";
type GameState = {
  items: Item[];
  next: number;
  nextGap: number;
  t: number;
  caught: number;
  lives: number;
  streak: number;
  speed: number;
  clip: ClipName;
  busy: boolean;
  confetti: Confetti[];
  msg: string;
  msgUntil: number;
  msgColor: string;
};

const STR = 40;
const HANG = 46;
const FOOD_W = 170;
const GROUND = 1845;
const PROGRESS_KEY = "chopam-progress";

function loadProgress(): number {
  try {
    return Math.max(1, Number(localStorage.getItem(PROGRESS_KEY)) || 1);
  } catch {
    return 1;
  }
}

export function ChopAm() {
  const age = useQuiz((s) => s.age);
  const park = useQuiz((s) => s.park);
  const arcadeReward = useQuiz((s) => s.arcadeReward);
  const [level, setLevel] = useState<ArcadeLevel>(() => loadLevel("chopam", age));
  const best = useQuiz((s) => s.arcadeBest[`chopam-${level}`] ?? 0);
  const ticket = useTicket();
  const [stageIdx, setStageIdx] = useState(0);
  const [unlocked] = useState(loadProgress);
  const stage = STAGES[stageIdx];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wrapEl, setWrapEl] = useState<HTMLDivElement | null>(null);
  const imgs = useRef<Record<string, HTMLImageElement>>({} as Record<string, HTMLImageElement>);
  const vids = useRef<Record<string, HTMLVideoElement>>({} as Record<string, HTMLVideoElement>);
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhaseState] = useState<Phase>("ready");
  const phaseRef = useRef<Phase>("ready");
  const [hud, setHud] = useState({ caught: 0, lives: 3 });
  const [noTicket, setNoTicket] = useState(false);
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);

  const g = useRef<GameState>({
    items: [],
    next: 0,
    nextGap: 0,
    t: 0,
    caught: 0,
    lives: 3,
    streak: 0,
    speed: 150,
    clip: "idle",
    busy: false,
    confetti: [],
    msg: "",
    msgUntil: 0,
    msgColor: "#fff",
  } as GameState);
  const size = useRef<{ w: number; h: number; s: number; ox: number; oy: number }>({ w: 0, h: 0, s: 1, ox: 0, oy: 0 });
  const levelRef = useRef<ArcadeLevel>(level);
  levelRef.current = level;
  const afterClip = useRef<(() => void) | null>(null);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  /* ---------- art and clips ---------- */
  useEffect(() => {
    if (!stage.ready || !stage.dir) return;
    const pics = ["bone2", ...DECOYS.map((d) => d.img)];
    const clips: ClipName[] = ["idle", "catch", "miss", "spit"];
    let left = pics.length + 1; // pictures + the idle clip
    setLoaded(false);
    const done = () => {
      left -= 1;
      if (left === 0) setLoaded(true);
    };
    for (const n of pics) {
      const im = new Image();
      im.onload = im.onerror = done;
      im.src = `${stage.dir}${n}.webp`;
      imgs.current[n] = im;
    }
    const made: HTMLVideoElement[] = [];
    for (const c of clips) {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = "auto";
      v.loop = c === "idle";
      v.src = `${stage.dir}${c}.mp4`;
      if (c === "idle") {
        let counted = false;
        const ready = () => {
          if (counted) return;
          counted = true;
          done();
        };
        v.addEventListener("canplay", ready);
        v.addEventListener("error", ready);
        v.addEventListener("canplay", () => void v.play().catch(() => {}), { once: true });
      } else {
        v.addEventListener("loadedmetadata", () => {
          v.currentTime = CLIP_RANGE[c][0];
        });
      }
      vids.current[c] = v;
      made.push(v);
    }
    return () => {
      for (const v of made) {
        v.pause();
        v.removeAttribute("src");
        v.load();
      }
    };
  }, [stage]);

  /** Plays a reaction clip once, then returns to the idle loop and calls `then`. */
  const playClip = (name: Exclude<ClipName, "idle">, then: () => void) => {
    const s = g.current;
    const v = vids.current[name];
    s.clip = name;
    s.busy = true;
    afterClip.current = then;
    if (!v) return finishClip();
    v.playbackRate = CLIP_RATE;
    if (Math.abs(v.currentTime - CLIP_RANGE[name][0]) > 0.05) v.currentTime = CLIP_RANGE[name][0];
    void v.play().catch(() => finishClip());
  };
  const finishClip = () => {
    const s = g.current;
    const prev = s.clip;
    if (prev !== "idle") {
      const v = vids.current[prev];
      if (v) {
        v.pause();
        v.currentTime = CLIP_RANGE[prev][0];
      }
    }
    s.clip = "idle";
    s.busy = false;
    const idle = vids.current.idle;
    if (idle) {
      idle.currentTime = 0;
      void idle.play().catch(() => {});
    }
    const then = afterClip.current;
    afterClip.current = null;
    then?.();
  };

  /* ---------- helpers ---------- */
  const ropeY = (x: number) => {
    const r = stage.rope!;
    return r.a * x * x + r.b * x + r.c;
  };
  const mouth = () => stage.mouth ?? { x: VW / 2, y: 1390 };
  /** Gentle swing of an item hanging on the line. */
  const sway = (it: Item, t: number) => Math.sin(t * 2.4 + it.id * 1.7) * 0.09;
  const say = (msg: string, color = "#fff", ms = 1100) => {
    const s = g.current;
    s.msg = msg;
    s.msgColor = color;
    s.msgUntil = s.t + ms / 1000;
  };
  const burst = () => {
    const s = g.current;
    const m = mouth();
    const cols = ["#ff5a5a", "#ffc928", "#46b4ff", "#78dc5a", "#e66ee6", "#ff8a3d"];
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 450 + Math.random() * 800;
      s.confetti.push({ x: m.x, y: m.y - 80, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 600, r: Math.random() * 6, spin: (Math.random() - 0.5) * 12, color: cols[i % cols.length], size: 14 + Math.random() * 14 });
    }
  };

  /* ---------- game flow ---------- */
  const newRound = useCallback(() => {
    const s = g.current;
    const r = RULES[levelRef.current];
    Object.assign(s, { items: [], next: 0, nextGap: 0, t: 0, caught: 0, lives: 3, streak: 0, speed: r.speed, confetti: [], msg: "", msgUntil: 0 });
    setHud({ caught: 0, lives: 3 });
  }, []);

  const finish = useCallback(
    (won: boolean) => {
      const s = g.current;
      const lv = levelRef.current;
      const stars = won ? s.lives : 0;
      const coins = s.caught * 2 + (won ? 10 + stars * 5 : 0);
      arcadeReward(`chopam-${lv}`, s.caught, 0);
      arcadeReward("chopam", s.caught, coins);
      setResult({ stars, coins });
      if (won) {
        sfx.fanfare();
        try {
          if (stageIdx + 2 > loadProgress()) localStorage.setItem(PROGRESS_KEY, String(Math.min(STAGES.length, stageIdx + 2)));
        } catch {
          /* progress is optional */
        }
        setPhase("won");
      } else {
        sfx.gameOver();
        setPhase("over");
      }
    },
    [arcadeReward, setPhase, stageIdx],
  );

  const start = useCallback(() => {
    if (!ticket.spend()) {
      setNoTicket(true);
      return;
    }
    setNoTicket(false);
    setResult(null);
    newRound();
    sfx.start();
    setPhase("playing");
  }, [newRound, setPhase, ticket]);

  const tap = useCallback(() => {
    const s = g.current;
    if (phaseRef.current !== "playing" || s.busy) return;
    if (s.items.some((it) => it.state === "fall")) return;
    let pick: Item | null = null;
    const m = mouth();
    for (const it of s.items) {
      if (it.state !== "rope") continue;
      if (Math.abs(it.x - m.x) > 330) continue;
      if (!pick || Math.abs(it.x - m.x) < Math.abs(pick.x - m.x)) pick = it;
    }
    if (!pick) {
      sfx.tick();
      return;
    }
    pick.state = "fall";
    pick.y = ropeY(pick.x) + STR + HANG;
    pick.rot = sway(pick, s.t);
    pick.vx = 0;
    pick.vy = 0;
    pick.vr = (Math.random() - 0.5) * 1.2;
    sfx.turn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  /* ---------- sizing ---------- */
  useEffect(() => {
    const wrap = wrapEl;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => {
      const W = wrap.clientWidth;
      const H = wrap.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fill the height; trim up to 110 px off each side on narrow phones.
      const s = Math.min(H / VH, W / (VW - 220));
      size.current = { w: W, h: H, s, ox: (W - VW * s) / 2, oy: (H - VH * s) / 2 };
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [wrapEl]);

  /* ---------- test hook (only with ?debug=chopam) ---------- */
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("debug=chopam")) (window as unknown as { __chopam: unknown }).__chopam = g;
  }, []);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter" || e.code === "ArrowDown") {
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap]);

  /* ---------- loop ---------- */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = g.current;
      // end a reaction clip when it reaches its end point
      if (s.clip !== "idle") {
        const v = vids.current[s.clip];
        if (!v || v.ended || v.currentTime >= CLIP_RANGE[s.clip][1]) finishClip();
      }
      if (phaseRef.current === "playing" && stage.ready) step(dt);
      else s.t += dt;
      stepConfetti(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, stage]);

  function stepConfetti(dt: number) {
    const s = g.current;
    for (const c of s.confetti) {
      c.vy += 900 * dt;
      c.vx *= 0.99;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.r += c.spin * dt;
    }
    s.confetti = s.confetti.filter((c) => c.y < VH + 40);
  }

  function caught() {
    const s = g.current;
    const r = RULES[levelRef.current];
    s.caught += 1;
    s.streak += 1;
    s.speed *= 1.04;
    burst();
    sfx.chomp(s.streak);
    sfx.win();
    say(s.streak >= 3 ? `${s.streak} in a row! Bingo chop am!` : "Bingo chop am!", "#ffd640", 1600);
    setHud({ caught: s.caught, lives: s.lives });
    const won = s.caught >= r.target;
    playClip("catch", () => {
      if (won) finish(true);
    });
  }

  function ateDecoy(k: number) {
    const s = g.current;
    s.lives -= 1;
    s.streak = 0;
    sfx.wrong();
    say(`Ehn! Bingo no dey chop ${DECOYS[k].name}!`, "#ff9a9a", 1800);
    setHud({ caught: s.caught, lives: s.lives });
    const lost = s.lives <= 0;
    playClip("spit", () => {
      if (lost) finish(false);
    });
  }

  function missedBone() {
    const s = g.current;
    s.lives -= 1;
    s.streak = 0;
    say("Missed! Bingo is sad", "#fff", 1500);
    setHud({ caught: s.caught, lives: s.lives });
    const lost = s.lives <= 0;
    playClip("miss", () => {
      if (lost) finish(false);
    });
  }

  function step(dt: number) {
    const s = g.current;
    const r = RULES[levelRef.current];
    s.t += dt;
    const rope = stage.rope!;
    // the line keeps moving (a little slower) while a reaction clip plays
    {
      s.nextGap -= s.speed * (s.busy ? 0.6 : 1) * dt;
      if (s.nextGap <= 0) {
        const decoy = Math.random() < r.decoy && s.caught > 0;
        s.items.push({ id: s.next++, x: rope.xr, kind: decoy ? Math.floor(Math.random() * DECOYS.length) : "food", state: "rope", y: 0, vx: 0, vy: 0, rot: 0, vr: 0, alpha: 0, judged: false, missed: false, restUntil: 0, bounces: 0 });
        s.nextGap = 300 + Math.random() * 220;
      }
    }
    const m = mouth();
    for (const it of s.items) {
      if (it.state === "rope") {
        it.x -= s.speed * (s.busy ? 0.6 : 1) * dt;
        it.alpha = Math.max(0, Math.min(1, (rope.xr - it.x) / 40, (it.x - rope.xl + FOOD_W / 2) / 40));
        if (it.x < rope.xl - FOOD_W / 2) it.state = "gone";
      } else if (it.state === "fall") {
        it.vy += 2600 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        it.vr *= 0.995;
        // reaching the mouth: right above it goes in; close to it bounces off the nose
        if (!it.judged && it.y >= m.y - 12) {
          it.judged = true;
          const dx = it.x - m.x;
          if (Math.abs(dx) < r.tol) {
            it.state = "gone";
            if (it.kind === "food") caught();
            else ateDecoy(it.kind as number);
            continue;
          }
          it.missed = true;
          if (Math.abs(dx) < r.tol + 70) {
            // glances off his face and tumbles away to that side
            const side = dx < 0 ? -1 : 1;
            it.vx = side * (260 + Math.random() * 120);
            it.vy *= -0.25;
            it.vr = side * (5 + Math.random() * 3);
            sfx.bump();
          }
        }
        if (it.y > GROUND) {
          it.y = GROUND;
          it.bounces += 1;
          if (it.bounces < 3 && Math.abs(it.vy) > 180) {
            it.vy *= -0.32;
            it.vx *= 0.55;
            it.vr *= 0.5;
            if (it.bounces === 1) sfx.thud();
          } else {
            it.state = "rest";
            it.vy = 0;
            it.vx = 0;
            it.restUntil = s.t + 2.6;
            // settle flat-ish on the sand
            it.rot = Math.round(it.rot / Math.PI) * Math.PI + (Math.random() - 0.5) * 0.3;
            if (it.kind === "food") missedBone();
            else say(`Phew! No ${DECOYS[it.kind as number].name} for Bingo`, "#b8ffb0");
          }
        }
      } else if (it.state === "rest") {
        if (s.t > it.restUntil) {
          it.alpha -= dt * 2;
          if (it.alpha <= 0) it.state = "gone";
        }
      }
    }
    s.items = s.items.filter((it) => it.state !== "gone");
  }

  function drawFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    const s = g.current;
    const cur = vids.current[s.clip];
    const v = cur && cur.readyState >= 2 ? cur : vids.current.idle;
    if (v && v.readyState >= 2) ctx.drawImage(v, x, y, w, h);
  }

  function draw() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, s: sc, ox, oy } = size.current;
    const st = g.current;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#e8c98f";
    ctx.fillRect(0, 0, w, h);
    if (loaded && (ox > 1 || oy > 1)) {
      // soft, dimmed copy of the yard behind the frame on wide screens
      const cs = Math.max(w / VW, h / VH);
      ctx.save();
      ctx.filter = "blur(18px) brightness(0.6)";
      drawFrame(ctx, (w - VW * cs) / 2, (h - VH * cs) / 2, VW * cs, VH * cs);
      ctx.restore();
    }
    if (!stage.ready || !loaded) {
      ctx.fillStyle = "#3a2a10";
      ctx.font = "600 18px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(stage.ready ? "Loading…" : "Coming soon", w / 2, h / 2);
      return;
    }
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(sc, sc);
    drawFrame(ctx, 0, 0, VW, VH);
    for (const it of st.items) {
      if (it.state === "rope") {
        const ry = ropeY(it.x);
        const a = sway(it, st.t);
        const hx = it.x + Math.sin(a) * (STR + HANG);
        const hy = ry + Math.cos(a) * (STR + HANG);
        ctx.globalAlpha = it.alpha;
        ctx.strokeStyle = "#8a6a44";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(it.x, ry);
        ctx.lineTo(it.x + Math.sin(a) * STR, ry + Math.cos(a) * STR);
        ctx.stroke();
        drawItem(ctx, it, hx, hy, -a);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = Math.max(0, it.alpha || 1);
        drawItem(ctx, it, it.x, it.y, it.rot);
        ctx.globalAlpha = 1;
      }
    }
    for (const c of st.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.r);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
    const text = (t: string, y: number, size: number, color: string) => {
      ctx.textAlign = "center";
      ctx.font = `800 ${size}px Poppins, system-ui, sans-serif`;
      ctx.lineWidth = size / 5;
      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.strokeText(t, VW / 2, y);
      ctx.fillStyle = color;
      ctx.fillText(t, VW / 2, y);
    };
    if (phaseRef.current === "playing") text(`🦴 ${st.caught} / ${RULES[levelRef.current].target}`, 190, 58, "#fff");
    if (st.msgUntil > st.t && st.msg) text(st.msg, 360, 62, st.msgColor);
    ctx.restore();
  }

  function drawItem(ctx: CanvasRenderingContext2D, it: Item, x: number, y: number, rot = 0) {
    const key = it.kind === "food" ? "bone2" : DECOYS[it.kind].img;
    const iw = it.kind === "food" ? FOOD_W : DECOYS[it.kind].w;
    const b = imgs.current[key];
    if (!b?.naturalWidth) return;
    const ih = (iw * b.naturalHeight) / b.naturalWidth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.drawImage(b, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
  }

  const chooseLevel = (l: ArcadeLevel) => {
    setLevel(l);
    saveLevel("chopam", l);
  };
  const r = RULES[level];

  return (
    <GameStage
      title="CHOP AM!"
      onBack={() => park("map")}
      stats={
        <>
          {phase === "playing" && (
            <span className="ticket-chip" aria-label={`${hud.lives} lives`}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} className="size-4" aria-hidden fill={i < hud.lives ? "#ff4d6d" : "none"} color="#ff4d6d" />
              ))}
            </span>
          )}
          <TicketCount />
        </>
      }
    >
      <div ref={setWrapEl} className="chopam-wrap">
        <canvas
          ref={canvasRef}
          className="chopam-canvas"
          onPointerDown={(e: React.PointerEvent<HTMLCanvasElement>) => {
            e.preventDefault();
            tap();
          }}
          aria-label="CHOP AM! Tap, click or press space to drop the bone into Bingo's open mouth."
        />
        {phase !== "playing" && (
          <div className="snake-overlay" role="status">
            <div className="snake-card chopam-card">
              {phase === "won" ? (
                <>
                  <p className="font-display text-2xl font-semibold">Bingo is full! 🎉</p>
                  <p className="mt-1 text-2xl" aria-label={`${result?.stars ?? 0} of 3 stars`}>
                    {"⭐".repeat(result?.stars ?? 0)}
                    {"☆".repeat(3 - (result?.stars ?? 0))}
                  </p>
                  <p className="font-extrabold">
                    {hud.caught} bones · {result?.coins ?? 0} coins
                  </p>
                </>
              ) : phase === "over" ? (
                <>
                  <p className="font-display text-2xl font-semibold">Bingo is still hungry 🥺</p>
                  <p className="mt-1 font-extrabold">
                    {hud.caught} of {r.target} bones · {result?.coins ?? 0} coins
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-2xl font-semibold">CHOP AM! 🦴</p>
                  <p className="mt-1 text-sm">Tap when a bone is right above Bingo's open mouth. Don't feed him a slipper! Miss 3 times and he stays hungry.</p>
                </>
              )}
              <div className="chopam-stages" role="list" aria-label="Stages">
                {STAGES.map((s, i) => {
                  const open = s.ready && i < unlocked;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="listitem"
                      className={`chopam-stage${i === stageIdx ? " is-on" : ""}`}
                      disabled={!open}
                      onClick={() => setStageIdx(i)}
                      aria-label={open ? `${s.name}: ${s.blurb}` : `${s.name}, coming soon`}
                    >
                      <b>
                        {!open && <Lock className="mr-1 inline size-3 align-[-1px]" aria-hidden />}
                        {s.name}
                      </b>
                      <small>{open ? s.blurb : "Coming soon"}</small>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2">
                <LevelChoice level={level} onChange={chooseLevel} blurb={`${r.blurb}. Catch ${r.target}. Best ${best}`} />
              </div>
              {noTicket ? (
                <NoTickets />
              ) : (
                <>
                  <button type="button" onClick={start} disabled={!loaded} className="mt-3 min-h-12 rounded-2xl bg-primary px-8 font-extrabold text-primary-fg">
                    {phase === "ready" ? "Start" : "Play again"}
                  </button>
                  <TicketHint />
                </>
              )}
              <p className="mt-1 text-xs font-bold text-muted">{LEVEL_NAMES[level]} · tap, click or press space</p>
              <MadeBy />
            </div>
          </div>
        )}
      </div>
    </GameStage>
  );
}
