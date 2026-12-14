/**
 * English questions, made from word lists so they never run out. Each week's topic picks the
 * skills it practises (phonics, plurals, tenses, homophones …). `g` is the curriculum year, as in maths.ts.
 */
import { type SQ, mc, pick, ri, sample, shuffle } from "./core";

type Gen = (g: number) => SQ;

/** Pictures little ones can "read": letter, word, emoji. */
const PIC: [string, string][] = [
  ["apple", "🍎"], ["ball", "⚽"], ["cat", "🐱"], ["dog", "🐶"], ["egg", "🥚"], ["fish", "🐟"], ["goat", "🐐"], ["hat", "👒"],
  ["ink", "🖋️"], ["jug", "🏺"], ["kite", "🪁"], ["lion", "🦁"], ["moon", "🌙"], ["nest", "🪺"], ["orange", "🍊"], ["pen", "🖊️"],
  ["queen", "👑"], ["rabbit", "🐰"], ["sun", "☀️"], ["tree", "🌳"], ["umbrella", "☂️"], ["van", "🚐"], ["watch", "⌚"],
  ["box", "📦"], ["yam", "🍠"], ["zebra", "🦓"], ["bus", "🚌"], ["car", "🚗"], ["duck", "🦆"], ["frog", "🐸"], ["goal", "🥅"],
  ["house", "🏠"], ["key", "🔑"], ["leaf", "🍃"], ["mango", "🥭"], ["nose", "👃"], ["pot", "🍲"], ["rain", "🌧️"], ["star", "⭐"],
  ["table", "🪑"], ["bell", "🔔"], ["book", "📖"], ["cup", "☕"], ["drum", "🥁"], ["fan", "🪭"], ["girl", "👧"], ["hen", "🐔"],
];

const RHYMES = [
  ["cat", "hat", "mat", "bat", "rat", "sat"], ["pen", "hen", "ten", "men", "den"], ["pig", "big", "dig", "wig", "fig"],
  ["sun", "run", "fun", "bun"], ["dog", "log", "frog", "fog"], ["cake", "lake", "make", "bake", "snake"], ["bell", "well", "tell", "shell", "fell"],
  ["ring", "king", "sing", "wing", "thing"], ["boat", "coat", "goat", "float"], ["night", "light", "kite", "bright"], ["tree", "bee", "see", "three"],
  ["star", "car", "far", "jar"], ["moon", "spoon", "soon", "noon"], ["cap", "map", "tap", "clap"], ["bed", "red", "fed", "head"],
];

const BLENDS: Record<string, string[]> = {
  bl: ["black", "blue", "block", "blow"], cl: ["clap", "clock", "cloud", "class"], fl: ["flag", "flower", "fly", "floor"], pl: ["plate", "plant", "play", "plane"],
  br: ["bread", "brown", "brush", "bridge"], cr: ["crab", "cry", "crown", "crack"], dr: ["drum", "dress", "drink", "dry"], gr: ["green", "grass", "grow", "grapes"],
  tr: ["tree", "train", "truck", "trip"], st: ["stop", "star", "stone", "stick"], sp: ["spoon", "spider", "spin", "spot"], sn: ["snake", "snail", "snow", "snack"],
  sw: ["swim", "sweet", "swing", "sweep"], sl: ["sleep", "slide", "slow", "slip"],
};
const DIGRAPHS: Record<string, string[]> = {
  sh: ["ship", "shop", "shoe", "fish", "brush"], ch: ["chair", "chin", "chicken", "lunch", "rich"], th: ["thumb", "three", "teeth", "bath", "think"],
  wh: ["whale", "wheel", "white", "when"], ph: ["phone", "photo", "elephant", "alphabet"], ck: ["duck", "clock", "sock", "back"], ng: ["king", "ring", "song", "long"],
};
const SILENT: [string, string][] = [["knife", "k"], ["knee", "k"], ["know", "k"], ["lamb", "b"], ["comb", "b"], ["climb", "b"], ["thumb", "b"], ["write", "w"], ["wrist", "w"], ["wrong", "w"], ["hour", "h"], ["honest", "h"], ["listen", "t"], ["castle", "t"], ["island", "s"], ["half", "l"], ["talk", "l"], ["sign", "g"], ["gnat", "g"]];
const SAME_VOWEL = [["rain", "train", "play", "cake"], ["see", "tree", "sea", "leaf"], ["boat", "coat", "snow", "home"], ["night", "light", "kite", "five"], ["moon", "spoon", "blue", "food"], ["coin", "boy", "toy", "oil"], ["house", "cow", "out", "brown"], ["car", "star", "park", "farm"]];

/** Words split into syllables. The stressed part is in capitals, e.g. ba·NA·na. */
export const SYLL = [
  "CAT", "PEN", "DOG", "SUN", "BOOK", "TA·ble", "MON·key", "GAR·den", "PEN·cil", "SIS·ter", "WIN·dow", "BAS·ket", "DOC·tor", "TEA·cher", "CHIL·dren",
  "FA·ther", "MO·ther", "WA·ter", "BUT·ter·fly", "ba·NA·na", "EL·e·phant", "com·PU·ter", "BEAU·ti·ful", "um·BREL·la", "to·MA·to", "HOS·pi·tal",
  "CRO·co·dile", "ni·GE·ri·a", "EV·ery·one", "VEG·e·ta·ble", "LI·brar·y", "CHOC·o·late", "PEO·ple", "TO·day", "a·BOUT", "be·CAUSE", "re·MEM·ber",
  "fa·MIL·iar", "ed·u·CA·tion", "MATH·e·mat·ics", "SCI·ence", "pho·TOG·ra·phy", "CAL·en·dar", "TEL·e·phone", "pine·AP·ple", "pa·PA·ya", "AN·i·mal", "HAP·py",
];
export const syllParts = (w: string) => w.split("·");
export const plainWord = (w: string) => w.replace(/·/g, "").toLowerCase().replace(/^nigeria$/, "Nigeria");

