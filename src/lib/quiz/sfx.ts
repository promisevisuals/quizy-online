/**
 * Game sound effects. Quick game noises (moves, jumps, chomps) are made on the fly with Web Audio;
 * wins, level-ups, game overs and power-ups use PromiseVisuals' own recordings (see lib/sound).
 * Everything follows the player's volume settings, and stays quiet if the browser blocks audio.
 */

import { audioContext, effectsBus, noteSound, play as playClip, setSoundSettings, soundsOn } from "@/lib/sound/engine";

/** School at Home's old on/off switch now drives the shared sound settings. */
export function setSfxMuted(m: boolean) {
  setSoundSettings({ muted: m });
}

function audio() {
  return audioContext();
}

type Note = { f: number; to?: number; at?: number; len: number; type?: OscillatorType; vol?: number };

function play(notes: Note[]) {
  noteSound();
  if (!soundsOn()) return;
  const a = audio();
  const out = effectsBus();
  if (!a || !out) return;
  const now = a.currentTime;
  for (const n of notes) {
    try {
      const start = now + (n.at ?? 0);
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = n.type ?? "sine";
      osc.frequency.setValueAtTime(n.f, start);
      if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, start + n.len);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(n.vol ?? 0.2, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.len);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + n.len + 0.02);
    } catch {
      /* sound is optional */
    }
  }
}

/** A short crunchy burst of noise, for the chewing part of a bite. */
function crunch(at: number, len: number, vol: number) {
  noteSound();
  if (!soundsOn()) return;
  const a = audio();
  const out = effectsBus();
  if (!a || !out) return;
  try {
    const frames = Math.floor(a.sampleRate * len);
    const buffer = a.createBuffer(1, frames, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = a.createBufferSource();
    src.buffer = buffer;
    const filter = a.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    const gain = a.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(a.currentTime + at);
  } catch {
    /* sound is optional */
  }
}

/** Tells the games-only page (/play) that a game was won, so it can pass it on to a partner app. */
function announceWin(big: boolean) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("pv:game-win", { detail: { big } }));
}

