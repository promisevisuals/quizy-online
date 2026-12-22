/** Skill tracks: short themed lessons (not by class) with a quick quiz after each. */
export type SkillQuestion = { q: string; opts: string[]; a: number; why: string };
/** A free video. `id` is a YouTube id; `url` is used instead for other free sites (no sign-up). */
export type SkillVideo = { title: string; id: string; by: string; url?: string; site?: string };
export type SkillLesson = {
  id: string;
  title: string;
  /** One playful line shown on the lesson card. */
  tag: string;
  emoji: string;
  /** Short reading cards, one idea each. */
  cards: { h: string; t: string }[];
  /** A small challenge to do in real life. */
  tryIt: string;
  quiz: SkillQuestion[];
  video?: SkillVideo;
};
export type SkillPart = { id: string; name: string; blurb: string; emoji: string; lessons: SkillLesson[] };
export type SkillTrack = {
  id: "speak" | "charm";
  name: string;
  tagline: string;
  /** What one lesson is called, e.g. "Scene". */
  lessonWord: string;
  /** What one part is called, e.g. "Act". */
  partWord: string;
  emoji: string;
  colors: [string, string];
  parts: SkillPart[];
};

/** Quick builder: [question, options, index of the right answer, why]. */
export const Q = (q: string, opts: string[], a: number, why: string): SkillQuestion => ({ q, opts, a, why });
