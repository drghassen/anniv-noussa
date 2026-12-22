import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

import type { Scene } from "@/lib/model";

// Semitones above D4. A shared motif changes register, pace and accompaniment.
const score: Record<Scene, [number, number, number[]]> = {
  voyage: [1.24, -12, [0, 7, 16, 14, 9, 7, 2, 4]],
  secret: [1.48, -17, [2, 7, 9, 4, 2, 7, 0, 2]],
  revelation: [1.02, -12, [0, 4, 7, 14, 16, 14, 9, 7]],
  album: [1.1, -15, [9, 4, 7, 11, 14, 16, 11, 7]],
  gateau: [0.82, -12, [0, 4, 7, 12, 9, 7, 14, 12]],
  etoiles: [0.94, -17, [7, 14, 19, 16, 14, 9, 12, 7]],
  amitie: [1.68, -12, [0, 4, 7, 4, 2, 0, -3, -5]],
  distance: [1.6, -15, [-3, 4, 9, 7, 4, 2, 0, -3]],
  final: [1.28, -12, [0, 7, 16, 14, 9, 7, 4, 0]],
};

type Player = {
  play: () => Promise<void>;
  change?: (scene: Scene) => void;
  stop: () => void;
};

function soundtrack(src: string): Player {
  if (!src) return bells();
  const song = new Audio(src);
  song.loop = true;
  song.volume = 0.35;
  return {
    play: () => song.play(),
    stop: () => {
      song.pause();
      song.removeAttribute("src");
      song.load();
    },
  };
}

function bells(): Player {
  const ctx = new AudioContext();
  const mix = ctx.createGain();
  mix.gain.value = 0.11;
  mix.connect(ctx.destination);
  let timer = 0;
  let active: GainNode | undefined;
  function tone(
    bus: GainNode,
    step: number,
    at: number,
    peak: number,
    attack: number,
    life: number,
  ) {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.frequency.value = 293.66 * 2 ** (step / 12);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(peak, at + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + life);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(at);
    oscillator.stop(at + life + 0.05);
  }
  function change(next: Scene) {
    clearTimeout(timer);
    // Decay the old chapter while the new first chord blooms.
    active?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
    const bus = ctx.createGain();
    bus.connect(mix);
    active = bus;
    const [tempo, bass, melody] = score[next];
    const quiet = next === "amitie" || next === "distance" || next === "secret";
    let beat = 0;
    function pulse() {
      const at = ctx.currentTime + 0.03;
      const step = melody[beat % melody.length];
      if (beat % 4 === 0)
        tone(bus, bass + (beat % 8 === 4 ? 7 : 0), at, 0.17, 0.55, tempo * 5.8);
      tone(bus, step, at, quiet ? 0.21 : 0.28, quiet ? 0.3 : 0.12, tempo * 3.8);
      if (!quiet && beat % 2 === 0)
        tone(bus, step + 12, at + 0.06, 0.048, 0.05, tempo * 1.8);
      if ((next === "final" || next === "etoiles") && beat % 4 === 1)
        tone(bus, step + 7, at + tempo * 0.5, 0.085, 0.11, 2.9);
      beat++;
      timer = window.setTimeout(pulse, tempo * 1000);
    }
    pulse();
  }
  return {
    play: () => ctx.resume(),
    change,
    stop: () => {
      clearTimeout(timer);
      void ctx.close().catch(() => {});
    },
  };
}
export default function Music({ src, scene }: { src: string; scene: Scene }) {
  const [opening] = useState(scene === "voyage");
  const button = useRef<HTMLButtonElement>(null);
  const player = useRef<Player | null>(null);
  const start = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Wait for the browser to unlock sound before scheduling the first note.
    if (playing) player.current?.change?.(scene);
  }, [playing, scene]);

  useEffect(() => {
    const gestures = new AbortController();
    let attempt = 0;
    function release() {
      attempt++;
      gestures.abort();
      player.current?.stop();
      player.current = null;
    }
    function mute() {
      release();
      setPlaying(false);
    }
    async function begin() {
      const id = ++attempt;
      try {
        player.current ??= soundtrack(src);
        await player.current.play();
        if (id !== attempt) return;
        gestures.abort();
        setError(false);
        setPlaying(true);
      } catch (reason) {
        if (id !== attempt) return;
        if (reason instanceof DOMException && reason.name === "NotAllowedError")
          return;
        mute();
        setError(true);
      }
    }
    function unlock(event: Event) {
      if (event.target instanceof Element && event.target.closest(".phoneGuide, .installGuide")) return;
      if (!src && typeof AudioContext === "undefined") return;
      if (button.current?.contains(event.target as Node)) return;
      if (event instanceof KeyboardEvent &&
          (event.repeat || event.altKey || event.ctrlKey || event.metaKey)) return;
      void begin();
    }
    start.current = begin;
    window.addEventListener("quiet", mute);
    window.addEventListener("pagehide", mute);
    if (opening) {
      const options = { capture: true, signal: gestures.signal };
      window.addEventListener("pointerup", unlock, options);
      window.addEventListener("click", unlock, options);
      window.addEventListener("keydown", unlock, options);
      // A blocked AudioContext can stay suspended without rejecting resume().
      queueMicrotask(() => {
        if (!gestures.signal.aborted && !attempt && !/iPhone|iPod/i.test(navigator.userAgent)) void begin();
      });
    }
    return () => {
      release();
      start.current = null;
      window.removeEventListener("quiet", mute);
      window.removeEventListener("pagehide", mute);
    };
  }, [opening, src]);
  function toggle() {
    if (playing) {
      window.dispatchEvent(new Event("quiet"));
      return;
    }
    window.dispatchEvent(new Event("pause-voice"));
    window.dispatchEvent(new Event("mute-album-video"));
    setError(false);
    start.current?.();
  }
  return (
    <>
      <button
        ref={button}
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
