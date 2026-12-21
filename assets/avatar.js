// An illustrated avatar of me, drawn in SVG so it stays crisp at any size.
// Based on my own emoji avatar: long wavy brown hair with a side part,
// brown eyes and a pout. It blinks, and in the hero it tilts its head now and then.
// Colours live at the top so the look is easy to tweak.
const C = {
  skin: "#f6cfb8",
  skinMid: "#eab597",
  skinShade: "#d99a7c",
  hair: "#5b3a2b",
  hairDark: "#3e271d",
  hairShine: "#8a5d45",
  brow: "#4a2c20",
  iris: "#6e4529",
  top: "#7c3aed",
  topShade: "#6526d1",
  blush: "#f08a8a",
  lips: "#c8706a",
  lipsShade: "#a9554f",
  stud: "#2b1d18",
};

export const AVATAR_SVG = `
<svg class="girl" viewBox="0 0 200 200" aria-hidden="true">
  <defs>
    <radialGradient id="gFace" cx="45%" cy="40%" r="65%">
      <stop offset="0" stop-color="${C.skin}"/>
      <stop offset="0.75" stop-color="${C.skinMid}"/>
      <stop offset="1" stop-color="${C.skinShade}"/>
    </radialGradient>
    <linearGradient id="gHair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.hair}"/>
      <stop offset="1" stop-color="${C.hairDark}"/>
    </linearGradient>
  </defs>
  <g class="girl-body">
    <path d="M30 208c6-36 32-56 70-56s64 20 70 56z" fill="${C.top}"/>
    <path d="M82 154c5 9 11 13 18 13s13-4 18-13" fill="none" stroke="${C.topShade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M89 128h22v26c-4 6-7 8-11 8s-7-2-11-8z" fill="${C.skinShade}"/>
  </g>
  <g class="girl-head">
    <!-- long wavy hair behind the face, curling at the ends -->
    <path d="M100 16C56 16 32 48 32 92c0 26-4 42-8 58-4 14 4 24 15 21 4 10 18 13 25 4 7 7 18 4 19-6V122h34v47c1 10 12 13 19 6 7 9 21 6 25-4 11 3 19-7 15-21-4-16-8-32-8-58 0-44-24-76-68-76z" fill="url(#gHair)"/>
    <path d="M42 112c-2 18-8 32-12 42M158 112c2 18 8 32 12 42M56 128c0 16-4 30-8 40M144 128c0 16 4 30 8 40" fill="none" stroke="${C.hairShine}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
    <!-- ears and small dark studs -->
    <ellipse cx="60" cy="106" rx="7" ry="10" fill="${C.skinMid}"/>
    <ellipse cx="140" cy="106" rx="7" ry="10" fill="${C.skinMid}"/>
    <circle cx="59.5" cy="115" r="2.3" fill="${C.stud}"/>
    <circle cx="140.5" cy="115" r="2.3" fill="${C.stud}"/>
    <!-- a round, soft face -->
    <path d="M100 54c26 0 41 19 41 46 0 29-18 48-41 48s-41-19-41-48c0-27 15-46 41-46z" fill="url(#gFace)"/>
    <!-- side part with a big sweep of hair across the forehead -->
    <path d="M80 26c30-10 72 2 82 46 3 14-1 28-9 36-2-16-9-28-20-34-16-9-34-12-50-14-2-12-3-23-3-34z" fill="url(#gHair)"/>
    <path d="M80 26c-26 6-42 30-40 64 1 14 6 24 12 30 1-22 8-44 22-58 5-11 6-24 6-36z" fill="url(#gHair)"/>
    <path d="M88 32c26-4 52 8 64 36M64 44c-10 12-15 28-15 46" fill="none" stroke="${C.hairShine}" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
    <path d="M96 42c20 2 38 12 46 30" fill="none" stroke="${C.hairShine}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <!-- soft arched brows -->
    <path d="M73 87q10-7 20-3" fill="none" stroke="${C.brow}" stroke-width="3" stroke-linecap="round"/>
    <path d="M107 84q10-4 20 3" fill="none" stroke="${C.brow}" stroke-width="3" stroke-linecap="round"/>
    <!-- big brown eyes -->
    <g class="girl-eyes">
      <ellipse cx="84" cy="101" rx="8.6" ry="9" fill="#fff"/>
      <ellipse cx="116" cy="101" rx="8.6" ry="9" fill="#fff"/>
      <circle cx="85" cy="102" r="6.2" fill="${C.iris}"/>
      <circle cx="115" cy="102" r="6.2" fill="${C.iris}"/>
      <circle cx="85" cy="102" r="3.1" fill="#1b0f0d"/>
      <circle cx="115" cy="102" r="3.1" fill="#1b0f0d"/>
      <circle cx="87.6" cy="99.2" r="2" fill="#fff"/>
      <circle cx="117.6" cy="99.2" r="2" fill="#fff"/>
      <circle cx="83" cy="104.6" r="0.9" fill="#fff" opacity="0.8"/>
      <circle cx="113" cy="104.6" r="0.9" fill="#fff" opacity="0.8"/>
      <path d="M75 98q9-9 18-2M74.5 98.5l-3-2.5M125 98q-9-9-18-2M125.5 98.5l3-2.5" fill="none" stroke="${C.hairDark}" stroke-width="2" stroke-linecap="round"/>
    </g>
    <!-- cheeks, a small nose and a pout to one side -->
    <ellipse cx="73" cy="117" rx="8" ry="5" fill="${C.blush}" opacity="0.28"/>
    <ellipse cx="126" cy="117" rx="9.5" ry="6" fill="${C.blush}" opacity="0.34"/>
    <path d="M99 109q-2 5 1 7q2 1 4 0" fill="none" stroke="${C.skinShade}" stroke-width="2" stroke-linecap="round"/>
    <path d="M102 125c3-4 10-5 13-1 2 3 1 6-2 7-4 2-9 1-11-2-1-1-1-3 0-4z" fill="${C.lips}"/>
    <path d="M103.5 127q5 1.5 10.5 0" fill="none" stroke="${C.lipsShade}" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="109" cy="124.6" rx="2.6" ry="0.9" fill="#fff" opacity="0.4"/>
  </g>
</svg>`;
