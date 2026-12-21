/**
 * Wonder World: a separate, immersive "Did you know?" world.
 * Pick a world of facts, then flip through one short fact at a time.
 * Shared by Quizy, School at Home and King's Bible Quest (with a children / grown-ups switch).
 */
import { WONDER_ARTICLES } from "@/lib/quiz/wonderLinks";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, Shuffle, Star, Volume2, Share2, LayoutGrid, ExternalLink } from "lucide-react";
import { askCuriosity } from "@/components/quiz/CuriosityCorner";
import { BIBLE_ADULTS, BIBLE_KIDS, WORLD_PACKS, countFacts, type Fact, type Pack } from "@/lib/quiz/wonders";
import { APP, IS_KINGS } from "@/lib/app";

type Audience = { id: string; label: string; packs: Pack[] };
type Deck = { title: string; tone: string; emoji: string; facts: (Fact & { pack: Pack })[] };

const load = (key: string): Record<string, 1> => {
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as Record<string, 1>;
  } catch {
    return {};
  }
};
const save = (key: string, v: Record<string, 1>) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private browsing can block storage */
  }
};

const HOST = APP.siteUrl.replace(/^https?:\/\//, "");

/** Warm messages to send with a shared fact. A different one is picked each time. */
function shareMessage(f: Fact, link: string) {
  const fact = f.t;
  const ref = f.r ? ` (${f.r})` : "";
  const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]!;
  if (IS_KINGS)
    return pick([
      `📜 Did you know? ${fact}${ref}\n\nI found this on King's Bible Quest: short, solid Bible facts for children and grown-ups. Come and see 👉 ${link}`,
      `✨ A little Bible treasure for you today: ${fact}${ref}\n\nThere are hundreds more Bible Wonders waiting, free, on King's Bible Quest 👉 ${link}`,
      `🙏 This blessed me today: ${fact}${ref}\n\nDiscover more Bible Wonders with your family on King's Bible Quest 👉 ${link}`,
      `📖 Bible fact of the day: ${fact}${ref}\n\nFrom King's Bible Quest, where children and grown-ups learn the Bible together 👉 ${link}`,
    ]);
  if (APP.name === "School at Home")
    return pick([
      `🏠📚 Did you know? ${fact}\n\nMy child learned this today on School at Home: free weekly lessons, plus a Wonder World of 900+ amazing facts 👉 ${link}`,
      `✨ Today's wow fact: ${fact}\n\nShared from School at Home's Wonder World. Free for every child, on any phone 👉 ${link}`,
      `🤯 Did you know this? ${fact}\n\nThere are hundreds more amazing facts for curious minds on School at Home 👉 ${link}`,
      `🌍 Something to share at dinner tonight: ${fact}\n\nFound on School at Home, where learning feels like an adventure 👉 ${link}`,
    ]);
  return pick([
    `🤯 Did you know? ${fact}\n\nI just discovered this in Quizy's Wonder World. Hundreds more amazing facts for curious kids, free 👉 ${link}`,
    `✨ Fun fact for you: ${fact}\n\nFound it on Quizy, the free learning adventure for kids. Come and explore 👉 ${link}`,
    `🧠 Bet you didn't know this! ${fact}\n\n900+ more wonders are waiting for you on Quizy 👉 ${link}`,
    `🌟 Wow of the day: ${fact}\n\nShared from Quizy's Wonder World: animals, space, inventions and more 👉 ${link}`,
  ]);
}

/** Wonder World set up for whichever app this is. */
export function wonderSetup() {
  if (IS_KINGS)
    return {
      title: "Bible Wonders",
      tagline: "Short, solid facts about the Bible: its people, places, words and how it came to us.",
      audiences: [
        { id: "kids", label: "Children", packs: BIBLE_KIDS },
        { id: "adults", label: "Grown-ups", packs: BIBLE_ADULTS },
      ],
      storageKey: "kings-wonders",
    };
  return {
    title: "Wonder World",
    tagline: "Did you know? Hundreds of amazing facts about animals, space, food, inventions, Africa and more.",
    audiences: [{ id: "all", label: "All", packs: WORLD_PACKS }],
    storageKey: APP.name === "School at Home" ? "school-wonders" : "quizy-wonders",
  };
}

/** Opens Wonder World on its own when someone arrives from a shared fact link. */
export function WonderLink() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("wonder")) setOpen(true);
  }, []);
  if (!open) return null;
  return <WonderWorld {...wonderSetup()} onBack={() => setOpen(false)} />;
}