const NOUNS = ["teacher", "mango", "school", "goat", "market", "chair", "doctor", "river", "bicycle", "Lagos", "bread", "farmer", "book", "window", "father"];
const VERBS = ["run", "jump", "eat", "write", "sing", "dance", "sleep", "read", "swim", "cook", "play", "sweep", "climb", "laugh", "carry"];
const ADJS = ["tall", "happy", "red", "big", "beautiful", "small", "hot", "kind", "clever", "sweet", "dirty", "heavy", "brave", "noisy", "shiny"];
const ADVS = ["quickly", "slowly", "loudly", "quietly", "carefully", "happily", "neatly", "softly", "badly", "early"];

const PLURAL_REG: [string, string][] = [["book", "books"], ["box", "boxes"], ["bus", "buses"], ["baby", "babies"], ["church", "churches"], ["lady", "ladies"], ["tomato", "tomatoes"], ["dish", "dishes"], ["chair", "chairs"], ["city", "cities"], ["glass", "glasses"], ["key", "keys"]];
const PLURAL_IRR: [string, string][] = [["man", "men"], ["woman", "women"], ["child", "children"], ["foot", "feet"], ["tooth", "teeth"], ["mouse", "mice"], ["goose", "geese"], ["sheep", "sheep"], ["knife", "knives"], ["leaf", "leaves"], ["wife", "wives"], ["ox", "oxen"]];
const PAST: [string, string][] = [["go", "went"], ["eat", "ate"], ["see", "saw"], ["run", "ran"], ["come", "came"], ["take", "took"], ["write", "wrote"], ["sing", "sang"], ["drink", "drank"], ["buy", "bought"], ["bring", "brought"], ["sleep", "slept"], ["play", "played"], ["jump", "jumped"], ["cook", "cooked"], ["dance", "danced"], ["cry", "cried"], ["stop", "stopped"]];
const PART: [string, string][] = [["eat", "eaten"], ["write", "written"], ["go", "gone"], ["see", "seen"], ["take", "taken"], ["break", "broken"], ["give", "given"], ["finish", "finished"], ["wash", "washed"], ["sweep", "swept"]];
const ING: [string, string][] = [["run", "running"], ["swim", "swimming"], ["dance", "dancing"], ["write", "writing"], ["play", "playing"], ["sit", "sitting"], ["cook", "cooking"], ["make", "making"], ["cry", "crying"], ["sing", "singing"]];
const OPP: [string, string][] = [["big", "small"], ["hot", "cold"], ["tall", "short"], ["happy", "sad"], ["open", "close"], ["up", "down"], ["fast", "slow"], ["old", "new"], ["rich", "poor"], ["day", "night"], ["clean", "dirty"], ["heavy", "light"], ["early", "late"], ["strong", "weak"], ["buy", "sell"], ["laugh", "cry"], ["empty", "full"], ["give", "take"]];
const SYN: [string, string][] = [["big", "large"], ["small", "tiny"], ["happy", "glad"], ["quick", "fast"], ["begin", "start"], ["shut", "close"], ["clever", "smart"], ["look", "see"], ["finish", "end"], ["angry", "cross"], ["afraid", "scared"], ["pretty", "beautiful"], ["shout", "yell"], ["gift", "present"]];
const COMP: [string, string, string][] = [["big", "bigger", "biggest"], ["tall", "taller", "tallest"], ["good", "better", "best"], ["bad", "worse", "worst"], ["happy", "happier", "happiest"], ["hot", "hotter", "hottest"], ["beautiful", "more beautiful", "most beautiful"], ["fast", "faster", "fastest"], ["small", "smaller", "smallest"], ["many", "more", "most"]];
const HOMO: [string, string, string][] = [
  ["I can ___ the sea from my window.", "see", "sea"], ["The ___ is shining brightly.", "sun", "son"], ["Please ___ your name on the board.", "write", "right"],
  ["I have ___ hands.", "two", "too"], ["Come and sit ___.", "here", "hear"], ["The boys put on ___ uniforms.", "their", "there"],
  ["Mum bought a bag of ___ to make bread.", "flour", "flower"], ["We will ___ at the gate.", "meet", "meat"], ["The wind ___ the paper away.", "blew", "blue"],
  ["She ate a sweet ___.", "pear", "pair"], ["There are seven days in a ___.", "week", "weak"], ["He ___ his bicycle to school.", "rode", "road"],
  ["The ___ was dark and quiet.", "night", "knight"], ["Turn ___ at the junction.", "right", "write"], ["I ___ the answer!", "know", "no"],
];
const HOMOGRAPH: [string, string][] = [["bat", "a flying animal and a stick for hitting a ball"], ["bark", "the sound a dog makes and the skin of a tree"], ["ring", "a sound a bell makes and jewellery for a finger"], ["spring", "a season and to jump up"], ["watch", "to look at something and a small clock you wear"], ["fly", "an insect and to move through the air"], ["park", "a place with grass to play and to stop a car"]];

const AN = ["apple", "egg", "orange", "umbrella", "hour", "ant", "elephant", "onion", "ice cream", "owl", "honest man"];
const A = ["ball", "cat", "uniform", "university", "house", "yam", "one-naira coin", "boy", "European", "mango", "teacher"];

const SENTENCES = [
  "I go to school every day", "My mother cooks jollof rice", "The goat is eating grass", "We play football after school", "Ada reads her book quietly",
  "The rain fell all night", "My father drives a red car", "Birds fly in the sky", "Emeka has two sisters", "The children sang a song",
];
const QUESTIONS = ["Where are you going", "What is your name", "Can you help me", "Is it raining", "Who ate my orange", "How old are you"];

const lc = (s: string) => s[0]!.toLowerCase() + s.slice(1);

/* ---------- Generators ---------- */

