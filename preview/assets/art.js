// Small animated illustrations, one per project, drawn in SVG and moved with CSS.
// Each one shows what the project does, so the cards read at a glance.
const svg = (body, label) =>
  `<svg class="art-svg" viewBox="0 0 320 170" role="img" aria-label="${label}">${body}</svg>`;

const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

export const ART = {
  // Film posters sliding past, with one picked out as a recommendation.
  movies: svg(
    `<g class="a-reel">${rows(10, (i) => `<rect x="${i * 64 + 8}" y="34" width="52" height="76" rx="8" class="poster p${i % 5}"/>`)}</g>
     <rect x="134" y="28" width="60" height="88" rx="10" class="pick"/>
     <g class="stars">${rows(5, (i) => `<path class="star s${i}" d="M${120 + i * 20} 136l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.8-7 3.8 1.5-7.5-5.5-5 7.5-1z"/>`)}</g>`,
    "Film posters sliding past, with one highlighted and rated five stars"
  ),
  // Lines of text where disease names light up, one after another.
  ner: svg(
    rows(4, (r) => {
      const y = 30 + r * 32;
      const segs = [[20, 60], [88, 40], [136, 74], [218, 50], [276, 26]];
      return segs.map(([x, w], k) => {
        const hit = (r + k) % 3 === 1 && k !== 4;
        return `<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" class="${hit ? `tok hit h${(r * 5 + k) % 4}` : "tok"}"/>`;
      }).join("");
    }) + `<g class="tagpill"><rect x="214" y="138" width="86" height="22" rx="11"/><text x="257" y="153" text-anchor="middle">disease</text></g>`,
    "Lines of medical text with disease names lighting up"
  ),
  // Code being typed, with a plain-English comment appearing above it.
  comments: svg(
    `<rect x="18" y="20" width="284" height="130" rx="12" class="editor"/>
     <circle cx="36" cy="36" r="4" class="dot d1"/><circle cx="50" cy="36" r="4" class="dot d2"/><circle cx="64" cy="36" r="4" class="dot d3"/>
     <rect x="36" y="56" width="0" height="10" rx="5" class="cm"/>
     ${[[36, 78, 70, "kw"], [112, 78, 90, "fn"], [52, 98, 120, "tx"], [52, 118, 80, "kw2"]].map(([x, y, w, c], i) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" class="code ${c} c${i}"/>`).join("")}
     <rect x="140" y="116" width="3" height="14" class="caret"/>`,
    "A code editor where lines appear and a comment is written above them"
  ),
  // A leaf being scanned, then the top three guesses as bars.
  plants: svg(
    `<path class="leaf" d="M70 140c-6-56 22-100 86-110-2 64-30 104-86 110z"/>
     <path class="vein" d="M70 140C96 108 118 76 150 36"/>
     <circle cx="104" cy="80" r="7" class="spot"/><circle cx="122" cy="60" r="4" class="spot"/>
     <rect x="52" y="28" width="116" height="3" rx="1.5" class="scan"/>
     ${[0, 1, 2].map((i) => `<g class="bar b${i}"><rect x="196" y="${54 + i * 30}" width="104" height="12" rx="6" class="track"/><rect x="196" y="${54 + i * 30}" width="${[88, 30, 14][i]}" height="12" rx="6" class="fill"/></g>`).join("")}`,
    "A leaf being scanned, with bars for the three most likely diseases"
  ),
  // A radar sweep that catches the suspicious entries.
  fraud: svg(
    `<g class="radar">
       <circle cx="160" cy="85" r="66" class="ring"/><circle cx="160" cy="85" r="44" class="ring"/><circle cx="160" cy="85" r="22" class="ring"/>
       <path d="M160 85V19" class="axis"/><path d="M94 85h132" class="axis"/>
       <g class="sweep"><path d="M160 85L160 19A66 66 0 0 1 217 52z"/></g>
     </g>
     ${[[130, 50, 0], [196, 66, 1], [184, 118, 0], [128, 112, 1], [150, 70, 0], [205, 96, 0], [118, 82, 1]].map(([x, y, bad], i) => `<circle cx="${x}" cy="${y}" r="${bad ? 5 : 3.5}" class="${bad ? "blip bad" : "blip"} q${i}"/>`).join("")}`,
    "A radar sweep picking out suspicious entries"
  ),
  // A phone with a map where workers' pins drop in.
  skillseek: svg(
    `<rect x="118" y="10" width="84" height="150" rx="16" class="phone"/>
     <rect x="126" y="24" width="68" height="122" rx="8" class="screen"/>
     <path class="road" d="M126 70h68M150 24v122M126 112h68M178 24v122"/>
     ${[[140, 58], [184, 96], [160, 130], [138, 100]].map(([x, y], i) => `<g class="pin n${i}" transform="translate(${x} ${y})"><path d="M0 0c-7-8-10-12-10-17a10 10 0 0 1 20 0c0 5-3 9-10 17z"/><circle cx="0" cy="-17" r="3.5" class="hole"/></g>`).join("")}
     <g class="chip c1"><rect x="30" y="40" width="76" height="24" rx="12"/><text x="68" y="56" text-anchor="middle">plumber</text></g>
     <g class="chip c2"><rect x="214" y="92" width="80" height="24" rx="12"/><text x="254" y="108" text-anchor="middle">carpenter</text></g>`,
    "A phone map where pins for nearby workers drop in"
  ),
};
