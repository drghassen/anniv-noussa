import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import "@/styles/gestures.css";

type Motion = "tap" | "swipe" | "roll" | "trace" | "slide" | "move" | "scroll";
type Cue = {
  host: HTMLElement;
  motion: Motion;
  x: number;
  y: number;
  dx: number;
  dy: number;
};

// Show one action per family. Never suggest a digit, a permission or a download.
const steps: [string, Motion?][] = [
  [".journey.idle .launch .action"],
  [".journey.land .launch .action"],
  [".waxTouch[aria-disabled=false]"],
  [".rollHandle[aria-expanded=false]", "roll"],
  [".dedicationInk:not([inert]) .action"],
  [".rollHandle[aria-expanded=true]", "roll"],
  [".clipPlay[data-playing=false]"],
  [".clipSound[aria-pressed=false]"],
  [".clipOpen"],
  [".carousel:has(.next) button.heroPhoto", "swipe"],
  [".readBack"],
  [".carousel .next"],
  [".mini:not([aria-current=true])"],
  [".explore"],
  [".photoGrid button:not([aria-current=true])"],
  [".floatingPhoto[aria-current=true]"],
  [".turnCard"],
  [".skyActions button:last-child"],
  [".floatingPhoto:not([aria-current=true])", "move"],
  [".skyTimeline", "slide"],
  [".zoomBar .next"],
  [".zoomBar button:last-child:not(.next)"],
  [".glowing .cake"],
  [".glowing .ritual .action"],
  [".smoke .ritual .action, .birthdayInk .action"],
  [".hiddenStar:not(.discovered)"],
  [".celestial:not(.discovered)", "trace"],
  [".targetPin", "trace"],
  [".wiring .action"],
  [".wishRoads .engineerBtn"],
  [".voice button"],
  [".wishRoads .action, .epistle .action"],
  [".lastReply button[aria-expanded=false]"],
  [".keepLetters"],
  [".mailPiece:not(:has(.readStar))"],
  [".personalNote .link"],
  ["button.starName"],
  [".cosmicLaunch .action"],
  [".albumTools > button:first-child"],
  [".albumTools > button:last-child"],
  [".heroPhoto .expand"],
  [".routeScrub input", "slide"],
  [".revisits .engineerBtn"],
  [".shortcut"],
  [".skyNav button:last-child"],
  [".revisits .link"],
  [".revisits .action"],
];

function locate(el: HTMLElement, host: HTMLElement, motion: Motion): Cue | null {
  const target = el.closest<HTMLElement>("button, input") || el;
  if (target.matches(":disabled, [aria-disabled=true]") || el.closest("[inert]"))
    return null;
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  let x = box.left + box.width / 2;
  let y = box.top + box.height / 2;
  let dx = 0, dy = 0;
  if (motion === "trace") {
    const next = el.nextElementSibling;
    if (next?.matches(".celestial:not(.discovered,.hiddenStar), .board button")) {
      const end = next.getBoundingClientRect();
      dx = end.left + end.width / 2 - x;
      dy = end.top + end.height / 2 - y;
    }
  } else if (motion === "swipe") {
    dx = -Math.min(108, box.width * 0.45);
    x -= dx / 2;
    y += box.height * 0.19;
  } else if (motion === "roll") {
    dy = el.getAttribute("aria-expanded") === "true" ? -52 : 52;
  } else if (motion === "slide" && el instanceof HTMLInputElement) {
    const ratio = (el.valueAsNumber - Number(el.min)) / (Number(el.max) - Number(el.min));
    x = box.left + 8 + ratio * (box.width - 16);
    dx = (ratio > 0.5 ? -1 : 1) * Math.min(70, box.width * 0.38);
  } else if (motion === "move") {
    dx = x < innerWidth / 2 ? 40 : -40;
    dy = y < innerHeight / 2 ? 25 : -25;
  } else if (el.matches(".cake")) {
    y = box.top + box.height * 0.1;
  } else if (el.matches(".mailPiece")) {
    y = box.top + box.height * 0.34;
  } else if (el.matches(".clipOpen")) {
    x = box.right - 22;
    y = box.top + 22;
  } else if (el.matches(".floatingPhoto, .photoGrid button, .starName")) {
    y += box.height * 0.22;
  } else if (box.width > 85 && motion === "tap") {
    // Aim just inside the rim so the action label stays readable.
    x = box.right - Math.min(24, box.width * 0.15);
    y = box.bottom - 6;
  } else if (motion === "tap") {
    x += box.width * 0.18;
    y += box.height * 0.2;
  }
  if (Math.min(x, y, innerWidth-x, innerHeight-y) < 10) return null;
  if (!target.contains(document.elementFromPoint(x, y))) return null;
  if (Math.min(x+dx, y+dy, innerWidth-x-dx, innerHeight-y-dy) < 14)
    dx = dy = 0;
  return { host, x, y, dx, dy, motion: dx || dy ? motion : "tap" };
}

