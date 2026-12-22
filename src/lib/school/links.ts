/**
 * "Learn more" links for lessons: free worksheets, videos and pictures on other websites.
 *
 * Rules for every link (checked before adding):
 * - free, with no sign-up or sign-in to see or print it;
 * - opens the right page directly (no hunting through menus);
 * - from a well-known education site, and suitable for children.
 * Nothing is copied into the app; we only link to it.
 */
import type { LevelId, SubjectId } from "./lessons";
import { levelOf } from "./lessons";

export type LinkKind = "sheet" | "video" | "pic" | "app";
export type LearnLink = { kind: LinkKind; title: string; url: string; site: string };

const md = (title: string, page: string): LearnLink => ({ kind: "sheet", title, url: `https://math-drills.com/${page}.php`, site: "Math-Drills (free)" });
const kr = (title: string, path: string): LearnLink => ({ kind: "sheet", title, url: `https://www.k12reader.com/${path}/`, site: "K12reader (free)" });
const app = (title: string, url: string): LearnLink => ({ kind: "app", title, url, site: "School at Home" });
/** A YouTube video: opens straight on the video, no sign-in needed. */
const yt = (title: string, id: string, by = "Dr. Binocs Show"): LearnLink => ({ kind: "video", title, url: `https://www.youtube.com/watch?v=${id}`, site: `YouTube · ${by}` });
const SL = "Smile and Learn";

