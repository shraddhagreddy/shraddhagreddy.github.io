// An illustrated avatar of me, drawn in SVG so it stays crisp at any size.
// It blinks, and in the hero it tilts its head now and then.
// Colours live at the top so the look is easy to tweak.
const C = {
  skin: "#c98f6f",
  skinShade: "#b47a5c",
  hair: "#2a1714",
  hairShine: "#4a2a24",
  top: "#7c3aed",
  topShade: "#6526d1",
  blush: "#f472a6",
  lips: "#b4465f",
  gold: "#f2c14e",
};

export const AVATAR_SVG = `
<svg class="girl" viewBox="0 0 200 200" aria-hidden="true">
  <g class="girl-body">
    <path d="M28 204c6-38 34-58 72-58s66 20 72 58z" fill="${C.top}"/>
    <path d="M78 150c6 12 14 18 22 18s16-6 22-18" fill="none" stroke="${C.topShade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M88 120h24v30c-4 6-8 8-12 8s-8-2-12-8z" fill="${C.skinShade}"/>
  </g>
  <g class="girl-head">
    <path d="M46 98c-4-50 28-74 56-74 32 0 58 24 54 72 0 34-4 62-14 82H60c-10-22-14-46-14-80z" fill="${C.hair}"/>
    <ellipse cx="64" cy="98" rx="7" ry="10" fill="${C.skinShade}"/>
    <ellipse cx="136" cy="98" rx="7" ry="10" fill="${C.skinShade}"/>
    <circle cx="63" cy="108" r="3" fill="${C.gold}"/>
    <circle cx="137" cy="108" r="3" fill="${C.gold}"/>
    <ellipse cx="100" cy="94" rx="36" ry="42" fill="${C.skin}"/>
    <path d="M62 86c0-34 18-52 42-52 24 0 40 18 38 50-6-14-14-24-26-28-14 8-34 14-54 30z" fill="${C.hair}"/>
    <path d="M98 40c-14 6-24 18-28 34" fill="none" stroke="${C.hairShine}" stroke-width="3" stroke-linecap="round"/>
    <path d="M76 80q9-6 18-1" fill="none" stroke="${C.hair}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M106 79q9-5 18 1" fill="none" stroke="${C.hair}" stroke-width="3.2" stroke-linecap="round"/>
    <g class="girl-eyes">
      <ellipse cx="85" cy="93" rx="5" ry="6" fill="#1b0f0d"/>
      <ellipse cx="115" cy="93" rx="5" ry="6" fill="#1b0f0d"/>
      <circle cx="87" cy="91" r="1.7" fill="#fff"/>
      <circle cx="117" cy="91" r="1.7" fill="#fff"/>
    </g>
    <ellipse cx="76" cy="107" rx="7" ry="4.5" fill="${C.blush}" opacity="0.35"/>
    <ellipse cx="124" cy="107" rx="7" ry="4.5" fill="${C.blush}" opacity="0.35"/>
    <path d="M99 99q-3 7 2 8" fill="none" stroke="${C.skinShade}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M89 115q11 9 22 0q-11 4-22 0z" fill="${C.lips}"/>
  </g>
</svg>`;
