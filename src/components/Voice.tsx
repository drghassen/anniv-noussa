import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

function clock(time: number) {
  return (
    Math.floor(time / 60) + ":" + String(Math.floor(time % 60)).padStart(2, "0")
  );
}
export default function Voice({
  src,
  transcript,
  onStart,
}: {
  src: string;
  transcript: string;
  onStart: () => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, play] = useState(false);
  const [time, seek] = useState(0);
  const [duration, length] = useState(0);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const audio = ref.current!;
    const pause = () => audio.pause();
    // A metadata error can happen before React attaches its media listeners.
    const sync = requestAnimationFrame(() => {
      if (audio.error) fail(true);
      if (Number.isFinite(audio.duration)) length(audio.duration);
    });
    window.addEventListener("pause-voice", pause);
    window.addEventListener("pagehide", pause);
    return () => {
      cancelAnimationFrame(sync);
      pause();
      window.removeEventListener("pause-voice", pause);
      window.removeEventListener("pagehide", pause);
    };
  }, []);
  function toggle() {
    const audio = ref.current!;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    window.dispatchEvent(new Event("quiet"));
    audio.play().catch((e) => {
      if (e.name !== "AbortError") fail(true);
    });
  }
  return (
    <div className="voice">
      <audio
        ref={ref}
        src={src}
        aria-label="Message vocal"
        preload="metadata"
        onPlay={() => play(true)}
        onPlaying={(e) => {
          if (e.currentTarget.currentTime < 0.4) onStart();
        }}
        onPause={() => play(false)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onDurationChange={(e) => {
          if (Number.isFinite(e.currentTarget.duration))
            length(e.currentTarget.duration);
        }}
        onError={() => fail(true)}
      />
      {failed ? (
        <p role="status">Le message vocal est indisponible.</p>
      ) : (
        <div className="row">
          <button
            className="round"
            aria-label={
              playing ? "Mettre le vocal en pause" : "Écouter le message vocal"
            }
            onClick={toggle}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <input
            type="range"
            aria-label="Position dans le message"
            min={0}
            max={duration}
            value={time}
            step=".1"
            disabled={!duration}
            aria-valuetext={clock(time)}
            onChange={(e) => {
              const t = Number(e.target.value);
              ref.current!.currentTime = t;
              seek(t);
            }}
          />
          <span>
            {clock(time)} / {duration ? clock(duration) : "–:––"}
          </span>
        </div>
      )}
      {transcript && (
        <details>
          <summary>Lire le message</summary>
          <p>{transcript}</p>
        </details>
      )}
    </div>
  );
}
