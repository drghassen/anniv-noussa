import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mic, MicOff, RotateCcw, Wind } from "lucide-react";
import Image from "next/image";
import { PaperDecor, GoldDust, Laurel } from "@/components/Manuscript";
import { Action, Modal, Star } from "@/components/Shared";
import useBreath from "@/components/useBreath";
import type { SceneProps } from "@/lib/model";

export function Cake({ gift, go, reduced }: SceneProps) {
  const [lit, light] = useState(true);
  const [open, show] = useState(false);
  const reread = useRef<HTMLButtonElement>(null);
  const mic = useBreath(() => light(false));
  useEffect(() => {
    if (lit) return;
    const id = setTimeout(
      () => {
        reread.current?.focus({ preventScroll: true });
        show(true);
      },
      reduced ? 0 : 1190,
    );
    return () => clearTimeout(id);
  }, [lit, reduced]);
  function extinguish() {
    mic.stop();
    light(false);
  }
  return (
    <section className={`party ${lit ? "glowing" : "smoke"}`}>
      <div className="cakeStage">
        <button
          className="cake"
          onClick={extinguish}
          disabled={!lit}
          aria-label="Éteindre les cinq bougies"
        >
          <Image
            width={1080}
            height={810}
            loading="eager"
            src="/art/gateau.webp"
            unoptimized
            alt="Gâteau ivoire, vagues de la Méditerranée en glaçage bleu et croissant doré"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              className="candle"
              key={i}
              style={{
                left: 32 + 9 * i + "%",
                bottom: 80 + (i % 2) * 5 + "%",
                height: 19 + (i % 2) * 2 + "%",
              }}
            >
              <span className="wick" />
              {lit ? (
                <span
                  className="flame"
                  style={{ animationDelay: -i * 0.21 + "s" }}
                />
              ) : (
                <span className="wisp" />
              )}
            </span>
          ))}
          {!lit && (
            <span className="burst" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <i
                  key={i}
                  style={
                    {
                      "--dx": Math.cos(i * 2.4) * (32 + (i % 4) * 4) + "%",
                      "--dy": -26 + Math.sin(i * 2.4) * 22 + "%",
                      animationDelay: (i % 5) * 0.05 + "s",
                    } as CSSProperties
                  }
                >
                  <Star size={(i % 3) * 4 + 9} />
                </i>
              ))}
            </span>
          )}
        </button>
      </div>
      <div className="ritual">
        <div className="ornament">
          <Star size={26} />
        </div>
        <h1>
          Ferme les yeux, {gift.name}.<br />
          <em>Fais un vœu.</em>
        </h1>
        {lit ? (
          <>
            <button className="action" onClick={extinguish}>
              <Wind size={20} />
              Souffler les bougies
            </button>
            <button className="link" onClick={mic.listen}>
              {mic.active ? <MicOff size={17} /> : <Mic size={17} />}
              {mic.active ? "Arrêter le micro" : "Souffler avec le micro"}
            </button>
            <p className="privacy" role="status">
              {mic.state === "error"
                ? "Micro indisponible. Touche le gâteau pour souffler."
                : mic.state === "wait"
                  ? "Autorise le micro, puis souffle doucement."
                  : mic.state === "listening"
                    ? "Je t’écoute… Souffle près du micro."
                    : mic.state === "retry"
                      ? "Le micro est coupé. Tu peux réessayer ou toucher le gâteau."
                      : "Le souffle est détecté sur ton appareil, sans enregistrement."}
            </p>
          </>
        ) : (
          <>
            <Action onClick={() => go("etoiles")}>Découvrir les étoiles</Action>
            <button className="link" ref={reread} onClick={() => show(true)}>
              Relire le vœu
            </button>
            <button className="link" onClick={() => light(true)}>
              <RotateCcw size={15} />
              Rallumer les bougies
            </button>
          </>
        )}
      </div>
      {open && (
        <Modal label="Mon vœu pour toi" mode="note" close={() => show(false)}>
          <div className="manuscript birthdayInk">
            <PaperDecor />
            <Laurel motif="flame" />
            <h2>Pour toi, {gift.name}.</h2>
            <p>{gift.wish}</p>
            <span>{gift.wishSign}</span>
            <Action onClick={() => go("etoiles")}>Découvrir les étoiles</Action>
            <GoldDust />
          </div>
        </Modal>
      )}
    </section>
  );
}
const places = [
  [8, 57],
  [24, 22],
  [42, 46],
  [59, 17],
  [76, 40],
  [91, 21],
];
export function Wishes({ gift, go }: SceneProps) {
  const [pick, setPick] = useState(-1);
  const [seen, setSeen] = useState<number[]>([]);
  const wishes = gift.wishes;
  const points = wishes.map(
    (_, i) =>
      places[i] ?? [12 + ((i - 6) % 5) * 18, 76 + Math.floor((i - 6) / 5) * 14],
  );
  const special = wishes.length;
  const current =
    pick === special ? ["Et entre nous…", gift.motto] : wishes[pick];
  function choose(i: number) {
    setPick(i);
    if (!seen.includes(i)) setSeen([...seen, i]);
  }
  return (
    <section className="wishing">
      <p className="kicker">Le ciel de {gift.from}</p>
      <h1>
        Un ciel de <em>vœux.</em>
      </h1>
      <div className="constellation">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
          />
        </svg>
        {points.map(([x, y], i) => (
          <button
            key={i}
            aria-label={`Étoile ${i + 1}, ${wishes[i][0]}`}
            aria-pressed={i === pick}
            className={`celestial ${seen.includes(i) ? "discovered" : ""}`}
            onClick={() => choose(i)}
            style={
              {
                left: x + "%",
                top: y + "%",
                "--tone": [
                  "#ffd983",
                  "#a9b8ff",
                  "#ffc7b9",
                  "#90e1ef",
                  "#ffd2a6",
                  "#d5c8ff",
                ][i % 6],
              } as CSSProperties
            }
          >
            <Star size={[35, 27, 45, 37, 33, 39][i % 6]} />
          </button>
        ))}
        {seen.length >= 2 && (
          <button
            className="celestial hiddenStar"
            aria-label="Une étoile secrète"
            aria-pressed={pick === special}
            onClick={() => choose(special)}
          >
            <Star size={24} />
          </button>
        )}
      </div>
      <div className="message" aria-live="polite">
        {current ? (
          <div
            key={pick}
            className={`manuscript ticket ${pick === special ? "extra" : ""}`}
            style={
              { "--origin": (points[pick]?.[0] ?? 61) + "%" } as CSSProperties
            }
          >
            <PaperDecor simple />
            <Laurel motif="star" />
            <h2>{current[0]}</h2>
            <p>{current[1]}</p>
          </div>
        ) : (
          <div>
            <div className="ornament">
              <Star />
            </div>
            <p>
              Touche une étoile pour découvrir
              <br />
              ce que je te souhaite, {gift.name}.
            </p>
          </div>
        )}
      </div>
      <Action onClick={() => go("amitie")}>Lire mes lettres</Action>
    </section>
  );
}