const firstSound: Gen = () => {
  const [w, e] = pick(PIC);
  return mc("What sound does this word begin with?", w[0]!, sample("abcdefghijklmnoprstuwyz".replace(w[0]!, "").split(""), 3), `${w} begins with "${w[0]}".`, `${e}  ${w}`);
};
const letterPic: Gen = () => {
  const [w, e] = pick(PIC);
  const others = sample(PIC.filter((p) => p[0][0] !== w[0]), 3);
  const opts = shuffle([`${e} ${w}`, ...others.map(([x, y]) => `${y} ${x}`)]);
  return { q: `Which picture begins with the letter ${w[0]!.toUpperCase()}${w[0]}?`, opts, a: opts.indexOf(`${e} ${w}`), show: `${w[0]!.toUpperCase()}${w[0]}` };
};
const capSmall: Gen = () => {
  const l = pick("abcdefghijklmnopqrstuvwxyz".split(""));
  if (Math.random() < 0.5) return mc(`What is the small letter for ${l.toUpperCase()}?`, l, sample("abdeghmnpqrtu".replace(l, "").split(""), 3), undefined, l.toUpperCase());
  return mc(`What is the capital letter for ${l}?`, l.toUpperCase(), sample("ABDEGHMNPQRTU".replace(l.toUpperCase(), "").split(""), 3), undefined, l);
};
const alphaNext: Gen = () => {
  const ab = "abcdefghijklmnopqrstuvwxyz";
  const i = ri(0, 24);
  return mc(`Which letter comes after ${ab[i]!.toUpperCase()}?`, ab[i + 1]!.toUpperCase(), [ab[(i + 2) % 26]!, ab[Math.max(0, i - 1)]!, ab[(i + 5) % 26]!].map((x) => x.toUpperCase()));
};
const rhyme: Gen = () => {
  const fam = pick(RHYMES);
  const [a, b] = sample(fam, 2);
  const wrong = sample(RHYMES.filter((f) => f !== fam).flat(), 3);
  return mc(`Which word rhymes with "${a}"?`, b!, wrong, `${a} and ${b} end with the same sound.`);
};
const blend: Gen = () => {
  const keys = Object.keys(BLENDS);
  const k = pick(keys);
  const w = pick(BLENDS[k]!);
  if (Math.random() < 0.5) return mc(`Which word begins with "${k}"?`, w, sample(keys.filter((x) => x !== k).map((x) => BLENDS[x]![0]!), 3));
  return mc(`What blend does "${w}" begin with?`, k, sample(keys.filter((x) => x !== k), 3), `Say it slowly: ${k}…${w.slice(k.length)}.`);
};
const digraph: Gen = () => {
  const keys = Object.keys(DIGRAPHS);
  const k = pick(keys);
  const w = pick(DIGRAPHS[k]!);
  return mc(`Which two letters make one sound in "${w}"?`, k, sample(keys.filter((x) => x !== k), 3), `"${k}" makes one sound in ${w}.`);
};
const silent: Gen = () => {
  const [w, l] = pick(SILENT);
  const others = [...new Set(w.split("").filter((x) => x !== l))];
  return mc(`Which letter is silent in "${w}"?`, l, others, `We don't say the "${l}" in ${w}.`);
};
const vowelSound: Gen = () => {
  const fam = pick(SAME_VOWEL);
  const [a, b] = sample(fam, 2);
  return mc(`Which word has the same middle sound as "${a}"?`, b!, sample(SAME_VOWEL.filter((f) => f !== fam).flat(), 3));
};
const syllables: Gen = () => {
  const w = pick(SYLL.filter((x) => x.includes("·")));
  const n = syllParts(w).length;
  return mc(`How many syllables (beats) are in "${plainWord(w)}"?`, n, [1, 2, 3, 4, 5].filter((x) => x !== n), `Clap it: ${syllParts(w).join(" – ").toLowerCase()}.`);
};
const stress: Gen = () => {
  const w = pick(SYLL.filter((x) => x.includes("·")));
  const parts = syllParts(w);
  const right = parts.find((p) => p === p.toUpperCase())!;
  return mc(`Which part of "${plainWord(w)}" do we say loudest?`, right.toLowerCase(), parts.filter((p) => p !== right).map((p) => p.toLowerCase()), `We say ${parts.map((p) => (p === right ? p : p.toLowerCase())).join("-")}.`);
};
const animalSounds: Gen = () => {
  const s = pick([["cow", "moo", "🐄"], ["dog", "woof", "🐶"], ["cat", "meow", "🐱"], ["goat", "maa", "🐐"], ["duck", "quack", "🦆"], ["hen", "cluck", "🐔"], ["lion", "roar", "🦁"], ["bee", "buzz", "🐝"], ["snake", "hiss", "🐍"], ["sheep", "baa", "🐑"]]);
  return mc(`What sound does a ${s[0]} make?`, s[1]!, ["moo", "woof", "meow", "quack", "roar", "buzz", "hiss", "baa"].filter((x) => x !== s[1]), undefined, s[2]);
};
const partOfSpeech: Gen = () => {
  const k = ri(0, 3);
  const [list, name] = ([[NOUNS, "a naming word (noun)"], [VERBS, "a doing word (verb)"], [ADJS, "a describing word (adjective)"], [ADVS, "an adverb (it tells how)"]] as const)[k]!;
  const others = [NOUNS, VERBS, ADJS, ADVS].filter((_, i) => i !== k).map((l) => pick(l));
  return mc(`Which word is ${name}?`, pick(list), others);
};
const plural: Gen = (g) => {
  const [s, p] = pick(g >= 3 && Math.random() < 0.6 ? PLURAL_IRR : PLURAL_REG);
  return mc(`What is the plural of "${s}"? (more than one)`, p, [s + "s", s + "es", s.replace(/y$/, "ys"), p + "s"].filter((x) => x !== p), `One ${s}, two ${p}.`);
};
const article: Gen = () => {
  const useAn = Math.random() < 0.5;
  const w = pick(useAn ? AN : A);
  return mc(`Fill the gap: I saw ___ ${w}.`, useAn ? "an" : "a", [useAn ? "a" : "an", "the two", "many"], useAn ? `"${w}" starts with a vowel sound, so we use "an".` : `"${w}" starts with a consonant sound, so we use "a".`);
};
const pronoun: Gen = () => {
  const s = pick([
    ["Ada is my sister. ___ is very kind.", "She", ["He", "They", "It"]], ["Musa is my brother. ___ plays football.", "He", ["She", "We", "It"]],
    ["The boys are tired. ___ want to sleep.", "They", ["He", "She", "It"]], ["My dog is hungry. ___ wants food.", "It", ["They", "She", "We"]],
    ["Tolu and I are friends. ___ walk to school together.", "We", ["They", "He", "Us"]], ["This bag belongs to me. It is ___.", "mine", ["my", "me", "I"]],
    ["Give the book to Chidi. It is ___.", "his", ["him", "he", "her"]], ["Mum called ___ to come and eat. (me)", "me", ["I", "my", "mine"]],
  ] as const);
  return mc(s[0], s[1], [...s[2]]);
};
const pastTense: Gen = () => {
  const [v, p] = pick(PAST);
  return mc(`Yesterday, I ___ (${v}).`, p, [v, v + "ed", v + "ing", p + "ed"].filter((x) => x !== p), `${v} → ${p}`);
};
const presentCont: Gen = () => {
  const [v, p] = pick(ING);
  return mc(`Look! The girl is ___ now. (${v})`, p, [v + "ed", v, v + "s", v.replace(/e$/, "") + "eing"].filter((x) => x !== p));
};
const futureT: Gen = () => {
  const s = pick(["Tomorrow, we ___ visit Grandma.", "Next week, Ada ___ travel to Abuja.", "I ___ finish my homework later.", "They ___ play football on Saturday."]);
  return mc(s, "will", ["did", "was", "are"], "We use \"will\" for things that happen later.");
};
const perfect: Gen = (g) => {
  const [v, p] = pick(PART);
  if (g >= 5 && Math.random() < 0.4) return mc(`By the time Dad came home, we ___ ${p} the food.`, "had", ["have", "has", "will"], "Use \"had\" for something that happened before another past action.");
  return mc(`I have ___ my homework. (${v})`, p, PAST.find((x) => x[0] === v)?.[1] ? [PAST.find((x) => x[0] === v)![1], v, v + "ing"] : [v, v + "ing", v + "s"]);
};
const sinceFor: Gen = () => {
  const s = pick([["I have lived here ___ 2019.", "since"], ["She has waited ___ two hours.", "for"], ["We have been friends ___ Primary 1.", "since"], ["It has rained ___ three days.", "for"]]);
  return mc(s[0]!, s[1]!, [s[1] === "since" ? "for" : "since", "from", "by"], "\"Since\" + a point in time. \"For\" + a length of time.");
};
const pastCont: Gen = () => {
  const s = pick([["I ___ reading when the light went off.", "was"], ["They ___ playing when it started to rain.", "were"], ["Mum ___ cooking when we came home.", "was"], ["We ___ singing in the hall.", "were"]]);
  return mc(s[0]!, s[1]!, [s[1] === "was" ? "were" : "was", "is", "are"]);
};
const modal: Gen = () => {
  const s = pick([
    ["___ I go out to play, please?", "May", ["Must", "Will", "Should"]], ["You ___ wash your hands before eating.", "should", ["can't", "might not", "won't"]],
    ["A fish ___ swim.", "can", ["can't", "mustn't", "shall"]], ["When I was three, I ___ not read.", "could", ["can", "will", "shall"]],
    ["You ___ stop at a red light.", "must", ["may not", "can't", "might"]], ["___ we sing a song?", "Shall", ["Must", "Did", "Was"]],
  ] as const);
  return mc(s[0], s[1], [...s[2]]);
};
const auxiliary: Gen = () => {
  const s = pick([["She ___ my best friend.", "is"], ["They ___ in the garden.", "are"], ["I ___ hungry.", "am"], ["___ you like rice?", "Do"], ["___ he play football?", "Does"], ["We ___ finished.", "have"], ["She ___ eaten.", "has"]]);
  return mc(s[0]!, s[1]!, ["is", "are", "am", "Do", "Does", "have", "has"].filter((x) => x.toLowerCase() !== s[1]!.toLowerCase()));
};
const negFuture: Gen = () => {
  const s = pick(["go to school on Sunday", "eat in class", "be late tomorrow", "forget my book"]);
  return mc(`Which sentence means "I will not ${s}"?`, `I won't ${s}.`, [`I wasn't ${s}.`, `I don't ${s}.`, `I will ${s}.`]);
};
const capitals: Gen = () => {
  const s = pick(SENTENCES);
  const good = s + ".";
  return mc("Which sentence is written correctly?", good, [lc(s) + ".", s, lc(s)], "A sentence starts with a capital letter and ends with a full stop.");
};
const questionMark: Gen = () => {
  const q = pick(QUESTIONS), s = sample(SENTENCES, 3);
  return mc("Which sentence needs a question mark (?)", q, s, "Questions end with a question mark.");
};
const apostrophe: Gen = () => {
  const s = pick([["the bag of the girl", "the girl's bag", ["the girls bag", "the girls' bag", "the bag's girl"]], ["the ball of the boys", "the boys' ball", ["the boy's ball", "the boys ball", "the balls' boys"]], ["the car of my father", "my father's car", ["my fathers car", "my fathers' car", "my car's father"]], ["the toys of the children", "the children's toys", ["the childrens toys", "the childrens' toys", "the children toy's"]]] as const);
  return mc(`Another way to say "${s[0]}" is…`, s[1], [...s[2]]);
};
const comparative: Gen = (g) => {
  const [a, b, c] = pick(COMP);
  if (g >= 3 && Math.random() < 0.5) return mc(`Ada is the ___ girl in the class. (${a})`, c, [b, a, a + "est"].filter((x) => x !== c));
  return mc(`An elephant is ___ than a goat. (${a})`, b, [c, a, "more " + b].filter((x) => x !== b));
};
const advComp: Gen = () => {
  const s = pick([["fast", "faster"], ["carefully", "more carefully"], ["early", "earlier"], ["loudly", "more loudly"], ["well", "better"], ["hard", "harder"]]);
  return mc(`Musa runs ___ than his brother. (${s[0]})`, s[1]!, [s[0]!, s[0] + "er", "most " + s[0]].filter((x) => x !== s[1]));
};
const homophone: Gen = () => {
  const [s, r, w] = pick(HOMO);
  return mc(`Fill the gap: ${s}`, r, [w, ...pick(HOMO.filter((h) => h[1] !== r)).slice(1, 3)], `"${r}" and "${w}" sound the same but mean different things.`);
};
const homograph: Gen = () => {
  const [w, m] = pick(HOMOGRAPH);
  return mc(`Which word can mean ${m}?`, w, HOMOGRAPH.filter((h) => h[0] !== w).map((h) => h[0]));
};
const opposite: Gen = () => {
  const [a, b] = pick(OPP);
  const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
  return mc(`What is the opposite of "${x}"?`, y, sample(OPP.flat().filter((w) => w !== x && w !== y), 3));
};
const synonym: Gen = () => {
  const [a, b] = pick(SYN);
  return mc(`Which word means the same as "${a}"?`, b, sample(OPP.flat(), 3));
};
const ALL_SPELL = ["because", "beautiful", "friend", "people", "school", "teacher", "library", "February", "Wednesday", "vegetable", "different", "together", "village", "orange", "receive", "necessary", "tomorrow", "question", "answer", "doctor"];
function misspell(w: string): string[] {
  const out = new Set<string>();
  for (let i = 1; i < w.length - 1 && out.size < 6; i++) {
    out.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    out.add(w.slice(0, i) + w.slice(i + 1));
    out.add(w.slice(0, i) + w[i] + w.slice(i));
  }
  out.delete(w);
  return [...out];
}
const spelling: Gen = () => {
  const w = pick(ALL_SPELL);
  return mc("Which word is spelt correctly?", w, sample(misspell(w), 3));
};
const alphaOrder: Gen = () => {
  const ws = sample([...NOUNS.filter((w) => w !== "Lagos"), ...ADJS], 4);
  const first = [...ws].sort()[0]!;
  return mc("Which word comes first in a dictionary?", first, ws.filter((w) => w !== first), "Look at the first letter, then the next.");
};
const wordOrder: Gen = () => {
  const s = pick(SENTENCES);
  const w = s.split(" ");
  const good = s + ".";
  const jumble = () => shuffle(w).join(" ");
  return mc("Which is the correct sentence?", good, [jumble() + ".", jumble() + ".", [...w].reverse().join(" ") + "."].filter((x) => x !== good), undefined, shuffle(w).map((x) => x.toLowerCase()).join(" / "));
};
const greetings: Gen = () => {
  const s = pick([
    ["What do you say when someone gives you a gift?", "Thank you", ["Sorry", "Goodbye", "Excuse me"]], ["What do you say to your teacher in the morning?", "Good morning", ["Good night", "Goodbye", "Well done"]],
    ["What do you say when you step on someone's foot?", "I'm sorry", ["Thank you", "Congratulations", "Good morning"]], ["What do you say when you leave a friend's house?", "Goodbye", ["Hello", "Good morning", "Welcome"]],
    ["Which is the polite way to ask?", "May I have some water, please?", ["Give me water!", "Water now.", "I want water, bring it."]], ["What do you say before you go to bed?", "Good night", ["Good morning", "Good afternoon", "Hello"]],
    ["What do you say when you want to pass someone?", "Excuse me", ["Thank you", "Goodbye", "Well done"]],
  ] as const);
  return mc(s[0], s[1], [...s[2]]);
};
const letters: Gen = () => {
  const s = pick([
    ["How do we end a formal letter to a principal?", "Yours faithfully", ["Your loving friend", "Bye for now", "Cheers"]], ["How do we end a letter to a close friend?", "Your loving friend", ["Yours faithfully", "Yours sincerely, The Principal", "To whom it may concern"]],
    ["In a formal letter, the writer's address goes at the…", "top right", ["bottom left", "middle", "back of the envelope"]], ["A letter to a friend whose father died is a letter of…", "sympathy", ["congratulations", "invitation", "complaint"]],
    ["A letter to a friend who won a prize is a letter of…", "congratulations", ["sympathy", "apology", "complaint"]], ["A letter asking people to come to a party is an…", "invitation", ["apology", "essay", "report"]],
    ["When you answer the telephone, you first say…", "Hello, who is speaking, please?", ["What do you want?", "Goodbye.", "Call me later!"]],
  ] as const);
  return mc(s[0], s[1], [...s[2]]);
};
const speech: Gen = () => {
  const s = pick([
    ['Ada said, "I am tired."', "Ada said that she was tired.", ["Ada said that I am tired.", "Ada said she is tired now.", "Ada says that she tired."]],
    ['Musa said, "I like rice."', "Musa said that he liked rice.", ["Musa said that I like rice.", "Musa says he like rice.", "Musa said that he likes rice now."]],
    ['Chidi said, "I am going home."', "Chidi said that he was going home.", ["Chidi said that I am going home.", "Chidi said he go home.", "Chidi says that he going home."]],
    ['The teacher said, "The test is easy."', "The teacher said that the test was easy.", ["The teacher said that the test is easier.", "The teacher says the test easy.", "The teacher said that I was easy."]],
    ['Amina said, "I can sing."', "Amina said that she could sing.", ["Amina said that I can sing.", "Amina said she sing.", "Amina says that she can singing."]],
    ['Mum said, "We are going to the market."', "Mum said that they were going to the market.", ["Mum said that we are going to the market.", "Mum say they going to the market.", "Mum said that I was going to the market."]],
  ] as const);
  return mc(`Change to reported speech: ${s[0]}`, s[1], [...s[2]]);
};
const passive: Gen = () => {
  const s = pick([
    ["The boy kicked the ball.", "The ball was kicked by the boy.", ["The boy was kicked by the ball.", "The ball kicked the boy.", "The ball is kicking the boy."]],
    ["Mum cooked the food.", "The food was cooked by Mum.", ["Mum was cooked by the food.", "The food cooked Mum.", "The food is cook by Mum."]],
    ["The teacher marked our books.", "Our books were marked by the teacher.", ["The teacher was marked by our books.", "Our books marked the teacher.", "Our books was mark by teacher."]],
  ] as const);
  return mc(`Change to the passive: ${s[0]}`, s[1], [...s[2]]);
};
const questionTag: Gen = () => {
  const s = pick([["You are coming, ___?", "aren't you"], ["She can swim, ___?", "can't she"], ["They went home, ___?", "didn't they"], ["He isn't here, ___?", "is he"], ["We will win, ___?", "won't we"], ["Tolu likes mangoes, ___?", "doesn't she"]]);
  return mc(s[0]!, s[1]!, ["isn't it", "aren't you", "can't she", "didn't they", "is he", "won't we", "doesn't she"].filter((x) => x !== s[1]));
};
const figurative: Gen = () => {
  const s = pick([
    ["Which one is a simile?", "She is as busy as a bee.", ["She is very busy.", "Bees make honey.", "She has a bee."]], ["Which one is a metaphor?", "My brother is a lion in the football field.", ["My brother is like a lion.", "Lions live in the forest.", "My brother plays football."]],
    ["\"The classroom was a zoo\" means the class was…", "very noisy", ["full of animals", "very clean", "empty"]],
    ["\"Time is money\" means…", "time is precious, so don't waste it", ["clocks cost a lot", "you can buy time", "money tells the time"]],
    ["Which one is a metaphor?", "The sun is a golden ball in the sky.", ["The sun is like a golden ball.", "The sun is hot.", "We play ball in the sun."]],
    ["Which one is a simile?", "He runs like the wind.", ["He is the wind.", "The wind is strong.", "He runs every day."]],
    ["\"As white as ___\"", "snow", ["coal", "mud", "night"]], ["\"As cold as ___\"", "ice", ["fire", "pepper", "the sun"]],
  ] as const);
  return mc(s[0], s[1], [...s[2]]);
};
const intonation: Gen = () => {
  const s = pick([["Close the door.", "a command"], ["Are you coming?", "a question"], ["What a lovely day!", "an exclamation"], ["The sky is blue.", "a statement"]]);
  return mc(`"${s[0]}" is…`, s[1]!, ["a command", "a question", "an exclamation", "a statement"].filter((x) => x !== s[1]));
};

