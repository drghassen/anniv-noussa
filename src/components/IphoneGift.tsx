import Image from "next/image";
import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, CircleCheck, Copy, Ellipsis, Share, SquarePlus } from "lucide-react";
import { Modal, Star } from "./Shared";

export const guideSeen = "monastir-guide-iphone";
export type PhoneView = "web" | "embedded" | "installed" | null;
export function phoneView(): PhoneView {
  const preview = process.env.NODE_ENV === "development"
    && new URLSearchParams(location.search).get("iphone") === "1";
  const ua = navigator.userAgent;
  if (!preview && !/iPhone|iPod/i.test(ua)) return null;
  if ((navigator as Navigator & { standalone?: boolean }).standalone ||
      matchMedia("(display-mode: standalone)").matches) return "installed";
  if (!preview && (!/Safari/i.test(ua) || /Instagram|FBAN|FBAV|Messenger|TikTok|Line\//i.test(ua)))
    return "embedded";
  return "web";
}

function Emblem() {
  return (
    <div className="appEmblem" aria-hidden="true">
      <Star size={19} /><Star size={9} />
      <Image src="/icons/lettre-180.png" alt="" width={78} height={78} unoptimized loading="eager" />
      <Star size={23} /><Star size={11} />
    </div>
  );
}

export default function IphoneGift({ embedded, initial }: { embedded: boolean; initial: boolean }) {
  const [open, show] = useState(initial);
  const [copy, copied] = useState<"ready" | "manual" | "ok">("ready");
  function close() {
    try { localStorage.setItem(guideSeen, "oui"); } catch {}
    show(false);
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      copied("ok");
    } catch {
      copied("manual");
    }
  }
  return (
    <>
      <button
        className="installGuide"
        aria-haspopup="dialog"
        onClick={() => { copied("ready"); show(true); }}
      >
        <SquarePlus size={17} /> Installer sur mon iPhone
      </button>
      {open && createPortal(
        <Modal label="Installer mon cadeau sur iPhone" mode="phoneGuide" close={close}>
          <Emblem />
          <h2>Installe ton cadeau <em>sur ton iPhone</em></h2>
          {embedded ? (
            <>
              <p className="safariHelp">Copie le lien et ouvre-le dans Safari pour ajouter ton cadeau à l’écran d’accueil.</p>
              <button className="action copyAction" onClick={copyLink} aria-live="polite">
                {copy === "ok" ? <><Check size={18} /> Lien copié</> : <><Copy size={18} /> Copier le lien</>}
              </button>
              {copy === "manual" && (
                <input className="copyURL" aria-label="Lien à copier" value={location.href} readOnly onFocus={e => e.currentTarget.select()} />
              )}
              <button className="link" onClick={close}>Continuer ici</button>
            </>
          ) : (
            <>
              <ol className="phoneSteps" role="list">
                <li>
                  <Share aria-hidden="true" />
                  <span>Dans Safari, touche <strong>Partager</strong>. Si besoin, ouvre le menu <Ellipsis size={19} aria-label="Plus" />.</span>
                </li>
                <li>
                  <SquarePlus aria-hidden="true" />
                  <span>Fais défiler les options et choisis <strong>Sur l’écran d’accueil</strong>.</span>
                </li>
                <li>
                  <CircleCheck aria-hidden="true" />
                  <span>Active <strong>Ouvrir comme app web</strong> si proposé, puis touche <strong>Ajouter</strong>.</span>
                </li>
              </ol>
              <button className="action continueGift" onClick={close}>Continuer ici <ArrowRight size={18} /></button>
              <p className="phoneNote">L’icône « Mon cadeau » ouvrira l’app avec une connexion Internet.</p>
            </>
          )}
        </Modal>,
        document.body,
      )}
    </>
  );
}
