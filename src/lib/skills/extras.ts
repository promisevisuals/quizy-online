import type { SkillVideo } from "./types";

/**
 * Extra free links for skill lessons, keyed "track:lessonId".
 * Videos: only free pages that play without sign-up (Oak National Academy, British Council, YouTube).
 * Pictures: a Wikipedia article on the topic (lots of photos, free, no sign-up).
 */
const oak = (title: string, slug: string): SkillVideo => ({
  title,
  id: "",
  by: "Oak National Academy",
  site: "Oak National Academy",
  url: `https://www.thenational.academy/pupils/lessons/${slug}/video`,
});
const OAK_CONFIDENCE = oak("Building confidence in public speaking (posture, breathing, nerves)", "building-confidence-in-public-speaking");
const OAK_AUDIENCE = oak("Speaking to an audience: loud and clear", "speaking-to-an-audience");
const OAK_PRESENT = oak("Delivering a presentation confidently", "delivering-a-presentation-confidently");
const OAK_SPEECH = oak("Delivering a speech to an audience", "delivering-a-speech-to-an-audience");
const ANANSI: SkillVideo = {
  title: "Why Anansi has thin legs (a West African tale)",
  id: "",
  by: "British Council",
  site: "LearnEnglish Kids",
  url: "https://learnenglishkids.britishcouncil.org/listen-watch/short-stories/why-anansi-has-thin-legs",
};
const yt = (title: string, id: string, by: string): SkillVideo => ({ title, id, by });
const INTRO = yt("How to introduce yourself", "JzQnNV-BQFA", "Kids English");
const CONFIDENT = yt("How to speak confidently in class", "EuSYnGFmLFg", "Public speaking for kids");
const MANNERS = yt("Good manners: hello, goodbye, sorry", "ZbSZCBYKfHk", "Smile and Learn");
const TABLE = yt("Table manners for kids", "g1zsp7iy_vg", "Good habits for kids");
const ONLINE = yt("Online safety", "lGINGcaYZaA", "BrainPOP UK");

export const EXTRA_VIDEOS: Record<string, SkillVideo> = {
  "speak:breathe": OAK_CONFIDENCE,
  "speak:baobab": OAK_CONFIDENCE,
  "speak:volume": OAK_AUDIENCE,
  "speak:griot": ANANSI,
  "speak:finish": OAK_SPEECH,
  "speak:intro-self": INTRO,
  "speak:show-tell": OAK_PRESENT,
  "speak:practise": CONFIDENT,
  "charm:goodbye": MANNERS,
  "charm:sorry": MANNERS,
  "charm:right-hand": TABLE,
  "charm:texting": ONLINE,
  "speak:movie-face": yt("Ernie's feelings game: how faces show feelings", "vv94NVl7Als", "Sesame Street"),
  "speak:hands": yt("What to do with your hands when you present", "fpMX-WHv-vY", "Griffith University"),
  "speak:oops": {
    title: "Growth mindset series: the magic of mistakes and the power of yet",
    id: "",
    by: "ClassDojo and Stanford PERTS",
    site: "ClassDojo Big Ideas",
    url: "https://www.classdojo.com/en-gb/bigideas/",
  },
  "speak:disagree": yt("Kid President: how to disagree with people", "ghk-nDJB3Tk", "SoulPancake"),
  "speak:um-busters": yt("Stop saying umm and ahh", "zM0gAd2SjPA", "Speaking coach"),
  "charm:screen-company": {
    title: "Media balance is important (a song: pause for people)",
    id: "",
    by: "Common Sense Education",
    site: "Common Sense Education",
    url: "https://www.commonsense.org/education/videos/media-balance-is-important",
  },
  "charm:visiting": {
    title: "How can you be polite? (please, excuse me, being patient)",
    id: "",
    by: "Scholastic",
    site: "Scholastic Watch & Learn",
    url: "https://watchandlearn.scholastic.com/videos/friendship-and-life-skills/how-can-you-be-polite.html",
  },
  "charm:phone-call": {
    title: "Classic 1965 cartoon: We Learn About the Telephone",
    id: "",
    by: "Internet Archive (public domain)",
    site: "Internet Archive",
    url: "https://archive.org/details/WeLearnA1965",
  },
  "charm:party": {
    title: "Classic 1945 film: Dinner Party (table manners at a birthday party)",
    id: "",
    by: "Internet Archive (Prelinger)",
    site: "Internet Archive",
    url: "https://archive.org/details/DinnerPa1945",
  },
  "charm:introduce": {
    title: "Everyday manners (introducing, speaking politely, respect)",
    id: "",
    by: "Scholastic",
    site: "Scholastic Watch & Learn",
    url: "https://watchandlearn.scholastic.com/videos/friendship-and-life-skills/everyday-manners.html",
  },
  "charm:tidy": {
    title: "One in a million plastic pick-up",
    id: "",
    by: "British Council",
    site: "LearnEnglish Kids",
    url: "https://learnenglishkids.britishcouncil.org/listen-watch/video-zone/one-million-plastic-pick",
  },
  "charm:space": yt("Keep your hands to yourself (personal space)", "8iTPPh1d2j8", "WonderGrove Kids"),
  "charm:good-sport": {
    title: "Be a good sport",
    id: "",
    by: "Scholastic",
    site: "Scholastic Watch & Learn",
    url: "https://watchandlearn.scholastic.com/videos/friendship-and-life-skills/be-a-good-sport.html",
  },
  "charm:turns": {
    title: "Try to be kind (a poem about sharing and turns)",
    id: "",
    by: "British Council",
    site: "LearnEnglish Kids",
    url: "https://learnenglishkids.britishcouncil.org/listen-watch/poems/try-be-kind",
  },
};