const PASSAGES: { text: string; qs: [string, string, string[]][] }[] = [
  { text: "Bisi lives in a small village near a river. Every morning she helps her mother fetch water before school. Her favourite subject is Mathematics. After school she plays ten-ten with her friends under the mango tree.", qs: [["Where does Bisi live?", "In a village near a river", ["In a big city", "On a farm in Lagos", "Near the sea"]], ["What does Bisi do every morning?", "She fetches water", ["She cooks rice", "She sweeps the school", "She plays football"]], ["Where does Bisi play after school?", "Under the mango tree", ["In the river", "At the market", "In the classroom"]]] },
  { text: "The ant worked hard all through the dry season, carrying food to its home. The grasshopper sang and danced. When the rains came, the ant had plenty to eat, but the grasshopper was hungry and cold.", qs: [["Who worked hard?", "The ant", ["The grasshopper", "The rain", "The bird"]], ["Why was the grasshopper hungry?", "It did not store food", ["It ate too much", "The ant took its food", "It was sick"]], ["What lesson does the story teach?", "Plan for the future", ["Singing is bad", "Rain is cold", "Ants are big"]]] },
  { text: "Kunle's class went on an excursion to the zoo. They saw lions, monkeys and a tall giraffe. The zookeeper told them that giraffes eat leaves from tall trees. Kunle took many pictures to show his family.", qs: [["Where did the class go?", "To the zoo", ["To the market", "To the beach", "To a farm"]], ["What do giraffes eat?", "Leaves from tall trees", ["Meat", "Fish", "Grass seeds"]], ["Why did Kunle take pictures?", "To show his family", ["To sell them", "For his teacher only", "To feed the animals"]]] },
  { text: "Road safety is important. Always use the zebra crossing. Look left, look right, and look left again before you cross. Never play on the road, and always hold an adult's hand when you are small.", qs: [["Where should we cross the road?", "At the zebra crossing", ["Anywhere", "Under a bridge", "Between cars"]], ["Before crossing, we look…", "left, right, then left again", ["up and down", "only right", "behind us"]], ["Who should a small child hold when crossing?", "An adult", ["A friend", "A dog", "Nobody"]]] },
];
const comprehension: Gen = () => {
  const p = pick(PASSAGES);
  const [q, r, w] = pick(p.qs);
  return { ...mc(q, r, w), show: p.text };
};

