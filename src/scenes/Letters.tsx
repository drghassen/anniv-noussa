import { useState } from "react";
import Image from "next/image";
import {
  Cpu, MailOpen, ArrowLeft, BookOpen, RotateCcw, MessageCircleReply,
} from "lucide-react";
import { Engraving, PaperDecor } from "@/components/Manuscript";
import { Action, Signature, Star } from "@/components/Shared";
import StarName from "@/components/StarName";
import Voice from "@/components/Voice";
import type { Memory, SceneProps } from "@/lib/model";

export function Letter({ gift, go, chapter }: { chapter: 0 | 1 } & SceneProps) {
  return (
    <article className="sheet epistle manuscript">
      <PaperDecor />
      <Engraving coast={chapter === 0} />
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

export function Finale({
  gift,
  go,
  items,
  letters,
  engineer,
  reduced,
}: SceneProps & {
  items: Memory[];
  letters: () => void;
  engineer: () => void;
}) {
  const chosen = items.find((item) => item.id === gift.finalMemory);
  const [cycle, next] = useState(0);
  const replay = () => next((i) => i + 1);
  const [broken, hide] = useState(false);
  const [answered, setAnswered] = useState(false);
  const reply = gift.lastReply;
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
        {reply && (
          <div className="lastReply">
            <button
              type="button"
              aria-controls="birthday-answer"
              aria-expanded={answered}
              onClick={() => {
                if (!answered && !reduced) replay();
                setAnswered(!answered);
              }}
            >
              <MessageCircleReply size={18} aria-hidden="true" />
              {reply.button}
            </button>
            <div id="birthday-answer" aria-live="polite">
              {answered && (
                <div className="replyText">
                  <strong>{reply.answer}</strong>
                  <p>{reply.aside}</p>
                </div>
              )}
            </div>
          </div>
        )}
        <p className="greeting">{gift.greeting}</p>
        <Signature gift={gift} />
        {gift.voice && (
          <Voice
            onStart={replay}
            src={gift.voice}
            transcript={gift.transcript}
          />
        )}
        <div className="kept row">
          <button className="keepLetters" onClick={letters}>
            <MailOpen size={20} />
            Tes lettres pour plus tard
          </button>
        </div>
        <div className="row revisits">
          <button className="action" onClick={() => go("voyage")}>
            <RotateCcw size={18} />
            Rejouer
          </button>
          <button className="link" onClick={() => go("album")}>
            <BookOpen size={16} />
            Album
          </button>
          <button className="engineerBtn" onClick={engineer}>
            <Cpu size={17} />
            Le défi
          </button>
        </div>
      </div>
      <div className="echo">
        <StarName
          name={gift.name}
          reduced={reduced}
          cycle={cycle}
          replay={replay}
        />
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
