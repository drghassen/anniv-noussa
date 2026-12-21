import { Star } from "./Shared";

// The text stays in normal document flow. All four book corners are mirrored
// from this single drawing so they keep their proportions as the page grows.
function Filigree() {
  return (
    <svg
      viewBox="0 0 116 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
    >
      <path
        d="M4 89V15Q4 4 15 4H112M10 77V22Q10 10 22 10H96"
        strokeWidth=".85"
      />
      <path
        d="M4 54Q-3 29 24 30C56 31 48 4 62 4S73 22 88 14Q98 9 106 14
        M57 4Q30 1 30 22C30 49 7 48 6 59C5 70 20 67 13 84"
      />
      <path
        d="M14 44C35 44 41 16 24 16C10 16 13 31 21 27C26 25 21 20 19 23M37 37C59 9 72 43 54 43C43 43 49 31 54 35
      M19 59C15 52 40 38 42 55C44 65 30 66 32 57C33 54 36 54 37 56"
      />
      <path
        d="M65 20Q83 26 92 17Q70 19 65 20ZM20 65Q27 76 18 88Q17 75 20 65Z
        M13 13Q26 -2 42 4Q32 12 13 13ZM13 13Q-2 26 4 42Q12 32 13 13Z"
        fill="currentColor"
        stroke="none"
      />
      <g className="faience" fill="currentColor" stroke="none">
        <path
          d="M43 44C45 30 54 38 48 43Q60 36 54 51Q46 54 45 47Q42 60 37 52Q34 47 43 44ZM44 43Q32 41 36 35Q43 32 44 43Z"
          transform="translate(11 11) scale(.8)"
        />
        <path d="M66 66Q64 58 54 54Q58 64 66 66ZM74 25Q68 20 61 24Q69 29 74 25ZM24 73Q20 68 24 61Q29 69 24 73Z" />
        <circle cx="5" cy="5" r="3" />
        <circle cx="110" cy="10" r="2" />
        <circle cx="10" cy="92" r="2" />
      </g>
    </svg>
  );
}

export function PaperDecor({ simple = false }: { simple?: boolean }) {
  return (
    <>
      <div aria-hidden="true" className="paperStock" />
      <div aria-hidden="true" className="borderFrame">
        {!simple && [0, 1, 2, 3].map((i) => <Filigree key={i} />)}
      </div>
    </>
  );
}

export function GoldDust() {
  return (
    <div className="goldDust" aria-hidden="true">
      {[
        [9, 75],
        [19, 20],
        [69, 13],
        [85, 80],
        [92, 36],
        [24, 93],
        [73, 91],
        [42, 21],
        [8, 42],
        [56, 69],
        [67, 36],
        [36, 57],
      ].map(([x, y], i) => (
        <i
          key={i}
          style={{
            left: x + "%",
            top: y + "%",
            animationDelay: (i % 4) * 0.087 + "s",
          }}
        >
          <Star size={(i % 3) * 4 + 9} />
        </i>
      ))}
    </div>
  );
}

export function Laurel({ motif }: { motif: "moon" | "flame" | "star" }) {
  return (
    <svg
      aria-hidden="true"
      className="laurel"
      viewBox="0 0 184 46"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[false, true].map((mirror) => (
        <g
          key={String(mirror)}
          transform={mirror ? "translate(184 0) scale(-1 1)" : undefined}
        >
          <path d="M2 23 Q17 17 32 25T65 25L71 22M25 23Q48 23 60 15" />
          <path
            d="M11 21Q14 13 26 15Q21 21 11 21M28 23Q30 12 41 13Q36 21 28 23M42 21Q46 11 56 9Q54 17 42 21
    M17 21Q7 24 5 30Q15 30 17 21M28 24Q17 26 15 33Q24 33 28 24M42 28Q30 28 29 37Q38 36 42 28M55 28Q47 40 42 39Q43 31 55 28M65 25Q65 32 55 36Q55 29 65 25"
            fill="currentColor"
            strokeWidth=".2"
          />
          <circle cx="63" cy="14" r="2.2" fill="currentColor" />
          <circle cx="24" cy="10" r="1.2" fill="currentColor" />
        </g>
      ))}
      <g className="faience" fill="currentColor" stroke="none">
        {motif === "moon" ? (
          <path d="M94 7A16 16 0 1 0 108 28Q85 33 94 7ZM104 5Q104 15 114 15Q104 15 104 25Q104 15 94 15Q104 15 104 5Z" />
        ) : motif === "flame" ? (
          <path d="M90 3C102 16 79 16 80 28Q80 40 92 41C80 30 99 28 94 18C104 28 95 34 94 41C110 36 105 25 100 18Q101 25 97 24Q99 11 90 3Z" />
        ) : (
          <path d="M92 2Q93 22 110 23Q93 24 92 44Q91 24 74 23Q91 22 92 2M82 13L92 19L102 13L96 23L102 33L92 27L82 33L88 23Z" />
        )}
      </g>
    </svg>
  );
}

