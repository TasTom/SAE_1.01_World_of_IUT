// The country of hide and seek: wardrobes out of doors, boxes with eyeholes, sheets on a
// line, forts of blankets lit from inside, a bed one could live under. Same rules as THINGS
// in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, STONE = { cls: CLS.STONE }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW };
const LIT = { cls: CLS.EMISSIVE, flat: true }, LAMP = { tint: [1, 0.84, 0.46, 1] }, DARK = { tint: [0.1, 0.07, 0.09, 1] }, EYE = { tint: [1, 0.95, 0.7, 1] };
const hue = (...c) => ({ tint: [...c, 1] });
const WRAP = [[0.9, 0.3, 0.32], [0.3, 0.56, 0.86], [0.96, 0.76, 0.3], [0.38, 0.7, 0.44], [0.86, 0.5, 0.78]], CARD = [0.82, 0.62, 0.4];

export const HIDEOUTS = {
  // An oak wardrobe in the middle of a meadow, one door ajar. Everybody has already looked in it.
  wardrobe: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.9, d = 1.1, high = tall * 0.86, ajar = roll(1) < 0.6, own = 0.9 + roll(2) * 0.22;
    for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) put('rockC', s * w * 0.42, 0, z, [0.32, 0.3, 0.3], tint('wood', 0.7), WOOD);
    put('block', 0, 0.2, 0, [w, 0.26, d], tint('wood', 0.8 * own), WOOD); put('block', 0, 0.4, -0.36, [w * 0.96, high - 0.4, 0.2], tint('wood', 0.5), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.46, 0.4, 0, [w * 0.09, high - 0.4, d * 0.92], tint('wood', 1.02 * own), WOOD);
    put('block', -w * 0.23, 0.44, d * 0.42, [w * 0.44, high - 0.5, 0.13], tint('wood', 1.2 * own), WOOD);
    for (const y of [0.18, 0.58]) put('block', -w * 0.23, high * y + 0.1, d * 0.5, [w * 0.3, high * 0.27, 0.07], tint('wood', 0.94 * own), WOOD);
    if (ajar) { // Coats, and between two of them a line of light.
      put('block', w * 0.23, 0.44, 0.1, [w * 0.42, high - 0.5, 0.1], DARK, CLOTH); for (let i = 0; i < 3; i++) put('block', w * (0.09 + i * 0.14), high * 0.24, 0.22, [w * 0.13, high * 0.6, 0.18], tint(['cloth1', 'cloth4', 'cloth3'][i], 0.95), CLOTH);
      put('block', w * 0.53, 0.44, d * 0.72, [0.13, high - 0.5, d * 0.62], tint('wood', 1.3 * own), WOOD); put('rockC', w * 0.16, high * 0.34, 0.34, [0.16, 0.18, 0.1], EYE, LIT); put('rockC', w * 0.3, high * 0.34, 0.34, [0.16, 0.18, 0.1], EYE, LIT); light(high * 0.4, [1.4, 1.05, 0.5], 3.4);
    } else { put('block', w * 0.23, 0.44, d * 0.42, [w * 0.44, high - 0.5, 0.13], tint('wood', 1.12 * own), WOOD); for (const y of [0.18, 0.58]) put('block', w * 0.23, high * y + 0.1, d * 0.5, [w * 0.3, high * 0.27, 0.07], tint('wood', 0.88 * own), WOOD); put('rockC', w * 0.05, high * 0.48, d * 0.56, [0.16, 0.18, 0.12], tint('metal', 1.3), METAL); }
    put('rockC', -w * 0.05, high * 0.48, d * 0.56, [0.16, 0.18, 0.12], tint('metal', 1.3), METAL); put('block', 0, high - 0.08, 0.04, [w * 1.12, 0.24, d * 1.14], tint('wood', 1.12 * own), WOOD); for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; put('rockC', u * w * 0.4, high + 0.1, 0.1, [w * 0.27, tall * 0.13 * (1.3 - Math.abs(u) * 0.7), 0.4], tint('wood', 0.94 + (i % 2) * 0.12), WOOD); }
    if (roll(3) < 0.5) { put('block', w * 0.2, high + 0.12, -0.2, [w * 0.4, 0.42, 0.5], tint('cloth4', 0.8), CLOTH); put('block', w * 0.2, high + 0.24, 0.08, [w * 0.42, 0.09, 0.06], tint('metal', 1.1), METAL); }
  },
  // Cardboard. A hole for the left eye, a hole for the right one, and complete confidence.
  cartons: ({ wide, tall }, { put, light, roll }) => {
    const box = (x, y, z, w, h, d, v, seen) => {
      put('block', x, y, z, [w, h, d], hue(...CARD.map(c => c * v)), WOOD); put('block', x, y + h * 0.97, z, [w * 0.2, 0.05, d * 1.02], hue(0.95, 0.86, 0.62), SOFT); put('block', x, y + h * 0.7, z + d * 0.51, [w * 0.2, h * 0.28, 0.04], hue(0.95, 0.86, 0.62), SOFT);
      for (const s of [-1, 1]) put('block', x + s * w * 0.62, y + h * 0.88, z, [w * 0.3, 0.07, d * 0.9], hue(...CARD.map(c => c * v * 1.16)), WOOD);
      if (seen) for (const s of [-1, 1]) { put('block', x + s * w * 0.19, y + h * 0.42, z + d * 0.51, [w * 0.19, h * 0.17, 0.05], DARK, CLOTH); put('rockC', x + s * w * 0.19, y + h * 0.45, z + d * 0.54, [w * 0.1, h * 0.11, 0.05], EYE, LIT); }
      else if (roll(x + y + 9) < 0.7) { put('block', x + w * 0.22, y + h * 0.16, z + d * 0.51, [w * 0.24, h * 0.26, 0.04], hue(0.7, 0.24, 0.2), SOFT); }
    };
    const big = tall * 0.56, watched = roll(1) < 0.45; box(-wide * 0.16, 0, 0, wide * 0.56, big, 1, 1, watched); box(wide * 0.3, 0, 0.16, wide * 0.36, big * 0.66, 0.8, 0.84, false); box(-wide * 0.1 + roll(2) * 0.2, big, -0.05, wide * 0.4, tall * 0.38, 0.76, 1.12, !watched && roll(4) < 0.4);
    if (watched) light(big * 0.6, [1.2, 0.95, 0.5], 2.6);
  },
  // The washing. One of the sheets has feet.
  sheetline: ({ wide, tall }, { put, tint, light, roll }) => {
    const x = wide * 0.48, high = tall * 0.92, n = 3, feet = Math.floor(roll(1) * 4);
    for (const s of [-1, 1]) { put('pillar', s * x, 0, 0, [0.18, tall, 0.18], tint('wood', 0.95), WOOD); put('block', s * x, high - 0.04, 0, [0.15, 0.15, 0.8], tint('wood', 1.1), WOOD); put('rockC', s * x, 0, 0, [0.44, 0.22, 0.4], tint('rock', 1), STONE); }
    put('block', 0, high, 0, [x * 2, 0.06, 0.06], tint('thread', 0.9), CLOTH);
    for (let i = 0; i < n; i++) { const w = x * 2 / n * 0.9, cx = (i - 1) * x * 2 / n, long = high * (0.66 + roll(i + 3) * 0.2), base = [[0.96, 0.96, 1], [0.6, 0.76, 0.96], [1, 0.84, 0.66], [0.96, 0.96, 1]][(i + feet) % 4];
      for (let k = 0; k < 4; k++) put('block', cx + (k - 1.5) * w * 0.25, high - long + (k % 2) * 0.08, (k % 2) * 0.12 - 0.04, [w * 0.27, long, 0.1], hue(...base.map(c => c * (0.88 + (k % 2) * 0.16))), SOFT);
      for (const s of [-1, 1]) put('block', cx + s * w * 0.4, high - 0.08, 0.08, [0.09, 0.24, 0.1], tint('cloth4', 1), WOOD);
      if (i === feet) { for (const s of [-1, 1]) { put('rockC', cx + s * w * 0.18, 0, 0.2, [0.32, 0.2, 0.46], tint('cloth4', 1.05), CLOTH); put('pillar', cx + s * w * 0.18, 0.12, 0, [0.14, Math.max(0.2, high - long), 0.14], hue(0.95, 0.76, 0.6), SOFT); put('rockC', cx + s * w * 0.16, high - long * 0.4, 0.16, [0.2, 0.24, 0.08], DARK, CLOTH); } light(high * 0.5, [0.8, 0.85, 1.1], 2.4); } }
  },
  // A lantern of the search, planted where somebody turned back, thirty-four winters ago.
  searchlamp: ({ tall }, { put, tint, light, roll }) => {
    put('rockC', 0, 0, 0, [0.7, 0.3, 0.6], tint('rock', 1), STONE); for (let i = 0; i < 4; i++) put('pillar', Math.sin(i * 1.4) * 0.05, tall * i * 0.21, 0, [0.2, tall * 0.23, 0.2], tint('wood', 0.86 + (i % 2) * 0.16), WOOD);
    put('block', 0.3, tall * 0.8, 0, [0.86, 0.14, 0.14], tint('wood', 1.1), WOOD); put('block', 0.6, tall * 0.68, 0, [0.05, tall * 0.13, 0.05], tint('metal', 0.9), METAL);
    const y = tall * 0.5, h = tall * 0.17; put('pillar', 0.6, y - 0.08, 0, [0.52, 0.12, 0.52], tint('metal', 0.95), METAL); put('rockC', 0.6, y, 0, [0.46, h, 0.46], LAMP, LIT); for (const s of [-1, 1]) put('block', 0.6 + s * 0.22, y, 0.1, [0.05, h, 0.05], tint('metal', 0.8), METAL); put('cap', 0.6, y + h, 0, [0.6, 0.26, 0.6], tint('metal', 1.1), METAL);
    // What the searchers forgot: a scarf, a poster, a pair of boots.
    const what = roll(1); if (what < 0.4) { put('block', 0, tall * 0.62, 0.02, [0.42, 0.16, 0.36], tint('cloth4', 1.05), CLOTH); put('block', 0.12, tall * 0.4, 0.16, [0.18, tall * 0.24, 0.08], tint('cloth4', 0.92), CLOTH); }
    else if (what < 0.75) { put('block', 0, tall * 0.36, 0.14, [0.56, 0.7, 0.05], tint('china', 1), SOFT); put('rockC', 0, tall * 0.36 + 0.24, 0.18, [0.28, 0.32, 0.05], tint('wood', 0.9), CLOTH); put('block', 0, tall * 0.36 + 0.08, 0.18, [0.4, 0.07, 0.04], tint('cloth4', 1), CLOTH); }
    else for (const s of [-1, 1]) { put('block', s * 0.24 - 0.3, 0.1, 0.36, [0.22, 0.48, 0.24], tint('wood', 0.6), CLOTH); put('rockC', s * 0.24 - 0.3, 0.02, 0.48, [0.24, 0.2, 0.42], tint('wood', 0.55), CLOTH); }
    light(y + h * 0.5, [2, 1.45, 0.6], 6);
  },
  // Everybody's keys. It is the first place they would have looked.
  keytree: ({ wide, tall }, { put, tint, light, roll }) => {
    const trunk = tall * 0.56; for (let i = 0; i < 5; i++) put('pillar', Math.sin(i * 0.9) * 0.12, trunk * i / 5, 0, [0.8 - i * 0.08, trunk / 5 * 1.2, 0.74 - i * 0.07], tint('wood', 0.72 + (i % 2) * 0.12), WOOD); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; put('rockC', Math.cos(a) * 0.52, 0, Math.sin(a) * 0.42, [0.6, 0.34, 0.5], tint('wood', 0.64), WOOD); }
    const boughs = [[-0.36, 0.6, 0], [0.34, 0.66, 0.1], [-0.16, 0.76, -0.1], [0.14, 0.82, 0.06], [0, 0.7, 0.2]];
    for (const [i, [x, y, z]] of boughs.entries()) { for (let k = 1; k < 5; k++) put('rockC', x * wide * k / 5, trunk * 0.86 + (y * tall - trunk * 0.86) * k / 5, z, [0.32, 0.32, 0.3], tint('wood', 0.8), WOOD); put('rockB', x * wide, y * tall, z, [wide * 0.4, tall * 0.2, wide * 0.36], tint('leaf', 0.8 + (i % 3) * 0.16), { cls: CLS.GRASS, sway: 0.03 }); }
    for (let i = 0; i < 13; i++) { const [bx, by, bz] = boughs[i % 5], x = bx * wide + (roll(i) - 0.5) * wide * 0.34, y = by * tall - 0.2 - roll(i + 20) * tall * 0.14, z = bz + 0.5 + roll(i + 40) * 0.3, m = i % 3 ? tint('metal', 1.25) : hue(0.8, 0.86, 0.94);
      put('block', x, y + 0.2, z, [0.04, by * tall - y, 0.04], tint('thread', 0.8), CLOTH); put('rockC', x, y, z, [0.26, 0.26, 0.09], m, i % 4 ? METAL : LIT); put('block', x, y - 0.4, z, [0.08, 0.44, 0.07], m, METAL); put('block', x + 0.08, y - 0.38, z, [0.16, 0.08, 0.07], m, METAL); if (i % 2) put('block', x + 0.08, y - 0.22, z, [0.13, 0.07, 0.07], m, METAL); }
    light(tall * 0.5, [1.1, 0.9, 0.45], 4);
  },
  // Two chairs, every blanket of the house, and a lamp inside. No architect has done better.
  blanketfort: ({ wide, tall }, { put, tint, light, roll }) => {
    const n = 9, d = 1.7, from = Math.floor(roll(1) * 4), quilts = ['cloth4', 'cloth1', 'cloth3', 'cloth2'], top = u => tall * (0.8 - 0.2 * Math.abs(Math.sin(u * Math.PI * 2 + Math.PI / 2)) ** 2 - Math.abs(u - 0.5) ** 3 * 2.2);
    // The chairs, whose backs hold everything up.
    for (const s of [-1, 1]) { for (const k of [-0.2, 0.2]) put('block', s * wide * 0.25 + k * 1.4, 0, -0.2, [0.13, tall * 0.88, 0.13], tint('wood', 1), WOOD); put('block', s * wide * 0.25, tall * 0.82, -0.2, [0.72, 0.16, 0.14], tint('wood', 1.15), WOOD); }
    put('block', 0, 0.06, 0.1, [wide * 0.5, tall * 0.5, 0.1], LAMP, LIT);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = (u - 0.5) * wide * 0.96, y = top(u), w = wide / n * 1.08, c = quilts[(Math.floor(i / 2.3) + from) % 4], door = i > 2 && i < 6;
      put('block', x, y - 0.1, 0, [w, 0.2, d * 0.9], tint(c, 1.08 + (i % 2) * 0.1), CLOTH); put('block', x, 0, -d * 0.44, [w, y, 0.16], tint(c, 0.8), CLOTH);
      if (!door) { put('block', x, 0, d * 0.4, [w, y, 0.16], tint(c, 0.92 + (i % 2) * 0.12), CLOTH); put('block', x, y * 0.42, d * 0.46, [w, 0.13, 0.08], tint('linen', 1), CLOTH); if (i % 2) put('rockC', x, y * 0.62, d * 0.47, [w * 0.4, w * 0.4, 0.07], tint('thread', 1), CLOTH); }
      else put('block', x, y * (i === 4 ? 0.78 : 0.66), d * 0.44, [w, y * (i === 4 ? 0.22 : 0.34), 0.12], tint(c, 1), CLOTH); }
    // A pillow at the threshold, and flags, since it is a country.
    put('rockC', -wide * 0.06, 0, d * 0.62, [1, 0.32, 0.6], tint('linen', 1.05), SOFT); put('rockC', wide * 0.12, 0, d * 0.56, [0.34, 0.36, 0.3], tint('cloth3', 1.1), CLOTH); put('pillar', wide * 0.25, tall * 0.8, -0.1, [0.09, tall * 0.26, 0.09], tint('wood', 1), WOOD); put('block', wide * 0.25 + 0.36, tall * 0.92, -0.1, [0.66, 0.36, 0.06], tint('cloth4', 1.15), CLOTH); light(tall * 0.3, [2, 1.4, 0.6], 5 + wide * 0.3);
  },
  // A bed for the grown-up of a grown-up. Under it there is room for a whole region.
  bigbed: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.94, d = 3, leg = tall * 0.26, thick = tall * 0.2; for (const s of [-1, 1]) for (const z of [-1, 1]) { put('pillar', s * w * 0.46, 0, z * d * 0.44, [0.46, leg + thick, 0.46], tint('wood', 0.86), WOOD); put('rockC', s * w * 0.46, 0, z * d * 0.44, [0.66, 0.36, 0.6], tint('wood', 1.05), WOOD); }
    put('block', 0, leg * 0.7, -d * 0.1, [w * 0.88, leg * 0.3, d * 0.6], DARK, CLOTH); put('block', 0, leg, 0, [w, 0.3, d], tint('wood', 1), WOOD); put('block', 0, leg + 0.26, 0, [w * 0.95, thick, d * 0.94], tint('linen', 1), SOFT);
    // Head and foot, turned by somebody who had time.
    for (const [x, h] of [[-w * 0.48, tall * 0.92], [w * 0.48, tall * 0.62]]) { put('block', x, leg, 0, [0.24, h - leg, d * 0.94], tint('wood', 1.12), WOOD); put('block', x, h - 0.06, 0, [0.36, 0.22, d * 1.04], tint('wood', 1.3), WOOD); for (const z of [-1, 1]) put('rockC', x, h, z * d * 0.46, [0.44, 0.44, 0.44], tint('metal', 1.1), METAL); }
    const y = leg + 0.24 + thick; put('rockC', -w * 0.32, y - 0.12, 0.1, [w * 0.2, 0.62, d * 0.74], tint('china', 1.05), SOFT);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put('block', -w * 0.16 + (i + 0.5) * w * 0.1, y - 0.02 + (i === 0 ? 0.08 : 0), (j - 1.5) * d * 0.235, [w * 0.103, 0.18, d * 0.24], tint(['cloth4', 'cloth1', 'cloth3', 'cloth2'][(i + j * 3) % 4], 0.95 + ((i + j) % 2) * 0.16), CLOTH);
    for (let i = 0; i < 6; i++) put('block', -w * 0.16 + (i + 0.5) * w * 0.1, leg * 0.8, d * 0.5, [w * 0.103, thick + 0.36, 0.13], tint(['cloth4', 'cloth1', 'cloth3', 'cloth2'][(i + 1) % 4], 0.86 + (i % 2) * 0.14), CLOTH);
    if (roll(1) < 0.7) for (const s of [-0.12, 0.12]) put('rockC', w * 0.1 + s * 2, leg * 0.24, d * 0.3, [0.26, 0.28, 0.1], EYE, LIT); for (const s of [-1, 1]) put('rockC', -w * 0.06 + s * 0.36, 0, d * 0.66, [0.5, 0.28, 0.9], tint('cloth1', 1.1), CLOTH); light(leg * 0.5, [1.2, 0.95, 0.5], 4);
  },
  // Presents that were hidden and forgotten. The labels are still legible.
  giftpile: ({ wide, tall }, { put, light, roll }) => {
    const from = Math.floor(roll(1) * 5), box = (x, y, z, w, h, d, i) => { const c = WRAP[(i + from) % 5], r = WRAP[(i + from + 2) % 5].map(v => Math.min(1, v * 1.15 + 0.1)); put('block', x, y, z, [w, h, d], hue(...c), SOFT); put('block', x, y + h * 0.82, z, [w * 1.08, h * 0.2, d * 1.08], hue(...c.map(v => Math.min(1, v * 1.18))), SOFT); put('block', x, y, z, [w * 0.18, h * 1.03, d * 1.1], hue(...r), CLOTH); put('block', x, y + h, z, [w * 1.09, 0.06, d * 0.18], hue(...r), CLOTH);
      for (const s of [-1, 1]) put('rockC', x + s * w * 0.17, y + h, z, [w * 0.32, h * 0.26 + 0.08, d * 0.24], hue(...r), CLOTH); put('rockC', x, y + h, z + 0.04, [w * 0.15, h * 0.2 + 0.06, d * 0.2], hue(...r.map(v => v * 0.8)), CLOTH); };
    const h = tall * 0.46; box(-wide * 0.2, 0, 0, wide * 0.5, h, 1, 0); box(wide * 0.25, 0, 0.12, wide * 0.36, h * 0.8, 0.8, 1); box(-wide * 0.08, h * 1.08, -0.06, wide * 0.32, tall * 0.28, 0.66, 2); if (roll(3) < 0.7) box(wide * 0.02, 0, 0.72, wide * 0.18, h * 0.42, 0.4, 3); box(wide * 0.27, h * 0.86, 0.1, wide * 0.18, tall * 0.18, 0.4, 4); light(tall * 0.6, [0.9, 0.7, 0.5], 2.4);
  },
};
