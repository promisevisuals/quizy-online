/**
 * School at Home pictures: bright 3D illustrations (Microsoft Fluent Emoji, MIT licence) served from
 * /art/school/fx, arranged into small scenes. Bright and playful, in the spirit of Duolingo and Khan Academy Kids.
 */
import type { SubjectId } from "@/lib/school/lessons";

export type FxName =
  | "books" | "abacus" | "testtube" | "globe" | "openbook" | "mic" | "target" | "star" | "glowstar" | "ticket"
  | "trophy" | "compass" | "medal" | "bulb" | "numbers" | "pencil" | "rocket" | "microscope" | "girl";

/** One 3D picture. Decorative by default. */
export function Fx({ n, className, alt = "" }: { n: FxName; className?: string; alt?: string }) {
  return <img className={`fx ${className ?? ""}`} src={`/art/school/fx/${n}.png`} alt={alt} width={256} height={256} loading="lazy" decoding="async" draggable={false} />;
}

/** The welcome scene: a child surrounded by bouncing learning things. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <span className={`fx-hero ${className ?? ""}`} aria-hidden>
      <span className="fx-hero-sun" />
      <Fx n="girl" className="fx-hero-kid" />
      <Fx n="books" className="fx-hero-books" />
      <Fx n="rocket" className="fx-float fx-f1" />
      <Fx n="glowstar" className="fx-float fx-f2" />
      <Fx n="pencil" className="fx-float fx-f3" />
      <Fx n="bulb" className="fx-float fx-f4" />
    </span>
  );
}

const SUBJECT_FX: Record<SubjectId, [FxName, FxName]> = {
  english: ["openbook", "pencil"],
  maths: ["abacus", "numbers"],
  science: ["testtube", "microscope"],
  social: ["globe", "compass"],
};

/** A subject picture: one big object with a small helper tucked beside it. */
export function SubjectArt({ s, className }: { s: SubjectId; className?: string }) {
  const [a, b] = SUBJECT_FX[s] ?? ["books", "star"];
  return (
    <span className={`fx-subj ${className ?? ""}`} aria-hidden>
      <Fx n={a} className="fx-subj-main" />
      <Fx n={b} className="fx-subj-side" />
    </span>
  );
}
