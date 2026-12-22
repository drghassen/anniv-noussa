// A hand-drawn nautical chart, deliberately simplified. Coordinates are in
// the very same 600 by 440 space as the route and the moving aircraft.
const coasts = [
  // Iberian peninsula, Gulf of Lion, Liguria and Italian coast
  "M-80 -80H700V97L646 112L621 87L604 96L581 78L582 61L563 51L561 44L538 34L535 38L541 47L521 36L517 29L500 27L494 15L482 11L473 -3L454 0L445 17L438 23L432 16L430 2L412 -10L398 -8L396 -2L388 -3L380 3L384 9L393 11L389 20L397 23L396 30L407 34L416 49L432 60L440 76L446 86L456 98L464 101L473 100L479 101L474 109L487 120L512 134L526 150L522 160L505 147L492 144L487 139L483 145L483 158L490 165L492 177L484 177L478 182L481 189L474 193L469 204L460 214L457 210L461 198L457 190L457 181L452 177L452 166L447 160L441 160L438 151L431 150L426 143L420 146L414 139L409 140L405 134L401 122L389 119L377 108L369 106L361 100L354 91L349 87L339 82L342 75L334 69L335 60L327 52L325 43L315 39L303 34L290 36L286 41L283 47L275 50L265 57L261 64L252 67L249 72L242 70L239 74L233 70L231 74L223 70L225 65L216 67L210 64L202 66L193 66L195 63L188 64L185 61L177 64L170 68L165 76L160 78L160 92L166 95L165 101L155 103L156 110L163 110L162 119L147 127L135 133L127 134L124 137L112 137L109 142L101 144L103 151L91 155L87 162L83 174L85 189L94 195L100 207L95 210L85 208L83 216L78 216L73 222L72 237L62 241L53 249L39 251L30 261L9 266L-5 274L-29 273L-48 283L-65 267L-80 267Z",
  // Maghreb, including Cape Bon and the Gulf of Gabès
  "M-80 314L-37 311L-19 312L-10 304L-3 306L8 308L17 303L23 306L32 300L47 302L63 296L76 296L83 291L92 292L96 289L116 290L129 286L135 284L145 288L154 283L168 286L184 285L192 289L202 280L213 286L224 283L235 282L241 281L252 286L259 285L265 282L275 288L283 284L288 282L301 282L307 278L317 275L326 278L338 276L342 282L349 283L349 288L353 291L355 300L361 302L373 290L380 292L374 303L370 308L371 312L365 320L356 322L353 327L355 334L359 338L364 340L366 347L371 352L369 358L359 365L351 370L338 377L333 385L332 395L340 403L357 404L362 411L358 418L365 423L371 418L376 425L390 430L401 443L417 446L426 456L447 459L457 464L466 461L482 471L490 467L505 475L514 487L525 491L542 501L548 520L-80 520Z",
  // Corsica, Sardinia, Sicily and the Balearics
  "M322 152L316 146L312 138L314 133L309 129L313 126L310 121L315 115L322 112L324 105L326 106L327 119L330 127L328 137L326 139L327 145Z",
  "M300 171L309 172L311 166L323 156L328 159L327 164L333 168L330 173L333 182L332 201L327 206L326 217L315 213L310 223L302 220L302 215L298 211L301 206L303 192L299 188L303 183L299 177Z",
  "M406 253L400 248L399 240L405 236L407 230L412 231L419 226L426 231L433 229L438 233L448 226L460 225L473 219L468 235L463 245L462 251L466 259L462 269L450 267L444 262L433 258L425 258L422 254Z",
  "M148 177L154 173L163 176L172 170L176 174L170 181L172 187L165 191L159 186L155 187Z M186 167L190 165L197 169L199 173L190 172Z M120 202L127 198L129 202L125 207Z",
  "M454 288L459 292L453 291Z M307 221L305 226L302 223Z M385 246L388 246L387 249Z M372 385L377 389L370 390Z M358 399L355 405L348 402L353 397Z",
].join(" ");

export const departure = { x: 364, y: 340 };
export const arrival = { x: 159, y: 47 };
export const itinerary = `M${departure.x} ${departure.y} C467 241 247 290 237 209 C227 123 324 151 247 200 C184 241 196 70 ${arrival.x} ${arrival.y}`;

const harbours = [
  [159, 94],
  [207, 66],
  [246, 73],
  [262, 63],
  [291, 37],
  [313, 114],
  [326, 217],
  [366, 105],
  [400, 131],
  [414, 230],
  [458, 210],
  [303, 283],
  [343, 286],
  [352, 303],
  [359, 338],
  [352, 370],
  [134, 131],
  [86, 182],
  [166, 181],
  [224, 284],
  [428, 230],
  [474, 107],
  [512, 140],
  [179, 64],
];
const littoral = harbours.map(([x, y], i) => (
  <g key={i} transform={`translate(${x} ${y})`}>
    <circle r={i % 4 ? 8 : 12} fill="url(#aureole)" opacity=".65" />
    <circle r={i % 4 ? 1.25 : 2} fill="#fff1b6" />
  </g>
));

