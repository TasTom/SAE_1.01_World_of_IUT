// The country where nothing breaks: incubators full of eggs that stay shut, the glazier's rack of
// whole panes, egg stalls, heaps of walnuts nobody can crack, trunks wrapped in mattresses so that
// no child is hurt falling, and bales of stuffing.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL }, LEAF = { cls: CLS.SOIL };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const SHELL = [0.98, 0.93, 0.82], MUSTARD = [0.88, 0.66, 0.24], TEAL = [0.28, 0.56, 0.56], BRICK = [0.76, 0.36, 0.28], OAK = [0.62, 0.42, 0.24], IRON = [0.4, 0.34, 0.32], BRASS = [0.95, 0.76, 0.34], PANE = [0.68, 0.86, 0.96], WALNUT = [0.66, 0.46, 0.26], STRAW = [0.92, 0.76, 0.36], INK = [0.24, 0.16, 0.14];
const EGGS = [[0.98, 0.93, 0.82], [0.93, 0.8, 0.62], [0.82, 0.9, 0.94], [0.96, 0.86, 0.72]];

export const UNBROKEN = {
  // A warm cabinet with a glass front: three trays of eggs, and the lamp that never goes out.
  incubator: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.82, tall * 1.5), h = tall * 0.6;
    for (const s of [-1, 1]) put('block', s * w * 0.44, 0, 0, [w * 0.08, tall * 0.18, w * 0.36], times(OAK, 0.8), WOOD);
    put('block', 0, tall * 0.16, -w * 0.06, [w, h, w * 0.3], times(OAK, 1), WOOD); put('block', 0, tall * 0.16 + h, -w * 0.04, [w * 1.08, tall * 0.07, w * 0.42], times(OAK, 0.78), WOOD);
    put('block', 0, tall * 0.22, w * 0.1, [w * 0.86, h * 0.84, 0.05], times([0.42, 0.26, 0.16], 1), SOFT);
    for (let r = 0; r < 3; r++) { const y = tall * 0.22 + r * h * 0.28; put('block', 0, y, w * 0.14, [w * 0.86, tall * 0.035, 0.1], times(OAK, 1.2), WOOD);
      for (let i = 0; i < 5; i++) if (roll(3 + r * 5 + i) < 0.88) put('ball', (i - 2) * w * 0.165, y + tall * 0.035, w * 0.16, [w * 0.11, h * 0.2, 0.1], times(EGGS[Math.floor(roll(20 + r * 5 + i) * 3.99)], 1.06), SOFT); }
    put('block', 0, tall * 0.16 + h * 0.02, w * 0.18, [w * 0.04, h * 0.94, 0.03], times(BRASS, 0.9), METAL);
    put('ball', 0, tall * 0.23 + h, 0, [w * 0.2, tall * 0.15, w * 0.18], times(MUSTARD, 1.15), METAL);
    put('ball', 0, tall * 0.2 + h, w * 0.04, [w * 0.1, tall * 0.08, w * 0.09], times([1, 0.92, 0.6], 1.1), { cls: CLS.CRYSTAL, glow: 1 });
  },
  // The glazier's rack: whole panes leaning in a wooden frame, not one of them cracked.
  panerack: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.74, tall * 0.8), h = tall * 0.78;
    for (const s of [-1, 1]) { put('block', s * w * 0.5, 0, 0, [w * 0.09, h, w * 0.1], times(OAK, 0.95), WOOD); put('block', s * w * 0.5, 0, w * 0.14, [w * 0.12, tall * 0.07, w * 0.36], times(OAK, 0.75), WOOD); }
    put('block', 0, h - tall * 0.03, 0, [w * 1.14, tall * 0.08, w * 0.14], times(OAK, 1.1), WOOD); put('block', 0, tall * 0.12, 0.04, [w, tall * 0.06, w * 0.18], times(OAK, 0.85), WOOD);
    const frame = [TEAL, BRICK, MUSTARD][Math.floor(roll(2) * 2.99)];
    put('block', 0, tall * 0.18, 0.06, [w * 0.82, h * 0.68, 0.05], times(PANE, 0.95), GLASS);
    for (const s of [-1, 0, 1]) put('block', s * w * 0.4, tall * 0.18, 0.11, [w * 0.05, h * 0.68, 0.04], times(frame, 1), WOOD);
    for (let i = 0; i < 3; i++) put('block', 0, tall * 0.18 + i * h * 0.33, 0.11, [w * 0.84, tall * 0.035, 0.04], times(frame, 1.08), WOOD);
    for (const [u, v] of [[-0.24, 0.52], [0.16, 0.24]]) put('block', u * w, tall * 0.18 + h * v, 0.14, [w * 0.06, h * 0.12, 0.02], times([0.98, 1, 1], 1), GLASS);
  },
  // A market stall under a striped awning, the eggs built up into a pyramid.
  eggstall: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.7, tall * 1.3), y = tall * 0.36, stripe = roll(2) < 0.5 ? BRICK : TEAL;
    for (const s of [-1, 1]) { put('block', s * w * 0.48, 0, w * 0.12, [w * 0.06, y, w * 0.06], times(OAK, 0.8), WOOD); put('block', s * w * 0.48, 0, -w * 0.22, [w * 0.06, tall * 0.84, w * 0.06], times(OAK, 0.9), WOOD); }
    put('block', 0, y - tall * 0.06, 0, [w * 1.08, tall * 0.08, w * 0.46], times(OAK, 1.05), WOOD);
    put('block', 0, y - tall * 0.2, w * 0.22, [w * 0.96, tall * 0.14, 0.04], times(SHELL, 0.96), CLOTH);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r * 2; i++) put('ball', (i - (4 - r * 2) / 2) * w * 0.17, y + r * tall * 0.11, w * (0.08 - r * 0.05), [w * 0.14, tall * 0.14, w * 0.12], times(EGGS[Math.floor(roll(5 + r * 5 + i) * 3.99)], 1.05), SOFT);
    for (let i = -3; i <= 3; i++) put('block', i * w * 0.158, tall * 0.8, -w * 0.02, [w * 0.158, tall * 0.07, w * 0.52], times(i % 2 ? SHELL : stripe, 1), CLOTH);
    for (let i = -3; i <= 3; i++) put('ball', i * w * 0.158, tall * 0.75, w * 0.24, [w * 0.13, tall * 0.08, 0.06], times(i % 2 ? SHELL : stripe, 0.94), CLOTH);
  },
  // A heap of walnuts as big as heads, and a hammer that has given up.
  nutpile: ({ wide, tall }, { put, roll }) => {
    const s = Math.min(wide * 0.2, tall * 0.28);
    const spots = [[-1.5, 0, 0.3], [-0.45, 0, 0.55], [0.6, 0, 0.4], [1.55, 0, 0.1], [-1, 0, -0.5], [0.1, 0, -0.6], [1.1, 0, -0.5], [-0.8, 0.78, 0.05], [0.25, 0.8, 0.1], [1.0, 0.76, -0.15], [-0.15, 1.52, -0.05]];
    spots.forEach(([x, y, z], i) => { const v = 0.86 + roll(3 + i) * 0.3; put('ball', x * s, y * s, z * s, [s * 1.14, s * 0.96, s * 0.98], times(WALNUT, v), WOOD);
      put('block', x * s, y * s + s * 0.04, z * s + s * 0.47, [s * 0.07, s * 0.86, 0.04], times(WALNUT, v * 0.56), WOOD);
      for (const [u, h] of [[-0.28, 0.55], [0.3, 0.3]]) put('ball', x * s + u * s, y * s + h * s, z * s + s * 0.45, [s * 0.22, s * 0.14, 0.06], times(WALNUT, v * 1.24), WOOD); });
    if (roll(2) < 0.6) { put('block', s * 2.1, 0, s * 0.5, [s * 0.18, s * 1.9, s * 0.18], times(OAK, 1.1), WOOD); put('block', s * 2.1, s * 1.8, s * 0.5, [s * 0.86, s * 0.42, s * 0.42], times(IRON, 1.5), METAL); }
  },
  // A tree whose trunk has been wrapped in mattresses, with straw and cushions heaped at the foot.
  paddedtree: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.6, tall * 0.5), tick = [TEAL, BRICK, MUSTARD][Math.floor(roll(2) * 2.99)];
    put('block', 0, 0, 0, [w * 0.24, tall * 0.62, w * 0.24], times([0.46, 0.32, 0.22], 1), WOOD);
    put('block', 0, tall * 0.08, w * 0.02, [w * 0.52, tall * 0.34, w * 0.4], times(SHELL, 0.98), SOFT);
    for (let i = -2; i <= 2; i += 2) put('block', i * w * 0.1, tall * 0.08, w * 0.23, [w * 0.07, tall * 0.34, 0.03], times(tick, 1), CLOTH);
    for (const v of [0.16, 0.34]) { put('block', 0, tall * v, w * 0.02, [w * 0.56, tall * 0.025, w * 0.44], times(OAK, 0.9), CLOTH); for (let i = -1; i <= 1; i += 2) put('ball', i * w * 0.14, tall * (v + 0.04), w * 0.23, [w * 0.05, w * 0.05, 0.04], times(INK, 1.2), SOFT); }
    for (const [x, y, z, r] of [[0, 0.72, 0, 1], [-0.42, 0.62, 0.08, 0.66], [0.44, 0.64, -0.06, 0.7], [-0.12, 0.84, 0.1, 0.62], [0.24, 0.8, 0.14, 0.52]]) put('ball', x * w, y * tall - w * r * 0.34, z * w, [w * r, w * r * 0.74, w * r * 0.8], times([0.5, 0.64, 0.3], 0.86 + roll(5 + r * 9) * 0.3), LEAF);
    for (let i = 0; i < 4; i++) put('ball', (i - 1.5) * w * 0.28, 0, w * (0.34 + roll(9 + i) * 0.14), [w * 0.34, tall * 0.07, w * 0.26], times(i % 2 ? STRAW : SHELL, 0.96), SOFT);
  },
  // Bales of stuffing, strapped twice, two below and one above.
  bales: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.34, tall * 0.5), h = Math.min(tall * 0.32, w * 0.8), c = roll(2) < 0.55 ? STRAW : SHELL, strap = roll(3) < 0.5 ? TEAL : BRICK;
    for (const [u, v, z] of [[-0.54, 0, 0.04], [0.54, 0, -0.04], [0.02, 1, 0]]) { put('block', u * w, v * h, z * w, [w, h, w * 0.62], times(c, 1 - v * 0.02), SOFT);
      for (const s of [-1, 1]) put('block', u * w + s * w * 0.24, v * h, z * w + w * 0.01, [w * 0.08, h * 1.02, w * 0.64], times(strap, 1), CLOTH);
      for (let i = 0; i < 3; i++) put('ball', u * w + (roll(5 + i + v * 3 + u) - 0.5) * w * 0.8, v * h + h * (0.2 + i * 0.28), z * w + w * 0.3, [w * 0.14, h * 0.12, 0.06], times(c, 1.12), SOFT); }
  },
};