/** Letters named in a topic: "Letter C" → c; "Letters F and G" → f,g; "Letters Oo to Tt" → o..t. */
export function lettersIn(topic: string): string[] {
  const snd = topic.match(/^sounds?\s+((?:[a-z]\s*){2,})$/i);
  if (snd) return [...new Set(snd[1]!.replace(/\s+/g, "").toLowerCase().split(""))];
  const m = topic.match(/^letters?\s+(.+?)(?:\s+with pictures)?$/i);
  if (!m) return [];
  const body = m[1]!.replace(/\b([A-Za-z])([A-Za-z])\b/g, (x, a: string, b: string) => (a.toLowerCase() === b.toLowerCase() ? a : x));
  const range = body.match(/^([A-Za-z])\s*(?:to|-|–)\s*([A-Za-z])$/);
  if (range) {
    const a = range[1]!.toLowerCase().charCodeAt(0), b = range[2]!.toLowerCase().charCodeAt(0);
    return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => String.fromCharCode(a + i));
  }
  const ls = body.split(/,|\band\b/).map((x) => x.trim().toLowerCase()).filter((x) => /^[a-z]$/.test(x));
  return [...new Set(ls)];
}
const LOOKALIKE: Record<string, string> = { b: "dpq", d: "bpq", p: "qbd", q: "pdb", m: "nwu", n: "mhu", u: "nvw", w: "mvu", i: "jlt", j: "ilt", e: "cao", c: "eoa", o: "cae" };
function letterFocus(letters: string[]): Gen[] {
  const withPic = letters.filter((l) => PIC.some((p) => p[0][0] === l));
  const picQ: Gen = () => {
    const l = pick(withPic);
    const [w, e] = pick(PIC.filter((p) => p[0][0] === l));
    const others = sample(PIC.filter((p) => p[0][0] !== l), 3);
    const opts = shuffle([`${e} ${w}`, ...others.map(([x, y]) => `${y} ${x}`)]);
    return { q: `Which picture begins with ${l.toUpperCase()}${l}?`, opts, a: opts.indexOf(`${e} ${w}`), show: `${l.toUpperCase()}${l}` };
  };
  const findQ: Gen = () => {
    const l = pick(letters);
    const pool = (LOOKALIKE[l] ?? "") + "abcdefghijklmnopqrstuvwxyz";
    const wrong = [...new Set(pool.split("").filter((x) => x !== l && /[a-z]/.test(x)))].slice(0, 6);
    if (Math.random() < 0.5) return mc(`Find the small letter ${l.toUpperCase()}${l}.`, l, sample(wrong.slice(0, 4), 3));
    return mc(`Find the capital letter ${l.toUpperCase()}${l}.`, l.toUpperCase(), sample(wrong.slice(0, 4), 3).map((x) => x.toUpperCase()));
  };
  const soundQ: Gen = () => {
    const l = pick(withPic);
    const [w, e] = pick(PIC.filter((p) => p[0][0] === l));
    return mc("What sound does this word begin with?", l, sample("abcdefghijklmnoprstuwyz".replace(l, "").split(""), 3), `${w} begins with "${l}".`, `${e}  ${w}`);
  };
  return withPic.length ? [picQ, findQ, soundQ] : [findQ];
}

