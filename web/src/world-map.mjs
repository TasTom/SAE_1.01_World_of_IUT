// The map of the world shown in the Atlas. A relief is raised from the short tables
// below, lit from the north-west, seen from above and a little to the south, then
// turned into coloured characters, like the rest of the game. It is far larger than a
// screen, so any part of it can be drawn alone. Pure computation: no browser here, the
// painter is in gfx/map-view.mjs. How to add a land or an island: docs/WORLD_MAP.md.
export const MAP_WIDTH = 480, MAP_HEIGHT = 270;

// --- The land and the sea ---------------------------------------------------------
// Each mass is written in its own coordinates and set in the world by its `origin`.
// coast: its outline. blobs: or rounds, [x, y, half width, half height].
// rough: how ragged its shore is. beach: how far the shore softens the relief.
export const MASSES = {
  old: { origin: [22, 55], rough: 11, coast: [[10, 30], [22, 14], [42, 8], [66, 10], [74, 2], [86, 7], [104, 4], [122, 9], [140, 2], [148, 13], [139, 26], [142, 38], [154, 50], [143, 66], [133, 74], [138, 86], [150, 100], [136, 116], [122, 105], [108, 108], [92, 124], [80, 116], [60, 111], [48, 99], [36, 110], [18, 104], [12, 92], [20, 82], [5, 72], [9, 50]],
    rivers: [
      { wide: 0.75, points: [[64, 26], [71, 38], [72, 52], [73, 66], [66, 80], [52, 87], [38, 94], [23, 106]] },
      { wide: 0.65, points: [[38, 22], [28, 32], [22, 44], [6, 48]] },
      { wide: 0.75, points: [[100, 22], [105, 42], [101, 62], [92, 76], [94, 94], [97, 116]] },
    ] },
  // The mist of the south-east waits for the regions to come: it lies east of
  // `blankFrom` and south of `blankBelow`.
  far: { origin: [160, 16], rough: 11, blankFrom: 240, blankBelow: 50, coast: [[134, 34], [142, 15], [160, 6], [190, 4], [214, 12], [232, 28], [246, 12], [268, 2], [292, 8], [306, 30], [286, 44], [274, 56], [290, 70], [308, 82], [304, 106], [284, 122], [264, 112], [252, 94], [236, 104], [226, 122], [206, 128], [190, 114], [176, 122], [160, 110], [144, 116], [134, 100], [138, 84], [130, 70], [135, 58], [128, 46]],
    rivers: [{ wide: 0.7, points: [[170, 26], [170, 50], [174, 70], [178, 94], [179, 118]] }] },
  third: { origin: [0, 0], rough: 12, blankFrom: -Infinity, coast: [[238, 192], [256, 182], [276, 190], [292, 204], [306, 192], [300, 176], [322, 166], [346, 172], [358, 188], [376, 182], [388, 166], [412, 170], [430, 188], [420, 204], [440, 218], [450, 240], [430, 256], [408, 262], [390, 266], [372, 262], [364, 254], [360, 256], [334, 264], [314, 250], [292, 244], [276, 258], [252, 254], [236, 260], [212, 262], [198, 255], [186, 263], [166, 265], [150, 258], [138, 265], [122, 267], [108, 261], [97, 265], [82, 267], [68, 263], [54, 266], [38, 262], [28, 250], [30, 238], [42, 230], [57, 234], [66, 244], [78, 247], [95, 248], [110, 240], [127, 231], [141, 238], [150, 233], [157, 235], [175, 231], [192, 237], [204, 226], [222, 224], [244, 232], [262, 222], [240, 210]] },
};
// Islands: ground says what they are made of, name is written on the sea beside them.
const isle = (at, ground, blobs, more = {}) => ({ origin: at, ground, blobs, rough: 3.5, beach: 3, ...more });
export const ISLES = {
  cursed: isle([234, 134], 'cursed', [[0, 0, 17, 14], [-12, 6, 7, 5], [12, -6, 7, 6], [9, 9, 6, 5]], { rough: 9, beach: 1.5, bare: true, state: 'seen', name: 'L\'Île maudite', about: 'Kovak, le roi démon, y tient sa cour sous un orage qui ne passe pas. Son nom est celui du monde, lu à l\'envers. Chaque feu éteint l\'a nourri ; chaque feu rallumé l\'affaiblit.', levels: 'niv. 200' }),
  turtle: isle([86, 222], 'turtle', [[0, 0, 15, 11], [-19, 1, 6, 4.6], [-9, -12, 4, 5], [-9, 12, 4, 5], [10, -11, 3.6, 4.6], [10, 11, 3.6, 4.6], [16, 0, 4.5, 2]], { name: 'L\'Île-Tortue', about: 'Elle dort depuis si longtemps qu\'une forêt lui pousse sur le dos. Les pêcheurs jurent qu\'elle était plus à l\'ouest, l\'an dernier.', rough: 1.2 }),
  atoll: isle([146, 218], 'atoll', [[0, 0, 13, 10.5], [15, 9, 3, 2.4]], { name: 'L\'Atoll des perles', about: 'Un anneau de sable autour d\'une eau trop claire. On y voit le fond, et le fond vous voit.', rough: 2.4 }),
  tree: isle([204, 204], 'greattree', [[0, 0, 14, 11]], { name: 'L\'Île du premier arbre', about: 'Un seul arbre, et son ombre fait la nuit sur toute l\'île.' }),
  wrecks: isle([222, 34], 'wrecks', [[0, 0, 13, 8], [-12, 4, 6, 4], [11, -4, 6, 4]], { name: 'L\'Île aux épaves', about: 'Aucun de ces navires ne porte le nom d\'un port connu.' }),
  furnace: isle([456, 160], 'furnace', [[0, 0, 14, 12]], { name: 'Le Fourneau', about: 'La montagne travaille jour et nuit. Personne ne sait pour qui.', bare: true }),
  ice: isle([104, 28], 'ice', [[0, 0, 11, 7], [17, -6, 6, 5], [-17, 4, 7, 5], [28, 4, 4, 3.4], [-28, -5, 4, 3.4], [6, 14, 4, 3]], { name: 'Les Dents de givre', about: 'Des montagnes de glace qui ne dérivent jamais. Quelque chose les tient par en dessous.', bare: true, beach: 1, rough: 3 }),
  // The pass: stepping stones between two continents.
  pass1: isle([178, 98], 'skerry', [[0, 0, 5, 4]], { rough: 2 }), pass2: isle([202, 84], 'skerry', [[0, 0, 5.5, 4]], { rough: 2 }), pass3: isle([229, 77], 'skerry', [[0, 0, 5, 4]], { rough: 2 }), pass4: isle([256, 76], 'skerry', [[0, 0, 5.5, 4.4]], { rough: 2 }), pass5: isle([279, 82], 'skerry', [[0, 0, 4.6, 3.6]], { rough: 2 }),
  palms1: isle([16, 112], 'palms', [[0, 0, 5, 4]]), palms2: isle([20, 178], 'palms', [[0, 0, 6, 4], [8, 5, 3, 2.4]]), palms3: isle([268, 160], 'palms', [[0, 0, 6, 4]]), palms4: isle([186, 162], 'palms', [[0, 0, 5, 4], [-7, 5, 3, 2.4]]), palms5: isle([462, 226], 'palms', [[0, 0, 6, 5]]), palms6: isle([272, 26], 'palms', [[0, 0, 5, 4]]), palms7: isle([13, 265], 'palms', [[0, 0, 4, 3]]),
};
// Written on the map itself.
export const LETTERS = [
  { at: [96, 47], text: 'Les Vieilles Terres', kind: 'continent' }, { at: [370, 12], text: 'Les Confins', kind: 'continent', of: 'outlands', unknown: 'Terres inconnues' }, { at: [344, 212], text: 'Terre sans nom', kind: 'continent' },
  { at: [38, 36], text: 'Océan du Couchant', kind: 'sea' }, { at: [170, 30], text: 'Mer de givre', kind: 'sea' }, { at: [214, 180], text: 'Mer des feux noyés', kind: 'sea' }, { at: [23, 228], text: 'Mer du Sud', kind: 'sea' }, { at: [334, 156], text: 'Le Grand Bras', kind: 'sea' },
];
const SHIPS = [[24, 142], [160, 184], [214, 60], [300, 158], [18, 222], [268, 104]], SERPENT = [14, 250], COMPASS = [34, 212];

// Josse, Philémon, Honoré, then Pélagie, Colline, Albertine: where they are after a night there.
const DOOR_COLOURS = [[72, 78, 104], [66, 170, 96], [244, 206, 64], [70, 124, 224], [178, 104, 226], [222, 66, 58]];

export const LANDS = {
  valombre: { mass: 'old', at: [57, 71], pull: 1, lair: [68, 60], roof: '#b8643c', wall: '#e8d0a0' },
  fen: { mass: 'old', at: [31, 85], pull: 1, lair: [44, 99], roof: '#6a8a58', wall: '#a88a60' },
  peaks: { mass: 'old', at: [37, 32], pull: 1.1, lair: [26, 22], roof: '#8a4a3a', wall: '#c8b8a8' },
  coast: { mass: 'old', at: [19, 60], pull: 0.95, lair: [15, 77], roof: '#c85a48', wall: '#f4e8d0' },
  dunes: { mass: 'old', at: [77, 97], pull: 1.05, lair: [62, 101], roof: '#e8c080', wall: '#f8e0b0' },
  frost: { mass: 'old', at: [86, 20], pull: 1.05, lair: [73, 16], roof: '#e8f4ff', wall: '#8a7a78' },
  wild: { mass: 'old', at: [91, 52], pull: 1, lair: [82, 37], roof: '#c8a050', wall: '#a87848' },
  ash: { mass: 'old', at: [109, 86], pull: 1.1, lair: [122, 95], roof: '#5a3a38', wall: '#c07850' },
  veil: { mass: 'old', at: [119, 24], pull: 1.05, lair: [107, 14], roof: '#a898f0', wall: '#d8d0f0' },
  moor: { mass: 'old', at: [127, 54], pull: 1, lair: [118, 62], roof: '#8a6a50', wall: '#d0b8a0' },
  gold: { mass: 'far', at: [157, 48], pull: 1, lair: [145, 40], roof: '#c8843c', wall: '#f8e8c0' },
  bone: { mass: 'far', at: [158, 91], pull: 1.05, lair: [147, 101], roof: '#d8ccb0', wall: '#a89878' },
  spore: { mass: 'far', at: [156, 22], pull: 1.05, lair: [168, 16], roof: '#58a8f0', wall: '#a8a0d0' },
  rust: { mass: 'far', at: [188, 36], pull: 1.05, lair: [199, 27], roof: '#a83c2c', wall: '#f0c890' },
  reef: { mass: 'far', at: [191, 94], pull: 1.05, lair: [180, 103], roof: '#e88888', wall: '#f8e0d0' },
  hour: { mass: 'far', at: [201, 65], pull: 0.95, lair: [189, 62], roof: '#a8685c', wall: '#e0d0c8' },
  quilt: { mass: 'far', at: [225, 42], pull: 1.1, lair: [215, 29], lair2: [240, 50], hamlet: [241, 34], roof: '#d86a70', wall: '#f0dcb8' },
  ink: { mass: 'far', at: [230, 86], pull: 1.1, lair: [221, 99], lair2: [243, 84], hamlet: [232, 71], roof: '#5a5c9a', wall: '#f0e8d4' },
  feast: { mass: 'far', at: [272, 27], pull: 1.1, lair: [263, 15], lair2: [288, 21], hamlet: [265, 41], roof: '#d8544c', wall: '#fff4e4' },
  // `reach`: a land still alone in the mist is only cleared as far as this.
  mimic: { mass: 'third', at: [283, 214], pull: 1, reach: [23, 18], lair: [292, 226], lair2: [296, 211], hamlet: [272, 224], roof: '#e8887a', wall: '#fbecd2' },
  lune: { mass: 'third', at: [315, 206], pull: 1.05, reach: [21, 19], lair: [326, 217], lair2: [327, 197], hamlet: [306, 220], roof: '#4a5cb0', wall: '#d0d4f4' },
  cache: { mass: 'third', at: [347, 201], pull: 1.05, reach: [19, 19], lair: [357, 213], lair2: [343, 186], hamlet: [337, 214], roof: '#c0683c', wall: '#f4dfb4' },
  quai: { mass: 'third', at: [373, 204], pull: 1.05, reach: [23, 21], lair: [380, 193], lair2: [396, 211], hamlet: [385, 216], roof: '#4a6090', wall: '#e8d8bc' },
  murmure: { mass: 'third', at: [412, 190], pull: 1.05, reach: [22, 22], lair: [421, 199], lair2: [402, 179], hamlet: [416, 178], roof: '#98a6d0', wall: '#fbf0e6' },
  rebours: { mass: 'third', at: [420, 231], pull: 1.05, reach: [22, 22], lair: [409, 241], lair2: [434, 240], hamlet: [411, 221], roof: '#d8844c', wall: '#fff0d8' },
  housse: { mass: 'third', at: [385, 242], pull: 1.05, reach: [21, 20], lair: [374, 249], lair2: [398, 251], hamlet: [381, 231], roof: '#c8607c', wall: '#f4ecd8' },
  savoir: { mass: 'third', at: [345, 240], pull: 1.05, reach: [21, 20], lair: [334, 246], lair2: [357, 249], hamlet: [350, 229], roof: '#4668a8', wall: '#fbecc8' },
  bravo: { mass: 'third', at: [306, 252], pull: 1.05, reach: [21, 20], lair: [318, 259], lair2: [294, 242], hamlet: [313, 241], roof: '#d65e46', wall: '#fbecc8' },
  accord: { mass: 'third', at: [268, 240], pull: 1.05, reach: [21, 20], lair: [258, 231], lair2: [281, 250], hamlet: [280, 234], roof: '#c4624c', wall: '#f6e2c4' },
  coque: { mass: 'third', at: [218, 244], pull: 1.05, reach: [20, 17], lair: [207, 251], lair2: [228, 233], hamlet: [230, 250], roof: '#d8a43c', wall: '#faf2de' },
  seuil: { mass: 'third', at: [170, 247], pull: 1.05, reach: [19, 15], lair: [160, 241], lair2: [181, 256], hamlet: [182, 241], roof: '#4a78b8', wall: '#faf4e4' },
  franc: { mass: 'third', at: [83, 253], pull: 1.05, reach: [19, 11], lair: [94, 249], lair2: [70, 257], hamlet: [72, 248], roof: '#c84442', wall: '#fbf8ee' },
  appel: { mass: 'third', at: [48, 247], pull: 1.05, reach: [18, 13], lair: [60, 240], lair2: [38, 256], hamlet: [37, 239], roof: '#9678bc', wall: '#f8f4ec' },
  craie: { mass: 'third', at: [126, 248], pull: 1.05, reach: [19, 15], lair: [136, 240], lair2: [113, 255], hamlet: [115, 240], roof: '#4a646c', wall: '#f4f0e4' },
};
export const STOPS = {
  crossroads: { mass: 'old', at: [63, 52], label: 'Le Carrefour' },
  citadel: { mass: 'old', at: [65, 33], label: 'La Citadelle' },
  outlands: { mass: 'far', at: [143, 70], label: 'Le Relais' },
};
// A cleared edge of a land still under the mist: hidden until somebody sets foot there. `reach`: how far one sees.
export const SHORES = { large: { mass: 'third', at: [252, 208], reach: [19, 14] } };
export const ROADS = [
  ['crossroads', 'valombre'], ['crossroads', 'citadel'], ['crossroads', 'peaks'], ['crossroads', 'coast'], ['crossroads', 'fen'], ['crossroads', 'frost'], ['crossroads', 'wild'],
  ['crossroads', 'dunes'], ['crossroads', 'ash'], ['crossroads', 'veil'], ['crossroads', 'moor'], ['moor', 'outlands', 'pass1', 'pass2', 'pass3', 'pass4', 'pass5'],
  ['outlands', 'gold'], ['outlands', 'bone'], ['outlands', 'spore'], ['outlands', 'rust'], ['outlands', 'reef'], ['outlands', 'hour'],
  ['hour', 'quilt'], ['hour', 'ink'], ['quilt', 'feast'],
  ['large', 'mimic'], ['mimic', 'lune'], ['lune', 'cache'], ['cache', 'quai'], ['quai', 'murmure'], ['murmure', 'rebours'], ['rebours', 'housse'], ['housse', 'savoir'], ['savoir', 'bravo'], ['bravo', 'accord'], ['accord', 'coque'], ['coque', 'seuil'], ['seuil', 'craie'], ['craie', 'franc'], ['franc', 'appel'],
];
const placeIn = id => LANDS[id] || STOPS[id] || SHORES[id];
const placed = (id, point) => { const [ox, oy] = MASSES[placeIn(id).mass].origin; return [point[0] + ox, point[1] + oy]; };
export const spotOf = id => (ISLES[id] ? ISLES[id].origin : placed(id, placeIn(id).at));
export const lairOf = id => placed(id, LANDS[id].lair);
// Any other spot a land names: `lair2`, `hamlet`.
export const placeOf = (id, key) => placed(id, LANDS[id][key]);
const IDS = Object.keys(LANDS), ISLE_IDS = Object.keys(ISLES), SHORE_IDS = Object.keys(SHORES), MASS_IDS = Object.keys(MASSES), MASS_LIST = [...Object.values(MASSES), ...Object.values(ISLES)], CONTINENTS = Object.keys(MASSES).length;
const LANDS_OF = Object.keys(MASSES).map(mass => IDS.flatMap((id, k) => (LANDS[id].mass === mass ? [k] : [])));

