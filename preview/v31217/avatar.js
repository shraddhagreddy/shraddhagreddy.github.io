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
    <path d="M30 206c6-36 32-56 70-56s64 20 70 56z" fill="${C.top}"/>
    <path d="M80 152c6 10 13 15 20 15s14-5 20-15" fill="none" stroke="${C.topShade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M88 122h24v30c-4 6-8 8-12 8s-8-2-12-8z" fill="${C.skinShade}"/>
  </g>
  <g class="girl-head">
    <!-- long wavy hair behind the face -->
    <path d="M100 22c-38 0-62 28-62 68 0 22-6 34-12 46 8 4 6 14 2 22 10 6 22 6 30 0 4 8 14 10 22 4V110h40v52c8 6 18 4 22-4 8 6 20 6 30 0-4-8-6-18 2-22-6-12-12-24-12-46 0-40-24-68-62-68z" fill="url(#gHair)"/>
    <path d="M44 118c-2 14-8 24-12 32M156 118c2 14 8 24 12 32M58 132c0 10-2 18-4 26M142 132c0 10 2 18 4 26" fill="none" stroke="${C.hairShine}" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
    <!-- ears and small dark studs -->
    <ellipse cx="63" cy="100" rx="6.5" ry="9.5" fill="${C.skinMid}"/>
    <ellipse cx="137" cy="100" rx="6.5" ry="9.5" fill="${C.skinMid}"/>
    <circle cx="62" cy="109" r="2.2" fill="${C.stud}"/>
    <circle cx="138" cy="109" r="2.2" fill="${C.stud}"/>
    <!-- face -->
    <path d="M100 52c22 0 38 16 38 42 0 26-16 46-38 46s-38-20-38-46c0-26 16-42 38-42z" fill="url(#gFace)"/>
    <!-- side-parted fringe sweeping across the forehead -->
    <path d="M84 30c-28 4-46 28-44 62 4-14 12-26 22-32 2 10 0 18-4 26 14-10 30-24 38-42 10 14 30 24 50 26-6-26-30-46-62-40z" fill="url(#gHair)"/>
    <path d="M82 36c-16 8-26 22-30 40M90 40c18 12 32 18 46 20" fill="none" stroke="${C.hairShine}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
    <!-- brows -->
    <path d="M74 82q10-8 21-3" fill="none" stroke="${C.brow}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M106 79q11-5 20 3" fill="none" stroke="${C.brow}" stroke-width="3.6" stroke-linecap="round"/>
    <!-- eyes -->
    <g class="girl-eyes">
      <ellipse cx="85" cy="95" rx="7.2" ry="6.6" fill="#fff"/>
      <ellipse cx="115" cy="95" rx="7.2" ry="6.6" fill="#fff"/>
      <circle cx="86" cy="95.5" r="4.8" fill="${C.iris}"/>
      <circle cx="114" cy="95.5" r="4.8" fill="${C.iris}"/>
      <circle cx="86" cy="95.5" r="2.4" fill="#1b0f0d"/>
      <circle cx="114" cy="95.5" r="2.4" fill="#1b0f0d"/>
      <circle cx="87.8" cy="93.4" r="1.4" fill="#fff"/>
      <circle cx="115.8" cy="93.4" r="1.4" fill="#fff"/>
      <path d="M77 93q8-7 16-1l2-1M123 93q-8-7-16-1l-2-1" fill="none" stroke="${C.hairDark}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <!-- cheeks, nose and a pout to one side -->
    <ellipse cx="76" cy="110" rx="7" ry="4.5" fill="${C.blush}" opacity="0.28"/>
    <ellipse cx="125" cy="110" rx="8" ry="5" fill="${C.blush}" opacity="0.32"/>
    <path d="M100 100q-3 7 1 9q3 1 5-1" fill="none" stroke="${C.skinShade}" stroke-width="2" stroke-linecap="round"/>
    <path d="M100 118c4-4 10-5 14-2 3 2 3 6 0 8-4 3-10 2-14-2-2-2-2-3 0-4z" fill="${C.lips}"/>
    <path d="M101 120q6 1 12-1" fill="none" stroke="${C.lipsShade}" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="108" cy="117.6" rx="2.6" ry="1" fill="#fff" opacity="0.35"/>
  </g>
</svg>`;
