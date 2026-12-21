"use client";

import {
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, Maximize, Minimize } from "lucide-react";
import type { Contents, Scene } from "@/lib/model";
import { scenes } from "@/lib/model";
import { Star } from "./Shared";
import { Cake, Wishes } from "@/scenes/Celebration";
import { Letter, Finale } from "@/scenes/Letters";
import Album from "@/scenes/Album";
import Music from "./Music";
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
  const [selected, select] = useState("");
  const [full, setFull] = useState(false);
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
  useEffect(() => {
    const onFull = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFull);
    const raf = requestAnimationFrame(() => setReady(true));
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
    if (to === "voyage") window.dispatchEvent(new Event("quiet"));
    setScene(to);
  }
  const props = { gift, go, reduced };
  const parts = {
    voyage: <Journey {...props} />,
    secret: <Secret {...props} unlock={unlock} />,
    revelation: <Reveal {...props} />,
    album: (
      <Album {...props} items={items} selected={selected} select={select} />
    ),
    gateau: <Cake {...props} />,
    etoiles: <Wishes {...props} />,
    amitie: <Letter {...props} chapter={0} />,
    distance: <Letter {...props} chapter={1} />,
    final: <Finale {...props} items={items} />,
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className={`world ${scene}`} data-scene={scene} data-ready={ready}>
        <div className="sky" aria-hidden="true" />
        <div className="veil" aria-hidden="true" />
        <header className="topbar">
          {index === 0 ? (
            <div className="mark">
              <Star size={28} />
              {gift.name}
            </div>
          ) : (
            <button className="back" onClick={() => go(scenes[index - 1])}>
              <ArrowLeft size={18} />
              Retour
            </button>
          )}
          <div className="tools">
            <Music key={gift.music} src={gift.music} />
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
