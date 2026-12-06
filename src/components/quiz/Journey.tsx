/**
 * Quizy's journey map: one long painted world the explorer climbs, from the camp at
 * the bottom, through hills, savanna, the sea and the mountain, up to the stars.
 * Each land is a medal on the path. Season 2 is the same climb by moonlight.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { landArtFor } from "@/lib/app";

export type JourneyLand = { id: string; name: string; count: number };

type Props = {
  lands: JourneyLand[];
  done: (id: string) => boolean;
  best: (id: string) => number;
  season: 1 | 2;
  nextId: string;
  selectedId: string;
  onSelect: (id: string) => void;
  onPlay: (id: string) => void;
  seasonTwoOpen: boolean;
  clearedCount: number;
  onSeason: (season: 1 | 2) => void;
};

const XS = [0.5, 0.26, 0.7, 0.34, 0.72, 0.3, 0.64, 0.28, 0.7, 0.36, 0.66, 0.32, 0.56, 0.3, 0.68, 0.4];
const GAP = 182;
const COLUMN = 460;

/** Star rating for a land: 1 for finishing, 2 for 8/10, 3 for a perfect round. */
export function starsFor(done: boolean, best: number, count: number) {
  if (!done) return 0;
  if (best >= count) return 3;
  if (best >= Math.ceil(count * 0.8)) return 2;
  return 1;
}

