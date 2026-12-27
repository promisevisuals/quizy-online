/**
 * One codebase, two apps. The build setting VITE_APP_ID picks which one:
 * "quizy" (default) or "kings" (King's Bible Quest). Each Vercel project sets it.
 */
import bibleBlurbs from "@/data/bible-blurbs.json";

export type AppId = "quizy" | "kings" | "school";

function readId(): AppId {
  let raw: unknown;
  try {
    raw = (import.meta as unknown as { env?: Record<string, unknown> }).env?.VITE_APP_ID;
  } catch {
    raw = undefined;
  }
  return raw === "kings" ? "kings" : raw === "school" ? "school" : "quizy";
}

export const APP_ID: AppId = readId();
export const IS_KINGS = APP_ID === "kings";
export const IS_SCHOOL = APP_ID === "school";

type AppConfig = {
  id: AppId;
  name: string;
  tagline: string;
  mark: string;
  icon180: string;
  icon192: string;
  themeColor: string;
  gateLine: string;
  gateNote: string;
  playerLabel: string;
  playerFallback: string;
  trailTitle: string;
  landWord: string;
  landsWord: string;
  banner: string;
  ages: { young: string; old: string; youngNote: string; oldNote: string };
  blurbs: Record<string, string>;
  /** Spelling, labelling and memory games use school content, so the Bible app hides them. */
  learningGames: boolean;
  academy: boolean;
  jungle: boolean;
  shareText: string;
  siteUrl: string;
  fontsHref: string;
  shareMessages: string[];
};

const QUIZY_BLURBS: Record<string, string> = {
  animal: "Lions, bees, whales and how they survive.",
  space: "Planets, stars, rockets and the Moon.",
  ocean: "Reefs, tides and creatures of the deep.",
  number: "Sums, shapes, patterns and puzzles.",
  world: "Countries, capitals, rivers and maps.",
  news: "What is happening in 2026.",
  science: "Forces, light, sound and materials.",
  body: "Your heart, bones, brain and senses.",
  logic: "Riddles and brain teasers.",
  africa: "Stories, kingdoms and cultures.",
  tech: "Computers, coding and inventions.",
  sports: "Football, athletics, tennis and more.",
  spelling: "Hear the word, then spell it.",
};

