import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// An original, quiet arpeggio. Sound is only created from a deliberate click.
function bells() {
  const ctx = new AudioContext();
  const volume = ctx.createGain();
  volume.gain.value = 0.12;
  volume.connect(ctx.destination);
  const notes = [
    293.66, 440, 554.37, 659.25, 493.88, 440, 329.63, 369.99, 246.94, 369.99,
    440, 587.33, 554.37, 440, 369.99, 329.63,
  ];
  function bar() {
    notes.forEach((f, i) => {
      const at = ctx.currentTime + i * 1.25;
      const tone = ctx.createOscillator(),
        g = ctx.createGain();
      tone.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.32, at + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 4.6);
      tone.connect(g);
      g.connect(volume);
      tone.start(at);
      tone.stop(at + 4.7);
    });
  }
  bar();
  const loop = window.setInterval(bar, 20000);
  return () => {
    clearInterval(loop);
    void ctx.close();
  };
}
export default function Music({ src }: { src: string }) {
  const stop = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    function mute() {
      stop.current?.();
      stop.current = null;
      setPlaying(false);
    }
    window.addEventListener("quiet", mute);
    window.addEventListener("pagehide", mute);
    return () => {
      stop.current?.();
      window.removeEventListener("quiet", mute);
      window.removeEventListener("pagehide", mute);
    };
  }, []);
  function toggle() {
    if (stop.current) {
      window.dispatchEvent(new Event("quiet"));
      return;
    }
    window.dispatchEvent(new Event("pause-voice"));
    setError(false);
    try {
      if (src) {
        const song = new Audio(src);
        song.loop = true;
        song.volume = 0.35;
        stop.current = () => {
          song.pause();
          song.removeAttribute("src");
        };
        song.play().catch(() => {
          if (song.hasAttribute("src")) {
            setError(true);
            window.dispatchEvent(new Event("quiet"));
          }
        });
      } else stop.current = bells();
      setPlaying(true);
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <button
        type="button"
        aria-label={playing ? "Couper la musique" : "Activer la musique"}
        aria-pressed={playing}
        onClick={toggle}
        className="round"
      >
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
      {error && <small role="status">Son indisponible</small>}
    </>
  );
}
