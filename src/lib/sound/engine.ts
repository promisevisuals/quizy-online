/**
 * Music and sound effects for Quizy, King's Bible Quest and School @ Home.
 *
 * The sounds are PromiseVisuals' own recordings, kept in /public/sounds. Each app has its own set
 * (King's Bible Quest has its own theme, win, oops and next sounds). Everything is optional: if the
 * browser blocks audio, the apps just stay quiet.
 *
 * Players control two volumes (music and sound effects) from the speaker button. Their choice is
 * saved on the device. Music only starts after the first tap, because phones block sound until then,
 * and it pauses when the app goes to the background.
 */
import { APP_ID } from "@/lib/app";

export type Clip = "correct" | "sparkle" | "wrong" | "next" | "tap" | "win" | "bigWin" | "newLand" | "badge";

const SETS: Record<"kings" | "default", Record<Clip, string> & { music: string }> = {
  default: {
    correct: "correct",
    sparkle: "sparkle",
    wrong: "oops",
    next: "next",
    tap: "tap",
    win: "win",
    bigWin: "bigwin",
    newLand: "newland",
    badge: "correct",
    music: "music",
  },
  kings: {
    correct: "correct",
    sparkle: "sparkle",
    wrong: "kq-oops",
    next: "kq-next",
    tap: "tap",
    win: "kq-win",
    bigWin: "kq-bigwin",
    newLand: "newland",
    badge: "correct",
    music: "kq-music",
  },
};

const SET = APP_ID === "kings" ? SETS.kings : SETS.default;
/** How loud each clip is compared with the others (1 = as recorded). */
const LEVEL: Partial<Record<Clip, number>> = { tap: 0.45, sparkle: 0.7, next: 0.75, wrong: 0.8 };
/** Long celebrations lower the music while they play. */
const DUCK: Partial<Record<Clip, number>> = { win: 4.5, bigWin: 10, newLand: 2.8, badge: 1.6 };

export type SoundSettings = { music: number; effects: number; muted: boolean };
const KEY = "pv-sound-v1";
const DEFAULTS: SoundSettings = { music: 0.35, effects: 0.8, muted: false };

function readSettings(): SoundSettings {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (raw) {
      const v = JSON.parse(raw) as Partial<SoundSettings>;
      return {
        music: clamp(Number(v.music ?? DEFAULTS.music)),
        effects: clamp(Number(v.effects ?? DEFAULTS.effects)),
        muted: !!v.muted,
      };
    }
  } catch {
    /* use defaults */
  }
  return { ...DEFAULTS };
}

function clamp(n: number) {
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
}

let settings: SoundSettings = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function ensureSettings() {
  if (!loaded && typeof window !== "undefined") {
    settings = readSettings();
    loaded = true;
  }
}

export function getSoundSettings(): SoundSettings {
  ensureSettings();
  return settings;
}

export function subscribeSound(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function setSoundSettings(patch: Partial<SoundSettings>) {
  ensureSettings();
  settings = {
    music: patch.music !== undefined ? clamp(patch.music) : settings.music,
    effects: patch.effects !== undefined ? clamp(patch.effects) : settings.effects,
    muted: patch.muted !== undefined ? patch.muted : settings.muted,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* private mode: keep it for this visit */
  }
  applyVolumes();
  listeners.forEach((fn) => fn());
}

/* ---------- Web Audio ---------- */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let fxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let duckGain: GainNode | null = null;

export function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
      master = ctx.createGain();
      master.connect(ctx.destination);
      fxBus = ctx.createGain();
      fxBus.connect(master);
      duckGain = ctx.createGain();
      duckGain.connect(master);
      musicBus = ctx.createGain();
      musicBus.connect(duckGain);
      applyVolumes();
    }
    if (ctx.state === "suspended" && !document.hidden) void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

/** The bus that sound effects (including the made-on-the-fly game sounds) play through. */
export function effectsBus(): AudioNode | null {
  return audioContext() ? fxBus : null;
}

function applyVolumes() {
  if (!ctx || !master || !fxBus || !musicBus) return;
  const s = getSoundSettings();
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.03);
  // A curve that feels even across the slider.
  fxBus.gain.setTargetAtTime(s.effects * s.effects, t, 0.03);
  musicBus.gain.setTargetAtTime(s.music * s.music * 0.9, t, 0.08);
}

export function soundsOn() {
  const s = getSoundSettings();
  return !s.muted && s.effects > 0;
}

const buffers = new Map<string, Promise<AudioBuffer | null>>();

