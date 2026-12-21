import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, BookOpen, RotateCcw } from "lucide-react";
import { Action, Signature, Star } from "@/components/Shared";
import Voice from "@/components/Voice";
import type { Memory, SceneProps } from "@/lib/model";

export function Letter({ gift, go, chapter }: { chapter: 0 | 1 } & SceneProps) {
  return (
    <article className="sheet epistle">
      <div className="paperSeal" aria-hidden="true">
        <svg
          width="66"
          height="52"
          viewBox="0 0 66 52"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M5 13 L33 1 61 13" className="mailTop" />
          <path d="M5 13H61V48H5ZM5 48L28 30M61 48L38 30M5 13L33 33 61 13" />
          <circle cx="33" cy="32" r="7" fill="#994e33" stroke="#ffdf97" />
          <path
            d="M33 27L34 31 38 32 34 33 33 37 32 33 28 32 32 31Z"
            fill="#ffdf97"
            stroke="none"
          />
        </svg>
      </div>
      <p className="kicker">Lettre {chapter === 0 ? "I" : "II"}</p>
      <h1>{gift.chapters[chapter]}</h1>
      <div className="ornament">
        <Star />
      </div>
      <div className="prose">
        {gift.letters[chapter].map((text, i) => (
          <p key={i}>
            {text.includes(gift.motto) && gift.motto ? (
              <>
                {text.slice(0, text.indexOf(gift.motto))}
                <em>{gift.motto}</em>
                {text.slice(text.indexOf(gift.motto) + gift.motto.length)}
              </>
            ) : (
              text
            )}
          </p>
        ))}
      </div>
      <Signature gift={gift} />
      <Action onClick={() => go(chapter === 0 ? "distance" : "final")}>
        {chapter === 0 ? "La deuxième lettre" : "Une dernière chose"}
      </Action>
      {chapter === 1 && (
        <button className="link" onClick={() => go("amitie")}>
          <ArrowLeft size={16} />
          Revenir à la première lettre
        </button>
      )}
    </article>
  );
}

export function Finale({ gift, go, items }: SceneProps & { items: Memory[] }) {
  const chosen = items.find((item) => item.id === gift.finalMemory);
  const [broken, hide] = useState(false);
  return (
    <section className="return">
      <div className="lastWords">
        <div className="kicker">
          <i />
          {gift.from} · {gift.to}
        </div>
        <h1>
          Joyeux anniversaire,
          <br />
          <em>{gift.name}.</em>
        </h1>
        {gift.closing.map((s, i) => (
          <p key={i}>{s}</p>
        ))}
        <p className="greeting">{gift.greeting}</p>
        <Signature gift={gift} />
        {gift.voice && <Voice src={gift.voice} transcript={gift.transcript} />}
        <div className="row">
          <button className="action" onClick={() => go("voyage")}>
            <RotateCcw size={18} />
            Revivre le voyage
          </button>
          <button className="link" onClick={() => go("album")}>
            <BookOpen size={16} />
            L’album
          </button>
        </div>
      </div>
      <div className="echo">
        <svg viewBox="0 0 520 310" aria-hidden="true">
          <path
            d="M6 237 C109 119 199 265 268 140 C324 39 167 67 235 153 Q353 254 484 42"
            fill="none"
            stroke="currentColor"
            strokeDasharray="3 8"
            strokeWidth="1.6"
          />
          {[
            [6, 237],
            [83, 192],
            [182, 195],
            [268, 140],
            [228, 95],
            [235, 153],
            [330, 186],
            [406, 149],
            [484, 42],
          ].map(([x, y], i) => (
            <g
              key={x}
              transform={`translate(${x} ${y}) scale(${i === 8 ? 1.9 : 0.45 + (i % 3) * 0.3})`}
            >
              <path
                d="M0-16Q0 0 14 0Q0 0 0 16Q0 0-14 0Q0 0 0-16"
                fill="currentColor"
              />
            </g>
          ))}
        </svg>
        {chosen && !broken && (
          <div className="lastImage">
            <Image
              unoptimized
              loading="eager"
              fill
              src={chosen.src}
              alt={chosen.alt}
              onError={() => hide(true)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
