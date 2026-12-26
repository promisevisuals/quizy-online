/** King's Bible Quest: the Bible Stories shelf, the page-by-page reader and the end-of-story celebration. */
import { play as playSound } from "@/lib/sound/engine";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, ChevronLeft, ChevronRight, RotateCcw, Square, Volume2, X } from "lucide-react";
import { STORIES, markStoryRead, storiesRead, storyArt, type Story } from "@/lib/kings-stories";
import { STORY_QUIZ } from "@/lib/kings-story-quiz";

const QKEY = "kq-story-quiz";
function quizBest(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(QKEY) || "{}") as Record<string, number>;
  } catch {
    return {};
  }
}
function saveQuizBest(id: string, score: number) {
  try {
    const all = quizBest();
    if (score > (all[id] ?? -1)) all[id] = score;
    localStorage.setItem(QKEY, JSON.stringify(all));
  } catch {
    /* private mode */
  }
}
import { speak, stopSpeak } from "@/lib/quiz/logic";

export function KqStories({ onQuiz }: { onQuiz: () => void }) {
  const [open, setOpen] = useState<Story | null>(null);
  const [read, setRead] = useState<Record<string, number>>({});
  const [best, setBest] = useState<Record<string, number>>({});
  useEffect(() => {
    setRead(storiesRead());
    setBest(quizBest());
  }, [open]);
  return (
    <section className="ks-shelf">
      <header className="ks-shelf-head">
        <h1>Bible Stories</h1>
        <p>Every hero. Every adventure, including rare stories most people have never heard. Read along, or tap “Read to me”.</p>
      </header>
      <div className="ks-cards">
        {STORIES.map((s) => (
          <button key={s.id} type="button" className="ks-card" onClick={() => setOpen(s)}>
            <span className="ks-card-art">
              <img src={storyArt(s.id, s.cover)} alt="" width={1200} height={900} />
              {read[s.id] ? <span className="ks-card-done">Read {read[s.id] === 1 ? "once" : `${read[s.id]} times`}</span> : <span className="ks-card-new">New</span>}
              {s.rare && <span className="ks-card-rare">Rare find</span>}
            </span>
            <span className="ks-card-body">
              <b>{s.title}</b>
              <small>{s.tagline}</small>
              <span className="ks-card-meta">
                <i>{s.theme}</i>
                <span>
                  <BookOpen aria-hidden /> {s.pages.length} pages
                </span>
                <span>Ages {s.ages}</span>
                {best[s.id] != null && (
                  <span className="ks-card-stars" aria-label={`Quiz: ${best[s.id]} of 3`}>
                    {[0, 1, 2].map((i) => (
                      <b key={i} className={i < best[s.id]! ? "is-on" : ""}>★</b>
                    ))}
                  </span>
                )}
              </span>
            </span>
          </button>
        ))}
        <div className="ks-soon">
          <b>More stories are on the way</b>
          <small>Abigail the peacemaker, the widow’s oil that never ran out, brave Jehosheba who hid baby Joash, and more rare finds.</small>
        </div>
      </div>
      {open &&
        createPortal(
          <Reader
            story={open}
            onClose={() => setOpen(null)}
            onQuiz={() => {
              setOpen(null);
              onQuiz();
            }}
          />,
          document.body,
        )}
    </section>
  );
}

