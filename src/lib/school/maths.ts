/**
 * Maths questions are made fresh every time from the week's topic, so they never run out
 * and the answer is always worked out by the code. `g` is the curriculum year:
 * -1 pre-nursery, 0 nursery 1, 1 nursery 2 (Primary 1 work), 2..6 Year 1..5 (Primary 2..6 work).
 */
import { type SQ, fmt, mc, naira, near, pick, ri, sample, shuffle, words } from "./core";

type Gen = (g: number, topic: string) => SQ;

const THINGS = ["🍊", "🥭", "⚽", "🐔", "⭐", "🍌", "🐟", "🚗", "🌸", "🎈"];
const NAMES = ["Ada", "Musa", "Tolu", "Chidi", "Amina", "Femi", "Zainab", "Emeka", "Bisi", "Uche", "Halima", "Kunle"];
const ITEMS = [["oranges", 50], ["pencils", 80], ["sweets", 20], ["exercise books", 300], ["eggs", 150], ["biros", 100]] as const;

/** Biggest number for counting work at this level, nudged by "0-35", "up to 500" etc. in the topic. */
function topMax(g: number, topic: string) {
  const m = topic.match(/(\d[\d,]*)\s*(?:-|–|to)\s*(\d[\d,]*)/) ?? topic.match(/up to (\d[\d,]*)/i);
  if (m) {
    const n = Number((m[2] ?? m[1])!.replace(/,/g, ""));
    if (n >= 5) return n;
  }
  return [10, 20, 100, 200, 999, 9999, 99999, 999999][g + 1] ?? 999999;
}
const sumMax = (g: number) => [5, 10, 20, 100, 999, 9999, 99999, 999999][g + 1] ?? 999999;

const count: Gen = (g, t) => {
  const max = Math.min(topMax(g, t), g <= 0 ? 20 : topMax(g, t));
  if (g <= 1 && Math.random() < 0.5) {
    const n = ri(1, Math.min(10, max));
    const e = pick(THINGS);
    return mc("How many can you count?", n, near(n, 2, 1), `There are ${n}.`, e.repeat(n));
  }
  const n = ri(1, Math.max(2, max - 2));
  const kind = ri(0, 2);
  if (kind === 0) return mc(`Which number comes after ${fmt(n)}?`, fmt(n + 1), [fmt(n - 1), fmt(n + 2), fmt(n + 10), fmt(n)], `${fmt(n)}, then ${fmt(n + 1)}.`);
  if (kind === 1 && n > 1) return mc(`Which number comes before ${fmt(n)}?`, fmt(n - 1), [fmt(n + 1), fmt(n - 2), fmt(n)], `${fmt(n - 1)} comes just before ${fmt(n)}.`);
  const set = sample([n, n + 1, n + 3, Math.max(0, n - 2), n + 5].filter((x, i, a) => a.indexOf(x) === i), 4);
  const big = Math.max(...set);
  return mc(`Which number is the biggest?`, fmt(big), set.filter((x) => x !== big).map(fmt), `${fmt(big)} is the biggest.`);
};

const numWords: Gen = (g, t) => {
  const max = Math.min(topMax(g, t), g <= 1 ? 20 : g <= 3 ? 999 : 99999);
  const n = ri(1, max);
  const wrong = near(n, 5, 1).map(words);
  if (Math.random() < 0.5) return mc(`How do we write ${fmt(n)} in words?`, words(n), wrong, undefined);
  return mc(`Which number is "${words(n)}"?`, fmt(n), near(n, 10, 1).map(fmt));
};

