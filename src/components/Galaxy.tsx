import AlbumVideo, { isVideo } from "./AlbumVideo";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  Orbit,
  RotateCcw,
} from "lucide-react";
import { Modal, Star } from "./Shared";
import type { Gift, Memory } from "@/lib/model";
import "@/styles/galaxy.css";

type Props = {
  photos: Memory[];
  gift: Gift;
  initial: number;
  startOnBack: boolean;
  select: (id: string) => void;
  picture: (photo: Memory, small?: boolean, main?: boolean) => ReactNode;
  close: () => void;
};

// Keep the full set of eight souvenirs visible. Larger albums use the timeline.
const anchors = [
  { x: 50, y: 50, tilt: -3 },
  { x: 25, y: 19, tilt: -11 },
  { x: 75, y: 81, tilt: 9 },
  { x: 13, y: 54, tilt: 7 },
  { x: 87, y: 46, tilt: -8 },
  { x: 29, y: 82, tilt: -8 },
  { x: 71, y: 18, tilt: 8 },
  { x: 50, y: 85, tilt: 2 },
];
type Point = { x: number; y: number };
type Drag = { id: number; start: Point; origin: Point; moved: boolean };
const number = (n: number) => String(n + 1).padStart(2, "0");

export default function Galaxy({
  photos,
  gift,
  initial,
  startOnBack,
  select,
  picture,
  close,
}: Props) {
  const [position, setPosition] = useState(initial);
  const [side, setSide] = useState<"sky" | "back" | "front">(
    startOnBack ? "back" : "sky",
  );
  const [moves, setMoves] = useState<Record<number, Point>>({});
  const drag = useRef<Drag | null>(null);
  const focusTarget = useRef<HTMLButtonElement>(null);
  const open = side !== "sky";
  const notes = gift.postcards.length ? gift.postcards : [gift.verse];
  const count = Math.max(photos.length, notes.length);
  const current = Math.min(position, count - 1);
  const photo = photos[current];
  const note = photo?.note || notes[current % notes.length];
  const wrap = (i: number) => (i + count) % count;
  const slots = anchors.slice(0, count).map((anchor, slot) => ({
    ...anchor,
    ...moves[slot],
    index: wrap(current + (slot % 2 ? -1 : 1) * Math.ceil(slot / 2)),
  }));

  function go(i: number) {
    const index = wrap(i);
    setPosition(index);
    if (photos[index]) select(photos[index].id);
  }
  function openCard(index: number) {
    go(index);
    setSide("back");
  }
  useEffect(() => {
    focusTarget.current?.focus({ preventScroll: true });
  }, [open]);

  function move(event: PointerEvent<HTMLButtonElement>, slot: number) {
    const hold = drag.current;
    if (
      !hold ||
      hold.id !== event.pointerId ||
      !event.currentTarget.hasPointerCapture(hold.id)
    )
      return;
    const dx = event.clientX - hold.start.x;
    const dy = event.clientY - hold.start.y;
    if (!hold.moved && Math.hypot(dx, dy) < 6) return;
    hold.moved = true;
    const card = event.currentTarget;
    const frame = card.parentElement!;
    const axis = (
      origin: number,
      distance: number,
      size: number,
      span: number,
    ) => {
      const edge = (size * 58) / span;
      return Math.max(
        edge,
        Math.min(100 - edge, origin + (distance * 100) / span),
      );
    };
    const x = axis(hold.origin.x, dx, card.offsetWidth, frame.clientWidth);
    const y = axis(hold.origin.y, dy, card.offsetHeight, frame.clientHeight);
    setMoves((prev) => ({ ...prev, [slot]: { x, y } }));
  }

  return (
    <Modal mode="cosmos" label="Les petits mots" close={close}>
      <div
        className="skyShell"
        onKeyDown={(e) => {
          if (
            e.altKey ||
            e.metaKey ||
            e.ctrlKey ||
            e.target instanceof HTMLVideoElement ||
              e.target instanceof HTMLInputElement
          )
            return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            go(current + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
      >
        <div className="skyHeading">
          <h2>
            Les petits <em>mots</em>
          </h2>
          {!open && <p>Touche une carte pour lire le mot au dos. Tu peux aussi la déplacer.</p>}
        </div>
        {!open ? (
          <div className="skyField">
            <svg aria-hidden="true" className="skyLinks">
              {slots.slice(1).map((point, index) => {
                const from = slots[index > 1 ? index - 1 : 0];
                return (
                  <g key={index}>
                    <line
                      x1={from.x + "%"}
                      y1={from.y + "%"}
                      x2={point.x + "%"}
                      y2={point.y + "%"}
                    />
                    <circle
                      cx={(from.x + point.x) / 2 + "%"}
                      cy={(from.y + point.y) / 2 + "%"}
                      r="2.5"
                    />
                  </g>
                );
              })}
              {slots.length >= 7 &&
                [5, 6].map((i) => (
                  <line
                    key={i}
                    x1={slots[i].x + "%"}
                    y1={slots[i].y + "%"}
                    x2={slots[0].x + "%"}
                    y2={slots[0].y + "%"}
                  />
                ))}
            </svg>
            {slots.map(({ index, x, y, tilt }, slot) => {
              const image = photos[index];
              return (
                <button
                  className="floatingPhoto"
                  key={slot}
                  ref={slot === 0 ? focusTarget : undefined}
                  aria-current={slot === 0}
                  aria-label={`Lire le mot ${index + 1}${image ? ", " + image.alt : ""}`}
                  style={{ left: x + "%", top: y + "%", rotate: tilt + "deg" }}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = {
                      id: e.pointerId,
                      start: { x: e.clientX, y: e.clientY },
                      origin: { x, y },
                      moved: false,
                    };
                  }}
                  onPointerMove={(e) => move(e, slot)}
                  onPointerUp={(e) => {
                    // A tap immediately after dragging can lose the synthesized click.
                    if (
                      e.pointerType === "touch" &&
                      drag.current?.id === e.pointerId &&
                      !drag.current.moved
                    ) {
                      e.preventDefault();
                      openCard(index);
                    }
                  }}
                  onClick={(e) => {
                    if (e.detail && drag.current?.moved) return;
                    openCard(index);
                  }}
                >
                  <span className="skyPrint">
                    {image ? (
                      picture(image, true)
                    ) : (
                      <span className="skySeal">{gift.name.charAt(0)}</span>
                    )}
                  </span>
                  <span className="skyPin">
                    <Star size={18} /> {number(index)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="postcardSpace" key={current}>
            <div className="skyCard" data-side={side}>
              <div className="cardFront" aria-hidden={side !== "front"}>
                {photo ? (
                  isVideo(photo) && side === "front" ? <AlbumVideo item={photo} /> : picture(photo, false, true)
                ) : (
                  <span className="skySeal">{gift.name.charAt(0)}</span>
                )}
              </div>
              <div className="cardBack" aria-hidden={side !== "back"}>
                <div className="skyPostmark">
                  <span>Pour {gift.name}</span>
                  <span className="skyStamp">
                    <Star size={34} />
                    {number(current)}
                  </span>
                </div>
                <p id="sky-message" aria-live="polite">
                  {note}
                </p>
                <span className="skySignature">{gift.sender}</span>
              </div>
            </div>
          </div>
        )}
        <div className="skyControls">
          {open && (
            <div className="row skyActions">
              <button
                className="turnCard"
                ref={focusTarget}
                aria-describedby={side === "back" ? "sky-message" : undefined}
                onClick={() => setSide(side === "back" ? "front" : "back")}
              >
                <FlipHorizontal2 size={17} />{" "}
                {side === "front"
                  ? "Lire le mot"
                  : photo
                    ? isVideo(photo) ? "Voir la vidéo" : "Voir la photo"
                    : "Retourner"}
              </button>
              <button onClick={() => setSide("sky")}>
                <Orbit size={17} /> Toutes les cartes
              </button>
            </div>
          )}
          <div className="row skyIndex" aria-live="polite">
            <span>
              {number(current)} / {count}
            </span>
            {photo?.date && <span>{photo.date}</span>}
            {photo?.title && <span>{photo.title}</span>}
            {!open && Object.keys(moves).length > 0 && (
              <button
                aria-label="Replacer les cartes"
                onClick={() => setMoves({})}
              >
                <RotateCcw size={18} />
              </button>
            )}
          </div>
          {count > 1 && (
            <div className="row skyNav">
              <button
                className="round"
                aria-label="Carte précédente"
                onClick={() => go(current - 1)}
              >
                <ChevronLeft />
              </button>
              <input
                className="skyTimeline"
                type="range"
                aria-label="Chronologie des cartes"
                aria-valuetext={`Carte ${current + 1} sur ${count}${photo?.date ? ", " + photo.date : ""}`}
                min={1}
                max={count}
                value={current + 1}
                onChange={(e) => go(e.target.valueAsNumber - 1)}
              />
              <button
                className="round"
                aria-label="Carte suivante"
                onClick={() => go(current + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
