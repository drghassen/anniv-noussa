import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, CircleCheck, Copy, Download, Ellipsis, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import { Modal, Star } from "./Shared";

// Keep the original key so returning iPhone visitors keep their preference.
export const guideSeen = "monastir-guide-iphone";
type InstallRequest = Event & {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
};
type InstallAction = () => Promise<void>;

export function useGiftInstall() {
  const [request, setRequest] = useState<InstallRequest | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      setRequest(event as InstallRequest);
    }
    function finish() {
      setInstalled(true);
      setRequest(null);
      try { localStorage.setItem(guideSeen, "oui"); } catch {}
    }
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", finish);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", finish);
    };
  }, []);
  async function install() {
    if (!request) return;
    // Browsers allow just one invocation per event.
    setRequest(null);
    try {
      const choice = await request.prompt();
      if (choice?.outcome === "accepted") setInstalled(true);
    } catch {
      // Keep the manual steps available when the browser refuses the request.
    }
  }
  return installed ? null : { install: request ? install : null };
}

function installationGuide() {
  const preview = process.env.NODE_ENV === "development"
    && new URLSearchParams(location.search).get("iphone") === "1";
  const ua = navigator.userAgent;
  if ((navigator as Navigator & { standalone?: boolean }).standalone ||
      matchMedia("(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)").matches) return null;
  const ipad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const ios = preview || ipad || /iPhone|iPod/i.test(ua);
  const android = /Android/i.test(ua);
  const embedded = !preview && (/Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok|Line\/|; wv\b/i.test(ua)
    || (ios && !/Safari|CriOS|FxiOS|EdgiOS/i.test(ua)));
  const device = ios ? (ipad ? "iPad" : "iPhone") : android ? "appareil Android"
    : /Windows/i.test(ua) ? "PC" : /Macintosh/i.test(ua) ? "Mac" : "appareil";
  const browser = ios ? "Safari" : android ? "Chrome" : /Edg\//.test(ua) ? "Edge"
    : /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome/.test(ua) ? "Safari" : "Chrome";
  const needsBrowser = embedded || (!ios && browser === "Chrome" && !/Chrome\//.test(ua));
  return { device, browser, needsBrowser, ios, android };
}

type Guide = NonNullable<ReturnType<typeof installationGuide>>;

function InstallSteps({ ios, android, browser }: Guide) {
  if (ios) return (
    <>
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
    </>
  );
  if (android) return (
    <>
      <li><EllipsisVertical aria-hidden="true" /><span>Dans Chrome, ouvre le menu <strong>⋮</strong> à droite de la barre d’adresse.</span></li>
      <li><SquarePlus aria-hidden="true" /><span>Choisis <strong>Installer et créer un raccourci</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.</span></li>
      <li><CircleCheck aria-hidden="true" /><span>Touche <strong>Installer</strong> ou <strong>Ajouter</strong> pour confirmer.</span></li>
    </>
  );
  if (browser === "Safari") return (
    <>
      <li><Share aria-hidden="true" /><span>Dans Safari, ouvre le menu <strong>Fichier</strong>.</span></li>
      <li><SquarePlus aria-hidden="true" /><span>Choisis <strong>Ajouter au Dock</strong>. Si l’option manque, ouvre le lien dans Chrome.</span></li>
      <li><CircleCheck aria-hidden="true" /><span>Confirme avec <strong>Ajouter</strong>.</span></li>
    </>
  );
  return (
    <>
      <li><Ellipsis aria-hidden="true" /><span>Dans {browser}, ouvre le menu <strong>{browser === "Edge" ? "…" : "⋮"}</strong> en haut à droite.</span></li>
      <li>
        <SquarePlus aria-hidden="true" />
        {browser === "Edge" ?
          <span>Choisis <strong>Applications</strong>, puis <strong>Installer ce site en tant qu’application</strong>.</span> :
          <span>Choisis <strong>Caster, enregistrer et partager</strong>, puis <strong>Installer la page en tant qu’appli</strong>.</span>}
      </li>
      <li><CircleCheck aria-hidden="true" /><span>Clique sur <strong>Installer</strong> pour confirmer.</span></li>
    </>
  );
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

export default function InstallGift({ install, initial }: { install: InstallAction | null; initial: boolean }) {
  const [guide] = useState(installationGuide);
  const [open, show] = useState(initial);
  const [copy, copied] = useState<"ready" | "manual" | "ok">("ready");
  if (!guide) return null;
  const { device, browser, needsBrowser } = guide;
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
        <SquarePlus size={17} /> Installer sur mon {device}
      </button>
      {open && createPortal(
        <Modal label={`Installer mon cadeau sur ${device}`} mode="phoneGuide" close={close}>
          <Emblem />
          <h2>Installe ton cadeau{" "}<em>sur ton {device}</em></h2>
          {install ? (
            <>
              <button className="action copyAction" onClick={install}>
                <Download size={18} /> Installer mon cadeau
              </button>
              <button className="link continueGift" onClick={close}>Continuer ici</button>
              <p className="phoneNote">Une connexion Internet est nécessaire pour ouvrir ton cadeau.</p>
            </>
          ) : needsBrowser ? (
            <>
              <p className="safariHelp">Copie le lien et ouvre-le dans {browser} pour installer ton cadeau.</p>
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
                <InstallSteps {...guide} />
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