function Reader({ story, onClose, onQuiz }: { story: Story; onClose: () => void; onQuiz: () => void }) {
  const [page, setPage] = useState(0); // pages.length = the celebration
  const [talking, setTalking] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const total = story.pages.length;
  const done = page >= total;
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (to: number) => {
      stopSpeak();
      setTalking(false);
      setQuiz(false);
      const next = Math.max(0, Math.min(total, to));
      if (next === total && page < total) {
        markStoryRead(story.id);
        playSound("win");
      } else if (next !== page) playSound("next");
      setPage(next);
    },
    [page, total, story.id],
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(page + 1);
      else if (e.key === "ArrowLeft") go(page - 1);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
      stopSpeak();
    };
  }, [go, page, onClose]);

  // Preload the next picture so turning the page is instant.
  useEffect(() => {
    if (page + 1 < total) new Image().src = storyArt(story.id, page + 2);
  }, [page, total, story.id]);

  const readAloud = () => {
    if (talking) {
      stopSpeak();
      setTalking(false);
      return;
    }
    speak(story.pages[page]!.text);
    setTalking(true);
    const poll = window.setInterval(() => {
      if (!window.speechSynthesis?.speaking) {
        window.clearInterval(poll);
        setTalking(false);
      }
    }, 400);
  };

  const p = story.pages[page];
  return (
    <div
      className={`ks-reader${done ? " is-done" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
      onTouchStart={(e) => (touch.current = e.touches[0]!.clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0]!.clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="ks-top">
        <button type="button" className="ks-round" onClick={onClose} aria-label="Close story">
          <X aria-hidden />
        </button>
        <b className="ks-top-title">{story.title}</b>
        <span className="ks-dots" aria-hidden>
          {story.pages.map((_, i) => (
            <i key={i} className={i < page ? "is-past" : i === page ? "is-now" : ""} />
          ))}
        </span>
      </div>

      {quiz && STORY_QUIZ[story.id] ? (
        <StoryQuiz story={story} onAgain={() => go(0)} onClose={onClose} />
      ) : !done && p ? (
        <div key={page} className="ks-page">
          <div className="ks-art">
            <img src={storyArt(story.id, page + 1)} alt="" width={1200} height={900} />
          </div>
          <div className="ks-text">
            <p>{p.text}</p>
            <small>{p.ref}</small>
            <div className="ks-controls">
              <button type="button" className="ks-round ks-gold" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
                <ChevronLeft aria-hidden />
              </button>
              <button type="button" className={`ks-read${talking ? " is-on" : ""}`} onClick={readAloud}>
                {talking ? <Square aria-hidden /> : <Volume2 aria-hidden />} {talking ? "Stop" : "Read to me"}
              </button>
              <button type="button" className="ks-round ks-gold" onClick={() => go(page + 1)} aria-label={page === total - 1 ? "Finish the story" : "Next page"}>
                <ChevronRight aria-hidden />
              </button>
            </div>
            <span className="ks-count">
              Page {page + 1} of {total}
            </span>
          </div>
        </div>
      ) : (
        <div className="ks-end">
          <span className="ks-confetti" aria-hidden>
            {Array.from({ length: 28 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.18}s`, background: ["#ffc83d", "#e23b4e", "#3b8cff", "#2fcf7a", "#c06bff"][i % 5] }} />
            ))}
          </span>
          <img className="ks-end-art" src={storyArt(story.id, story.cover)} alt="" width={1200} height={900} />
          <h2>You finished the story!</h2>
          <p>{story.ending}</p>
          {story.lessons?.length ? (
            <div className="ks-lessons">
              <b>What we learn</b>
              <ul>
                {story.lessons.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="ks-end-btns">
            <button type="button" className="ks-btn ks-btn-gold" onClick={() => go(0)}>
              <RotateCcw aria-hidden /> Read again
            </button>
            {STORY_QUIZ[story.id] ? (
              <button type="button" className="ks-btn" onClick={() => setQuiz(true)}>
                Answer 3 questions
              </button>
            ) : (
              <button type="button" className="ks-btn" onClick={onQuiz}>
                Answer questions on it
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function shuffled<T>(list: T[]): { item: T; i: number }[] {
  const out = list.map((item, i) => ({ item, i }));
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [out[k], out[j]] = [out[j]!, out[k]!];
  }
  return out;
}

function StoryQuiz({ story, onAgain, onClose }: { story: Story; onAgain: () => void; onClose: () => void }) {
  const qs = STORY_QUIZ[story.id]!;
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const order = useMemo(() => qs.map((q) => shuffled(q.a)), [qs, round]);
  const finished = n >= qs.length;
  useEffect(() => {
    if (!finished) return;
    saveQuizBest(story.id, score);
    playSound(score === qs.length ? "bigWin" : score > 0 ? "win" : "wrong");
  }, [finished, score, story.id, qs.length]);
  if (finished) {
    return (
      <div className="ks-end ks-quiz-end">
        <span className="ks-quiz-stars" aria-label={`${score} of ${qs.length} stars`}>
          {qs.map((_, i) => (
            <b key={i} className={i < score ? "is-on" : ""} style={{ animationDelay: `${0.15 + i * 0.2}s` }}>★</b>
          ))}
        </span>
        <h2>{score === qs.length ? "Perfect!" : score > 0 ? "Well done!" : "Good try!"}</h2>
        <p>
          You got {score} out of {qs.length} right.
        </p>
        <div className="ks-end-btns">
          <button
            type="button"
            className="ks-btn ks-btn-gold"
            onClick={() => {
              setN(0);
              setScore(0);
              setPicked(null);
              setRound((r) => r + 1);
            }}
          >
            <RotateCcw aria-hidden /> Try again
          </button>
          <button type="button" className="ks-btn" onClick={onAgain}>
            Read the story again
          </button>
          <button type="button" className="ks-btn" onClick={onClose}>
            More stories
          </button>
        </div>
      </div>
    );
  }
  const q = qs[n]!;
  const right = picked != null && picked === q.ok;
  return (
    <div className="ks-quiz" key={`${round}-${n}`}>
      <span className="ks-quiz-count">
        Question {n + 1} of {qs.length}
      </span>
      <h2>{q.q}</h2>
      <div className="ks-quiz-opts">
        {order[n]!.map(({ item, i }) => (
          <button
            key={i}
            type="button"
            disabled={picked != null}
            className={picked == null ? "" : i === q.ok ? "is-right" : i === picked ? "is-wrong" : "is-dim"}
            onClick={() => {
              setPicked(i);
              playSound(i === q.ok ? "correct" : "wrong");
              if (i === q.ok) setScore((v) => v + 1);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      {picked != null && (
        <div className={`ks-quiz-feedback ${right ? "is-right" : "is-wrong"}`}>
          <b>{right ? "That’s right!" : "Not quite."}</b>
          {!right && <span>The answer is: {q.a[q.ok]}</span>}
          <button
            type="button"
            className="ks-btn ks-btn-gold"
            onClick={() => {
              setPicked(null);
              if (n + 1 < qs.length) playSound("next");
              setN((v) => v + 1);
            }}
          >
            {n + 1 < qs.length ? "Next question" : "See my stars"}
          </button>
        </div>
      )}
    </div>
  );
}