// --- Noise ----------------------------------------------------------------------
const LATTICE = new Float32Array(65536);
{ let seed = 20261222; for (let i = 0; i < 65536; i++) { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 3266489917 | 0; LATTICE[i] = ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; } }
const rand = (x, y, salt) => LATTICE[((x + salt * 37) & 255) + (((y + salt * 91) & 255) << 8)];
function noise(x, y, salt) {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const left = (ix + salt * 37) & 255, right = (left + 1) & 255, top = ((iy + salt * 91) & 255) << 8, low = ((iy + salt * 91 + 1) & 255) << 8;
  const a = LATTICE[left + top], b = LATTICE[right + top], c = LATTICE[left + low], d = LATTICE[right + low];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const fbm = (x, y, salt) => noise(x, y, salt) * 0.55 + noise(x * 2.1, y * 2.1, salt + 1) * 0.29 + noise(x * 4.3, y * 4.3, salt + 2) * 0.16;
const ridged = (x, y, salt) => { const a = 1 - Math.abs(noise(x, y, salt) * 2 - 1), b = 1 - Math.abs(noise(x * 2.2, y * 2.2, salt + 1) * 2 - 1), c = 1 - Math.abs(noise(x * 4.7, y * 4.7, salt + 2) * 2 - 1); return a * a * 0.62 + a * b * 0.27 + b * c * 0.16; };
// Round tops on a jittered lattice: crowns of trees, caps, corals. Gives how high
// in its dome a point is (0 outside), and tells whose dome in `crown`.
let crown = 0;
function domes(x, y, size, salt, share) {
  const gx = x / size, gy = y / size, ix = Math.floor(gx), iy = Math.floor(gy); let best = 0;
  for (let j = iy - 1; j <= iy + 1; j++) for (let i = ix - 1; i <= ix + 1; i++) {
    const own = rand(i, j, salt); if (own > share) continue;
    const dx = gx - i - 0.2 - rand(i, j, salt + 1) * 0.6, dy = gy - j - 0.2 - rand(i, j, salt + 2) * 0.6, reach = 0.42 + rand(i, j, salt + 3) * 0.26, away = 1 - (dx * dx + dy * dy) / (reach * reach);
    if (away > best) { best = away; crown = own / share; }
  }
  return Math.sqrt(best);
}
const clamp = (v, low = 0, high = 1) => (v < low ? low : v > high ? high : v);
const step = (from, to, v) => { const t = clamp((v - from) / (to - from)); return t * t * (3 - 2 * t); };

// --- Matter: what a character may be ---------------------------------------------
const SEA = 0, GRASS = 1, TREE = 2, ROCK = 3, SNOW = 4, SAND = 5, CROP = 6, HOUSE = 7, FIRE = 8, ROAD = 9, CLOUD = 10, GEM = 11, BONE = 12;
// Each matter has its own characters, from dark to light, and says how strong its
// ink is and how much of the same colour stays behind it, as in the rest of the game.
const RAMPS = { [SEA]: "    .'~~", [GRASS]: " .,'`:;\"|", [TREE]: '.,:*%&&@@', [ROCK]: ".',:;+x%#", [SNOW]: "  .'`:.+*", [SAND]: "  .'-~:;o", [CROP]: '.,;i:"|YY', [HOUSE]: '.:;+HnAMM', [FIRE]: ':*+oO0#@@', [ROAD]: '  .:.o=oO', [CLOUD]: "    ..'~~", [GEM]: '.:/\\<>*X#', [BONE]: '.:;ioO00@' };
const INKS = { [SEA]: [1.35, 0.62], [GRASS]: [1.35, 0.5], [TREE]: [1.4, 0.42], [ROCK]: [1.35, 0.55], [SNOW]: [1.15, 0.74], [SAND]: [1.25, 0.68], [CROP]: [1.3, 0.5], [HOUSE]: [1.25, 0.62], [FIRE]: [1.25, 0.7], [ROAD]: [1.2, 0.72], [CLOUD]: [1.2, 0.66], [GEM]: [1.35, 0.55], [BONE]: [1.2, 0.66] };
const hex = text => [1, 3, 5].map(i => parseInt(text.slice(i, i + 2), 16));

// The ground of each land at a point. Writes in `o`: height, colour, matter, glow.
const o = { h: 0, r: 0, g: 0, b: 0, m: GRASS, glow: 0, side: null };
const paint = (h, r, g, b, m, glow = 0, side = null) => { o.h = h; o.r = r; o.g = g; o.b = b; o.m = m; o.glow = glow; o.side = side; };
function wood(x, y, ground, size, thick, tall, colours, salt) {
  if (noise(x / 9, y / 9, salt) + noise(x / 3, y / 3, salt + 9) * 0.3 < 1 - thick) return false;
  const top = domes(x, y, size, salt + 3, 0.95);
  if (!top) return false;
  const c = colours[Math.floor(crown * 0.999 * colours.length)], light = 0.62 + top * 0.5;
  paint(ground + tall * (0.35 + top * 0.65), c[0] * light, c[1] * light, c[2] * light, TREE);
  return true;
}
const GREEN = [[92, 150, 66], [112, 168, 70], [70, 128, 62], [134, 172, 78]], DEEP = [[40, 128, 62], [58, 150, 66], [28, 104, 62], [92, 168, 74]], RUST = [[236, 118, 44], [206, 74, 40], [246, 164, 58], [172, 52, 40]], PINE = [[60, 104, 96], [84, 128, 120]];
const GROUND = {
  valombre(x, y) {
    const hill = fbm(x / 13, y / 13, 10) * 3.4;
    if (wood(x, y, hill, 2.3, 0.5, 1.7, GREEN, 14)) return;
    const near = Math.hypot(x - 57, y - 71), plot = noise(x / 5, y / 5, 11);
    if (near < 13 && near > 5 && plot > 0.45) { const row = Math.sin((x + y * 0.5) * 3.2) * 0.12; paint(hill * 0.7 + row, 196 + row * 260, 176 + row * 200, 84, CROP); return; }
    const d = noise(x / 2.2, y / 2.2, 12) * 40; paint(hill, 86 + d, 134 + d, 64 + d * 0.4, GRASS);
  },
  fen(x, y) {
    const wet = fbm(x / 6, y / 4, 20);
    if (wet < 0.45) { const d = noise(x / 2, y, 21) * 34; paint(-0.35, 44 + d, 112 + d, 122 + d, SEA); return; }
    if (wood(x, y, 0.5, 2, 0.34, 1.6, [[110, 138, 74], [84, 116, 74], [142, 146, 82]], 24)) return;
    const d = noise(x / 1.6, y / 1.6, 23) * 46; paint(wet * 1.4, 96 + d, 122 + d, 74 + d * 0.5, GRASS);
  },
  peaks(x, y) {
    const h = ridged(x / 15, y / 15, 30) * 13 + ridged(x / 5, y / 5, 34) * 2.4, snow = step(7.4, 9.6, h + noise(x / 2, y / 2, 33) * 2.4);
    if (h < 4 && wood(x, y, h, 1.8, 0.56, 1.8, PINE, 36)) return;
    const d = noise(x / 1.5, y / 3, 35) * 44, warm = step(2, 8, h) * 26;
    paint(h, (108 + d + warm) * (1 - snow) + 246 * snow, (94 + d + warm * 0.3) * (1 - snow) + 250 * snow, (86 + d) * (1 - snow) + 255 * snow, snow > 0.5 ? SNOW : ROCK);
  },
  coast(x, y) {
    const h = fbm(x / 9, y / 9, 40) * 3.6;
    if (wood(x, y, h, 2, 0.34, 1.5, GREEN, 44)) return;
    const d = noise(x / 2, y / 2, 42) * 40, field = noise(x / 5, y / 5, 43), row = Math.sin((x * 0.4 - y) * 3) * 0.1;
    if (field > 0.7) paint(h + row, 178 + row * 240, 168 + row * 240, 78, CROP); else paint(h, 112 + d, 154 + d, 78 + d * 0.5, GRASS);
  },
  dunes(x, y) {
    const flow = x * 0.32 + y * 0.62 + (noise(x / 11, y / 11, 50) - 0.5) * 11, wave = flow / 3.1, part = wave - Math.floor(wave), crest = part < 0.72 ? part / 0.72 : (1 - part) / 0.28;
    const h = crest * crest * (1.4 + noise(x / 14, y / 14, 51) * 2.6), oasis = Math.min(Math.hypot(x - 88, y - 103), Math.hypot(x - 66, y - 92));
    if (oasis < 2) { paint(-0.2, 62, 172, 178, SEA); return; }
    if (oasis < 4 && wood(x, y, 0.3, 1.7, 1.4, 1.8, GREEN, 54)) return;
    paint(h, 226 + crest * 28, 172 + crest * 36, 98 + crest * 26, SAND);
  },
  frost(x, y) {
    const h = ridged(x / 14, y / 14, 60) * 11.5 + ridged(x / 4.5, y / 4.5, 64) * 1.8;
    if (Math.hypot((x - 97) / 1.7, y - 19) < 3.4) { const d = noise(x / 2, y / 0.7, 61) * 36; paint(0.1, 152 + d, 214 + d * 0.8, 246, SNOW); return; }
    if (h < 3.6 && wood(x, y, h, 1.8, 0.42, 1.8, [[92, 138, 142], [156, 190, 198]], 66)) return;
    const blue = noise(x / 3, y / 3, 62); paint(h, 206 + blue * 40, 226 + blue * 24, 250, SNOW);
  },
  wild(x, y) {
    const h = fbm(x / 12, y / 12, 70) * 3, top = domes(x, y, 4.2, 71, 0.8);
    if (top) { const c = DEEP[Math.floor(crown * 3.99)], leaf = 0.55 + top * 0.45 + noise(x * 1.4, y * 1.4, 75) * 0.34; paint(h + 2.4 + top * 3.6, c[0] * leaf, c[1] * leaf, c[2] * leaf, TREE); return; }
    if (wood(x, y, h, 1.9, 0.9, 1.7, DEEP, 76)) return;
    const d = noise(x, y, 77) * 36; paint(h, 58 + d, 104 + d, 52 + d * 0.5, GRASS);
  },
  ash(x, y) {
    let h = ridged(x / 10, y / 10, 80) * 4.6;
    for (const [cx, cy, wide, tall] of [[121, 83, 12.5, 15], [100, 99, 8, 9], [130, 100, 6.5, 6]]) {
      const away = Math.hypot(x - cx, y - cy), slope = 1 - away / wide;
      if (slope <= 0) continue;
      const rim = wide * 0.15, turn = Math.atan2(y - cy, x - cx), gully = noise(turn * 2.6 + 20, away / 7, 83);
      if (away < rim) { const hot = 1 - away / rim; paint(h + tall * 0.62, 255, 130 + hot * 110, 40 + hot * 70, FIRE, 1.15); return; }
      h = Math.max(h * (1 - slope), tall * Math.min(0.85, slope) ** 1.25 * (0.9 + gully * 0.2));
      // Lava runs down three or four folds, narrower as it goes.
      const fold = Math.abs(((turn / (Math.PI * 2) * 5 + cx + noise(away / 3, cx, 87) * 0.35) % 1 + 1) % 1 - 0.5);
      if (slope > 0.3 && fold < 0.05 + slope * 0.03 && turn > -0.4) { paint(h, 255, 90 + slope * 110, 34, FIRE, 0.85); return; }
      const d = noise(x / 1.3, y / 1.3, 85) * 34, ash = step(0.4, 0.8, slope) * 26; paint(h, 104 + d + ash, 72 + d * 0.9 + ash * 0.6, 70 + d * 0.9 + ash * 0.7, ROCK); return;
    }
    if (h < 3 && Math.abs(noise(x / 8, y / 8, 84) - 0.5) < 0.016) { paint(h * 0.5, 255, 106, 40, FIRE, 0.75); return; }
    const d = noise(x / 1.5, y / 1.5, 85) * 42, warm = noise(x / 5, y / 5, 86) * 34; paint(h, 92 + d + warm, 66 + d * 0.9, 66 + d * 0.9, ROCK);
  },
  veil(x, y) {
    const lift = fbm(x / 9, y / 9, 90), mesa = step(0.47, 0.52, lift) * 5 + step(0.6, 0.64, lift) * 3.4;
    if (mesa < 0.6) { const d = fbm(x / 6, y / 2.4, 92); paint(d * 1.6, 146 + d * 84, 148 + d * 80, 196 + d * 56, CLOUD); return; }
    const spike = domes(x, y, 3.6, 94, 0.34);
    if (spike > 0.3) { paint(mesa + spike * spike * 4.6, 178 + crown * 60, 150 + crown * 80, 255, GEM, 0.35); return; }
    if (wood(x, y, mesa, 1.9, 0.36, 1.5, [[126, 156, 160], [140, 134, 190]], 97)) return;
    const d = noise(x / 2, y / 2, 96) * 40; paint(mesa + noise(x / 3, y / 3, 95) * 0.6, 122 + d, 126 + d, 158 + d, GRASS);
  },
  moor(x, y) {
    const h = fbm(x / 9, y / 9, 100) ** 1.4 * 7.5, heath = noise(x / 4, y / 4, 101), d = noise(x / 1.4, y / 1.4, 102) * 46;
    if (heath > 0.5) paint(h + d * 0.006, 158 + d, 92 + d * 0.7, 152 + d, GRASS); else paint(h, 116 + d, 118 + d, 74 + d * 0.4, GRASS);
  },
  gold(x, y) {
    const raw = fbm(x / 13, y / 13, 110) * 9, shelf = Math.floor(raw) + step(0.78, 1, raw - Math.floor(raw)), edge = raw - Math.floor(raw) > 0.76;
    if (edge) { paint(shelf * 1.05, 148, 122, 70, GRASS); return; }
    if (wood(x, y, shelf * 1.05, 1.8, 0.24, 1.5, GREEN, 114)) return;
    const row = Math.sin(raw * 16) * 0.5 + 0.5, ripe = noise(x / 5, y / 5, 113); paint(shelf * 1.05 + row * 0.24, 226 + row * 28, 168 + ripe * 40 + row * 24, 62 + row * 26, CROP);
  },
  bone(x, y) {
    const h = fbm(x / 10, y / 10, 120) * 2.8, d = noise(x / 2, y / 2, 121) * 36; let best = 0;
    // Long backs lying in the plain, a rib each stride.
    for (const [cx, cy, long, lean] of [[163, 79, 11.5, -0.2], [168, 103, 10, 0.12]]) {
      const along = x - cx, across = y - cy - along * lean - Math.sin(along / 6) * 1.6, wide = 5.4 * Math.sqrt(Math.max(0, 1 - (along / long) ** 2));
      if (!wide) continue;
      if (Math.abs(across) < 0.75) best = Math.max(best, 3.4 + Math.cos(along * 3.4) * 0.5);
      const part = Math.abs(across) / wide, beat = (along + Math.abs(across) * 0.5) / 3.1;
      if (part < 1 && beat - Math.floor(beat) < 0.34) best = Math.max(best, 3.6 * Math.sqrt(1 - part * part * 0.96));
    }
    // And the head it lies on, with its two empty eyes.
    for (const [cx, cy, size] of [[149.5, 82, 3.4], [155.5, 101.4, 3]]) {
      const u = (x - cx) / size, v = (y - cy) / size, round = 1 - u * u - v * v * 1.25; if (round <= 0) continue;
      const eye = Math.min(Math.hypot(u - 0.34, v - 0.2), Math.hypot(u + 0.34, v - 0.2)) < 0.24, tooth = v > 0.55 && Math.sin(u * 16) > 0.2, dark = eye || tooth;
      paint(h + Math.sqrt(round) * size * 0.9 - (dark ? 0.5 : 0), dark ? 58 : 252, dark ? 48 : 240, dark ? 44 : 210, BONE); return;
    }
    const old = noise(x / 7, y / 7, 124); if (old > 0.72 && wood(x, y, h, 1.8, 1.2, 1.3, [[126, 112, 88], [150, 134, 104]], 126)) return;
    if (best > 0.6) paint(h + best, 252, 240, 210, BONE); else paint(h, 176 + d, 158 + d, 122 + d * 0.8, SAND);
  },
  spore(x, y) {
    const h = ridged(x / 13, y / 13, 130) * 8, cap = domes(x, y, 4.8, 134, 0.5);
    if (cap && h < 5) { const blue = crown < 0.6, spot = noise(x * 1.8, y * 1.8, 138) > 0.68; paint(h + 1.8 + cap * 2.8, spot ? 236 : blue ? 74 : 168, spot ? 246 : blue ? 166 : 92, 255, GEM, 0.42 + cap * 0.3); return; }
    const small = domes(x, y, 1.7, 139, 0.3); if (small > 0.4) { paint(h + small * 0.9, 116, 226, 236, GEM, 0.6); return; }
    const d = noise(x / 1.6, y / 1.6, 137) * 40; paint(h, 72 + d, 66 + d, 118 + d * 1.2, ROCK);
  },
  rust(x, y) {
    const h = fbm(x / 11, y / 11, 140) * 5;
    if (wood(x, y, h, 2.7, 0.92, 2.5, RUST, 144)) return;
    const d = noise(x / 1.6, y / 1.6, 148) * 46; paint(h, 176 + d, 104 + d, 54 + d * 0.5, GRASS);
  },
  reef(x, y) {
    const h = fbm(x / 9, y / 9, 150) * 2.6, bush = domes(x, y, 3.1, 154, 0.55);
    if (bush > 0.2) { const c = [[255, 128, 128], [255, 176, 132], [232, 108, 170], [250, 226, 196]][Math.floor(crown * 3.99)], twig = 0.66 + noise(x * 2.4, y * 2.4, 158) * 0.5; paint(h + bush * 2.7 * (0.72 + noise(x * 2, y * 2, 159) * 0.5), c[0] * twig, c[1] * twig, c[2] * twig, GEM); return; }
    if (noise(x / 5, y / 4, 157) > 0.78) { paint(-0.1, 62, 158, 186, SEA); return; }
    const ripple = Math.sin(y * 2.4 + noise(x / 5, y / 5, 156) * 9) * 0.5 + 0.5; paint(h + ripple * 0.2, 208 + ripple * 26, 174 + ripple * 26, 150 + ripple * 24, SAND);
  },
  hour(x, y) {
    // Streets run round the dial; between them, houses of every height.
    const dx = x - 201, dy = (y - 65) * 1.1, away = Math.hypot(dx, dy), town = away + noise(x / 6, y / 6, 160) * 5 < 19;
    if (!town) { if (wood(x, y, 1, 2, 0.4, 1.6, [[170, 148, 96], [140, 116, 88], [120, 130, 104]], 164)) return; const d = noise(x / 2, y / 2, 163) * 38; paint(fbm(x / 9, y / 9, 161) * 2.4, 122 + d, 118 + d, 124 + d, GRASS); return; }
    const ring = away / 3.6, turn = (Math.atan2(dy, dx) / (Math.PI * 2) + 0.5) * Math.max(6, Math.floor(ring) * 6), a = ring - Math.floor(ring), b = turn - Math.floor(turn);
    if (away < 5 || a < 0.26 || b < 0.2) { const d = noise(x * 1.5, y * 1.5, 165) * 34; paint(0.3, 142 + d, 128 + d, 126 + d, ROAD); return; }
    const own = rand(Math.floor(ring) * 40 + Math.floor(turn), 7, 166), gable = 1 - Math.abs(a - 0.63) / 0.37, tone = 0.8 + rand(Math.floor(turn), Math.floor(ring), 167) * 0.4;
    paint(1.6 + own * 2.2 + gable * 1.3, 190 * tone, 108 * tone, 92 * tone, HOUSE);
  },
  quilt(x, y) {
    // Pieces of every land, and the thread between them.
    const u = (x + noise(x / 7, y / 7, 320) * 3) / 5.2, v = (y + noise(x / 7, y / 7, 321) * 3) / 4.4, iu = Math.floor(u), iv = Math.floor(v), a = u - iu, b = v - iv, own = rand(iu, iv, 322), h = 0.8 + rand(iu, iv, 323) * 1.6 + fbm(x / 11, y / 11, 324) * 2;
    if (a < 0.13 || b < 0.16) { const stitch = Math.sin((a < 0.13 ? y : x) * 5) > -0.2; if (stitch) paint(h + 0.25, 250, 234, 196, ROAD); else paint(h - 0.2, 96, 68, 66, ROCK); return; }
    if (own > 0.8 && wood(x, y, h, 1.9, 0.75, 1.7, RUST, 326)) return;
    const c = [[204, 88, 96], [98, 136, 188], [134, 176, 92], [232, 184, 96], [190, 122, 168], [124, 180, 172]][Math.floor(rand(iu, iv, 325) * 5.99)], weft = Math.sin((own > 0.5 ? x : y) * 6) * 16 + noise(x * 1.8, y * 1.8, 328) * 26 - 8;
    paint(h, c[0] + weft, c[1] + weft, c[2] + weft, own > 0.5 ? CROP : GRASS);
  },
  ink(x, y) {
    // A written page, crossed by arms of ink that all come from the north.
    const arm = Math.abs(((x + Math.sin(y / 6) * 3 + noise(x / 8, y / 8, 330) * 8) / 11 % 1 + 1) % 1 - 0.5), bay = noise(x / 6, y / 5, 331) > 0.8;
    if (arm < 0.075 || bay) { const d = noise(x / 2, y, 332) * 22; paint(-0.1, 16 + d, 16 + d, 44 + d * 1.6, SEA); return; }
    const h = 0.7 + fbm(x / 9, y / 9, 333) * 1.8, tall = domes(x, y, 4.6, 334, 0.2);
    if (tall > 0.55) { const c = crown > 0.5 ? 40 : 224; paint(h + 2.4 + crown * 2.4, c + 10, c + 6, c + 26, crown > 0.5 ? ROCK : BONE); return; }
    if (wood(x, y, h, 1.8, 0.28, 1.6, [[236, 230, 216], [206, 200, 194], [116, 112, 150]], 336)) return;
    const line = ((y / 1.9) % 1 + 1) % 1 < 0.42 && noise(x * 1.1, Math.floor(y / 1.9) * 7, 339) > 0.36, d = noise(x / 1.7, y / 1.7, 338) * 22;
    if (line) paint(h, 122 + d, 118 + d, 146 + d, SAND); else paint(h, 232 + d, 222 + d, 196 + d, SNOW);
  },
  feast(x, y) {
    // A checked cloth, dishes full of soup, and loaves for hills.
    const gx = Math.floor(x / 11), gy = Math.floor(y / 9), cx = (gx + 0.3 + rand(gx, gy, 340) * 0.4) * 11, cy = (gy + 0.3 + rand(gx, gy, 341) * 0.4) * 9, reach = 2.6 + rand(gx, gy, 342) * 1.3, away = Math.hypot(x - cx, (y - cy) * 1.1) / reach;
    if (rand(gx, gy, 343) < 0.5 && away < 1) { const d = noise(x / 1.6, y / 1.6, 344) * 30; if (away > 0.68) paint(1.5 + away * 0.6, 236 + d, 238 + d, 250, SNOW); else if (rand(gx, gy, 345) > 0.4) paint(0.5, 196 + d, 92 + d, 36, SAND); else paint(0.5, 112 + d, 168 + d, 74, SAND); return; }
    const loaf = domes(x, y, 4.2, 346, 0.13); if (loaf > 0.35) { const crust = 0.7 + loaf * 0.45 + noise(x * 2, y * 2, 349) * 0.12; paint(1 + loaf * (1.4 + crown * 1.4), 226 * crust, 158 * crust, 84 * crust, BONE); return; }
    if (wood(x, y, 1, 2, 0.12, 1.8, GREEN, 350)) return;
    const odd = ((Math.floor(x / 3.4) + Math.floor(y / 3)) % 2 + 2) % 2, d = noise(x / 1.3, y / 1.3, 353) * 26, fold = 0.8 + fbm(x / 12, y / 10, 354) * 2.2;
    if (odd) paint(fold, 206 + d, 74 + d, 70 + d, CROP); else paint(fold, 238 + d, 226 + d, 208 + d, SAND);
  },
  mimic(x, y) {
    // Wet paint, laid in wide strokes, and folded once: a crease of blue, and the same trees on each side.
    const fold = y - 215 + (fbm(x / 9, 3, 360) - 0.5) * 5, far = Math.abs(fold); if (far < 1.15) { const d = noise(x / 1.4, y / 1.4, 361) * 30; paint(-0.1, 74 + d, 144 + d, 196 + d * 0.6, SEA); return; }
    const v = far + 40, lift = 0.8 + fbm(x / 8, v / 8, 362) * 2.2; if (wood(x, v, lift, 1.9, 0.2, 1.9, [[240, 150, 138], [248, 188, 132], [214, 146, 198]], 364)) return;
    const band = ((Math.floor((v + x * 0.3 + fbm(x / 7, v / 7, 367) * 9) / 3.1) % 4) + 4) % 4, d = noise(x / 3, v * 1.6, 368) * 26, [r, g, b] = [[134, 194, 158], [246, 212, 140], [118, 176, 156], fold < 0 ? [250, 226, 206] : [168, 208, 172]][band]; paint(lift, r + d - 12, g + d - 12, b + d - 12, GRASS);
  },
  lune(x, y) {
    // Night, lying on the ground: a river of milk, and the stars where they fell.
    const milk = Math.abs(y - 205 - (x - 315) * 0.35 + (fbm(x / 8, 4, 370) - 0.5) * 9), h = 0.8 + fbm(x / 8, y / 8, 371) * 1.8;
    if (milk < 1.7) { const d = noise(x / 1.2, y / 1.2, 372) * 34; paint(-0.05, 206 + d, 214 + d, 236 + d * 0.5, SNOW); return; }
    const gx = Math.floor(x / 2.6), gy = Math.floor(y / 2.4), q = rand(gx, gy, 373), away = Math.hypot(x - (gx + 0.2 + rand(gx, gy, 374) * 0.6) * 2.6, y - (gy + 0.2 + rand(gx, gy, 375) * 0.6) * 2.4);
    if (q < 0.34 && away < 0.3 + q * 0.9) { paint(h + 0.3, 255, 222 - q * 60, 124, FIRE, 1.02); return; }
    if (wood(x, y, h, 1.8, 0.2, 1.8, [[92, 108, 204], [126, 104, 200], [84, 150, 206]], 376)) return;
    const deep = fbm(x / 11, y / 11, 377), d = noise(x / 1.6, y / 1.6, 378) * 18; paint(h, 48 + deep * 26 + d, 60 + deep * 34 + d, 128 + deep * 48 + d, CROP);
  },
  cache(x, y) {
    // A target: ring after ring of hedge, and the nearer the middle, the warmer the grass.
    const away = Math.hypot(x - 347, (y - 201) * 1.12) + (fbm(x / 7, y / 7, 380) - 0.5) * 3, ring = away / 4.6, part = ring - Math.floor(ring), gap = noise(Math.atan2(y - 201, x - 347) * 2.4 + Math.floor(ring) * 9, 3, 381), h = 0.7 + fbm(x / 9, y / 9, 382) * 1.6;
    const near = clamp(1 - away / 21), d = noise(x / 1.6, y / 1.6, 383) * 26;
    if (away > 4 && part < 0.24 && gap > 0.26) { const leaf = 0.8 + noise(x * 1.5, y * 1.5, 384) * 0.4; paint(h + 1.7, (84 + near * 96) * leaf, (138 - near * 14) * leaf, 66 * leaf, TREE); return; }
    if (wood(x, y, h, 1.8, 0.12, 1.9, [[206, 146, 74], [120, 158, 84], [222, 116, 72]], 385)) return;
    paint(h, 118 + near * 128 + d, 164 + near * 22 + d, 112 - near * 26 + d * 0.5, GRASS);
  },
  quai(x, y) {
    // Strips of wheat and grass on each side of one straight line; poppies along the ballast.
    const off = Math.abs(y - 208), h = 0.7 + fbm(x / 10, y / 10, 390) * 1.4, d = noise(x / 1.5, y / 1.5, 391) * 24;
    if (off < 1.7 && x > 366) { const tie = Math.floor(x * 1.25) % 2 === 0, rail = Math.abs(off - 0.72) < 0.26; if (rail) { paint(1.5, 196, 204, 220, ROCK, 0.3); return; } paint(1.2, ...(tie && off < 1.25 ? [112, 78, 60] : [158 + d, 148 + d, 142 + d]), ROCK); return; }
    if (off < 3 && noise(x * 1.7, y * 1.7, 392) > 0.62) { paint(h, 232, 78, 62, GRASS); return; }
    if (off > 5 && wood(x, y, h, 1.8, 0.1, 1.9, [[124, 164, 92], [168, 178, 88], [206, 168, 88]], 393)) return;
    const strip = ((Math.floor((x * 0.42 + y + fbm(x / 9, y / 9, 396) * 5) / 3.4) % 4) + 4) % 4, [r, g, b] = [[232, 202, 112], [156, 182, 100], [206, 196, 130], [130, 166, 98]][strip];
    paint(h, r + d - 10, g + d - 10, b + d - 10, strip % 2 ? GRASS : CROP);
  },
  murmure(x, y) {
    // A quilt over the hills: wide squares of pastel cloth, a stitch along each seam, lime trees.
    const u = x * 0.94 + y * 0.34 + fbm(x / 11, y / 11, 400) * 4, v = y * 0.94 - x * 0.34 + fbm(x / 11, y / 11, 401) * 4, size = 5.4, i = Math.floor(u / size), j = Math.floor(v / size), fu = u / size - i, fv = v / size - j, edge = Math.min(fu, 1 - fu, fv, 1 - fv);
    const puff = 0.8 + Math.sqrt(Math.max(0, Math.min(1, edge * 3))) * 1.7, d = noise(x / 1.4, y / 1.4, 402) * 16;
    if (edge < 0.07) { paint(0.7, ...(Math.floor((fu + fv) * 11) % 2 ? [252, 244, 236] : [206, 178, 190]), GRASS); return; }
    if ((i * 5 + j * 3) % 4 === 0 && wood(x, y, puff, 1.8, 0.16, 1.9, [[150, 178, 122], [190, 194, 128], [214, 190, 150]], 403)) return;
    const pick = (((i * 7 + j * 11) % 5) + 5) % 5, [r, g, b] = [[236, 188, 194], [176, 190, 228], [246, 232, 206], [182, 204, 166], [208, 190, 224]][pick];
    paint(puff, r + d - 8, g + d - 8, b + d - 8, GRASS);
  },
  rebours(x, y) {
    // Fields ploughed in rings, gold and crust and sky: every furrow comes back where it began.
    const u = x + fbm(x / 13, y / 13, 410) * 5, v = y + fbm(x / 13, y / 13, 411) * 5, cx = Math.floor(u / 17), cy = Math.floor(v / 14), du = u - cx * 17 - 8.5, dv = (v - cy * 14 - 7) * 1.18, far = Math.sqrt(du * du + dv * dv), ring = Math.floor(far / 2.1), crest = Math.sin(far / 2.1 * Math.PI), d = noise(x / 1.4, y / 1.4, 412) * 16;
    if (ring % 4 === 3 && wood(x, y, 0.9, 1.8, 0.14, 1.9, [[222, 150, 70], [204, 92, 90], [232, 188, 92]], 413)) return;
    const [r, g, b] = [[240, 200, 108], [214, 136, 86], [244, 214, 140], [132, 170, 204]][((ring + cx * 3 + cy) % 4 + 4) % 4];
    paint(0.8 + crest * 0.8, r + d - 8, g + d - 8, b + d - 8, GRASS);
  },
  housse(x, y) {
    // Everything under a sheet: pale mounds that one could take for hills, rows of roses and lavender.
    const v = y + fbm(x / 12, y / 12, 420) * 5, lump = domes(x, y, 4.4, 422, 0.55), d = noise(x / 1.5, y / 1.5, 423) * 14;
    if (lump > 0.3) { const [r, g, b] = [[244, 238, 222], [240, 222, 230], [226, 230, 244]][Math.floor(noise(x / 7, y / 7, 424) * 2.99)]; paint(0.9 + lump * lump * 3, r + d - 8, g + d - 8, b + d - 8, GRASS); return; }
    const stripe = ((Math.floor(v / 3.2) % 3) + 3) % 3;
    if (stripe === 0 && wood(x, y, 0.9, 2.1, 0.16, 1.9, [[208, 130, 138], [146, 92, 168], [112, 156, 116]], 425)) return;
    const [r, g, b] = [[214, 150, 160], [168, 128, 184], [182, 196, 146]][stripe];
    paint(0.75, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  savoir(px, py) {
    // Everything has its label: tidy plots, a white card planted in each, and one dark slate plateau.
    const x = px - LANDS.savoir.at[0], y = py - LANDS.savoir.at[1];
    const u = x + fbm(x / 11, y / 11, 431) * 3, v = y + fbm(x / 12, y / 12, 430) * 3, d = noise(x / 1.5, y / 1.5, 432) * 14;
    const plateau = 1 - Math.hypot((x - 9) / 9, (y + 9) / 7);
    if (plateau > 0) {
      const chalk = ((v % 2.4) + 2.4) % 2.4 < 0.55 && noise(u / 1.2, v / 2, 433) > 0.42, [r, g, b] = chalk ? [228, 228, 214] : [62, 100, 82];
      paint(2.2 + step(0, 0.3, plateau) * 2, r + d - 7, g + d - 7, b + d - 7, ROCK); return;
    }
    if (x < -3 && y < 1 && wood(x, y, 0.9, 2.1, 0.16, 2, [[140, 170, 72], [206, 178, 78], [92, 146, 106]], 435)) return;
    const cu = ((u % 6.4) + 6.4) % 6.4, cv = ((v % 5.4) + 5.4) % 5.4;
    if (cu < 0.7 || cv < 0.7) { paint(0.5, 204 + d, 164 + d, 108 + d, GRASS); return; }
    if (cu > 2.8 && cu < 4.3 && cv > 2.2 && cv < 3.3) { paint(2.1, 252, 240, 206, GRASS); return; }
    const [r, g, b] = [[222, 196, 92], [134, 178, 94], [204, 128, 100], [154, 134, 190]][Math.floor(noise(Math.floor(u / 6.4) * 3.7, Math.floor(v / 5.4) * 2.9, 434) * 3.99)];
    paint(0.8, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  bravo(px, py) {
    // A country laid out for games: a running track, round after round, and podium squares.
    const x = px - LANDS.bravo.at[0], y = py - LANDS.bravo.at[1];
    const u = x + fbm(x / 12, y / 12, 441) * 3, v = y + fbm(x / 11, y / 11, 440) * 3, d = noise(x / 1.5, y / 1.5, 442) * 14;
    // The track, in red clay with its white lanes, round the middle of the country.
    const ring = Math.hypot((x - 1) / 15, (y + 3) / 9);
    if (ring < 1 && ring > 0.66) { const lane = ((ring * 11) % 1) < 0.28; paint(0.6, (lane ? 252 : 206) + d - 7, (lane ? 238 : 80) + d - 7, (lane ? 216 : 62) + d - 7, GRASS); return; }
    if (ring <= 0.66) { paint(0.6, 108 + d, 166 + d, 76 + d, GRASS); return; }
    const podium = 1 - Math.hypot((x + 11) / 7, (y + 10) / 6);
    if (podium > 0) { const step_ = podium > 0.55 ? 3 : podium > 0.3 ? 2 : 1, c = [[232, 184, 70], [220, 224, 230], [196, 130, 80]][3 - step_]; paint(0.7 + step_ * 0.8, c[0] + d - 7, c[1] + d - 7, c[2] + d - 7, ROCK); return; }
    if (y > -2 && x < -2 && wood(x, y, 0.9, 2.2, 0.15, 2, [[104, 140, 66], [190, 120, 66], [140, 156, 70]], 445)) return;
    const k = noise(u / 3.1, v / 3.1, 443);
    const [r, g, b] = k > 0.78 ? [224, 84, 72] : k < 0.16 ? [242, 196, 84] : noise(u / 9, v / 9, 444) > 0.5 ? [196, 170, 84] : [160, 156, 78];
    paint(0.8, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  accord(px, py) {
    // Every field turned the same way round one crossroads, and a plum-coloured butte that nods.
    const x = px - LANDS.accord.at[0], y = py - LANDS.accord.at[1];
    const u = x + fbm(x / 12, y / 12, 451) * 2.4, v = y + fbm(x / 11, y / 11, 450) * 2.4, d = noise(x / 1.5, y / 1.5, 452) * 14;
    if ((Math.abs(u) < 0.75 || Math.abs(v) < 0.6) && Math.hypot(x, y * 1.2) < 17) { paint(0.55, 222 + d - 7, 164 + d - 7, 120 + d - 7, GRASS); return; }
    const butte = 1 - Math.hypot((x - 11) / 7, (y + 9) / 6);
    if (butte > 0) { paint(0.8 + butte * 4, 166 + d, 92 + d, 108 + d, ROCK); return; }
    if (x > 3 && y > -3 && wood(x, y, 0.9, 2.1, 0.16, 2, [[108, 138, 70], [178, 94, 112], [196, 116, 80]], 455)) return;
    const turn = (Math.atan2(v * 1.2, u) / (Math.PI * 2) + 1) % 1, sector = Math.floor(turn * 12 + Math.hypot(u, v) / 4.5);
    const [r, g, b] = [[138, 168, 92], [214, 180, 96], [192, 108, 82], [112, 142, 80]][sector % 4];
    paint(0.8, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  coque(px, py) {
    // Straw laid round everything, walnut trees in rows, and the great shell on its hill.
    const x = px - LANDS.coque.at[0], y = py - LANDS.coque.at[1];
    const u = x + fbm(x / 12, y / 12, 461) * 2.4, v = y + fbm(x / 11, y / 11, 460) * 2.4, d = noise(x / 1.5, y / 1.5, 462) * 14;
    const hill = 1 - Math.hypot((x + 10) / 8, (y + 8) / 7);
    if (hill > 0) { const band = Math.floor(hill * 9) % 3 === 0; paint(0.8 + hill * 5, (band ? 140 : 236) + d - 7, (band ? 166 : 224) + d - 7, (band ? 152 : 196) + d - 7, ROCK); return; }
    if (x > 2 && y < 5 && ((Math.round(u) % 4) + 4) % 4 === 0 && ((Math.round(v) % 4) + 4) % 4 === 0) { paint(2, 112 + d - 7, 136 + d - 7, 66 + d - 7, GRASS); return; }
    const [r, g, b] = (Math.floor(u / 5) + Math.floor(v / 5)) & 1 ? [222, 190, 98] : [148, 168, 92];
    paint(0.8, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  seuil(px, py) {
    // Meadows where doors stand alone, a market square with no lids, shutters in the woods.
    const x = px - LANDS.seuil.at[0], y = py - LANDS.seuil.at[1];
    const u = x + fbm(x / 12, y / 12, 471) * 2.6, v = y + fbm(x / 11, y / 11, 470) * 2.6, d = noise(x / 1.5, y / 1.5, 472) * 14;
    if (Math.abs(x % 5) < 0.55 && Math.abs(y % 4) < 0.9 && noise(x / 3, y / 3, 473) > 0.56) { const c = (Math.round(x / 5) + Math.round(y / 4)) & 1 ? [66, 118, 190] : [196, 82, 66]; paint(2.6, c[0], c[1], c[2], ROCK); return; }
    if (x < -5 && y < -1 && noise(u / 2.2, v / 2.2, 474) > 0.62) { paint(1.6, 232 + d - 7, 228 + d - 7, 214 + d - 7, ROCK); return; }
    if (x > 7 && noise(u / 3, v / 3, 475) > 0.5) { paint(2, 96 + d - 7, 146 + d - 7, 84 + d - 7, GRASS); return; }
    const [r, g, b] = Math.floor((v + Math.sin(u / 4) * 2) / 4) & 1 ? [156, 186, 100] : [210, 196, 108];
    paint(0.8, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  craie(px, py) {
    // Chalked paths, old snow to the west, squared paving in the market, a hill of slate.
    const x = px - LANDS.craie.at[0], y = py - LANDS.craie.at[1];
    const u = x + fbm(x / 12, y / 12, 491) * 2.6, v = y + fbm(x / 11, y / 11, 490) * 2.6, d = noise(x / 1.5, y / 1.5, 492) * 14;
    if (x < -6 && y < 0 && noise(u / 2.4, v / 2.4, 493) > 0.42) { paint(3, 74 + d - 7, 96 + d - 7, 102 + d - 7, ROCK); return; }
    if (x < -2 && noise(u / 4, v / 4, 494) > 0.44) { paint(1.2, 236 + d - 7, 240 + d - 7, 246 + d - 7, ROCK); return; }
    if (x > 5 && y < 2 && ((Math.floor(px / 2) + Math.floor(py / 2)) & 1) && noise(u / 3, v / 3, 495) > 0.4) { paint(0.8, 206 + d - 7, 200 + d - 7, 190 + d - 7, ROCK); return; }
    if (Math.abs(Math.sin((u + v * 0.6) / 2.6)) < 0.13 && noise(u / 6, v / 6, 496) > 0.45) { paint(0.7, 240, 236, 224, ROCK); return; }
    const [r, g, b] = noise(u / 5, v / 5, 497) > 0.55 ? [176, 180, 112] : [128, 166, 108];
    paint(0.9, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  franc(px, py) {
    // White gravel paths with no bend that matters, red orchards, a paved market, a glassy hill.
    const x = px - LANDS.franc.at[0], y = py - LANDS.franc.at[1];
    const u = x + fbm(x / 12, y / 12, 501) * 2.4, v = y + fbm(x / 11, y / 11, 500) * 2.4, d = noise(x / 1.5, y / 1.5, 502) * 14;
    if (x < -8 && y > -2 && noise(u / 2.2, v / 2.2, 503) > 0.46) { paint(3.2, 190 + d - 7, 222 + d - 7, 246 + d - 7, ROCK); return; }
    if (x > 6 && ((Math.floor(px / 2) + Math.floor(py / 2)) & 1) && noise(u / 3, v / 3, 504) > 0.42) { paint(0.8, 220 + d - 7, 214 + d - 7, 204 + d - 7, ROCK); return; }
    if (Math.abs(y + Math.sin(u / 9) * 1.2 - 1) < 0.55 || Math.abs(x + 3 + Math.sin(v / 7)) < 0.5) { paint(0.7, 244, 238, 220, ROCK); return; }
    if (noise(u / 1.7, v / 1.7, 505) > 0.74) { paint(1.5, 206 + d - 7, 82 + d - 7, 66 + d - 7, GRASS); return; }
    const [r, g, b] = noise(u / 5, v / 5, 506) > 0.55 ? [168, 196, 108] : [118, 170, 110];
    paint(0.9, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  appel(px, py) {
    // Lilac fields with nothing growing by name, bare paths that stop, white sheets put out to dry.
    const x = px - LANDS.appel.at[0], y = py - LANDS.appel.at[1];
    const u = x + fbm(x / 12, y / 12, 511) * 2.6, v = y + fbm(x / 11, y / 11, 510) * 2.6, d = noise(x / 1.5, y / 1.5, 512) * 14;
    if (x > 6 && y > 2 && noise(u / 2.4, v / 2.4, 513) > 0.5) { paint(2.8, 150 + d - 7, 132 + d - 7, 192 + d - 7, ROCK); return; }
    if ((Math.floor(px / 3) % 2 === 0) && Math.abs((py % 4) - 2) < 0.6 && noise(u / 4, v / 4, 514) > 0.62) { paint(1.2, 250, 248, 252, ROCK); return; }
    if (Math.abs(y + Math.sin(u / 6) * 2.2) < 0.55 && noise(u / 3, v / 3, 515) > 0.34) { paint(0.7, 232, 220, 200, ROCK); return; }
    if (noise(u / 1.7, v / 1.7, 516) > 0.76) { paint(1.4, 214 + d - 7, 190 + d - 7, 236 + d - 7, GRASS); return; }
    const [r, g, b] = noise(u / 5, v / 5, 517) > 0.55 ? [150, 172, 150] : [116, 154, 132];
    paint(0.9, r + d - 7, g + d - 7, b + d - 7, GRASS);
  },
  // --- The islands, around their own middle.
  cursed(x, y) {
    const away = Math.hypot(x, y * 1.2), turn = Math.atan2(y, x), core = clamp(1 - away / 17), h = 1 + step(0.15, 0.5, core) * 4.5 + ridged(x / 5, y / 5, 230) * 1.8;
    // Black horns stand in two rings around the throne.
    const horn = domes(x, y, 3.6, 234, 0.6); if (horn > 0.2 && away > 11.5) { const tall = 2.5 + crown * 4.5; paint(h + horn ** 2.4 * tall, 74 + horn * 40, 58 + horn * 22, 96 + horn * 40, ROCK); return; }
    const crack = Math.abs(noise(x / 4.2, y / 4.2, 237) - 0.5), spoke = Math.abs(((turn / Math.PI * 3.5 + noise(away / 4, 3, 238) * 0.7) % 1 + 1) % 1 - 0.5);
    if (crack < 0.035 || (spoke < 0.035 + core * 0.03 && away > 4)) { paint(h * 0.8, 255, 38 + core * 60, 78, FIRE, 1.05); return; }
    const d = noise(x / 1.4, y / 1.4, 239) * 34; paint(h, 58 + d, 42 + d * 0.7, 70 + d, ROCK);
  },
  turtle(x, y) {
    const shell = 1 - (x / 14) ** 2 - (y / 10.2) ** 2;
    if (shell > 0) {
      // Plates of the shell, with a wood on its back.
      const h = 1.2 + Math.sqrt(shell) * 8, gx = x / 5, gy = y / 4.4; let near = 9, next = 9;
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const away = Math.hypot(gx - i - (j & 1) * 0.5, gy - j * 0.9); if (away < near) { next = near; near = away; } else if (away < next) next = away; }
      if (next - near < 0.16) { paint(h - 0.5, 74, 62, 42, ROCK); return; }
      if (shell > 0.35 && wood(x, y, h, 1.9, 0.62, 1.7, GREEN, 244)) return;
      const d = noise(x / 1.5, y / 1.5, 247) * 40; paint(h, 122 + d, 128 + d, 66 + d * 0.4, GRASS); return;
    }
    const eye = Math.hypot(x + 20.5, y - 2.6) < 0.8, d = noise(x / 1.6, y / 1.6, 248) * 34, spot = noise(x / 1.8, y / 1.8, 249) > 0.62 ? 26 : 0; paint(1.6, eye ? 24 : 116 + d - spot, eye ? 24 : 158 + d - spot, eye ? 20 : 98 + d * 0.6 - spot, eye ? ROCK : GRASS);
  },
  atoll(x, y) {
    const ring = Math.hypot(x / 13, y / 10.5) + (noise(x / 3, y / 3, 250) - 0.5) * 0.12;
    if (ring < 0.62) { const d = noise(x / 2, y, 251) * 30, deep = clamp(1 - ring / 0.62); paint(-0.1, 104 - deep * 74 + d, 226 - deep * 60 + d * 0.6, 214 - deep * 12 + d * 0.4, SEA); if (domes(x, y, 2.4, 252, 0.2) > 0.6) paint(0.2, 250, 176, 190, GEM, 0.2); return; }
    if (ring > 0.7 && wood(x, y, 0.8, 2, 0.62, 2, GREEN, 254)) return;
    const d = noise(x / 2, y / 2, 257) * 22; paint(0.8, 232 + d, 212 + d, 156 + d, SAND);
  },
  greattree(x, y) {
    // One crown over the whole island; its trunk shows to the south.
    const away = Math.hypot(x / 10.5, (y + 1.5) / 7.6);
    if (away < 1 + (noise(x / 2, y / 2, 260) - 0.5) * 0.16) {
      const tuft = domes(x, y, 2.7, 261, 0.95), round = Math.sqrt(Math.max(0, 1 - away * away)), leaf = 0.5 + tuft * 0.42 + round * 0.3, c = DEEP[Math.floor(crown * 3.99)];
      paint(9 + round * 7 + tuft * 1.6, c[0] * leaf + 26 * round, c[1] * leaf + 30 * round, c[2] * leaf, TREE, 0, Math.abs(x) < 2.6 + noise(x * 2, 1, 264) ? [146, 104, 66] : [22, 44, 30]); return;
    }
    const root = Math.abs(((Math.atan2(y, x) / Math.PI * 4 + noise(x / 3, y / 3, 265)) % 1 + 1) % 1 - 0.5); if (root < 0.09 && y > 0) { paint(1.7, 150, 108, 68, HOUSE); return; }
    if (wood(x, y, 1, 1.8, 0.4, 1.4, GREEN, 266)) return;
    const d = noise(x / 2, y / 2, 269) * 38; paint(1, 88 + d, 146 + d, 66 + d * 0.4, GRASS);
  },
  wrecks(x, y) {
    if (wood(x, y, 1, 2, 0.3, 1.9, GREEN, 270)) return;
    const d = noise(x / 2.4, y / 2.4, 273) * 34; paint(0.8 + fbm(x / 6, y / 6, 274) * 2, 214 + d, 186 + d, 132 + d, SAND);
  },
  furnace(x, y) { GROUND.ash(121 + x, 83 + y); },
  ice(x, y) { const h = ridged(x / 7, y / 7, 280) * 9 + ridged(x / 3, y / 3, 283) * 2, blue = noise(x / 2.4, y / 4, 286); paint(h, 178 + blue * 60, 220 + blue * 30, 252, SNOW); },
  skerry(x, y) { if (wood(x, y, 1.6, 1.8, 0.3, 1.5, PINE, 290)) return; const d = noise(x / 1.6, y / 1.6, 293) * 44; paint(1.2 + ridged(x / 3, y / 3, 294) * 1.8, 118 + d, 122 + d, 104 + d, ROCK); },
  // The first beach: marram on the dunes, and one hill, that rises, but gently.
  large(x, y) {
    const up = Math.max(0, 1 - Math.hypot((x - 11) / 11, (y + 10) / 8)) ** 0.8 * 7, dune = step(-1, -7, y + fbm(x / 5, y / 5, 320) * 5), d = noise(x / 2.1, y / 1.6, 323) * 34;
    if (dune > 0.6 && wood(x + 40, y + 40, up + 1, 1.7, 0.3, 1.3, GREEN, 326)) return;
    if (up > 0.5 || dune > 0.5) { paint(0.9 + up + d * 0.02, 112 + d, 152 + d, 78 + d * 0.4, GRASS); return; }
    const ripple = Math.sin(y * 3.4 + noise(x / 4, y / 4, 329) * 7) * 0.14; paint(0.8 + ripple, 226 + d * 0.8, 200 + d * 0.8, 144 + d * 0.6, SAND);
  },
  palms(x, y) { if (wood(x, y, 1, 1.9, 0.62, 2, GREEN, 296)) return; const d = noise(x / 2, y / 2, 299) * 30; paint(0.9, 226 + d, 204 + d, 146 + d, SAND); },
};

// --- The survey: what stands where -------------------------------------------------
const GRID = MAP_WIDTH + 3, DOWN = MAP_HEIGHT + 3;
let shores = null, nearest = null;
function coastlines() {
  // Distance to the nearest shore, positive inland, and whose shore it is.
  shores = new Float32Array(GRID * DOWN).fill(-99); nearest = new Uint8Array(GRID * DOWN);
  MASS_LIST.forEach(({ origin: [ox, oy], coast, blobs }, mass) => {
    const points = coast ? coast.map(([x, y]) => [x + ox, y + oy]) : blobs.flatMap(([x, y, a, b]) => [[x + ox - a, y + oy - b], [x + ox + a, y + oy + b]]), reach = 24;
    const [x0, x1] = [Math.min, Math.max].map((pick, k) => clamp(Math.round(pick(...points.map(p => p[0])) + (k ? reach : -reach)), 0, GRID - 1)), [y0, y1] = [Math.min, Math.max].map((pick, k) => clamp(Math.round(pick(...points.map(p => p[1])) + (k ? reach : -reach)), 0, DOWN - 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let value = -99;
      if (coast) {
        let odd = false, least = Infinity;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [ax, ay] = points[i], [bx, by] = points[j], vx = bx - ax, vy = by - ay;
          if ((ay > y) !== (by > y) && x < vx * (y - ay) / vy + ax) odd = !odd;
          const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)); least = Math.min(least, (x - ax - vx * t) ** 2 + (y - ay - vy * t) ** 2);
        }
        value = Math.sqrt(least) * (odd ? 1 : -1);
      } else for (const [bx, by, a, b] of blobs) value = Math.max(value, (1 - Math.hypot((x - ox - bx) / a, (y - oy - by) / b)) * Math.min(a, b));
      const at = y * GRID + x; if (value > shores[at]) { shores[at] = value; nearest[at] = mass; }
    }
  });
}
let mass = 0;
function shoreAt(x, y) {
  const cx = clamp(x, 0, MAP_WIDTH + 1), cy = clamp(y, 0, MAP_HEIGHT + 1), ix = Math.floor(cx), iy = Math.floor(cy), fx = cx - ix, fy = cy - iy, at = iy * GRID + ix;
  const a = shores[at], b = shores[at + 1], c = shores[at + GRID], d = shores[at + GRID + 1];
  mass = nearest[at]; const { rough } = MASS_LIST[mass];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy + (fbm(x / 8, y / 8, 3) - 0.5) * rough + (noise(x / 2.1, y / 2.1, 6) - 0.5) * Math.min(1.6, rough * 0.3);
}
function eachAlong(points, visit) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i], count = Math.ceil(Math.hypot(bx - ax, by - ay) * 4);
    for (let s = 0; s < count; s++) visit(ax + (bx - ax) * s / count, ay + (by - ay) * s / count);
  }
}
// A soft bend through points.
function smooth(points) {
  const path = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let t = 0; t < 1; t += 0.1) path.push([0, 1].map(k => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t ** 3)));
  }
  path.push(points.at(-1)); return path;
}
export function roadPath([from, to, ...through]) {
  const a = spotOf(from), b = spotOf(to);
  if (through.length) return smooth([a, ...through.map(spotOf), b]);
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), sway = salt => (rand(Math.round(b[0]), Math.round(b[1]), salt) - 0.5) * long * 0.22;
  const mid = (t, s) => [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / long * s, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / long * s];
  return smooth([a, mid(0.33, sway(200)), mid(0.67, sway(201)), b]);
}

// The open sea: swell, foam along the shores, and what the cursed island does to it.
const [CX, CY] = ISLES.cursed.origin;
function sea(x, y, shore) {
  const deep = clamp(-shore / 16), swell = noise(x / 5 + y / 9, y / 1.5, 7), crest = swell > 0.66 ? (swell - 0.66) * 2.4 : 0, foam = shore > -0.75 ? 0.9 : shore > -2.6 && noise(x / 3, shore * 1.7, 8) > 0.62 ? 0.45 : 0;
  const light = 0.78 + swell * 0.36 + crest * 0.5, far = fbm(x / 40, y / 30, 300) * 26 - 13;
  let h = crest * 0.4, r = (74 - deep * 52) * light + foam * 150, g = (168 - deep * 92 + far) * light + foam * 90, b = (190 - deep * 48 + far) * light + foam * 50, m = SEA, shine = 0;
  const u = x - CX, v = (y - CY) * 1.15, away = Math.hypot(u, v);
  if (away < 52) {
    // The water turns black and circles the island, under a ring of storm.
    const dark = step(52, 24, away), swirl = Math.sin(Math.atan2(v, u) * 4 + away * 0.62 + noise(x / 6, y / 6, 303) * 2.6), arm = swirl > 0.72 ? (swirl - 0.72) * 3 : 0;
    r += (44 + arm * 130 - r) * dark; g += (24 + arm * 44 - g) * dark; b += (66 + arm * 110 - b) * dark;
    const band = 1 - Math.abs(away - 36) / 8.5, puff = band > 0 ? (domes(x, y * 1.5, 7.5, 304, 0.95) * 0.7 + domes(x, y * 1.5, 3.2, 305, 0.9) * 0.45) * Math.min(1, band * 1.5) : 0;
    if (puff > 0.22 && noise(x / 11, y / 9, 308) > 0.36) { const flash = noise(x / 3, y / 3, 309) > 0.86; h = 1.5 + puff * 3; m = CLOUD; const pale = 0.55 + puff * 0.7; r = flash ? 236 : 96 * pale; g = flash ? 190 : 80 * pale; b = flash ? 255 : 128 * pale; shine = flash ? 0.9 : 0; }
  }
  // The rose of the winds.
  const cx = x - COMPASS[0], cy = y - COMPASS[1], out = Math.hypot(cx, cy);
  if (out < 19) for (const [turn, long] of [[0, 18], [Math.PI / 4, 11]]) {
    const angle = Math.atan2(cy, cx) - turn, quarter = Math.round(angle / (Math.PI / 2)) * Math.PI / 2, along = out * Math.cos(angle - quarter), across = out * Math.sin(angle - quarter);
    if (Math.abs(across) < Math.min((long - along) * 0.2, along + 0.3)) { const c = across > 0 ? [246, 214, 140] : [150, 96, 56]; r = c[0]; g = c[1]; b = c[2]; m = BONE; shine = 0.75; break; }
    if (Math.abs(out - 12.4) < 0.42) { r = 214; g = 180; b = 116; m = BONE; shine = 0.6; }
  }
  paint(h, r, g, b, m, shine);
}

export const mapSize = scale => ({ cols: Math.round(MAP_WIDTH * scale), rows: Math.round(MAP_HEIGHT / 1.75 * scale) });
// state(id): 'seen', 'known' or 'hidden'. scale: characters per unit of width.
// lit(id): the fire of the town burns. lair(id): null, 'found' or 'won'.
// part: { col, row, cols, rows }, the characters wanted; `row` is even. The whole by default.
// Returns { cols, rows, glyphs, inks, backs } ; a colour is 0xrrggbb.
export function drawWorldMap({ state, lit = () => false, lair = () => null, scale = 1, part = { col: 0, row: 0, ...mapSize(scale) } }) {
  if (!shores) coastlines();
  // A part needs its neighbours: shadows come from the west, tall things from the south.
  const even = units => Math.ceil(units * scale / 3.5) * 2, west = Math.ceil(30 * scale), north = even(12);
  const cols = part.cols + west + Math.ceil(12 * scale), rows = part.rows + (part.rows % 2) + north + even(24), col0 = part.col - west, row0 = part.row - north;
  // The relief is measured more finely than it is written: 2 by 3.5 points a character.
  const W = cols * 2, H = rows * 3.5, dx = 0.5 / scale, dy = dx, i0 = col0 * 2, j0 = row0 * 3.5, size = W * H;
  const height = new Float32Array(size), red = new Float32Array(size), green = new Float32Array(size), blue = new Float32Array(size), matter = new Uint8Array(size), glow = new Float32Array(size), owner = new Uint8Array(size), side = new Uint32Array(size);
  const FIRST_ISLE = IDS.length, BLANK = 254, NONE = 255, states = [...IDS.map(state), ...ISLE_IDS.map(id => ISLES[id].state || 'known'), ...SHORE_IDS.map(state)], FIRST_SHORE = FIRST_ISLE + ISLE_IDS.length;
  const pack = ([r, g, b]) => (Math.round(clamp(r, 0, 255)) << 16) | (Math.round(clamp(g, 0, 255)) << 8) | Math.round(clamp(b, 0, 255)) | 0x1000000;

  for (let j = 0, at = 0; j < H; j++) for (let i = 0; i < W; i++, at++) {
    const x = (i0 + i) * dx, y = (j0 + j) * dy, shore = shoreAt(x, y);
    if (shore < 0) { sea(x, y, shore); height[at] = o.h; red[at] = o.r; green[at] = o.g; blue[at] = o.b; matter[at] = o.m; glow[at] = o.glow; owner[at] = NONE; continue; }
    const { origin: [ox, oy], blankFrom = Infinity, blankBelow = -Infinity, beach = 6, bare, ground } = MASS_LIST[mass], lx = x - ox, ly = y - oy, soft = step(0, beach, shore);
    let h, r, g, b, m, shine;
    if (ground) {
      GROUND[ground](lx, ly); ({ h, r, g, b, m } = o); shine = o.glow; owner[at] = FIRST_ISLE + mass - CONTINENTS; if (o.side) side[at] = pack(o.side);
    } else {
      const wx = lx + (fbm(lx / 13, ly / 13, 1) - 0.5) * 20, wy = ly + (fbm(lx / 13, ly / 13, 5) - 0.5) * 16;
      // A shore somebody walked on is out of the mist, as far as one sees from there.
      const near0 = SHORE_IDS.findIndex((id, k) => states[FIRST_SHORE + k] !== 'hidden' && SHORES[id].mass === MASS_IDS[mass] && Math.hypot((lx - SHORES[id].at[0]) / SHORES[id].reach[0], (ly - SHORES[id].at[1]) / SHORES[id].reach[1]) + fbm(x / 6, y / 6, 330) * 0.5 < 1.22);
      if (near0 >= 0) {
        const id = SHORE_IDS[near0], [cx, cy] = SHORES[id].at; GROUND[id](lx - cx, ly - cy); height[at] = Math.max(o.h * soft, 0.15); matter[at] = o.m; owner[at] = FIRST_SHORE + near0; red[at] = o.r; green[at] = o.g; blue[at] = o.b;
        if (shore < 0.7) { red[at] = 246; green[at] = 232; blue[at] = 196; matter[at] = SAND; } continue;
      }
      let first = 0, second = 0, near = Infinity, next = Infinity;
      for (const k of LANDS_OF[mass]) {
        const { at: [cx, cy], pull } = LANDS[IDS[k]], away = Math.sqrt((wx - cx) ** 2 + ((wy - cy) * 1.15) ** 2) / pull;
        if (away < near) { second = first; next = near; near = away; first = k; } else if (away < next) { next = away; second = k; }
      }
      const { at: middle, reach } = LANDS[IDS[first]];
      const blank = reach ? Math.hypot((lx - middle[0]) / reach[0], (ly - middle[1]) / reach[1]) + fbm(x / 6, y / 6, 330) * 0.5 > 1.25 : lx > blankFrom + fbm(lx / 16, ly / 11, 9) * 26 && ly > blankBelow + fbm(lx / 11, ly / 16, 13) * 14;
      owner[at] = blank ? BLANK : first;
      if (blank || states[first] === 'hidden') {
        const puff = domes(x, y * 1.35, 9, 170, 0.8), curl = domes(x, y * 1.35, 4.4, 174, 0.75), bank = fbm(x / 22, y / 12, 178);
        const swell = Math.max(puff * 3.4, curl * 2.2 + 0.4) + bank * 3; height[at] = swell * (0.25 + soft * 0.75); matter[at] = CLOUD;
        if (blank) {
          // Nothing is said of these lands, but their highest peaks pierce the mist.
          const peak = (ridged(x / 17, y / 17, 310) - 0.86) * 46 * soft; if (peak > 0) { const d = noise(x / 1.5, y / 2, 314) * 30, white = step(4, 6.5, peak); height[at] = 5 + peak; matter[at] = white > 0.5 ? SNOW : ROCK; red[at] = 84 + d + white * 120; green[at] = 92 + d + white * 120; blue[at] = 122 + d + white * 110; continue; }
        }
        const pale = 0.5 + bank * 0.42 + swell * 0.05; red[at] = 172 * pale; green[at] = 186 * pale; blue[at] = 218 * pale; continue;
      }
      GROUND[IDS[first]](lx, ly); ({ h, r, g, b, m } = o); shine = o.glow;
      // Two lands melt into each other over a few steps.
      const gap = next - near;
      if (gap < 5 && states[second] !== 'hidden') {
        const share = 0.5 - gap / 10; GROUND[IDS[second]](lx, ly);
        if (noise(x / 1.7, y / 1.7, 180) < share) { r = o.r; g = o.g; b = o.b; m = o.m; shine = o.glow; }
        h += (o.h - h) * share;
      }
    }
    // The land comes down to its beaches.
    h = Math.max(h * soft, 0.15);
    if (shore < 1.5 && !bare && m !== SNOW && m !== ROCK) { r = 232; g = 208; b = 150; m = SAND; shine = 0; }
    height[at] = h; red[at] = r; green[at] = g; blue[at] = b; matter[at] = m; glow[at] = shine;
  }

  // Rivers, roads and walls are laid over the relief.
  const index = (x, y) => { const i = Math.round(x / dx) - i0, j = Math.round(y / dy) - j0; return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const visible = at => at >= 0 && owner[at] < BLANK && states[owner[at]] !== 'hidden';
  const brush = (x, y, radius, visit, afloat = false) => { for (let v = -radius; v <= radius; v += dy * 0.9) for (let u = -radius; u <= radius; u += dx * 0.9) if (u * u + v * v <= radius * radius) { const at = index(x + u, y + v); if (at >= 0 && (visible(at) || (afloat && owner[at] === NONE))) visit(at, Math.sqrt(u * u + v * v) / radius); } };
  const set = (at, h, [r, g, b], m, light = 0) => { height[at] = h; red[at] = r; green[at] = g; blue[at] = b; matter[at] = m; glow[at] = light; side[at] = 0; };
  for (const { origin: [ox, oy], rivers = [] } of Object.values(MASSES)) for (const { wide, points } of rivers) { let run = 0; eachAlong(smooth(points), (px, py) => {
    // No river runs straight.
    const x = ox + px + (fbm(py / 7, px / 7, 191) - 0.5) * 9, y = oy + py + (fbm(px / 7, py / 7, 194) - 0.5) * 6;
    run += 0.02; const width = wide * (0.7 + Math.min(1, run / 6));
    if (index(x, y) < 0) return;
    brush(x, y, width + 1.6, (at, part) => { if (part * (width + 1.6) > width) height[at] = Math.min(height[at], 0.3 + (part * (width + 1.6) - width) * 1.6); });
    brush(x, y, width, at => { const d = noise(x * 1.3, y * 1.3, 190) * 50; set(at, 0, [78 + d, 158 + d, 208 + d * 0.6], SEA); });
  }); }
  for (const road of ROADS) {
    if (state(road[0]) === 'hidden' || state(road[1]) === 'hidden') continue;
    const open = state(road[1]) === 'seen'; let steps = 0;
    eachAlong(roadPath(road), (x, y) => {
      const spot = index(x, y); steps++; if (spot < 0) return;
      if (owner[spot] === NONE) {
        // Between two shores, a bridge of the giants on its piers.
        if (road.length > 2) { const pier = steps % 26 < 9; brush(x, y, 1, at => { set(at, 2.6, open ? [226, 210, 178] : [186, 180, 168], ROAD, open ? 0.1 : 0); side[at] = pack(pier ? [150, 138, 122] : [34, 44, 62]); }, true); }
        return;
      }
      if (!visible(spot)) return;
      const bridge = matter[spot] === SEA;
      brush(x, y, bridge ? 0.8 : 0.55, at => {
        if (matter[at] === ROAD) return;
        const base = matter[at] === SEA ? 0.7 : Math.min(height[at], 4.5);
        set(at, base, bridge ? [186, 132, 82] : open ? [255, 224, 150] : [206, 184, 144], ROAD, open ? 0.12 : 0);
      });
      if (!bridge) brush(x, y, 1.5, at => { if (matter[at] !== ROAD && matter[at] !== SEA) height[at] = Math.min(height[at], 5); });
    });
  }
  // A box with a pitched, pointed or flat roof; `lit` puts light in its windows.
  const raise = (cx, cy, w, d, tall, roof, wall, { peak = 1.2, point = false, windows = 0.5, light = 0, glass = [255, 214, 120], afloat = false } = {}) => {
    const middle = index(cx, cy); if (!visible(middle) && !(afloat && middle >= 0)) return;
    const base = afloat ? 0 : Math.min(height[middle], 7);
    for (let y = cy - d / 2; y <= cy + d / 2; y += dy) for (let x = cx - w / 2; x <= cx + w / 2; x += dx) {
      const at = index(x, y); if (at < 0) continue;
      const u = Math.abs(x - cx) / (w / 2), v = Math.abs(y - cy) / (d / 2), slope = 1 - (point ? Math.max(u, v) : u);
      set(at, base + tall + slope * peak, roof.map(c => c * (0.9 + slope * 0.2)), HOUSE, light);
      const bright = rand(Math.floor(x / 0.8), Math.floor(cy * 3), 210) < windows * 0.6;
      side[at] = pack(bright ? glass : wall);
    }
  };
  const flatten = (x, y, radius) => { const middle = index(x, y), base = middle >= 0 ? Math.min(height[middle], 3) : 0; brush(x, y, radius, (at, part) => { if (matter[at] === SEA) return; const k = 1 - step(0.6, 1, part); height[at] += (base - height[at]) * k; if (k > 0.4 && (matter[at] === TREE || matter[at] === ROCK || matter[at] === GEM)) { red[at] = 168; green[at] = 150; blue[at] = 112; matter[at] = GRASS; glow[at] = 0; } }); };
  const lamps = [];
  for (const id of IDS) {
    if (state(id) === 'hidden') continue;
    const { roof, wall } = LANDS[id], [x, y] = spotOf(id), door = lairOf(id), tiles = hex(roof), stones = hex(wall);
    if (index(x, y) < 0 && index(...door) < 0) { lamps.push([x, y, lit(id) ? 11 : 7, lit(id) ? 0.5 : 0.2]); continue; }
    flatten(x, y, 8);
    // Houses round a square, the farthest first; a tower tells the town from afar.
    for (const [u, v, w, tall] of [[-3.4, -2.6, 2.4, 1.5], [2.9, -2.9, 2.6, 1.5], [-0.3, -3.4, 1.7, 3.2], [-4.7, 0.2, 2.3, 1.4], [4.6, 0, 2.4, 1.5], [-2.9, 2.5, 2.5, 1.3], [2.6, 2.7, 2.3, 1.3]]) raise(x + u * 1.25, y + v * 1.3, w * 1.25, 2.2, tall * 1.2, tiles.map(c => c * (0.88 + rand(u * 10 | 0, v * 10 | 0, 211) * 0.26)), stones, tall > 3 ? { peak: 2.4, point: true } : {});
    if (lit(id)) { brush(x, y, 1.1, at => set(at, height[at] + 0.8, [255, 196, 84], FIRE, 1.4)); lamps.push([x, y, 11, 0.5]); } else lamps.push([x, y, 7, 0.2]);
    // The second refuge of a great land: three roofs and a fire.
    if (LANDS[id].hamlet && state(id) === 'seen' && lair(id + '.hamlet')) { const [a, b] = placeOf(id, 'hamlet'); flatten(a, b, 4.5); for (const [u, v, w] of [[-2, -1, 2.2], [1.9, -1.2, 2], [0.2, 1.6, 2.2]]) raise(a + u, b + v, w, 1.6, 1.5, tiles, stones); lamps.push([a, b, 6, 0.3]); }
    for (const [key, spot] of [[id, door], ...(LANDS[id].lair2 ? [[id + '.lair2', placeOf(id, 'lair2')]] : [])]) { const found = state(id) === 'seen' && lair(key); if (!found) continue; const [a, b] = spot; flatten(a, b, 4); raise(a - 1.3, b, 1.1, 1.4, 3.2, [150, 140, 150], [128, 118, 130], { peak: 0.6, windows: 0 }); raise(a + 1.3, b, 1.1, 1.4, 3.2, [150, 140, 150], [128, 118, 130], { peak: 0.6, windows: 0 }); raise(a, b - 0.6, 1.6, 0.8, 2.6, [150, 140, 150], found === 'won' ? [120, 230, 130] : [255, 84, 60], { peak: 0.5, windows: 0, light: 0.2 }); }
  }
  const landmark = (id, draw) => { if (state(id) !== 'hidden') draw(...MASSES[placeIn(id).mass].origin); };
  // The street without walls: six doors, two rows, and a lantern on each. Until it is laid, they stand on the raft.
  landmark('large', () => {
    const [x, y] = spotOf('large'), laid = lit('large'), frame = [214, 164, 98], wood = [168, 118, 70];
    const door = (u, v, c, afloat) => { raise(x + u, y + v, 3, 0.7, 0.5, frame, frame, { peak: 0.1, windows: 0, afloat }); raise(x + u, y + v, 2.4, 0.6, 3.4, frame, c, { peak: 0.2, windows: 0, afloat }); raise(x + u, y + v, 0.7, 0.4, afloat ? 4.6 : 0.8, [255, 226, 130], frame, { peak: 0.2, windows: 0, light: 1.1, afloat }); };
    // Albertine may have kept hers on another island: her mat is there all the same.
    const red = lair('large.red');
    if (laid) { flatten(x, y, 7); DOOR_COLOURS.forEach((c, i) => { const [u, v] = [(i % 3 - 1) * 6 - 0.5, i < 3 ? -2.6 : 3.4]; if (i < 5 || red) door(u, v, c); brush(x + u, y + v + 1.1, 0.7, at => set(at, height[at], [220, 96, 70], ROAD)); lamps.push([x + u, y + v, 5, 0.4]); }); }
    else { raise(x - 9, y + 14.6, 17, 3.4, 0.8, [206, 150, 92], wood, { peak: 0, windows: 0, afloat: true }); DOOR_COLOURS.forEach((c, i) => { if (i < 5 || red) door(i * 2.7 - 15.7, 14, c, true); }); lamps.push([x - 9, y + 14, 9, 0.3]); }
    // The sign, once something is written on it. Or beside it.
    if (lair('large')) { raise(x + 2.5, y + 8.6, 3.4, 0.6, 1.8, [255, 250, 236], [250, 240, 216], { peak: 0.2, windows: 0 }); lamps.push([x + 2.5, y + 8.6, 4, 0.3]); }
  });
  landmark('coast', (ox, oy) => { const [x, y] = [ox + 11.5, oy + 66]; raise(x, y, 1.7, 1.7, 5.6, [214, 70, 56], [250, 246, 236], { peak: 1.6, point: true, windows: 0.2 }); lamps.push([x, y - 4, 7, 0.5]); });
  landmark('gold', (ox, oy) => { for (const [x, y] of [[146, 53], [164, 41], [166, 57]]) { raise(ox + x, oy + y, 1.8, 1.8, 3, [168, 92, 52], [250, 238, 212], { peak: 1.4, point: true, windows: 0.1 }); } });
  landmark('moor', (ox, oy) => { for (let k = 0; k < 9; k++) { const turn = k / 9 * Math.PI * 2; raise(ox + 137 + Math.cos(turn) * 4.2, oy + 43 + Math.sin(turn) * 2.9, 0.9, 0.9, 2.4 + rand(k, 1, 212), [218, 212, 226], [158, 150, 172], { peak: 0.2, windows: 0 }); } });
  landmark('hour', (ox, oy) => { raise(ox + 201, oy + 58.6, 3, 2.6, 8, [214, 160, 78], [204, 190, 190], { peak: 3, point: true, windows: 0.4 }); lamps.push([ox + 201, oy + 58, 9, 0.35]); });
  // A needle stuck in the land and its reels; a quill in its inkwell; the candles of the table.
  landmark('quilt', (ox, oy) => {
    for (const [x, y, tall] of [[217, 48, 11], [233, 29, 9], [246, 43, 10]]) { for (let k = 0; k < 5; k++) raise(ox + x + k * 0.16, oy + y, 0.8, 0.7, tall * (0.4 + k * 0.15), [236, 242, 252], [176, 190, 212], { peak: 0.2, windows: 0 }); raise(ox + x + 0.6, oy + y, 0.9, 0.6, tall + 1, [255, 255, 255], [206, 216, 232], { peak: 0.8, point: true, windows: 0 }); }
    for (const [x, y, c] of [[211, 38, [220, 74, 84]], [236, 58, [92, 142, 214]], [229, 34, [240, 184, 84]]]) { raise(ox + x, oy + y, 2.7, 2.2, 3.2, [206, 150, 96], c, { peak: 0.3, windows: 0 }); raise(ox + x, oy + y, 1, 0.9, 3.8, [150, 100, 62], [206, 150, 96], { peak: 0.1, windows: 0 }); }
  });
  landmark('ink', (ox, oy) => {
    for (const [x, y, tall] of [[219, 83, 6], [239, 95, 5]]) { raise(ox + x, oy + y, 4, 3.2, tall * 0.62, [74, 80, 150], [44, 48, 104], { peak: 0.3, windows: 0.1 }); raise(ox + x, oy + y, 1.8, 1.5, tall * 0.9, [16, 16, 40], [176, 178, 200], { peak: 0.1, windows: 0 }); for (let k = 0; k < 6; k++) raise(ox + x + 0.6 + k * 0.55, oy + y - 0.2, 0.5 + Math.sin(k / 5 * Math.PI) * 1.1, 0.6, tall * 0.9 + k * 1.5, [255, 252, 240], [214, 206, 190], { peak: 0.3, windows: 0 }); }
    for (const [x, y] of [[226, 76], [241, 75], [228, 95]]) raise(ox + x, oy + y, 2.2, 1.6, 3, [178, 62, 66], [244, 234, 210], { peak: 0.2, windows: 0 });
  });
  landmark('feast', (ox, oy) => {
    for (const [x, y, tall] of [[260, 29, 9], [280, 16, 11], [284, 33, 8], [272, 13, 7]]) { raise(ox + x, oy + y, 1.7, 1.5, tall, [255, 250, 236], [236, 226, 206], { peak: 0.2, windows: 0 }); raise(ox + x, oy + y, 0.8, 0.7, tall + 1.4, [255, 196, 70], [246, 236, 216], { peak: 1.6, point: true, windows: 0 }); lamps.push([ox + x, oy + y - tall * 0.7, 9, 0.45]); }
    for (const [w, tall, roof] of [[5.4, 2, [240, 120, 140]], [3.8, 3.8, [255, 246, 232]], [2.2, 5.6, [240, 120, 140]]]) raise(ox + 291, oy + 12, w, w * 0.8, tall, roof, [232, 184, 116], { peak: 0.2, windows: 0 });
  });
  // A house on its roof, two flowers that mill, and the doors nobody asked for.
  landmark('mimic', (ox, oy) => {
    const cream = [251, 236, 210], sky = [96, 146, 210], coral = [236, 124, 110], gold = [255, 214, 120];
    for (const [x, y] of [[277, 206], [290, 219]]) raise(ox + x, oy + y, 1.9, 1.5, 3.4, [248, 150, 170], cream, { peak: 2.4, point: true, windows: 0.12 });
    [[270, 212, coral], [275, 219, gold], [289, 207, sky], [297, 217, coral], [283, 224, [110, 196, 160]], [266, 219, sky]].forEach(([x, y, c], i) => { raise(ox + x, oy + y, 1.7, 0.5, 2.6 + i % 3 * 0.7, cream, c, { peak: 0.2, windows: 0 }); });
    lamps.push([ox + 277, oy + 206, 5, 0.25]);
  });
  // The crescent that ran aground, and the ladders of forty years.
  landmark('lune', (ox, oy) => {
    const pale = [250, 240, 206], wood = [196, 146, 98];
    // Both lie on the ground: the moon on its back, each ladder where it fell.
    const lay = (x, y, r, up, colour, shine = 0) => brush(ox + x, oy + y, r, at => { if (matter[at] !== FIRE) set(at, 3 + up, colour, ROCK, shine); });
    for (let i = 0; i <= 60; i++) { const u = i / 60 * 2 - 1, turn = Math.PI / 2 - u * 2.15; lay(303 + Math.cos(turn) * 4.9 + (1 - u * u) * 0.6, 212.6 + Math.sin(turn) * 5, 0.3 + 1.35 * (1 - u * u), 0.3 + 0.5 * (1 - u * u), i % 9 === 4 ? [226, 212, 176] : pale, 0.32); }
    lamps.push([ox + 303, oy + 216, 9, 0.5]);
    for (const [x, y, dx, dy, long] of [[321, 216, 0.12, -0.99, 15], [334, 214, -0.2, -0.98, 12], [309, 200, -0.25, -0.97, 10]]) {
      for (let k = 0; k <= long * 3; k++) for (const s of [-1.4, 1.4]) lay(x + dx * k / 3 - dy * s, y + dy * k / 3 + dx * s, 0.3, 0.2, wood, 0.15);
      for (let k = 1; k < long; k += 2) for (let s = -1.2; s <= 1.2; s += 0.3) lay(x + dx * k - dy * s, y + dy * k + dx * s, 0.28, 0.1, [236, 196, 140], 0.15);
    }
    for (const [x, y] of [[311, 211], [320, 199], [331, 212]]) { raise(ox + x, oy + y, 1.5, 1.2, 2.6, [255, 220, 120], [250, 190, 90], { peak: 1.4, point: true, windows: 0 }); lamps.push([ox + x, oy + y, 5, 0.3]); }
  });
  // The wardrobe, doors ajar; the bed at the end of the corridor; sheets out to dry.
  landmark('cache', (ox, oy) => {
    const wood = [176, 112, 68], dark = [116, 70, 46], linen = [252, 246, 232];
    const [x, y] = [ox + 348, oy + 192]; raise(x, y, 5, 2.2, 7.4, [206, 142, 88], wood, { peak: 0.5, windows: 0 }); raise(x, y + 1.3, 1.5, 0.5, 6.2, [255, 214, 120], [255, 206, 108], { peak: 0, windows: 0 });
    for (const s of [-1, 1]) raise(x + s * 2.7, y + 1.9, 1.1, 1.2, 6.6, [206, 142, 88], dark, { peak: 0.1, windows: 0 }); lamps.push([x, y + 2, 7, 0.45]);
    raise(ox + 333, oy + 197.2, 5.6, 0.6, 3.6, dark, wood, { peak: 0.1, windows: 0 }); raise(ox + 333, oy + 198.4, 5, 1.5, 2.9, linen, linen, { peak: 0.3, windows: 0 }); [[214, 82, 72], [240, 192, 96], [92, 140, 204], [214, 82, 72]].forEach((c, k) => raise(ox + 331.1 + k * 1.27, oy + 200.6, 1.27, 2.6, 2.2, c, c, { peak: 0.1, windows: 0 }));
    [[359, 199, linen], [361.4, 199.4, [244, 178, 168]], [363.8, 199.8, [168, 200, 232]], [350, 220, linen], [352.4, 220.3, [250, 220, 150]]].forEach(([u, v, c]) => { raise(ox + u, oy + v, 1.9, 0.4, 2.7, c, c, { peak: 0, windows: 0 }); });
    for (let k = 0; k < 7; k++) { const turn = k / 7 * Math.PI * 2 + 0.3; lamps.push([ox + 347 + Math.cos(turn) * 14, oy + 201 + Math.sin(turn) * 12, 3, 0.4]); }
  });
  // One brass bed as large as a parish, somebody small in it, and the moon that was left on.
  landmark('murmure', (ox, oy) => {
    const brass = [246, 206, 116], linen = [252, 246, 238], rose = [232, 158, 170], blue = [150, 170, 222];
    raise(ox + 422, oy + 187.5, 7.6, 3.6, 1.8, linen, rose, { peak: 0.2, windows: 0 }); for (let k = 0; k < 4; k++) raise(ox + 419.4 + k * 1.8, oy + 188.2, 1.7, 2, 2.5, k % 2 ? blue : rose, k % 2 ? blue : rose, { peak: 0.6, windows: 0 }); raise(ox + 417.6, oy + 187, 1.6, 2.2, 3, linen, linen, { peak: 0.6, windows: 0 });
    for (const [u, v, tall] of [[417, 185.4, 5.4], [417, 189.6, 5.4], [427, 185.4, 3.6], [427, 189.6, 3.6]]) raise(ox + u, oy + v, 0.7, 0.7, tall, brass, brass, { peak: 0.6, point: true, windows: 0 }); raise(ox + 417, oy + 187.5, 0.5, 4, 4, brass, brass, { peak: 0.1, windows: 0 });
    raise(ox + 429.6, oy + 183.4, 0.7, 0.7, 7.4, linen, linen, { peak: 0.2, windows: 0 }); brush(ox + 429, oy + 183, 1.2, at => set(at, height[at] + 0.6, [255, 238, 176], FIRE, 1.1)); lamps.push([ox + 429, oy + 184, 7, 0.5]);
    raise(ox + 404.8, oy + 197, 2, 1.8, 4.4, blue, rose, { peak: 2, point: true, windows: 0.6 }); [[405, 184, 1.4], [407, 185, 1], [409, 200, 1.4]].forEach(([u, v, r], i) => brush(ox + u, oy + v, r, at => { if (matter[at] !== FIRE) set(at, height[at] + 1.4, [rose, blue, linen][i], GRASS, 0.2); }));
  });
  // The bakery as wide as a village, one brioche still warm, a post with a single arrow, and
  // a waterfall that climbs back where it came from.
  landmark('rebours', (ox, oy) => {
    const crust = [216, 132, 76], dough = [244, 190, 100], cream = [255, 240, 214], red = [206, 76, 70], water = [120, 180, 232];
    raise(ox + 417, oy + 232, 5.4, 3, 3.4, crust, cream, { peak: 1.6, windows: 0.85 }); raise(ox + 413.8, oy + 230.8, 1.1, 1.1, 6.2, [190, 122, 108], [190, 122, 108], { peak: 0.1, windows: 0 }); lamps.push([ox + 417, oy + 234, 7, 0.45]);
    brush(ox + 424.6, oy + 229.4, 2.6, at => set(at, height[at] + 2.6, dough, GRASS)); brush(ox + 424.6, oy + 229, 1.1, at => set(at, height[at] + 1.8, [236, 170, 84], GRASS)); brush(ox + 424.6, oy + 228.8, 0.6, at => set(at, height[at] + 0.6, cream, GRASS));
    raise(ox + 408, oy + 224, 0.5, 0.5, 4.6, [150, 102, 68], [150, 102, 68], { peak: 0.1, windows: 0 }); raise(ox + 406.6, oy + 224.1, 2.6, 0.5, 5.2, red, cream, { peak: 0.1, windows: 0 });
    for (let k = 0; k < 5; k++) raise(ox + 431 + (k % 2) * 0.3, oy + 222 + k * 1.1, 1.6, 1.1, 4.6 - k * 0.7, k % 2 ? water : [196, 224, 248], water, { peak: 0.2, windows: 0 });
    [[412, 238, 1.8, red], [414.4, 238.6, 2.4, crust], [427, 237, 1.8, water], [429.4, 236.4, 2.6, crust]].forEach(([u, v, tall, c]) => raise(ox + u, oy + v, 1.8, 1.4, tall, c, cream, { peak: 0.9, windows: 0.4 }));
  });
  // The bandstand lit at last, a yellow dress on its stand, lanterns, and houses under their sheets.
  landmark('housse', (ox, oy) => {
    const cream = [246, 240, 224], rose = [220, 96, 132], gold = [252, 200, 76], oak = [150, 100, 66];
    raise(ox + 386, oy + 241, 5.6, 3.2, 3.8, rose, cream, { peak: 2.8, point: true, windows: 0.85, glass: gold }); lamps.push([ox + 386, oy + 243, 7, 0.45]);
    brush(ox + 393, oy + 238, 1.6, at => set(at, height[at] + 2.6, gold, GRASS)); brush(ox + 393, oy + 238, 0.9, at => set(at, height[at] + 2, gold, GRASS)); brush(ox + 393, oy + 238, 0.55, at => set(at, height[at] + 1.4, [240, 214, 184], GRASS));
    for (const [u, v, tall, c] of [[378, 236.6, 2.2, cream], [380.8, 235.8, 3, [238, 220, 230]], [395, 244.4, 2.4, cream], [391.6, 246.4, 1.8, [226, 230, 244]]]) raise(ox + u, oy + v, 2.4, 1.8, tall, c, c, { peak: 1.5, windows: 0.3 });
    for (let k = 0; k < 6; k++) { const u = 380.6 + k * 2.2, v = 247 + Math.sin(k * 1.7) * 0.8; raise(ox + u, oy + v, 0.5, 0.5, 2.6, oak, oak, { peak: 0.1, windows: 0 }); brush(ox + u, oy + v, 0.7, at => set(at, height[at] + 0.8, k % 2 ? [255, 176, 112] : [255, 122, 152], FIRE, 1.05)); lamps.push([ox + u, oy + v + 1, 3.5, 0.3]); }
    for (const [u, v, c] of [[376.4, 242.6, [214, 64, 90]], [378.2, 243.8, [150, 40, 90]], [379.6, 242.2, [240, 164, 48]]]) raise(ox + u, oy + v, 1.2, 1.2, 1.8, cream, c, { peak: 0.6, windows: 0 });
  });
  // A podium in the middle of the track, a golden cup on it, a village and strings of bunting.
  landmark('bravo', (ox, oy) => {
    const cream = [251, 236, 204], red = [200, 80, 56], gold = [252, 200, 76], oak = [150, 100, 66], blue = [70, 120, 184], green = [90, 138, 68];
    for (const [du, high, c] of [[-3.4, 0.9, [220, 224, 230]], [0, 1.4, gold], [3.4, 0.6, [196, 130, 80]]]) raise(ox + 307 + du, oy + 249, 3, 2.2, high, c, c, { peak: 0.1, windows: 0 });
    raise(ox + 307, oy + 248.6, 0.6, 0.8, 0.7, gold, gold, { peak: 0.1, windows: 0 }); raise(ox + 307, oy + 248.6, 1.8, 1.2, 0.9, [255, 228, 130], gold, { peak: 0.3, windows: 0 });
    lamps.push([ox + 307, oy + 249, 8, 0.45]);
    raise(ox + 298.5, oy + 243.5, 3.4, 2.4, 2.2, cream, red, { peak: 1.6, windows: 0.9, glass: gold });
    // Pennants along the far side of the track.
    for (let k = 0; k < 6; k++) raise(ox + 299 + k * 3, oy + 242.5 + Math.sin(k * 2.1) * 0.6, 0.9, 0.7, 0.5, [red, gold, blue, green][k % 4], oak, { peak: 1.3, point: true, windows: 0 });
  });
  // The great shell on its hill, the walnut tree in its mattress, a house with whole windows, two egg stalls.
  landmark('coque', (ox, oy) => {
    const cream = [248, 236, 212], white = [253, 250, 242], teal = [84, 140, 140], mustard = [220, 166, 66], oak = [150, 104, 68], gold = [255, 208, 96], leaf = [124, 150, 72], brick = [194, 92, 72];
    brush(ox + 208, oy + 236, 2.8, at => set(at, Math.max(height[at], 7), cream, ROCK)); brush(ox + 208, oy + 235.2, 1.8, at => set(at, Math.max(height[at], 8.8), white, ROCK));
    for (let k = -2; k <= 2; k++) brush(ox + 208 + k * 0.7, oy + 236.6 + (k & 1) * 0.6, 0.45, at => set(at, height[at], oak, ROCK));
    raise(ox + 218.5, oy + 242, 1.4, 1.2, 3, white, teal, { peak: 0.2, windows: 0 });
    for (const [u, v] of [[218.5, 240.6], [216.8, 241.6], [220.2, 241.6]]) brush(ox + u, oy + v, 1.5, at => set(at, Math.max(height[at], 4.4), leaf, GRASS));
    raise(ox + 224, oy + 245, 3.4, 2.4, 2.4, cream, mustard, { peak: 1.6, windows: 0.9, glass: gold });
    for (const [u, v, c] of [[212.5, 248.5, teal], [218, 251.5, brick]]) raise(ox + u, oy + v, 2.2, 1.2, 1.1, oak, c, { peak: 0.6, windows: 0 });
    lamps.push([ox + 224, oy + 246.6, 7, 0.4]);
  });
  // The great slate on its hill, a school under blue slates, a snowman and a wall of posters.
  landmark('craie', (ox, oy) => {
    const frame = [180, 128, 80], slate = [52, 76, 84], chalk = [246, 246, 236], snow = [244, 248, 255], stone = [224, 216, 198], blue = [74, 100, 112], red = [206, 78, 66], gold = [255, 208, 96];
    brush(ox + 111, oy + 238, 2.8, at => set(at, Math.max(height[at], 4), stone, ROCK));
    for (const s of [-1, 1]) raise(ox + 111 + s * 2.6, oy + 237, 0.6, 0.6, 5.4, frame, frame, { peak: 0.1, windows: 0 });
    for (let k = -2; k <= 2; k++) raise(ox + 111 + k * 0.95, oy + 236.8, 1, 0.5, 4.6, slate, slate, { peak: 0, windows: 0 });
    for (let k = -2; k <= 2; k++) brush(ox + 111 + k * 0.95, oy + 237.4 + (k & 1) * 0.5, 0.42, at => set(at, Math.max(height[at], 6.4), chalk, ROCK));
    raise(ox + 137, oy + 250, 3.6, 2.4, 2.6, stone, blue, { peak: 1.6, windows: 0.9, glass: gold });
    for (const [r, h] of [[1.3, 2.2], [0.9, 3.6], [0.6, 4.6]]) brush(ox + 122, oy + 257, r, at => set(at, Math.max(height[at], h), snow, ROCK));
    brush(ox + 122, oy + 258, 0.5, at => set(at, Math.max(height[at], 3.6), red, ROCK));
    for (let k = 0; k < 4; k++) raise(ox + 127 + k * 1.3, oy + 236.5, 1.2, 0.6, 2.6, [red, chalk, [86, 134, 210], [240, 190, 70]][k], stone, { peak: 0, windows: 0 });
    lamps.push([ox + 111, oy + 238.8, 8, 0.5]);
  });
  // A great cheval glass turned to the road, a market stall, a balance, and a white house.
  landmark('franc', (ox, oy) => {
    const gold = [246, 198, 86], glass = [196, 232, 255], white = [250, 248, 240], red = [204, 66, 60], oak = [150, 104, 68], stone = [230, 224, 212], glow = [255, 214, 110];
    brush(ox + 75, oy + 251, 2.6, at => set(at, Math.max(height[at], 4), stone, ROCK));
    for (const s of [-1, 1]) raise(ox + 75 + s * 2.4, oy + 250, 0.6, 0.6, 5.6, oak, gold, { peak: 0.4, windows: 0 });
    for (let k = -1; k <= 1; k++) raise(ox + 75 + k * 1.1, oy + 250, 1.1, 0.5, k ? 6 : 7.4, glass, gold, { peak: 0.2, windows: 0 });
    lamps.push([ox + 75, oy + 251.6, 8, 0.5]);
    raise(ox + 89, oy + 254, 3.6, 2.4, 2.6, white, red, { peak: 1.6, windows: 0.9, glass: glow });
    for (let k = 0; k < 4; k++) raise(ox + 80 + k * 1.2, oy + 256, 1.1, 0.8, 2.2, oak, k % 2 ? white : red, { peak: 0.5, windows: 0 });
    raise(ox + 99, oy + 254, 0.5, 0.5, 4.8, gold, gold, { peak: 0.2, windows: 0 });
    for (let k = -2; k <= 2; k++) brush(ox + 99 + k * 0.9, oy + 253.4, 0.45, at => set(at, Math.max(height[at], 5.4), gold, ROCK));
    for (const s of [-1, 1]) brush(ox + 99 + s * 2, oy + 254.2, 0.9, at => set(at, Math.max(height[at], 3.4), glow, ROCK));
  });
  // A great bell with nothing cast on it, a town hall with closed shutters, washing on its lines.
  landmark('appel', (ox, oy) => {
    const gold = [236, 196, 104], white = [250, 248, 252], lilac = [150, 126, 190], oak = [132, 98, 72], stone = [224, 218, 230], glow = [255, 222, 140];
    brush(ox + 41, oy + 246, 2.6, at => set(at, Math.max(height[at], 4), stone, ROCK));
    for (const s of [-1, 1]) raise(ox + 41 + s * 2.6, oy + 245, 0.6, 0.6, 6.4, oak, oak, { peak: 0.3, windows: 0 });
    raise(ox + 41, oy + 245, 5.6, 0.6, 7, oak, oak, { peak: 0.2, windows: 0 });
    raise(ox + 41, oy + 246, 3, 2, 4.6, gold, gold, { peak: 1.4, windows: 0 });
    brush(ox + 41, oy + 247.4, 1.9, at => set(at, Math.max(height[at], 2.6), gold, ROCK));
    lamps.push([ox + 41, oy + 248, 8, 0.5]);
    raise(ox + 53, oy + 250, 5, 2.6, 3.4, white, lilac, { peak: 1.8, windows: 0.9, glass: lilac });
    raise(ox + 53, oy + 249, 1.2, 1.2, 6.4, white, lilac, { peak: 1.4, windows: 0 });
    for (const s of [-1, 1]) raise(ox + 48 + s * 4, oy + 238, 0.5, 0.5, 3.6, oak, oak, { peak: 0.2, windows: 0 });
    for (let k = -3; k <= 3; k++) brush(ox + 48 + k * 1.15, oy + 238.6, 0.55, at => set(at, Math.max(height[at], k % 2 ? 3.6 : 3.1), k % 2 ? white : glow, ROCK));
  });
  // The great door on the coast with light behind it, three lone doors, a house, washing on a line.
  landmark('seuil', (ox, oy) => {
    const white = [253, 250, 242], stone = [232, 224, 204], blue = [70, 116, 190], red = [198, 82, 66], light = [255, 224, 140], oak = [150, 104, 68], gold = [255, 208, 96];
    brush(ox + 160, oy + 238, 2.6, at => set(at, Math.max(height[at], 4), stone, ROCK));
    for (const s of [-1, 1]) { raise(ox + 160 + s * 2.2, oy + 237, 0.9, 0.7, 4.6, stone, white, { peak: 0.2, windows: 0 }); raise(ox + 160 + s * 0.8, oy + 237.6, 1.3, 0.6, 3.8, blue, blue, { peak: 0.1, windows: 0 }); }
    brush(ox + 160, oy + 237.4, 0.6, at => set(at, Math.max(height[at], 7.4), light, ROCK));
    for (const [u, v, c] of [[152, 249, red], [167, 258, blue], [176, 236, red]]) raise(ox + u, oy + v, 1.1, 0.7, 2.6, c, white, { peak: 0.2, windows: 0 });
    raise(ox + 176, oy + 250, 3.4, 2.4, 2.4, white, blue, { peak: 1.6, windows: 0.9, glass: gold });
    for (const u of [167.5, 172]) raise(ox + u, oy + 252.5, 0.5, 0.5, 2, oak, oak, { peak: 0, windows: 0 });
    for (let k = 0; k < 4; k++) brush(ox + 168.3 + k * 1.1, oy + 251.6, 0.55, at => set(at, Math.max(height[at], 4.6), k % 2 ? white : red, ROCK));
    lamps.push([ox + 160, oy + 238.4, 8, 0.5]);
  });
  // The signpost whose arms all point one way, two weathercocks, a house with green shutters, a table for two.
  landmark('accord', (ox, oy) => {
    const cream = [246, 226, 196], terra = [196, 98, 76], sage = [106, 148, 96], oak = [150, 100, 66], iron = [96, 76, 72], gold = [252, 200, 76], white = [248, 244, 232];
    raise(ox + 268, oy + 240, 0.7, 0.7, 4.6, oak, oak, { peak: 0.2, windows: 0 });
    for (let k = 0; k < 3; k++) brush(ox + 269.2, oy + 240 - k * 0.01, 1.3 - k * 0.2, at => set(at, Math.max(height[at], 2 + k * 1.1), k === 1 ? cream : terra, ROCK));
    lamps.push([ox + 268, oy + 241, 7, 0.4]);
    raise(ox + 262.5, oy + 244.5, 3.4, 2.4, 2.4, cream, terra, { peak: 1.6, windows: 0.9, glass: gold });
    for (const s of [-1, 1]) raise(ox + 262.5 + s * 1.5, oy + 245.8, 0.6, 0.4, 1.6, sage, sage, { peak: 0.1, windows: 0 });
    for (const [u, v] of [[273.5, 244], [264, 234.5]]) { raise(ox + u, oy + v, 0.35, 0.35, 3, iron, iron, { peak: 0.1, windows: 0 }); brush(ox + u + 0.4, oy + v, 0.8, at => set(at, height[at] + 0.9, gold, ROCK)); }
    raise(ox + 274, oy + 236.5, 2.6, 1.6, 0.8, white, terra, { peak: 0.1, windows: 0 }); for (const s of [-1, 1]) raise(ox + 274 + s * 2.2, oy + 236.5, 0.7, 0.9, 1.3, oak, oak, { peak: 0.1, windows: 0 });
  });
  // The school with no pupils, the great slate, a globe, and labels as far as one can read.
  landmark('savoir', (ox, oy) => {
    const cream = [251, 236, 204], blue = [70, 104, 168], gold = [252, 200, 76], slate = [52, 90, 74], oak = [150, 100, 66], white = [248, 244, 230];
    raise(ox + 344, oy + 240, 5.6, 3.2, 3.6, cream, blue, { peak: 2.4, windows: 0.9, glass: gold }); lamps.push([ox + 344, oy + 242, 7, 0.45]);
    for (let k = 0; k < 5; k++) raise(ox + 350.5 + k * 1.5, oy + 231.4, 1.6, 0.8, 3.4, slate, slate, { peak: 0.1, windows: 0 });
    for (const u of [349.6, 357.6]) raise(ox + u, oy + 231.4, 0.6, 0.9, 4, oak, oak, { peak: 0.1, windows: 0 });
    raise(ox + 337, oy + 236.6, 0.7, 0.7, 2.6, oak, oak, { peak: 0.1, windows: 0 }); brush(ox + 337, oy + 236.6, 1.5, at => set(at, height[at] + 2.4, [92, 164, 204], ROCK));
    for (let k = 0; k < 6; k++) { const u = 339 + k * 2.4, v = 248 + Math.sin(k * 1.9) * 0.9; raise(ox + u, oy + v, 0.4, 0.4, 2.2, oak, oak, { peak: 0.1, windows: 0 }); brush(ox + u, oy + v, 0.8, at => set(at, height[at] + 0.8, k % 2 ? white : [242, 202, 112], GRASS)); }
  });
  // The 8.12, nine coaches and all its steam; the clock, and the luggage of those who come along.
  landmark('quai', (ox, oy) => {
    const slate = [66, 88, 128], cream = [240, 228, 200], red = [204, 70, 58], iron = [46, 54, 68], brass = [248, 206, 110];
    for (let k = 0; k < 4; k++) raise(ox + 379.5 + k * 3.3, oy + 208, 2.9, 1.5, 2.3, slate, k % 2 ? cream : red, { peak: 0.3, windows: 0.95 });
    raise(ox + 392.6, oy + 208, 2.6, 1.4, 2.1, iron, iron, { peak: 0.2, windows: 0 }); raise(ox + 395.4, oy + 208, 2.4, 1.3, 1.7, iron, red, { peak: 0.2, windows: 0 }); raise(ox + 396.3, oy + 208, 0.6, 0.6, 3.6, brass, iron, { peak: 0.1, windows: 0 }); lamps.push([ox + 397, oy + 209, 6, 0.5]);
    [[395.4, 204.6, 1.1], [393.6, 202.9, 1.4], [391.2, 201.7, 1.7]].forEach(([u, v, r]) => brush(ox + u, oy + v, r, at => { if (matter[at] !== FIRE) set(at, 5, [246, 242, 240], SNOW, 0.3); }));
    raise(ox + 367, oy + 200.5, 1.6, 1.4, 6, slate, cream, { peak: 1.8, point: true, windows: 0 }); brush(ox + 367, oy + 201.3, 0.6, at => set(at, height[at] + 0.4, [255, 236, 170], FIRE, 1.1)); lamps.push([ox + 367, oy + 202, 5, 0.4]);
    [[365, 212, 2.2, [176, 108, 66]], [367.4, 212.6, 1.7, slate], [366.2, 212.2, 3.4, red], [387, 199, 2, [176, 108, 66]], [389, 199.5, 2.8, [122, 146, 90]]].forEach(([u, v, tall, c]) => raise(ox + u, oy + v, 1.8, 0.9, tall, c, c, { peak: 0.1, windows: 0 }));
  });
  landmark('citadel', () => { const [x, y] = spotOf('citadel'), stone = [132, 124, 150], roof = [86, 76, 118]; flatten(x, y, 6); raise(x, y - 0.8, 4.4, 2.6, 4.2, roof, stone, { peak: 2.2, windows: 0.3 }); for (const [u, v, t] of [[-3.4, -1.6, 5.4], [3.4, -1.6, 5.4], [-3.4, 1.8, 3.8], [3.4, 1.8, 3.8], [0, -2, 7.6]]) raise(x + u, y + v, 1.6, 1.6, t, roof, stone, { peak: 2, point: true, windows: 0.4 }); raise(x, y + 1.9, 5.4, 0.8, 1.8, stone, [104, 96, 122], { peak: 0, windows: 0 }); });
  landmark('outlands', () => { const [x, y] = spotOf('outlands'); flatten(x, y, 5); raise(x - 1.6, y - 0.6, 4.2, 2.4, 2.2, [206, 112, 62], [236, 206, 150], { windows: 0.8 }); raise(x + 2.3, y + 0.4, 2.2, 2, 1.5, [186, 98, 58], [226, 196, 144], { windows: 0.8 }); lamps.push([x, y, 9, 0.4]); });
  landmark('crossroads', () => { const [x, y] = spotOf('crossroads'); flatten(x, y, 4.5); raise(x, y - 0.5, 1.3, 1.1, 4, [226, 220, 208], [176, 168, 160], { peak: 0.7, point: true, windows: 0 }); brush(x, y + 1.2, 0.8, at => set(at, height[at] + 0.6, [255, 190, 84], FIRE, 1.2)); lamps.push([x, y, 9, 0.4]); });

  // The throne of the demon king, all horns and red windows.
  {
    const night = [44, 34, 58], stone = [58, 44, 72], crimson = [255, 60, 70], tower = (u, v, w, tall, peak) => raise(CX + u, CY + v, w, w, tall, night, stone, { peak, point: true, windows: 0.4, glass: crimson });
    // The throne stands alone on its rock: a stair of walls, then towers, then the horns.
    const base = 6; brush(CX, CY, 10.5, (at, part) => { const k = 1 - step(0.75, 1, part); if (matter[at] !== FIRE) { height[at] += (base - height[at]) * k; if (k > 0.5) { red[at] = 66; green[at] = 48; blue[at] = 80; matter[at] = ROCK; } } else height[at] += (base - height[at]) * k; });
    for (const [u, v, w, d, tall] of [[0, -4.4, 15, 1.2, 4.6], [-7.6, -0.4, 1.4, 8, 3.6], [7.6, -0.4, 1.4, 8, 3.6]]) raise(CX + u, CY + v, w, d, tall, night, stone, { peak: 0.3, windows: 0.12, glass: crimson });
    for (const [u, v, w, tall, peak] of [[-7.6, -4.4, 2.6, 8, 5], [7.6, -4.4, 2.6, 8, 5], [-4, -3, 2.8, 11, 5], [4, -3, 2.8, 11, 5], [0, -2.4, 5, 14, 5]]) tower(u, v, w, tall, peak);
    // Two horns above the keep, leaning apart.
    for (const way of [-1, 1]) for (let k = 0; k < 6; k++) raise(CX + way * (1.6 + k * 0.42), CY - 2.2, 0.9 - k * 0.08, 0.8, 17 + k * 1.15, [150, 120, 150], [96, 72, 108], { peak: 0.6, windows: 0 });
    for (const [u, v, w, tall, peak] of [[-7.6, 3.6, 2.2, 5.5, 4], [7.6, 3.6, 2.2, 5.5, 4]]) tower(u, v, w, tall, peak);
    raise(CX, CY + 3.8, 13, 1.2, 3, night, stone, { peak: 0.3, windows: 0.1, glass: crimson });
    raise(CX, CY + 4.5, 2.6, 0.8, 3.4, night, crimson, { peak: 1.4, windows: 0 });
    // The road of embers before the gate.
    brush(CX, CY + 7, 1.5, at => set(at, Math.max(1, height[at]), [255, 74, 66], FIRE, 1.05));
  }
  // What lives and sails on the sea.
  const float = (x, y, radius, tall, colour, flat = 1) => { if (index(x, y) >= 0) brush(x, y, radius, (at, part) => { const bulge = tall * Math.sqrt(1 - part * part * flat); if (bulge > height[at]) { set(at, bulge, colour.map(c => c * (0.8 + 0.3 * (1 - part))), GEM); } }, true); };
  for (const [x, y] of SHIPS) {
    for (let t = -1; t <= 1; t += 0.12) float(x + t * 3.4, y, 0.95 * (1.1 - t * t * 0.7), 1.3 + Math.abs(t) ** 3 * 1.6, [142, 92, 56], 0.3);
    for (const [u, w, tall] of [[-1.5, 1.9, 4.4], [0.7, 2.3, 5.6]]) raise(x + u, y, w, 0.5, tall, [250, 242, 222], [246, 236, 212], { peak: 0, windows: 0, afloat: true });
    raise(x + 0.7, y, 0.7, 0.4, 6.6, [220, 70, 56], [220, 70, 56], { peak: 0, windows: 0, afloat: true });
  }
  { const [x, y] = SERPENT; for (const [u, radius, tall] of [[-7, 1, 1.4], [-3.6, 1.7, 3], [0.6, 2, 3.8], [5, 1.8, 3.2]]) float(x + u, y, radius, tall, [58, 168, 146]); raise(x + 8.6, y, 1.3, 1.2, 5.4, [82, 196, 164], [58, 168, 146], { peak: 0.6, windows: 0, afloat: true }); raise(x + 9.6, y + 0.2, 2.2, 1, 5, [96, 210, 176], [70, 182, 156], { peak: 0.5, windows: 0, afloat: true }); }
  // Arms rise from the black water around the cursed island.
  for (const [u, v, tall] of [[-27, 9, 6], [-22, 14, 4], [25, 12, 6.5], [29, 5, 4], [-25, -12, 5]]) { raise(CX + u, CY + v, 1.5, 1.4, tall, [168, 78, 150], [112, 48, 112], { peak: 1.4, point: true, windows: 0, afloat: true }); raise(CX + u + Math.sign(u) * -1.3, CY + v + 0.2, 1.1, 1, tall * 0.55, [168, 78, 150], [96, 40, 100], { peak: 0.8, point: true, windows: 0, afloat: true }); }
  // Hulls lie on the sands of the island of wrecks.
  { const [x, y] = ISLES.wrecks.origin; for (const [u, v, turn] of [[-4, 2, 0.3], [6, 3, -0.4], [-11, 5, 0.1], [2, -3, 0.5]]) for (let t = -1; t <= 1; t += 0.1) { const bx = x + u + t * 3.2, by = y + v + t * 3.2 * turn * 0.5, rib = Math.round(t * 10) % 3 === 0; for (const edge of [-0.8, 0.8]) raise(bx, by + edge * (1 - t * t), 0.5, 0.5, rib ? 2.6 : 1.2, [120, 82, 54], [92, 62, 44], { peak: 0, windows: 0 }); } }

  // Light from the north-west, low enough to throw long shadows eastward.
  const lampMap = new Float32Array(size);
  for (const [x, y, radius, power] of lamps) for (let v = -radius; v <= radius; v += dy) for (let u = -radius; u <= radius; u += dx) { const part = Math.sqrt(u * u + v * v) / radius, at = index(x + u, y + v); if (part < 1 && at >= 0) lampMap[at] = Math.max(lampMap[at], power * (1 - part) ** 2); }
  const shade = new Float32Array(size);
  for (let j = 0; j < H; j++) { let sun = -9; for (let i = 0; i < W; i++) {
    const at = j * W + i, h = height[at], east = height[i < W - 1 ? at + 1 : at], west = height[i ? at - 1 : at], south = height[j < H - 1 ? at + W : at], north = height[j ? at - W : at];
    sun -= dx * 0.62; const hidden = clamp((sun - h) / 1.2); if (h > sun) sun = h;
    const sx = (east - west) / (dx * 2), sy = (south - north) / (dy * 2), light = (0.7 + sx * 0.62 - sy * 0.2) / Math.sqrt(1 + sx * sx + sy * sy);
    shade[at] = 0.34 + clamp(light, 0, 1.2) * 0.94 * (1 - hidden * 0.55);
  } }

  // Seen from the south: columns are painted from the front to the back.
  const PH = rows * 3, up = 1.75 / (scale * 3), above = row0 * 3, view = new Float32Array(W * PH * 3), kinds = new Uint8Array(W * PH).fill(255);
  for (let i = 0; i < W; i++) {
    let limit = PH;
    for (let j = H - 1; j >= 0; j--) {
      const at = j * W + i, top = Math.max(0, Math.round(((j0 + j) * dy - height[at] * 0.95) / up) - above);
      if (top >= limit) continue;
      const own = owner[at], far = own < FIRST_ISLE && states[own] === 'known' && matter[at] !== CLOUD, wall = side[at], light = Math.max(shade[at], glow[at]) , warm = lampMap[at];
      for (let row = top; row < limit; row++) {
        const deep = (row - top) * up, below = wall && deep > 0.5, spot = (row * W + i) * 3;
        let r = below ? (wall >> 16) & 255 : red[at], g = below ? (wall >> 8) & 255 : green[at], b = below ? wall & 255 : blue[at];
        const bright = below && r === 255, k = (bright ? 1.15 : light * (below ? 0.86 : 1 - Math.min(0.3, deep * 0.08)));
        r *= k + warm * 0.75; g *= k + warm * 0.46; b *= k + warm * 0.12;
        if (far) { const grey = r * 0.32 + g * 0.54 + b * 0.14; r = (grey * 0.55 + r * 0.45) * 0.84; g = (grey * 0.55 + g * 0.45) * 0.84; b = (grey * 0.55 + b * 0.45) * 0.9; }
        view[spot] = r; view[spot + 1] = g; view[spot + 2] = b; kinds[row * W + i] = matter[at];
      }
      limit = top;
    }
  }

  // From six samples to one character, its ink and the shade behind it.
  const across = part.cols, down = part.rows, glyphs = new Uint8Array(across * down).fill(32), inks = new Uint32Array(across * down), backs = new Uint32Array(across * down);
  for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
    const row = y + north, col = x + west;
    let r = 0, g = 0, b = 0, kind = 0, best = -1, left = 0, right = 0;
    for (let v = 0; v < 3; v++) for (let u = 0; u < 2; u++) {
      const at = (row * 3 + v) * W + col * 2 + u, spot = at * 3, l = view[spot] * 0.3 + view[spot + 1] * 0.56 + view[spot + 2] * 0.14;
      if (u) right += l; else left += l;
      r += view[spot]; g += view[spot + 1]; b += view[spot + 2]; if (l > best && kinds[at] !== 255) { best = l; kind = kinds[at]; }
    }
    r /= 6; g /= 6; b /= 6;
    const mean = (left + right) / 6, ramp = RAMPS[kind], [strong, behind] = INKS[kind], chance = rand(col0 + col, row0 + row, 220);
    let char = ramp[Math.min(ramp.length - 1, Math.floor(clamp((mean / 235) ** 0.8 * 0.86 + (chance - 0.5) * 0.34, 0, 0.999) * ramp.length))];
    // Ridges are drawn with strokes that lean the way they fall.
    if ((kind === ROCK || kind === SNOW) && Math.abs(left - right) > 3 * Math.max(24, mean * 0.26)) char = left > right ? '\\' : '/';
    const at = y * across + x, gain = Math.min(strong * (0.86 + rand(row0 + row, col0 + col, 221) * 0.28), 262 / Math.max(r, g, b, 1));
    glyphs[at] = char.charCodeAt(0); inks[at] = pack([r * gain, g * gain, b * gain]) & 0xffffff; backs[at] = pack([r * behind, g * behind, b * behind]) & 0xffffff;
  }
  return { cols: across, rows: down, glyphs, inks, backs };
}
// Where a point of the ground is seen on the map, between 0 and 1.
export const onMap = ([x, y]) => [x / MAP_WIDTH, y / MAP_HEIGHT];