const RULES: [RegExp, Gen[]][] = [
  [/^letters?\b|alphabet|capital and small|uppercase|lowercase/i, [letterPic, capSmall, alphaNext, firstSound]],
  [/picture|beginning sound|sounds? [a-z]( |$)|listening for sound|identifying sounds|phonemic/i, [firstSound, letterPic, rhyme]],
  [/animal|sounds of things/i, [animalSounds, firstSound]],
  [/rhyme|song|poem/i, [rhyme, syllables]],
  [/cluster|blend/i, [blend, digraph]],
  [/digraph|phonics/i, [digraph, blend, silent, vowelSound]],
  [/silent/i, [silent]],
  [/vowel|diphthong|aural|mono-?syllab|pronounc/i, [vowelSound, silent, syllables]],
  [/stress|intonation/i, [stress, intonation, syllables]],
  [/syllab/i, [syllables, stress]],
  [/homophone/i, [homophone]],
  [/homograph/i, [homograph, homophone]],
  [/synonym|antonym|word formation|vocabulary|context|word meaning/i, [synonym, opposite]],
  [/dictionary|alphabetical/i, [alphaOrder]],
  [/plural|singular/i, [plural]],
  [/article/i, [article]],
  [/pronoun/i, [pronoun]],
  [/\bnouns?\b|naming/i, [partOfSpeech, plural]],
  [/adjective|describ/i, [partOfSpeech, comparative]],
  [/comparative adverb/i, [advComp]],
  [/comparative|comparing/i, [comparative, advComp]],
  [/adverb/i, [partOfSpeech, advComp]],
  [/past continuous/i, [pastCont]],
  [/present perfect.*since|since and for/i, [sinceFor]],
  [/perfect/i, [perfect]],
  [/present continuous|present action/i, [presentCont]],
  [/past action|past tense|simple past|in past/i, [pastTense]],
  [/future/i, [futureT, negFuture]],
  [/tense|\bverbs?\b/i, [pastTense, presentCont, futureT, partOfSpeech]],
  [/modal|auxiliar/i, [modal, auxiliary]],
  [/ownership|possess|apostrophe/i, [apostrophe, pronoun]],
  [/capital|full stop|punctuation|question mark|editing|proofread/i, [capitals, questionMark, apostrophe]],
  [/question tag/i, [questionTag]],
  [/direct and indirect|reported/i, [speech]],
  [/active and passive|passive/i, [passive]],
  [/metaphor|simile|figur/i, [figurative]],
  [/greet|thank|farewell|polite|request|introduc|command|dialogue|conversation|speaking/i, [greetings, intonation]],
  [/letter writing|formal|informal|invitation|congratulation|sympathy|telephone/i, [letters]],
  [/comprehension|reading|story|narrative|listening|main idea|information|notice/i, [comprehension]],
  [/writing|composition|sentence|handwriting|paragraph|description|myself|family|school/i, [wordOrder, capitals, spelling]],
  [/\bif\b|\bwhen\b|clause|cause and effect|so\.\.\.that|same as/i, [comparative, wordOrder]],
];

