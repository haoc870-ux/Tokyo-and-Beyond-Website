/* Chapter 1 experience layer: per-place stage geometry and decoration.
   Coordinates are in each stage's own viewBox units (placeStages[n].w × .h).
   Text never lives here: all copy still comes from chapter-content.js. */

/* Images that had a visible book-gutter seam have a repaired "-clean" copy. */
const placeCleanImage = id => ({
  'book-12-0': 'book-12-0-clean',
  'book-18-0': 'book-18-0-clean',
  'book-24-0': 'book-24-0-clean',
  'book-30-0': 'book-30-0-clean',
  'book-destination-0-detail': 'senso-ji-main-hall',
  'book-destination-1-detail': 'book-destination-1-detail-clean',
  'book-destination-2-detail': 'book-destination-2-detail-clean'
}[id] || id);

/* Paragraph groups used when the book prints sentences together that the
   original data split in two. Only grouping; no wording changes. */
const placeEndGroups = {
  1: [[0], [1], [2, 3], [4]]
};

const placeStages = {
  /* ─── Meiji Jingu: a gravel path that rises into the forest ─── */
  1: {
    w: 1000, h: 540,
    path: 'M 40 484 C 160 484 230 456 300 404 S 440 326 520 316 S 700 316 760 256 S 860 186 960 156',
    marker: 'leaf',
    trail: 'dots',
    stops: [
      { x: 150, y: 378, w: 250, r: -2, ax: 150, ay: 470 },
      { x: 392, y: 262, w: 236, r: 2,  ax: 392, ay: 350 },
      { x: 652, y: 238, w: 206, r: -1, ax: 652, ay: 314 },
      { x: 862, y: 124, w: 226, r: 2,  ax: 862, ay: 190 }
    ],
    svg: `
      <defs>
        <linearGradient id="pa-canopy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7f9e72" stop-opacity=".5"/>
          <stop offset="1" stop-color="#7f9e72" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="1000" height="230" fill="url(#pa-canopy)"/>
      <g fill="#dde7d6">
        <rect x="46"  y="0" width="22" height="330" rx="11"/>
        <rect x="118" y="0" width="12" height="250" rx="6" opacity=".7"/>
        <rect x="290" y="0" width="16" height="200" rx="8" opacity=".6"/>
        <rect x="520" y="0" width="10" height="170" rx="5" opacity=".6"/>
        <rect x="650" y="0" width="24" height="140" rx="12" opacity=".7"/>
        <rect x="940" y="0" width="26" height="300" rx="13"/>
        <rect x="868" y="0" width="12" height="150" rx="6" opacity=".6"/>
      </g>
      <path d="M 40 484 C 160 484 230 456 300 404 S 440 326 520 316 S 700 316 760 256 S 860 186 960 156"
            fill="none" stroke="#efe9db" stroke-width="58" stroke-linecap="round"/>
      <path d="M 40 484 C 160 484 230 456 300 404 S 440 326 520 316 S 700 316 760 256 S 860 186 960 156"
            fill="none" stroke="#e1d9c6" stroke-width="58" stroke-linecap="round" stroke-dasharray="1 11" opacity=".7"/>`
  },

  /* ─── Shibuya: a scramble crossing that really switches ─── */
  2: {
    w: 1000, h: 560,
    path: 'M 232 222 L 500 290 L 700 358 L 700 222',
    marker: 'person',
    trail: 'dashes',
    stops: [
      { x: 148, y: 128, w: 122, r: -3, ax: 232, ay: 222 },
      { x: 170, y: 452, w: 252, r: 2,  ax: 500, ay: 290 },
      { x: 832, y: 448, w: 240, r: -2, ax: 700, ay: 358 },
      { x: 836, y: 126, w: 232, r: 2,  ax: 700, ay: 222 }
    ],
    /* Waiting areas (x, y, w, h) on the four corners of the crossing. */
    zones: [[252, 186, 92, 44], [656, 186, 56, 44], [296, 352, 50, 40], [656, 352, 56, 40]],
    svg: `
      <defs>
        <pattern id="pa-zv" width="26" height="40" patternUnits="userSpaceOnUse"><rect x="7" y="0" width="12" height="40" rx="2" fill="#fff"/></pattern>
        <pattern id="pa-zh" width="40" height="26" patternUnits="userSpaceOnUse"><rect x="0" y="7" width="40" height="12" rx="2" fill="#fff"/></pattern>
      </defs>
      <rect x="0" y="236" width="1000" height="108" fill="#eceae6"/>
      <rect x="350" y="0" width="300" height="560" fill="#eceae6"/>
      <rect x="350" y="198" width="300" height="38" fill="url(#pa-zv)"/>
      <rect x="350" y="344" width="300" height="38" fill="url(#pa-zv)"/>
      <rect x="312" y="236" width="38" height="108" fill="url(#pa-zh)"/>
      <rect x="650" y="236" width="38" height="108" fill="url(#pa-zh)"/>
      <path d="M 350 236 L 650 344 M 650 236 L 350 344" stroke="#fff" stroke-width="9" stroke-dasharray="14 11" fill="none"/>
      <path d="M 0 290 H 312 M 688 290 H 1000 M 500 0 V 198 M 500 382 V 560" stroke="#fff" stroke-width="3" stroke-dasharray="18 14" fill="none"/>
      <g class="pa-people"></g>
      <g class="pa-cars"></g>`
  },

  /* ─── Mount Fuji: the Red Line along the lake ─── */
  3: {
    w: 1000, h: 540,
    path: 'M 170 178 C 280 218 340 252 430 264 S 620 332 700 368 S 830 452 890 486',
    marker: 'bus',
    trail: 'solid',
    stops: [
      { x: 190, y: 104, w: 232, r: -2, ax: 170, ay: 178 },
      { x: 432, y: 190, w: 232, r: 2,  ax: 430, ay: 264 },
      { x: 700, y: 286, w: 232, r: -2, ax: 700, ay: 368 },
      { x: 898, y: 412, w: 190, r: 3,  ax: 890, ay: 486 }
    ],
    svg: `
      <path d="M 560 214 L 770 62 L 800 40 L 830 62 L 1000 214 Z" fill="#dbe6ef"/>
      <path d="M 748 80 L 770 62 L 800 40 L 830 62 L 852 80 L 828 74 L 812 90 L 800 72 L 786 92 L 770 76 Z" fill="#fff"/>
      <path d="M -10 262 C 120 214 300 290 430 300 S 650 380 724 408 S 850 504 912 548 L -10 548 Z" fill="#dcebf5"/>
      <path d="M -10 262 C 120 214 300 290 430 300 S 650 380 724 408 S 850 504 912 548" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>
      <g class="pa-ripples" fill="none" stroke="#fff" stroke-width="2" opacity=".85">
        <ellipse cx="250" cy="400" rx="60" ry="9"><animate attributeName="rx" values="20;70;20" dur="7s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.15;.9" dur="7s" repeatCount="indefinite"/></ellipse>
        <ellipse cx="470" cy="470" rx="80" ry="10"><animate attributeName="rx" values="30;90;30" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".15;.9;.15" dur="9s" repeatCount="indefinite"/></ellipse>
        <ellipse cx="130" cy="330" rx="40" ry="7"><animate attributeName="rx" values="14;48;14" dur="6s" repeatCount="indefinite"/></ellipse>
      </g>`
  }
};

