import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Flag,
  Gamepad2,
  Hourglass,
  Image as ImageIcon,
  Lightbulb,
  ScrollText,
  Sparkles,
  Trophy,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { sendFeedback, useQuizSession } from "@/lib/quiz/cloud";
import { WHATSAPP_LINK } from "@/lib/quiz/contact";
import { APP, IS_KINGS } from "@/lib/app";
import { PAINTINGS } from "@/lib/kings-art";
import { lands } from "@/lib/quiz/logic";

type TopicId = "play" | "season" | "games" | "weekly" | "art" | "library" | "problem" | "idea" | "family" | "new" | "terms";
type Topic = { id: TopicId; title: string; detail: string; icon: LucideIcon; tone: string };

const QUIZY_TOPICS: Topic[] = [
  { id: "play", title: "How to play", detail: "Follow the trail, land by land", icon: Compass, tone: "is-leaf" },
  { id: "season", title: "Season 2", detail: "Harder questions, a clock, 8/10 to pass", icon: Hourglass, tone: "is-sun" },
  { id: "games", title: "Fun Fair & tickets", detail: "Earn tickets, open new games", icon: Gamepad2, tone: "is-berry" },
  { id: "weekly", title: "Weekly & friends", detail: "Challenges, leaderboard, battles", icon: Trophy, tone: "is-sky" },
  { id: "library", title: "Ages & levels", detail: "Which questions you see", icon: BookOpen, tone: "is-leaf" },
  { id: "new", title: "What's new", detail: "The latest changes", icon: Sparkles, tone: "is-sun" },
  { id: "problem", title: "Report a problem", detail: "Something broke? Tell us", icon: Wrench, tone: "is-berry" },
  { id: "idea", title: "Send an idea", detail: "Make Quizy better", icon: Lightbulb, tone: "is-sky" },
  { id: "family", title: "For parents", detail: "Safety and privacy", icon: Users, tone: "is-leaf" },
  { id: "terms", title: "Terms", detail: "The small print", icon: ScrollText, tone: "is-plain" },
];

const KINGS_TOPICS: Topic[] = [
  { id: "play", title: "How to play", detail: "Walk the pilgrim's road", icon: Compass, tone: "is-leaf" },
  { id: "season", title: "Season 2: Deeper Waters", detail: "Harder questions, an hourglass, 8/10", icon: Hourglass, tone: "is-sun" },
  { id: "games", title: "Games & tickets", detail: "Earn tickets, open new games", icon: Gamepad2, tone: "is-berry" },
  { id: "weekly", title: "Daily Manna & weekly", detail: "Challenges, leaderboard, battles", icon: Trophy, tone: "is-sky" },
  { id: "art", title: "The paintings", detail: "Who painted each picture", icon: ImageIcon, tone: "is-sun" },
  { id: "new", title: "What's new", detail: "The latest changes", icon: Sparkles, tone: "is-leaf" },
  { id: "problem", title: "Report a problem", detail: "Something broke? Tell us", icon: Wrench, tone: "is-berry" },
  { id: "idea", title: "Send an idea", detail: "Make the quest better", icon: Lightbulb, tone: "is-sky" },
  { id: "family", title: "For families & churches", detail: "Safety and privacy", icon: Users, tone: "is-leaf" },
  { id: "terms", title: "Terms", detail: "The small print", icon: ScrollText, tone: "is-plain" },
];

function paintingCredits() {
  return Object.entries(PAINTINGS).map(([id, p]) => ({ ...p, section: lands.find((l) => l.id === id)?.name ?? p.section }));
}

