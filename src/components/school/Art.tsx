/**
 * School at Home pictures: real photographs (objects and places only, never children's faces), from
 * Unsplash under the free Unsplash License, served by Unsplash's image CDN at the size each spot needs
 * and given one shared colour treatment in CSS so they sit together.
 */
import type { SubjectId } from "@/lib/school/lessons";

const PHOTOS = {
  books: "photo-1533669955142-6a73332af4db", // rainbow pile of books, Robert Anasch
  abacus: "photo-1548175551-1edaea7bbf0d", // wooden abacus, Crissy Jarvis
  seedlings: "photo-1741027911956-db63415dcedf", // seedlings in soil, Hannes Knutsson
  globe: "photo-1741719454351-16e387cc6483", // globe showing Europe and Africa
  stars: "photo-1768467040818-3594e3f7ef4f", // starry night sky, Sobolev Maksim
  pencils: "photo-1610137443853-060547517c66", // coloured pencils, Lucas George Wendt
  mic: "photo-1747933891351-4c98829866b9", // microphone on a stage
  trophies: "photo-1705925716592-259267037a03", // gold trophies, Florian Cordier
} as const;
export type PhotoName = keyof typeof PHOTOS;

const src = (n: PhotoName, w: number) => `https://images.unsplash.com/${PHOTOS[n]}?auto=format&fit=crop&w=${w}&h=${w}&q=70`;

/** A wide photo URL for screen backgrounds. */
export const photoUrl = (n: PhotoName, w = 1400, h = 600) => `https://images.unsplash.com/${PHOTOS[n]}?auto=format&fit=crop&w=${w}&h=${h}&q=65`;

/** One real photo, square-cropped by Unsplash, with retina sizes. Decorative by default. */
export function Photo({ n, size = 320, className, alt = "" }: { n: PhotoName; size?: number; className?: string; alt?: string }) {
  return (
    <img
      className={`ph ${className ?? ""}`}
      src={src(n, size)}
      srcSet={`${src(n, size)} 1x, ${src(n, size * 2)} 2x`}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={(e) => {
        e.currentTarget.style.visibility = "hidden";
      }}
    />
  );
}

/** The welcome scene: three round photos of learning things, bouncing gently on a sun. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <span className={`ph-hero ${className ?? ""}`} aria-hidden>
      <span className="ph-hero-sun" />
      <Photo n="books" size={240} className="ph-bub ph-b1" />
      <Photo n="globe" size={160} className="ph-bub ph-b2" />
      <Photo n="abacus" size={160} className="ph-bub ph-b3" />
      <Photo n="pencils" size={120} className="ph-bub ph-b4" />
    </span>
  );
}

export const SUBJECT_PHOTO: Record<SubjectId, PhotoName> = { english: "books", maths: "abacus", science: "seedlings", social: "globe" };

/** A subject picture: its photo filling the frame. */
export function SubjectArt({ s, className, size = 420 }: { s: SubjectId; className?: string; size?: number }) {
  return <Photo n={SUBJECT_PHOTO[s] ?? "books"} size={size} className={`ph-subj ${className ?? ""}`} />;
}