const V = {
  digestive: yt("Digestive system", "ZBZWgrfZFbU"),
  respiratory: yt("Respiratory system", "mOKmjYwfDGU"),
  heart: yt("How your heart works", "tg_ObDJEaGo"),
  bones: yt("What are bones?", "TM4-mRCajVo"),
  body: yt("Parts of the body", "jd3bWUAa9qM"),
  senses: yt("The five senses", "q1xNuU7gaAQ"),
  ear: yt("How your ear works", "mptjEoHF2aI"),
  tongue: yt("How your tongue works", "9uQSfOEFvgA"),
  teeth: yt("How your teeth work", "tvCeSX9Pthw"),
  brushing: yt("Why we brush our teeth", "XbxsdbisXzU"),
  solar: yt("The solar system", "w36yxLgwUOc"),
  earth: yt("Earth's rotation and revolution", "6SzjlsuyTdk"),
  water: yt("The water cycle", "ncORPosDrjI"),
  clouds: yt("Types of clouds", "yod3wMbFHUY"),
  atmosphere: yt("Layers of the atmosphere", "5sg9sCOXFIk"),
  matter: yt("States of matter", "JKGmQ3Vyp-4", "Happy Learning"),
  magnet: yt("Magnetism", "yXCeuSiTOug"),
  electricity: yt("Electricity and circuits", "PC4PteRt3A4", SL),
  energy: yt("Energy", "Q0LBegPWzrg"),
  energySources: yt("Sources of energy", "ViXtT8c4z-c"),
  force: yt("Work, force and energy", "5-2NLHB4Gxg"),
  light: yt("Light", "d7yTlp4gBTI"),
  reflection: yt("Reflection and refraction", "DzpHXtnXFCI", SL),
  shadow: yt("Shadows", "lOIGOT88Aqc"),
  sound: yt("What is sound?", "gdGyvGPZ1G0"),
  machines: yt("Simple machines", "0970h6kWyLI", "Science for kids"),
  soil: yt("Layers of soil", "bgqea0E2eAY"),
  rocks: yt("Types of rocks", "CeuYx-AbZdo"),
  resources: yt("Natural resources", "ajk-pvm5vfQ"),
  pollution: yt("What is pollution?", "7qkaz8ChelI"),
  airPollution: yt("Air pollution", "fephtrPt6wk"),
  recycling: yt("Why we recycle", "EyLJ4158Y3s"),
  climate: yt("Climate change", "31SCn3bcTHc"),
  living: yt("Living and non-living things", "za5z6WRz29I"),
  plant: yt("Parts of a plant", "p3St51F4kE8"),
  photosynthesis: yt("Photosynthesis", "D1Ymc311XS8"),
  butterfly: yt("Life of a butterfly", "dM71jKNuk-M"),
  frog: yt("Life cycle of a frog", "F3ElGMVU6SY"),
  insects: yt("All about insects", "i0G6aGFQv78"),
  food: yt("The food pyramid", "tsgyWIsYvxs"),
  vitamins: yt("Types of vitamins", "SmsCJpBuNrE"),
  foodChain: yt("What is a food chain?", "YuO4WB4SwCg"),
  germs: yt("Microorganisms (germs)", "JZjzQhFG6Ec"),
  handwash: yt("Wash your hands", "qJG72sycQB8", "CDC"),
  computer: yt("Parts of a computer", "3QCgr6IpuvA", "Computer basics for children"),
  road: yt("Road safety for kids", "DaqR9Oyf1Zw", "Road safety"),
  symbols: yt("Nigeria's coat of arms", "tYoeERAHrHE", "Proudly Naija"),
  transport: yt("Types of transportation", "HHc5nZ2dUwo", "Learning for kids"),
  helpers: yt("Community helpers", "o94qXn1c6qs", "Learning for kids"),
  honesty: yt("A story about telling the truth", "N8lWQ0cCJmg", SL),
  firstAid: yt("First aid: helping with a burn", "VS4ezqDKS8Y", "British Red Cross"),
  rights: yt("My rights and how to use them", "pwZ_FVVwyw4", "Democracy for Kids"),
  internetSafety: yt("Online safety", "lGINGcaYZaA", "BrainPOP UK"),
  sequence: yt("What is sequence? (first steps in coding)", "v_Pc3UnePZY", "Coding for kids"),
  programming: yt("What is programming?", "KJXd73u1g2c", SL),
  colours: yt("Primary and secondary colours", "HLm-0yQklQU", "Art for kids"),
  communication: yt("Ways we communicate", "N7oHrbbkrM0", "Learning for kids"),
  letters: yt("Letters and emails: their parts", "MKxuV_NwZ2Q", SL),
  culture: yt("Cultures and customs", "qIX_m44zcGA", "Social studies for kids"),
  leader: yt("Qualities of a good leader", "uLsK3C0hMP4", "Social studies for kids"),
  needs: yt("Needs and wants", "FpNyTKgi1Io", "Economics for kids"),
  unity: yt("A story about unity and cooperation", "NZBrrqbH2DI", "Moral stories for kids"),
  mixtures: yt("Ways to separate mixtures", "OtTlJBQONB8", "Science for kids"),
  sinkFloat: yt("Sink or float?", "eQuW8G2QV_Q", "SciShow Kids"),
  whyFloat: yt("Why things float", "QCW0VQtQa-8", "SciShow Kids"),
  stranger: yt("Stranger safety", "muWBtQrYvrM", "The Safe Side"),
  bodySafety: yt("My body safety rules", "u03EHVf-7vI", "Educate2Empower"),
  manners: yt("Table manners for kids", "g1zsp7iy_vg", "Good habits for kids"),
  animals: yt("Animals with superpowers", "ZeJ9rcP4g8w"),
};

type Rule = { s: SubjectId; re: RegExp; min?: number; max?: number; links: LearnLink[] };

