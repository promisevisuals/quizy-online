/**
 * Sounds for the quiz journey in Quizy and King's Bible Quest, driven by the quiz store:
 * entering a land, next question, finishing a land, new badges, streaks and coin rewards.
 * (Right and wrong answers play from the store itself, through playTone.)
 */
import { useEffect } from "react";
import { useQuiz } from "@/lib/quiz/store";
import { play, wantMusic, wireSound } from "@/lib/sound/engine";

export function useQuizSounds() {
  useEffect(() => {
    wireSound();
    wantMusic(true);
    let prev = useQuiz.getState();
    const unsub = useQuiz.subscribe((s) => {
      const p = prev;
      prev = s;
      // A new round starts: entering a new land (or challenge).
      if (s.round && s.round !== p.round && s.round.index === 0 && (!p.round || p.round.items !== s.round.items)) {
        play("newLand");
      } else if (s.round && p.round && s.round.items === p.round.items && s.round.index > p.round.index) {
        play("next");
      }
      if (s.screen !== p.screen) {
        if (s.screen === "break" && s.lastResult) {
          const r = s.lastResult;
          play(r.correct >= r.count ? "bigWin" : "win");
        } else if ((s.screen === "summary" || s.screen === "weekly") && p.screen === "play") {
          play("win");
        } else if (s.screen === "certificate") {
          play("bigWin");
        }
      }
      if (s.badges.length > p.badges.length) {
        // After the win sound has started, so the two don't land on top of each other.
        window.setTimeout(() => play("badge", { restart: true }), s.screen !== p.screen ? 1200 : 300);
      }
      if (s.streak > p.streak && s.streak > 0 && s.streak % 5 === 0) {
        window.setTimeout(() => play("sparkle"), 500);
      }
      if (s.coins > p.coins && s.round === p.round && s.screen === p.screen && s.badges.length === p.badges.length) {
        play("sparkle");
      }
    });
    return () => {
      unsub();
      wantMusic(false);
    };
  }, []);
}
