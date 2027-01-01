import { create } from "zustand";
import { persist } from "zustand/middleware";
import { pickTitle, type LandPick } from "@/lib/quiz/topics";
import {
  type Age,
  type Difficulty,
  type PlayItem,
  type BreakCard,
  landById,
  lands,
  blockedSentences,
  pickAcademy,
  pickBonus,
  pickDaily,
  pickLandQuestions,
  pickMixed,
  pickWeekly,
  weekKey,
  playTone,
  randomBreak,
  shuffle,
  todayKey,
} from "@/lib/quiz/logic";
import { passMark, ticketsForRound } from "@/lib/quiz/unlocks";

export type Screen =
  | "camp"
  | "map"
  | "play"
  | "break"
  | "shop"
  | "badges"
  | "daily"
  | "weekly"
  | "board"
  | "academy"
  | "bonus"
  | "summary"
  | "certificate"
  | "battle"
  | "command"
  | "snake"
  | "memory"
  | "label"
  | "bricks"
  | "whot"
  | "chopam"
  | "match"
  | "bounce"
  | "wonders"
  | "speak"
  | "charm";

export type RoundMode = "land" | "daily" | "weekly" | "academy" | "battle";

/** The last land round, for the result screen. */
export type LastResult = { landId: string; title: string; correct: number; count: number; season: 1 | 2; ticked: boolean; coins: number; tickets: number };

export type Round = {
  mode: RoundMode;
  landId?: string;
  /** Season 2: the same lands with harder questions; progress is saved under "s2:<land>". */
  season?: 1 | 2;
  title: string;
  items: PlayItem[];
  index: number;
  picks: Array<number | string | null>;
  revealed: boolean;
  correct: number;
  p1Name?: string;
  p2Name?: string;
  p1Score?: number;
  p2Score?: number;
  p1Pick?: number | null;
  phase?: "p1" | "pass" | "p2" | "reveal";
  /** Weekly challenge: when the first question was shown, for the time on the score card */
  startedAt?: number;
};

export type BoardEntry = { name: string; stars: number; coins: number; at: number };

/** The finished weekly challenge for one week, kept for the score card. */
export type WeeklyResult = { week: string; age: Age; correct: number; total: number; seconds: number; at: number };

type State = {
  name: string;
  age: Age;
  difficulty: Difficulty;
  challenge: string;
  coins: number;
  badges: string[];
  totalStars: number;
  landStars: Record<string, number>;
  landCorrect: Record<string, number>;
  landDone: Record<string, boolean>;
  lastResult: LastResult | null;
  /** Which journey map the explorer is on. Season 2 opens once every land is ticked. */
  season: 1 | 2;
  setSeason: (season: 1 | 2) => void;
  bestStreak: number;
  history: Record<string, string[]>;
  dailyDate: string;
  dailyDone: boolean;
  dailyScore: number;
  weekly: WeeklyResult | null;
  board: BoardEntry[];
  voiceOn: boolean;
  role: "" | "explorer" | "owner";
  screen: Screen;
  lives: number;
  hints: number;
  streak: number;
  round: Round | null;
  breakCard: BreakCard | null;
  breakShown: boolean;
  breakAfter: Screen;
  shopForced: boolean;
  bonus: PlayItem | null;
  bonusPick: number | null;
  bonusRevealed: boolean;
  summaryNote: string;
  /** Best scores in the side games (Word Snake, Memory Match). */
  arcadeBest: Record<string, number>;
  /** Game tickets for the fun games, earned by passing land rounds (see unlocks.ts). */
  tickets: number;
  /** A note about tickets just earned, shown once on the next screen. */
  ticketNote: string;
  /** Spend one ticket to start a fun game. Owners play free. Returns false when there is none. */
  spendTicket: () => boolean;
  clearTicketNote: () => void;
  /** Pay coins for a finished side game and remember the best score. */
  arcadeReward: (game: string, score: number, coins: number) => void;
  setName: (name: string) => void;
  setAge: (age: Age) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setChallenge: (challenge: string) => void;
  setRole: (role: "" | "explorer" | "owner") => void;
  toggleVoice: () => void;
  begin: () => void;
  go: (screen: Screen) => void;
  park: (screen?: Screen) => void;
  startLand: (id: string, pick?: LandPick | null) => void;
  answerChoice: (index: number) => void;
  submitSpell: (typed: string) => void;
  useHint: () => void;
  next: () => void;
  buyLife: () => void;
  refillHints: () => void;
  abandon: () => void;
  openBonus: () => void;
  answerBonus: (index: number) => void;
  leaveBonus: () => void;
  revealBreak: () => void;
  continueBreak: () => void;
  startDaily: () => void;
  startWeekly: () => void;
  startAcademy: (subject: string) => void;
  startBattle: (p1: string, p2: string) => void;
  battlePick: (index: number) => void;
  battleAdvance: () => void;
};

