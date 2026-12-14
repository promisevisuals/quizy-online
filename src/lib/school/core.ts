/** Shared pieces for School at Home question generators. */
export type SQ = {
  q: string;
  opts: string[];
  a: number;
  exp?: string;
  /** Big picture line shown above the question (emoji counting, number sentence, etc.). */
  show?: string;
};

export const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!;
export function shuffle<T>(xs: T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
export function sample<T>(xs: readonly T[], n: number): T[] {
  return shuffle(xs.slice()).slice(0, n);
}

/** Builds a 4-option question from the right answer and a pool of wrong ones (deduped, shuffled). */
export function mc(q: string, right: string | number, wrongs: (string | number)[], exp?: string, show?: string): SQ {
  const r = String(right);
  const seen = new Set([r]);
  const w: string[] = [];
  for (const x of shuffle(wrongs.map(String))) {
    if (!seen.has(x) && x !== "" && x !== "NaN") {
      seen.add(x);
      w.push(x);
    }
    if (w.length === 3) break;
  }
  const opts = shuffle([r, ...w]);
  return { q, opts, a: opts.indexOf(r), exp, show };
}

/** Near-miss numbers for wrong options. */
export function near(n: number, spread = 3, min = 0): number[] {
  const out = new Set<number>();
  const steps = [1, -1, 2, -2, 10, -10, spread, -spread, 3, -3];
  for (const s of shuffle(steps)) {
    const v = n + s;
    if (v >= min && v !== n) out.add(v);
  }
  return [...out];
}

export const fmt = (n: number) => n.toLocaleString("en-GB");
export const naira = (n: number) => `₦${fmt(n)}`;

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export function words(n: number): string {
  if (n < 20) return ONES[n]!;
  if (n < 100) return TENS[Math.floor(n / 10)]! + (n % 10 ? "-" + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + words(n % 100) : "");
  if (n < 1_000_000) {
    const r = n % 1000;
    return words(Math.floor(n / 1000)) + " thousand" + (r ? (r < 100 ? " and " : ", ") + words(r) : "");
  }
  return words(Math.floor(n / 1_000_000)) + " million" + (n % 1_000_000 ? ", " + words(n % 1_000_000) : "");
}
