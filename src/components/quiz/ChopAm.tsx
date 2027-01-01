import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Lock } from "lucide-react";
import { LEVEL_NAMES, loadLevel, saveLevel, type ArcadeLevel } from "@/lib/quiz/arcade";
import { sfx } from "@/lib/quiz/sfx";
import { useQuiz } from "@/lib/quiz/store";
import { GameStage } from "@/components/quiz/GameStage";
import { LevelChoice, MadeBy, NoTickets, TicketCount, TicketHint, useTicket } from "@/components/quiz/FunGameKit";

/**
 * CHOP AM! Food slides along a rope; tap to drop it into the animal's open mouth.
 * Stage art lives in /public/art/chopam. All drawing happens in a 1080×1920 "virtual"
 * portrait frame that is scaled to fit the screen.
 */

const VW = 1080;
const VH = 1920;

type Pose = "wait" | "closed" | "sad" | "wink" | "happy" | "jump" | "side";
type StageDef = {
  id: string;
  name: string;
  food: string;
  blurb: string;
  ready: boolean;
  dir?: string;
  rope?: { a: number; b: number; c: number; xl: number; xr: number };
  /** Mouth point in each pose image's own pixels. */
  mouth?: { wait: [number, number]; wink: [number, number] };
};

const STAGES: StageDef[] = [
  {
    id: "bingo",
    name: "Bingo the Dog",
    food: "bone",
    blurb: "Bones on the clothesline",
    ready: true,
    dir: "/art/chopam/",
    rope: { a: -0.00047634873158302986, b: 0.5931452020749354, c: 539.2265577558437, xl: 112, xr: 980 },
    mouth: { wait: [415, 150], wink: [410, 268] },
  },
  { id: "ewu", name: "Ewu the Goat", food: "plantain peel", blurb: "Plantain peels at the market", ready: false },
  { id: "agbogho", name: "Agbogho the Hen", food: "corn", blurb: "Corn on the farm", ready: false },
  { id: "mbe", name: "Mbe the Tortoise", food: "agbalumo", blurb: "Fruit in the village square", ready: false },
  { id: "nwamba", name: "Nwamba the Cat", food: "fish", blurb: "Fish by the river", ready: false },
  { id: "owambe", name: "Owambe Finale", food: "party food", blurb: "Everybody chops!", ready: false },
];

const RULES: Record<ArcadeLevel, { speed: number; tol: number; decoy: number; blink: number; target: number; blurb: string }> = {
  easy: { speed: 150, tol: 75, decoy: 0, blink: 0, target: 8, blurb: "Slow rope, wide mouth" },
  medium: { speed: 190, tol: 58, decoy: 0.15, blink: 0, target: 10, blurb: "Watch out for slippers and stones" },
  hard: { speed: 230, tol: 48, decoy: 0.2, blink: 2.6, target: 12, blurb: "Bingo opens and closes his mouth" },
  expert: { speed: 280, tol: 38, decoy: 0.25, blink: 1.9, target: 15, blurb: "Fast rope, quick mouth" },
};

const DECOYS = [
  { emoji: "🩴", name: "slipper" },
  { emoji: "🪨", name: "stone" },
  { emoji: "🌶️", name: "pepper" },
];

type Item = { id: number; x: number; kind: "food" | number; state: "rope" | "fall" | "gone"; y: number; vy: number; alpha: number; judged: boolean };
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
  pose: Pose;
  poseUntil: number;
  party: number;
  frozen: number;
  confetti: Confetti[];
  msg: string;
  msgUntil: number;
  msgColor: string;
};

