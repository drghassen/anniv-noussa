import { useEffect, useRef } from "react";

// The water and the lanterns share the coordinate system of the painted coast.
const pools = [
  [298, 358, 24],
  [408, 416, 9],
  [521, 373, 5],
  [554, 373, 6],
  [576, 375, 8],
  [634, 377, 15],
  [699, 382, 8],
  [765, 384, 15],
  [823, 388, 7],
];
export default function Harbour() {
  const light = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const layer = light.current!;
    const host = layer.parentElement!;
    const measure = () => {
      const width = host.clientWidth,
        height = host.clientHeight;
      const scale = Math.max(width / 836, height / 470.5);
      const anchor =
        parseFloat(getComputedStyle(host).backgroundPositionX) / 100;
      layer.style.width = 836 * scale + "px";
      layer.style.height = 470.5 * scale + "px";
      layer.style.left = (width - 836 * scale) * anchor + "px";
      layer.style.top = (height - 470.5 * scale) / 2 + "px";
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    measure();
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <svg className="tidal" viewBox="0 0 836 470.5" ref={light} fill="none">
        {Array.from({ length: 5 }, (_, k) => (
          <g
            key={k}
            className="ripple"
            style={{ animationDelay: -k * 0.64 + "s" }}
          >
            {pools.map(([x, y, w]) => (
              <g key={x} stroke="#ffcd77">
                {Array.from({ length: 5 }, (_, i) => {
                  const seed = (i * 17 + x * 3 + k * 13) % 97;
                  const dx = (seed / 48 - 1) * w;
                  const dy = (i * 5 + k) * 3.65;
                  return (
                    <path
                      key={i}
                      d={`M${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}q2 -.65 ${(1.8 + seed * 0.043 + dy * 0.047).toFixed(1)} 0`}
                      strokeWidth={i > 0 ? 0.84 : 0.52}
                    />
                  );
                })}
              </g>
            ))}
            {Array.from({ length: 14 }, (_, i) => {
              const x = (k * 211 + i * 67) % 830;
              return (
                <path
                  key={i}
                  d={`M${x} ${381 + ((i * 47 + k * 6) % 92)}q11 -2 19 -.2`}
                  stroke="#b7e3fb"
                  opacity=".44"
                  strokeWidth=".65"
                />
              );
            })}
          </g>
        ))}
        <g className="skiff">
          <g className="floatingHull">
            <path d="M-10 0L9 -1L5 2H-5Z" fill="#06152e" />
            <path d="M-1 -16V0M-8 0L7 -.8" stroke="#ffc573" strokeWidth=".54" />
            <path
              d="M-2-15Q-8-8-8-1L-2-2ZM0-12L6-2L0-2Z"
              fill="#ffe4ad"
              opacity=".84"
            />
            <circle r="1" cy="-1" fill="#ffe9b5" />
          </g>
          <path
            d="M-4 4h7m-5 2h5m-3 3h3m-6 3h8m-6 2h4"
            stroke="#ffb846"
            strokeWidth=".7"
            opacity=".6"
          />
        </g>
      </svg>
      <i className="meteor" />
      <i className="meteor twin" />
    </>
  );
}
