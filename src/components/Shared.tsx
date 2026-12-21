import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import type { Gift } from "@/lib/model";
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
