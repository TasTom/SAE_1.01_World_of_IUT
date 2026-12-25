// The country that whispers: brass beds as large as barns, bells in socks, a mill in a
// jumper, a mobile hung from nothing, and everywhere wool, pillows and a lamp left on.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, STONE = { cls: CLS.STONE }, GLASS = { cls: CLS.CRYSTAL };
const LIT = { cls: CLS.EMISSIVE, flat: true }, LAMP = { tint: [1, 0.86, 0.56, 1] }, DARK = { tint: [0.16, 0.12, 0.18, 1] };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const BRASS = [0.94, 0.76, 0.42], CREAM = [0.98, 0.94, 0.88], ROSE = [0.9, 0.6, 0.64], BLUE = [0.54, 0.64, 0.86], SAGE = [0.62, 0.74, 0.58], HONEY = [0.94, 0.78, 0.48], LILAC = [0.72, 0.64, 0.86], WOOLS = [ROSE, BLUE, HONEY, SAGE, LILAC, CREAM];
const pillow = (put, x, y, z, w, h, c, trim, lean = 0) => {
  for (const u of [-1, 0, 1]) put('rockC', x + u * w * 0.24, y + lean * u, z, [w * 0.6, h * (u ? 0.9 : 1.06), w * 0.62], times(c, 1 - Math.abs(u) * 0.05), CLOTH);
  for (const s of [-1, 1]) for (const q of [-1, 1]) put('rockC', x + s * w * 0.5, y + h * 0.3 + lean * s, z + q * w * 0.25, [w * 0.15, h * 0.3, w * 0.15], times(trim, 1), CLOTH);
  put('block', x, y + h * 0.42, z + w * 0.29, [w * 0.8, h * 0.13, 0.05], times(trim, 1.05), CLOTH);
};
const yarn = (put, x, z, r, c, y = 0) => { put('rockC', x, y, z, [r * 2, r * 2, r * 2], times(c, 0.95), CLOTH); for (const [a, v] of [[0.2, 1.3], [0.52, 0.76], [0.84, 1.24], [1.16, 0.8], [1.5, 1.2]]) put('pillar', x, y + a * r, z, [r * 2.03 * Math.sqrt(Math.max(0.1, 1 - (a - 1) ** 2)), r * 0.13, r * 2.03 * Math.sqrt(Math.max(0.1, 1 - (a - 1) ** 2))], times(c, v), CLOTH); };

