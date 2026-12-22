/**
 * School at Home illustrations. One flat style throughout: soft rounded shapes, two or three tones per
 * object, the shared palette below, no outlines. Pure SVG, so they stay sharp and light on phones.
 */
import type { SubjectId } from "@/lib/school/lessons";

const C = {
  navy: "#1b2b5e",
  navy2: "#2a3f7d",
  blue: "#3b7bf0",
  blueLt: "#cfe0ff",
  teal: "#19b3a3",
  tealLt: "#c9f1ea",
  amber: "#f6b93b",
  amberDk: "#e09a1c",
  amberLt: "#ffe7a8",
  coral: "#ff7f61",
  coralDk: "#e8603f",
  coralLt: "#ffd9cf",
  skin: "#9a6240",
  skinDk: "#80503a",
  hair: "#2a1b14",
  white: "#ffffff",
  paper: "#f7f9ff",
};

/** The welcome scene: a child reading on a stack of books, with a few learning things floating around. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 260 220" role="img" aria-label="A child reading a book on a stack of books">
      {/* floating things */}
      <g opacity="0.95">
        <circle cx="214" cy="46" r="17" fill={C.teal} />
        <path d="M214 29a17 17 0 0 1 0 34" fill="#13968a" />
        <ellipse cx="214" cy="46" rx="29" ry="7" fill="none" stroke={C.amberLt} strokeWidth="3.5" transform="rotate(-18 214 46)" />
        <path d="M44 34l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3-9.3-4.9-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" fill={C.amber} />
        <g transform="rotate(-32 62 108)">
          <rect x="48" y="102" width="34" height="11" rx="2.5" fill={C.coral} />
          <rect x="48" y="102" width="8" height="11" rx="2" fill={C.coralLt} />
          <path d="M82 102l10 5.5-10 5.5z" fill={C.amberLt} />
          <path d="M89 105.8l3 1.7-3 1.7z" fill={C.navy} />
        </g>
        <g>
          <rect x="176" y="96" width="34" height="28" rx="9" fill={C.white} />
          <path d="M184 124l-2 9 9-9z" fill={C.white} />
          <text x="193" y="116.5" textAnchor="middle" fontFamily="Plus Jakarta Sans, Nunito Sans, sans-serif" fontWeight="800" fontSize="15" fill={C.blue}>
            Aa
          </text>
        </g>
        <path d="M174 16v12M168 22h12" stroke={C.coral} strokeWidth="4" strokeLinecap="round" />
        <circle cx="160" cy="18" r="3" fill={C.amberLt} />
        <circle cx="26" cy="84" r="2.5" fill={C.blueLt} />
        <circle cx="236" cy="96" r="2.5" fill={C.amberLt} />
      </g>

      {/* ground shadow */}
      <ellipse cx="130" cy="206" rx="78" ry="8" fill={C.navy} opacity="0.18" />

      {/* stack of books */}
      <rect x="68" y="182" width="124" height="22" rx="5" fill={C.blue} />
      <rect x="68" y="182" width="124" height="5" rx="2.5" fill="#5a92f5" />
      <rect x="176" y="186" width="10" height="14" rx="2" fill={C.blueLt} />
      <rect x="78" y="162" width="106" height="21" rx="5" fill={C.coral} />
      <rect x="78" y="162" width="106" height="5" rx="2.5" fill="#ff9a82" />
      <rect x="86" y="167" width="6" height="12" rx="2" fill={C.coralLt} />
      <rect x="72" y="143" width="112" height="20" rx="5" fill={C.teal} />
      <rect x="72" y="143" width="112" height="5" rx="2.5" fill="#3fc6b8" />
      <rect x="168" y="147" width="9" height="12" rx="2" fill={C.tealLt} />

      {/* the child */}
      {/* legs */}
      <path d="M104 140c0-6 5-10 11-10h20v14h-17v26a8 8 0 0 1-14 0z" fill={C.navy} />
      <path d="M128 140c0-6 5-10 11-10h8c6 0 10 5 10 10v30a8 8 0 0 1-14 0v-26h-15z" fill={C.navy2} />
      <rect x="97" y="168" width="22" height="11" rx="5.5" fill={C.amber} />
      <rect x="136" y="168" width="22" height="11" rx="5.5" fill={C.amberDk} />
      {/* body */}
      <path d="M108 104c0-9 7-16 16-16h12c9 0 16 7 16 16v32h-44z" fill={C.amber} />
      <path d="M130 88h6c9 0 16 7 16 16v32h-22z" fill={C.amberDk} opacity="0.35" />
      <path d="M121 88h18l-9 10z" fill={C.white} />
      {/* neck and head */}
      <rect x="124" y="78" width="12" height="13" rx="5" fill={C.skinDk} />
      <circle cx="130" cy="62" r="22" fill={C.skin} />
      <circle cx="108.5" cy="64" r="5" fill={C.skin} />
      <circle cx="151.5" cy="64" r="5" fill={C.skin} />
      {/* hair: soft puffs */}
      <path d="M108 60c-3-17 9-30 22-30s25 13 22 30c-4-9-11-13-22-13s-18 4-22 13z" fill={C.hair} />
      <circle cx="108" cy="38" r="9" fill={C.hair} />
      <circle cx="152" cy="38" r="9" fill={C.hair} />
      <circle cx="108" cy="38" r="3.5" fill={C.coral} />
      <circle cx="152" cy="38" r="3.5" fill={C.coral} />
      {/* face, looking down at the book */}
      <path d="M118 65q4 3 8 0M134 65q4 3 8 0" stroke={C.hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="117" cy="71" r="3.2" fill={C.coral} opacity="0.45" />
      <circle cx="143" cy="71" r="3.2" fill={C.coral} opacity="0.45" />
      <path d="M125 74q5 4.5 10 0" stroke={C.hair} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* open book held up */}
      <path d="M100 116c10-5 20-5 30 1v26c-10-6-20-6-30-1z" fill={C.paper} />
      <path d="M130 117c10-6 20-6 30-1v26c-10-5-20-5-30 1z" fill={C.white} />
      <path d="M98 114c11-6 22-6 32 2v4c-10-7-21-7-32-2zM162 114c-11-6-22-6-32 2v4c10-7 21-7 32-2z" fill={C.blue} />
      <path d="M106 124h16M106 130h14M138 124h16M138 130h12" stroke={C.blueLt} strokeWidth="2.4" strokeLinecap="round" />
      {/* hands */}
      <circle cx="101" cy="130" r="6" fill={C.skin} />
      <circle cx="159" cy="130" r="6" fill={C.skin} />
    </svg>
  );
}