export default function GestureGuide() {
  const [cue, setCue] = useState<Cue | null>(null);
  useEffect(() => {
    let timer = 0;
    let held = false;
    let hover: HTMLElement | null = null;
    let lastScope: Element | null = null;
    const shown = new Set<string>();
    // Some controls change their action while keeping the same DOM node.
    const seen = new WeakMap<HTMLElement, string>();
    const action = (el: HTMLElement) => el.getAttribute("aria-label") || el.textContent || "";
    const familiar = (el: HTMLElement) => seen.get(el) === action(el);
    const listeners = new AbortController();

    function wait(delay: number) {
      window.clearTimeout(timer);
      setCue(null);
      if (!held && !document.hidden)
        timer = window.setTimeout(suggest, delay);
    }

    function suggest() {
      const dialog = document.querySelector("dialog[open]");
      const scope = dialog || document.querySelector("main");
      if (!(scope instanceof HTMLElement) || held || document.hidden) return;
      // Safari's share sheet lives outside the page. Never point at a fake control.
      if (dialog?.matches(".phoneGuide")) return;
      const host = dialog instanceof HTMLElement ? dialog : document.body;
      if (scope !== lastScope) {
        shown.clear();
        lastScope = scope;
      }
      if (scope.querySelector(".journey.fly, .untying, .secretBox.check, .secretBox.success")) {
        wait(550);
        return;
      }
      const present = (tip: Cue, key: string, el?: HTMLElement) => {
        shown.add(key);
        if (el) seen.set(el, action(el));
        setCue(tip);
        timer = window.setTimeout(() => wait(2600), 3300);
      };
      if (hover && hover.isConnected && !familiar(hover) && hover.matches(":hover")) {
        const at = locate(hover, host, hover.matches("input") ? "slide" : "tap");
        if (at) return present(at, "hover", hover);
      }
      if (scope.querySelector(".carousel[data-slideshow=true]")) return;
      const playing = scope.querySelector<HTMLVideoElement>("video.albumVideo");
      for (const [selector, motion = "tap"] of steps) {
        if (motion === "swipe" && !matchMedia("(any-pointer: coarse)").matches) continue;
        const el = scope.querySelector<HTMLElement>(selector);
        if (!el || (familiar(el) && !el.matches(".targetPin"))) continue;
        if (playing && !playing.paused && !el.closest(".clipPrint")) continue;
        const key = el.matches(".targetPin, .mailPiece, .celestial") ? selector + action(el) : selector;
        if (shown.has(key)) continue;
        const at = locate(el, host, motion);
        if (at) return present(at, key, el);
      }
      if (playing && !playing.paused) return;
      const page = dialog || document.documentElement;
      if (!shown.has("scroll") && page.scrollHeight > page.clientHeight + page.scrollTop + 45) {
        const bounds = dialog?.getBoundingClientRect();
        const x = (bounds?.right ?? innerWidth) - 24;
        const y = (bounds?.bottom ?? innerHeight) - 66;
        return present({host, x, y, dx: 0, dy: -58, motion:"scroll"}, "scroll");
      }
      const close = dialog?.querySelector<HTMLElement>(".close");
      if (close && !familiar(close) && !dialog?.querySelector(".personalNote, .wiring")) {
        const at = locate(close, host, "tap");
        if (at) present(at, "close", close);
      }
    }

    function activity(event: Event) {
      if (event.type === "blur" && event.target !== window) return;
      const el = event.target instanceof Element
        ? event.target.closest<HTMLElement>("button, input[type=range]") : null;
      if (event.type === "pointerover") {
        if (!(event instanceof PointerEvent) || event.pointerType !== "mouse" ||
          !el || held || hover === el || familiar(el) ||
          el.closest(".pad, .board, .constellation, .ritual, .award, .gestureToggle, .journey.fly")) return;
        hover = el;
        wait(750);
        return;
      }
      hover = null;
      if (event.type === "pointerdown") held = true;
      if (event.type === "pointerup" || event.type === "pointercancel" ||
          event.type === "visibilitychange" || event.type === "blur") held = false;
      if ((event.type === "click" || event.type === "pointerdown") && el)
        seen.set(el, action(el));
      wait(event.type === "scroll" ? 950 : 1550);
    }
    const options = {capture:true, passive:true, signal:listeners.signal};
    for (const name of ["pointerdown","pointerup","pointercancel","pointerover","click","keydown","scroll","resize","visibilitychange","ended","blur"])
      window.addEventListener(name, activity, options);
    timer = window.setTimeout(suggest, 1250);
    return () => {
      listeners.abort();
      window.clearTimeout(timer);
    };
  }, []);

  if (!cue) return null;
  const { x, y, dx, dy, motion, host } = cue;
  const style = {
    left: x, top: y,
    "--hx": dx + "px", "--hy": dy + "px",
    "--length": Math.hypot(dx, dy) + "px",
    "--angle": Math.atan2(dy, dx) + "rad",
    "--mirror": Math.max(x, x + dx) > innerWidth - 58 ? -1 : 1,
    "--flip": Math.max(y, y + dy) > innerHeight - 63 ? -1 : 1,
  } as CSSProperties;

  return createPortal(
    <div className="gestureLayer" aria-hidden="true">
      <div className="gestureCue" data-gesture={motion} style={style}>
        {motion !== "tap" && <span className="gestureTrail" />}
        <div className="gesturePath">
          <i className="touchRipple" />
          <i className="touchGem" />
          <span className="fingerAngle">
            <svg className="fineFinger" viewBox="0 0 36 44" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 24V5.1C11 .9 16.6.9 16.6 5.1V17c0-4.4 5.6-4 5.6-.4v2.2c0-3.9 5.4-3.4 5.4.5v2.3c.5-3.1 5.1-2.5 5.1.8v6.1c0 4.1-2.7 6.9-3.5 10.3l-.3 2.1H14.1l-.9-2.4C10 34 3.5 28.5 2.3 25.8c-1.5-3.4 1.9-5.5 4.5-3.4l4.2 3.2V24Z" fill="#112942" fillOpacity=".94" stroke="#fff3cd" strokeWidth="1.75" />
              <path d="M16.6 16.5V21m5.6-2.8v3.9m5.4-1.3V24M14.4 37.6h14.9" stroke="#f5ca78" strokeWidth="1.45" />
              <path d="M21 25q.4 4.6 4.6 5-4.2.4-4.6 5-.5-4.6-4.6-5 4.1-.4 4.6-5" fill="#ffe09a" />
            </svg>
          </span>
          <i className="gestureSpark" /><i className="gestureSpark small" />
        </div>
      </div>
    </div>,
    host,
  );
}
