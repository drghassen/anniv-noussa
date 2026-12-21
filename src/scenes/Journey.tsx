import { useLayoutEffect, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { RotateCcw, ArrowRight, SkipForward } from "lucide-react";
import type { SceneProps } from "@/lib/model";
import { Star } from "@/components/Shared";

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
const pathData =
  "M 488 345 C 453 240 308 286 320 182 C 334 82 490 163 383 223 C 288 276 197 184 85 108";
export default function Journey({ gift, go, reduced }: SceneProps) {
  const [stage, setStage] = useState<"idle" | "fly" | "land">("idle");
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
      line.style.strokeDasharray = `${d} ${L + 1}`;
      line.dataset.progress = String(s);
      tail.style.strokeDasharray = `${Math.min(d, 74)} ${L + 1}`;
      tail.style.strokeDashoffset = String(-Math.max(0, d - 74));
    }
    if (stage !== "fly") {
      draw(stage === "land" ? 1 : 0);
      return;
    }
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
  }, [stage, reduced]);
  const initial = stage === "idle";
  const skyX = useSpring(0, { stiffness: 72, damping: 18 });
  const skyY = useSpring(0, { stiffness: 72, damping: 18 });
  return (
    <section
      className={`journey ${stage}`}
      onPointerMove={(e) => {
        if (!reduced && e.pointerType === "mouse") {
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
          Une lettre d’anniversaire
        </p>
        <h1>
          De {gift.from}
          <br />à toi, <em>{gift.name}.</em>
        </h1>
        <p className="lede">
          Il y a des souvenirs qui traversent
          <br className="wide" /> la Méditerranée sans prendre de billet.
        </p>
        <div className="launch">
          <button
            className="action"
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
              aria-label="Rejouer le voyage"
              onClick={() => setStage("fly")}
            >
              <RotateCcw />
            </button>
          )}
        </div>
      </div>
      <div className="flight" aria-hidden="true">
        <svg viewBox="0 0 600 440" className="route">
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
            <g transform="translate(488 345)">
              <circle r="35" fill="url(#aureole)" />
              <circle r="5" fill="#fff6e5" />
              <text y="86" textAnchor="middle">
                {gift.from}
              </text>
            </g>
            <text x="85" y="43" textAnchor="middle">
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
                <use href="#plane" />
              </g>
            </g>
            <g className="delivery" transform="translate(85 108)">
              <circle r="80" fill="url(#aureole)" />
              <rect
                x="-48"
                y="-31"
                width="96"
                height="62"
                rx="3"
                fill="#ffedcb"
              />
              <path
                d="M-47 30L0-3 47 30 M-47-30L0 6 47-30"
                stroke="#c79858"
                fill="#fff9ec"
                strokeWidth="1.4"
              />
              <circle r="10" cy="4" fill="#963f39" />
            </g>
          </g>
        </svg>
        <motion.div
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
