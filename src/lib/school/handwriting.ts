/**
 * Handwriting: every letter and number as the strokes a child should make (Nelson-style print),
 * with start points, direction and stroke order, plus joins for joined-up words.
 *
 * Coordinates: x grows right, y grows down. Lines: 0 = top (capitals and tall letters),
 * 0.5 = x-height (small letters), 1 = baseline, 1.5 = bottom of hanging letters.
 */
export type Pt = { x: number; y: number };
export type Stroke = Pt[];
export type Glyph = {
  ch: string;
  w: number;
  /** Main strokes, in order. The first stroke of a joining letter starts where a join arrives. */
  strokes: Stroke[];
  /** Strokes added after the whole word is written (dots and crossbars). */
  late?: Stroke[];
  /** Exit flick for print (lowercase letters that end with a flick). */
  flick?: boolean;
  /** How this letter joins to the next one: from the baseline, from the x-height, or not at all. */
  exit?: "diag" | "horiz" | "none";
  family?: string;
};

const p = (x: number, y: number): Pt => ({ x, y });
/** Points along a straight line. */
function L(...pts: [number, number][]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i]!;
    const [x2, y2] = pts[i + 1]!;
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) * 30));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) out.push(p(x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n));
  }
  return out;
}
/** Points along an oval arc. Angles in degrees: 0 = right, 90 = down, 180 = left, 270 = up. Decreasing angles go anticlockwise. */
function A(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Pt[] {
  const n = Math.max(6, Math.round((Math.abs(a1 - a0) / 360) * 48));
  return Array.from({ length: n + 1 }, (_, k) => {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    return p(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
  });
}
const join = (...parts: Pt[][]): Pt[] => parts.reduce<Pt[]>((acc, part) => (acc.length ? [...acc, ...part.slice(1)] : [...part]), []);
const dot = (x: number, y: number): Stroke => [p(x, y), p(x + 0.001, y + 0.001)];

/* ---------------------------- lowercase ---------------------------- */
// Bowl used by a, d, g, q: starts top-right and goes anticlockwise all the way round.
const bowl = (cx: number) => A(cx, 0.75, 0.18, 0.25, 320, -35);
const LOWER: Glyph[] = [
  { ch: "a", w: 0.48, family: "curly", flick: true, exit: "diag", strokes: [join(bowl(0.22), L([0.4, 0.5], [0.4, 1]))] },
  { ch: "b", w: 0.48, family: "robot", exit: "none", strokes: [join(L([0.08, 0], [0.08, 1], [0.08, 0.7]), A(0.25, 0.75, 0.18, 0.25, 200, 520))] },
  { ch: "c", w: 0.42, family: "curly", exit: "diag", strokes: [A(0.22, 0.75, 0.18, 0.25, 320, 40)] },
  { ch: "d", w: 0.48, family: "curly", flick: true, exit: "diag", strokes: [join(bowl(0.22), L([0.4, 0.5], [0.4, 0], [0.4, 1]))] },
  { ch: "e", w: 0.44, family: "curly", exit: "diag", strokes: [join(L([0.05, 0.76], [0.4, 0.76]), A(0.22, 0.76, 0.18, 0.25, 0, -320))] },
  { ch: "f", w: 0.4, family: "curly", exit: "none", strokes: [join(A(0.3, 0.14, 0.12, 0.12, -20, -180), L([0.18, 0.14], [0.18, 1]))], late: [L([0.04, 0.5], [0.36, 0.5])] },
  { ch: "g", w: 0.48, family: "curly", exit: "none", strokes: [join(bowl(0.22), L([0.4, 0.5], [0.4, 1.3]), A(0.24, 1.3, 0.16, 0.16, 0, 160))] },
  { ch: "h", w: 0.48, family: "robot", flick: true, exit: "diag", strokes: [join(L([0.08, 0], [0.08, 1], [0.08, 0.68]), A(0.24, 0.68, 0.16, 0.18, 180, 360), L([0.4, 0.68], [0.4, 1]))] },
  { ch: "i", w: 0.2, family: "ladder", flick: true, exit: "diag", strokes: [L([0.1, 0.5], [0.1, 1])], late: [dot(0.1, 0.3)] },
  { ch: "j", w: 0.3, family: "ladder", exit: "none", strokes: [join(L([0.2, 0.5], [0.2, 1.3]), A(0.06, 1.3, 0.14, 0.16, 0, 160))], late: [dot(0.2, 0.3)] },
  { ch: "k", w: 0.44, family: "robot", flick: true, exit: "diag", strokes: [L([0.08, 0], [0.08, 1])], late: [] },
  { ch: "l", w: 0.2, family: "ladder", flick: true, exit: "diag", strokes: [L([0.1, 0], [0.1, 1])] },
  { ch: "m", w: 0.7, family: "robot", flick: true, exit: "diag", strokes: [join(L([0.08, 0.5], [0.08, 1], [0.08, 0.68]), A(0.2, 0.68, 0.12, 0.18, 180, 360), L([0.32, 0.68], [0.32, 1], [0.32, 0.68]), A(0.45, 0.68, 0.13, 0.18, 180, 360), L([0.58, 0.68], [0.58, 1]))] },
  { ch: "n", w: 0.48, family: "robot", flick: true, exit: "diag", strokes: [join(L([0.08, 0.5], [0.08, 1], [0.08, 0.68]), A(0.24, 0.68, 0.16, 0.18, 180, 360), L([0.4, 0.68], [0.4, 1]))] },
  { ch: "o", w: 0.44, family: "curly", exit: "horiz", strokes: [A(0.22, 0.75, 0.18, 0.25, 270, -90)] },
  { ch: "p", w: 0.48, family: "robot", exit: "none", strokes: [join(L([0.08, 0.5], [0.08, 1.5], [0.08, 0.7]), A(0.25, 0.75, 0.18, 0.25, 200, 520))] },
  { ch: "q", w: 0.48, family: "curly", exit: "none", strokes: [join(bowl(0.22), L([0.4, 0.5], [0.4, 1.5]), L([0.4, 1.5], [0.48, 1.42]))] },
  { ch: "r", w: 0.38, family: "robot", exit: "horiz", strokes: [join(L([0.08, 0.5], [0.08, 1], [0.08, 0.7]), A(0.24, 0.7, 0.16, 0.18, 180, 300))] },
  { ch: "s", w: 0.38, family: "curly", exit: "none", strokes: [join(A(0.19, 0.625, 0.14, 0.125, -30, -270), A(0.19, 0.875, 0.15, 0.125, -90, 150))] },
  { ch: "t", w: 0.32, family: "ladder", flick: true, exit: "diag", strokes: [L([0.14, 0.12], [0.14, 1])], late: [L([0.02, 0.5], [0.3, 0.5])] },
  { ch: "u", w: 0.48, family: "ladder", flick: true, exit: "diag", strokes: [join(L([0.08, 0.5], [0.08, 0.8]), A(0.24, 0.8, 0.16, 0.2, 180, 0), L([0.4, 0.8], [0.4, 0.5], [0.4, 1]))] },
  { ch: "v", w: 0.44, family: "zigzag", exit: "horiz", strokes: [L([0.03, 0.5], [0.22, 1], [0.41, 0.5])] },
  { ch: "w", w: 0.64, family: "zigzag", exit: "horiz", strokes: [L([0.02, 0.5], [0.16, 1], [0.31, 0.6], [0.46, 1], [0.6, 0.5])] },
  { ch: "x", w: 0.44, family: "zigzag", exit: "none", strokes: [L([0.04, 0.5], [0.4, 1]), L([0.4, 0.5], [0.04, 1])] },
  { ch: "y", w: 0.48, family: "ladder", exit: "none", strokes: [join(L([0.08, 0.5], [0.08, 0.8]), A(0.24, 0.8, 0.16, 0.2, 180, 0), L([0.4, 0.8], [0.4, 0.5], [0.4, 1.3]), A(0.24, 1.3, 0.16, 0.16, 0, 160))] },
  { ch: "z", w: 0.42, family: "zigzag", exit: "none", strokes: [L([0.04, 0.5], [0.38, 0.5], [0.04, 1], [0.38, 1])] },
];
// k: down stroke, then a second stroke: loop out and kick down.
LOWER.find((g) => g.ch === "k")!.strokes.push(L([0.36, 0.52], [0.1, 0.76], [0.38, 1]));

/* ---------------------------- capitals ---------------------------- */
const UPPER: Glyph[] = [
  { ch: "A", w: 0.6, strokes: [L([0.3, 0], [0.05, 1]), L([0.3, 0], [0.55, 1]), L([0.15, 0.62], [0.45, 0.62])] },
  { ch: "B", w: 0.56, strokes: [L([0.08, 0], [0.08, 1]), join(L([0.08, 0], [0.28, 0]), A(0.28, 0.25, 0.2, 0.25, -90, 90), L([0.28, 0.5], [0.08, 0.5], [0.3, 0.5]), A(0.3, 0.75, 0.22, 0.25, -90, 90), L([0.3, 1], [0.08, 1]))] },
  { ch: "C", w: 0.6, strokes: [A(0.32, 0.5, 0.27, 0.5, 320, 40)] },
  { ch: "D", w: 0.6, strokes: [L([0.08, 0], [0.08, 1]), join(L([0.08, 0], [0.24, 0]), A(0.24, 0.5, 0.3, 0.5, -90, 90), L([0.24, 1], [0.08, 1]))] },
  { ch: "E", w: 0.5, strokes: [L([0.08, 0], [0.08, 1]), L([0.08, 0], [0.46, 0]), L([0.08, 0.5], [0.4, 0.5]), L([0.08, 1], [0.46, 1])] },
  { ch: "F", w: 0.5, strokes: [L([0.08, 0], [0.08, 1]), L([0.08, 0], [0.46, 0]), L([0.08, 0.5], [0.4, 0.5])] },
  { ch: "G", w: 0.62, strokes: [join(A(0.32, 0.5, 0.27, 0.5, 320, 0), L([0.59, 0.5], [0.38, 0.5]))] },
  { ch: "H", w: 0.6, strokes: [L([0.08, 0], [0.08, 1]), L([0.52, 0], [0.52, 1]), L([0.08, 0.5], [0.52, 0.5])] },
  { ch: "I", w: 0.22, strokes: [L([0.11, 0], [0.11, 1])] },
  { ch: "J", w: 0.46, strokes: [join(L([0.4, 0], [0.4, 0.72]), A(0.22, 0.72, 0.18, 0.28, 0, 160))] },
  { ch: "K", w: 0.56, strokes: [L([0.08, 0], [0.08, 1]), L([0.5, 0], [0.08, 0.56], [0.52, 1])] },
  { ch: "L", w: 0.48, strokes: [L([0.08, 0], [0.08, 1], [0.46, 1])] },
  { ch: "M", w: 0.7, strokes: [L([0.06, 1], [0.06, 0], [0.35, 0.62], [0.64, 0], [0.64, 1])] },
  { ch: "N", w: 0.62, strokes: [L([0.08, 1], [0.08, 0], [0.54, 1], [0.54, 0])] },
  { ch: "O", w: 0.64, strokes: [A(0.32, 0.5, 0.28, 0.5, 270, -90)] },
  { ch: "P", w: 0.54, strokes: [L([0.08, 0], [0.08, 1]), join(L([0.08, 0], [0.28, 0]), A(0.28, 0.27, 0.22, 0.27, -90, 90), L([0.28, 0.54], [0.08, 0.54]))] },
  { ch: "Q", w: 0.66, strokes: [A(0.32, 0.5, 0.28, 0.5, 270, -90), L([0.38, 0.74], [0.64, 1.04])] },
  { ch: "R", w: 0.56, strokes: [L([0.08, 0], [0.08, 1]), join(L([0.08, 0], [0.28, 0]), A(0.28, 0.27, 0.22, 0.27, -90, 90), L([0.28, 0.54], [0.08, 0.54], [0.26, 0.54], [0.52, 1]))] },
  { ch: "S", w: 0.56, strokes: [join(A(0.28, 0.25, 0.22, 0.25, -30, -270), A(0.28, 0.75, 0.24, 0.25, -90, 150))] },
  { ch: "T", w: 0.6, strokes: [L([0.3, 0], [0.3, 1]), L([0.02, 0], [0.58, 0])] },
  { ch: "U", w: 0.6, strokes: [join(L([0.08, 0], [0.08, 0.68]), A(0.3, 0.68, 0.22, 0.32, 180, 0), L([0.52, 0.68], [0.52, 0]))] },
  { ch: "V", w: 0.6, strokes: [L([0.03, 0], [0.3, 1], [0.57, 0])] },
  { ch: "W", w: 0.8, strokes: [L([0.02, 0], [0.2, 1], [0.4, 0.3], [0.6, 1], [0.78, 0])] },
  { ch: "X", w: 0.58, strokes: [L([0.05, 0], [0.53, 1]), L([0.53, 0], [0.05, 1])] },
  { ch: "Y", w: 0.6, strokes: [L([0.04, 0], [0.3, 0.5]), L([0.56, 0], [0.3, 0.5], [0.3, 1])] },
  { ch: "Z", w: 0.56, strokes: [L([0.05, 0], [0.5, 0], [0.05, 1], [0.52, 1])] },
];

/* ---------------------------- numbers ---------------------------- */
const DIGITS: Glyph[] = [
  { ch: "0", w: 0.5, strokes: [A(0.25, 0.5, 0.21, 0.5, 270, -90)] },
  { ch: "1", w: 0.3, strokes: [L([0.06, 0.18], [0.18, 0], [0.18, 1])] },
  { ch: "2", w: 0.5, strokes: [join(A(0.25, 0.27, 0.21, 0.27, 200, 400), L([0.41, 0.44], [0.04, 1], [0.48, 1]))] },
  { ch: "3", w: 0.5, strokes: [join(A(0.24, 0.25, 0.2, 0.25, 200, 450), A(0.24, 0.75, 0.22, 0.25, 270, 520))] },
  { ch: "4", w: 0.52, strokes: [L([0.32, 0], [0.04, 0.66], [0.5, 0.66]), L([0.38, 0.34], [0.38, 1])] },
  { ch: "5", w: 0.5, strokes: [join(L([0.1, 0], [0.08, 0.45]), A(0.25, 0.7, 0.22, 0.3, -125, 150)), L([0.1, 0], [0.45, 0])] },
  { ch: "6", w: 0.5, strokes: [join(A(0.3, 0.55, 0.24, 0.55, -70, -180), A(0.27, 0.75, 0.21, 0.25, 180, -180))] },
  { ch: "7", w: 0.5, strokes: [L([0.04, 0], [0.47, 0], [0.18, 1])] },
  { ch: "8", w: 0.5, strokes: [join(A(0.25, 0.25, 0.18, 0.25, -30, -270), A(0.25, 0.75, 0.21, 0.25, -90, 270), A(0.25, 0.25, 0.18, 0.25, 90, -30))] },
  { ch: "9", w: 0.5, strokes: [join(A(0.24, 0.27, 0.2, 0.27, -20, -380), L([0.43, 0.19], [0.43, 1]))] },
];

/** Adds the little exit flick used in print handwriting. */
function withFlick(g: Glyph): Stroke[] {
  if (!g.flick) return g.strokes;
  const s = [...g.strokes];
  const last = s[s.length - 1]!;
  const end = last[last.length - 1]!;
  s[s.length - 1] = join(last, L([end.x, end.y], [end.x + 0.09, end.y - 0.07]));
  return s;
}

export const GLYPHS: Record<string, Glyph> = Object.fromEntries([...LOWER, ...UPPER, ...DIGITS].map((g) => [g.ch, g]));

/** The strokes to trace for one character (print style: flicks on, late strokes after). */
export function charStrokes(ch: string): Stroke[] {
  const g = GLYPHS[ch];
  if (!g) return [];
  return [...withFlick(g), ...(g.late ?? [])];
}

/* ---------------------------- joined words ---------------------------- */
const GAP = 0.1;
/**
 * Builds a joined-up word: each letter flows into the next with a diagonal join (from the baseline)
 * or a horizontal join (from the top of a small letter). Break letters (g j p q x y z) don't join.
 * Dots and crossbars come at the end, as children are taught.
 */
export function wordStrokes(word: string): { strokes: Stroke[]; width: number } {
  const strokes: Stroke[] = [];
  const late: Stroke[] = [];
  let x = 0;
  let open: Pt[] | null = null;
  let prev: Glyph | null = null;
  for (const ch of word) {
    const g = GLYPHS[ch];
    if (!g) {
      x += 0.3;
      continue;
    }
    const shift = (s: Stroke) => s.map((q) => p(q.x + x, q.y));
    const [first, ...rest] = g.strokes.map(shift);
    if (open && prev && prev.exit && prev.exit !== "none") {
      const from = open[open.length - 1]!;
      const to = first![0]!;
      // Diagonal joins rise from the baseline; horizontal joins travel along the top of small letters.
      const via = prev.exit === "horiz" ? [[from.x + 0.06, from.y - 0.02], [to.x - 0.04, to.y]] : [[from.x + 0.06, Math.min(1, from.y)], [to.x - 0.05, to.y + 0.06]];
      open = join(open, L([from.x, from.y], via[0] as [number, number], via[1] as [number, number], [to.x, to.y]), first!);
    } else {
      if (open) strokes.push(open);
      open = first!;
    }
    for (const r of rest) {
      strokes.push(open!);
      open = r;
    }
    for (const lt of g.late ?? []) late.push(shift(lt));
    prev = g;
    x += g.w + GAP;
  }
  if (open) strokes.push(open);
  return { strokes: [...strokes, ...late], width: x - GAP };
}

/* ---------------------------- checking ---------------------------- */
function resample(s: Pt[], n: number): Pt[] {
  if (s.length < 2) return Array.from({ length: n }, () => s[0] ?? p(0, 0));
  const d: number[] = [0];
  for (let i = 1; i < s.length; i++) d.push(d[i - 1]! + Math.hypot(s[i]!.x - s[i - 1]!.x, s[i]!.y - s[i - 1]!.y));
  const total = d[d.length - 1]!;
  if (total === 0) return Array.from({ length: n }, () => s[0]!);
  const out: Pt[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const t = (total * k) / (n - 1);
    while (j < d.length - 2 && d[j + 1]! < t) j++;
    const seg = d[j + 1]! - d[j]! || 1;
    const f = (t - d[j]!) / seg;
    out.push(p(s[j]!.x + (s[j + 1]!.x - s[j]!.x) * f, s[j]!.y + (s[j + 1]!.y - s[j]!.y) * f));
  }
  return out;
}
const len = (s: Pt[]) => s.slice(1).reduce((a, q, i) => a + Math.hypot(q.x - s[i]!.x, q.y - s[i]!.y), 0);
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

export type Check = { stars: 0 | 1 | 2 | 3; msg: string; bad?: number };

/**
 * Compares what the child drew with the strokes of the letter: the same strokes, in the same order,
 * in the same direction, following the same path. Drawing a different shape inside the lines fails.
 * Units are letter heights (top line to baseline = 1).
 */
export function checkStrokes(drawn: Stroke[], target: Stroke[]): Check {
  const ink = drawn.filter((s) => s.length > 0);
  if (!ink.length) return { stars: 0, msg: "Trace over the dotted letter, starting at the green dot." };
  // Joined writing can be done in fewer strokes; compare the whole path in that case.
  let worst = 0;
  let total = 0;
  let parts = 0;
  if (ink.length !== target.length) {
    if (ink.length < target.length) return { stars: 0, msg: `This one needs ${target.length} strokes. Follow the numbers.`, bad: ink.length };
    // A few extra tiny marks are forgiven; anything else doesn't match.
    const real = ink.filter((s) => len(s) > 0.06 || target.some((t) => len(t) < 0.02));
    if (real.length !== target.length) return { stars: 0, msg: `Too many strokes. This one needs ${target.length}. Try again.` };
    return checkStrokes(real, target);
  }
  for (let i = 0; i < target.length; i++) {
    const t = target[i]!;
    const d = ink[i]!;
    if (len(t) < 0.02) {
      // A dot: any small mark close to the right place.
      const c = d[Math.floor(d.length / 2)]!;
      const e = dist(c, t[0]!);
      if (e > 0.16 || len(d) > 0.25) return { stars: 0, msg: "Put the dot just above the letter.", bad: i };
      worst = Math.max(worst, e * 0.6);
      total += e * 0.6;
      parts++;
      continue;
    }
    const n = Math.max(32, Math.round(len(t) * 40));
    const a = resample(d, n);
    const b = resample(t, n);
    let fwd = 0;
    let rev = 0;
    let far = 0;
    for (let k = 0; k < n; k++) {
      const e = dist(a[k]!, b[k]!);
      fwd += e;
      far = Math.max(far, e);
      rev += dist(a[k]!, b[n - 1 - k]!);
    }
    fwd /= n;
    rev /= n;
    if (rev + 0.03 < fwd && fwd > 0.06) return { stars: 0, msg: `Stroke ${i + 1} goes the other way. Start at the green dot and follow the arrow.`, bad: i };
    if (dist(a[0]!, b[0]!) > 0.18) return { stars: 0, msg: `Start stroke ${i + 1} at its green dot.`, bad: i };
    if (fwd > 0.11 || far > 0.2) return { stars: 0, msg: i === 0 ? "That isn't quite the shape. Watch the example, then try again." : `Stroke ${i + 1} doesn't follow the dotted line. Try again.`, bad: i };
    worst = Math.max(worst, fwd);
    total += fwd;
    parts++;
  }
  const avg = total / Math.max(1, parts);
  const stars: 0 | 1 | 2 | 3 = avg <= 0.05 && worst <= 0.07 ? 3 : avg <= 0.07 && worst <= 0.09 ? 2 : 1;
  const msg = stars === 3 ? "Perfect! Lovely handwriting. 🎉" : stars === 2 ? "Very good! Keep closer to the dotted line." : stars === 1 ? "Good try! Go slowly and stay on the line." : "Not quite. Watch the example, then try again.";
  return { stars, msg };
}

/* ---------------------------- lessons ---------------------------- */
export const FAMILIES: { id: string; name: string; tip: string; chars: string }[] = [
  { id: "ladder", name: "Long ladder letters", tip: "Start at the top and go straight down, then flick.", chars: "litujy" },
  { id: "curly", name: "Curly caterpillar letters", tip: "Start at the top right, go back over the top and round.", chars: "cadgqoesf" },
  { id: "robot", name: "One-armed robot letters", tip: "Go down, back up the same line, then over and down.", chars: "rbnhmkp" },
  { id: "zigzag", name: "Zig-zag monster letters", tip: "Sharp straight lines, zig and zag.", chars: "vwxz" },
];
export const TALL = "bdfhklt";
export const HANGING = "gjpqy";
export const JOIN_LESSONS: { id: string; name: string; tip: string; items: string[] }[] = [
  { id: "d1", name: "Diagonal join to small letters", tip: "Flick up from the baseline to the start of the next letter.", items: ["in", "an", "un", "am", "cu", "du", "im", "ar", "ir", "ur"] },
  { id: "d2", name: "Diagonal join to tall letters", tip: "Flick up higher, to the top of the tall letter.", items: ["il", "al", "ul", "ah", "ck", "it", "th", "ch", "sh", "eb"] },
  { id: "h1", name: "Horizontal join to small letters", tip: "From the top of o, r, v and w, go straight across.", items: ["ou", "oi", "ri", "vi", "wa", "on", "wi", "ra", "ve", "we"] },
  { id: "h2", name: "Horizontal join to tall letters", tip: "Go across, then up to the top of the tall letter.", items: ["ol", "ob", "rt", "wh", "of", "ok", "ot", "wl", "rk", "oh"] },
  { id: "b1", name: "Break letters", tip: "b f g j p q s x y z don't join to the next letter. Lift your pencil.", items: ["go", "jam", "up", "yes", "zoo", "box", "bag", "fun", "six", "pig"] },
];
export const WORDS = ["at", "it", "in", "can", "sun", "dog", "the", "and", "is", "look", "will", "call", "help", "home", "school", "mum", "dad", "kind", "cat", "hen", "bed", "fish", "milk", "book", "tree", "rain", "moon", "star", "bird", "hand", "play", "time", "class", "water", "lion", "mango", "friend", "happy", "learn", "thank you", "Nigeria", "Lagos"];
