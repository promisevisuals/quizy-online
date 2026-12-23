/**
 * School at Home language picker.
 *
 * The menus, buttons and screen labels are translated by hand (public/i18n/<code>.json, made from
 * scripts/i18n-master.json). Translation works on the page itself: a watcher swaps every known English label
 * for the chosen language and keeps doing so as screens change, so no screen has to be rewritten.
 * Lesson text, stories and quiz questions are left in English (they are not in the word list).
 * Anything inside an element with data-no-i18n is never touched.
 */
import { useSyncExternalStore } from "react";

export type LangCode = "en" | "ha" | "yo" | "ig" | "pcm" | "fr" | "ar" | "es" | "pt" | "zh";
export const LANGS: { code: LangCode; native: string; english: string; dir?: "rtl"; html: string }[] = [
  { code: "en", native: "English", english: "English", html: "en" },
  { code: "ha", native: "Hausa", english: "Hausa", html: "ha" },
  { code: "yo", native: "Yorùbá", english: "Yoruba", html: "yo" },
  { code: "ig", native: "Igbo", english: "Igbo", html: "ig" },
  { code: "pcm", native: "Naijá", english: "Nigerian Pidgin", html: "pcm" },
  { code: "fr", native: "Français", english: "French", html: "fr" },
  { code: "ar", native: "العربية", english: "Arabic", dir: "rtl", html: "ar" },
  { code: "es", native: "Español", english: "Spanish", html: "es" },
  { code: "pt", native: "Português", english: "Portuguese", html: "pt" },
  { code: "zh", native: "中文（简体）", english: "Chinese (Simplified)", html: "zh-Hans" },
];
const KEY = "school-lang";

type Dict = { words: Record<string, string>; patterns: [string, string][] };
let lang: LangCode = "en";
let dict: Dict | null = null;
type Pattern = { re: RegExp; names: string[]; out: string };
let compiled: Pattern[] = [];
const listeners = new Set<() => void>();

try {
  const saved = localStorage.getItem(KEY) as LangCode | null;
  if (saved && LANGS.some((l) => l.code === saved)) lang = saved;
} catch {
  /* private mode */
}

export const getLang = () => lang;
export function useLang(): LangCode {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => lang,
    () => "en",
  );
}

/** Translate one English label now (for code that builds strings itself). */
export function tr(en: string): string {
  if (!dict) return en;
  const k = en.replace(/\s+/g, " ").trim();
  if (!k) return en;
  const hit = dict.words[k];
  if (hit) return en.replace(k, hit);
  for (const p of compiled) {
    const m = k.match(p.re);
    if (!m) continue;
    const val: Record<string, string> = {};
    p.names.forEach((n, i) => (val[n] = /^[a-c]$/.test(n) ? tr(m[i + 1] ?? "") : (m[i + 1] ?? "")));
    return en.replace(k, p.out.replace(/\{([0-9a-c])\}/g, (_, n: string) => val[n] ?? ""));
  }
  return en;
}

/** {0}..{9} stand for numbers; {a}..{c} stand for any words (which are translated too if known). */
function compile([en, out]: [string, string]): Pattern {
  const names: string[] = [];
  const src = en.split(/(\{[0-9a-c]\})/).map((part) => {
    const t = part.match(/^\{([0-9a-c])\}$/);
    if (!t) return part.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
    names.push(t[1]!);
    return /[0-9]/.test(t[1]!) ? "(\\d[\\d,.]*)" : "(.+?)";
  });
  return { re: new RegExp(`^${src.join("")}$`), names, out };
}

/* ---------- the page watcher ---------- */
const ATTRS = ["aria-label", "placeholder", "title"] as const;
const origText = new WeakMap<Text, string>();
const lastText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
let observer: MutationObserver | null = null;
let busy = false;

const skip = (el: Element | null) => !!el?.closest("[data-no-i18n], .sh-word, .sh-opt, script, style, textarea, input, [contenteditable]");

function doText(n: Text) {
  if (skip(n.parentElement)) return;
  const cur = n.nodeValue ?? "";
  // Text changed by the app since we last wrote it: that is the new English.
  if (lastText.get(n) !== cur) origText.set(n, cur);
  const en = origText.get(n) ?? cur;
  const out = lang === "en" ? en : tr(en);
  if (out !== cur) n.nodeValue = out;
  lastText.set(n, out);
}
function doEl(el: Element) {
  if (skip(el)) return;
  let rec = origAttr.get(el);
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur == null) continue;
    if (!rec) origAttr.set(el, (rec = {}));
    const last = rec[`_${a}`];
    if (last !== cur) rec[a] = cur;
    const out = lang === "en" ? rec[a]! : tr(rec[a]!);
    if (out !== cur) el.setAttribute(a, out);
    rec[`_${a}`] = out;
  }
}
function walk(root: Node) {
  if (root.nodeType === 3) return doText(root as Text);
  if (root.nodeType !== 1) return;
  const el = root as Element;
  doEl(el);
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) doText(n as Text);
    else doEl(n as Element);
  }
}
function run(fn: () => void) {
  if (busy) return;
  busy = true;
  try {
    fn();
  } finally {
    observer?.takeRecords();
    busy = false;
  }
}
function startWatcher() {
  if (observer || typeof MutationObserver === "undefined") return;
  observer = new MutationObserver((recs) =>
    run(() => {
      for (const r of recs) {
        if (r.type === "characterData") doText(r.target as Text);
        else if (r.type === "attributes") doEl(r.target as Element);
        else r.addedNodes.forEach(walk);
      }
    }),
  );
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
}

function applyDocLang() {
  const info = LANGS.find((l) => l.code === lang)!;
  document.documentElement.lang = info.html;
  document.documentElement.dir = info.dir ?? "ltr";
  document.documentElement.dataset.lang = lang;
}

async function load(code: LangCode): Promise<Dict | null> {
  if (code === "en") return null;
  const res = await fetch(`/i18n/${code}.json?v=1`);
  if (!res.ok) throw new Error(`language file ${code} missing`);
  return (await res.json()) as Dict;
}

/** Switch language: loads the word list, then re-labels the whole page. */
export async function setLang(code: LangCode) {
  try {
    const d = await load(code);
    lang = code;
    dict = d;
    compiled = (d?.patterns ?? []).map(compile);
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* private mode */
    }
    applyDocLang();
    startWatcher();
    run(() => walk(document.body));
    listeners.forEach((f) => f());
  } catch {
    /* offline and not cached yet: stay in the current language */
  }
}

/** Call once when the School app starts. */
export function initLang() {
  if (typeof document === "undefined") return;
  applyDocLang();
  if (lang !== "en") void setLang(lang);
}

/** The locale to write dates in for the chosen language (falls back to British English if the phone lacks it). */
export function dateLocale(code: LangCode = lang): string {
  const want = code === "en" ? "en-GB" : code === "pcm" ? "en-NG" : LANGS.find((l) => l.code === code)!.html;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([want]).length ? want : "en-GB";
  } catch {
    return "en-GB";
  }
}
