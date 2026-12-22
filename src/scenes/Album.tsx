import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
  Expand,
  RotateCcw,
  Orbit,
  FlipHorizontal2,
} from "lucide-react";
import AlbumVideo, { isVideo } from "@/components/AlbumVideo";
import Galaxy from "@/components/Galaxy";
import { Action, Modal, Star } from "@/components/Shared";
import type { Memory, SceneProps } from "@/lib/model";

type Props = SceneProps & {
  items: Memory[];
  selected: string;
  select: (id: string) => void;
};
function Picture({
  item,
  small = false,
  main = false,
  failed,
}: {
  item: Memory;
  small?: boolean;
  main?: boolean;
  failed: () => void;
}) {
  const [fallback, setFallback] = useState(false);
  const video = isVideo(item);
  const thumb = (small || video) && !fallback && item.thumb;
  if (video && !thumb) return <span className="clipBadge"><Play size={18} /></span>;
  return (
    <Image
      fill
      unoptimized
      loading={main ? "eager" : "lazy"}
      src={thumb || item.src}
      alt={item.alt}
      style={
        small && item.focus
          ? { objectPosition: `${item.focus[0]}% ${item.focus[1]}%` }
          : undefined
      }
      onError={() => (thumb ? setFallback(true) : failed())}
    />
  );
}

