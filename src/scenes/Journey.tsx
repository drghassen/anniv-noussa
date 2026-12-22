import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useSpring } from "framer-motion";
import { RotateCcw, ArrowRight, SkipForward } from "lucide-react";
import type { SceneProps } from "@/lib/model";
import { Star } from "@/components/Shared";
import {
  Atlas,
  CloudBank,
  arrival,
  departure,
  itinerary as pathData,
} from "@/components/Atlas";

function PaperPlane() {
  return (
    <g className="planeShape" id="plane">
      <defs>
        <linearGradient id="wing" x2=".8" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#ffdfa0" />
        </linearGradient>
      </defs>
      <path d="M54 0L-49 -30 -25 0Z" fill="#fffaeb" />
      <path d="M54 0L-25 0 -38 19Z" fill="#c08c47" />
      <path d="M54 0L-38 19 -18 9Z" fill="#855326" />
      <path d="M54 0L-44 4 -13 32Z" fill="url(#wing)" />
      <path d="M54 0L-44 4" stroke="#fff" strokeWidth="1.1" />
    </g>
  );
}
export default function Journey({
  gift,
  go,
  reduced,
  returnLetters,
  install,
}: SceneProps & { returnLetters?: () => void; install?: ReactNode }) {
  const [stage, setStage] = useState<"idle" | "fly" | "land">("idle");
  const [position, explore] = useState(1);
  const launcher = useRef<HTMLButtonElement>(null);
  const routeControl = useRef<HTMLInputElement>(null);
  const camera = useRef<SVGGElement>(null),
    wind = useRef<SVGGElement>(null);
  const path = useRef<SVGPathElement>(null),
    plane = useRef<SVGGElement>(null),
    trail = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const line = path.current!,
      craft = plane.current!,
      tail = trail.current!;
    const L = line.getTotalLength();
    function draw(s: number) {
      const d = s * L;
      const a = line.getPointAtLength(d);
      const u = line.getPointAtLength(Math.max(0, d - 0.45)),
        v = line.getPointAtLength(Math.min(L, d + 0.45));
      const angle = (Math.atan2(v.y - u.y, v.x - u.x) * 180) / Math.PI;
      craft.setAttribute(
        "transform",
        `translate(${a.x} ${a.y}) rotate(${angle})`,
      );
      // The chart, aircraft and ink stay in the same coordinate system.
      const lens = reduced ? 0 : 0.16 * Math.sin(s * Math.PI);
      // Keep the northern label below the header while following the plane.
      const x = ((300 - a.x) * 0.38 - a.x) * lens;
      const y = -0.45 * a.y * lens;
      camera.current!.setAttribute(
        "transform",
        `translate(${x} ${y}) scale(${1 + lens})`,
      );
      wind.current!.setAttribute(
        "transform",
        `translate(${reduced ? 0 : s * 110 - 70} ${reduced ? 0 : 12 - s * 26})`,
      );
      line.style.strokeDasharray = `${d} ${L + 1}`;
      line.dataset.progress = String(s);
      tail.style.strokeDasharray = `${Math.min(d, 74)} ${L + 1}`;
      tail.style.strokeDashoffset = String(-Math.max(0, d - 74));
    }
    if (stage !== "fly") {
      draw(stage === "land" ? position : 0);
      return;
    }
    draw(0);
    let frame = 0;
    const start = performance.now();
    function tick(t: number) {
      const k = reduced
        ? 1
        : Math.min(1, Math.max(0, (t - start - 550) / 6250));
      draw(k * k * (3 - 2 * k));
      if (k < 1) frame = requestAnimationFrame(tick);
      else setStage("land");
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, reduced, position]);
  const initial = stage === "idle";
  const skyX = useSpring(0, { stiffness: 72, damping: 18 });
  const skyY = useSpring(0, { stiffness: 72, damping: 18 });
  return (
    <section
      className={`journey ${stage}${stage === "land" && position < 1 ? " tracing" : ""}`}
      onPointerMove={(e) => {
        if (initial && !reduced && e.pointerType === "mouse") {
          skyX.set((e.clientX / window.innerWidth - 0.5) * 19);
          skyY.set((e.clientY / window.innerHeight - 0.5) * 13);
        }
      }}
      onPointerLeave={() => {
        skyX.set(0);
        skyY.set(0);
      }}
    >
      <div className="opening">
        <p className="kicker">
          <i />
          Une lettre de {gift.from}
        </p>
        {initial ? (
          <>
            <h1>
              Ya {gift.name},
              <br /><em>t’es prête ?</em>
            </h1>
            <p className="lede">
              Je voulais juste t’envoyer un petit message.
              <br className="wide" /> Et puis j’ai ouvert mon éditeur de code…
            </p>
          </>
        ) : stage === "fly" ? (
          <div key="flight">
            <h1>
              Vol direct
              <br />
              <em>pour la {gift.to}.</em>
            </h1>
            <p className="lede">
              Tout est dans la lettre. Même le gâteau.
              <br className="wide" /> Me demande pas comment.
            </p>
          </div>
        ) : (
          <div key="arrival">
            <h1>
              Livraison
              <br />
              <em>pour {gift.name} !</em>
            </h1>
            <p className="lede">
              La lettre est arrivée en un seul morceau.
              <br className="wide" /> Pour le gâteau, on verra.
            </p>
          </div>
        )}
        <div className="launch">
          <button
            className="action"
            ref={launcher}
            onClick={() => {
              if (initial) setStage(reduced ? "land" : "fly");
              else if (stage === "fly") setStage("land");
              else go("secret");
            }}
          >
            {initial
              ? "Commencer le voyage"
              : stage === "fly"
                ? "Passer le voyage"
                : "Ouvrir la lettre"}
            {stage === "fly" ? (
              <SkipForward size={17} />
            ) : (
              <ArrowRight size={20} />
            )}
          </button>
          {stage === "land" && (
            <button
              className="round"
              aria-label={
                reduced ? "Revenir au départ du trajet" : "Rejouer le voyage"
              }
              onClick={() => {
                if (reduced) {
                  explore(0);
                  routeControl.current?.focus();
                  return;
                }
                launcher.current?.focus({ preventScroll: true });
                explore(1);
                setStage("fly");
              }}
            >
              <RotateCcw />
            </button>
          )}
        </div>
        {initial && install}
        {returnLetters && initial && (
          <button className="link shortcut" onClick={returnLetters}>
            Retrouver mes lettres
          </button>
        )}
      </div>
      <div className="flight">
        <svg aria-hidden="true" viewBox="0 0 600 440" className="route">
          <defs>
            <radialGradient id="aureole">
              <stop stopColor="#ffd98a" stopOpacity=".7" />
              <stop offset="1" stopColor="#ffc978" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="still" transform="translate(356 191)">
            <path
              d="M230 87 C153 135 65 100 94 59 C123 18 184 97 96 64 Q48 48 4 0"
              fill="none"
              stroke="#ffdf9f"
              strokeDasharray="4 8"
              strokeLinecap="round"
              strokeWidth="1.7"
            />
            <g transform="rotate(-151) scale(1.08)">
              <PaperPlane />
            </g>
          </g>
          <g className="routeDetails">
            <g ref={camera}>
              <g mask="url(#atlasFrame)">
                <Atlas />
                <g ref={wind}>
                  <CloudBank />
                </g>
              </g>
              <g transform={`translate(${departure.x} ${departure.y})`}>
                <circle r="35" fill="url(#aureole)" />
                <circle r="5" fill="#fff6e5" />
                <text x="39" y="31">
                  {gift.from}
                </text>
              </g>
              <circle cx={arrival.x} cy={arrival.y} r="6" fill="#fff6e5" />
              <text x={arrival.x} y={arrival.y - 48} textAnchor="middle">
                {gift.to}
              </text>
              <path
                ref={path}
                className="line"
                d={pathData}
                fill="none"
                stroke="#efc67b"
                strokeWidth="2"
                strokeDasharray="0 2000"
              />
              <path
                ref={trail}
                d={pathData}
                fill="none"
                stroke="#fff6cc"
                strokeWidth="3"
                strokeDasharray="0 2000"
              />
              <g ref={plane} className="aircraft">
                <g className="fold">
                  <use href="#plane" transform="scale(.71)" />
                </g>
              </g>
              <g
                className="delivery"
                transform={`translate(${arrival.x} ${arrival.y})`}
              >
                <circle r="80" fill="url(#aureole)" />
                <image
                  href="/art/rouleau.webp"
                  x="-74"
                  y="-27"
                  width="148"
                  height="54"
                  transform="rotate(-9)"
                />
              </g>
            </g>
          </g>
        </svg>
        {stage === "land" && (
          <label className="routeScrub">
            <span>Parcourir le trajet</span>
            <input
              type="range"
              ref={routeControl}
              min={0}
              max={100}
              aria-valuetext={
                position === 1
                  ? gift.to
                  : position === 0
                    ? gift.from
                    : `${Math.round(position * 100)} % du trajet`
              }
              value={Math.round(position * 100)}
              onChange={(e) => explore(e.currentTarget.valueAsNumber / 100)}
            />
          </label>
        )}
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            x: reduced ? 0 : skyX,
            y: reduced ? 0 : skyY,
          }}
        >
          <div className="spark sp1">
            <Star />
          </div>
          <div className="spark sp2">
            <Star size={14} />
          </div>
          <div className="spark sp3">
            <Star size={12} />
          </div>
        </motion.div>
      </div>
      <span role="status" className="sr">
        {stage === "land"
          ? "La lettre est arrivée."
          : stage === "fly"
            ? "En route vers la France."
            : ""}
      </span>
    </section>
  );
}
