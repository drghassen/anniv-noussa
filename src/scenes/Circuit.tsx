import { useRef, useState, type PointerEvent } from "react";
import { RotateCcw } from "lucide-react";
import { Modal, Star } from "@/components/Shared";
import Certificate from "@/components/Certificate";
import type { Gift } from "@/lib/model";

const pads = [
  [22, 78],
  [22, 22],
  [78, 78],
  [78, 22],
];
export default function Circuit({
  gift,
  close,
}: {
  gift: Gift;
  close: () => void;
}) {
  const [step, light] = useState(0);
  const [award, show] = useState(false);
  const drawing = useRef<number | null>(null);
  function trace(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== drawing.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const id = pads.findIndex(
      ([x, y]) =>
        Math.hypot(
          rect.left + (rect.width * x) / 100 - e.clientX,
          rect.top + (rect.height * y) / 100 - e.clientY,
        ) < 32,
    );
    if (id >= 0) connect(id);
  }
  function connect(i: number) {
    light((n) => (i === n ? n + 1 : n));
  }
  return (
    <Modal
      close={close}
      label="La surprise de l’ingénieure"
      mode="circuitWindow"
    >
      {award ? (
        <Certificate gift={gift} />
      ) : (
        <div className="wiring">
          <p className="kicker">
            {gift.from} · {gift.to}
          </p>
          <h2>{step === 4 ? "Le courant passe !" : "À toi, l’ingénieure."}</h2>
          <p role="status">
            {step === 4
              ? "Deux rives, un seul fil. Tu reconnais ton initiale ?"
              : "Relie les quatre points dans l’ordre, en glissant ou en les touchant."}
          </p>
          <div
            className={`board ${step === 4 ? "powered" : ""}`}
            onPointerDown={(e) => {
              if (!e.isPrimary) return;
              drawing.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              trace(e);
            }}
            onPointerMove={trace}
            onLostPointerCapture={() => {
              drawing.current = null;
            }}
          >
            <svg
              viewBox="0 0 500 300"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[
                "",
                "translate(500 0) scale(-1 1)",
                "translate(0 300) scale(1 -1)",
                "translate(500 300) scale(-1 -1)",
              ].map((t) => (
                <g
                  key={t}
                  transform={t}
                  fill="none"
                  stroke="#6fb7c0"
                  opacity=".47"
                  strokeWidth="1.35"
                >
                  <path d="M0 25H28L66 63H110M0 98H31L49 80H108M0 108H39L56 92H85V128M76 0V25L110 60M0 135H56L70 121M132 0V41L114 60M148 0V40L128 64V116L150 138H183M238 0V23L212 49H175L149 75V95" />
                  {[
                    [70, 121],
                    [85, 128],
                    [183, 138],
                    [149, 95],
                    [76, 25],
                    [28, 25],
                  ].map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r="3" />
                  ))}
                </g>
              ))}
              {["M110 234V66", "M110 66L390 234", "M390 234V66"].map((d, i) => (
                <g key={i}>
                  <path
                    d={d}
                    stroke="#96b7c0"
                    strokeDasharray="5 8"
                    opacity=".53"
                    strokeWidth="2"
                  />
                  {step > i + 1 && (
                    <path
                      d={d}
                      className="liveWire"
                      stroke="#ffda80"
                      pathLength="1"
                      strokeWidth="5"
                    />
                  )}
                </g>
              ))}
            </svg>
            {pads.map(([x, y], i) => (
              <button
                key={i}
                aria-label={`Contact ${i + 1}`}
                aria-pressed={i < step}
                className={i === step ? "targetPin" : ""}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => connect(i)}
              >
                {i < step ? <Star /> : i + 1}
              </button>
            ))}
          </div>
          {step === 4 ? (
            <button className="action" onClick={() => show(true)}>
              Ouvrir mon diplôme <Star />
            </button>
          ) : (
            <button className="link" onClick={() => show(true)}>
              Découvrir la surprise directement
            </button>
          )}
          <button className="resetBoard" onClick={() => light(0)}>
            <RotateCcw size={14} />
            Recommencer
          </button>
        </div>
      )}
    </Modal>
  );
}
