import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { GoldDust, Laurel, PaperDecor } from "@/components/Manuscript";
import { ChevronsDown, ChevronsUp, Delete, RotateCcw } from "lucide-react";
import { Action, Signature, Star } from "@/components/Shared";
import type { Contents, SceneProps } from "@/lib/model";

export function Secret({
  gift,
  go,
  reduced,
  unlock,
}: SceneProps & { unlock: (data: Contents) => void }) {
  const [digits, setDigits] = useState("");
  const [status, setStatus] = useState<
    "open" | "check" | "wrong" | "error" | "success"
  >("open");
  const [cracked, breakSeal] = useState(false);
  const locked = status === "check" || status === "success";
  const sealLabel = cracked ? "Sceau brisé" : "Briser le sceau pour un indice";
  function revealHint() {
    if (cracked || locked) return;
    breakSeal(true);
    setStatus("open");
  }
  const press = useCallback(
    (key: string) => {
      if (locked) return;
      setStatus("open");
      setDigits((old) =>
        key === "del" ? old.slice(0, -1) : old.length === 4 ? old : old + key,
      );
    },
    [locked],
  );
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        press(e.key);
      }
      if (["Backspace", "Delete"].includes(e.key)) {
        e.preventDefault();
        press("del");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);
  useEffect(() => {
    if (digits.length !== 4) return;
    const ac = new AbortController();
    const deadline = setTimeout(() => {
      ac.abort();
      setStatus("error");
      setDigits("");
    }, 8000);
    const id = setTimeout(async () => {
      setStatus("check");
      try {
        const res = await fetch("/ouvrir", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ digits }),
          signal: ac.signal,
        });
        if (!res.ok) throw Error();
        const { ok, unlocked } = await res.json();
        clearTimeout(deadline);
        if (ac.signal.aborted) return;
        if (ok) {
          if (unlocked) unlock(unlocked);
          setStatus("success");
        } else {
          setDigits("");
          setStatus("wrong");
        }
      } catch {
        if (!ac.signal.aborted) {
          setStatus("error");
          setDigits("");
        }
      }
    }, 65);
    return () => {
      clearTimeout(deadline);
      clearTimeout(id);
      ac.abort();
    };
  }, [digits, unlock]);
  const advance = useRef(go);
  useEffect(() => {
    advance.current = go;
  }, [go]);
  useEffect(() => {
    if (status !== "success") return;
    const timer = setTimeout(
      () => advance.current("revelation"),
      reduced ? 0 : 790,
    );
    return () => clearTimeout(timer);
  }, [status, reduced]);
  return (
    <section className={`secretBox ${status}`}>
      <div className="letterWrap">
        <div className="sealed">
          <Image
            src="/art/rouleau.webp"
            width={1320}
            height={440}
            alt="Parchemin fermé par un sceau de cire à l’initiale N"
            loading="eager"
            unoptimized
          />
          <span className="sealLight" aria-hidden="true" />
          <button
            className="waxTouch"
            title={sealLabel}
            aria-label={sealLabel}
            aria-disabled={cracked || locked}
            onClick={revealHint}
          >
            {cracked && (
              <svg aria-hidden="true" viewBox="0 0 100 100">
                <path
                  d="M65 6 55 28 59 33 44 50 51 57 35 75 39 78 31 94M44 50 31 43 22 47 9 35M51 57 66 58 76 71 92 72"
                  pathLength="1"
                />
              </svg>
            )}
          </button>
        </div>
        <span className="address">Pour {gift.recipient}</span>
        {status === "success" && <GoldDust />}
      </div>
      <div className="lock">
        <p className="kicker">Pour {gift.recipient}</p>
        <h1>
          Quatre chiffres
          <br />
          <em>et c’est parti !</em>
        </h1>
        <div
          className="codeStars"
          role="status"
          aria-label={`${digits.length} chiffres sur quatre`}
        >
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={digits.length > i ? "lit" : ""}>
              <Star size={32} />
            </span>
          ))}
        </div>
        <div className="pad">
          {[
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "reset",
            "0",
            "del",
          ].map((k) => (
            <button
              key={k}
              aria-label={
                k === "reset" ? "Tout effacer" : k === "del" ? "Effacer" : k
              }
              disabled={locked}
              onClick={() => {
                if (k === "reset") {
                  setDigits("");
                  setStatus("open");
                } else press(k);
              }}
            >
              {k === "reset" ? (
                <RotateCcw size={17} />
              ) : k === "del" ? (
                <Delete size={20} />
              ) : (
                k
              )}
            </button>
          ))}
        </div>
        <div className="feedback" aria-live="polite">
          {status === "wrong" ? (
            gift.retryHint || "Presque… Essaie encore."
          ) : status === "error" ? (
            "La lettre attend encore. Réessaie."
          ) : status === "success" ? (
            "La lettre s’ouvre…"
          ) : status === "check" ? (
            "…"
          ) : cracked ? (
            gift.hint
          ) : (
            <button className="link" onClick={revealHint}>
              Touche le sceau pour un indice
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function Reveal({ gift, go, reduced }: SceneProps) {
  // Keep the automatic opening until someone takes hold of the lower curl.
  const letter = useRef<HTMLElement>(null);
  const [fold, setFold] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    id: number;
    y: number;
    from: number;
    travel: number;
  } | null>(null);
  const moved = useRef(false);
  const closed = (fold ?? 0) >= 0.5;
  const label = closed ? "Dérouler la lettre" : "Enrouler la lettre";
  useEffect(() => {
    // On a short landscape screen the closed roll could otherwise leave the viewport.
    if (dragging || fold === null || !letter.current) return;
    const bounds = letter.current.getBoundingClientRect();
    if (bounds.height <= window.innerHeight) return;
    letter.current.scrollIntoView({
      block: closed ? "center" : "start",
      behavior: reduced ? "instant" : "smooth",
    });
  }, [closed, dragging, fold, reduced]);
  return (
    <section
      ref={letter}
      className="revealPage sheet manuscript"
      data-manual={fold !== null || undefined}
      data-dragging={dragging || undefined}
      style={{ "--rolled": fold ?? 0 } as CSSProperties}
    >
      <PaperDecor />
      <div className="dedicationInk" id="dedication" inert={!!fold}>
        <Laurel motif="moon" />
        <h1>{gift.name},</h1>
        {gift.intro.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <Signature gift={gift} />
        <Action onClick={() => go("album")}>
          {gift.albumReply || "Découvrir nos souvenirs"}
        </Action>
      </div>
      <GoldDust />
      <button
        className="rollHandle"
        title={label}
        aria-label={label}
        aria-controls="dedication"
        aria-expanded={!closed}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || drag.current) return;
          const handle = event.currentTarget;
          handle.setPointerCapture(event.pointerId);
          moved.current = false;
          drag.current = {
            id: event.pointerId,
            y: event.clientY,
            from: fold ?? 0,
            travel: Math.max(
              1,
              handle.parentElement!.clientHeight / 2 - handle.clientHeight,
            ),
          };
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (start?.id !== event.pointerId) return;
          const dy = start.y - event.clientY;
          if (!moved.current && Math.abs(dy) < 5) return;
          moved.current = true;
          setDragging(true);
          setFold(Math.max(0, Math.min(1, start.from + dy / start.travel)));
        }}
        onPointerUp={(event) => {
          const start = drag.current;
          if (start?.id !== event.pointerId) return;
          drag.current = null;
          if (!moved.current) return;
          setDragging(false);
          const distance = (start.y - event.clientY) * (start.from ? -1 : 1);
          setFold(
            distance > Math.min(54, start.travel / 2)
              ? 1 - start.from
              : start.from,
          );
        }}
        onLostPointerCapture={(event) => {
          const start = drag.current;
          if (start?.id !== event.pointerId) return;
          drag.current = null;
          setDragging(false);
          setFold(start.from);
        }}
        onClick={(event) => {
          if (event.detail && moved.current) return;
          setFold(closed ? 0 : 1);
        }}
      >
        {closed && !dragging && <span aria-hidden="true">{label}</span>}
        {closed ? <ChevronsDown size={19} /> : <ChevronsUp size={19} />}
      </button>
    </section>
  );
}