export function JourneyMap(props: Props) {
  const { lands, done, best, season, nextId, selectedId, onSelect, onPlay, seasonTwoOpen, clearedCount, onSeason } = props;
  const scrollRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(390);

  const n = lands.length;
  const height = Math.max(2400, 300 + n * GAP + 420);
  const y = (i: number) => height - 300 - i * GAP;
  const col = Math.min(width, COLUMN);
  const left = (width - col) / 2;
  const pts = lands.map((_, i) => [left + XS[i % XS.length] * col, y(i)] as const);
  const lastDone = lands.reduce((acc, land, i) => (done(land.id) ? i : acc), -1);

  useLayoutEffect(() => {
    const el = worldRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || 390);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bring the next stop into view when the map opens or the season changes.
  useEffect(() => {
    const sc = scrollRef.current;
    const i = Math.max(0, lands.findIndex((l) => l.id === nextId));
    if (sc) sc.scrollTop = Math.max(0, y(i) - sc.clientHeight * 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [season, n]);

  const path = buildPath(pts, width, height);
  const walked = lastDone >= 0 ? buildPath(pts.slice(0, lastDone + 1), width, height) : "";
  const SEA0 = height - 1380;
  const SEA1 = height - 1000;
  const SKY = height - 1760;

  return (
    <div ref={scrollRef} className={`jr-scroll ${season === 2 ? "is-moon" : ""}`}>
      <div ref={worldRef} className="jr-world" style={{ height }}>
        <div className="jr-stars" style={{ height: Math.max(900, SKY + 200) }} dangerouslySetInnerHTML={{ __html: STARS }} />
        <div className="jr-planet" />
        <div className="jr-moon" style={{ top: Math.max(380, SKY - 520) }} />
        <div dangerouslySetInnerHTML={{ __html: SCENERY }} />
        <div className="jr-camp">
          <img src="/art/horizon.jpg" alt="" />
        </div>
        <div className="jr-grain" />
        {season === 2 && (
          <div className="jr-flies" aria-hidden dangerouslySetInnerHTML={{ __html: FLIES }} />
        )}
        <div className="jr-clouds" aria-hidden>
          {[
            [0.04, height - 1900, 96],
            [0.62, height - 2060, 110],
            [0.24, height - 1700, 124],
            [0.72, height - 1560, 104],
          ].map(([fx, top, w], i) => (
            <i key={i} className="jr-cloud" style={{ left: fx * width, top, width: w }} />
          ))}
        </div>
        <svg className="jr-trail" viewBox={`0 0 ${width} ${height}`} aria-hidden>
          <defs>
            <clipPath id="jrLand">
              <rect x="0" y={SEA1} width={width} height={height} />
              <rect x="0" y={SKY} width={width} height={Math.max(0, SEA0 - SKY)} />
            </clipPath>
            <clipPath id="jrSea">
              <rect x="0" y={SEA0} width={width} height={SEA1 - SEA0} />
            </clipPath>
            <clipPath id="jrSky">
              <rect x="0" y="0" width={width} height={SKY} />
            </clipPath>
          </defs>
          <g clipPath="url(#jrLand)">
            <path d={path} fill="none" stroke="rgba(90,55,20,.25)" strokeWidth="30" strokeLinecap="round" transform="translate(0 6)" />
            <path d={path} fill="none" stroke="#e7c28a" strokeWidth="26" strokeLinecap="round" />
            <path d={path} fill="none" stroke="#f6dcae" strokeWidth="12" strokeLinecap="round" />
            <path d={path} fill="none" stroke="#c69a5e" strokeWidth="3" strokeDasharray="1 16" strokeLinecap="round" />
          </g>
          <g clipPath="url(#jrSea)">
            <path d={path} fill="none" stroke="rgba(10,50,90,.3)" strokeWidth="30" transform="translate(0 8)" />
            <path d={path} fill="none" stroke="#9a6534" strokeWidth="26" />
            <path d={path} fill="none" stroke="#c48a4f" strokeWidth="24" strokeDasharray="9 4" />
          </g>
          <g clipPath="url(#jrSky)">
            <path d={path} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="26" strokeLinecap="round" />
            <path d={path} fill="none" stroke="#ffe7a3" strokeWidth="5" strokeDasharray="1 14" strokeLinecap="round" className="jr-glow" />
          </g>
          {walked && <path d={walked} fill="none" stroke="#f2b632" strokeWidth="7" strokeLinecap="round" opacity=".95" />}
        </svg>
        <div aria-hidden dangerouslySetInnerHTML={{ __html: bases(pts, SKY, SEA0, SEA1) + decor(width, height) }} />

        <SeasonGate
          top={Math.max(60, y(n - 1) - 250)}
          season={season}
          open={seasonTwoOpen}
          cleared={clearedCount}
          total={n}
          onSeason={onSeason}
        />

        {lands.map((land, i) => {
          const [x, yy] = pts[i];
          const isDone = done(land.id);
          const isNext = land.id === nextId;
          const isPicked = land.id === selectedId;
          const stars = starsFor(isDone, best(land.id), land.count);
          return (
            <button
              key={land.id}
              type="button"
              className={`jr-stop ${isDone ? "is-done" : "is-new"} ${isNext ? "is-next" : ""} ${isPicked ? "is-picked" : ""}`}
              style={{ left: x, top: yy }}
              onClick={() => (isPicked ? onPlay(land.id) : onSelect(land.id))}
              aria-label={`${land.name}${isDone ? `, ${stars} of 3 stars` : ""}${isPicked ? ". Tap again to play" : ""}`}
            >
              <span className="jr-medal">
                {isNext && <span className="jr-playtag">PLAY!</span>}
                {isDone && (
                  <span className="jr-flag" aria-hidden>
                    <svg viewBox="0 0 24 24">
                      <path d="M5 21V4" stroke="#5a3418" strokeWidth="2.4" strokeLinecap="round" />
                      <path d="M6 4h12l-3 4 3 4H6z" fill={season === 2 ? "#8b7bff" : "#e8432f"} />
                    </svg>
                  </span>
                )}
                <img src={landArtFor(land.id)} alt="" />
              </span>
              <span className="jr-name">{land.name.replace(" (2026)", "")}</span>
              {isDone && (
                <span className="jr-stars3" aria-hidden>
                  {[0, 1, 2].map((k) => (
                    <span key={k} className={k < stars ? "" : "off"}>
                      ★
                    </span>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SeasonGate({
  top,
  season,
  open,
  cleared,
  total,
  onSeason,
}: {
  top: number;
  season: 1 | 2;
  open: boolean;
  cleared: number;
  total: number;
  onSeason: (season: 1 | 2) => void;
}) {
  if (season === 2) {
    return (
      <button type="button" className="jr-gate is-open" style={{ top }} onClick={() => onSeason(1)}>
        <span className="jr-gate-moon" aria-hidden>☀</span>
        <b>Back to Season 1</b>
        <small>The sunny trail</small>
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`jr-gate ${open ? "is-open" : "is-locked"}`}
      style={{ top }}
      disabled={!open}
      onClick={() => open && onSeason(2)}
    >
      <span className="jr-gate-moon" aria-hidden>☾</span>
      <b>{open ? "Season 2 is open!" : "Season 2"}</b>
      <small>{open ? "Climb the Moonlight trail" : `Tick every land to open it · ${cleared}/${total}`}</small>
    </button>
  );
}

function buildPath(pts: readonly (readonly [number, number])[], width: number, height: number) {
  if (!pts.length) return "";
  const [fx, fy] = pts[0];
  let d = `M ${width * 0.5} ${height - 60} C ${width * 0.5} ${height - 150}, ${fx} ${fy + 90}, ${fx} ${fy}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += ` C ${x0} ${y0 - 95}, ${x1} ${y1 + 95}, ${x1} ${y1}`;
  }
  return d;
}

/** A sandbank under stops in the sea, a cloud under stops in the sky. */
function bases(pts: readonly (readonly [number, number])[], SKY: number, SEA0: number, SEA1: number) {
  return pts
    .map(([x, yy]) => {
      if (yy < SKY)
        return `<svg class="jr-base" style="left:${x - 70}px;top:${yy + 18}px;width:140px;height:44px" viewBox="0 0 140 44"><ellipse cx="70" cy="26" rx="66" ry="14" fill="#fff" opacity=".9"/><circle cx="40" cy="20" r="16" fill="#fff" opacity=".9"/><circle cx="70" cy="14" r="20" fill="#fff" opacity=".9"/><circle cx="100" cy="20" r="15" fill="#fff" opacity=".9"/></svg>`;
      if (yy > SEA0 && yy < SEA1)
        return `<svg class="jr-base" style="left:${x - 75}px;top:${yy + 12}px;width:150px;height:48px" viewBox="0 0 150 48"><ellipse cx="75" cy="26" rx="72" ry="18" fill="#bfe8fb" opacity=".6"/><ellipse cx="75" cy="22" rx="62" ry="15" fill="#f6dcae"/><ellipse cx="75" cy="19" rx="56" ry="11" fill="#fbe9c4"/></svg>`;
      return "";
    })
    .join("");
}

const P = (x: number, y: number, w: number, h: number, vb: string, body: string, extra = "") =>
  `<svg class="jr-deco" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}" viewBox="${vb}">${body}</svg>`;
const tree = (x: number, y: number, s = 1) =>
  P(x, y, 44 * s, 60 * s, "0 0 44 60", `<rect x="19" y="34" width="6" height="24" rx="2" fill="#6b4220"/><circle cx="22" cy="24" r="17" fill="#3f7a2a"/><circle cx="14" cy="28" r="11" fill="#4f8f33"/><circle cx="30" cy="27" r="11" fill="#4a8a30"/><circle cx="20" cy="17" r="8" fill="#5fa23d"/>`);
const baobab = (x: number, y: number, s = 1) =>
  P(x, y, 70 * s, 78 * s, "0 0 70 78", `<path d="M27 78 L29 36 Q35 30 41 36 L43 78Z" fill="#8a5a33"/><path d="M30 40 Q18 28 10 30 M40 40 Q52 26 60 28 M33 36 Q30 22 26 16 M37 36 Q42 20 46 14" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="10" cy="27" rx="10" ry="6" fill="#5f8a2e"/><ellipse cx="60" cy="25" rx="10" ry="6" fill="#5f8a2e"/><ellipse cx="26" cy="13" rx="10" ry="6" fill="#6b9a34"/><ellipse cx="47" cy="11" rx="10" ry="6" fill="#6b9a34"/>`);
const acacia = (x: number, y: number, s = 1) =>
  P(x, y, 80 * s, 56 * s, "0 0 80 56", `<path d="M38 56 L40 24 M40 30 L26 18 M40 28 L56 16" stroke="#6b4220" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="14" rx="38" ry="9" fill="#4f7d2a"/><ellipse cx="40" cy="11" rx="30" ry="6" fill="#66993a"/>`);
const hut = (x: number, y: number, s = 1) =>
  P(x, y, 54 * s, 50 * s, "0 0 54 50", `<rect x="9" y="24" width="36" height="24" rx="3" fill="#d79a5a"/><rect x="22" y="32" width="10" height="16" rx="5" fill="#6b4220"/><path d="M2 27 L27 3 L52 27Z" fill="#c9a04a"/><path d="M2 27 L27 3 L52 27" stroke="#9c7428" stroke-width="2" fill="none"/>`);
const palm = (x: number, y: number, s = 1) =>
  P(x, y, 50 * s, 70 * s, "0 0 50 70", `<path d="M24 70 Q22 40 28 18" stroke="#8a5a33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M28 18 Q10 8 2 20 M28 18 Q42 6 48 18 M28 18 Q20 2 10 4 M28 18 Q36 0 44 4" stroke="#3f8a3a" stroke-width="6" fill="none" stroke-linecap="round"/>`);
const giraffe = (x: number, y: number) =>
  P(x, y, 44, 64, "0 0 44 64", `<path d="M14 40 L14 62 M20 42 L20 62 M30 42 L30 62 M36 40 L36 62" stroke="#c98a3b" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="25" cy="40" rx="14" ry="7" fill="#e9b04b"/><path d="M34 38 L38 10" stroke="#e9b04b" stroke-width="6" stroke-linecap="round"/><ellipse cx="40" cy="8" rx="5" ry="3.5" fill="#e9b04b"/><circle cx="21" cy="39" r="2" fill="#a86a2a"/><circle cx="28" cy="41" r="2" fill="#a86a2a"/><circle cx="36" cy="24" r="1.6" fill="#a86a2a"/>`, "animation:jr-graze 6s ease-in-out infinite alternate");
const rocket = (x: number, y: number) =>
  P(x, y, 40, 70, "0 0 40 70", `<path d="M20 2 Q34 18 32 46 L8 46 Q6 18 20 2Z" fill="#fff"/><circle cx="20" cy="24" r="6" fill="#5ec8ff" stroke="#f07f2a" stroke-width="3"/><path d="M8 38 L0 52 L8 48Z M32 38 L40 52 L32 48Z" fill="#f07f2a"/><path d="M12 46 Q20 70 28 46Z" fill="#ffc65a"/>`, "transform:rotate(18deg);animation:jr-hover 3s ease-in-out infinite alternate");
const boat = (x: number, y: number) =>
  P(x, y, 60, 64, "-30 -30 60 64", `<path d="M-26 22 L26 22 L18 34 L-18 34Z" fill="#8a5528"/><path d="M0 -26 L0 22" stroke="#5a3418" stroke-width="3"/><path d="M2 -24 Q30 0 2 18Z" fill="#fff7e6"/>`, "animation:jr-bob 4s ease-in-out infinite alternate");

function decor(w: number, H: number) {
  const L = (f: number) => Math.max(0, f * w);
  return [
    hut(L(0.04), H - 640, 1),
    hut(L(0.2), H - 600, 0.8),
    tree(L(0.86), H - 520, 1.2),
    tree(L(0), H - 520, 0.9),
    tree(L(0.74), H - 700, 0.8),
    baobab(L(0.8), H - 880, 1.1),
    acacia(L(0), H - 800),
    giraffe(L(0.9), H - 960),
    acacia(L(0.62), H - 1070, 0.8),
    baobab(L(0), H - 960, 0.9),
    palm(L(0.86), H - 1062, 0.9),
    palm(L(0.03), H - 1050, 0.8),
    boat(L(0.74), H - 1320),
    rocket(L(0.08), Math.max(200, H - 2160)),
  ].join("");
}

const FLIES = Array.from({ length: 34 }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 53.7 + k * 7.3) + 1) / 2) * 100;
  return `<i style="left:${r(1).toFixed(1)}%;top:${(30 + r(2) * 0.7).toFixed(1)}%;animation-delay:${(r(3) / 25).toFixed(2)}s,${(r(4) / 40).toFixed(2)}s"></i>`;
}).join("");

const STARS = Array.from({ length: 70 }, (_, i) => {
  // fixed positions so the sky does not reshuffle on every render
  const r = (k: number) => ((Math.sin(i * 97.13 + k * 13.7) + 1) / 2) * 100;
  return `<i style="left:${r(1).toFixed(1)}%;top:${r(2).toFixed(1)}%;animation-delay:${(r(3) / 33).toFixed(2)}s;transform:scale(${(0.5 + r(4) / 100).toFixed(2)})"></i>`;
}).join("");

const SCENERY = `
<svg class="jr-layer" style="bottom:1300px;height:520px" viewBox="0 0 400 520" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="jmtA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f86c9"/><stop offset="1" stop-color="#b9c4ea"/></linearGradient>
    <linearGradient id="jmtB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f78b8"/><stop offset="1" stop-color="#a9c6e8"/></linearGradient>
    <linearGradient id="jmist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9f8" stop-opacity="0"/><stop offset="1" stop-color="#cfe9f8"/></linearGradient>
  </defs>
  <path d="M0 520 L0 300 Q40 270 80 230 L140 150 Q170 118 205 92 Q230 76 250 96 L300 160 Q340 210 400 250 L400 520Z" fill="url(#jmtA)"/>
  <path d="M168 128 Q190 100 205 92 Q228 78 250 96 L268 118 Q252 112 242 124 Q232 110 222 122 Q210 108 198 124 Q186 114 168 128Z" fill="#f7f8ff"/>
  <path d="M0 520 L0 360 Q60 330 110 300 Q150 280 190 300 Q240 320 300 290 Q350 270 400 300 L400 520Z" fill="url(#jmtB)"/>
  <rect x="0" y="330" width="400" height="190" fill="url(#jmist)"/>
</svg>
<svg class="jr-layer" style="bottom:1000px;height:380px" viewBox="0 0 400 380" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="jsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc3ec"/><stop offset=".5" stop-color="#2f9ed8"/><stop offset="1" stop-color="#2380bd"/></linearGradient></defs>
  <path d="M0 380 L0 20 Q100 8 200 16 T400 14 L400 380Z" fill="url(#jsea)"/>
  <g fill="none" stroke="#d8f2ff" stroke-width="2.6" stroke-linecap="round" opacity=".75">
    <path d="M30 90 q8 -6 16 0 t16 0"/><path d="M262 120 q8 -6 16 0 t16 0"/><path d="M120 190 q8 -6 16 0 t16 0"/><path d="M330 230 q8 -6 16 0 t16 0"/><path d="M40 270 q8 -6 16 0 t16 0"/>
  </g>
</svg>
<svg class="jr-layer" style="bottom:560px;height:520px" viewBox="0 0 400 520" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="jsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe6b8"/><stop offset="1" stop-color="#f1cf86"/></linearGradient>
    <linearGradient id="jsav1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efc25a"/><stop offset="1" stop-color="#dfa53f"/></linearGradient>
    <linearGradient id="jsav2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a03e"/><stop offset="1" stop-color="#c58a31"/></linearGradient>
  </defs>
  <path d="M0 520 L0 70 Q90 46 200 66 T400 58 L400 520Z" fill="url(#jsand)"/>
  <path d="M0 78 Q90 52 200 72 T400 64" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>
  <path d="M0 520 L0 170 Q140 120 260 160 T400 150 L400 520Z" fill="url(#jsav1)"/>
  <path d="M0 520 L0 300 Q120 250 240 290 T400 280 L400 520Z" fill="url(#jsav2)"/>
</svg>
<svg class="jr-layer" style="bottom:300px;height:420px" viewBox="0 0 400 420" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="jg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7cf5a"/><stop offset="1" stop-color="#93b847"/></linearGradient>
    <linearGradient id="jg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dbb48"/><stop offset="1" stop-color="#6ea03a"/></linearGradient>
  </defs>
  <path d="M0 420 L0 90 Q110 40 220 80 T400 66 L400 420Z" fill="url(#jg1)"/>
  <path d="M0 420 L0 220 Q130 170 250 210 T400 200 L400 420Z" fill="url(#jg2)"/>
</svg>`;