export default function Album({ gift, go, items, selected, select }: Props) {
  const [lost, lose] = useState<Set<string>>(() => new Set());
  const photos = items.filter((m) => !lost.has(m.id));
  const count = photos.length;
  const index = Math.max(
    0,
    photos.findIndex((m) => m.id === selected),
  );
  const photo = photos[index];
  const [mode, setMode] = useState<
    "grid" | "viewer" | "galaxy" | "postcard" | null
  >(null);
  // Share playback between the card and viewer only for the current visit.
  const videoTime = useRef({ id: "", time: 0, muted: true });
  useEffect(() => {
    if (videoTime.current.id !== photo?.id)
      videoTime.current = { id: "", time: 0, muted: true };
  }, [photo?.id]);
  const [auto, play] = useState(false);
  const [scale, zoom] = useState(1);
  const finger = useRef<{ x: number; y: number } | null>(null);
  const last = photos[(index + count - 1) % count],
    next = photos[(index + 1) % count];
  const navigate = useCallback(
    (id: string) => {
      zoom(1);
      play(false);
      select(id);
    },
    [select, play, zoom],
  );
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        count < 2 ||
        e.target instanceof HTMLVideoElement ||
        mode === "grid" ||
        mode === "galaxy" ||
        mode === "postcard" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        navigate(e.key === "ArrowRight" ? next.id : last.id);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [count, last, next, mode, navigate]);
  useEffect(() => {
    if (!auto || count < 2) return;
    const stop = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", stop);
    // Videos advance on their own ended event, not on the photo timer.
    const id = isVideo(photo) ? undefined : setTimeout(() => select(next.id), 5200);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [auto, photo, next, count, select]);
  const swipe = {
    onTouchStart(e: React.TouchEvent) {
      finger.current =
        !(e.target instanceof HTMLVideoElement) && e.touches.length === 1 && scale === 1
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
    },
    onTouchEnd(e: React.TouchEvent) {
      const origin = finger.current;
      finger.current = null;
      if (!origin || count < 2 || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - origin.x,
        dy = e.changedTouches[0].clientY - origin.y;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.45)
        navigate(dx > 0 ? last.id : next.id);
    },
  };
  function picture(m: Memory, small = false, main = false) {
    return (
      <span key={m.id} className="memoryFrame">
      <Picture
        item={m}
        small={small}
        main={main}
        failed={() => lose((prev) => new Set(prev).add(m.id))}
      />
      {isVideo(m) && <span className="clipBadge" aria-hidden="true"><Play fill="currentColor" size={small ? 14 : 22} /></span>}
      </span>
    );
  }
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current;
    const current = row?.querySelector<HTMLElement>("[aria-current=true]");
    if (row && current)
      row.scrollLeft =
        current.offsetLeft - (row.clientWidth - current.clientWidth) / 2;
  }, [photo]);
  const from = Math.max(0, Math.min(index - 2, count - 5));
  function close() {
    setMode(null);
    zoom(1);
  }
  const arrows = count > 1 && (
    <>
      <button
        className="round prev"
        aria-label="Photo précédente"
        onClick={() => navigate(last.id)}
      >
        <ChevronLeft />
      </button>
      <button
        className="round next"
        aria-label="Photo suivante"
        onClick={() => navigate(next.id)}
      >
        <ChevronRight />
      </button>
    </>
  );
  return (
    <section className="memories">
      <div className="dedication">
        <p className="kicker">{gift.recipient}</p>
        <h1>
          Joyeux&nbsp;anniversaire, <em>{gift.name}.</em>
        </h1>
        <p className="motto">{gift.motto}</p>
      </div>
      {photo ? (
        <>
          <div className="carousel" data-video={isVideo(photo)} data-slideshow={auto} {...swipe}>
            <div className="orbit" aria-hidden="true">
              <svg viewBox="0 0 900 320" preserveAspectRatio="none">
                <path
                  d="M3 218 117 114 141 182 259 225 405 58 591 183 749 42 844 93 891 156"
                  fill="none"
                  stroke="currentColor"
                  pathLength={1}
                />
                {[
                  [3, 218],
                  [117, 114],
                  [141, 182],
                  [259, 225],
                  [405, 58],
                  [591, 183],
                  [749, 42],
                  [844, 93],
                  [891, 156],
                ].map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
                ))}
              </svg>
            </div>
            {count > 2 && (
              <button
                tabIndex={-1}
                aria-label="Souvenir précédent"
                className="peek left"
                onClick={() => navigate(last.id)}
              >
                {picture(last, false, true)}
              </button>
            )}
            {count > 1 && (
              <button
                tabIndex={-1}
                aria-label="Souvenir suivant"
                className="peek right"
                onClick={() => navigate(next.id)}
              >
                {picture(next, false, true)}
              </button>
            )}
            {isVideo(photo) ? (
              <div className="heroPhoto heroClip" key={photo.id}>
                <AlbumVideo
                  item={photo}
                  position={videoTime}
                  inline={{
                    pausedBehindDialog: mode !== null,
                    slideshow: auto,
                    stop: () => play(false),
                    advance: () => select(next.id),
                    expand: () => {
                      play(false);
                      setMode("viewer");
                    },
                  }}
                />
              </div>
            ) : (
              <button
                className="heroPhoto"
                aria-label="Agrandir la photo en plein écran"
                onClick={() => {
                  play(false);
                  setMode("viewer");
                }}
              >
                <span className="print" key={photo.id}>
                  {picture(photo, false, true)}
                  <span className="expand"><Expand size={18} /></span>
                </span>
              </button>
            )}
            {arrows}
          </div>
          <div className="legend" aria-live={auto ? "off" : "polite"}>
            <span className="counter">
              {index + 1} / {count}
            </span>
            {photo.title && <strong>{photo.title}</strong>}
            {photo.date && <span>{photo.date}</span>}
            {photo.note && (
              <button
                className="readBack"
                aria-haspopup="dialog"
                onClick={() => {
                  play(false);
                  setMode("postcard");
                }}
              >
                <FlipHorizontal2 size={16} aria-hidden="true" /> Lire le mot
              </button>
            )}
            {photo.caption && <p>{photo.caption}</p>}
          </div>
          <div className="row albumTools">
            <button
              className="round"
              aria-label="Toutes les photos"
              onClick={() => {
                play(false);
                setMode("grid");
              }}
            >
              <Grid2X2 />
            </button>
            <div className="thumbs" ref={strip}>
              {photos.slice(from, from + 5).map((m, i) => (
                <button
                  className="mini"
                  key={m.id}
                  aria-current={m === photo}
                  aria-label={`${isVideo(m) ? "Vidéo" : "Photo"} ${i + from + 1}`}
                  onClick={() => navigate(m.id)}
                >
                  {picture(m, true)}
                </button>
              ))}
            </div>
            {count > 1 && (
              <button
                className="round"
                aria-label={
                  auto ? "Suspendre le diaporama" : "Lancer le diaporama"
                }
                onClick={() => play(!auto)}
              >
                {auto ? <Pause /> : <Play />}
              </button>
            )}
          </div>
          {mode === "grid" && (
            <Modal label="Toutes les photos" close={close} mode="overview">
              <h2>Nos souvenirs</h2>
              <div className="photoGrid">
                {photos.map((m, i) => (
                  <button
                    key={m.id}
                    aria-current={m === photo}
                    aria-label={`Choisir ${isVideo(m) ? "la vidéo" : "la photo"} ${i + 1}, ${m.alt}`}
                    onClick={() => {
                      navigate(m.id);
                      close();
                    }}
                  >
                    {picture(m, true)}
                  </button>
                ))}
              </div>
            </Modal>
          )}
          {mode === "viewer" && (
            <Modal label="Souvenir en plein écran" close={close} mode="viewer">
              <div
                className="zoomBox"
                {...swipe}
                key={photo.id}
                tabIndex={0}
                aria-label={isVideo(photo) ? "Lecture vidéo" : "Photo agrandie"}
              >
                <div
                  style={{
                    width: scale * 100 + "%",
                    height: scale * 100 + "%",
                  }}
                >
                  {isVideo(photo) ? (
                    <AlbumVideo item={photo} position={videoTime} />
                  ) : picture(photo, false, true)}
                </div>
              </div>
              <div className="row zoomBar">
                {arrows}
                <span>
                  {index + 1} / {count}
                </span>
                {!isVideo(photo) && <>
                <button
                  className="round"
                  aria-label="Réduire"
                  disabled={scale === 1}
                  onClick={() => zoom(scale - 0.5)}
                >
                  <ZoomOut />
                </button>
                <button
                  className="round"
                  aria-label="Réinitialiser le zoom"
                  onClick={() => zoom(1)}
                >
                  <RotateCcw />
                </button>
                <button
                  className="round"
                  aria-label="Zoomer"
                  disabled={scale >= 4}
                  onClick={() => zoom(scale + 0.5)}
                >
                  <ZoomIn />
                </button>
                </>}
              </div>
            </Modal>
          )}
        </>
      ) : (
        <div className="verse">
          <div className="ornament">
            <Star size={32} />
          </div>
          <p>{gift.verse}</p>
          <div className="ornament">
            <Star />
          </div>
        </div>
      )}
      <div className="row cosmicLaunch">
        <button
          className="explore"
          aria-haspopup="dialog"
          onClick={() => {
            play(false);
            setMode("galaxy");
          }}
        >
          <Orbit size={20} /> Toutes les cartes
        </button>
        <Action onClick={() => go("gateau")}>Faire un vœu</Action>
      </div>
      {(mode === "galaxy" || mode === "postcard") && (
        <Galaxy
          startOnBack={mode === "postcard"}
          photos={photos}
          gift={gift}
          initial={index}
          select={navigate}
          picture={picture}
          close={close}
        />
      )}
    </section>
  );
}
