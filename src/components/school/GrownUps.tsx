import { type FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Globe, Lock, Mail, Scale, X } from "lucide-react";
import { openLegal } from "@/components/LegalNotice";

/** Other PromiseVisuals apps, in the order the owner asked for. King's Bible Quest stays last. */
const APPS = [
  { name: "Quizy", about: "Quick quiz games for the whole family.", url: "https://quizy.promisevisuals.com", icon: "/icons/quizy-v2-192.png" },
  { name: "King Codes", about: "Make QR codes for links, Wi-Fi, contacts and more.", url: "https://kingcodes.promisevisuals.com", icon: "/icons/pv-kingcodes-192.png" },
  { name: "M King Reads", about: "Read novels and classic books for free.", url: "https://mkingreads.promisevisuals.com", icon: "/icons/pv-mkingreads-192.png" },
  { name: "King's Bible Quest", about: "Illustrated Bible stories and quizzes for children.", url: "https://kings.promisevisuals.com", icon: "/icons/kings-v3-192.png" },
];
const WEBSITE = "https://promisevisuals.com";
const EMAIL = "uchepromiseok@gmail.com";

function newSum() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  return { a, b };
}

export function GrownUpsButton({ onOpen }: { onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="sx-grownups-btn"
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
      >
        <Lock aria-hidden />
        <span>For grown-ups</span>
      </button>
      {open && createPortal(<GrownUps onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function GrownUps({ onClose }: { onClose: () => void }) {
  const [sum, setSum] = useState(newSum);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);
  const [passed, setPassed] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    input.current?.focus();
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const check = (e: FormEvent) => {
    e.preventDefault();
    if (Number(answer) === sum.a * sum.b) {
      setPassed(true);
    } else {
      setWrong(true);
      setAnswer("");
      setSum(newSum());
      input.current?.focus();
    }
  };

  return (
    <div className="gu-backdrop" role="dialog" aria-modal="true" aria-label="For grown-ups" onClick={onClose}>
      <div className="gu-sheet" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="gu-close" onClick={onClose} aria-label="Close">
          <X aria-hidden />
        </button>
        {!passed ? (
          <form className="gu-gate" onSubmit={check}>
            <span className="gu-lock">
              <Lock aria-hidden />
            </span>
            <h2>For grown-ups</h2>
            <p>Please ask a grown-up to answer this question.</p>
            <label className="gu-sum" data-no-i18n>
              <span>
                {sum.a} × {sum.b} =
              </span>
              <input
                ref={input}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={3}
                value={answer}
                onChange={(e) => {
                  setWrong(false);
                  setAnswer(e.target.value.replace(/\D/g, ""));
                }}
                aria-label="Answer"
              />
            </label>
            {wrong && <p className="gu-wrong">That’s not right. Try this one.</p>}
            <button type="submit" className="gu-go" disabled={!answer}>
              Continue
            </button>
          </form>
        ) : (
          <div className="gu-page">
            <h2>More from PromiseVisuals</h2>
            <ul className="gu-apps">
              {APPS.map((app) => (
                <li key={app.name}>
                  <a href={app.url} target="_blank" rel="noopener noreferrer">
                    <img src={app.icon} alt="" width={52} height={52} />
                    <span className="gu-app-text">
                      <b data-no-i18n>{app.name}</b>
                      <span>{app.about}</span>
                    </span>
                    <ExternalLink aria-hidden className="gu-out" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="gu-links">
              <a href={WEBSITE} target="_blank" rel="noopener noreferrer">
                <Globe aria-hidden />
                <span>Visit our website</span>
                <small data-no-i18n>promisevisuals.com</small>
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openLegal();
                }}
              >
                <Scale aria-hidden />
                <span>Copyright notice</span>
              </button>
              <a href={`mailto:${EMAIL}`}>
                <Mail aria-hidden />
                <span>Contact us</span>
                <small data-no-i18n>{EMAIL}</small>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
