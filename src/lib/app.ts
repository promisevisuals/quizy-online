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
    icon180: "/icons/quizy-180.png",
    icon192: "/icons/quizy-192.png",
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
    mark: "/kings-mark.png",
    icon180: "/icons/kings-180.png",
    icon192: "/icons/kings-192.png",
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
    fontsHref: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Fredoka:wght@400;500;600;700&display=swap",
    shareMessages: [
      "👑📖 Come play King's Bible Quest with me! It's a free Bible quiz for kids and grown-ups. Walk a road of 20 sections, from Creation to Christmas and Easter, each with a classic painting by artists like Rembrandt and Raphael. 🙌",
      "✨ How well do you know your Bible? King's Bible Quest gives you 10 questions per section, with the verse or story after every answer. Kids and grown-ups each get their own questions. Come and beat my score! 🏆",
      "🌊 Finished the first 16 sections? King's Bible Quest opens Deeper Waters: harder questions, an hourglass on every question, and 8 out of 10 to pass. Who's ready? ⏳",
      "🙏 Screen time that builds faith! King's Bible Quest is a free Bible quiz for the whole family and Sunday school: Noah, Moses, David, Jesus' miracles, Paul's journeys and more. No ads. 💛",
      "🎄✝️ Christmas and Easter are here in King's Bible Quest! Play the Christmas Story and the Easter Story, plus Bible Families (who married whom?) and Why, When & Where. Free for the whole family. 🙏",
      "🎮 Learn the Word and play! Score 7 out of 10 in King's Bible Quest to win game tickets for Brick Drop, WHOT!, Dannyland and Bouncy Ball. Daily Manna and a weekly challenge too. 📖",
    ],
  },
  school: {
    id: "school",
    name: "School at Home",
    tagline: "A little learning every day",
    mark: "/icons/school-192.png",
    icon180: "/icons/school-180.png",
    icon192: "/icons/school-192.png",
    themeColor: "#5B5FD6",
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
    fontsHref: "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Fredoka:wght@500;600;700&display=swap",
    shareMessages: [
      "🏠📚 Schools are on break, but learning doesn't have to stop! School at Home has free lessons for every week of the term (English, Maths, Basic Science and Social Studies) from Pre-nursery to Year 5. A little learning every day, then play time. 🎈",
      "🗳️🌙 With the elections, Ramadan, Easter and Sallah, our children will be home for weeks. School at Home keeps them learning: short daily lessons that follow the Nigerian curriculum, week by week. Free, no ads. 💛",
      "🗣️ Does your child struggle to read or pronounce words? On School at Home every question can be read aloud, any word can be tapped to hear it, and the “Say it right” corner helps them practise. Free for every child. ⭐",
      "🎟️ My child earns game tickets by finishing lessons on School at Home, so the games come after the learning! Pre-nursery to Year 5, all three terms. Try it with your little ones. 🌟",
      "👩🏾‍🏫 Parents, here's something useful for the holidays: School at Home. Pick your child's class and follow the lessons week by week, First, Second and Third term. Fifteen minutes a day makes a big difference. 📖",
    ],
  },
};

export const APP: AppConfig = CONFIGS[APP_ID];

export function landArtFor(id: string) {
  if (IS_KINGS) return `/art/kings/scenes/${id}.svg`;
  return id === "body" ? "/art/lands/body.svg" : `/art/lands/${id}.jpg`;
}
