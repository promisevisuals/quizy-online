import { ExternalLink } from "lucide-react";
import type { LevelId, SubjectId } from "@/lib/school/lessons";
import { type LearnLink, linksFor } from "@/lib/school/links";

const ICON: Record<LearnLink["kind"], string> = { sheet: "📄", video: "▶️", pic: "🖼️", app: "✏️" };

/** Free worksheets, videos and pictures for this lesson, on other trusted websites. */
export function LearnMore({ level, s, topic, onApp }: { level: LevelId; s: SubjectId; topic: string; onApp: (to: "trace" | "tables" | "sayit") => void }) {
  const links = linksFor(level, s, topic);
  if (!links.length) return null;
  return (
    <section className="lm-box" aria-label="Learn more">
      <h3>Learn more</h3>
      <ul>
        {links.map((l) =>
          l.kind === "app" ? (
            <li key={l.url}>
              <button type="button" onClick={() => onApp(l.url === "#tables" ? "tables" : l.url === "#sayit" ? "sayit" : "trace")}>
                <span aria-hidden>{ICON.app}</span>
                <b>{l.title}</b>
              </button>
            </li>
          ) : (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer">
                <span aria-hidden>{ICON[l.kind]}</span>
                <b>{l.title}</b>
                <small>
                  {l.site} <ExternalLink aria-hidden />
                </small>
              </a>
            </li>
          ),
        )}
      </ul>
      <p className="lm-note">These open on another free website, with no sign-up. Watch videos with a grown-up, and print worksheets for extra practice.</p>
    </section>
  );
}