/** One small scene per subject, drawn to sit on a softly tinted tile. */
export function SubjectArt({ s, className }: { s: SubjectId; className?: string }) {
  const label = { english: "Books and letters", maths: "Number blocks", science: "A flask and a sprouting plant", social: "A globe" }[s];
  return (
    <svg className={className} viewBox="0 0 120 90" role="img" aria-label={label}>
      <ellipse cx="60" cy="82" rx="38" ry="4.5" fill={C.navy} opacity="0.12" />
      {s === "english" && (
        <g>
          <path d="M22 40c12-7 25-7 38 1v38c-13-8-26-8-38-1z" fill={C.paper} />
          <path d="M60 41c13-8 26-8 38-1v38c-12-7-25-7-38 1z" fill={C.white} />
          <path d="M19 37c14-8 29-8 41 2v5c-12-9-27-9-41-2zM101 37c-14-8-29-8-41 2v5c12-9 27-9 41-2z" fill={C.coral} />
          <path d="M28 52h22M28 59h18M28 66h20M70 52h22M70 59h16M70 66h20" stroke={C.coralLt} strokeWidth="3" strokeLinecap="round" />
          <text x="34" y="27" textAnchor="middle" fontFamily="Plus Jakarta Sans, Nunito Sans, sans-serif" fontWeight="800" fontSize="20" fill={C.navy}>
            A
          </text>
          <text x="86" y="25" textAnchor="middle" fontFamily="Plus Jakarta Sans, Nunito Sans, sans-serif" fontWeight="800" fontSize="17" fill={C.coralDk}>
            b
          </text>
          <circle cx="60" cy="16" r="3" fill={C.amber} />
        </g>
      )}
      {s === "maths" && (
        <g>
          <rect x="24" y="52" width="26" height="26" rx="5" fill={C.blue} />
          <rect x="50" y="52" width="26" height="26" rx="5" fill={C.navy2} />
          <rect x="37" y="26" width="26" height="26" rx="5" fill={C.amber} />
          {[
            ["37", "70", "1", C.white],
            ["63", "70", "2", C.white],
            ["50", "44", "3", C.navy],
          ].map(([x, y, n, f]) => (
            <text key={n} x={x} y={y} textAnchor="middle" fontFamily="Plus Jakarta Sans, Nunito Sans, sans-serif" fontWeight="800" fontSize="16" fill={f}>
              {n}
            </text>
          ))}
          <path d="M86 34v14M79 41h14" stroke={C.coral} strokeWidth="4" strokeLinecap="round" />
          <path d="M84 60l10 10M94 60l-10 10" stroke={C.teal} strokeWidth="4" strokeLinecap="round" />
          <rect x="80" y="76" width="24" height="6" rx="2" fill={C.amberLt} transform="rotate(-12 92 79)" />
          <circle cx="22" cy="24" r="3" fill={C.coral} />
        </g>
      )}
      {s === "science" && (
        <g>
          <path d="M44 18h18v6h-3v18l16 28a6 6 0 0 1-5 9H36a6 6 0 0 1-5-9l16-28V24h-3z" fill={C.white} />
          <path d="M37 60h32l6 10a6 6 0 0 1-5 9H36a6 6 0 0 1-5-9z" fill={C.teal} />
          <circle cx="47" cy="68" r="3" fill={C.tealLt} />
          <circle cx="56" cy="72" r="2" fill={C.tealLt} />
          <circle cx="58" cy="50" r="2.6" fill={C.tealLt} />
          <circle cx="51" cy="38" r="2" fill={C.tealLt} />
          <path d="M92 80V52" stroke="#2f9e58" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M92 60c-10 0-15-6-15-14 9 0 15 5 15 14zM92 54c0-10 6-16 15-16 0 9-6 16-15 16z" fill="#3cbf6b" />
          <rect x="82" y="78" width="20" height="5" rx="2.5" fill={C.coral} />
          <circle cx="98" cy="20" r="3" fill={C.amber} />
          <circle cx="24" cy="30" r="2.5" fill={C.blueLt} />
        </g>
      )}
      {s === "social" && (
        <g>
          <rect x="54" y="68" width="12" height="10" rx="2" fill={C.navy2} />
          <rect x="40" y="76" width="40" height="5" rx="2.5" fill={C.navy} />
          <path d="M28 40a32 32 0 0 1 64 0" fill="none" stroke={C.amber} strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="42" r="26" fill={C.blue} />
          <path d="M46 26c6-3 12 1 10 7s-10 4-12 10-8 2-8-4 4-10 10-13zM66 36c6-2 13 2 14 9s-4 13-10 12-4-8-8-10-2-9 4-11zM58 58c4 0 6 3 4 6s-7 2-7-1 0-5 3-5z" fill="#3cbf6b" />
          <path d="M84 12c-6 0-10 4.5-10 10 0 7 10 16 10 16s10-9 10-16c0-5.5-4-10-10-10z" fill={C.coral} />
          <circle cx="84" cy="22" r="3.6" fill={C.white} />
          <circle cx="22" cy="20" r="3" fill={C.amber} />
        </g>
      )}
    </svg>
  );
}