const LEARN = new Map<Gen, string>([
  [firstSound, "Every word starts with a sound. Say the word slowly and listen to the very first sound: b-all starts with “b”, s-un starts with “s”."],
  [letterPic, "Each letter makes a sound. Look at the picture, say its name, and listen for the first sound. That sound matches a letter."],
  [capSmall, "Every letter has a capital (big) form and a small form: A a, B b, C c. Names and the start of a sentence use capital letters."],
  [alphaNext, "The alphabet has 26 letters in order, from A to Z. Singing the alphabet song helps you remember which letter comes next."],
  [rhyme, "Words rhyme when they end with the same sound: cat, hat and mat all end in “-at”. Rhymes make songs and poems fun to say."],
  [blend, "In a blend, two consonants sit together and we hear both sounds: bl in black, st in stop, tr in tree. Say each sound quickly, one after the other."],
  [digraph, "A digraph is two letters that make one new sound: sh in ship, ch in chair, th in thumb, ph in phone. We don't hear the two letters separately."],
  [silent, "Some words have letters we write but don't say. The k in knife, the b in lamb and the w in write are silent."],
  [vowelSound, "Vowel sounds can be short (cat, pen) or long (rain, tree, boat). Different spellings can make the same sound: ee in tree and ea in sea."],
  [syllables, "A syllable is a beat in a word. Clap as you say it: ta-ble has 2 beats, ba-na-na has 3. Every syllable has a vowel sound."],
  [stress, "In longer words one beat is said louder and longer: TA-ble, ba-NA-na, com-PU-ter. Saying the right beat louder helps people understand you."],
  [animalSounds, "Animals and things make different sounds: a cow says moo, a dog says woof, a bee goes buzz. Listening carefully to sounds helps us learn to read."],
  [partOfSpeech, "Words have jobs. A noun names a person, place or thing (teacher, Lagos). A verb is a doing word (run). An adjective describes (tall). An adverb tells how (quickly)."],
  [plural, "Plural means more than one. Most words add -s (book → books). Words ending in s, x, ch or sh add -es (box → boxes). Some change completely: child → children, man → men."],
  [article, "Use “an” before a vowel sound (an apple, an egg, an hour) and “a” before a consonant sound (a ball, a house, a uniform)."],
  [pronoun, "Pronouns stand in for nouns so we don't repeat names: Ada → she, Musa → he, the boys → they, the dog → it. Mine, his and hers show who owns something."],
  [pastTense, "The past tense tells what already happened. Many verbs add -ed (play → played), but some change: go → went, eat → ate, see → saw."],
  [presentCont, "The present continuous tells what is happening now: am/is/are + -ing. She is dancing. We are reading. Double the last letter in words like run → running."],
  [futureT, "To talk about the future, use will + verb: Tomorrow we will visit Grandma. The short form of will not is won't."],
  [negFuture, "To say something will not happen, use will not (won't): I won't be late tomorrow."],
  [perfect, "The present perfect uses have/has + past participle: I have eaten. She has written a letter. The past perfect uses had: We had finished before Dad came."],
  [sinceFor, "Use “since” with a point in time (since 2019, since Monday) and “for” with a length of time (for two hours, for three days)."],
  [pastCont, "The past continuous tells what was going on in the past: was/were + -ing. I was reading when the light went off."],
  [modal, "Modal verbs add meaning: can (ability), could (past ability), may (permission), must (it is necessary), should (good advice), shall (offers and suggestions)."],
  [auxiliary, "Helping (auxiliary) verbs go with other verbs: am, is, are, was, were, do, does, have, has. I am happy. Does he play? She has eaten."],
  [capitals, "A sentence starts with a capital letter and ends with a full stop, question mark or exclamation mark. Names of people and places also start with capitals."],
  [questionMark, "A question asks something and ends with a question mark (?): Where are you going? Questions often start with who, what, where, when, why or how."],
  [apostrophe, "An apostrophe shows ownership: the girl's bag (one girl). For plural words ending in s, put it after the s: the boys' ball. Children's has 's because children doesn't end in s."],
  [comparative, "To compare two things add -er or use more: big → bigger, beautiful → more beautiful. For the most of all, add -est or use most: biggest, most beautiful. Good → better → best."],
  [advComp, "Adverbs compare too: fast → faster, carefully → more carefully, well → better."],
  [homophone, "Homophones sound the same but have different spellings and meanings: see and sea, two and too, their and there. Read the whole sentence to choose the right one."],
  [homograph, "Homographs are spelt the same but have different meanings: a bat (animal) and a cricket bat; bark of a dog and bark of a tree."],
  [opposite, "Antonyms are words with opposite meanings: big and small, hot and cold, early and late."],
  [synonym, "Synonyms are words with the same or nearly the same meaning: big and large, happy and glad, begin and start."],
  [spelling, "Say the word slowly, break it into sounds or syllables, and picture it. Watch out for tricky parts like the “ie” in friend and the silent “d” in Wednesday."],
  [alphaOrder, "Dictionaries list words in alphabetical order. Look at the first letter; if it's the same, look at the second letter, and so on."],
  [wordOrder, "A sentence needs its words in the right order: who or what (subject), then the action (verb), then the rest. Emeka has two sisters."],
  [greetings, "Good manners make people feel respected: say good morning, please, thank you, sorry and excuse me at the right time."],
  [letters, "A formal letter (to a principal or company) has two addresses and ends “Yours faithfully”. An informal letter (to a friend) has one address and ends warmly, like “Your loving friend”."],
  [speech, "Direct speech uses the speaker's exact words in quotation marks. Reported (indirect) speech tells what they said without quotation marks, and the tense moves back: “I am tired” → she said that she was tired."],
  [passive, "In an active sentence the doer comes first: The boy kicked the ball. In the passive, the thing acted on comes first: The ball was kicked by the boy."],
  [questionTag, "A question tag is a short question at the end of a sentence. A positive sentence takes a negative tag: You are coming, aren't you? A negative sentence takes a positive tag: He isn't here, is he?"],
  [figurative, "A simile compares using like or as: as busy as a bee. A metaphor says something is something else: The classroom was a zoo (very noisy)."],
  [intonation, "Our voice goes up and down. Questions often rise at the end, commands are firm, and statements fall at the end."],
  [comprehension, "Read the passage carefully, then read the question. Find the sentence in the passage that answers it. The answer is usually right there in the text."],
]);