export const sfx = {
  /** Snake eats the right letter: a "nom" that rises with each letter of the word. */
  chomp(step = 0) {
    const base = 440 * Math.pow(2, Math.min(step, 14) / 12);
    play([
      { f: base, to: base * 1.5, len: 0.09, type: "triangle", vol: 0.25 },
      { f: base * 1.5, to: base * 2, at: 0.07, len: 0.08, type: "triangle", vol: 0.18 },
    ]);
    crunch(0.02, 0.06, 0.25);
    crunch(0.11, 0.05, 0.18);
  },
  /** Wrong letter or bumping into itself: a low buzz. */
  wrong() {
    play([
      { f: 220, to: 110, len: 0.32, type: "sawtooth", vol: 0.16 },
      { f: 233, to: 116, len: 0.32, type: "square", vol: 0.07 },
    ]);
  },
  /** A whole word spelled: a quick happy run up. */
  word() {
    playClip("correct");
  },

  /** Out of lives: a sad slide down. */
  gameOver() {
    playClip("wrong");
  },

  /** Go! */
  start() {
    playClip("next");
  },

  /** Little click for taps and turns. */
  tick() {
    play([{ f: 1200, len: 0.03, type: "square", vol: 0.04 }]);
  },
  /** A brick slides one step. */
  move() {
    play([{ f: 660, len: 0.025, type: "square", vol: 0.035 }]);
  },
  /** A brick turns. */
  turn() {
    play([{ f: 880, to: 1175, len: 0.05, type: "triangle", vol: 0.08 }]);
  },
  /** A brick lands. */
  thud() {
    play([{ f: 150, to: 80, len: 0.09, type: "triangle", vol: 0.2 }]);
    crunch(0, 0.04, 0.1);
  },
  /** Rows cleared: bigger and brighter for more rows. */
  clear(rows = 1) {
    const notes = [523, 659, 784, 1047, 1319].slice(0, Math.min(5, rows + 1));
    notes.forEach((f, i) => play([{ f, at: i * 0.06, len: 0.14, type: "triangle", vol: 0.2 }]));
    if (rows >= 4) play([{ f: 1568, at: 0.32, len: 0.4, type: "sine", vol: 0.18 }]);
  },
  /** Level up / goal reached. */
  levelUp() {
    playClip("newLand");
  },

  /** A card slides onto the table. */
  card() {
    crunch(0, 0.05, 0.12);
    play([{ f: 300, to: 520, len: 0.06, type: "triangle", vol: 0.06 }]);
  },
  /** Going to market: a soft shuffle. */
  draw() {
    crunch(0, 0.08, 0.1);
    crunch(0.07, 0.06, 0.08);
  },
  /** Sweets popping: rises with each cascade. */
  pop(step = 0) {
    const f = 520 * Math.pow(2, Math.min(step, 10) / 6);
    play([
      { f, to: f * 1.6, len: 0.1, type: "sine", vol: 0.2 },
      { f: f * 1.5, at: 0.05, len: 0.08, type: "triangle", vol: 0.1 },
    ]);
  },
  /** Dannyland: a little baby giggle, "hee-hee-hee". */
  giggle() {
    play([
      { f: 900, to: 1250, len: 0.07, type: "sine", vol: 0.12 },
      { f: 1000, to: 1380, at: 0.09, len: 0.07, type: "sine", vol: 0.11 },
      { f: 1120, to: 1560, at: 0.18, len: 0.09, type: "sine", vol: 0.1 },
    ]);
  },
  /** Dannyland: a rattle shake. */
  rattle() {
    crunch(0, 0.05, 0.12);
    crunch(0.08, 0.05, 0.1);
    crunch(0.16, 0.06, 0.08);
  },
  /** A special sweet or a big blast. */
  blast() {
    play([{ f: 220, to: 55, len: 0.35, type: "sawtooth", vol: 0.12 }]);
    crunch(0, 0.25, 0.25);
    play([{ f: 880, to: 1760, at: 0.05, len: 0.25, type: "sine", vol: 0.12 }]);
  },
  /** The ball jumps. */
  jump() {
    play([{ f: 300, to: 620, len: 0.12, type: "triangle", vol: 0.14 }]);
  },
  /** The ball lands with a little boing. */
  boing(strength = 1) {
    play([{ f: 180 + 60 * strength, to: 120, len: 0.08, type: "sine", vol: Math.min(0.2, 0.06 * strength) }]);
  },
  /** A ring or a crystal collected. */
  ring() {
    play([
      { f: 988, len: 0.08, type: "sine", vol: 0.16 },
      { f: 1319, at: 0.07, len: 0.16, type: "sine", vol: 0.16 },
    ]);
  },
  /** You won the game or the level. */
  win() {
    playClip("win");
    announceWin(false);
  },

  /** Squash! */
  stomp() {
    play([{ f: 520, to: 180, len: 0.12, type: "square", vol: 0.1 }]);
    crunch(0, 0.05, 0.12);
  },
  /** Ouch: a power-up was lost. */
  hurt() {
    play([
      { f: 700, to: 300, len: 0.18, type: "sawtooth", vol: 0.09 },
      { f: 500, to: 200, at: 0.12, len: 0.2, type: "sawtooth", vol: 0.07 },
    ]);
  },
  /** A power-up is yours. */
  power() {
    playClip("sparkle");
  },

  /** A gem. */
  gem() {
    play([{ f: 1568, len: 0.06, type: "sine", vol: 0.12 }, { f: 2093, at: 0.05, len: 0.1, type: "sine", vol: 0.1 }]);
  },
  /** A block bumped from below. */
  bump() {
    play([{ f: 220, to: 330, len: 0.08, type: "square", vol: 0.08 }]);
  },
  /** Spitting fire. */
  fire() {
    play([{ f: 900, to: 300, len: 0.12, type: "sawtooth", vol: 0.06 }]);
    crunch(0, 0.08, 0.06);
  },
  /** A cannon or a boss shoots. */
  shoot() {
    play([{ f: 160, to: 70, len: 0.15, type: "triangle", vol: 0.16 }]);
    crunch(0, 0.1, 0.1);
  },
  /** Rumble: a boss lands or a stone starts to fall. */
  quake() {
    play([{ f: 70, to: 40, len: 0.3, type: "sawtooth", vol: 0.12 }]);
  },
  /** Hit the boss! */
  bossHit() {
    play([{ f: 300, to: 900, len: 0.15, type: "square", vol: 0.1 }, { f: 120, at: 0.05, len: 0.25, type: "sawtooth", vol: 0.1 }]);
  },
  /** A big win fanfare (boss beaten, sweet crush). */
  fanfare() {
    playClip("bigWin");
    announceWin(true);
  },

};