function Rose() {
  return (
    <g
      transform="translate(494 75)"
      fill="none"
      stroke="#f5d18e"
      strokeWidth=".9"
    >
      <circle r="39" />
      <circle r="35" strokeDasharray=".85 4.15" strokeWidth="3" />
      <circle r="30" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${45 * i}) scale(${i % 2 ? 0.68 : 1})`}>
          <path d="M-5 0L0 -49L5 0" fill="#123146" />
          <path d="M0 -49L5 0H0Z" fill="#f5d18e" />
        </g>
      ))}
      <circle r="5" fill="#102d41" />
      <circle r="2" fill="#fae7b6" />
      <path d="M-4 -53 V-64 L4 -53 V-64" strokeWidth="1.2" />
    </g>
  );
}

export function Atlas() {
  return (
    <>
      <defs>
        <radialGradient id="seaChart">
          <stop stopColor="#1f667c" />
          <stop offset=".62" stopColor="#154661" />
          <stop offset="1" stopColor="#071d3e" />
        </radialGradient>
        <linearGradient id="landChart" x2=".48" y2="1">
          <stop stopColor="#172d4d" />
          <stop offset=".47" stopColor="#1a383f" />
          <stop offset="1" stopColor="#12233f" />
        </linearGradient>
        <pattern
          id="soundings"
          width="64"
          height="60"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H64V60H0Z"
            stroke="#c8eaff"
            opacity=".2"
            fill="none"
            strokeWidth=".75"
          />
          <path
            d="M0 30H64M32 0V60"
            stroke="#d4f1ff"
            opacity=".19"
            fill="none"
            strokeWidth=".5"
            strokeDasharray="2 4"
          />
        </pattern>
        <pattern
          id="coastHatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0L5 5"
            fill="none"
            stroke="#ffde92"
            opacity=".12"
            strokeWidth=".9"
          />
        </pattern>
        <path id="coasts" d={coasts} />
        <radialGradient id="atlasMist">
          <stop offset=".61" stopColor="#fff" />
          <stop offset=".83" stopColor="#fff" stopOpacity=".78" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask
          id="atlasFrame"
          maskUnits="userSpaceOnUse"
          x="-40"
          y="-65"
          width="680"
          height="550"
        >
          <rect
            x="-40"
            y="-65"
            width="680"
            height="550"
            fill="url(#atlasMist)"
          />
        </mask>
        <path id="scrawl" d="M108 211Q162 259 268 258" />
      </defs>
      <rect x="-70" y="-90" width="760" height="620" fill="url(#seaChart)" />
      <use
        href="#coasts"
        strokeLinejoin="round"
        fill="none"
        stroke="#9bddde"
        strokeWidth="22"
        opacity=".14"
      />
      <use
        href="#coasts"
        strokeLinejoin="round"
        fill="none"
        stroke="#8cced6"
        strokeWidth="11"
        opacity=".23"
      />
      <use
        href="#coasts"
        fill="url(#landChart)"
        stroke="#ebcb87"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <use href="#coasts" fill="url(#coastHatch)" />
      <rect x="-70" y="-90" width="760" height="620" fill="url(#soundings)" />
      <g fill="none" stroke="#e8cb94" strokeWidth="1" opacity=".17">
        <path d="M-40 487L494 75L194 460M-55 66L494 75L54 302M-10 213L494 75L365 444" />
      </g>
      {littoral}
      <g className="seaWord">
        <text>
          <textPath href="#scrawl">Méditerranée</textPath>
        </text>
      </g>
      <Rose />
    </>
  );
}

export function CloudBank() {
  return (
    <g className="tradeWind" opacity=".6" fill="url(#seaFog)">
      <defs>
        <radialGradient id="seaFog">
          <stop stopColor="#f4e8dc" stopOpacity=".56" />
          <stop offset="1" stopColor="#ccd8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[
        [90, 158],
        [392, 136],
        [396, 300],
      ].map(([x, y], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(-14) scale(${i === 1 ? 1 : 0.7})`}
        >
          <ellipse rx="111" ry="20" />
          <ellipse cx="-42" cy="-5" rx="46" ry="21" />
          <ellipse cx="13" cy="-10" rx="35" ry="23" />
          <ellipse cx="33" cy="14" rx="80" ry="10" />
        </g>
      ))}
    </g>
  );
}
