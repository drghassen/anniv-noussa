"use client";

import {
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, Maximize, Minimize, Pointer } from "lucide-react";
import GestureGuide from "./GestureGuide";
import type { Contents, Scene } from "@/lib/model";
import { scenes } from "@/lib/model";
import { Star } from "./Shared";
import { Cake, Wishes } from "@/scenes/Celebration";
import { Letter, Finale } from "@/scenes/Letters";
import Album from "@/scenes/Album";
import Harbour from "./Harbour";
import Music from "./Music";
import IphoneGift, { guideSeen, phoneView, type PhoneView } from "./IphoneGift";
import Capsule from "@/scenes/Capsule";
import Circuit from "@/scenes/Circuit";
import Journey from "@/scenes/Journey";
import { Secret, Reveal } from "@/scenes/Paper";

const motionQuery = "(prefers-reduced-motion: reduce)";
function listen(change: () => void) {
  const q = matchMedia(motionQuery);
  q.addEventListener("change", change);
  return () => q.removeEventListener("change", change);
}
export default function Experience({
  start,
  ...cover
}: Contents & { start: Scene }) {
  const [unlocked, unlock] = useState<Contents | null>(null);
  const { gift, items } = unlocked ?? cover;
  const [scene, setScene] = useState(start);
  const [albumFromFinal, setAlbumFromFinal] = useState(false);
  const [pocket, open] = useState<"capsule" | "circuit" | null>(null);
  const [returning, remember] = useState(false);
  const shortcut = useRef(false);
  const [selected, select] = useState("");
  const [full, setFull] = useState(false);
  const [hints, setHints] = useState(true);
  const [problem, setProblem] = useState(false);
  const reduced = useSyncExternalStore(
    listen,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
  const before = useRef(start);
  const main = useRef<HTMLElement>(null);
  const index = scenes.indexOf(scene);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState<PhoneView>(null);
  const [prompt, setPrompt] = useState(start === "voyage");
  useEffect(() => {
    const onFull = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFull);
    const raf = requestAnimationFrame(() => {
      setReady(true);
      setPhone(phoneView());
      try {
        remember(localStorage.getItem("lettres-ouvertes") === "oui");
        if (localStorage.getItem(guideSeen)) setPrompt(false);
      } catch {}
    });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("fullscreenchange", onFull);
    };
  }, []);
  useLayoutEffect(() => {
    if (before.current !== scene) {
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
      before.current = scene;
    }
  }, [scene]);
  function go(to: Scene) {
    setAlbumFromFinal(to === "album" && scene === "final");
    if (to === "voyage") {
      setPrompt(false);
      shortcut.current = false;
      window.dispatchEvent(new Event("quiet"));
    }
    if (to === "revelation" && shortcut.current) {
      shortcut.current = false;
      setScene("final");
      open("capsule");
      return;
    }
    setScene(to);
  }
  const props = { gift, go, reduced };
  const parts = {
    voyage: (
      <Journey
        {...props}
        install={phone && phone !== "installed" &&
          <IphoneGift embedded={phone === "embedded"} initial={prompt} />}
        returnLetters={
          returning
            ? () => {
                shortcut.current = true;
                go("secret");
              }
            : undefined
        }
      />
    ),
    secret: <Secret {...props} unlock={unlock} />,
    revelation: <Reveal {...props} />,
    album: (
      <Album {...props} items={items} selected={selected} select={select} />
    ),
    gateau: <Cake {...props} />,
    etoiles: <Wishes {...props} engineer={() => open("circuit")} />,
    amitie: <Letter {...props} chapter={0} />,
    distance: <Letter {...props} chapter={1} />,
    final: (
      <Finale
        {...props}
        items={items}
        letters={() => {
          remember(true);
          open("capsule");
        }}
        engineer={() => open("circuit")}
      />
    ),
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className={`world ${scene}`} data-scene={scene} data-ready={ready}>
        <div className="sky" aria-hidden="true">
          {!reduced && (scene === "voyage" || scene === "final") && <Harbour />}
        </div>
        <div className="veil" aria-hidden="true" />
        <header className="topbar">
          {index === 0 ? (
            <div className="mark">
              <Star size={28} />
              {gift.name}
            </div>
          ) : (
            <button
              className="back"
              onClick={() => go(albumFromFinal ? "final" : scenes[index - 1])}
            >
              <ArrowLeft size={18} />
              {albumFromFinal ? "Retour au final" : "Retour"}
            </button>
          )}
          <div className="tools">
            <Music key={gift.music} scene={scene} src={gift.music} />
            {ready && document.fullscreenEnabled && (
              <button
                className="round"
                aria-label={full ? "Quitter le plein écran" : "Plein écran"}
                onClick={async () => {
                  try {
                    if (full) await document.exitFullscreen();
                    else await document.documentElement.requestFullscreen();
                  } catch {
                    setProblem(true);
                  }
                }}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            <button
              className="round gestureToggle"
              type="button"
              aria-pressed={hints}
              aria-label="Indices gestuels"
              title={hints ? "Masquer les gestes" : "Afficher les gestes"}
              onClick={() => setHints(!hints)}
            >
              <Pointer />
            </button>
            {problem && <small role="status">Plein écran indisponible</small>}
          </div>
        </header>
        <main
          tabIndex={-1}
          ref={main}
          aria-label={`Chapitre ${index + 1} sur 9`}
        >
          <motion.div
            className="scene"
            key={scene}
            initial={
              scene === start && scene === "voyage" ? false : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.38 }}
          >
            {parts[scene]}
          </motion.div>
        </main>
        {pocket === "capsule" && (
          <Capsule gift={gift} reduced={reduced} close={() => open(null)} />
        )}
        {pocket === "circuit" && (
          <Circuit gift={gift} close={() => open(null)} />
        )}
        {ready && hints && <GestureGuide key={scene} />}
        <footer>
          <div
            className="thread"
            role="img"
            aria-label={`Chapitre ${index + 1} sur 9`}
          >
            {scenes.map((s, i) => (
              <span
                key={s}
                className={i === index ? "current" : i < index ? "past" : ""}
              >
                {i === index && <Star size={18} />}
              </span>
            ))}
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