const DOG_H = 720;
const DOG_BOTTOM = 1740;
const STR = 46;
const FOOD_W = 170;
const GROUND = 1790;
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
    pose: "wait",
    poseUntil: 0,
    party: 0,
    frozen: 0,
    confetti: [],
    msg: "",
    msgUntil: 0,
    msgColor: "#fff",
  } as GameState);
  const size = useRef<{ w: number; h: number; s: number; ox: number; oy: number }>({ w: 0, h: 0, s: 1, ox: 0, oy: 0 });
  const levelRef = useRef<ArcadeLevel>(level);
  levelRef.current = level;

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  /* ---------- art ---------- */
  useEffect(() => {
    if (!stage.ready || !stage.dir) return;
    const names = ["scene", "party", "wait", "lookup", "sad", "wink", "happy", "jump", "side", "bone"];
    let left = names.length;
    setLoaded(false);
    for (const n of names) {
      const im = new Image();
      im.onload = im.onerror = () => {
        left -= 1;
        if (left === 0) setLoaded(true);
      };
      im.src = `${stage.dir}${n}.webp`;
      imgs.current[n] = im;
    }
  }, [stage]);

  /* ---------- helpers ---------- */
  const ropeY = (x: number) => {
    const r = stage.rope!;
    return r.a * x * x + r.b * x + r.c;
  };
  const dogScale = () => DOG_H / (imgs.current.wait?.naturalHeight || 816);
  const mouth = () => {
    const sc = dogScale();
    return { x: VW / 2, y: DOG_BOTTOM - DOG_H + (stage.mouth?.wait[1] ?? 150) * sc };
  };
  const mouthOpen = (t: number) => {
    const blink = RULES[levelRef.current].blink;
    if (!blink) return true;
    return t % blink < blink * 0.62;
  };
  const say = (msg: string, color = "#fff", ms = 900) => {
    const s = g.current;
    s.msg = msg;
    s.msgColor = color;
    s.msgUntil = s.t + ms / 1000;
  };
  const burst = () => {
    const s = g.current;
    const cols = ["#ff5a5a", "#ffc928", "#46b4ff", "#78dc5a", "#e66ee6", "#ff8a3d"];
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 500 + Math.random() * 900;
      s.confetti.push({ x: VW / 2, y: mouth().y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 500, r: Math.random() * 6, spin: (Math.random() - 0.5) * 12, color: cols[i % cols.length], size: 14 + Math.random() * 14 });
    }
  };

  /* ---------- game flow ---------- */
  const newRound = useCallback(() => {
    const s = g.current;
    const r = RULES[levelRef.current];
    Object.assign(s, { items: [], next: 0, nextGap: 0, t: 0, caught: 0, lives: 3, streak: 0, speed: r.speed, pose: "wait" as Pose, poseUntil: 0, party: 0, frozen: 0, confetti: [], msg: "", msgUntil: 0 });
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
    if (phaseRef.current !== "playing" || s.frozen > s.t) return;
    let pick: Item | null = null;
    for (const it of s.items) {
      if (it.state !== "rope") continue;
      if (Math.abs(it.x - VW / 2) > 330) continue;
      if (!pick || Math.abs(it.x - VW / 2) < Math.abs(pick.x - VW / 2)) pick = it;
    }
    if (!pick) {
      sfx.tick();
      return;
    }
    pick.state = "fall";
    pick.y = ropeY(pick.x) + STR + 50;
    pick.vy = 0;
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
      if (phaseRef.current === "playing" && stage.ready) step(dt);
      else g.current.t += dt;
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, stage]);

  function step(dt: number) {
    const s = g.current;
    const r = RULES[levelRef.current];
    s.t += dt;
    const frozen = s.frozen > s.t;
    const rope = stage.rope!;
    // spawn
    if (!frozen) {
      s.nextGap -= s.speed * dt;
      if (s.nextGap <= 0) {
        const decoy = Math.random() < r.decoy && s.caught > 0;
        s.items.push({ id: s.next++, x: rope.xr, kind: decoy ? Math.floor(Math.random() * DECOYS.length) : "food", state: "rope", y: 0, vy: 0, alpha: 0, judged: false });
        s.nextGap = 300 + Math.random() * 200;
      }
    }
    const m = mouth();
    for (const it of s.items) {
      if (it.state === "rope") {
        if (!frozen) it.x -= s.speed * dt;
        it.alpha = Math.max(0, Math.min(1, (rope.xr - it.x) / 40, (it.x - rope.xl + FOOD_W / 2) / 40));
        if (it.x < rope.xl - FOOD_W / 2) it.state = "gone";
      } else if (it.state === "fall") {
        it.vy += 3200 * dt;
        it.y += it.vy * dt;
        if (!it.judged && it.y >= m.y - 10) {
          it.judged = true;
          const dx = Math.abs(it.x - m.x);
          const open = mouthOpen(s.t);
          const inMouth = dx < r.tol && open;
          if (inMouth && it.kind === "food") {
            it.state = "gone";
            s.caught += 1;
            s.streak += 1;
            s.speed *= 1.04;
            s.pose = "wink";
            s.poseUntil = s.t + 0.55;
            s.party = s.t + 1.9;
            s.frozen = s.t + 1.9;
            burst();
            sfx.chomp(s.streak);
            sfx.win();
            say(dx < r.tol * 0.4 ? "PERFECT! Bingo chop am!" : "Bingo chop am!", "#ffd640");
            setHud({ caught: s.caught, lives: s.lives });
            if (s.caught >= r.target) window.setTimeout(() => finish(true), 1500);
          } else if (inMouth) {
            it.state = "gone";
            s.lives -= 1;
            s.streak = 0;
            s.pose = "sad";
            s.poseUntil = s.t + 1.1;
            s.frozen = s.t + 1.1;
            sfx.wrong();
            say(`Ehn! Bingo no dey chop ${DECOYS[it.kind as number].name}!`, "#ff8a8a", 1300);
            setHud({ caught: s.caught, lives: s.lives });
            if (s.lives <= 0) window.setTimeout(() => finish(false), 900);
          } else if (it.kind === "food") {
            s.lives -= 1;
            s.streak = 0;
            s.pose = "sad";
            s.poseUntil = s.t + 1.0;
            s.frozen = s.t + 1.0;
            sfx.bump();
            say(open ? "Missed! Try again" : "His mouth was closed!", "#fff", 1000);
            setHud({ caught: s.caught, lives: s.lives });
            if (s.lives <= 0) window.setTimeout(() => finish(false), 900);
          } else {
            say(`Phew! No ${DECOYS[it.kind as number].name} for Bingo`, "#b8ffb0");
          }
        }
        if (it.state === "fall" && it.y > GROUND) {
          it.y = GROUND;
          it.vy *= -0.35;
          it.alpha -= 0.35;
          if (it.alpha <= 0 || Math.abs(it.vy) < 60) it.state = "gone";
        }
      }
    }
    s.items = s.items.filter((it) => it.state !== "gone");
    // poses after a catch: wink → jump spin → tail wag → waiting
    if (s.pose === "wink" && s.t > s.poseUntil) {
      s.pose = "jump";
      s.poseUntil = s.t + 0.6;
    } else if (s.pose === "jump" && s.t > s.poseUntil) {
      s.pose = "side";
      s.poseUntil = s.t + 0.75;
    } else if ((s.pose === "side" || s.pose === "sad") && s.t > s.poseUntil) {
      s.pose = "wait";
    }
    for (const c of s.confetti) {
      c.vy += 900 * dt;
      c.vx *= 0.99;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.r += c.spin * dt;
    }
    s.confetti = s.confetti.filter((c) => c.y < VH + 40);
  }

  function draw() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, s: sc, ox, oy } = size.current;
    const st = g.current;
    const im = imgs.current;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1a1440";
    ctx.fillRect(0, 0, w, h);
    const bg = st.party > st.t ? im.party : im.scene;
    if (loaded && bg?.naturalWidth && (ox > 1 || oy > 1)) {
      // soft, dimmed copy of the scene behind the frame on wide screens
      const cs = Math.max(w / VW, h / VH);
      ctx.save();
      ctx.filter = "blur(18px) brightness(0.6)";
      ctx.drawImage(bg, (w - VW * cs) / 2, (h - VH * cs) / 2, VW * cs, VH * cs);
      ctx.restore();
    }
    if (!stage.ready || !loaded) {
      ctx.fillStyle = "#fff";
      ctx.font = "600 18px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(stage.ready ? "Loading…" : "Coming soon", w / 2, h / 2);
      return;
    }
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(sc, sc);
    ctx.drawImage(bg, 0, 0, VW, VH);
    // rope items
    for (const it of st.items) {
      if (it.state === "rope") {
        const ry = ropeY(it.x);
        ctx.globalAlpha = it.alpha;
        ctx.strokeStyle = "#967850";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(it.x, ry);
        ctx.lineTo(it.x, ry + STR);
        ctx.stroke();
        drawItem(ctx, it, it.x, ry + STR + 50);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = Math.max(0, it.alpha || 1);
        drawItem(ctx, it, it.x, it.y);
        ctx.globalAlpha = 1;
      }
    }
    // the animal
    const pose: Pose = st.pose === "wait" && !mouthOpen(st.t) ? "closed" : st.pose;
    const key = pose === "closed" ? "lookup" : pose;
    const img = im[key];
    if (img?.naturalWidth) {
      const k = DOG_H / img.naturalHeight;
      const dw = img.naturalWidth * k;
      let dx = VW / 2 - dw / 2;
      if (pose === "wait") dx = VW / 2 - (stage.mouth!.wait[0] * DOG_H) / im.wait.naturalHeight;
      if (pose === "wink") dx = VW / 2 - (stage.mouth!.wink[0] * DOG_H) / im.wink.naturalHeight;
      const bob = pose === "wait" || pose === "closed" ? Math.sin(st.t * Math.PI) * 4 : 0;
      ctx.save();
      if (pose === "jump") {
        const p = 1 - Math.max(0, st.poseUntil - st.t) / 0.6;
        ctx.translate(VW / 2, DOG_BOTTOM - DOG_H / 2 - Math.sin(p * Math.PI) * 160);
        ctx.rotate(p * Math.PI * 2);
        ctx.translate(-VW / 2, -(DOG_BOTTOM - DOG_H / 2));
      }
      if (pose === "side") {
        // dance: turn around every quarter second with a little hop
        const beat = st.t * 4;
        if (Math.floor(beat) % 2 === 0) {
          ctx.translate(VW, 0);
          ctx.scale(-1, 1);
        }
        ctx.translate(0, -Math.abs(Math.sin(beat * Math.PI)) * 30);
      }
      ctx.drawImage(img, dx, DOG_BOTTOM - DOG_H + bob, dw, DOG_H);
      ctx.restore();
      if (pose === "wink" && im.bone.naturalWidth) {
        const wk = DOG_H / im.wink.naturalHeight;
        const mx = dx + stage.mouth!.wink[0] * wk;
        const my = DOG_BOTTOM - DOG_H + stage.mouth!.wink[1] * wk;
        const bh = (FOOD_W * im.bone.naturalHeight) / im.bone.naturalWidth;
        ctx.drawImage(im.bone, mx - FOOD_W / 2, my - bh / 2, FOOD_W, bh);
      }
    }
    // confetti
    for (const c of st.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.r);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
    // progress: bones caught
    if (phaseRef.current === "playing") {
      ctx.textAlign = "center";
      ctx.font = "800 58px Poppins, system-ui, sans-serif";
      ctx.lineWidth = 10;
      ctx.strokeStyle = "rgba(0,0,0,0.6)";
      const label = `🦴 ${st.caught} / ${RULES[levelRef.current].target}`;
      ctx.strokeText(label, VW / 2, 190);
      ctx.fillStyle = "#fff";
      ctx.fillText(label, VW / 2, 190);
    }
    // message
    if (st.msgUntil > st.t && st.msg) {
      ctx.textAlign = "center";
      ctx.font = "800 64px Poppins, system-ui, sans-serif";
      ctx.lineWidth = 12;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(st.msg, VW / 2, 360);
      ctx.fillStyle = st.msgColor;
      ctx.fillText(st.msg, VW / 2, 360);
    }
    ctx.restore();
  }

  function drawItem(ctx: CanvasRenderingContext2D, it: Item, x: number, y: number) {
    if (it.kind === "food") {
      const b = imgs.current.bone;
      if (!b?.naturalWidth) return;
      const bh = (FOOD_W * b.naturalHeight) / b.naturalWidth;
      ctx.drawImage(b, x - FOOD_W / 2, y - bh / 2, FOOD_W, bh);
    } else {
      ctx.font = "110px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(DECOYS[it.kind].emoji, x, y);
      ctx.textBaseline = "alphabetic";
    }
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
            <>
              <span className="ticket-chip" aria-label={`${hud.lives} lives`}>
                {[0, 1, 2].map((i) => (
                  <Heart key={i} className="size-4" aria-hidden fill={i < hud.lives ? "#ff4d6d" : "none"} color="#ff4d6d" />
                ))}
              </span>

            </>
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
                  <p className="mt-1 text-sm">Tap when the bone is right above Bingo's open mouth. Miss 3 times and he stays hungry.</p>
                </>
              )}
              <div className="chopam-stages" role="list" aria-label="Stages">
                {STAGES.map((s, i) => {
                  const open = s.ready && i < unlocked + 0;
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
