/**
 * Copyright & legal notice shared by every Promise Visuals app (Quizy, King's Bible Quest, School @ Home).
 * Open it with openLegal(), with <LegalLink />, or by visiting any app with ?legal in the address.
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { APP } from "@/lib/app";

const EVENT = "pv-open-legal";
export const openLegal = () => window.dispatchEvent(new Event(EVENT));
const UPDATED = "23 December 2026";
const CONTACT = "uchepromiseok@gmail.com";

export function LegalLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={`pv-legal-link ${className}`} onClick={openLegal}>
      © {new Date().getFullYear()} PromiseVisuals™ · Copyright &amp; legal
    </button>
  );
}

/** Mount once per app. Listens for openLegal() and for ?legal in the address. */
export function LegalHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(EVENT, on);
    if (new URLSearchParams(window.location.search).has("legal")) setOpen(true);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="pv-legal-scrim" onClick={() => setOpen(false)}>
      <article className="pv-legal" role="dialog" aria-modal="true" aria-labelledby="pv-legal-h" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 id="pv-legal-h">Copyright &amp; legal notice</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close">
            <X aria-hidden />
          </button>
        </header>
        <p className="pv-legal-lead">
          © {new Date().getFullYear()} PromiseVisuals Digital Services. All rights reserved.
        </p>

        <h3>Who owns this app</h3>
        <p>
          {APP.name} is made and owned by PromiseVisuals Digital Services, a business name registered in Nigeria with the Corporate Affairs Commission (CAC) under the Companies
          and Allied Matters Act 2020, Business Name Registration No. 10025400. PromiseVisuals™ is our trademark. The Nigerian Trademarks Registry has accepted our application and published it in the Trade Marks Journal; the certificate of registration will follow.
          Our app names and logos, including Quizy, King’s Bible Quest and School @ Home, are also our marks.
        </p>

        <h3>What is protected</h3>
        <p>
          Everything we created in our apps is protected by copyright under the Nigerian Copyright Act 2022 and international copyright treaties. That includes the code, the
          design and layout, logos, drawings and illustrations, characters, stories, lessons, questions and quizzes, games, sounds and written text.
        </p>

        <h3>What you may do</h3>
        <ul>
          <li>Use our apps for personal, family, classroom and church learning.</li>
          <li>Share links to our apps with anyone.</li>
          <li>Print the certificates and pages our apps offer, for your own use.</li>
        </ul>

        <h3>What you may not do without our written permission</h3>
        <ul>
          <li>Copy, download, re-upload, sell or republish our content, drawings, stories, lessons or questions.</li>
          <li>Copy our designs or make look-alike apps or websites.</li>
          <li>Use the PromiseVisuals name, our app names or our logos in a way that suggests we made, own or support something we did not.</li>
          <li>Remove or hide our name, credits or this notice.</li>
        </ul>

        <h3>Content from others</h3>
        <p>
          Bible verses are from the King James Version, which is public domain. Some photos come from Unsplash under the Unsplash License, and some paintings come from
          Wikimedia Commons, credited where they appear. Learning links open other free websites, which belong to their own creators.
        </p>

        <h3>Report copying or misuse</h3>
        <p>
          If you see our work copied or our name misused, email <a href={`mailto:${CONTACT}?subject=${encodeURIComponent("Copyright or trademark report")}`}>{CONTACT}</a> with a
          link or screenshot. We take every report seriously and will take action, including legal action where needed.
        </p>

        <p className="pv-legal-small">We may update this notice from time to time. Last updated {UPDATED}.</p>
      </article>
    </div>,
    document.body,
  );
}