/* Walk section ("Follow the Street" etc.): the four stickers run from the top of the screen to the
   bottom, zig-zagging left and right and overlapping a little; they may run off the top, right and
   bottom edges of the screen. Each place zig-zags its own way.
   [x — centre as % of the sticker column's width (column = right part of the screen, out to its edge),
    y — centre as % of the screen height, width in % of the screen height, angle, stacking layer] */
const placeCollages = {
  0: [[44, 12.5, 48.0, -2, 1], [72, 37.7, 51.2, 3, 2], [42, 62.7, 45.5, -3, 3], [74, 87.3, 51.7, 4, 4]],
  1: [[70, 13.0, 48.5, 3, 1], [42, 37.8, 55.4, -3, 2], [72, 63.7, 55.2, 2, 3], [44, 88.8, 56.6, -4, 4]],
  2: [[36, 20.5, 21.3, -3, 1], [68, 46.8, 40.7, 4, 2], [40, 68.6, 35.9, -2, 3], [72, 88.6, 38.8, 5, 4]],
  3: [[66, 8.8, 64.2, 2, 1], [40, 29.9, 63.9, -3, 2], [68, 55.1, 55.1, 3, 3], [44, 83.9, 54.7, -2, 4]]
};
/* Where the visible sticker sits inside each route image, whose edges are transparent:
   [left, top, width, height] as fractions of the image, then the sticker's own width/height. */
