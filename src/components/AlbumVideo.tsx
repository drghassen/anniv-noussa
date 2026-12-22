import { useEffect, useRef, useState, type RefObject } from "react";
import { Expand, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { Memory } from "@/lib/model";

export function isVideo(item: Memory) {
  return /\.mp4$/i.test(item.src);
}

type Props = {
  item: Memory;
  position?: RefObject<{ id: string; time: number; muted: boolean }>;
  inline?: {
    pausedBehindDialog: boolean;
    slideshow: boolean;
    stop: () => void;
    advance: () => void;
    expand: () => void;
  };
};

export default function AlbumVideo({ item, position, inline }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const suspended = inline?.pausedBehindDialog ?? false;
  const slideshow = inline?.slideshow ?? false;

  useEffect(() => {
    const clip = ref.current;
    if (!clip || suspended) return;
    let active = true;
    let resume = false;

    function start(video: HTMLVideoElement) {
      if (document.hidden) {
        resume = true;
        return;
      }
      // Some browsers require an explicit gesture even for silent playback.
      void video.play().catch(() => {
        if (active && video.paused) setPlaying(false);
      });
    }
    function visibility() {
      if (!clip) return;
      if (document.hidden) {
        resume = !clip.paused;
        clip.pause();
      } else if (resume) {
        resume = false;
        start(clip);
      }
    }
    function mute() {
      if (clip) clip.muted = true;
    }
    if (position?.current.id === item.id) {
      clip.currentTime = position.current.time;
      clip.muted = position.current.muted;
    }
    start(clip);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("mute-album-video", mute);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("mute-album-video", mute);
      if (position) position.current = {
        id: item.id, time: clip.ended ? 0 : clip.currentTime, muted: clip.muted || clip.volume === 0,
      };
      clip.pause();
    };
  }, [item.id, position, suspended]);

  useEffect(() => {
    const clip = ref.current;
    if (clip && slideshow && !suspended && clip.paused && !document.hidden)
      void clip.play().catch(() => setPlaying(false));
  }, [slideshow, suspended]);

  const media = (
    <video
      ref={ref}
      className="albumVideo"
      aria-label={item.alt}
      controls={!inline}
      muted
      playsInline
      autoPlay={!suspended}
      preload="metadata"
      poster={item.thumb}
      src={item.src}
      onPlay={(e) => {
        if (!e.currentTarget.muted) window.dispatchEvent(new Event("quiet"));
        setPlaying(true);
        setEnded(false);
      }}
      onPause={() => setPlaying(false)}
      onVolumeChange={(e) => {
        const silent = e.currentTarget.muted || e.currentTarget.volume === 0;
        setMuted(silent);
        if (!silent && !e.currentTarget.paused)
          window.dispatchEvent(new Event("quiet"));
      }}
      onTimeUpdate={({ currentTarget: clip }) => {
        if (progress.current && clip.duration)
          progress.current.style.transform = "scaleX(" + clip.currentTime / clip.duration + ")";
      }}
      onEnded={() => {
        setEnded(true);
        if (slideshow) inline?.advance();
      }}
      onError={() => {
        setFailed(true);
        inline?.stop();
      }}
    />
  );

  if (failed)
    return <p role="status" className="clipError">Vidéo indisponible. Passe au souvenir suivant.</p>;
  if (!inline) return media;

  return (
    <div className="print clipPrint">
      {media}
      <button
        className="clipOpen"
        aria-label="Agrandir la vidéo"
        aria-haspopup="dialog"
        onClick={inline.expand}
      >
        <span className="expand"><Expand size={17} /></span>
      </button>
      <div className="clipTools">
        <button
          className="clipPlay"
          aria-label={playing ? "Mettre la vidéo en pause" : ended ? "Revoir la vidéo" : "Lire la vidéo"}
          data-playing={playing}
          onClick={() => {
            const clip = ref.current;
            if (!clip) return;
            if (clip.paused) void clip.play().catch(() => setPlaying(false));
            else {
              inline.stop();
              clip.pause();
            }
          }}
        >
          {playing ? <Pause /> : ended ? <RotateCcw /> : <Play />}
        </button>
        {item.hasAudio !== false && (
          <button
            className="clipSound"
            aria-label={muted ? "Activer le son de la vidéo" : "Couper le son de la vidéo"}
            aria-pressed={!muted}
            onClick={() => {
              const clip = ref.current;
              if (clip) clip.muted = !clip.muted;
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        )}
      </div>
      <span ref={progress} className="clipProgress" aria-hidden="true" />
    </div>
  );
}
