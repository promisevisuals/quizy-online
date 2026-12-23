/** King's Bible Quest: the Bible Stories shelf, the page-by-page reader and the end-of-story celebration. */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, ChevronLeft, ChevronRight, RotateCcw, Square, Volume2, X } from "lucide-react";
import { STORIES, markStoryRead, storiesRead, storyArt, type Story } from "@/lib/kings-stories";
import { speak, stopSpeak } from "@/lib/quiz/logic";

export function KqStories({ onQuiz }: { onQuiz: () => void }) {
  const [open, setOpen] = useState<Story | null>(null);
  const [read, setRead] = useState<Record<string, number>>({});
  useEffect(() => setRead(storiesRead()), [open]);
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
              </span>
            </span>
          </button>
        ))}
        <div className="ks-soon">
          <b>More stories are on the way</b>
          <small>Ruth and Naomi, the Good Samaritan, Zacchaeus, the first Easter, and more rare finds like Elijah and the ravens.</small>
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
  const total = story.pages.length;
  const done = page >= total;
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (to: number) => {
      stopSpeak();
      setTalking(false);
      const next = Math.max(0, Math.min(total, to));
      if (next === total && page < total) markStoryRead(story.id);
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

      {!done && p ? (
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
            <button type="button" className="ks-btn" onClick={onQuiz}>
              Answer questions on it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