const placeStickerBox = {
  'route-0-0': [0.007, 0.048, 0.993, 0.842, 1.452],
  'route-0-1': [0.000, 0.149, 1.000, 0.734, 1.773],
  'route-0-2': [0.008, 0.133, 0.992, 0.769, 1.398],
  'route-0-3': [0.007, 0.118, 0.993, 0.794, 1.825],
  'route-1-0': [0.032, 0.017, 0.926, 0.972, 1.429],
  'route-1-1': [0.003, 0.008, 0.997, 0.984, 2.028],
  'route-1-2': [0.018, 0.000, 0.966, 0.986, 1.530],
  'route-1-3': [0.008, 0.062, 0.985, 0.885, 2.222],
  'route-2-0': [0.076, 0.003, 0.825, 0.997, 0.548],
  'route-2-1': [0.043, 0.009, 0.912, 0.983, 1.392],
  'route-2-2': [0.100, 0.016, 0.780, 0.973, 1.204],
  'route-2-3': [0.074, 0.096, 0.843, 0.847, 1.509],
  'route-3-0': [0.003, 0.110, 0.997, 0.811, 2.516],
  'route-3-1': [0.021, 0.118, 0.955, 0.825, 2.259],
  'route-3-2': [0.003, 0.037, 0.997, 0.950, 1.636],
  'route-3-3': [0.004, 0.033, 0.991, 0.960, 1.549]

};

/* Markers that travel along each route path (drawn facing +x). */
const placeMarkers = {
  leaf: `<g class="pa-mk-flip"><path d="M -4 0 C 4 -13 20 -13 28 0 C 20 13 4 13 -4 0 Z" fill="#6f8f5d" stroke="#fff" stroke-width="2"/><path d="M -2 0 H 24" stroke="#fff" stroke-width="1.4" opacity=".8"/></g>`,
  person: `<g class="pa-mk-flip"><circle r="15" fill="var(--ac)" opacity=".18" class="pa-pulse"/><circle r="7.5" fill="var(--ac)" stroke="#fff" stroke-width="2.5"/></g>`,
  bus: `<g class="pa-mk-flip" transform="translate(0 -9)">
          <rect x="-22" y="-12" width="44" height="21" rx="5" fill="#d42a3c" stroke="#fff" stroke-width="2"/>
          <rect x="-17" y="-8" width="9" height="7" rx="1.5" fill="#fff" opacity=".92"/>
          <rect x="-6"  y="-8" width="9" height="7" rx="1.5" fill="#fff" opacity=".92"/>
          <rect x="5"   y="-8" width="11" height="7" rx="1.5" fill="#fff" opacity=".92"/>
          <circle cx="-12" cy="9" r="4" fill="#2b2b2b" stroke="#fff" stroke-width="1.5"/>
          <circle cx="12"  cy="9" r="4" fill="#2b2b2b" stroke="#fff" stroke-width="1.5"/>
        </g>`
};
