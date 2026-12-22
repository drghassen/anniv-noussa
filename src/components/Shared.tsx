import { ArrowRight, MessageCircleReply, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { Gift, Reply } from "@/lib/model";

export function LetterLine({ text, motto }: { text: string; motto?: string }) {
  const split = text.indexOf("\n");
  const body = text.slice(split + 1);
  const start = motto ? body.indexOf(motto) : -1;
  return (
    <p className={split > 0 ? "journalLine" : undefined}>
      {split > 0 && <><span>{text.slice(0, split)}</span>{"\n"}</>}
      {motto && start >= 0 ? (
        <>
          {body.slice(0, start)}
          <em>{motto}</em>
          {body.slice(start + motto.length)}
        </>
      ) : body}
    </p>
  );
}

export function Conversation({ reply, onReveal }: { reply: Reply; onReveal?: () => void }) {
  const [answered, setAnswered] = useState(false);
  const id = useId();
  return (
    <div className="lastReply">
      <button
        type="button"
        aria-controls={id}
        aria-expanded={answered}
        onClick={() => {
          if (!answered) onReveal?.();
          setAnswered(!answered);
        }}
      >
        <MessageCircleReply size={18} aria-hidden="true" />
        {reply.button}
      </button>
      <div id={id} aria-live="polite">
        {answered && (
          <div className="replyText">
            <strong>{reply.answer}</strong>
            <p>{reply.aside}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Star({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-20 -20 40 40"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0-20 Q1 0 18 0 Q1 0 0 20 Q-1 0-18 0 Q-1 0 0-20" />
      <path d="M-9-9L0-2 9-9 2 0 9 9 0 2-9 9-2 0Z" opacity=".7" />
    </svg>
  );
}
export function Action({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="action" onClick={onClick}>
      {children}
      <ArrowRight size={20} strokeWidth={1.6} />
    </button>
  );
}
export function Signature({ gift }: { gift: Gift }) {
  return gift.signature ? (
    <Image
      unoptimized
      width={160}
      height={64}
      src={gift.signature}
      alt={gift.sender}
      className="signed"
    />
  ) : (
    <p className="signature">{gift.sender}</p>
  );
}
export function Modal({
  label,
  close,
  children,
  mode = "",
}: {
  label: string;
  close: () => void;
  children: ReactNode;
  mode?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const last = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (last instanceof HTMLElement && last.isConnected)
        last.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={mode}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="inside">
        <button className="round close" aria-label="Fermer" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