export const BEDROOM = {
  // A bed for a whole family of hills. Somebody has turned down the corner of the quilt.
  giantbed: ({ wide, tall }, { put, light, roll }) => {
    const w = wide * 0.9, d = Math.min(3.4, wide * 0.56), c = [Math.floor(roll(1) * 5), Math.floor(roll(2) * 5)], top = tall * 0.36;
    for (const s of [-1, 1]) { for (const [z, h] of [[-d / 2, 1], [d / 2, 0.62]]) { put('pillar', s * w / 2, 0, z, [0.24, tall * h * 0.86, 0.24], times(BRASS, 1), METAL); put('rockC', s * w / 2, tall * h * 0.84, z, [0.42, 0.42, 0.42], times(BRASS, 1.18), METAL); put('rockC', s * w / 2, 0, z, [0.34, 0.18, 0.34], times(BRASS, 0.8), METAL); } }
    // Head and foot: bars, and a curl in the middle.
    for (const [z, h, y0] of [[-d / 2, 0.8, 0.3], [d / 2, 0.52, 0.16]]) { put('block', 0, tall * h, z, [w, 0.13, 0.13], times(BRASS, 1.1), METAL); put('block', 0, tall * y0, z, [w, 0.1, 0.1], times(BRASS, 0.9), METAL); const n = Math.max(4, Math.round(w / 0.7)); for (let i = 1; i < n; i++) put('pillar', (i / n - 0.5) * w, tall * y0, z, [0.09, tall * (h - y0), 0.09], times(BRASS, 0.95), METAL); }
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; put('rockC', u * w * 0.28, tall * (0.8 + (1 - u * u) * 0.13), -d / 2, [w * 0.12, 0.16, 0.16], times(BRASS, 1.2), METAL); }
    put('block', 0, tall * 0.13, 0, [w * 0.96, tall * 0.17, d * 0.96], times(CREAM, 0.92), CLOTH); put('block', 0, tall * 0.2, 0.05, [w * 0.98, tall * 0.13, d * 0.98], times(CREAM, 1.02), CLOTH);
    // The quilt, in squares, and what is breathing under it.
    const nx = Math.max(4, Math.round(w / 0.9)); for (let i = 0; i < nx; i++) for (let j = 0; j < 3; j++) { const x = ((i + 0.5) / nx - 0.5) * w * 0.98, z = d * (0.44 - j * 0.24), hump = Math.max(0, 1 - Math.abs((i + 0.5) / nx - 0.5) * 2.2) * tall * 0.12 * (j ? 1 : 0.6); put('block', x, top - 0.1, z, [w / nx * 0.98, 0.16 + hump, d * 0.24], times(WOOLS[(i + j) % 2 ? c[0] : (c[1] + (i % 3 ? 0 : 1)) % 6], 0.94 + ((i + j) % 3) * 0.08), CLOTH); }
    for (let i = 0; i < nx; i++) put('block', ((i + 0.5) / nx - 0.5) * w * 0.98, tall * 0.1, d * 0.5 + 0.04, [w / nx * 0.96, tall * 0.23, 0.06], times(WOOLS[i % 2 ? c[1] : c[0]], 1), CLOTH); put('block', w * 0.36, top + 0.06, d * 0.3, [w * 0.22, 0.12, d * 0.3], times(CREAM, 1.04), SOFT);
    for (const s of [-1, 1]) pillow(put, s * w * 0.23, top - 0.04, -d * 0.3, w * 0.34, tall * 0.17, CREAM, WOOLS[c[0]]); if (roll(3) < 0.5) { put('rockC', -w * 0.2, top + tall * 0.09, -d * 0.16, [0.5, 0.4, 0.44], hue(0.92, 0.72, 0.58), SOFT); put('rockC', -w * 0.2, top + tall * 0.17, -d * 0.24, [0.56, 0.3, 0.46], times(WOOLS[c[1]], 1), CLOTH); put('rockC', -w * 0.2 + 0.36, top + tall * 0.17, -d * 0.2, [0.2, 0.2, 0.2], times(CREAM, 1), SOFT); }
    if (roll(4) < 0.4) light(tall * 0.8, [1.1, 0.95, 0.7], 3);
  },
  // A bell on its post, in a sock. The clapper is elsewhere, on a cushion.
  sockbell: ({ wide, tall }, { put, tint, roll }) => {
    const c = WOOLS[Math.floor(roll(1) * 5)], h = tall * 0.92; put('rockC', 0, 0, 0, [wide * 0.5, 0.3, wide * 0.4], tint('rock', 1), STONE); put('block', -wide * 0.16, 0, 0, [0.24, h, 0.24], tint('wood', 0.95), WOOD); put('block', wide * 0.1, h * 0.9, 0, [wide * 0.76, 0.2, 0.2], tint('wood', 1.1), WOOD); put('block', wide * 0.02, h * 0.76, 0, [0.14, h * 0.17, 0.14], tint('wood', 0.8), WOOD); put('cap', -wide * 0.16, h, 0, [0.42, 0.26, 0.42], times(c, 1), WOOD);
    const x = wide * 0.24, y = h * 0.42, r = wide * 0.24; put('pillar', x, h * 0.78, 0, [0.1, h * 0.14, 0.1], tint('thread', 0.9), CLOTH); for (let i = 0; i < 6; i++) put('pillar', x, y + h * 0.06 * i, 0, [r * (2.1 - i * 0.2), h * 0.064, r * (2.1 - i * 0.2)], times(i % 2 ? CREAM : c, 1), CLOTH); put('rockC', x, y + h * 0.33, 0, [r * 0.9, r * 0.5, r * 0.9], times(c, 1.1), CLOTH);
    // The sock hangs on below, with its heel and its toe.
    put('pillar', x, y - h * 0.05, 0, [r * 1.7, h * 0.07, r * 1.7], times(c, 0.9), CLOTH); put('rockC', x + r * 0.2, y - h * 0.15, 0.04, [r * 1.5, h * 0.13, r * 1.4], times(CREAM, 1), CLOTH); put('rockC', x + r * 0.9, y - h * 0.15, 0.1, [r * 0.9, h * 0.1, r], times(c, 1.05), CLOTH); put('pillar', x, y + h * 0.35, 0, [r * 0.4, 0.09, r * 0.4], times(BRASS, 1), METAL);
  },
  // Pillows, as others have hay. One can lose a cow in them.
  pillowpile: ({ wide, tall }, { put, roll }) => {
    const rows = Math.max(2, Math.round(tall / 0.75)), h = tall / (rows + 0.4); for (let r = 0; r < rows; r++) { const n = Math.max(1, rows - r); for (let i = 0; i < n; i++) { const s = r * 7 + i, c = WOOLS[Math.floor(roll(s) * 6)], t = WOOLS[(Math.floor(roll(s + 20) * 5) + 1) % 6]; pillow(put, (i - (n - 1) / 2) * wide * 0.4 + (roll(s + 40) - 0.5) * 0.2, r * h * 0.86, (roll(s + 60) - 0.5) * 0.3 + (r % 2) * 0.1, wide * (0.46 - r * 0.02), h * 1.05, c, t, (roll(s + 80) - 0.5) * 0.12); } }
    if (roll(99) < 0.4) for (let i = 0; i < 3; i++) put('crystal', (roll(i + 90) - 0.5) * wide, 0.04, 0.8 + i * 0.12, [0.22, 0.12, 0.12], times(CREAM, 1.05), SOFT);
  },
  // Stars, a moon, a boat and a sheep, turning over nobody in particular.
  cribmobile: ({ wide, tall }, { put, tint, light, roll }) => {
    const x = -wide * 0.36, top = tall * 0.94; put('rockC', x, 0, 0, [0.8, 0.3, 0.7], tint('rock', 1.1), STONE); put('pillar', x, 0, 0, [0.2, top, 0.2], times(CREAM, 0.96), WOOD); for (const y of [0.24, 0.5, 0.76]) put('pillar', x, tall * y, 0, [0.28, 0.14, 0.28], times(ROSE, 1), WOOD);
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; put('block', x + u * wide * 0.44, top + Math.sin(u * 3.1) * 0.24 - 0.08, 0, [wide * 0.086, 0.16, 0.16], times(CREAM, 0.96), WOOD); } const cx = wide * 0.08; put('pillar', cx, tall * 0.8, 0, [0.05, tall * 0.13, 0.05], tint('thread', 1), CLOTH); put('rockC', cx, tall * 0.77, 0, [0.32, 0.28, 0.32], times(HONEY, 1.05), WOOD);
    for (const [ax, az] of [[wide * 0.72, 0.1], [0.1, 1.7]]) put('block', cx, tall * 0.77, 0, [ax, 0.08, az], times(CREAM, 0.94), WOOD);
    const hang = [[-0.34, 0, 0.2, 0], [0.34, 0, 0.3, 1], [0, 0.8, 0.26, 2], [0, -0.8, 0.16, 3], [-0.17, 0, 0.36, 4], [0.17, 0, 0.14, 0]]; for (const [ux, z, drop, kind] of hang) { const px = cx + ux * wide, y = tall * (0.76 - drop); put('block', px, y + 0.2, z, [0.035, tall * drop - 0.1, 0.035], tint('thread', 1), CLOTH);
      if (kind === 0) { put('rockC', px, y, z, [0.26, 0.26, 0.2], LAMP, LIT); for (const [a, b] of [[0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]]) put('crystal', px + a, y + b + 0.04, z, [0.2, 0.2, 0.14], hue(1, 0.88, 0.54), SOFT); } else if (kind === 1) { put('rockC', px, y - 0.1, z, [0.62, 0.62, 0.24], hue(1, 0.93, 0.7), LIT); put('rockC', px + 0.17, y + 0.02, z + 0.08, [0.44, 0.44, 0.2], tint('cloth1', 0.8), CLOTH); }
      else if (kind === 2) { put('rockC', px, y, z, [0.56, 0.42, 0.4], times(CREAM, 1.03), SOFT); put('rockC', px + 0.28, y + 0.12, z + 0.06, [0.22, 0.22, 0.2], DARK, CLOTH); for (const s of [-0.14, 0.14]) put('block', px + s, y - 0.12, z, [0.07, 0.2, 0.07], DARK, CLOTH); } else if (kind === 3) { put('block', px, y, z, [0.6, 0.16, 0.26], times(ROSE, 0.95), WOOD); put('block', px, y + 0.14, z, [0.05, 0.44, 0.05], tint('wood', 1), WOOD); put('block', px + 0.13, y + 0.2, z, [0.24, 0.3, 0.05], times(CREAM, 1), CLOTH); } else yarn(put, px, z, 0.17, BLUE, y); }
    light(tall * 0.55, [1.5, 1.25, 0.8], 4 + roll(1));
  },
  // The lamp one leaves on, just in case. A mushroom, with a door for the moths.
  nightlamp: ({ wide, tall }, { put, tint, light, roll }) => {
    const c = [ROSE, HONEY, BLUE][Math.floor(roll(1) * 3)]; put('pillar', 0, 0, 0, [wide * 0.62, 0.16, wide * 0.62], tint('wood', 1), WOOD); put('pillar', 0, 0.12, 0, [wide * 0.34, tall * 0.46, wide * 0.34], times(CREAM, 1), SOFT); put('block', 0, tall * 0.1, wide * 0.17, [wide * 0.16, tall * 0.18, 0.05], tint('wood', 0.9), WOOD); put('rockC', wide * 0.05, tall * 0.18, wide * 0.2, [0.07, 0.07, 0.07], times(BRASS, 1.1), METAL); put('pillar', 0, tall * 0.44, 0, [wide * 0.5, tall * 0.12, wide * 0.5], hue(1, 0.9, 0.62), LIT);
    for (let i = 0; i < 4; i++) put('pillar', 0, tall * (0.52 + i * 0.09), 0, [wide * (1 - i * 0.19 - (i > 2 ? 0.08 : 0)), tall * 0.1, wide * (1 - i * 0.19 - (i > 2 ? 0.08 : 0))], times(c, 0.95 + i * 0.09), CLOTH); put('rockC', 0, tall * 0.86, 0, [wide * 0.3, tall * 0.1, wide * 0.3], times(c, 1.28), CLOTH);
    for (const [a, y] of [[0.3, 0.56], [1.4, 0.62], [2.3, 0.55], [1.9, 0.74]]) put('rockC', Math.cos(a) * wide * (0.48 - (y - 0.52) * 0.8), tall * y, Math.sin(a) * wide * (0.48 - (y - 0.52) * 0.8), [wide * 0.17, wide * 0.15, wide * 0.12], hue(1, 0.95, 0.8), LIT); light(tall * 0.5, [1.9, 1.45, 0.85], 4.6);
  },
  // Wool, in balls, as tall as a child, and the needles left in the middle of a row.
  yarnballs: ({ wide, tall }, { put, tint, roll }) => {
    const pick = n => WOOLS[Math.floor(roll(n) * 6)], r = tall * 0.36; yarn(put, -wide * 0.24, 0, r, pick(1)); yarn(put, wide * 0.22, 0.12, r * 0.84, pick(2)); yarn(put, wide * 0.02, -0.12, r * 0.74, pick(3), r * 1.28);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) put('block', wide * 0.02 + s * (i * 0.11 - 0.1), r * 1.5 + i * 0.17, -0.02, [0.09, 0.19, 0.08], tint('wood', 1.2), WOOD); for (const s of [-1, 1]) put('rockC', wide * 0.02 + s * 0.52, r * 1.5 + 1.02, -0.02, [0.2, 0.2, 0.2], times(ROSE, 1.05), WOOD);
    for (let i = 0; i < 7; i++) put('rockC', wide * (0.1 + i * 0.06), 0, 0.72 + Math.sin(i * 1.3) * 0.16, [0.24, 0.08, 0.13], times(pick(2), 1.1), CLOTH); if (roll(4) < 0.5) put('block', -wide * 0.2, 0.02, 0.86, [0.8, 0.07, 0.5], times(pick(5), 1.05), CLOTH);
  },
  // A mill in a jumper. One can count the stitches from the road.
  wrappedmill: ({ wide, tall }, { put, tint, light }) => {
    const n = 9, h = tall * 0.66; put('pillar', 0, 0, 0, [wide * 0.7, 0.4, wide * 0.6], tint('rock', 1), STONE); for (let i = 0; i < n; i++) { const w = wide * (0.62 - i * 0.027), c = i === 2 || i === 6 ? CREAM : i % 2 ? ROSE : [0.8, 0.48, 0.54]; put('pillar', 0, 0.3 + i * h / n, 0, [w, h / n * 1.04, w * 0.9], times(c, 1), CLOTH); if (i === 2 || i === 6) for (let j = 0; j < 7; j++) { const a = (j - 3) * 0.42; put('crystal', Math.sin(a) * w * 0.49, 0.36 + i * h / n, Math.cos(a) * w * 0.44, [0.3, h / n * 0.8, 0.12], times(BLUE, 1), CLOTH); } }
    put('block', 0, 0.2, wide * 0.29, [wide * 0.2, tall * 0.2, 0.14], tint('wood', 0.9), WOOD); put('rockC', wide * 0.06, tall * 0.11, wide * 0.31, [0.14, 0.14, 0.14], times(BRASS, 1.1), METAL); put('block', wide * 0.02, tall * 0.42, wide * 0.24, [wide * 0.12, tall * 0.08, 0.12], LAMP, LIT);
    // The roof is a woollen hat, bobble and all; on it the last thing here that squeaks.
    for (let i = 0; i < 4; i++) put('pillar', 0, h + 0.3 + i * tall * 0.045, 0, [wide * (0.44 - i * 0.09), tall * 0.05, wide * (0.4 - i * 0.08)], times(i ? BLUE : CREAM, 1 + i * 0.07), CLOTH); put('rockC', 0, h + 0.3 + tall * 0.16, 0, [wide * 0.16, wide * 0.15, wide * 0.16], times(CREAM, 1.04), SOFT); put('pillar', 0, h + tall * 0.24, 0, [0.07, tall * 0.08, 0.07], times(BRASS, 0.9), METAL); put('block', 0.08, h + tall * 0.3, 0, [0.66, 0.14, 0.05], times(BRASS, 1.2), METAL);
    // Four sails in sleeves.
    const y = h * 0.94, z = wide * 0.3; put('rockC', 0, y, z, [0.6, 0.6, 0.5], tint('wood', 0.85), WOOD); for (let q = 0; q < 4; q++) { const a = 0.55 + q * Math.PI / 2; for (let i = 1; i < 8; i++) { const r = i * tall * 0.047; put('rockC', Math.cos(a) * r, y + 0.1 + Math.sin(a) * r, z + 0.12, [i > 1 ? 0.62 : 0.4, i > 1 ? 0.62 : 0.4, 0.2], times(i % 2 ? CREAM : SAGE, 1), CLOTH); } put('rockC', Math.cos(a) * tall * 0.37, y + 0.12 + Math.sin(a) * tall * 0.37, z + 0.14, [0.36, 0.36, 0.24], times(ROSE, 1.1), CLOTH); } light(tall * 0.42, [1.3, 1, 0.6], 3);
  },
  // Quilted panels between two posts, to stop a cough on its way.
  softscreen: ({ wide, tall }, { put, tint, roll }) => {
    const n = 3, w = wide / n, c = [ROSE, BLUE, SAGE, LILAC][Math.floor(roll(1) * 4)]; for (let i = 0; i < n; i++) { const x = (i - 1) * w, z = i % 2 ? 0.16 : -0.1, h = tall * (i === 1 ? 0.94 : 0.84); put('block', x, 0.1, z, [w * 0.96, h, 0.16], times(c, 0.9), CLOTH); for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { put('rockC', x + (q - 0.5) * w * 0.46, 0.14 + r * h * 0.245, z + 0.06, [w * 0.46, h * 0.24, 0.24], times((r + q) % 2 ? c : c.map(v => Math.min(1, v * 1.14)), 1), CLOTH); } for (let r = 1; r < 4; r++) put('rockC', x, 0.12 + r * h * 0.245, z + 0.17, [0.12, 0.12, 0.08], times(BRASS, 1), METAL); put('block', x, h + 0.06, z, [w, 0.13, 0.22], tint('wood', 1.1), WOOD); }
    for (const s of [-1, 0, 1, 2]) { const x = (s - 0.5) * w; put('pillar', x, 0, 0.03, [0.14, tall * 0.92, 0.14], tint('wood', 0.9), WOOD); put('rockC', x, tall * 0.9, 0.03, [0.24, 0.24, 0.24], times(CREAM, 1), WOOD); }
  },
  // The cradle. It has been too small for a long time, and nobody has dared put it away.
  cradle: ({ wide, tall }, { put, tint, light }) => {
    const w = wide * 0.8, d = 1.7, y = tall * 0.16; for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; put('block', s * w * 0.42, 0.02 + u * u * 0.24, u * d * 0.56, [0.18, 0.18, d * 0.3], tint('wood', 1.1), WOOD); } put('block', s * w * 0.42, y - 0.1, 0, [0.2, tall * 0.24, d * 0.3], tint('wood', 0.9), WOOD); }
    put('block', 0, y, 0, [w, tall * 0.1, d * 0.86], times(CREAM, 0.95), WOOD); for (const s of [-1, 1]) { put('block', 0, y, s * d * 0.44, [w, tall * 0.26, 0.14], times(CREAM, 1), WOOD); put('block', s * w * 0.5, y, 0, [0.16, tall * (s < 0 ? 0.42 : 0.3), d * 0.9], times(CREAM, 1.02), WOOD); } for (let i = 0; i < 5; i++) put('rockC', (i - 2) * w * 0.18, y + tall * 0.11, d * 0.52, [0.24, 0.24, 0.08], times(i % 2 ? ROSE : BLUE, 1), WOOD);
    for (let i = 0; i < 5; i++) { const a = i / 4 * 1.7; put('block', -w * 0.5 + Math.sin(a) * w * 0.22, y + tall * 0.36 + Math.sin(a * 0.92) * tall * 0.2, 0, [w * 0.13, tall * 0.1, d * 0.88], times(ROSE, 0.95 + i * 0.05), CLOTH); } pillow(put, -w * 0.28, y + tall * 0.12, 0, w * 0.3, tall * 0.11, CREAM, ROSE); put('block', w * 0.12, y + tall * 0.17, 0, [w * 0.66, tall * 0.08, d * 0.8], times(BLUE, 1.05), CLOTH); put('block', -w * 0.18, y + tall * 0.2, 0, [w * 0.1, tall * 0.07, d * 0.82], times(CREAM, 1.04), SOFT);
    put('rockC', w * 0.3, y + tall * 0.24, 0.1, [0.44, 0.46, 0.36], hue(0.8, 0.6, 0.4), SOFT); put('rockC', w * 0.3, y + tall * 0.35, 0.12, [0.36, 0.34, 0.32], hue(0.84, 0.64, 0.44), SOFT); for (const s of [-1, 1]) put('rockC', w * 0.3 + s * 0.15, y + tall * 0.43, 0.1, [0.14, 0.14, 0.1], hue(0.76, 0.56, 0.36), SOFT); light(tall * 0.8, [1.6, 1.3, 0.9], 5);
  },
  // A rug, worn by twelve years of tiptoe. It is flat: one walks on it.
  softrug: ({ wide }, { put, roll }) => {
    const c = [Math.floor(roll(1) * 5), Math.floor(roll(2) * 5)], d = 1.9; put('block', 0, 0.01, 0, [wide * 0.96, 0.05, d], times(WOOLS[c[0]], 0.9), CLOTH); put('block', 0, 0.04, 0, [wide * 0.84, 0.05, d * 0.78], times(CREAM, 0.95), CLOTH); put('block', 0, 0.07, 0, [wide * 0.74, 0.04, d * 0.6], times(WOOLS[c[1]], 1), CLOTH); for (let i = 0; i < 4; i++) put('rockC', (i - 1.5) * wide * 0.17, 0.08, 0, [0.4, 0.06, 0.4], times(CREAM, 1), CLOTH);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) put('block', s * wide * 0.5, 0.01, (i - 2.5) * d * 0.17, [0.2, 0.04, 0.09], times(CREAM, 0.95), CLOTH);
  },
  // The noises, in boxes, tied with string. One of them is trying not to laugh.
  noiseshelf: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.96; for (const s of [-1, 1]) put('block', s * w * 0.49, 0, 0, [0.16, tall, 0.8], tint('wood', 0.8), WOOD); put('block', 0, 0, -0.34, [w, tall, 0.1], tint('wood', 0.6), WOOD); const rows = 4, h = tall / rows;
    for (let r = 0; r < rows; r++) { put('block', 0, r * h, 0, [w, 0.1, 0.84], tint('wood', 1.05), WOOD); let x = -w * 0.45, i = 0; while (x < w * 0.38 && i < 7) { const s = r * 9 + i, bw = w * (0.13 + roll(s) * 0.13), bh = h * (0.42 + roll(s + 40) * 0.36), c = WOOLS[Math.floor(roll(s + 80) * 6)], cx = x + bw / 2; if (roll(s + 120) > 0.1) { put('block', cx, r * h + 0.1, 0.04, [bw * 0.92, bh, 0.6], times(c, 0.88), CLOTH); put('block', cx, r * h + 0.1 + bh * 0.8, 0.05, [bw * 0.97, bh * 0.24, 0.64], times(c, 1.1), CLOTH); put('block', cx, r * h + 0.1, 0.36, [0.06, bh * 1.02, 0.03], times(CREAM, 1), CLOTH); put('block', cx, r * h + 0.1 + bh * 0.24, 0.37, [bw * 0.5, bh * 0.28, 0.03], times(CREAM, 1.04), SOFT); if (roll(s + 160) < 0.14) { put('rockC', cx, r * h + 0.12 + bh, 0.1, [bw * 0.6, 0.2, 0.3], LAMP, LIT); } } x += bw; i++; } }
    put('block', 0, tall, 0, [w * 1.05, 0.14, 0.9], tint('wood', 1.2), WOOD); if (roll(200) < 0.4) light(tall * 0.6, [1.2, 0.95, 0.6], 2.6);
  },
  // Words that fell, and that somebody has built with. Blocks of snow, with writing in them.
  snowwords: ({ wide, tall }, { put, tint, light, roll }) => {
    const rows = Math.max(3, Math.round(tall / 0.7)), h = tall * 0.9 / rows; for (let r = 0; r < rows; r++) { const n = Math.max(1, Math.round(wide / 1.05) - Math.floor(r * 0.6)); for (let i = 0; i < n; i++) { const s = r * 9 + i, w = wide / Math.round(wide / 1.05), x = (i - (n - 1) / 2) * w, z = (roll(s) - 0.5) * 0.2; put('block', x, r * h, z, [w * 0.95, h * 0.94, 1.1], hue(...[0.9, 0.94, 1].map(v => Math.min(1, v * (0.92 + roll(s + 30) * 0.12)))), SOFT);
      let q = -0.36; for (let j = 0; j < 4 && q < 0.3; j++) { const l = 0.1 + roll(s * 5 + j) * 0.16; put('block', x + (q + l / 2) * w, r * h + h * 0.42, z + 0.56, [l * w, h * 0.13, 0.04], (i + r) % 3 ? hue(0.5, 0.52, 0.76) : hue(1, 0.84, 0.56), (i + r) % 3 ? CLOTH : LIT); q += l + 0.06; } } }
    for (let i = 0; i < 5; i++) put('rockC', (roll(i + 60) - 0.5) * wide, 0, 0.7 + roll(i + 70) * 0.3, [0.6, 0.26, 0.4], hue(0.95, 0.97, 1), SOFT); put('rockC', 0, rows * h - 0.1, 0, [wide * 0.4, 0.4, 0.9], tint('linen', 1.1), SOFT); light(tall * 0.5, [1, 1.05, 1.4], 3);
  },
  // Two desks in the whole school. On the second one the ink is dry, and the chair is warm.
  schooldesk: ({ wide, tall }, { put, tint, roll }) => {
    const w = wide * 0.86, y = tall * 0.6; for (const s of [-1, 1]) { put('block', s * w * 0.42, 0, 0, [0.12, y, 0.6], tint('wood', 0.8), WOOD); put('block', s * w * 0.42, 0, 0.62, [0.12, tall * 0.34, 0.3], tint('wood', 0.8), WOOD); } for (let i = 0; i < 3; i++) put('block', 0, y + 0.1 - i * 0.05, -0.24 + i * 0.26, [w, 0.12, 0.28], tint('wood', 1.05 + i * 0.07), WOOD); put('block', 0, tall * 0.34, 0.64, [w * 0.94, 0.11, 0.42], tint('wood', 1.15), WOOD); put('block', 0, y - 0.24, 0.04, [w * 0.9, 0.08, 0.5], tint('wood', 0.7), WOOD);
    put('block', -w * 0.18, y + 0.17, 0.02, [w * 0.24, 0.06, 0.4], times(CREAM, 1.04), SOFT); put('block', -w * 0.18, y + 0.2, 0.02, [0.04, 0.05, 0.4], times(ROSE, 1), SOFT); put('pillar', w * 0.3, y + 0.16, -0.18, [0.2, 0.2, 0.2], times(BLUE, 0.8), GLASS); for (let i = 0; i < 4; i++) put('block', w * (0.12 + i * 0.035), y + 0.18, 0.06, [0.09, 0.06, 0.06], times(HONEY, 1), WOOD); if (roll(1) < 0.6) { put('rockC', 0.02, tall * 0.9, -0.1, [0.3, 0.3, 0.3], hue(0.9, 0.26, 0.24), SOFT); put('pillar', 0.02, tall * 1.06, -0.1, [0.05, 0.14, 0.05], tint('wood', 0.7), WOOD); }
  },
};