const placeValue: Gen = (g) => {
  const digits = Math.min(Math.max(g, 2), 6);
  const n = ri(10 ** (digits - 1), 10 ** digits - 1);
  const s = String(n);
  const i = ri(0, s.length - 1);
  const d = Number(s[i]);
  if (d === 0) return placeValue(g, "");
  const val = d * 10 ** (s.length - 1 - i);
  const names = ["units", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
  if (Math.random() < 0.5)
    return mc(`What is the value of ${d} in ${fmt(n)}?`, fmt(val), [fmt(d), fmt(val * 10), fmt(Math.max(1, val / 10))], `${d} is in the ${names[s.length - 1 - i]} place, so it is worth ${fmt(val)}.`);
  return mc(`In ${fmt(n)}, which digit is in the ${names[s.length - 1 - i]} place?`, String(d), s.split("").filter((x) => x !== String(d)).concat(["0", "9", "5"]));
};

const order: Gen = (g, t) => {
  const max = topMax(g, t);
  const xs = sample(Array.from({ length: 30 }, (_, i) => ri(1, max) + i), 4).filter((x, i, a) => a.indexOf(x) === i);
  const up = [...xs].sort((a, b) => a - b);
  const right = up.map(fmt).join(", ");
  const wrongs = [shuffle(up).map(fmt).join(", "), [...up].reverse().map(fmt).join(", "), [up[1], up[0], ...up.slice(2)].map(fmt).join(", ")];
  return mc("Which list goes from smallest to biggest?", right, wrongs);
};

const rounding: Gen = (g) => {
  const to = g >= 4 ? pick([10, 100, 1000]) : pick([10, 100]);
  const n = ri(to + 1, to * 99);
  const r = Math.round(n / to) * to;
  return mc(`Round ${fmt(n)} to the nearest ${fmt(to)}.`, fmt(r), [fmt(r + to), fmt(Math.max(0, r - to)), fmt(Math.floor(n / to) * to === r ? r + to : Math.floor(n / to) * to)], `Look at the digit after the ${fmt(to)}s place. 5 or more rounds up.`);
};

const add: Gen = (g) => {
  const m = sumMax(g);
  const a = ri(1, Math.floor(m / 2)), b = ri(1, Math.floor(m / 2));
  if (g <= 1 && Math.random() < 0.4) {
    const e = pick(THINGS);
    const x = ri(1, 5), y = ri(1, 4);
    return mc(`${x} and ${y} more. How many altogether?`, x + y, near(x + y, 2, 1), `${x} + ${y} = ${x + y}`, `${e.repeat(x)} ＋ ${e.repeat(y)}`);
  }
  if (Math.random() < 0.35) {
    const who = pick(NAMES), it = pick(ITEMS)[0];
    return mc(`${who} has ${fmt(a)} ${it} and gets ${fmt(b)} more. How many ${it} now?`, fmt(a + b), near(a + b, 10, 0).map(fmt), `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`);
  }
  return mc(`What is ${fmt(a)} + ${fmt(b)}?`, fmt(a + b), near(a + b, 10).map(fmt), undefined, `${fmt(a)} + ${fmt(b)} = ?`);
};

const sub: Gen = (g) => {
  const m = sumMax(g);
  const a = ri(Math.ceil(m / 4), m), b = ri(1, a);
  if (g <= 1 && Math.random() < 0.4) {
    const e = pick(THINGS);
    const x = ri(3, 8), y = ri(1, x - 1);
    return mc(`There are ${x}. ${y} go away. How many are left?`, x - y, near(x - y, 2, 0), `${x} − ${y} = ${x - y}`, e.repeat(x));
  }
  if (Math.random() < 0.35) {
    const who = pick(NAMES), it = pick(ITEMS)[0];
    return mc(`${who} had ${fmt(a)} ${it} and gave away ${fmt(b)}. How many are left?`, fmt(a - b), near(a - b, 10, 0).map(fmt), `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`);
  }
  return mc(`What is ${fmt(a)} − ${fmt(b)}?`, fmt(a - b), near(a - b, 10, 0).map(fmt), undefined, `${fmt(a)} − ${fmt(b)} = ?`);
};

const missing: Gen = (g) => {
  const m = Math.min(sumMax(g), 1000);
  const a = ri(1, m / 2), b = ri(1, m / 2);
  const k = ri(0, g >= 3 ? 3 : 1);
  if (k === 0) return mc("What number goes in the box?", b, near(b, 3, 0), `${a} + ${b} = ${a + b}`, `${a} + ☐ = ${a + b}`);
  if (k === 1) return mc("What number goes in the box?", a, near(a, 3, 0), `${a + b} − ${b} = ${a}`, `☐ − ${b} = ${a}`);
  const x = ri(2, 12), y = ri(2, 12);
  if (k === 2) return mc("What number goes in the box?", y, near(y, 2, 1), `${x} × ${y} = ${x * y}`, `${x} × ☐ = ${x * y}`);
  return mc("Find the value of x.", y, near(y, 2, 1), `x = ${x * y} ÷ ${x} = ${y}`, `${x}x = ${x * y}`);
};

const times: Gen = (g) => {
  const top = g <= 2 ? 5 : g <= 3 ? 10 : 12;
  const a = g <= 2 ? pick([2, 3, 4, 5, 10]) : ri(2, top);
  const b = ri(2, g >= 5 ? 99 : top);
  if (Math.random() < 0.3) {
    const who = pick(NAMES);
    return mc(`${who} has ${a} bags with ${b} sweets in each. How many sweets in all?`, fmt(a * b), near(a * b, a, 1).map(fmt), `${a} × ${b} = ${fmt(a * b)}`);
  }
  return mc(`What is ${a} × ${b}?`, fmt(a * b), [a * b + a, a * b - a, a + b, a * b + 1].map(fmt), undefined, `${a} × ${b} = ?`);
};

const divide: Gen = (g) => {
  const d = g <= 2 ? pick([2, 3, 4, 5, 10]) : ri(2, 12);
  const q = ri(2, g >= 5 ? 99 : 12);
  if (Math.random() < 0.35) {
    const who = pick(NAMES);
    return mc(`${who} shares ${d * q} oranges equally among ${d} friends. How many does each get?`, q, near(q, 2, 1), `${d * q} ÷ ${d} = ${q}`);
  }
  return mc(`What is ${fmt(d * q)} ÷ ${d}?`, q, near(q, 3, 1), undefined, `${fmt(d * q)} ÷ ${d} = ?`);
};

const oddEven: Gen = (g) => {
  const n = ri(1, g <= 2 ? 100 : 9999);
  if (Math.random() < 0.5) {
    const even = n % 2 === 0;
    return mc(`Is ${fmt(n)} odd or even?`, even ? "Even" : "Odd", [even ? "Odd" : "Even", "Both", "Neither"], `Even numbers end in 0, 2, 4, 6 or 8.`);
  }
  const step = pick([2, 3, 5, 10, 4]);
  const s = ri(1, 30);
  const seq = [0, 1, 2, 3].map((i) => s + i * step);
  return mc("What comes next?", s + 4 * step, near(s + 4 * step, step, 0), `The numbers go up by ${step}.`, seq.join(", ") + ", ?");
};

const factors: Gen = () => {
  const n = pick([12, 18, 20, 24, 30, 36, 40, 42, 48]);
  if (Math.random() < 0.5) {
    const fs = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0 && x > 1 && x < n);
    const non = [5, 7, 9, 11, 13, 14].filter((x) => n % x !== 0);
    return mc(`Which of these is a factor of ${n}?`, pick(fs), non, `A factor divides ${n} exactly.`);
  }
  const k = ri(3, 9);
  return mc(`Which of these is a multiple of ${k}?`, k * ri(3, 9), [k * 3 + 1, k * 5 - 1, k * 2 + 2].filter((x) => x % k !== 0), `Multiples of ${k} are in the ${k} times table.`);
};