const RULES: Rule[] = [
  /* ---------- Maths: Math-Drills (all free, no sign-up) ---------- */
  { s: "maths", re: /pre-writing/i, links: [app("Practise in Handwriting", "#trace")] },
  { s: "maths", re: /shape|figure|geometr|polygon|angle|area|perimeter|mensuration|dimensional/i, links: [md("Geometry worksheets", "geometry")] },
  { s: "maths", re: /subtract/i, links: [md("Subtraction worksheets", "subtraction")] },
  { s: "maths", re: /add|sum/i, links: [md("Addition worksheets", "addition")] },
  { s: "maths", re: /basic operation/i, links: [md("Mixed operations worksheets", "multiop")] },
  { s: "maths", re: /multiplication tables/i, links: [app("Practise in Times tables", "#tables"), md("Multiplication facts worksheets", "multiplication")] },
  { s: "maths", re: /multipl/i, links: [md("Multiplication worksheets", "multiplication"), app("Practise in Times tables", "#tables")] },
  { s: "maths", re: /divis/i, links: [md("Division worksheets", "division")] },
  { s: "maths", re: /fraction/i, links: [md("Fractions worksheets", "fractions")] },
  { s: "maths", re: /decimal/i, links: [md("Decimals worksheets", "decimal")] },
  { s: "maths", re: /percent/i, links: [md("Percentages worksheets", "percentsworksheets")] },
  { s: "maths", re: /money|shopping/i, links: [md("Money worksheets", "money")] },
  { s: "maths", re: /time|calendar/i, links: [md("Time worksheets", "timeworksheets")] },
  { s: "maths", re: /length|mass|weight|capacity|volume|height|measure/i, links: [md("Measurement worksheets", "measurement")] },
  { s: "maths", re: /data|graph|statistic|central tendency|demography/i, links: [md("Statistics and graphs worksheets", "statistics")] },
  { s: "maths", re: /algebra|open sentence/i, links: [md("Algebra worksheets", "algebra")] },
  { s: "maths", re: /order of operations|indices/i, links: [md("Order of operations worksheets", "orderofoperations")] },
  { s: "maths", re: /problem|quantitative|\bratios?\b|proportion/i, min: 1, links: [md("Word problems worksheets", "mathwordproblems")] },
  { s: "maths", re: /pattern/i, links: [md("Patterning worksheets", "patterning")] },
  { s: "maths", re: /number line/i, links: [md("Number line worksheets", "numberlineworksheets")] },
  { s: "maths", re: /place value|up to 999|up to 500|101-200|whole numbers? (i|ii|\()|numeration|estimat|rounding/i, min: 2, links: [md("Place value worksheets", "placevalueworksheets")] },
  { s: "maths", re: /count|number|ordinal|before and after|missing|more and less|whole number|factor|multiple/i, links: [md("Number sense worksheets", "numbersense")] },

  /* ---------- English: K12reader (all free, no sign-up) ---------- */
  { s: "english", re: /^Letters? [A-Z]\b|^Letters [A-Z][a-z] |alphabet|[Cc]apital and small|[Mm]atching (capital|letters)|alphabetical/, links: [kr("Alphabet worksheets", "subject/vocabulary/alphabet-worksheets")] },
  { s: "english", re: /letters? (of|writing)|letters: formal|invitation|e-mails|text messages/i, links: [V.letters] },
  { s: "english", re: /telephone/i, links: [V.communication] },
  { s: "english", re: /tracing|handwriting|copying|writing simple words/i, links: [app("Practise in Handwriting", "#trace")] },
  { s: "english", re: /sound|phonic|phonemic|phonolog|cluster|blend|digraph|pronounc|aural|vowel|consonant/i, links: [kr("Phonics worksheets", "subject/vocabulary/phonetics")] },
  { s: "english", re: /homophone/i, links: [kr("Homophones worksheets", "subject/vocabulary/homophone-worksheets")] },
  { s: "english", re: /homograph/i, links: [kr("Homographs worksheets", "subject/vocabulary/homograph-worksheets")] },
  { s: "english", re: /\bpronouns?\b/i, links: [kr("Pronoun worksheets", "subject/grammar/parts-of-speech/pronouns")] },
  { s: "english", re: /\bnouns?\b|plural|naming|ownership|possessive/i, links: [kr("Noun worksheets", "subject/grammar/parts-of-speech/noun-worksheets")] },
  { s: "english", re: /tense|present perfect|\bverbs?\b|actions|auxiliar|modal|commands/i, links: [kr("Verb worksheets", "subject/grammar/parts-of-speech/verb-worksheets")] },
  { s: "english", re: /adjective|comparing with/i, links: [kr("Adjective worksheets", "subject/grammar/parts-of-speech/adjective-worksheets")] },
  { s: "english", re: /adverb/i, links: [kr("Adverb worksheets", "subject/grammar/parts-of-speech/adverbs")] },
  { s: "english", re: /article|introducing self/i, links: [kr("Parts of speech worksheets", "subject/grammar/parts-of-speech")] },
  { s: "english", re: /capital letter|full stop|punctuation|apostrophe|direct and indirect|question tag/i, links: [kr("Punctuation worksheets", "subject/grammar/punctuation"), kr("Capital letters and mechanics worksheets", "subject/grammar/mechanics")] },
  { s: "english", re: /editing|proofread/i, links: [kr("Editing and proofreading worksheets", "subject/composition/editing-and-proofing")] },
  { s: "english", re: /sentence|active and passive|clause|cause and effect with/i, links: [kr("Sentence structure worksheets", "subject/grammar/sentence-structure")] },
  { s: "english", re: /synonym|antonym|word formation/i, links: [kr("Synonyms and antonyms worksheets", "subject/vocabulary/synonyms-antonyms")] },
  { s: "english", re: /dictionary/i, links: [kr("Dictionary skills worksheets", "subject/vocabulary/dictionary-skills")] },
  { s: "english", re: /prefix|suffix/i, links: [kr("Prefix worksheets", "subject/vocabulary/prefix-worksheets"), kr("Suffix worksheets", "subject/vocabulary/suffix-worksheets")] },
  { s: "english", re: /vocabulary|context clue/i, links: [kr("Vocabulary worksheets", "subject/vocabulary")] },
  { s: "english", re: /comprehension|reading for information|main idea|inference|facts? (from|vs)|author/i, min: 2, links: [kr("Reading comprehension worksheets", "subject/reading-skills/reading-comprehension")] },
  { s: "english", re: /paragraph/i, links: [kr("Topic sentence worksheets", "subject/composition/topic-sentences"), kr("Transition words worksheets", "subject/composition/transition-words")] },
  { s: "english", re: /narrative|story|composition|writing|biograph|description|descriptive/i, min: 1, links: [kr("Writing prompts", "subject/composition/prompts")] },
  { s: "english", re: /spell/i, links: [kr("Spelling worksheets", "spelling-worksheets")] },

  /* ---------- Basic Science and My World: videos ---------- */
  { s: "science", re: /digest/i, links: [V.digestive, V.food] },
  { s: "science", re: /circulat|blood/i, links: [V.heart] },
  { s: "science", re: /respirat/i, links: [V.respiratory] },
  { s: "science", re: /skeleta/i, links: [V.bones] },
  { s: "science", re: /teeth/i, links: [V.teeth, V.brushing] },
  { s: "science", re: /mouth/i, links: [V.teeth, V.tongue] },
  { s: "science", re: /hearing|ears/i, links: [V.ear, V.senses] },
  { s: "science", re: /taste|tongue/i, links: [V.tongue, V.senses] },
  { s: "science", re: /sense/i, links: [V.senses] },
  { s: "science", re: /my body|parts of the body|exercise|fitness/i, links: [V.body] },
  { s: "science", re: /solar system/i, links: [V.solar] },
  { s: "science", re: /earth and its movement|day and night|season/i, links: [V.earth] },
  { s: "science", re: /water cycle/i, links: [V.water, V.clouds] },
  { s: "science", re: /weather/i, links: [V.clouds, V.water] },
  { s: "science", re: /climate|conservation|sustainable/i, links: [V.climate, V.resources] },
  { s: "science", re: /\bair\b(?!.*transport)|wind/i, links: [V.atmosphere, V.airPollution] },
  { s: "science", re: /air pollution/i, links: [V.airPollution] },
  { s: "science", re: /pollution/i, links: [V.pollution] },
  { s: "science", re: /waste|recycl|clean surroundings/i, links: [V.recycling, V.pollution] },
  { s: "science", re: /changes? of state|states|matter|melting|water: uses and properties/i, links: [V.matter] },
  { s: "science", re: /magnet/i, links: [V.magnet] },
  { s: "science", re: /electric/i, links: [V.electricity] },
  { s: "science", re: /renewable|sources of energy/i, links: [V.energySources] },
  { s: "science", re: /energy|heat/i, links: [V.energy, V.energySources] },
  { s: "science", re: /force|push|motion|work/i, links: [V.force] },
  { s: "science", re: /machine|tools|lever|pulley|inclined/i, links: [V.machines] },
  { s: "science", re: /reflect|refract/i, links: [V.reflection, V.light] },
  { s: "science", re: /shadow/i, links: [V.shadow, V.light] },
  { s: "science", re: /light|transparent/i, links: [V.light] },
  { s: "science", re: /sound/i, links: [V.sound] },
  { s: "science", re: /soil/i, links: [V.soil] },
  { s: "science", re: /rock|stones/i, links: [V.rocks] },
  { s: "science", re: /natural resources/i, links: [V.resources] },
  { s: "science", re: /living/i, links: [V.living] },
  { s: "science", re: /plant/i, links: [V.plant, V.photosynthesis] },
  { s: "science", re: /life cycle|growth and developmental changes in animals/i, links: [V.butterfly, V.frog] },
  { s: "science", re: /insect/i, links: [V.insects] },
  { s: "science", re: /habitat|environment and living|animal classification/i, links: [V.foodChain] },
  { s: "science", re: /food|fruit/i, links: [V.food, V.vitamins] },
  { s: "science", re: /hygiene|keeping clean|disease/i, links: [V.handwash, V.germs] },
  { s: "science", re: /computer (parts|hardware)|parts of a computer|input and output|storage devices/i, links: [V.computer] },

  { s: "science", re: /internet safety|safe computer|virus/i, links: [V.internetSafety] },
  { s: "science", re: /programming/i, links: [V.sequence, V.programming] },
  { s: "science", re: /colou?r/i, links: [V.colours] },
  { s: "science", re: /communication|sources of information/i, links: [V.communication] },
  { s: "science", re: /road safety|roads/i, links: [V.road] },
  { s: "science", re: /mixture/i, links: [V.mixtures] },
  { s: "science", re: /float|sink/i, links: [V.sinkFloat, V.whyFloat] },
  { s: "science", re: /safety (at|rules)|safety rules/i, links: [V.stranger] },
  { s: "science", re: /animal/i, links: [V.animals, V.foodChain] },
  { s: "science", re: /environment|changes in nature/i, links: [V.recycling, V.pollution] },
  { s: "science", re: /water/i, links: [V.water] },
  { s: "science", re: /material|hard and soft|rough and smooth/i, links: [V.matter] },
  { s: "science", re: /measur/i, links: [md("Measurement worksheets", "measurement")] },
  { s: "science", re: /transport|vehicles/i, links: [V.transport] },

  /* ---------- Social Studies and Good Habits: videos ---------- */
  { s: "social", re: /road safety/i, links: [V.road] },
  { s: "social", re: /child protection/i, links: [V.bodySafety] },
  { s: "social", re: /safety|safe and healthy/i, links: [V.stranger] },
  { s: "social", re: /manners/i, links: [V.manners] },
  { s: "social", re: /communication/i, links: [V.communication] },
  { s: "social", re: /culture|customs|diversity/i, links: [V.culture] },
  { s: "social", re: /leader|followership/i, links: [V.leader] },
  { s: "social", re: /needs and wants|nigerian-made|goods|wages|income/i, links: [V.needs] },
  { s: "social", re: /cooperation|unity|peace|conflict|community/i, links: [V.unity] },
  { s: "social", re: /transport/i, links: [V.transport] },
  { s: "social", re: /national symbols/i, links: [V.symbols] },
  { s: "social", re: /community helpers|occupations/i, links: [V.helpers] },
  { s: "social", re: /honest|good morals|bad morals|integrity|national values/i, links: [V.honesty] },
  { s: "social", re: /first aid/i, links: [V.firstAid] },
  { s: "social", re: /democracy|rights|citizen/i, links: [V.rights] },
  { s: "social", re: /teeth|mouth/i, links: [V.brushing, V.teeth] },
  { s: "social", re: /washing hands|hygiene|cleanliness|illness/i, links: [V.handwash, V.germs] },
  { s: "social", re: /food|fruit|vegetable|nutrient|eating|breakfast/i, links: [V.food, V.vitamins] },
  { s: "social", re: /exercise/i, links: [V.body] },
  { s: "social", re: /waste|environment/i, links: [V.recycling, V.pollution] },
  { s: "social", re: /care of the eyes/i, links: [V.senses] },
];

/** Links for one lesson topic (at most one per kind, at most three in all). */
export function linksFor(level: LevelId, s: SubjectId, topic: string): LearnLink[] {
  const g = levelOf(level)?.g ?? 0;
  const out: LearnLink[] = [];
  for (const r of RULES) {
    if (r.s !== s || !r.re.test(topic)) continue;
    if (r.max !== undefined && g > r.max) continue;
    if (r.min !== undefined && g < r.min) continue;
    for (const l of r.links) if (!out.some((o) => o.url === l.url) && out.length < 3) out.push(l);
    if (out.length >= 2) break;
  }
  return out;
}
