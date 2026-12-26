// The country where everyone agrees: weathervanes that all look the same way, signposts whose every
// arrow says yes, ballot boxes, the soup table with its two chairs, green shutters, and the jars
// where the noes are kept.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const TERRA = [0.82, 0.4, 0.3], SAGE = [0.44, 0.62, 0.4], PLUM = [0.6, 0.3, 0.46], CREAM = [0.98, 0.93, 0.8], OAK = [0.62, 0.4, 0.22], IRON = [0.38, 0.32, 0.34], BRASS = [0.95, 0.76, 0.34], INK = [0.22, 0.13, 0.15];
const JARS = [[0.62, 0.86, 0.72], [0.96, 0.72, 0.42], [0.76, 0.62, 0.92], [0.94, 0.56, 0.5], [0.66, 0.82, 0.94]];

export const ASSENT = {
  // An iron cock on a pole above the four winds. They all look the same way.
  windvane: ({ wide, tall }, { put, roll }) => {
    const s = Math.min(wide * 0.5, tall * 0.17), top = tall * 0.74;
    put('rockC', 0, 0, 0, [s * 0.9, tall * 0.07, s * 0.9], times([0.56, 0.46, 0.42], 1), SOFT);
    put('block', 0, 0, 0, [s * 0.14, top, s * 0.14], times(IRON, 1.1), METAL);
    for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { put('block', u * s * 0.4, top * 0.84, v * s * 0.4, [u ? s * 0.8 : s * 0.09, s * 0.09, v ? s * 0.8 : s * 0.09], times(IRON, 1.3), METAL); put('ball', u * s * 0.86, top * 0.84 - s * 0.08, v * s * 0.86, [s * 0.24, s * 0.24, s * 0.24], times(BRASS, 1), METAL); }
    put('ball', 0, top - s * 0.1, 0, [s * 0.26, s * 0.26, s * 0.26], times(BRASS, 1.1), METAL);
    const d = roll(2) < 0.85 ? 1 : -1, y = top + s * 0.18, c = [TERRA, SAGE, IRON, PLUM][Math.floor(roll(3) * 3.99)];
    put('ball', 0, y, 0, [s * 1.0, s * 0.72, s * 0.36], times(c, 1.05), METAL);
    put('ball', d * s * 0.42, y + s * 0.48, 0, [s * 0.46, s * 0.46, s * 0.32], times(c, 1.14), METAL);
    put('rockC', d * s * 0.72, y + s * 0.62, 0, [s * 0.28, s * 0.16, s * 0.14], times(BRASS, 1.08), METAL);
    for (let i = 0; i < 3; i++) put('ball', d * s * (0.34 + i * 0.1), y + s * (0.9 - i * 0.04), 0, [s * 0.14, s * 0.18, s * 0.1], times(TERRA, 1.2), METAL);
    for (let i = 0; i < 4; i++) put('block', -d * s * (0.5 + i * 0.12), y + s * (0.22 + i * 0.2), (i % 2 - 0.5) * s * 0.08, [s * 0.14, s * 0.5 - i * s * 0.05, s * 0.1], times(c, 1.2 - i * 0.12), METAL);
    put('ball', d * s * 0.46, y + s * 0.6, s * 0.17, [s * 0.1, s * 0.1, 0.05], times(INK, 1), SOFT);
  },
  // A signpost with four arrows, each pointing its own way, and every one says yes.
  yespost: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.66;
    put('block', 0, 0, -0.14, [wide * 0.1, tall * 0.96, wide * 0.1], times(OAK, 0.95), WOOD); put('ball', 0, tall * 0.94, -0.14, [wide * 0.16, wide * 0.14, wide * 0.16], times(BRASS, 1), METAL);
    put('rockC', 0, 0, -0.14, [wide * 0.34, tall * 0.07, wide * 0.3], times([0.54, 0.46, 0.4], 1), SOFT);
    const first = Math.floor(roll(2) * 4);
    for (let i = 0; i < 4; i++) { const d = (i + first) % 2 ? 1 : -1, y = tall * (0.3 + i * 0.17), c = [TERRA, CREAM, SAGE, BRASS][(i + first) % 4], light = c === CREAM;
      put('block', d * w * 0.2, y, 0, [w * 0.84, tall * 0.12, 0.1], times(c, light ? 0.92 : 1), WOOD);
      put('rockC', d * w * 0.67, y + tall * 0.012, 0, [tall * 0.11, tall * 0.11, 0.1], times(c, light ? 0.84 : 0.88), WOOD);
      for (const [u, h] of [[-1, 0.8], [0, 1], [1, 0.7]]) put('block', d * w * 0.2 + u * w * 0.16, y + tall * 0.026, 0.08, [w * 0.085, tall * 0.066 * h, 0.04], times(light ? INK : CREAM, 1.05), SOFT); }
  },
  // The ballot box on its stand: a slot, one paper half in, and the others on the ground.
  ballotbox: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.68, tall * 0.8), h = tall * 0.4, c = [TERRA, SAGE, OAK, PLUM][Math.floor(roll(2) * 3.99)];
    for (const s of [-1, 1]) for (const v of [-1, 1]) put('block', s * w * 0.42, 0, v * w * 0.22, [w * 0.09, tall * 0.36, w * 0.09], times(OAK, 0.8), WOOD);
    put('block', 0, tall * 0.34, 0, [w * 1.08, tall * 0.07, w * 0.68], times(OAK, 1.05), WOOD);
    put('block', 0, tall * 0.41, 0, [w * 0.86, h, w * 0.52], times(c, 1), WOOD); put('block', 0, tall * 0.41 + h, 0, [w * 0.94, tall * 0.06, w * 0.58], times(BRASS, 0.95), METAL);
    put('block', 0, tall * 0.47 + h, 0, [w * 0.42, tall * 0.012, w * 0.08], times(INK, 1), SOFT);
    put('block', w * 0.04, tall * 0.475 + h, 0, [w * 0.3, tall * 0.14, w * 0.04], times(CREAM, 1.04), SOFT);
    put('block', 0, tall * 0.5, w * 0.27, [w * 0.5, h * 0.46, 0.04], times(CREAM, 0.95), SOFT);
    for (const [u, v] of [[-1, 0.8], [0, 1], [1, 0.7]]) put('block', u * w * 0.14, tall * 0.54, w * 0.3, [w * 0.07, h * 0.3 * v, 0.03], times(INK, 1.3), SOFT);
    for (let i = 0; i < 4; i++) if (roll(6 + i) < 0.7) put('block', (roll(11 + i) - 0.5) * wide, 0.02, w * (0.34 + roll(15 + i) * 0.3), [w * 0.18, 0.04, w * 0.14], times(CREAM, 1 - i * 0.04), SOFT);
  },
  // A table laid for two, the tureen between them, the salt within reach of both.
  souptable: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.5, tall * 1.1), y = Math.min(tall * 0.48, 1.05), check = roll(2) < 0.5 ? TERRA : SAGE;
    put('block', 0, 0, 0, [w * 0.14, y * 0.8, w * 0.14], times(OAK, 0.85), WOOD); put('block', 0, 0, 0, [w * 0.5, y * 0.1, w * 0.4], times(OAK, 0.7), WOOD);
    put('block', 0, y * 0.78, 0, [w * 1.04, y * 0.22, w * 0.72], times(check, 1), CLOTH);
    for (let i = -3; i <= 3; i += 2) put('block', i * w * 0.13, y * 0.785, w * 0.005, [w * 0.12, y * 0.225, w * 0.72], times(CREAM, 1), CLOTH);
    put('ball', 0, y * 0.96, -w * 0.02, [w * 0.34, y * 0.34, w * 0.3], times(CREAM, 1.05), SOFT); put('ball', 0, y * 1.24, -w * 0.02, [w * 0.12, y * 0.12, w * 0.1], times(check, 1.1), SOFT);
    for (const s of [-1, 1]) { put('pillar', s * w * 0.34, y, w * 0.1, [w * 0.24, y * 0.04, w * 0.2], times(CREAM, 0.98), SOFT); put('block', s * w * 0.46, y, w * 0.18, [w * 0.03, y * 0.05, w * 0.2], times(IRON, 1.6), METAL);
      // Each chair looks across at the other.
      const x = s * w * 0.82; put('block', x, y * 0.56, 0, [w * 0.36, y * 0.12, w * 0.4], times(OAK, 1.05), WOOD);
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('block', x + u * w * 0.14, 0, v * w * 0.15, [w * 0.06, y * 0.58, w * 0.06], times(OAK, 0.82), WOOD);
      for (const v of [-1, 1]) put('block', x + s * w * 0.15, y * 0.66, v * w * 0.15, [w * 0.06, y * 0.9, w * 0.06], times(OAK, 0.9), WOOD);
      put('block', x + s * w * 0.15, y * 1.3, 0, [w * 0.07, y * 0.24, w * 0.4], times(OAK, 1.12), WOOD); }
    put('ball', w * 0.12, y * 0.98, w * 0.22, [w * 0.08, y * 0.2, w * 0.08], times(BRASS, 1.1), METAL); put('ball', w * 0.12, y * 1.15, w * 0.22, [w * 0.05, y * 0.07, w * 0.05], times(INK, 1.4), METAL);
  },
  // A window in a scrap of wall, two green shutters, one of them not quite shut.
  shutters: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.86, tall * 0.9), h = tall * 0.86, c = roll(2) < 0.7 ? SAGE : TERRA;
    put('block', 0, 0, -0.2, [w, h, 0.24], times([0.93, 0.78, 0.64], 1), SOFT); put('block', 0, h, -0.14, [w * 1.1, tall * 0.08, 0.46], times(TERRA, 0.86), CLOTH);
    const wh = h * 0.56, wy = h * 0.26;
    put('block', 0, wy, -0.04, [w * 0.4, wh, 0.1], times([0.34, 0.24, 0.24], 1), SOFT); put('block', 0, wy + wh * 0.1, 0.03, [w * 0.3, wh * 0.8, 0.05], times([1, 0.82, 0.5], 1.05), GLASS);
    put('block', 0, wy + wh * 0.1, 0.07, [w * 0.025, wh * 0.8, 0.03], times(OAK, 1), WOOD); put('block', 0, wy + wh * 0.5, 0.07, [w * 0.3, wh * 0.04, 0.03], times(OAK, 1), WOOD);
    const ajar = roll(5) < 0.5 ? -1 : 1;
    for (const s of [-1, 1]) { const x = s * w * (s === ajar ? 0.32 : 0.34), z = s === ajar ? 0.16 : 0.03;
      put('block', x, wy, z, [w * 0.22, wh, 0.09], times(c, s === ajar ? 1.14 : 0.96), WOOD);
      for (let i = 0; i < 5; i++) put('block', x, wy + wh * (0.1 + i * 0.18), z + 0.06, [w * 0.17, wh * 0.05, 0.03], times(c, 0.72), WOOD);
      put('block', s * w * 0.45, wy + wh * 0.18, z + 0.03, [w * 0.05, wh * 0.06, 0.04], times(IRON, 1), METAL); }
    put('block', 0, wy - h * 0.05, 0.1, [w * 0.46, h * 0.05, 0.26], times(OAK, 1.1), WOOD);
    for (const s of [-1, 1]) { put('pillar', s * w * 0.12, wy, 0.14, [w * 0.1, h * 0.08, w * 0.1], times(TERRA, 1.05), CLOTH); put('ball', s * w * 0.12, wy + h * 0.07, 0.14, [w * 0.14, h * 0.08, w * 0.12], times(SAGE, 1.1), CLOTH); put('ball', s * w * 0.11, wy + h * 0.13, 0.18, [w * 0.05, h * 0.035, w * 0.05], times(PLUM, 1.3), CLOTH); }
  },
  // Shelves of stoppered jars, each with a label, one of them shaking.
  nobottles: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.94, rows = tall > 2.8 ? 3 : 2, gap = tall / (rows + 0.1);
    for (const s of [-1, 1]) put('block', s * w * 0.48, 0, -0.14, [w * 0.07, tall * 0.98, 0.34], times(OAK, 0.86), WOOD);
    put('block', 0, 0, -0.3, [w, tall * 0.96, 0.08], times(OAK, 0.6), WOOD);
    for (let r = 0; r < rows; r++) { const y = r * gap + tall * 0.06; put('block', 0, y, -0.06, [w, tall * 0.045, 0.5], times(OAK, 1.1), WOOD);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.22, k = 0.72 + roll(3 + r * 4 + i) * 0.34, c = JARS[(i + r * 2 + Math.floor(roll(2) * 5)) % 5], jw = w * 0.17, jh = gap * 0.56 * k, at = y + tall * 0.045;
        put('pillar', x, at, 0, [jw, jh, jw], times(c, 0.96), GLASS); put('ball', x, at + jh - jw * 0.3, 0, [jw * 0.98, jw * 0.56, jw * 0.98], times(c, 1.08), GLASS);
        put('pillar', x, at + jh + jw * 0.14, 0, [jw * 0.4, jw * 0.26, jw * 0.4], times(OAK, 1.25), WOOD);
        put('block', x, at + jh * 0.24, jw * 0.52, [jw * 0.7, jh * 0.42, 0.04], times(CREAM, 1), SOFT); put('block', x, at + jh * 0.42, jw * 0.56, [jw * 0.46, jh * 0.07, 0.03], times(INK, 1.4), SOFT); } }
    put('block', 0, tall * 0.96, -0.1, [w * 1.08, tall * 0.05, 0.42], times(OAK, 0.95), WOOD);
  },
};