const CONFIGS: Record<AppId, AppConfig> = {
  quizy: {
    id: "quizy",
    name: "Quizy",
    tagline: "A brighter Africa, one question at a time",
    mark: "/quizy-mark.png",
    icon180: "/icons/quizy-v2-180.png",
    icon192: "/icons/quizy-v2-192.png",
    themeColor: "#1c7a4a",
    gateLine: "The trail is open",
    gateNote: "Setting out… tap to enter",
    playerLabel: "Explorer name",
    playerFallback: "Explorer",
    trailTitle: "The trail",
    landWord: "land",
    landsWord: "lands",
    banner: "/art/table.jpg",
    ages: { young: "Ages 5–7", old: "Ages 8–10", youngNote: "Shorter words and warmer questions.", oldNote: "A fuller trail for older explorers." },
    blurbs: QUIZY_BLURBS,
    learningGames: true,
    academy: true,
    jungle: true,
    shareText: "Quizy – a free learning adventure for kids",
    siteUrl: "https://quizy.promisevisuals.com",
    fontsHref: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Nunito:wght@500;700;800&display=swap",
    shareMessages: [],
  },
  kings: {
    id: "kings",
    name: "King's Bible Quest",
    tagline: "Learn the Word, one question at a time",
    mark: "/kings-mark-v2.png",
    icon180: "/icons/kings-v3-180.png",
    icon192: "/icons/kings-v3-192.png",
    themeColor: "#5aa7de",
    gateLine: "Thy word is a lamp",
    gateNote: "Opening the Book… tap to enter",
    playerLabel: "Your name",
    playerFallback: "Friend",
    trailTitle: "The quest",
    landWord: "section",
    landsWord: "sections",
    banner: "/art/kings/landscape.svg",
    ages: { young: "Kids", old: "Grown-ups", youngNote: "Bible stories for children.", oldNote: "Deeper questions for teens and adults." },
    blurbs: bibleBlurbs as Record<string, string>,
    learningGames: false,
    academy: false,
    jungle: false,
    shareText: "King's Bible Quest – free Bible trivia for kids and grown-ups",
    siteUrl: "https://kings.promisevisuals.com",
    fontsHref: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Cinzel+Decorative:wght@900&family=Lilita+One&family=Andika:wght@400;700&family=Fredoka:wght@400;500;600;700&display=swap",
    shareMessages: [
      "👑📖 Come play King's Bible Quest with me! A free Bible adventure for kids and grown-ups: 20 sections from Creation to Christmas and Easter, with the verse after every answer. 🙏",
      "📜 New: Bible Wonders! Nearly 500 short, solid Bible facts, one corner for children and one for grown-ups, every one with its verse reference. Did you know Esther never mentions God by name? ✨",
      "🔎 Have a Bible question? King's Bible Quest now has Curiosity Corner: ask anything and get a short answer with chapter and verse, checked against trusted sources. Tap for more detail. 📖",
      "🙏 Screen time that builds faith: Bible quizzes, Deeper Waters for the brave, Bible Wonders facts and fun games you unlock by learning. Free for the whole family and Sunday school. 👨‍👩‍👧",
      "🌊 Finished the first 16 sections? Deeper Waters opens: harder questions, an hourglass on every question and 8 out of 10 to pass. Who's ready? ⏳",
    ],
  },
  school: {
    id: "school",
    name: "School at Home",
    tagline: "",
    mark: "/icons/school-brand-v4-192.png",
    icon180: "/icons/school-brand-v4-180.png",
    icon192: "/icons/school-brand-v4-192.png",
    themeColor: "#1cb0f6",
    gateLine: "Welcome home",
    gateNote: "Opening the door… tap to enter",
    playerLabel: "First name",
    playerFallback: "Friend",
    trailTitle: "Lessons",
    landWord: "lesson",
    landsWord: "lessons",
    banner: "",
    ages: { young: "Nursery", old: "Primary", youngNote: "Pre-nursery to Nursery 2.", oldNote: "Year 1 to Year 5." },
    blurbs: QUIZY_BLURBS,
    learningGames: true,
    academy: false,
    jungle: false,
    shareText: "School at Home – free lessons for every week of the school year, Pre-nursery to Year 5",
    siteUrl: "https://school.promisevisuals.com",
    fontsHref: "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800;900&display=swap",
    shareMessages: [
      "🏠📚 Free lessons for every week of the school year! School at Home covers English, Maths, Basic Science and Social Studies from Pre-nursery to Year 5, following the Nigerian curriculum. 🇳🇬",
      "✖️ New on School at Home: the 60-second times-table challenge! Pick a table, beat your best score and win game tickets. My child now asks to practise tables. 😄",
      "🌙 Bedtime stories on School at Home! African folk tales and classic fables that read themselves aloud, with each word lighting up so children follow along and learn to read. 📖",
      "✍️ Little ones can now practise handwriting on School at Home: trace letters and numbers with a finger, hear 'A for apple', and earn stars for neat tracing. ⭐",
      "🧮 School at Home now has a friendly calculator (with a Science mode for squares, roots and powers) and a calendar that teaches children to read the date aloud. 📅",
      "🎓 Finish a term on School at Home and your child gets a printable certificate with their name on it. Plus a weekly report you can send straight to WhatsApp. 🌟",
      "📴 No data? No problem. After one visit, School at Home lessons, stories, times tables and handwriting keep working offline. Free, no ads. 📱",
      "🌍 Wonder World on School at Home: 900+ amazing 'did you know?' facts about animals, space, food, inventions, Africa and Nigeria. My child keeps telling me new facts at dinner! 🤯",
      "👩🏾‍🏫 Parents: 15 minutes a day is all it takes. Pick your child's class, follow the week's lesson, and add more children on the same phone. Free, no ads. Try School at Home today! 📱",
    ],
  },
};

export const APP: AppConfig = CONFIGS[APP_ID];

export function landArtFor(id: string) {
  if (IS_KINGS) return `/art/kings/scenes/${id}.svg`;
  return id === "body" ? "/art/lands/body.svg" : `/art/lands/${id}.jpg`;
}