export function HelpMap({ onClose }: { onClose: () => void }) {
  const [topic, setTopic] = useState<TopicId | null>(null);
  const topics = IS_KINGS ? KINGS_TOPICS : QUIZY_TOPICS;
  const current = topics.find((t) => t.id === topic);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (topic ? setTopic(null) : onClose());
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topic, onClose]);

  return (
    <div className="hp-wrap" role="dialog" aria-modal="true" aria-label="Help" onClick={onClose}>
      <div className="hp" onClick={(e) => e.stopPropagation()}>
        <header className="hp-head">
          {current ? (
            <button type="button" className="hp-icon-btn" onClick={() => setTopic(null)} aria-label="Back to all help topics">
              <ArrowLeft aria-hidden />
            </button>
          ) : (
            <span className="hp-badge" aria-hidden>
              ?
            </span>
          )}
          <div className="hp-head-text">
            <h2>{current ? current.title : "How can we help?"}</h2>
            {!current && <p>Everything about {APP.name}, in one place.</p>}
          </div>
          <button type="button" className="hp-icon-btn" onClick={onClose} aria-label="Close help">
            <X aria-hidden />
          </button>
        </header>

        <div key={topic ?? "home"} className="hp-body">
          {current ? (
            <Destination id={current.id} />
          ) : (
            <>
              <ol className="hp-steps" aria-label="Quick start">
                {(IS_KINGS
                  ? ["Pick a painting on the road", "Answer 10 questions", "Score 7/10 for 3 game tickets"]
                  : ["Tap the next land on the trail", "Answer 10 questions", "Score 7/10 for 3 game tickets"]
                ).map((step, i) => (
                  <li key={step}>
                    <b>{i + 1}</b>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="hp-grid">
                {topics.map((t) => (
                  <button key={t.id} type="button" className={`hp-topic ${t.tone}`} onClick={() => setTopic(t.id)}>
                    <span className="hp-topic-icon">
                      <t.icon aria-hidden />
                    </span>
                    <span className="hp-topic-text">
                      <b>{t.title}</b>
                      <small>{t.detail}</small>
                    </span>
                  </button>
                ))}
              </div>
              <a className="hp-whatsapp" href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
                Rather talk to a person? Message us on WhatsApp
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="hp-fact">
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  );
}

function Destination({ id }: { id: TopicId }) {
  const land = APP.landWord;
  const landsWord = APP.landsWord;
  if (id === "problem") return <NoteForm kind="problem" prompt={`What happened, and which ${land} were you in?`} />;
  if (id === "idea") return <NoteForm kind="idea" prompt={`What would make ${APP.name} more fun or clearer?`} />;

  if (id === "play")
    return IS_KINGS ? (
      <>
        <Fact title="The pilgrim's road">
          <p>Your home screen is a road of paintings, one for each section: Christmas & Easter, the Old Testament, the New Testament and Bible Treasures like Bible Families and Why, When & Where. Tap a painting to open its section, then tap Start reading.</p>
        </Fact>
        <Fact title="Answering">
          <p>Each section has 10 questions. After every answer you see the verse or the story behind it, so you learn even when you miss.</p>
          <p>A wrong answer costs a heart. Light a lamp to remove a wrong answer. Coins buy more hearts and lamps in the shop.</p>
        </Fact>
        <Fact title="Crowns and tickets">
          <p>Your best score shows as crowns under each painting. Score 7 or more out of 10 to earn 3 game tickets, and get one extra for a perfect 10.</p>
        </Fact>
        <Fact title="Leaving halfway">
          <p>Tap the X to leave. Your place is kept, and the road shows a Continue card. Sign in to carry your progress to another phone.</p>
        </Fact>
      </>
    ) : (
      <>
        <Fact title="The journey map">
          <p>Your home screen is a trail of 13 lands, from the Animal Kingdom to Space. The glowing stop is your next land. Tap it, then tap Start.</p>
        </Fact>
        <Fact title="Answering">
          <p>Every land has 10 questions. After each answer you see why it is right, so you learn even when you miss.</p>
          <p>A wrong answer costs a life. A hint removes two wrong choices. Coins buy lives and hints in the shop.</p>
        </Fact>
        <Fact title="Stars and tickets">
          <p>Your best score shows as stars on each stop. Score 7 or more out of 10 to earn 3 game tickets, and get one extra for a perfect 10.</p>
        </Fact>
        <Fact title="Leaving halfway">
          <p>Tap the X to leave. Your question stays open and the map shows Continue. Sign in to carry your trail to another device.</p>
        </Fact>
      </>
    );

  if (id === "season")
    return (
      <>
        <Fact title="When it opens">
          <p>
            {IS_KINGS ? "Deeper Waters opens when you have finished the first 16 sections (the Old Testament, the New Testament and the first Treasures)." : `Season 2 opens when you have finished every ${land} in Season 1.`} A switch appears at the top of your {IS_KINGS ? "road" : "map"}, so you can go back to Season 1 at any time.
          </p>
        </Fact>
        <Fact title="What changes">
          <p>Questions are one level harder than the level you chose.</p>
          <p>
            Every question has {IS_KINGS ? "an hourglass" : "a clock"}: 20 seconds for ages 5 to 7 and 15 seconds for older players, with 10 extra seconds for spelling. If time runs out, the question counts as a miss.
          </p>
        </Fact>
        <Fact title="Passing">
          <p>You need 8 out of 10 to tick a {land} in Season 2. Below that, the {land} stays open so you can try again. Clear all {landsWord} for a special certificate.</p>
        </Fact>
      </>
    );

  if (id === "games")
    return (
      <>
        <Fact title="Tickets">
          <p>Pass a {land} with 7/10 or more to win 3 game tickets, plus 1 more for a perfect score. One ticket buys one game.</p>
        </Fact>
        <Fact title="Opening the games">
          <p>Each new {land} you pass opens another game: Brick Drop after 1, WHOT! after 2, Sweet Swap after 3 and Bouncy Ball after 4.</p>
        </Fact>
        <Fact title="Bouncy Ball">
          <p>41 levels across six worlds: Jungle, Crystal Cave, Volcano, Ice Peaks, Coral Reef and Sky Castle. Every world ends with a boss. Watch out for the slippery ice!</p>
        </Fact>
        {!IS_KINGS && (
          <Fact title="Learning games">
            <p>Word Snake, Label Lab and Memory Match are always free. They practise spelling, labelling and memory.</p>
          </Fact>
        )}
      </>
    );

  if (id === "weekly")
    return (
      <>
        <Fact title={IS_KINGS ? "Daily Manna" : "Daily challenge"}>
          <p>Five questions, once every day. Come back tomorrow for new ones and keep your streak burning.</p>
        </Fact>
        <Fact title="Weekly challenge">
          <p>Ten questions, the same for everyone, new every week. Share your score card and dare a friend to beat it.</p>
        </Fact>
        <Fact title="Leaderboard and battles">
          <p>See how you rank against other players. Battle a friend online with a short room code, or pass one phone between two players.</p>
        </Fact>
      </>
    );

  if (id === "art")
    return (
      <>
        <p className="hp-lede">These are real paintings by great artists, many of them hundreds of years old. They are in the public domain, which means anyone may share them. The images come from Wikimedia Commons.</p>
        <ul className="hp-credits">
          {paintingCredits().map((c) => (
            <li key={c.section}>
              <small>{c.section}</small>
              <b>{c.title}</b>
              <span>
                {c.artist}, {c.year}
              </span>
            </li>
          ))}
        </ul>
      </>
    );

  if (id === "library")
    return (
      <>
        <Fact title="Ages">
          <p>Ages 5 to 7 and ages 8 to 10 get different questions, written for their reading level.</p>
        </Fact>
        <Fact title="Levels">
          <p>Easy is a warm-up. Medium makes you think. Difficult is a real challenge. Advanced uses the hardest questions in special modes. Change your level any time from your name at the top of the map.</p>
        </Fact>
      </>
    );

  if (id === "family")
    return (
      <>
        <Fact title="Playing together">
          <p>{APP.name} is a learning game. Play together, talk about the explanation after each answer, and take breaks.</p>
        </Fact>
        <Fact title="Keeping safe">
          <p>Never type passwords, addresses or phone numbers into feedback. Children should use a family email if you create an account.</p>
          <p>In online battles, other players see only a display name and a score, never an email address.</p>
        </Fact>
      </>
    );

  if (id === "new")
    return IS_KINGS ? (
      <ul className="hp-news">
        <li>
          <b>Christmas & Easter.</b> Two new sections for the great feasts. A banner on the road reminds you when each feast is near.
        </li>
        <li>
          <b>Bible Families.</b> Who married whom? Parents, children, brothers and sisters.
        </li>
        <li>
          <b>Why, When & Where.</b> Why people did things, and when and where they happened.
        </li>
        <li>
          <b>Real paintings.</b> Every section now shows a classic Bible painting by artists like Rembrandt, Raphael and Aivazovsky.
        </li>
        <li>
          <b>The pilgrim's road.</b> A new home screen that walks you through the Bible, painting by painting.
        </li>
        <li>
          <b>Deeper Waters (Season 2).</b> Finish the first 16 sections to open harder questions with an hourglass and an 8/10 pass mark.
        </li>
        <li>
          <b>Bouncy Ball worlds.</b> Ice Peaks, Coral Reef and Sky Castle join the game: 41 levels in all.
        </li>
        <li>
          <b>A new help guide.</b> You're reading it.
        </li>
      </ul>
    ) : (
      <ul className="hp-news">
        <li>
          <b>The journey map.</b> A painted trail through all 13 lands, with your next stop glowing.
        </li>
        <li>
          <b>Season 2.</b> Finish every land to open harder questions, a clock on every question and an 8/10 pass mark.
        </li>
        <li>
          <b>Bouncy Ball worlds.</b> Ice Peaks, Coral Reef and Sky Castle: 41 levels across six worlds, each with a boss.
        </li>
        <li>
          <b>A fresh look.</b> A new opening, a new welcome screen, and new shop, badges and results screens.
        </li>
        <li>
          <b>A new help guide.</b> You're reading it.
        </li>
      </ul>
    );

  // terms
  return (
    <>
      <Fact title="Learning, not advice">
        <p>{APP.name} is an educational game. Questions and explanations are for learning, not professional advice.</p>
      </Fact>
      <Fact title="Your data">
        <p>An account stores your name, progress and the question you were on, so another device can continue. We do not sell it. Email addresses are hidden from other players.</p>
      </Fact>
      <Fact title="Copyright">
        <p>
          Copyright © 2026 Uche Promise Egbe. {APP.name} and its question banks are proprietary. Please do not copy the banks, the name or the logo without permission.
          {IS_KINGS && " The paintings are public-domain works from Wikimedia Commons."}
        </p>
      </Fact>
    </>
  );
}

function NoteForm({ kind, prompt }: { kind: "problem" | "idea"; prompt: string }) {
  const { user } = useQuizSession();
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  // anyone can write: signed-in players are named for you, everyone else stays anonymous
  const name =
    (typeof user?.user_metadata?.display_name === "string" && user.user_metadata.display_name) ||
    user?.email?.split("@")[0] ||
    "A visitor";
  return (
    <form
      className="hp-form"
      onSubmit={(event) => {
        event.preventDefault();
        setNote("");
        setSending(true);
        sendFeedback(kind, body, name)
          .then(() => {
            setBody("");
            setNote("Sent. Thank you!");
          })
          .catch((error: unknown) => setNote(error instanceof Error ? error.message : "Could not send. Try again."))
          .finally(() => setSending(false));
      }}
    >
      <label htmlFor="hp-note">{prompt}</label>
      <textarea id="hp-note" value={body} onChange={(event) => setBody(event.target.value)} required minLength={8} rows={5} placeholder="Write here…" />
      <p className="hp-small">Leave out passwords and private details.</p>
      <button type="submit" className="hp-send" disabled={sending}>
        <Flag aria-hidden />
        {sending ? "Sending…" : kind === "problem" ? "Send report" : "Send idea"}
      </button>
      {note && (
        <p className="hp-sent" role="status">
          {note}
        </p>
      )}
      <a className="hp-whatsapp" href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
        Prefer to talk? Message {APP.name} on WhatsApp
      </a>
    </form>
  );
}
