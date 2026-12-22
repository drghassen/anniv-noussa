import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Conversation, LetterLine, Modal, Signature, Star } from "@/components/Shared";
import { Laurel, PaperDecor } from "@/components/Manuscript";
import type { Gift } from "@/lib/model";

const colours = ["#ecbf84", "#aac8d5", "#eab2a5", "#c1c7a5", "#ccbddd"];
const motifs = ["moon", "flame", "star", "star", "moon"] as const;
const inks = ["#82421b", "#14506a", "#8b332f", "#37542d", "#543867"];
export default function Capsule({
  gift,
  close,
  reduced,
}: {
  gift: Gift;
  close: () => void;
  reduced: boolean;
}) {
  const [index, pick] = useState<number | null>(null);
  const [opening, setOpening] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const region = useRef<HTMLDivElement>(null);
  const previous = useRef<number | null>(null);
  useEffect(() => {
    try {
      localStorage.setItem("lettres-ouvertes", "oui");
    } catch {}
  }, []);
  useEffect(() => {
    if (opening === null) return;
    const id = setTimeout(
      () => {
        pick(opening);
        setOpening(null);
        setSeen((s) => (s.includes(opening) ? s : [...s, opening]));
      },
      reduced ? 0 : 570,
    );
    return () => clearTimeout(id);
  }, [opening, reduced]);
  useEffect(() => {
    const host = region.current;
    if (!host) return;
    if (index !== null) {
      previous.current = index;
      host.closest("dialog")?.scrollTo(0, 0);
      host.querySelector("h2")?.focus({ preventScroll: true });
    } else if (previous.current !== null)
      host
        .querySelectorAll<HTMLButtonElement>(".mailPiece")
        [previous.current]?.focus();
  }, [index]);
  function back() {
    pick(null);
  }
  const letter = index !== null ? gift.capsule[index] : null;
  return (
    <Modal label="Tes lettres pour plus tard" mode="keepsakes" close={close}>
      <div ref={region}>
        {letter && index !== null ? (
          <div className="personalNote" key={index}>
            <button className="back" onClick={back}>
              <ArrowLeft size={17} />
              Toutes les lettres
            </button>
            <article
              className="manuscript pocketLetter"
              style={
                { "--accentInk": inks[index % inks.length] } as CSSProperties
              }
            >
              <PaperDecor />
              <Laurel motif={motifs[index % motifs.length]} />
              <h2 tabIndex={-1}>{letter.title}</h2>
              <div className="prose">
                <p>{letter.salute}</p>
                {letter.lines.map((s, i) => (
                  <LetterLine key={i} text={s} />
                ))}
              </div>
              {letter.reply && <Conversation reply={letter.reply} />}
              <Signature gift={gift} />
            </article>
            <button className="link" onClick={back}>
              Choisir une autre lettre <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="collection">
            <p className="kicker">
              De {gift.from}, pour {gift.name}
            </p>
            <h2>
              À ouvrir <em>plus tard.</em>
            </h2>
            <p>
              {gift.capsuleIntro ||
                "Choisis une enveloppe à ouvrir aujourd’hui ou garde-la pour plus tard."}
            </p>
            <div className="envelopes">
              {gift.capsule.map(({ title }, i) => (
                <button
                  className={`mailPiece ${opening === i ? "untying" : ""}`}
                  key={title}
                  aria-label={seen.includes(i) ? title + ", déjà lue" : title}
                  onClick={() => {
                    if (opening === null) setOpening(i);
                  }}
                  style={
                    {
                      "--hue": colours[i % colours.length],
                      "--slope": (i % 2 ? -3 : 3) + "deg",
                    } as CSSProperties
                  }
                >
                  <span className="post" aria-hidden="true">
                    <span className="postSlip">
                      <Star size={16} />
                    </span>
                    <span className="postFront" />
                    <span className="postFlap" />
                    <span className="postSeal">{gift.name.slice(0, 1)}</span>
                  </span>
                  <span className="postTitle">{title}</span>
                  {seen.includes(i) && (
                    <span className="readStar" aria-hidden="true">
                      <Star size={18} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <small>Tu pourras les retrouver dès l’accueil avec ton code.</small>
          </div>
        )}
      </div>
    </Modal>
  );
}