/** Season 2 asks harder questions than the level the explorer picked. */
export function seasonTwoLevel(level: Difficulty): Difficulty {
  return level === "easy" || level === "medium" ? "difficult" : "advanced";
}

/** Season 2 is tougher: a land ticks at 8 out of 10. */
export function seasonTwoPass(count: number) {
  return Math.ceil(count * 0.8);
}

/** Season 2 puts a clock on every question. Spelling gets extra time for typing. */
export function seasonTwoSeconds(age: Age, spelling = false) {
  return (age === "young" ? 20 : 15) + (spelling ? 10 : 0);
}

function roundLevel(round: Round, level: Difficulty): Difficulty {
  return round.season === 2 ? seasonTwoLevel(level) : level;
}

/** Season 2 progress lives in landDone/landCorrect under "s2:<land id>", so it syncs like season 1. */
export function seasonTwoKey(id: string) {
  return `s2:${id}`;
}

function unlock(badges: string[], id: string) {
  return badges.includes(id) ? badges : [...badges, id];
}

function remember(history: Record<string, string[]>, key: string, id: string) {
  const prev = history[key] ?? [];
  if (prev.includes(id)) return history;
  return { ...history, [key]: [...prev, id] };
}

function pushBoard(board: BoardEntry[], entry: BoardEntry) {
  const rest = board.filter((row) => row.name.toLowerCase() !== entry.name.toLowerCase());
  return [entry, ...rest].sort((a, b) => b.stars - a.stars || b.coins - a.coins).slice(0, 8);
}

const freshLive = {
  screen: "camp" as Screen,
  lives: 3,
  hints: 3,
  streak: 0,
  round: null as Round | null,
  breakCard: null as BreakCard | null,
  breakShown: false,
  breakAfter: "map" as Screen,
  shopForced: false,
  bonus: null as PlayItem | null,
  bonusPick: null as number | null,
  bonusRevealed: false,
  summaryNote: "",
};

