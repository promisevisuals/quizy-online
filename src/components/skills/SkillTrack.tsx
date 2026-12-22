import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { EXTRA_VIDEOS, PICTURES, pictureUrl } from "@/lib/skills/extras";
import type { SkillLesson, SkillTrack as Track } from "@/lib/skills/types";

type Progress = Record<string, number>;
const load = (key: string): Progress => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") as Progress;
  } catch {
    return {};
  }
};

/** The same mixed-up order of answers every time for a question (so the right one isn't always first). */
function orderFor(seed: string, n: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return idx;
}

function say(text: string) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    s.speak(u);
  } catch {
    /* speech not available */
  }
}

/**
 * A skill track (Speak Up Stage or Charm School): parts with short lessons, each with reading cards,
 * a real-life challenge, a video link and a 3-question quiz. Progress is kept on this device.
 */
export function SkillTrack({ track, onBack, storageKey, onEarn }: { track: Track; onBack: () => void; storageKey: string; onEarn?: (firstTime: boolean, score: number) => void }) {
  const key = `${storageKey}:${track.id}`;
  const [progress, setProgress] = useState<Progress>(() => load(key));
  const [open, setOpen] = useState<string | null>(null);
  const all = useMemo(() => track.parts.flatMap((p) => p.lessons.map((l) => ({ ...l, part: p }))), [track]);
  const done = all.filter((l) => progress[l.id] !== undefined).length;
  const lessonIndex = open ? all.findIndex((l) => l.id === open) : -1;
  const style = { "--sk-a": track.colors[0], "--sk-b": track.colors[1] } as CSSProperties;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => window.speechSynthesis?.cancel();
  }, [open]);

  const save = (id: string, score: number) => {
    const first = progress[id] === undefined;
    const next = { ...progress, [id]: Math.max(score, progress[id] ?? 0) };
    setProgress(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage full */
    }
    onEarn?.(first, score);
  };

  if (lessonIndex >= 0) {
    const l = all[lessonIndex]!;
    return (
      <div className="sk-root" style={style}>
        <Lesson
          track={track}
          lesson={l}
          number={lessonIndex + 1}
          partName={l.part.name}
          best={progress[l.id]}
          onBack={() => setOpen(null)}
          onDone={(score) => save(l.id, score)}
          onNext={lessonIndex + 1 < all.length ? () => setOpen(all[lessonIndex + 1]!.id) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="sk-root" style={style}>
      <header className="sk-top">
        <button type="button" className="sk-back" onClick={onBack} aria-label="Back">
          ←
        </button>
        <div>
          <p className="sk-kicker">{track.emoji} {track.name}</p>
          <h1>{track.tagline}</h1>
        </div>
      </header>
      <div className="sk-meter" aria-label={`${done} of ${all.length} done`}>
        <i style={{ width: `${Math.round((done / all.length) * 100)}%` }} />
        <span>
          {done} of {all.length} {track.lessonWord.toLowerCase()}s done
        </span>
      </div>
      {done === all.length && <p className="sk-grad">🎓 You've finished every {track.lessonWord.toLowerCase()}! You're a {track.id === "speak" ? "Star Speaker" : "Charm Champion"}.</p>}
      {track.parts.map((p, pi) => {
        const pDone = p.lessons.filter((l) => progress[l.id] !== undefined).length;
        return (
          <section key={p.id} className="sk-part">
            <div className="sk-part-head">
              <span className="sk-part-emoji" aria-hidden>
                {p.emoji}
              </span>
              <div>
                <p className="sk-part-k">
                  {track.partWord} {pi + 1} · {pDone}/{p.lessons.length}
                </p>
                <h2>{p.name}</h2>
                <p className="sk-part-blurb">{p.blurb}</p>
              </div>
            </div>
            <div className="sk-grid">
              {p.lessons.map((l) => {
                const n = all.findIndex((x) => x.id === l.id) + 1;
                const best = progress[l.id];
                return (
                  <button key={l.id} type="button" className={`sk-card${best !== undefined ? " is-done" : ""}`} onClick={() => setOpen(l.id)}>
                    <span className="sk-card-n">
                      {track.lessonWord} {n}
                    </span>
                    <span className="sk-card-emoji" aria-hidden>
                      {l.emoji}
                    </span>
                    <b>{l.title}</b>
                    <small>{l.tag}</small>
                    {best !== undefined && <em aria-label={`${best} of 3 stars`}>{"★".repeat(best)}{"☆".repeat(3 - best)}</em>}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Lesson({ track, lesson, number, partName, best, onBack, onDone, onNext }: { track: Track; lesson: SkillLesson; number: number; partName: string; best?: number; onBack: () => void; onDone: (score: number) => void; onNext?: () => void }) {
  const [stage, setStage] = useState<"read" | "quiz" | "done">("read");
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = lesson.quiz[qi];
  const readAll = () => say([lesson.title, ...lesson.cards.map((c) => `${c.h}. ${c.t}`), `Try it: ${lesson.tryIt}`].join(". "));

  const choose = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    if (i === q!.a) setScore((s) => s + 1);
  };
  const next = () => {
    if (qi + 1 < lesson.quiz.length) {
      setQi(qi + 1);
      setPick(null);
    } else {
      setStage("done");
      onDone(score);
    }
  };

  return (
    <article className="sk-lesson">
      <header className="sk-top">
        <button type="button" className="sk-back" onClick={onBack} aria-label="Back to all lessons">
          ←
        </button>
        <div>
          <p className="sk-kicker">
            {track.lessonWord} {number} · {partName}
          </p>
          <h1>
            <span aria-hidden>{lesson.emoji}</span> {lesson.title}
          </h1>
        </div>
      </header>

      {stage === "read" && (
        <>
          <p className="sk-tag">{lesson.tag}</p>
          <button type="button" className="sk-say" onClick={readAll}>
            🔊 Read it to me
          </button>
          <div className="sk-cards">
            {lesson.cards.map((c, i) => (
              <div key={c.h} className="sk-read">
                <span className="sk-read-n">{i + 1}</span>
                <h3>{c.h}</h3>
                <p>{c.t}</p>
              </div>
            ))}
          </div>
          <div className="sk-try">
            <h3>🎯 Try it</h3>
            <p>{lesson.tryIt}</p>
          </div>
          {(() => {
            const vid = lesson.video ?? EXTRA_VIDEOS[`${track.id}:${lesson.id}`];
            const pic = PICTURES[`${track.id}:${lesson.id}`];
            return (
              <>
                {vid && (
                  <a className="sk-video" href={vid.url ?? `https://www.youtube.com/watch?v=${vid.id}`} target="_blank" rel="noreferrer">
                    <span aria-hidden>▶️</span>
                    <b>{vid.title}</b>
                    <small>{vid.url ? `${vid.site ?? vid.by} · free, no sign-up` : `YouTube · ${vid.by}`} · watch with a grown-up</small>
                  </a>
                )}
                {pic && (
                  <a className="sk-video" href={pictureUrl(pic[1])} target="_blank" rel="noreferrer">
                    <span aria-hidden>📷</span>
                    <b>See pictures: {pic[0]}</b>
                    <small>Wikipedia · free, no sign-up</small>
                  </a>
                )}
              </>
            );
          })()}
          <button type="button" className="sk-go" onClick={() => setStage("quiz")}>
            {best !== undefined ? "Take the quiz again" : "I'm ready: quiz me!"}
          </button>
        </>
      )}

      {stage === "quiz" && q && (
        <div className="sk-quiz">
          <p className="sk-qn">
            Question {qi + 1} of {lesson.quiz.length}
          </p>
          <h2>{q.q}</h2>
          <div className="sk-opts">
            {orderFor(q.q, q.opts.length).map((i) => ({ o: q.opts[i]!, i })).map(({ o, i }) => (
              <button
                key={o}
                type="button"
                className={pick === null ? "" : i === q.a ? "is-right" : i === pick ? "is-wrong" : "is-dim"}
                onClick={() => choose(i)}
                disabled={pick !== null}
              >
                {o}
              </button>
            ))}
          </div>
          {pick !== null && (
            <div className={`sk-why${pick === q.a ? " is-right" : ""}`} role="status">
              <b>{pick === q.a ? "Yes! 🎉" : "Not quite."}</b> {q.why}
            </div>
          )}
          {pick !== null && (
            <button type="button" className="sk-go" onClick={next}>
              {qi + 1 < lesson.quiz.length ? "Next question" : "See my stars"}
            </button>
          )}
        </div>
      )}

      {stage === "done" && (
        <div className="sk-done">
          <p className="sk-stars">{"⭐".repeat(score)}{"☆".repeat(lesson.quiz.length - score)}</p>
          <h2>{score === lesson.quiz.length ? "Perfect!" : score >= 2 ? "Great job!" : "Good try!"}</h2>
          <p>
            You got {score} of {lesson.quiz.length}. Don't forget your challenge: {lesson.tryIt}
          </p>
          <div className="sk-done-actions">
            <button type="button" className="sk-ghost" onClick={() => { setStage("read"); setQi(0); setPick(null); setScore(0); }}>
              Read again
            </button>
            {onNext ? (
              <button type="button" className="sk-go" onClick={onNext}>
                Next {track.lessonWord.toLowerCase()} →
              </button>
            ) : (
              <button type="button" className="sk-go" onClick={onBack}>
                Back to all
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
