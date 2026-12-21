import { useEffect, useRef, useState } from "react";

export default function useBreath(blow: () => void) {
  const [state, set] = useState<
    "off" | "wait" | "listening" | "retry" | "error"
  >("off");
  const release = useRef<null | (() => void)>(null);
  useEffect(() => {
    const cancel = () => {
      release.current?.();
      set("off");
    };
    const hide = () => {
      if (document.hidden) cancel();
    };
    window.addEventListener("pagehide", cancel);
    document.addEventListener("visibilitychange", hide);
    return () => {
      release.current?.();
      window.removeEventListener("pagehide", cancel);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  function stop() {
    release.current?.();
    set("off");
  }
  async function listen() {
    if (release.current) {
      stop();
      return;
    }
    window.dispatchEvent(new Event("quiet"));
    let cancelled = false,
      ctx: AudioContext | undefined,
      stream: MediaStream | undefined,
      raf = 0;
    const timeout = window.setTimeout(() => {
      dispose();
      set("retry");
    }, 15000);
    function dispose() {
      cancelled = true;
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      if (ctx) void ctx.close().catch(() => {});
      release.current = null;
    }
    release.current = dispose;
    set("wait");
    try {
      ctx = new AudioContext();
      void ctx.resume().catch(() => {});
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { noiseSuppression: false, autoGainControl: false },
        video: false,
      });
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const signal = new Float32Array(analyser.fftSize);
      let since = 0;
      set("listening");
      function sample(now: number) {
        analyser.getFloatTimeDomainData(signal);
        const rms = Math.sqrt(
          signal.reduce((s, x) => s + x * x, 0) / signal.length,
        );
        if (rms > 0.095) {
          if (!since) since = now;
        } else since = 0;
        if (since && now - since >= 170) {
          dispose();
          set("off");
          blow();
          return;
        }
        raf = requestAnimationFrame(sample);
      }
      raf = requestAnimationFrame(sample);
    } catch {
      if (!cancelled) {
        dispose();
        set("error");
      }
    }
  }
  return {
    state,
    listen,
    stop,
    active: state === "wait" || state === "listening",
  };
}