function shuffled<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function WonderWorld({
  title = "Wonder World",
  tagline = "Did you know? Amazing facts from every corner of the world.",
  audiences,
  storageKey,
  onBack,
}: {
  title?: string;
  tagline?: string;
  audiences: Audience[];
  storageKey: string;
  onBack: () => void;
}) {
  // A shared link (?wonder=<fact id>) opens straight on that fact.
  const [linked] = useState(() => {
    if (typeof window === "undefined") return null;
    const id = new URLSearchParams(window.location.search).get("wonder");
    if (!id) return null;
    for (const a of audiences)
      for (const p of a.packs) {
        const at = p.facts.findIndex((f) => f.id === id);
        if (at >= 0) return { aud: a.id, pack: p, at };
      }
    return null;
  });
  const [aud, setAud] = useState(linked?.aud ?? audiences[0]!.id);
  const packs = (audiences.find((a) => a.id === aud) ?? audiences[0]!).packs;
  const [seen, setSeen] = useState<Record<string, 1>>(() => (typeof window === "undefined" ? {} : load(`${storageKey}:seen`)));
  const [wows, setWows] = useState<Record<string, 1>>(() => (typeof window === "undefined" ? {} : load(`${storageKey}:wows`)));
  const [deck, setDeck] = useState<Deck | null>(() =>
    linked ? { title: linked.pack.name, tone: linked.pack.tone, emoji: linked.pack.emoji, facts: linked.pack.facts.map((f) => ({ ...f, pack: linked.pack })) } : null,
  );
  const [i, setI] = useState(linked?.at ?? 0);
  useEffect(() => {
    // Tidy the address bar once a shared fact has been opened.
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("wonder")) {
        url.searchParams.delete("wonder");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
    } catch {
      /* ignore */
    }
  }, []);
  const [toast, setToast] = useState("");
  const total = useMemo(() => countFacts(packs), [packs]);
  const seenHere = useMemo(() => packs.reduce((n, p) => n + p.facts.filter((f) => seen[f.id]).length, 0), [packs, seen]);
  const all = useMemo(() => packs.flatMap((p) => p.facts.map((f) => ({ ...f, pack: p }))), [packs]);
  const wowList = all.filter((f) => wows[f.id]);
  const fact = deck ? deck.facts[i] : undefined;
  const touch = useRef<number | null>(null);

  useEffect(() => {
    if (!fact || seen[fact.id]) return;
    const next = { ...seen, [fact.id]: 1 as const };
    setSeen(next);
    save(`${storageKey}:seen`, next);
  }, [fact, seen, storageKey]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* no speech */
      }
    };
  }, [deck]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!deck) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Escape") setDeck(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function open(p: Pack) {
    // Start at the first fact this person hasn't seen yet.
    const first = Math.max(0, p.facts.findIndex((f) => !seen[f.id]));
    setDeck({ title: p.name, tone: p.tone, emoji: p.emoji, facts: p.facts.map((f) => ({ ...f, pack: p })) });
    setI(first);
  }
  function surprise() {
    const unseen = all.filter((f) => !seen[f.id]);
    setDeck({ title: "Surprise me", tone: "rainbow", emoji: "✨", facts: shuffled(unseen.length > 5 ? unseen : all) });
    setI(0);
  }
  function openWows() {
    if (!wowList.length) {
      flash("Tap ⭐ on any fact to keep it here.");
      return;
    }
    setDeck({ title: "My wows", tone: "gold", emoji: "⭐", facts: wowList });
    setI(0);
  }
  function step(d: number) {
    if (!deck) return;
    setI((x) => (x + d + deck.facts.length) % deck.facts.length);
  }
  function flash(t: string) {
    setToast(t);
    window.setTimeout(() => setToast(""), 2200);
  }
  function toggleWow() {
    if (!fact) return;
    const next = { ...wows };
    if (next[fact.id]) delete next[fact.id];
    else next[fact.id] = 1;
    setWows(next);
    save(`${storageKey}:wows`, next);
    if (next[fact.id]) flash("Saved to My wows ⭐");
  }
  function speak() {
    if (!fact) return;
    try {
      const s = window.speechSynthesis;
      s.cancel();
      const u = new SpeechSynthesisUtterance(`Did you know? ${fact.t}${fact.r ? ` ${fact.r}.` : ""}`);
      u.rate = 0.92;
      s.speak(u);
    } catch {
      flash("Reading aloud isn't available on this device.");
    }
  }
  async function share() {
    if (!fact) return;
    const link = `${APP.siteUrl}/?wonder=${encodeURIComponent(fact.id)}`;
    const text = shareMessage(fact, link);
    try {
      if (navigator.share) await navigator.share({ title: `Did you know? · ${APP.name}`, text });
      else {
        await navigator.clipboard.writeText(text);
        flash("Copied. Paste it anywhere to share.");
      }
    } catch {
      /* cancelled */
    }
  }

  const view = (
    <div className={`ww ww-tone-${deck ? deck.tone : "night"}`} role="region" aria-label={title}>
      <div className="ww-sky" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <header className="ww-top">
        <button type="button" className="ww-round" onClick={() => (deck ? setDeck(null) : onBack())} aria-label={deck ? "Back to all worlds" : "Leave Wonder World"}>
          {deck ? <LayoutGrid aria-hidden /> : <ArrowLeft aria-hidden />}
        </button>
        <div className="ww-head">
          <p className="ww-kicker">Did you know?</p>
          <h1>{deck ? deck.title : title}</h1>
        </div>
        <span className="ww-count" aria-label={`${seenHere} of ${total} facts discovered`}>
          <b>{seenHere}</b>/{total}
        </span>
      </header>

      {!deck ? (
        <main className="ww-home">
          <p className="ww-tagline">{tagline}</p>
          {audiences.length > 1 && (
            <div className="ww-aud" role="tablist" aria-label="Who is reading">
              {audiences.map((a) => (
                <button key={a.id} type="button" role="tab" aria-selected={a.id === aud} className={a.id === aud ? "is-on" : ""} onClick={() => setAud(a.id)}>
                  {a.label}
                </button>
              ))}
            </div>
          )}
          <div className="ww-actions">
            <button type="button" className="ww-surprise" onClick={surprise}>
              <Shuffle aria-hidden /> Surprise me
            </button>
            <button type="button" className="ww-wows" onClick={openWows}>
              <Star aria-hidden /> My wows <b>{wowList.length}</b>
            </button>
          </div>
          <p className="ww-brand-line">
            {APP.name} · {HOST}
          </p>
          <div className="ww-grid">
            {packs.map((p) => {
              const got = p.facts.filter((f) => seen[f.id]).length;
              const pct = Math.round((got / p.facts.length) * 100);
              return (
                <button key={p.id} type="button" className={`ww-world ww-tone-${p.tone}`} onClick={() => open(p)}>
                  <span className="ww-world-emoji" aria-hidden>
                    {p.emoji}
                  </span>
                  <b>{p.name}</b>
                  <small>{p.blurb}</small>
                  <span className="ww-world-bar" aria-label={`${got} of ${p.facts.length} seen`}>
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <em>{got === p.facts.length ? "All discovered ✓" : `${p.facts.length - got} new facts`}</em>
                </button>
              );
            })}
          </div>
        </main>
      ) : fact ? (
        <main
          className="ww-deck"
          onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            const start = touch.current;
            const end = e.changedTouches[0]?.clientX;
            touch.current = null;
            if (start == null || end == null || Math.abs(end - start) < 50) return;
            step(end < start ? 1 : -1);
          }}
        >
          <article key={`${deck.title}-${fact.id}`} className={`ww-card ww-tone-${fact.pack.tone}`} aria-live="polite">
            <span className="ww-card-chip">
              {fact.pack.emoji} {fact.pack.name}
            </span>
            <span className="ww-card-emoji" aria-hidden>
              {fact.e}
            </span>
            <p className="ww-card-dyk">Did you know?</p>
            <p className="ww-card-text">{fact.t}</p>
            {fact.r && <p className="ww-card-ref">{fact.r}</p>}
            <span className="ww-card-brand" aria-hidden>
              {APP.name} · {HOST}
            </span>
          </article>
          <MoreAbout id={fact.id} packId={fact.pack.id} r={fact.r} />
          <p className="ww-pos">
            {i + 1} of {deck.facts.length}
            <span className="ww-swipe"> · swipe or tap the arrows</span>
          </p>
          <nav className="ww-controls" aria-label="Fact controls">
            <button type="button" className="ww-round is-big" onClick={() => step(-1)} aria-label="Previous fact">
              <ChevronLeft aria-hidden />
            </button>
            <button type="button" className="ww-tool" onClick={speak}>
              <Volume2 aria-hidden />
              <span>Read</span>
            </button>
            <button type="button" className={`ww-tool${wows[fact.id] ? " is-on" : ""}`} onClick={toggleWow} aria-pressed={!!wows[fact.id]}>
              <Star aria-hidden />
              <span>Wow!</span>
            </button>
            <button type="button" className="ww-tool" onClick={() => askCuriosity(`Is this true? "${fact.t}"${fact.r ? ` (${fact.r})` : ""}`)}>
              <Search aria-hidden />
              <span>Check</span>
            </button>
            <button type="button" className="ww-tool" onClick={() => void share()}>
              <Share2 aria-hidden />
              <span>Share</span>
            </button>
            <button type="button" className="ww-round is-big is-next" onClick={() => step(1)} aria-label="Next fact">
              <ChevronRight aria-hidden />
            </button>
          </nav>
        </main>
      ) : null}
      {toast && (
        <p className="ww-toast" role="status">
          {toast}
        </p>
      )}
    </div>
  );
  // Open above everything (app headers, footers and frames), on the whole screen.
  return typeof document === "undefined" ? view : createPortal(view, document.body);
}


/** A direct link to learn more: the Wikipedia article (pictures and more facts), or the Bible passage. */
function MoreAbout({ id, packId, r }: { id: string; packId: string; r?: string }) {
  const n = Number(id.slice(id.lastIndexOf("-") + 1));
  const title = WONDER_ARTICLES[packId]?.[n];
  if (r && /\d/.test(r)) {
    const ref = r.replace(/–/g, "-");
    return (
      <a className="ww-more" href={`https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=KJV`} target="_blank" rel="noreferrer">
        📖 Read {r} in the Bible <ExternalLink aria-hidden />
      </a>
    );
  }
  if (!title) return null;
  return (
    <a className="ww-more" href={`https://en.m.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(title)}`} target="_blank" rel="noreferrer">
      🖼️ See pictures and read more <ExternalLink aria-hidden />
    </a>
  );
}