const money: Gen = (g) => {
  if (g <= 1) {
    const a = pick([5, 10, 20, 50]), b = pick([5, 10, 20, 50].filter((x) => x !== a));
    if (Math.random() < 0.5) return mc(`Which is more money?`, naira(Math.max(a, b)), [naira(Math.min(a, b))], undefined);
    return mc(`${naira(a)} and ${naira(b)} make how much?`, naira(a + b), near(a + b, 5, 1).map(naira));
  }
  const [it, base] = pick(ITEMS);
  const price = base * ri(1, g);
  const qty = ri(2, g >= 4 ? 12 : 5);
  const k = ri(0, 2);
  if (k === 0) return mc(`One of the ${it} costs ${naira(price)}. How much for ${qty}?`, naira(price * qty), near(price * qty, price, price).map(naira), `${qty} × ${naira(price)} = ${naira(price * qty)}`);
  const pay = Math.ceil((price * qty + 1) / 500) * 500;
  if (k === 1) return mc(`You buy ${it} for ${naira(price * qty)} and pay with ${naira(pay)}. What is your change?`, naira(pay - price * qty), near(pay - price * qty, 50, 0).map(naira), `${naira(pay)} − ${naira(price * qty)} = ${naira(pay - price * qty)}`);
  const kobo = ri(1, 9) * 10;
  return mc(`How many kobo make ₦1?`, "100 kobo", ["10 kobo", "50 kobo", "1,000 kobo"], `₦1 = 100 kobo. So ${kobo} kobo is less than ₦1.`);
};