export function Engraving({ coast }: { coast: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={coast ? "engraving ribat" : "engraving sail"}
      viewBox="0 0 226 82"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="engravedLines">
        <path d="M6 63H220M14 67Q35 65 57 68T96 67M114 68Q136 65 153 68T208 67M51 73Q68 71 86 74M142 74Q152 70 177 73M93 78Q113 75 131 78" />
        {coast ? (
          <g>
            <path
              d="M31 62V51H39V48H46V51H53V48H60V51H67V48H73V62M73 62V38H79V34H85V38H91V34H97V38H103V35H108M126 36H131V33H138V36H145V33H151V36H157V33H163V38H167V62
 M167 48H172V45H177V48H181V45H186V48H191V62
 M103 62L109 22H125L131 62M109 22L106 19V15H110V18H114V15H120V18H124V15H128V19L125 22M111 15V11Q117 1 123 11V15M117 6V2M82 62V52Q86 42 90 52V62M143 62V51Q148 39 153 51V62"
            />
            <path
              d="M30 62Q21 44 25 35M25 35Q10 35 9 48Q15 39 25 35Q10 25 4 35M25 35Q13 19 10 24M25 35Q32 20 43 28Q32 27 25 35Q44 30 46 41Q37 35 25 35Q37 37 36 46M25 35Q29 24 22 19
 M202 62Q209 49 205 39Q198 28 190 31Q200 31 205 39Q213 28 221 35Q211 33 205 39Q193 35 188 42Q196 40 205 39Q218 37 218 49Q213 41 205 39Q209 32 206 28"
            />
            <path
              strokeWidth=".9"
              d="M109 28L114 25M109 33L115 29M108 38L113 35M107 44L113 40M106 49L112 45M105 55L111 51M104 60L111 56M116 28V33M120 45V49M100 45V48M135 47V50M159 44V47M53 57V59M45 56V59M32 53L39 53M77 40H103M132 39H166M136 61L141 56M154 57L164 50M155 61L164 54M159 62L165 58"
            />
            <path d="M55 24q6 -2 10 4q2 -6 8 -5M72 17q4 -1 7 3q3 -4 6 -3" />
          </g>
        ) : (
          <g>
            <path d="M73 54Q107 60 150 52L141 62H82ZM110 54V6M107 12Q88 38 77 50L107 53Q101 37 107 12ZM114 16L147 48L114 51Q123 37 114 16ZM110 7L96 11L110 12" />
            <path d="M85 57L89 61M92 58L96 62M99 59L102 62M107 59L111 62M116 59L119 62M125 58L128 62M134 57L137 61M82 47L103 22M122 28Q126 41 120 48M15 59Q26 55 38 58T64 58M162 58Q183 54 198 58T223 58" />
            <path
              d="M16 49Q37 11 64 22T76 39Q62 43 58 28Q55 12 82 9"
              strokeDasharray="2 4"
            />
            <path d="M148 14q7-1 11 5q5-7 11-5M176 22q5-1 8 3q3-4 8-3" />
          </g>
        )}
      </g>
      <g className="glint" fill="currentColor" stroke="none">
        <path
          transform={coast ? "translate(169 16)" : "translate(201 36)"}
          d="M0-12 A12 12 0 1 0 10 6 Q-5 8 0-12M9-12Q9-5 16-5Q9-5 9 2Q9-5 2-5Q9-5 9-12Z"
        />
      </g>
    </svg>
  );
}
