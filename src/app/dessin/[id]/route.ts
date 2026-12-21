const paints = [
  ["#222664", "#db6878", "#ffcd8b", "#683c64", "#193b63"],
  ["#103651", "#4e9da4", "#f7d598", "#4e6874", "#056879"],
  ["#111a4e", "#676ca7", "#ffb68e", "#564071", "#18255a"],
  ["#7b3859", "#ff936c", "#ffe1a0", "#a9524c", "#564c74"],
  ["#060b2a", "#1a4789", "#d39ccd", "#162457", "#0d3862"],
  ["#105475", "#6fb8c4", "#fff8db", "#2e757b", "#14617a"],
];
// Small, reproducible vector postcards for development. No photographs.
function postcard(id: number) {
  const [a, b, c, d, e] = paints[id % 6];
  const width = [900, 470, 540, 960, 490, 800][id % 6];
  const x = 310 + ((id * 97) % 310),
    y = 207 + ((id * 23) % 73);
  let seed = id + 17;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const repeat = (n: number, fn: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => fn(i)).join("");
  const horizon = 352;
  const boat = `<g transform="translate(${id % 2 ? 388 : 505} 441)"><path d="M-53 -8L49 -8 35 5H-32Z" fill="#14162d"/><path d="M0-11V-128L-47-13Z" fill="#fff2c8"/><path d="M4-11V-110L42-20Z" fill="#ffe3ac"/><path d="M1-8V-133" stroke="#1d2650" stroke-width="2"/></g>`;
  const light = `<g transform="translate(349 355)" fill="#18213d"><path d="M-130 2L-70 -24 -4 -33 46 -16 84 3Z M-23-19L-11 -149H12L22-20ZM-19-146V-153H18V-146ZM-17-176L0-195 19-176Z"/><path d="M-12-175H13V-154H-12Z" fill="#fffacf"/><path d="M0-165L330-208V-133Z" fill="#ffdf90" opacity=".21"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="600" viewBox="${(900 - width) / 2} 0 ${width} 600">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="${b}"/><stop offset=".37" stop-color="${e}"/><stop offset="1" stop-color="#071b3a"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffdf9c"/><stop offset="1" stop-color="#ffc397" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="900" height="360" fill="url(#sky)"/>
 <circle cx="${x}" cy="${y}" r="210" fill="url(#glow)" opacity=".62"/>
 <circle cx="${x}" cy="${y}" r="${48 + (id % 4) * 7}" fill="#fff6cb"/>
 ${repeat(81, () => `<circle cx="${~~(rand() * 900)}" cy="${~~(rand() * 207)}" r="${rand().toFixed(1)}" fill="#fffaee"/>`)}
 ${repeat(28, () => `<path d="M${~~(rand() * 900)} ${~~(rand() * 260 + 60)}q50-7 ${~~(rand() * 120 + 50)} 1z" fill="#fff0c9" opacity=".24"/>`)}
 <path d="M0 250Q80 269 161 307T318 304L380 325Q435 310 490 327T620 298T900 220V360H0Z" fill="${d}" opacity=".52"/>
 <path d="M0 270L166 321 228 300 423 354H512L613 324 666 329 900 265V360H0Z" fill="${d}"/>
 ${repeat(59, (i) => `<rect x="${i * 15}" y="${347 - ~~(rand() * 8)}" width="3" height="2" fill="#fff291"/>`)}
 <rect width="900" y="352" height="250" fill="url(#sea)"/>
 ${repeat(150, (i) => `<path d="M${~~(rand() * 900)} ${horizon + i * 1.67}q20 -3 ${~~(rand() * 44 + 18)} 0" fill="#b8def8" opacity=".23"/>`)}
 ${repeat(57, (i) => `<rect x="${x + ~~((rand() - 0.6) * (105 + i * 2))}" y="${horizon + i * 4}" width="${~~(rand() * 45 + 5)}" height="${(i % 4) + 1}" rx="2" fill="#ffe3a1" opacity="${(1 - i / 68).toFixed(2)}"/>`)}
 ${id % 3 === 2 ? light : boat}
 <g fill="none" stroke="#181e3b" stroke-width="3" stroke-linecap="round" transform="translate(${id % 2 ? 473 : 346} 151)"><path d="M0 0q12 1 16 11q6-10 17-9M43-18q9 1 12 9q3-7 13-8M-34 11q6 1 9 6q3-5 9-5"/></g>
 <path d="M0 461Q178 562 324 571L376 600H0ZM900 484L720 505 674 552 601 570 545 600H900Z" fill="#091933"/>
 </svg>`;
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (process.env.NODE_ENV !== "development" || !/^\d{1,6}$/.test(id))
    return new Response(null, { status: 404 });
  return new Response(postcard(Number(id)), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "private,max-age=600",
    },
  });
}
