import { useCallback, useEffect, useRef, useState } from "react";
import { Delete, RotateCcw } from "lucide-react";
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
  const [hint, showHint] = useState(false);
  const locked = status === "check" || status === "success";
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
        <div className="envelope">
          <div className="slip">Pour {gift.recipient}</div>
          <div className="front" />
          <div className="flap" />
          <div className="wax">
            <Star size={31} />
          </div>
        </div>
      </div>
      <div className="lock">
        <p className="kicker center">Pour {gift.name}</p>
        <h1>
          Quatre petits chiffres
          <br />
          <em>entre nous…</em>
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
            "Presque… Essaie encore."
          ) : status === "error" ? (
            "La lettre attend encore. Réessaie."
          ) : status === "success" ? (
            "La lettre s’ouvre…"
          ) : status === "check" ? (
            "…"
          ) : hint ? (
            gift.hint
          ) : (
            <button className="link" onClick={() => showHint(true)}>
              Un petit indice ?
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function Reveal({ gift, go }: SceneProps) {
  return (
    <section className="revealPage sheet">
      <div className="ornament">
        <Star />
      </div>
      <h1>{gift.name},</h1>
      {gift.intro.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <Signature gift={gift} />
      <Action onClick={() => go("album")}>Découvrir nos souvenirs</Action>
    </section>
  );
}
