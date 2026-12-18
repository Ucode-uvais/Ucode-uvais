import { readFileSync } from "node:fs";
const bg =
  "data:image/webp;base64," +
  readFileSync(new URL("coast.webp", import.meta.url)).toString("base64");
const root =
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img"';
const dayLabel = (date) =>
  new Date(date + "T00:00:00Z")
    .toLocaleString("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    })
    .toUpperCase();

export function ticket(stats, days, mobile) {
  const [w, h] = mobile ? [400, 154] : [840, 166];
  const stopX = mobile ? [66, 200, 334] : [100, 324, 548];
  const [head, line, value, label] = mobile
    ? [34, 69, 107, 131]
    : [42, 73, 117, 143];
  const first = days[0].date,
    last = days.at(-1).date;
  const rangeText = dayLabel(first) + " – " + dayLabel(last);
  const labels = ["Contributions", "Active days", "Peak in a day"];
  return `${root} width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>Midnight Express · ${first} to ${last}</title>
<desc>${stats[0]} contributions on ${stats[1]} days with a peak of ${stats[2]} in one day.</desc>
<defs>
 <linearGradient id="blue" x1="0" x2="1" y1="0" y2="0.7"><stop stop-color="#101c40"/><stop offset="1" stop-color="#1d3067"/></linearGradient>
 <linearGradient id="line" gradientUnits="userSpaceOnUse" x1="${stopX[0]}" x2="${stopX[2]}"><stop stop-color="#74d1f7"/><stop offset="1" stop-color="#ffe4ab"/></linearGradient>
 <pattern id="bars" width="23" height="21" patternUnits="userSpaceOnUse"><path d="M0 0h1v21H0zm4 0h2v21H4zm5 0h5v21H9zm7 0h2v21h-2z" fill="#879bca"/></pattern>
</defs>
<rect x=".6" y=".6" rx="13" width="${w - 1.2}" height="${h - 1.2}" fill="url(#blue)" stroke="#536898" stroke-width="1.2"/>
<g font-family="Arial, sans-serif" fill="#cee0ff">
 <text x="${mobile ? 16 : 28}" y="${head}" font-family="Georgia,serif" font-size="${mobile ? 22 : 29}" fill="#fff1c9">Midnight Express</text>
 <g text-anchor="end" font-size="${mobile ? 11 : 12}" letter-spacing="${mobile ? 1 : 1.8}" fill="#bbd3ff">
  <text x="${mobile ? 383 : 626}" y="${mobile ? 22 : 27}">LAST 28 DAYS</text>
  <text x="${mobile ? 383 : 626}" y="${mobile ? 39 : 46}" letter-spacing="0.6">${rangeText}</text>
 </g>
 <path d="M${stopX[0]} ${line}H${stopX[2]}" stroke="url(#line)" stroke-width="2"/>
 <g text-anchor="middle">${stopX
   .map(
     (x, i) => `
  <circle cx="${x}" cy="${line}" r="7" fill="#152552" stroke="#ffdb94"/>
  <circle cx="${x}" cy="${line}" r="3.6" fill="#ffdb94"/>
  <text x="${x}" y="${value}" font-family="Georgia,serif" font-size="${mobile ? 30 : 34}" fill="#fff7dc">${stats[i]}</text>
  <text x="${x}" y="${label}" font-size="${mobile ? 14 : 16}">${labels[i]}</text>`,
   )
   .join("")}
 </g>
 ${
   mobile
     ? ""
     : `
 <path d="M655 1H826Q839 1 839 14V152Q839 165 826 165H655Z" fill="#162650"/>
 <path d="M655 1V165" stroke="#6479a7" stroke-width="1.7" stroke-dasharray="6 5"/>
 <g transform="translate(702 20)">
  <path d="M25 2A20 20 0 1 0 47 29Q22 33 25 2Z" fill="#ffe3a6"/>
  <path d="M44 3V18 M37 10H51 M61 21V31 M56 26H66" stroke="#ffe1a5" stroke-width="2"/>
  <path d="M5 51L29 39L47 46L62 35L84 51Z" fill="#7e9aca"/>
  <path d="M8 55H84 M30 59H64" stroke="#8cd6ff"/>
 </g>
 <text text-anchor="middle" x="747" y="104" font-size="12" letter-spacing="2">NIGHT PASS</text>
 <rect x="685" y="118" width="124" height="21" fill="url(#bars)"/>`
 }
</g></svg>\n`;
}
const levels = ["#375580", "#d17a43", "#ffb245", "#ffed97"];
const tier = (d) => (d === 0 ? 0 : d < 3 ? 1 : d < 6 ? 2 : 3);
const range = (n) => Array.from({ length: n }, (_, j) => j);
const rect = (x, y, w, h, c, more = "") =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" fill="' +
  c +
  '" ' +
  more +
  "/>";
const path = (d, col, w) =>
  '<path d="' +
  d +
  '" fill="none" stroke="' +
  col +
  '" stroke-width="' +
  w +
  '"/>';
const ink = "#050e24";
function car(i, days) {
  let str = '<g transform="translate(' + i * 386 + ' 0)">';
  if (i > 0)
    str +=
      rect(-26, 389, 45, 57, "#081227") + rect(-17, 399, 13, 40, "#28314d");
  if (i == 0 || i == 3)
    str +=
      path("M77 382l-31 -32 32 -26 35 26 -32 32M46 324h73", ink, 5) +
      path("M77 378l-29 -28 31 -25h40", "#7181ae", 2);
  str += rect(19, 442, 330, 19, ink) + rect(71, 457, 216, 9, "#131932");
  for (let x of [38, 67, 296, 325]) {
    str +=
      rect(x - 8, 454, 19, 17, ink) +
      rect(x - 4, 456, 11, 10, "#3b475c") +
      rect(x - 1, 457, 6, 5, ink);
  }
  str +=
    rect(8, 378, 356, 78, ink) +
    rect(3, 385, 367, 63, ink) +
    rect(15, 374, 344, 5, "#192244") +
    rect(13, 377, 344, 4, "#7c90ae");
  for (let x of [130, 228])
    str += rect(x, 366, 65, 11, ink) + rect(x + 3, 368, 59, 5, "#58638b");
  str +=
    rect(8, 384, 357, 65, "url(#teal)") +
    rect(9, 391, 355, 35, "#cfb894") +
    rect(8, 426, 357, 4, "#ec9143") +
    rect(8, 430, 357, 2, "#421f40") +
    rect(12, 383, 350, 3, "#99acae");
  for (let x of [15, 328]) {
    str +=
      rect(x, 388, 30, 62, "#101f3a") +
      rect(x + 2, 390, 26, 57, "#266073") +
      rect(x + 7, 394, 16, 30, "#11213a") +
      rect(x + 9, 397, 12, 24, "#acb4a4") +
      rect(x + 9, 398, 12, 5, "#657a8b") +
      rect(x + 5, 443, 19, 2, "#569095");
  }
  for (let j = 0; j < 7; j++) {
    let x = 52 + j * 39,
      val = tier(days[i * 7 + j]);
    str +=
      rect(x - 2, 393, 36, 31, "#555370") +
      rect(x - 1, 394, 34, 30, "#142849") +
      rect(x + 2, 396, 28, 25, levels[val], 'class="pane p' + val + '"') +
      rect(x + 2, 396, 28, 4, "#1a18414a") +
      rect(x + 2, 417, 28, 4, "#9c424729") +
      rect(x + 4, 398, 23, 2, "#ffdda540");
    if (val === 3) str += rect(x - 3, 391, 38, 34, "url(#lit)", 'class="lit"');
  }
  if (i === 0) str += rect(5, 434, 8, 8, "#ff6241");
  if (i === 3)
    str +=
      '<path d="M362 431L563 415 563 469 362 440Z" fill="url(#beam)"/>' +
      rect(355, 431, 13, 9, "#fff6bd") +
      '<circle cx="366" cy="435" r="35" fill="url(#lit)"/>';
  return str + "</g>";
}

// Negative delays start the train at the midpoint of its stop. The static
// transform also centers all 28 windows in readers without CSS animation.
export function train(values, still = false) {
  const sparklePoints = [
    [806, 50],
    [1749, 45],
    [1319, 53],
    [965, 98],
    [524, 164],
    [1450, 35],
    [2065, 24],
  ];
  const glints = [
    [439, 657],
    [526, 681],
    [695, 621],
    [750, 632],
    [767, 665],
    [998, 680],
    [1172, 628],
    [1452, 625],
    [1492, 648],
    [1500, 675],
    [1658, 633],
    [1732, 655],
    [1895, 650],
    [1952, 672],
  ];
  return `${root} width="2172" height="724" viewBox="0 0 2172 724">
<title>Midnight Express crossing the bay</title>
<desc>Windows from oldest to newest, in contributions per day: ${values.join(", ")}.</desc>
<style>
.train{transform:translateX(320px)}
.star,.glint{opacity:.45}
.petal{opacity:0}
${
  still
    ? ""
    : `@media (prefers-reduced-motion:no-preference){
 .train{animation:journey 24s -12s linear infinite}
 .star{animation:shine 5s ease-in-out infinite}
 .glint{animation:shine 3.6s ease-in-out infinite}
 .petal{animation:fall 11s linear infinite}
}
@keyframes journey{
 0%{transform:translateX(-1800px);animation-timing-function:cubic-bezier(.31,.42,.55,1)}
 34%,66%{transform:translateX(320px);animation-timing-function:cubic-bezier(.45,0,.69,.58)}
 100%{transform:translateX(2440px)}
}
@keyframes shine{0%,90%,100%{opacity:.03}45%{opacity:.92}}
@keyframes fall{
 0%{opacity:0;transform:translate(0,0) rotate(12deg)}
 18%{opacity:.95;transform:translate(74px,62px) rotate(120deg)}
 40%{transform:translate(181px,176px) rotate(200deg)}
 60%{opacity:.74;transform:translate(210px,297px) rotate(282deg)}
 81%{transform:translate(316px,375px) rotate(377deg)}
 100%{opacity:0;transform:translate(395px,492px) rotate(470deg)}
}
`
}
</style>
<defs>
 <linearGradient id="teal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#377578"/><stop offset="1" stop-color="#164254"/></linearGradient>
 <linearGradient id="beam"><stop stop-color="#ffda7b" stop-opacity=".56"/><stop offset="1" stop-color="#ffb65a" stop-opacity="0"/></linearGradient>
 <radialGradient id="lit"><stop stop-color="#ffee8f" stop-opacity=".85"/><stop offset="1" stop-color="#ff9f21" stop-opacity="0"/></radialGradient>
 <image id="plate" xlink:href="${bg}" width="2172" height="724"/>
 <clipPath id="edge"><path d="M0 230H45L28 307 78 413 86 466 65 480H0Z"/></clipPath>
 <clipPath id="round"><rect width="2172" height="724" rx="26"/></clipPath>
</defs>
<g clip-path="url(#round)">
<use xlink:href="#plate"/>
${sparklePoints.map(([x, y], i) => '<g class="star" style="animation-delay:-' + i * 1.3 + 's">' + path("M" + (x - 10) + " " + y + "h20 M" + x + " " + (y - 10) + "v20", "#fff6df", 3) + "</g>").join("\n")}
<g class="train" shape-rendering="crispEdges">
${range(4)
  .map((i) => car(i, values))
  .join("\n")}
</g>
<use xlink:href="#plate" clip-path="url(#edge)"/>
${glints.map(([x, y], j) => '<g class="glint" style="animation-delay:-' + (j * 0.57).toFixed(2) + 's">' + rect(x, y, 13 + (j % 4) * 6, 3, "#ffdf99") + rect(x + 8, y + 6, 9, 2, "#ffd578") + "</g>").join("\n")}
${[
  [46, 102],
  [244, 54],
  [168, 105],
  [470, 30],
  [332, 40],
  [45, 304],
]
  .map(
    ([x, y], i) =>
      `<g transform="translate(${x} ${y})"><g class="petal" style="animation-duration:${10 + (i % 3)}s;animation-delay:-${i * 2.2}s"><path d="M-7 -2H-1V-4H6V1H3V4H-5V2H-7Z" fill="#ffb3e1"/><path d="M-4 1H3V3H-4Z" fill="#fff0de"/></g></g>`,
  )
  .join("\n")}
</g></svg>\n`;
}
