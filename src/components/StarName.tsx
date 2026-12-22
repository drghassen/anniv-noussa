import { useLayoutEffect, useRef } from "react";

// One path per letter, including the crossbar of the A. Coordinates share the same sky as the orbit.
const curl = "M60 75 C57 46 6 48 7 77 C8 100 59 95 59 123 C59 155 7 157 3 128";
const strokes = [
  [32, "M3 149 L3 55 L79 150 L79 56"],
  [123, "M43 52 C-13 52 -13 150 43 150 C99 150 99 52 43 52"],
  [217, "M3 54 V110 C3 164 79 164 79 110 V54"],
  [310, curl],
  [389, curl],
  [462, "M0 150 L42 54 L84 150 M16 113 H68"],
] as const;
const spark = "M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12";

export default function StarName({
  name,
  cycle,
  reduced,
  replay,
}: {
  name: string;
  cycle: number;
  reduced: boolean;
  replay: () => void;
}) {
  const sky = useRef<SVGSVGElement>(null);
  const traced = name.trim().toUpperCase() === "NOUSSA";
  useLayoutEffect(() => {
    const root = sky.current!;
    const stars = root.querySelectorAll<SVGGElement>(".inkStars");
    // Sampling the actual curves keeps the glints on the ink at every aspect ratio.
    root.querySelectorAll<SVGPathElement>(".nameStroke").forEach((path, i) => {
      const length = path.getTotalLength();
      const dots = stars[i].children;
      Array.from(dots).forEach((dot, j) => {
        const { x, y } = path.getPointAtLength(
          (length * j) / (dots.length - 1),
        );
        dot.setAttribute("transform", `translate(${x} ${y})`);
      });
    });
  }, [traced, cycle, reduced]);
  const art = (
    <svg key={cycle} ref={sky} viewBox="0 0 565 213" aria-hidden="true">
      <defs>
        <radialGradient id="stardust">
          <stop stopColor="#fff8d3" />
          <stop offset=".14" stopColor="#ffdf82" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffb645" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="filament" x2="0" y2="1">
          <stop stopColor="#fff7da" />
          <stop offset="1" stopColor="#ffc15c" />
        </linearGradient>
        <g id="spark">
          <circle r="17" fill="url(#stardust)" opacity=".55" />
          <path d={spark} fill="#fff9e2" />
        </g>
      </defs>
      <g fill="none" stroke="#ffd788" strokeWidth=".9" className="skyOrbit">
        <path
          d="M 8 132 C 7 221 476 216 552 83 Q566 55 514 46"
          opacity=".75"
          strokeDasharray="1.6 6"
        />
        <path d="M 32 158 C124 207 404 176 499 129" opacity=".5" />
      </g>
      {[
        [25, 28, 0.46],
        [213, 189, 0.5],
        [366, 164, 0.72],
        [544, 93, 0.53],
        [109, 166, 0.65],
        [247, 32, 0.62],
        [532, 27, 0.85],
        [19, 148, 0.4],
        [331, 176, 0.34],
      ].map(([x, y, s], i) => (
        <use
          key={i}
          href="#spark"
          transform={`translate(${x} ${y}) scale(${s})`}
          className="skyOrbit"
        />
      ))}
      {traced ? (
        strokes.map(([x, d], i) => (
          <g key={x} transform={`translate(${x} 0) scale(.84 1)`}>
            <path
              className="nameStroke"
              d={d}
              fill="none"
              stroke="url(#filament)"
              strokeWidth="2.1"
              pathLength="1"
              style={{ animationDelay: 920 + 145 * i + "ms" }}
            />
            <g className="inkStars">
              {Array.from({ length: i === 0 || i === 5 ? 21 : 16 }, (_, j) => {
                const seed = i * 21 + j;
                return (
                  <g key={j}>
                    <g
                      className="traveller"
                      style={{
                        animationDelay: ((seed * 37) % 395) + i * 120 + "ms",
                        translate: reduced
                          ? "none"
                          : `${Math.round(Math.sin(seed * 26 + 8) * 216)}px ${Math.round(Math.cos(seed * 41) * 175)}px`,
                      }}
                    >
                      {j % 5 === 0 ? (
                        <use
                          href="#spark"
                          transform={`scale(${0.55 + (seed % 4) * 0.15})`}
                        />
                      ) : (
                        <circle
                          r={Number((1.3 + (seed % 3) * 0.35).toFixed(2))}
                          fill="#fff6cd"
                        />
                      )}
                    </g>
                  </g>
                );
              })}
            </g>
          </g>
        ))
      ) : (
        <text
          x="282"
          y="133"
          fontSize="104"
          textAnchor="middle"
          fontFamily="var(--serif)"
          fill="#ffe6a6"
          className="skyOrbit"
        >
          {name}
        </text>
      )}
    </svg>
  );
  return reduced ? (
    <div className="starName">{art}</div>
  ) : (
    <button
      className="starName"
      type="button"
      onClick={replay}
      aria-label={`Rejouer la constellation de ${name}`}
    >
      {art}
    </button>
  );
}
