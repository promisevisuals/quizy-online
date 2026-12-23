/** The language button for the side menu and Settings, and the list it opens. */
import { Check, Languages, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LANGS, setLang, useLang, type LangCode } from "@/lib/school/i18n";

/** Switched on once every language file is in place. */
const READY = true;

export function LanguageButton({ className = "" }: { className?: string }) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  if (!READY) return null;
  const cur = LANGS.find((l) => l.code === lang)!;
  return (
    <>
      <button type="button" className={`sx-lang-btn ${className}`} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Languages aria-hidden />
        <span>
          <small>Language</small>
          <b data-no-i18n>{cur.native}</b>
        </span>
      </button>
      {open && createPortal(<LanguageSheet onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function LanguageSheet({ onClose }: { onClose: () => void }) {
  const lang = useLang();
  const [busy, setBusy] = useState<LangCode | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const pick = async (c: LangCode) => {
    setBusy(c);
    await setLang(c);
    setBusy(null);
    onClose();
  };
  return (
    <div className="sx-lang-scrim" onClick={onClose}>
      <div className="sx-lang-sheet" role="dialog" aria-modal="true" aria-labelledby="sx-lang-h" onClick={(e) => e.stopPropagation()}>
        <div className="sx-lang-head">
          <h2 id="sx-lang-h">Choose your language</h2>
          <button type="button" className="sx-lang-x" onClick={onClose} aria-label="Close">
            <X aria-hidden />
          </button>
        </div>
        <p className="sx-lang-note">Menus and buttons change to your language. Lessons and stories stay in English for now.</p>
        <ul className="sx-lang-list" data-no-i18n>
          {LANGS.map((l) => (
            <li key={l.code}>
              <button type="button" className={l.code === lang ? "is-on" : ""} onClick={() => void pick(l.code)} lang={l.html} dir={l.dir ?? "ltr"} aria-pressed={l.code === lang}>
                <span>
                  <b>{l.native}</b>
                  {l.native !== l.english && <small>{l.english}</small>}
                </span>
                {busy === l.code ? <i className="sx-lang-spin" aria-hidden /> : l.code === lang ? <Check aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