/** [what the pictures show, Wikipedia search words] */
export const PICTURES: Record<string, [string, string]> = {
  "speak:pace": ["A metronome: the ticking pace-keeper musicians use", "Metronome"],
  "speak:pause": ["Rests: the 'pauses' written into music", "Rest (music)"],
  "speak:hands": ["Hand gestures from around the world", "Gesture"],
  "speak:smile": ["Smiles, and the science behind them", "Smile"],
  "speak:feet": ["Fidgeting: what wiggly feet look like", "Fidgeting"],
  "speak:movie-face": ["Faces showing different feelings", "Facial expression"],
  "speak:hook": ["Fish hooks: why a speech opener is called a hook", "Fish hook"],
  "speak:three": ["The rule of three in stories and speeches", "Rule of three (writing)"],
  "speak:um-busters": ["Um, er, like: the filler words speakers use", "Speech disfluency"],
  "speak:read-aloud": ["News presenters reading on air", "News presenter"],
  "speak:questions": ["Speakers answering questions at a press conference", "Press conference"],
  "speak:microphone": ["Microphones of every shape", "Microphone"],
  "speak:slides": ["Slide shows, from old projectors to today", "Slide show"],
  "speak:oops": ["Bloopers: famous mistakes on camera", "Blooper"],
  "speak:disagree": ["Debates: disagreeing by the rules", "Debate"],
  "charm:handshake": ["Handshakes through history", "Handshake"],
  "charm:introduce": ["Etiquette: the rules of good manners", "Etiquette"],
  "charm:names": ["Name tags at events", "Name tag"],
  "charm:phones-away": ["Mobile phones and how we use them", "Mobile phone"],
  "charm:thank-cook": ["Chefs at work", "Chef"],
  "charm:party": ["Buffet tables", "Buffet"],
  "charm:queue": ["Queues: waiting in line", "Queue area"],
  "charm:bus": ["Danfo: Lagos's yellow buses", "Danfo"],
  "charm:visiting": ["Hospitality: welcoming guests", "Hospitality"],
  "charm:host": ["Hospitality: welcoming guests", "Hospitality"],
  "charm:gifts": ["Gift wrapping", "Gift wrapping"],
  "charm:quiet-places": ["Libraries: famous quiet places", "Library"],
  "charm:compliments": ["Compliments", "Compliment (gesture)"],
  "charm:turns": ["Turn-taking in conversation", "Turn-taking"],
  "charm:good-sport": ["Sportsmanship: shaking hands after the game", "Sportsmanship"],
  "charm:phone-call": ["Telephones through the years", "Telephone"],
  "charm:video-call": ["Video calls", "Videotelephony"],
  "charm:photos": ["Selfies and photo manners", "Selfie"],
  "charm:screen-company": ["Screen time", "Screen time"],
  "charm:dress": ["Dress codes for different occasions", "Dress code"],
  "charm:on-time": ["Punctuality: being on time", "Punctuality"],
  "speak:movie-face": yt("Ernie's feelings game: how faces show feelings", "vv94NVl7Als", "Sesame Street"),
  "speak:hands": yt("What to do with your hands when you present", "fpMX-WHv-vY", "Griffith University"),
  "speak:oops": {
    title: "Growth mindset series: the magic of mistakes and the power of yet",
    id: "",
    by: "ClassDojo and Stanford PERTS",
    site: "ClassDojo Big Ideas",
    url: "https://www.classdojo.com/en-gb/bigideas/",
  },
  "speak:disagree": yt("Kid President: how to disagree with people", "ghk-nDJB3Tk", "SoulPancake"),
  "speak:um-busters": yt("Stop saying umm and ahh", "zM0gAd2SjPA", "Speaking coach"),
  "charm:screen-company": {
    title: "Media balance is important (a song: pause for people)",
    id: "",
    by: "Common Sense Education",
    site: "Common Sense Education",
    url: "https://www.commonsense.org/education/videos/media-balance-is-important",
  },
  "charm:visiting": {
    title: "How can you be polite? (please, excuse me, being patient)",
    id: "",
    by: "Scholastic",
    site: "Scholastic Watch & Learn",
    url: "https://watchandlearn.scholastic.com/videos/friendship-and-life-skills/how-can-you-be-polite.html",
  },
  "charm:phone-call": {
    title: "Classic 1965 cartoon: We Learn About the Telephone",
    id: "",
    by: "Internet Archive (public domain)",
    site: "Internet Archive",
    url: "https://archive.org/details/WeLearnA1965",
  },
  "charm:party": {
    title: "Classic 1945 film: Dinner Party (table manners at a birthday party)",
    id: "",
    by: "Internet Archive (Prelinger)",
    site: "Internet Archive",
    url: "https://archive.org/details/DinnerPa1945",
  },
  "charm:introduce": {
    title: "Everyday manners (introducing, speaking politely, respect)",
    id: "",
    by: "Scholastic",
    site: "Scholastic Watch & Learn",
    url: "https://watchandlearn.scholastic.com/videos/friendship-and-life-skills/everyday-manners.html",
  },
  "charm:tidy": {
    title: "One in a million plastic pick-up",
    id: "",
    by: "British Council",
    site: "LearnEnglish Kids",
    url: "https://learnenglishkids.britishcouncil.org/listen-watch/video-zone/one-million-plastic-pick",
  },
  "charm:space": ["Personal space: the invisible bubble", "Personal space"],
  "charm:borrow": ["Boomerangs: things that come back", "Boomerang"],
  "charm:tidy": ["Litter, and why it matters", "Litter"],
};

export const pictureUrl = (q: string) =>
  `https://en.m.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}&go=Go`;