const measure: Gen = (g, t) => {
  const kind = /mass|weight/i.test(t) ? "m" : /capacity|litre/i.test(t) ? "c" : /length|metre|cent/i.test(t) ? "l" : pick(["m", "c", "l"]);
  if (g <= 1) {
    const pairs = kind === "m"
      ? [["an elephant 🐘", "a feather 🪶"], ["a bag of rice 🌾", "a pencil ✏️"], ["a car 🚗", "a shoe 👟"], ["a cow 🐄", "a chicken 🐔"], ["a watermelon 🍉", "a grape 🍇"], ["a school bag 🎒", "an eraser"], ["a big stone 🪨", "a leaf 🍃"], ["a bucket of water 🪣", "a cup ☕"]]
      : kind === "c" ? [["a bucket 🪣", "a cup ☕"], ["a drum 🛢️", "a bottle 🍼"], ["a bathtub 🛁", "a spoon 🥄"], ["a big pot 🍲", "a glass 🥛"]]
      : [["a giraffe 🦒", "a cat 🐱"], ["a tree 🌳", "a flower 🌼"], ["a bus 🚌", "a bicycle 🚲"], ["a snake 🐍", "a worm 🪱"], ["a ruler 📏", "an eraser"], ["a door 🚪", "a book 📖"], ["a train 🚆", "a car 🚗"]];
    const [big, small] = pick(pairs)!;
    if (Math.random() < 0.5) {
      const word = kind === "m" ? "lighter" : kind === "c" ? "holds less water" : "shorter";
      return mc(`Which is ${word}?`, small!, [big!], undefined);
    }
    const word = kind === "m" ? "heavier" : kind === "c" ? "holds more water" : "longer";
    return mc(`Which is ${word}?`, big!, [small!], undefined);
  }
  if (Math.random() < 0.4) {
    const units = kind === "m" ? [["a bag of cement", "kilograms"], ["a pencil", "grams"]] : kind === "c" ? [["a bucket of water", "litres"], ["a spoon of medicine", "millilitres"]] : [["a classroom", "metres"], ["a pencil", "centimetres"], ["Lagos to Abuja", "kilometres"]];
    const [thing, unit] = pick(units)!;
    const all = ["kilograms", "grams", "litres", "millilitres", "metres", "centimetres", "kilometres"];
    return mc(`Which unit is best for measuring ${thing}?`, unit!, all.filter((u) => u !== unit), undefined);
  }
  const [big, small, k] = kind === "m" ? ["kg", "g", 1000] : kind === "c" ? ["litres", "ml", 1000] : pick([["m", "cm", 100], ["km", "m", 1000]] as const);
  const n = ri(2, 9);
  return mc(`How many ${small} are in ${n} ${big}?`, fmt(n * (k as number)), [fmt(n * 10), fmt(n * (k as number) * 10), fmt(n * 100 === n * (k as number) ? n * 1000 : n * 100)], `1 ${big} = ${fmt(k as number)} ${small}.`);
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const time: Gen = (g) => {
  const k = ri(0, g <= 1 ? 2 : 5);
  if (k === 0) {
    const i = ri(0, 6);
    return mc(`What day comes after ${DAYS[i]}?`, DAYS[(i + 1) % 7]!, DAYS.filter((_, j) => j !== (i + 1) % 7));
  }
  if (k === 1) return mc("How many days are in a week?", 7, [5, 6, 10, 12]);
  if (k === 2) {
    const h = ri(1, 12);
    return mc(`The short hand points to ${h} and the long hand points to 12. What time is it?`, `${h} o'clock`, [`${(h % 12) + 1} o'clock`, `half past ${h}`, `12 o'clock`].filter((x) => x !== `${h} o'clock`), undefined, "🕐");
  }
  if (k === 3) {
    const i = ri(0, 11);
    return mc(`Which month comes after ${MONTHS[i]}?`, MONTHS[(i + 1) % 12]!, MONTHS.filter((_, j) => j !== (i + 1) % 12));
  }
  if (k === 4) {
    const h = ri(1, 11), m = pick([15, 30, 45]);
    const said = m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : `quarter to ${h + 1}`;
    return mc(`What is ${h}:${m} in words?`, said, [`quarter past ${h}`, `half past ${h}`, `quarter to ${h + 1}`, `quarter to ${h}`].filter((x) => x !== said));
  }
  const h = ri(7, 10), d = ri(1, 3), m = pick([0, 30]);
  return mc(`A lesson starts at ${h}:${m ? "30" : "00"} am and lasts ${d} hour${d > 1 ? "s" : ""}. When does it end?`, `${h + d}:${m ? "30" : "00"}`, [`${h + d + 1}:${m ? "30" : "00"}`, `${h}:${m ? "00" : "30"}`, `${h + d}:${m ? "00" : "30"}`], `Add ${d} hour${d > 1 ? "s" : ""} to ${h}:${m ? "30" : "00"}.`);
};

const SHAPES2 = [["triangle", 3, "🔺"], ["square", 4, "🟥"], ["rectangle", 4, "▬"], ["pentagon", 5, "⬟"], ["hexagon", 6, "⬢"], ["circle", 0, "⚪"]] as const;
const shapes: Gen = (g, t) => {
  if (/3-?d|solid|three/i.test(t) || Math.random() < 0.3) {
    const s = pick([["a ball", "sphere"], ["a tin of milk", "cylinder"], ["a dice", "cube"], ["a box of chalk", "cuboid"], ["an ice cream cone", "cone"]]);
    if (g >= 3 && Math.random() < 0.5) return mc("How many faces does a cube have?", 6, [4, 8, 12], "A cube has 6 square faces.");
    return mc(`${s[0][0]!.toUpperCase() + s[0].slice(1)} has the shape of a…`, s[1], ["sphere", "cylinder", "cube", "cuboid", "cone"].filter((x) => x !== s[1]));
  }
  const [name, sides, icon] = pick(SHAPES2.slice(0, g <= 1 ? 3 : 5));
  if (Math.random() < 0.5) return mc(`How many sides does a ${name} have?`, sides, [3, 4, 5, 6, 8].filter((x) => x !== sides), undefined, icon);
  return mc(`What is this shape called?`, name, SHAPES2.map((s) => s[0]).filter((x) => x !== name), undefined, icon);
};

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const fractions: Gen = (g) => {
  const k = ri(0, g <= 2 ? 1 : g <= 4 ? 4 : 6);
  if (k === 0) {
    const n = ri(1, 10) * 2;
    return mc(`What is half of ${n}?`, n / 2, near(n / 2, 2, 1), `Share ${n} into 2 equal parts.`);
  }
  if (k === 1) {
    const parts = pick([2, 3, 4, 8]), eaten = ri(1, parts - 1);
    return mc(`A cake is cut into ${parts} equal pieces. Tolu eats ${eaten}. What fraction did Tolu eat?`, `${eaten}/${parts}`, [`${parts}/${eaten}`, `${parts - eaten}/${parts}`, `1/${eaten + parts}`], undefined, "🍰".repeat(parts));
  }
  if (k === 2) {
    const d = pick([3, 4, 5, 6, 8]), n = ri(1, d - 1), q = ri(2, 12) * d;
    return mc(`What is ${n}/${d} of ${q}?`, (q / d) * n, near((q / d) * n, d, 1), `${q} ÷ ${d} × ${n} = ${(q / d) * n}`);
  }
  if (k === 3) {
    const d = pick([5, 7, 8, 9, 10]), a = ri(1, d - 2), b = ri(1, d - a - 1);
    return mc(`What is ${a}/${d} + ${b}/${d}?`, `${a + b}/${d}`, [`${a + b}/${d * 2}`, `${a * b}/${d}`, `${a + b + 1}/${d}`], "Same bottom number: add the top numbers.");
  }
  if (k === 4) {
    const n = ri(1, 3), d = n + ri(1, 4), m = ri(2, 4);
    return mc(`Which fraction is equal to ${n}/${d}?`, `${n * m}/${d * m}`, [`${n * m}/${d}`, `${n + m}/${d + m}`, `${n}/${d * m}`], `Multiply top and bottom by ${m}.`);
  }
  const a = ri(1, 4), b = ri(2, 6), c = ri(1, 4), d = ri(2, 6);
  const top = a * c, bot = b * d, gg = gcd(top, bot);
  if (k === 5) return mc(`What is ${a}/${b} × ${c}/${d}?`, `${top / gg}/${bot / gg}`, [`${a + c}/${b + d}`, `${a * d}/${b * c}`, `${top}/${bot + 1}`], "Multiply the tops, multiply the bottoms, then simplify.");
  const t2 = a * d, b2 = b * c, g2 = gcd(t2, b2);
  return mc(`What is ${a}/${b} ÷ ${c}/${d}?`, `${t2 / g2}/${b2 / g2}`, [`${top / gg}/${bot / gg}`, `${a + d}/${b + c}`, `${b2}/${t2}`], "Flip the second fraction and multiply.");
};

const decimals: Gen = (g) => {
  const k = ri(0, g >= 5 ? 3 : 2);
  if (k === 0) {
    const n = ri(1, 9);
    return mc(`What is ${n}/10 as a decimal?`, `0.${n}`, [`${n}.0`, `0.0${n}`, `${n}.10`]);
  }
  if (k === 1) {
    const a = (ri(10, 99) / 10), b = (ri(10, 99) / 10);
    if (a === b) return decimals(g, "");
    return mc(`Which is bigger: ${a} or ${b}?`, String(Math.max(a, b)), [String(Math.min(a, b))]);
  }
  const a = ri(11, 99) / 10, b = ri(11, 99) / 10;
  const s = Math.round((a + b) * 10) / 10;
  if (k === 2) return mc(`What is ${a} + ${b}?`, String(s), [String(Math.round((s + 1) * 10) / 10), String(Math.round((s - 0.1) * 10) / 10), String(Math.round((s + 0.1) * 10) / 10)]);
  const m = ri(2, 9), p = Math.round(a * m * 10) / 10;
  return mc(`What is ${a} × ${m}?`, String(p), [String(Math.round((p + 1) * 10) / 10), String(Math.round(a * (m + 1) * 10) / 10), String(Math.round((p - 0.1) * 10) / 10)]);
};

const percent: Gen = () => {
  const p = pick([10, 20, 25, 50, 75]), n = pick([40, 80, 100, 120, 200, 400]);
  if (Math.random() < 0.3) return mc(`What is 1/4 as a percentage?`, "25%", ["4%", "40%", "14%"]);
  return mc(`What is ${p}% of ${n}?`, (p * n) / 100, near((p * n) / 100, 5, 1), `${p}% of ${n} = ${p}/100 × ${n}.`);
};

const ratio: Gen = () => {
  const a = ri(1, 5), b = ri(1, 5), k = ri(2, 6);
  if (a === b) return ratio(0, "");
  if (Math.random() < 0.5) {
    const gg = gcd(a, b);
    return mc(`Write ${a * k}:${b * k} in its simplest form.`, `${a / gg}:${b / gg}`, [`${a * k}:${b}`, `${b / gg}:${a / gg}`, `${a + 1}:${b + 1}`]);
  }
  const total = (a + b) * k * 10;
  return mc(`Share ₦${fmt(total)} between Ada and Musa in the ratio ${a}:${b}. How much does Ada get?`, naira((total / (a + b)) * a), [naira((total / (a + b)) * b), naira(total / 2), naira((total / (a + b)) * (a + 1))], `${naira(total)} ÷ ${a + b} × ${a}.`);
};

const perimeterArea: Gen = (g, t) => {
  const l = ri(3, 15), w = ri(2, 10);
  if (/volume/i.test(t) || (g >= 6 && Math.random() < 0.3)) {
    const h = ri(2, 6);
    return mc(`A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`, `${l * w * h} cm³`, [`${l + w + h} cm³`, `${l * w} cm³`, `${l * w * h + 10} cm³`], "Volume = length × width × height.");
  }
  if (/area/i.test(t) || Math.random() < 0.5) return mc(`A rectangle is ${l} m long and ${w} m wide. What is its area?`, `${l * w} m²`, [`${2 * (l + w)} m²`, `${l + w} m²`, `${l * w + l} m²`], "Area = length × width.");
  return mc(`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`, `${2 * (l + w)} cm`, [`${l * w} cm`, `${l + w} cm`, `${2 * l + w} cm`], "Add all four sides.");
};

const angles: Gen = () => {
  const k = ri(0, 3);
  if (k === 0) return mc("How many degrees is a right angle?", "90°", ["45°", "180°", "360°"]);
  if (k === 1) {
    const a = ri(10, 170);
    if (a === 90) return angles(0, "");
    return mc(`What type of angle is ${a}°?`, a < 90 ? "Acute" : "Obtuse", ["Acute", "Obtuse", "Right", "Reflex"].filter((x) => x !== (a < 90 ? "Acute" : "Obtuse")), "Acute is less than 90°. Obtuse is between 90° and 180°.");
  }
  const a = ri(30, 80), b = ri(30, 80);
  if (k === 2) return mc(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, `${180 - a - b}°`, near(180 - a - b, 10, 1).map((x) => `${x}°`), "Angles in a triangle add up to 180°.");
  return mc(`Angles on a straight line add up to…`, "180°", ["90°", "360°", "100°"]);
};

const stats: Gen = () => {
  const xs = Array.from({ length: 5 }, () => ri(2, 20));
  const k = ri(0, 3);
  const sorted = [...xs].sort((a, b) => a - b);
  if (k === 0) {
    const sum = xs.reduce((a, b) => a + b, 0);
    const fixed = xs.slice(0, 4).concat(5 * Math.ceil(sum / 5) - xs.slice(0, 4).reduce((a, b) => a + b, 0));
    if (fixed[4]! <= 0) return stats(0, "");
    const mean = fixed.reduce((a, b) => a + b, 0) / 5;
    return mc("What is the mean (average)?", mean, near(mean, 2, 1), "Add them all, then divide by how many there are.", fixed.join(", "));
  }
  if (k === 1) return mc("What is the median (middle number)?", sorted[2]!, [sorted[1]!, sorted[3]!, sorted[0]!], "Put them in order and pick the middle one.", xs.join(", "));
  if (k === 2) return mc("What is the range?", sorted[4]! - sorted[0]!, [sorted[4]!, sorted[0]!, sorted[4]! + sorted[0]!], "Biggest take away smallest.", xs.join(", "));
  const m = ri(2, 9);
  const ys = shuffle([m, m, m, ri(10, 15), ri(16, 20)]);
  return mc("What is the mode (most common)?", m, [ys.find((y) => y !== m)!, m + 1, 10], undefined, ys.join(", "));
};

const data: Gen = () => {
  const fruit = sample(["Mango", "Orange", "Banana", "Pawpaw", "Pineapple"], 3).map((f) => [f, ri(2, 12)] as const);
  const table = fruit.map(([f, n]) => `${f}: ${n}`).join("   ");
  const k = ri(0, 2);
  if (k === 0) {
    const best = [...fruit].sort((a, b) => b[1] - a[1])[0]!;
    if (fruit.filter((f) => f[1] === best[1]).length > 1) return data(0, "");
    return mc("Pupils chose their favourite fruit. Which fruit is the most popular?", best[0], fruit.map((f) => f[0]).filter((f) => f !== best[0]), undefined, table);
  }
  const total = fruit.reduce((a, f) => a + f[1], 0);
  if (k === 1) return mc("How many pupils were asked altogether?", total, near(total, 3, 1), undefined, table);
  const [a, b] = fruit;
  return mc(`How many more chose ${a![0]} than ${b![0]}?`, Math.abs(a![1] - b![1]), near(Math.abs(a![1] - b![1]), 2, 0), undefined, table);
};

const orderOps: Gen = () => {
  const a = ri(2, 9), b = ri(2, 6), c = ri(2, 6);
  if (Math.random() < 0.5) return mc(`What is ${a} + ${b} × ${c}?`, a + b * c, [(a + b) * c, a * b + c, a + b + c], "Multiply first, then add (BODMAS).");
  const n = ri(2, 5), p = ri(2, 3);
  return mc(`What is ${n}${p === 2 ? "²" : "³"}?`, n ** p, [n * p, n + p, n ** p + n], `${n}${p === 2 ? "²" : "³"} means ${Array(p).fill(n).join(" × ")}.`);
};

const ordinals: Gen = () => {
  const ord = ["first", "second", "third", "fourth", "fifth"];
  const i = ri(0, 4);
  const runners = sample(["🐢", "🐇", "🐘", "🦁", "🐒"], 5);
  return mc(`Who is ${ord[i]} in the line? (count from the left)`, runners[i]!, runners.filter((_, j) => j !== i), undefined, runners.join(" "));
};

const RULES: [RegExp, Gen[]][] = [
  [/ordinal/i, [ordinals]],
  [/place value|hundreds|tens|digit/i, [placeValue, numWords]],
  [/round|estimat/i, [rounding]],
  [/order of op|indices|bodmas/i, [orderOps]],
  [/mean|median|mode|statistic/i, [stats]],
  [/data|graph|chart|pictogram|table/i, [data]],
  [/percent/i, [percent]],
  [/ratio|proportion/i, [ratio]],
  [/decimal/i, [decimals]],
  [/fraction|half|½/i, [fractions]],
  [/factor|multiple/i, [factors]],
  [/angle/i, [angles]],
  [/perimeter|area|volume|mensuration/i, [perimeterArea]],
  [/shape|geometr|polygon|triangle|quadrilateral|plane|circle|symmetr|line/i, [shapes]],
  [/time|clock|calendar|days of|timetable/i, [time]],
  [/money|naira|shopping|kobo/i, [money]],
  [/length|weight|mass|capacity|measure/i, [measure]],
  [/open sentence|missing|algebra|equation/i, [missing]],
  [/multipl|times|tables/i, [times]],
  [/divi|sharing|grouping/i, [divide]],
  [/pattern|odd|even|sequence/i, [oddEven]],
  [/subtract|take away|minus/i, [sub]],
  [/addition|add\b|adding|sum/i, [add]],
  [/basic operation|four operation|mixed operation|problem solving|quantitative|reasoning/i, [add, sub, times, divide, money]],
  [/number line|order|compar|before and after|more and less/i, [count, order]],
  [/number name|words/i, [numWords]],
  [/whole number|numbers?|count/i, [count, numWords, placeValue]],
];

/** A short, child-friendly explanation for each skill, shown on the lesson card before the questions. */
const LEARN = new Map<Gen, string>([
  [count, "We count by saying numbers in order: 1, 2, 3, 4, 5… The number after another is one more; the number before is one less. Touch each thing once as you count so you don't miss any."],
  [numWords, "Every number has a name we can write in words. 14 is fourteen, 40 is forty and 345 is three hundred and forty-five. In British English we say “and” after the hundreds."],
  [placeValue, "Each digit's value depends on its place. In 4,725 the 4 is worth 4 thousands, the 7 is 7 hundreds, the 2 is 2 tens and the 5 is 5 units (ones)."],
  [order, "To put numbers in order, compare the biggest place first. Numbers with more digits are bigger. If the digits match, look at the next place along."],
  [rounding, "To round to the nearest 10, look at the units digit: 5 or more rounds up, 4 or less rounds down. 47 → 50, 43 → 40. Do the same with the tens digit for the nearest 100."],
  [add, "Adding puts groups together to find the total. Line up units under units and tens under tens. If a column makes 10 or more, carry the ten to the next column."],
  [sub, "Subtracting takes away, or finds the difference. Line up the places. If the top digit is smaller, borrow 1 ten from the next column to make 10 more units."],
  [missing, "A box or a letter stands for a missing number. Use the opposite operation to find it: if ☐ + 5 = 12, then ☐ = 12 − 5 = 7."],
  [times, "Multiplying is quick adding of equal groups. 4 × 3 means 4 groups of 3: 3 + 3 + 3 + 3 = 12. Knowing your times tables makes this fast."],
  [divide, "Dividing shares a number into equal groups. 12 ÷ 3 = 4 because 3 groups of 4 make 12. Division is the opposite of multiplication."],
  [oddEven, "Even numbers end in 0, 2, 4, 6 or 8 and can be shared into two equal groups. Odd numbers end in 1, 3, 5, 7 or 9. In a pattern, find what is added each time."],
  [factors, "A factor divides a number exactly with nothing left over: 3 is a factor of 12. A multiple is in a number's times table: 15 is a multiple of 5."],
  [money, "Nigeria's money is the naira (₦). 100 kobo make ₦1. To find change, take the price away from the money you paid."],
  [measure, "We measure length in centimetres (cm), metres (m) and kilometres (km); mass in grams (g) and kilograms (kg); and capacity in millilitres (ml) and litres (l). 100 cm = 1 m and 1,000 g = 1 kg."],
  [time, "A clock's short hand shows the hour and the long hand shows the minutes. There are 60 minutes in an hour, 24 hours in a day, 7 days in a week and 12 months in a year."],
  [shapes, "Flat (2-D) shapes have sides and corners: a triangle has 3 sides, a square and a rectangle have 4, a pentagon 5 and a hexagon 6. Solid (3-D) shapes include the cube, cuboid, sphere, cylinder and cone."],
  [fractions, "A fraction is part of a whole. In ¾ the bottom number (denominator) says how many equal parts there are, and the top number (numerator) says how many we take. Half of 10 is 5."],
  [decimals, "A decimal point separates whole numbers from parts. 0.3 means 3 tenths (3/10) and 0.25 means 25 hundredths. Line up the points when you add."],
  [percent, "Per cent means “out of 100”. 50% is a half, 25% is a quarter and 10% is a tenth. To find 10% of a number, divide it by 10."],
  [ratio, "A ratio compares amounts. 2:3 means for every 2 of one thing there are 3 of another. Simplify a ratio by dividing both sides by the same number."],
  [perimeterArea, "Perimeter is the distance all round a shape: add all the sides. Area is the space inside: for a rectangle, length × width. Volume of a box is length × width × height."],
  [angles, "An angle measures a turn, in degrees (°). A right angle is 90°. Acute angles are smaller than 90°, obtuse angles are between 90° and 180°. The angles in a triangle add up to 180°."],
  [stats, "The mean is the average: add all the numbers and divide by how many there are. The median is the middle number in order. The mode is the most common. The range is biggest minus smallest."],
  [data, "Data is information we collect, like how many pupils like each fruit. Tables and charts help us read it quickly: find the biggest, the smallest, and the differences."],
  [orderOps, "Follow BODMAS: Brackets, Orders (powers), Division and Multiplication, then Addition and Subtraction. So 2 + 3 × 4 = 2 + 12 = 14. 3² means 3 × 3."],
  [ordinals, "Ordinal numbers tell the position of things in order: first (1st), second (2nd), third (3rd), fourth (4th), fifth (5th)."],
]);

/** Explanation and two worked examples for a maths lesson. */
export function mathsLesson(g: number, topic: string) {
  const learn = [...new Set(gensFor(g, topic).map((x) => LEARN.get(x)).filter((x): x is string => !!x))].slice(0, 2);
  return { learn, examples: mathsQuestions(g, [topic], 2) };
}

function gensFor(g: number, topic: string): Gen[] {
  const out: Gen[] = [];
  for (const [re, gs] of RULES) if (re.test(topic)) out.push(...gs);
  if (out.length) return [...new Set(out)];
  // Pre-writing, shapes for little ones, or anything unmatched: practise this level's core skills.
  if (g <= 0) return [count];
  if (g <= 2) return [count, add, sub];
  return [add, sub, times, divide];
}

/** Questions for one week's maths lesson (or a mix when several topics are given for a term challenge). */
export function mathsQuestions(g: number, topics: string[], n: number): SQ[] {
  const qs: SQ[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (qs.length < n && guard++ < n * 12) {
    const topic = topics[qs.length % topics.length]!;
    const gens = gensFor(g, topic);
    try {
      const q = pick(gens)(g, topic);
      const key = q.q + (q.show ?? "") + [...q.opts].sort().join("|");
      if (q.opts.length < 2 || seen.has(key)) continue;
      seen.add(key);
      qs.push(q);
    } catch {
      /* a generator hit an edge case; try another */
    }
  }
  return qs;
}
