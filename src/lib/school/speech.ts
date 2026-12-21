/** Read-aloud and "say it" helpers built on the browser's own speech engine (works offline on most phones). */

let voice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (typeof speechSynthesis === "undefined") return null;
  const vs = speechSynthesis.getVoices();
  voice =
    vs.find((v) => v.lang === "en-GB" && /female|libby|sonia|serena|kate|google uk english female/i.test(v.name)) ??
    vs.find((v) => v.lang === "en-GB") ??
    vs.find((v) => v.lang === "en-NG") ??
    vs.find((v) => v.lang.startsWith("en")) ??
    null;
  return voice;
}
if (typeof speechSynthesis !== "undefined") {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export const canSpeak = () => typeof speechSynthesis !== "undefined";

let slowAll = false;
/** The "slower reading voice" setting. */
export function setSlowVoice(on: boolean) {
  slowAll = on;
}

/** Speaks text. `slow` is for learners sounding words out. Calls `onEnd` when finished. */
export function speak(text: string, opts: { slow?: boolean; onEnd?: () => void } = {}) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/___/g, "blank").replace(/[☐]/g, "box").replace(/₦/g, "naira "));
  u.lang = "en-GB";
  if (voice ?? pickVoice()) u.voice = voice;
  u.rate = opts.slow ? 0.6 : slowAll ? 0.72 : 0.9;
  u.pitch = 1.05;
  if (opts.onEnd) u.onend = opts.onEnd;
  speechSynthesis.speak(u);
}

/**
 * Reads text aloud and reports the character position of each word as it is spoken
 * (for highlighting words in a story). Phones that don't report words still read the text.
 */
export function speakTracked(text: string, onWord: (charIndex: number) => void, onEnd?: () => void) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  if (voice ?? pickVoice()) u.voice = voice;
  u.rate = slowAll ? 0.72 : 0.85;
  u.pitch = 1.05;
  u.onboundary = (e) => {
    if (e.name === "word" || e.name === undefined) onWord(e.charIndex);
  };
  u.onend = () => onEnd?.();
  speechSynthesis.speak(u);
}

/** Says each syllable with a short pause, then the whole word. */
export function speakSyllables(parts: string[], word: string) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const say = (t: string, rate: number) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "en-GB";
    if (voice) u.voice = voice;
    u.rate = rate;
    speechSynthesis.speak(u);
  };
  for (const p of parts) say(p.toLowerCase(), 0.55);
  say(word, 0.75);
}

export const stopSpeaking = () => canSpeak() && speechSynthesis.cancel();

type Rec = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null };
function recCtor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const canListen = () => !!recCtor();

const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();

/** Listens for one word. Resolves "yes" if it was heard, "no" if something else, "none" on silence/error. */
export function listenFor(word: string): Promise<{ result: "yes" | "no" | "none"; heard: string }> {
  const C = recCtor();
  if (!C) return Promise.resolve({ result: "none", heard: "" });
  return new Promise((resolve) => {
    const r = new C();
    r.lang = "en-GB";
    r.interimResults = false;
    r.maxAlternatives = 5;
    let done = false;
    const finish = (v: { result: "yes" | "no" | "none"; heard: string }) => {
      if (done) return;
      done = true;
      resolve(v);
    };
    r.onresult = (e) => {
      const alts = Array.from(e.results[0] ?? []).map((a) => norm(a.transcript));
      const target = norm(word);
      const hit = alts.some((a) => a === target || a.split(" ").includes(target));
      finish({ result: hit ? "yes" : "no", heard: alts[0] ?? "" });
    };
    r.onerror = () => finish({ result: "none", heard: "" });
    r.onend = () => finish({ result: "none", heard: "" });
    try {
      r.start();
      setTimeout(() => {
        try {
          r.stop();
        } catch {
          /* already stopped */
        }
      }, 5000);
    } catch {
      finish({ result: "none", heard: "" });
    }
  });
}