/** "This week's letters" for nursery letter lessons, made from the picture words. */
function letterLearn(letters: string[]): string[] {
  return letters.slice(0, 3).map((l) => {
    const words = PIC.filter((p) => p[0][0] === l).slice(0, 3);
    const list = words.map(([w, e]) => `${e} ${w}`).join(", ");
    return words.length
      ? `${l.toUpperCase()}${l}: this letter says its sound at the start of ${list}. Say the sound, then each word.`
      : `${l.toUpperCase()}${l}: look at its shape, trace it with your finger, and find it in words around you.`;
  });
}

/** Explanation and two worked examples for an English lesson. */
export function englishLesson(g: number, topic: string) {
  const ls = lettersIn(topic);
  const learn = ls.length ? letterLearn(ls) : [...new Set(gensFor(g, topic).map((x) => LEARN.get(x)).filter((x): x is string => !!x))].slice(0, 2);
  return { learn, examples: englishQuestions(g, [topic], 2) };
}

function gensFor(g: number, topic: string): Gen[] {
  const ls = lettersIn(topic);
  if (ls.length) return letterFocus(ls);
  const out: Gen[] = [];
  for (const [re, gs] of RULES) if (re.test(topic)) out.push(...gs);
  if (out.length) return [...new Set(out)];
  if (g <= 0) return [firstSound, letterPic, capSmall];
  if (g <= 2) return [rhyme, plural, capitals, opposite, spelling];
  return [spelling, synonym, opposite, pastTense, comprehension, homophone];
}

export function englishQuestions(g: number, topics: string[], n: number): SQ[] {
  const qs: SQ[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (qs.length < n && guard++ < n * 15) {
    const topic = topics[qs.length % topics.length]!;
    try {
      const q = pick(gensFor(g, topic))(g);
      const key = q.q + (q.show ?? "") + [...q.opts].sort().join("|");
      if (q.opts.length < 2 || seen.has(key)) continue;
      seen.add(key);
      qs.push(q);
    } catch {
      /* try another */
    }
  }
  return qs;
}