function load(name: string): Promise<AudioBuffer | null> {
  const a = audioContext();
  if (!a) return Promise.resolve(null);
  let p = buffers.get(name);
  if (!p) {
    p = fetch(`/sounds/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then(
        (data) =>
          new Promise<AudioBuffer | null>((resolve) => {
            // The callback form works on older iPhones too.
            a.decodeAudioData(data, (b) => resolve(b), () => resolve(null));
          }),
      )
      .catch(() => {
        buffers.delete(name);
        return null;
      });
    buffers.set(name, p);
  }
  return p;
}

/** Fetch the clips early so the first right answer is not silent. */
export function preloadSounds() {
  (Object.keys(SET) as Array<keyof typeof SET>).forEach((k) => {
    if (k !== "music") void load(SET[k]);
  });
}

let lastClipAt = 0;
/** Game sounds made on the fly call this, so a button that already made a sound gets no extra tap. */
export function noteSound() {
  lastClipAt = performance.now();
}
const playing = new Map<string, AudioBufferSourceNode>();

/** Play one of the app's sounds. `restart` stops the same sound if it is still playing. */
export function play(clip: Clip, opts: { volume?: number; restart?: boolean } = {}) {
  lastClipAt = performance.now();
  if (!soundsOn()) return;
  const a = audioContext();
  if (!a || !fxBus) return;
  const name = SET[clip];
  void load(name).then((buffer) => {
    if (!buffer || !fxBus) return;
    try {
      if (opts.restart !== false) {
        const old = playing.get(name);
        if (old) {
          try {
            old.stop();
          } catch {
            /* already ended */
          }
        }
      }
      const src = a.createBufferSource();
      src.buffer = buffer;
      const g = a.createGain();
      g.gain.value = (LEVEL[clip] ?? 1) * (opts.volume ?? 1);
      src.connect(g);
      g.connect(fxBus);
      src.onended = () => {
        if (playing.get(name) === src) playing.delete(name);
      };
      playing.set(name, src);
      src.start();
      const duck = DUCK[clip];
      if (duck) duckMusic(Math.min(duck, buffer.duration));
    } catch {
      /* sound is optional */
    }
  });
}

function duckMusic(seconds: number) {
  if (!ctx || !duckGain) return;
  const t = ctx.currentTime;
  duckGain.gain.cancelScheduledValues(t);
  duckGain.gain.setTargetAtTime(0.25, t, 0.08);
  duckGain.gain.setTargetAtTime(1, t + seconds, 0.6);
}

/* ---------- Background music ---------- */

let musicWanted = false;
let musicSrc: AudioBufferSourceNode | null = null;
let musicStarting = false;

/** Find where the sound really starts and ends, so the loop has no gap (MP3 adds a little silence). */
function edges(b: AudioBuffer) {
  const d = b.getChannelData(0);
  let start = 0;
  let end = d.length - 1;
  while (start < d.length && Math.abs(d[start] ?? 0) < 1e-4) start++;
  while (end > start && Math.abs(d[end] ?? 0) < 1e-4) end--;
  return { start: start / b.sampleRate, end: (end + 1) / b.sampleRate };
}

function startMusicNow() {
  if (musicSrc || musicStarting || !musicWanted) return;
  const s = getSoundSettings();
  if (s.muted || s.music <= 0) return;
  const a = audioContext();
  if (!a || !musicBus || a.state !== "running") return;
  musicStarting = true;
  void load(SET.music).then((buffer) => {
    musicStarting = false;
    if (!buffer || !musicBus || musicSrc || !musicWanted || document.hidden) return;
    try {
      const { start, end } = edges(buffer);
      const src = a.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.loopStart = start;
      src.loopEnd = end;
      const fade = a.createGain();
      fade.gain.setValueAtTime(0.0001, a.currentTime);
      fade.gain.exponentialRampToValueAtTime(1, a.currentTime + 1.5);
      src.connect(fade);
      fade.connect(musicBus);
      src.start(0, start);
      musicSrc = src;
    } catch {
      /* sound is optional */
    }
  });
}

function stopMusicNow() {
  musicStarting = false;
  if (!musicSrc) return;
  try {
    musicSrc.stop();
  } catch {
    /* already stopped */
  }
  musicSrc = null;
}

/** An app asks for its background music. It starts at the first tap and follows the volume settings. */
export function wantMusic(on: boolean) {
  musicWanted = on;
  if (on) startMusicNow();
  else stopMusicNow();
}

subscribeSound(() => {
  const s = getSoundSettings();
  if (s.muted || s.music <= 0) stopMusicNow();
  else startMusicNow();
});

/* ---------- First tap, background, and taps on buttons ---------- */

let wired = false;

/** Call once from each app. Unlocks audio on the first tap and adds a soft tap to buttons. */
export function wireSound() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  ensureSettings();
  const unlock = () => {
    const a = audioContext();
    if (!a) return;
    const go = () => {
      preloadSounds();
      startMusicNow();
    };
    if (a.state === "running") go();
    else void a.resume().then(go).catch(() => {});
  };
  window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  window.addEventListener("keydown", unlock, { capture: true });

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) {
      stopMusicNow();
      void ctx.suspend().catch(() => {});
    } else {
      void ctx.resume().then(() => startMusicNow()).catch(() => {});
    }
  });

  // A soft tap for buttons and links. Skipped when the button already made its own sound,
  // and inside games, which have their own sounds (mark them data-sfx="off").
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element | null;
      const el = target?.closest?.("button, a, [role=button], [role=tab], [role=radio], label, summary");
      if (!el || el.closest("[data-sfx='off']") || (el as HTMLButtonElement).disabled) return;
      const at = performance.now();
      window.setTimeout(() => {
        if (lastClipAt >= at) return;
        play("tap", { restart: true });
      }, 30);
    },
    { capture: true },
  );
}