export const useQuiz = create<State>()(
  persist(
    (set, get) => ({
      name: "",
      age: "young",
      difficulty: "easy",
      challenge: "",
      coins: 0,
      badges: [],
      totalStars: 0,
      landStars: {},
      landCorrect: {},
      landDone: {},
      lastResult: null,
      season: 1,
      setSeason: (season) => set({ season }),
      bestStreak: 0,
      history: {},
      dailyDate: "",
      dailyDone: false,
      dailyScore: 0,
      weekly: null,
      board: [],
      voiceOn: true,
      role: "",
      arcadeBest: {},
      tickets: 0,
      ticketNote: "",
      ...freshLive,
      spendTicket: () => {
        const s = get();
        if (s.role === "owner") return true;
        if (s.tickets <= 0) return false;
        set({ tickets: s.tickets - 1 });
        return true;
      },
      clearTicketNote: () => set({ ticketNote: "" }),
      arcadeReward: (game, score, coins) => {
        const s = get();
        const best = Math.max(s.arcadeBest[game] ?? 0, score);
        set({ coins: s.coins + Math.max(0, Math.round(coins)), arcadeBest: { ...s.arcadeBest, [game]: best } });
      },
      setName: (name) => set({ name }),
      setAge: (age) => set({ age }),
      setDifficulty: (difficulty) => set({ difficulty, challenge: difficulty === "advanced" ? get().challenge || "Beast Mode" : "" }),
      setChallenge: (challenge) => set({ challenge, difficulty: "advanced" }),
      setRole: (role) => set({ role }),
      toggleVoice: () => set({ voiceOn: !get().voiceOn }),
      begin: () => {
        const s = get();
        const name = s.name.trim() || "Explorer";
        const today = todayKey();
        const dailyDone = s.dailyDate === today && s.dailyDone;
        if (s.round) {
          set({
            name,
            screen: s.shopForced ? "shop" : "play",
            dailyDone,
            dailyDate: dailyDone ? today : s.dailyDate,
          });
          return;
        }
        set({
          name,
          ...freshLive,
          screen: "map",
          dailyDone,
          dailyDate: dailyDone ? today : s.dailyDate,
        });
      },
      go: (screen) => {
        if (get().shopForced && screen !== "shop" && screen !== "bonus") return;
        set({ screen });
      },
      park: (screen = "map") => {
        if (get().shopForced) return;
        set({
          screen,
          breakCard: null,
          breakShown: false,
          bonus: null,
          bonusPick: null,
          bonusRevealed: false,
        });
      },
      startLand: (id, pick = null) => {
        const land = landById(id);
        if (!land) return;
        const s = get();
        const season = s.season === 2 ? 2 : 1;
        const level = season === 2 ? seasonTwoLevel(s.difficulty) : s.difficulty;
        const key = `${s.name}|${id}|${level}`;
        const items = pickLandQuestions(land, s.age, level, s.history[key] ?? [], blockedSentences(s.history), pick);
        const picked = pickTitle(id, pick);
        if (!items.length) return;
        let history = s.history;
        for (const item of items) history = remember(history, key, item.id);
        set({
          screen: "play",
          shopForced: false,
          history,
          round: {
            mode: "land",
            landId: id,
            season,
            title:
              season === 2
                ? `Season 2 · ${land.name}`
                : s.difficulty === "advanced" && s.challenge
                  ? `${s.challenge} · ${land.name}`
                  : picked
                    ? `${land.name} · ${picked}`
                    : land.name,
            items,
            index: 0,
            picks: items.map(() => null),
            revealed: false,
            correct: 0,
          },
        });
      },
      answerChoice: (index) => {
        const s = get();
        const round = s.round;
        if (!round || round.revealed || round.mode === "battle") return;
        const item = round.items[round.index];
        // index -1 means the Season 2 timer ran out: it counts as a wrong answer.
        if (!item || item.kind !== "choice" || (index !== -1 && item.hidden.includes(index))) return;
        const ok = index === item.a;
        playTone(ok);
        const picks = round.picks.slice();
        picks[round.index] = index;
        let { coins, streak, bestStreak, badges, totalStars, landStars, history, lives } = s;
        if (round.mode === "land" && round.landId) {
          history = remember(history, `${s.name}|${round.landId}|${roundLevel(round, s.difficulty)}`, item.id);
          if (ok) {
            totalStars += 1;
            landStars = { ...landStars, [round.landId]: (landStars[round.landId] ?? 0) + 1 };
            coins += 10;
            streak += 1;
            if (streak === 3) coins += 5;
            if (streak > bestStreak) bestStreak = streak;
            if (streak >= 10) badges = unlock(badges, "streak");
          } else {
            lives = Math.max(0, lives - 1);
            streak = 0;
          }
        }
        const correct = round.correct + (ok ? 1 : 0);
        set({
          coins,
          streak,
          bestStreak,
          badges,
          totalStars,
          landStars,
          history,
          lives,
          round: { ...round, picks, revealed: true, correct },
          shopForced: round.mode === "land" && lives === 0,
          screen: round.mode === "land" && lives === 0 ? "shop" : "play",
        });
      },
      submitSpell: (typed) => {
        const s = get();
        const round = s.round;
        if (!round || round.revealed || !round.landId) return;
        const item = round.items[round.index];
        if (!item || item.kind !== "spell") return;
        const ok = typed.trim().toLowerCase() === item.word.toLowerCase();
        playTone(ok);
        const picks = round.picks.slice();
        picks[round.index] = typed.trim();
        let { coins, streak, bestStreak, badges, totalStars, landStars, history, lives } = s;
        history = remember(history, `${s.name}|${round.landId}|${roundLevel(round, s.difficulty)}`, item.id);
        if (ok) {
          totalStars += 1;
          landStars = { ...landStars, [round.landId]: (landStars[round.landId] ?? 0) + 1 };
          coins += 10;
          streak += 1;
          if (streak === 3) coins += 5;
          if (streak > bestStreak) bestStreak = streak;
          if (streak >= 10) badges = unlock(badges, "streak");
        } else {
          lives = Math.max(0, lives - 1);
          streak = 0;
        }
        set({
          coins,
          streak,
          bestStreak,
          badges,
          totalStars,
          landStars,
          history,
          lives,
          round: { ...round, picks, revealed: true, correct: round.correct + (ok ? 1 : 0) },
          shopForced: lives === 0,
          screen: lives === 0 ? "shop" : "play",
        });
      },
      useHint: () => {
        const s = get();
        const round = s.round;
        if (!round || s.hints <= 0 || round.revealed || round.mode === "weekly") return;
        const item = round.items[round.index];
        if (!item || item.kind !== "choice") return;
        const wrong = item.opts.map((_, i) => i).filter((i) => i !== item.a && !item.hidden.includes(i));
        const hide = shuffle(wrong).slice(0, 2);
        const items = round.items.slice();
        items[round.index] = { ...item, hidden: [...item.hidden, ...hide] };
        set({ hints: s.hints - 1, round: { ...round, items } });
      },
      next: () => {
        const s = get();
        const round = s.round;
        if (!round || !round.revealed) return;
        if (s.lives <= 0 && round.mode === "land") {
          set({ screen: "shop", shopForced: true });
          return;
        }
        if (round.index < round.items.length - 1) {
          set({ round: { ...round, index: round.index + 1, revealed: false } });
          return;
        }
        if (round.mode === "land" && round.landId) {
          const land = landById(round.landId);
          const count = land?.count ?? round.items.length;
          const sessionCorrect = round.correct;
          let badges = unlock(s.badges, "first");
          badges = unlock(badges, round.landId);
          if (sessionCorrect >= Math.ceil(count * 0.8)) badges = unlock(badges, "sharp");
          if (land?.mode === "spelling") badges = unlock(badges, "spell");
          const s2 = round.season === 2;
          const progressKey = s2 ? seasonTwoKey(round.landId) : round.landId;
          // Season 2 ticks a land only at 8/10 or better; season 1 ticks it whenever the round is finished.
          const ticks = !s2 || sessionCorrect >= seasonTwoPass(count);
          const landDone = ticks ? { ...s.landDone, [progressKey]: true } : s.landDone;
          const landCorrect = {
            ...s.landCorrect,
            [progressKey]: Math.max(s.landCorrect[progressKey] ?? 0, sessionCorrect),
          };
          const finishedAll = s2
            ? ticks && !s.landDone[progressKey] && lands.every((l) => landDone[seasonTwoKey(l.id)])
            : lands.every((l) => landDone[l.id]);
          if (finishedAll) badges = unlock(badges, "trail");
          let coins = s.coins + 25;
          if (sessionCorrect >= count) coins += 20;
          const earned = ticketsForRound(sessionCorrect, count);
          const tickets = s.tickets + earned;
          const ticketNote = earned
            ? `You passed with ${sessionCorrect}/${count}! +${earned} game tickets. You have ${tickets}.`
            : `${sessionCorrect}/${count}. Score ${passMark(count)} or more on a land to earn game tickets.`;
          const board = finishedAll
            ? pushBoard(s.board, { name: s.name, stars: s.totalStars, coins, at: Date.now() })
            : s.board;
          const picked = randomBreak(s.history["break|facts"] ?? []);
          set({
            badges,
            landDone,
            landCorrect,
            lastResult: {
              landId: round.landId,
              title: round.title,
              correct: sessionCorrect,
              count,
              season: s2 ? 2 : 1,
              ticked: ticks,
              coins: coins - s.coins,
              tickets: earned,
            },
            coins,
            tickets,
            ticketNote,
            board,
            history: { ...s.history, "break|facts": picked.seen },
            round: null,
            breakCard: picked.card,
            breakShown: false,
            breakAfter: finishedAll ? "certificate" : "map",
            screen: "break",
            shopForced: false,
          });
          return;
        }
        if (round.mode === "daily") {
          const today = todayKey();
          set({
            dailyDone: true,
            dailyDate: today,
            dailyScore: round.correct,
            coins: s.coins + 75,
            badges: unlock(s.badges, "daily"),
            screen: "summary",
            summaryNote: `Daily challenge complete. ${round.correct} of ${round.items.length} correct. 75 coins added.`,
            round: null,
          });
          return;
        }
        if (round.mode === "weekly") {
          const seconds = Math.max(1, Math.round((Date.now() - (round.startedAt ?? Date.now())) / 1000));
          set({
            weekly: { week: weekKey(), age: s.age, correct: round.correct, total: round.items.length, seconds, at: Date.now() },
            coins: s.coins + 50 + round.correct * 5,
            badges: unlock(s.badges, "weekly"),
            screen: "weekly",
            round: null,
          });
          return;
        }
        if (round.mode === "academy") {
          set({
            badges: unlock(s.badges, "scholar"),
            coins: s.coins + 15,
            screen: "summary",
            summaryNote: `${round.title} complete. ${round.correct} of ${round.items.length} correct.`,
            round: null,
          });
        }
      },
      buyLife: () => {
        const s = get();
        if (s.lives >= 3 || s.coins < 10) return;
        const lives = s.lives + 1;
        set({
          coins: s.coins - 10,
          lives,
          shopForced: lives === 0,
          screen: s.shopForced && lives > 0 && s.round ? "play" : "shop",
        });
      },
      refillHints: () => {
        const s = get();
        if (s.hints >= 3 || s.coins < 20) return;
        set({ coins: s.coins - 20, hints: 3 });
      },
      abandon: () =>
        set({
          ...freshLive,
          screen: "map",
          lives: 3,
          hints: 3,
        }),
      openBonus: () => {
        const s = get();
        const bonus = pickBonus(s.age, s.difficulty, blockedSentences(s.history));
        if (!bonus) return;
        set({
          history: remember(s.history, `bonus|${s.name}|${s.difficulty}`, bonus.id),
          screen: "bonus",
          bonus,
          bonusPick: null,
          bonusRevealed: false,
        });
      },
      answerBonus: (index) => {
        const s = get();
        if (!s.bonus || s.bonus.kind !== "choice" || s.bonusRevealed) return;
        const ok = index === s.bonus.a;
        playTone(ok);
        set({
          bonusPick: index,
          bonusRevealed: true,
          lives: ok ? Math.min(3, s.lives + 1) : s.lives,
          coins: ok ? s.coins + 3 : s.coins,
        });
      },
      leaveBonus: () => {
        const s = get();
        if (s.lives > 0 && s.round) set({ screen: "play", shopForced: false, bonus: null });
        else set({ screen: "shop", bonus: null });
      },
      revealBreak: () => set({ breakShown: true, coins: get().breakShown ? get().coins : get().coins + 3 }),
      continueBreak: () => set({ screen: get().breakAfter, breakCard: null }),
      startDaily: () => {
        const s = get();
        const today = todayKey();
        if (s.dailyDate === today && s.dailyDone) {
          set({ screen: "daily" });
          return;
        }
        const items = pickDaily(s.age, s.difficulty, today, blockedSentences(s.history));
        set({
          screen: "play",
          round: {
            mode: "daily",
            title: "Daily challenge",
            items,
            index: 0,
            picks: items.map(() => null),
            revealed: false,
            correct: 0,
          },
        });
      },
      startWeekly: () => {
        const s = get();
        const week = weekKey();
        if (s.weekly?.week === week) {
          set({ screen: "weekly" });
          return;
        }
        if (s.round?.mode === "weekly") {
          set({ screen: "play" });
          return;
        }
        const items = pickWeekly(s.age, week);
        if (!items.length) return;
        set({
          screen: "play",
          round: {
            mode: "weekly",
            title: "Weekly challenge",
            items,
            index: 0,
            picks: items.map(() => null),
            revealed: false,
            correct: 0,
            startedAt: Date.now(),
          },
        });
      },
      startAcademy: (subject) => {
        const s = get();
        const items = pickAcademy(subject, blockedSentences(s.history));
        if (!items.length) return;
        let history = s.history;
        for (const item of items) history = remember(history, `academy|${subject}`, item.id);
        set({
          history,
          screen: "play",
          round: {
            mode: "academy",
            title: subject,
            items,
            index: 0,
            picks: items.map(() => null),
            revealed: false,
            correct: 0,
          },
        });
      },
      startBattle: (p1, p2) => {
        const s = get();
        const items = pickMixed(s.age, s.difficulty, 6, undefined, blockedSentences(s.history));
        set({
          screen: "play",
          round: {
            mode: "battle",
            title: "Pass and play",
            items,
            index: 0,
            picks: items.map(() => null),
            revealed: false,
            correct: 0,
            p1Name: p1.trim() || "Player 1",
            p2Name: p2.trim() || "Player 2",
            p1Score: 0,
            p2Score: 0,
            p1Pick: null,
            phase: "p1",
          },
        });
      },
      battlePick: (index) => {
        const round = get().round;
        if (!round || round.mode !== "battle" || round.phase === "pass" || round.phase === "reveal") return;
        const item = round.items[round.index];
        if (!item || item.kind !== "choice") return;
        if (round.phase === "p1") {
          set({ round: { ...round, p1Pick: index, phase: "pass" } });
          return;
        }
        const p1ok = round.p1Pick === item.a;
        const p2ok = index === item.a;
        playTone(p2ok || p1ok);
        set({
          round: {
            ...round,
            picks: round.picks.map((p, i) => (i === round.index ? index : p)),
            phase: "reveal",
            p1Score: (round.p1Score ?? 0) + (p1ok ? 1 : 0),
            p2Score: (round.p2Score ?? 0) + (p2ok ? 1 : 0),
            revealed: true,
          },
        });
      },
      battleAdvance: () => {
        const s = get();
        const round = s.round;
        if (!round || round.mode !== "battle") return;
        if (round.phase === "pass") {
          set({ round: { ...round, phase: "p2" } });
          return;
        }
        if (round.phase !== "reveal") return;
        if (round.index < round.items.length - 1) {
          set({
            round: {
              ...round,
              index: round.index + 1,
              revealed: false,
              phase: "p1",
              p1Pick: null,
            },
          });
          return;
        }
        const p1 = round.p1Score ?? 0;
        const p2 = round.p2Score ?? 0;
        const winner = p1 === p2 ? "It's a draw" : p1 > p2 ? round.p1Name : round.p2Name;
        const badges = p1 !== p2 ? unlock(s.badges, "duel") : s.badges;
        set({
          badges,
          coins: s.coins + 10,
          round: null,
          screen: "summary",
          summaryNote: `${winner}. ${round.p1Name} ${p1} — ${round.p2Name} ${p2}.`,
        });
      },
    }),
    {
      name: "quizy-expedition",
      skipHydration: true,
      partialize: (s) => ({
        name: s.name,
        age: s.age,
        difficulty: s.difficulty,
        challenge: s.challenge,
        coins: s.coins,
        badges: s.badges,
        totalStars: s.totalStars,
        landStars: s.landStars,
        landCorrect: s.landCorrect,
        landDone: s.landDone,
        season: s.season,
        bestStreak: s.bestStreak,
        history: s.history,
        dailyDate: s.dailyDate,
        dailyDone: s.dailyDone,
        dailyScore: s.dailyScore,
        weekly: s.weekly,
        board: s.board,
        voiceOn: s.voiceOn,
        screen: s.screen,
        lives: s.lives,
        hints: s.hints,
        streak: s.streak,
        round: s.round,
        shopForced: s.shopForced,
        bonus: s.bonus,
        bonusPick: s.bonusPick,
        bonusRevealed: s.bonusRevealed,
        breakCard: s.breakCard,
        breakShown: s.breakShown,
        breakAfter: s.breakAfter,
        arcadeBest: s.arcadeBest,
        tickets: s.tickets,
        ticketNote: s.ticketNote,
        savedAt: Date.now(),
      }),
    },
  ),
);
