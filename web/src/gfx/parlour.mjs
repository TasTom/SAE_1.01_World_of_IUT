// The country that keeps everything for later: furniture under dust sheets, cakes under glass,
// a yellow dress on its stand, paper lanterns that were never lit, shoes polished for nothing.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, STONE = { cls: CLS.STONE }, GLASS = { cls: CLS.CRYSTAL };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const SHEET = [0.95, 0.9, 0.78], ROSE = [0.9, 0.44, 0.56], PLUM = [0.66, 0.42, 0.72], MUSTARD = [0.96, 0.72, 0.3], SAGE = [0.46, 0.7, 0.52], OAK = [0.66, 0.42, 0.28], YELLOW = [1, 0.82, 0.24], BRASS = [0.98, 0.78, 0.4], INK = [0.24, 0.17, 0.22], CHINA = [0.98, 0.96, 0.92], JAM = [0.84, 0.26, 0.34];
const TAU = Math.PI * 2;
// Folds of a cloth that falls from `y`, all round its front and sides.
const folds = (put, x, y, z, w, d, h, c, n = 7, v = 1) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, shade = v * (i % 2 ? 0.86 : 1.02); put('block', x + u * w, y, z + d / 2, [w / n * 0.96, h * (i % 3 === 1 ? 1.06 : 0.94), 0.16], times(c, shade), CLOTH); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put('block', x + s * w / 2, y, z + (i / 3 - 0.5) * d, [0.16, h * (i % 2 ? 0.96 : 1.04), d / 4 * 0.96], times(c, i % 2 ? 0.82 : 0.94), CLOTH); };
// A paper lantern: round, ribbed, its two caps.
const lantern = (put, x, y, z, r, c) => { put('rockC', x, y, z, [r * 2, r * 2.2, r * 2], times(c, 1.05), CLOTH); for (const q of [0.5, 1.1, 1.7]) put('block', x, y + r * q, z + r * 0.84, [r * 1.6, r * 0.14, 0.1], times(c, 0.76), CLOTH); put('pillar', x, y + r * 2.15, z, [r * 0.9, r * 0.3, r * 0.9], times(INK, 1.4), WOOD); put('pillar', x, y - r * 0.2, z, [r * 0.9, r * 0.3, r * 0.9], times(INK, 1.4), WOOD); put('block', x, y - r * 0.7, z, [r * 0.16, r * 0.5, r * 0.16], times(MUSTARD, 1), CLOTH); };
const shoe = (put, x, y, z, s, v) => { put('rockC', x, y, z, [s * 0.52, s * 0.42, s], times(INK, 1.3 * v), METAL); put('rockC', x, y + s * 0.14, z - s * 0.22, [s * 0.44, s * 0.34, s * 0.44], times(INK, 1.5 * v), METAL); put('block', x - s * 0.06, y + s * 0.3, z + s * 0.14, [s * 0.1, s * 0.05, s * 0.3], times(CHINA, 0.95), METAL); };
const jar = (put, x, y, z, r, c) => { put('pillar', x, y, z, [r * 2, r * 2.1, r * 2], times(c, 1), GLASS); put('pillar', x, y + r * 2.1, z, [r * 1.6, r * 0.5, r * 1.6], times(CHINA, 0.94), CLOTH); put('cap', x, y + r * 2.6, z, [r * 2.3, r * 0.7, r * 2.3], times(ROSE, 1.04), CLOTH); put('block', x, y + r * 0.7, z + r, [r * 1.1, r * 0.8, 0.06], times(CHINA, 0.98), SOFT); };

export const PARLOUR = {
  // An armchair under its sheet: two arms, a back, and one foot that shows.
  shroud: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.6, v = 0.96 + roll(2) * 0.08;
    put('rockC', 0, tall * 0.2, 0, [w * 0.86, tall * 0.56, d], times(SHEET, v), CLOTH);
    put('rockC', -w * 0.04, tall * 0.44, -d * 0.2, [w * 0.7, tall * 0.58, d * 0.56], times(SHEET, v * 1.04), CLOTH);
    for (const s of [-1, 1]) put('rockC', s * w * 0.38, tall * 0.28, d * 0.08, [w * 0.24, tall * 0.34, d * 0.8], times(SHEET, v * 0.92), CLOTH);
    folds(put, 0, 0, d * 0.02, w * 0.92, d * 0.92, tall * 0.36, SHEET, 9, v);
    put('block', w * 0.36, 0, d * 0.56, [w * 0.07, tall * 0.11, w * 0.07], times(OAK, 1.1), WOOD);
    put('block', -w * 0.2, tall * 0.44, d * 0.46, [w * 0.14, tall * 0.1, 0.08], times(ROSE, 1), CLOTH); put('block', -w * 0.24, tall * 0.36, d * 0.48, [w * 0.05, tall * 0.12, 0.06], times(ROSE, 0.86), CLOTH);
  },
  // A cake under a glass dome, its candles never lit.
  belljar: ({ wide, tall }, { put }) => {
    const w = wide;
    put('pillar', 0, 0, 0, [w * 0.3, tall * 0.26, w * 0.3], times(OAK, 0.92), WOOD); put('pillar', 0, tall * 0.26, 0, [w, tall * 0.05, w * 0.86], times(OAK, 1.12), WOOD); put('pillar', 0, tall * 0.31, 0, [w * 0.84, tall * 0.03, w * 0.72], times(CHINA, 1), SOFT);
    for (let i = 0; i < 2; i++) { const r = w * (0.62 - i * 0.2), y = tall * (0.34 + i * 0.17); put('pillar', 0, y, 0, [r, tall * 0.15, r * 0.86], times(i ? CHINA : ROSE, 1), CLOTH); put('pillar', 0, y + tall * 0.13, 0, [r * 1.05, tall * 0.035, r * 0.9], times(i ? ROSE : CHINA, 1.04), SOFT); }
    for (let i = 0; i < 4; i++) put('block', (i - 1.5) * w * 0.09, tall * 0.69, (i % 2) * w * 0.06, [w * 0.028, tall * 0.1, w * 0.028], times(i % 2 ? MUSTARD : SAGE, 1.1), CLOTH);
    for (const s of [-1, 1]) { put('block', s * w * 0.44, tall * 0.33, w * 0.1, [w * 0.035, tall * 0.42, w * 0.035], times(CHINA, 1), GLASS); put('block', s * w * 0.34, tall * 0.75, w * 0.08, [w * 0.035, tall * 0.11, w * 0.035], times(CHINA, 1), GLASS); put('block', s * w * 0.18, tall * 0.85, w * 0.06, [w * 0.18, tall * 0.02, w * 0.035], times(CHINA, 1), GLASS); }
    put('block', 0, tall * 0.87, w * 0.05, [w * 0.2, tall * 0.02, w * 0.035], times(CHINA, 1), GLASS); put('rockC', 0, tall * 0.88, 0, [w * 0.16, tall * 0.11, w * 0.16], times(CHINA, 0.94), GLASS);
  },
  // The yellow dress, on its stand, a sheet slipping off one shoulder.
  dressform: ({ wide, tall }, { put }) => {
    const w = wide;
    for (const [x, z] of [[-1, 1], [1, 1], [0, -1]]) put('block', x * w * 0.2, 0, z * w * 0.14, [w * 0.09, tall * 0.08, w * 0.09], times(OAK, 1), WOOD); put('block', 0, tall * 0.04, 0, [w * 0.09, tall * 0.24, w * 0.09], times(OAK, 0.9), WOOD);
    // Skirt in four tiers, bodice, waist ribbon, neck knob.
    for (let i = 0; i < 4; i++) put('pillar', 0, tall * (0.2 + i * 0.1), 0, [w * (0.96 - i * 0.17), tall * 0.11, w * (0.7 - i * 0.11)], times(YELLOW, i % 2 ? 0.9 : 1.04), CLOTH);
    for (let i = 0; i < 5; i++) put('block', (i - 2) * w * 0.18, tall * 0.19, w * 0.35, [w * 0.11, tall * 0.06, 0.08], times(YELLOW, 0.82), CLOTH);
    put('rockC', 0, tall * 0.56, 0, [w * 0.46, tall * 0.26, w * 0.34], times(YELLOW, 1.06), CLOTH); put('pillar', 0, tall * 0.57, 0, [w * 0.4, tall * 0.035, w * 0.3], times(PLUM, 1), CLOTH); put('block', w * 0.06, tall * 0.46, w * 0.26, [w * 0.07, tall * 0.13, 0.07], times(PLUM, 0.9), CLOTH);
    for (const s of [-1, 1]) put('rockC', s * w * 0.24, tall * 0.7, 0, [w * 0.22, tall * 0.1, w * 0.24], times(YELLOW, 0.96), CLOTH);
    put('pillar', 0, tall * 0.8, 0, [w * 0.14, tall * 0.08, w * 0.14], times([0.92, 0.82, 0.66], 1), CLOTH); put('rockC', 0, tall * 0.87, 0, [w * 0.17, tall * 0.08, w * 0.17], times(OAK, 1.2), WOOD);
    put('rockC', -w * 0.34, tall * 0.4, -w * 0.08, [w * 0.3, tall * 0.4, w * 0.3], times(SHEET, 1), CLOTH); folds(put, -w * 0.34, 0.02, -w * 0.08, w * 0.3, w * 0.28, tall * 0.42, SHEET, 4);
  },
  // A post with three paper lanterns that were never lit.
  lanternpost: ({ wide, tall }, { put, roll }) => {
    const w = wide, shades = [ROSE, MUSTARD, SAGE, PLUM], first = Math.floor(roll(3) * 4);
    put('rockC', 0, 0, 0, [w * 0.3, 0.3, w * 0.26], times([0.62, 0.54, 0.52], 1), STONE); put('block', 0, 0, 0, [0.2, tall * 0.94, 0.2], times(OAK, 0.92), WOOD); put('block', 0, tall * 0.9, 0.04, [w * 0.94, 0.14, 0.14], times(OAK, 1.1), WOOD);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.38, drop = tall * (i === 1 ? 0.3 : 0.2), r = w * 0.13; put('block', x, tall * 0.9 - drop * 0.4, 0.18, [0.04, drop * 0.4, 0.04], times(INK, 1), WOOD); lantern(put, x, tall * 0.9 - drop * 0.4 - r * 2.4, 0.18, r, shades[(first + i) % 4]); }
    put('cap', 0, tall * 0.94, 0, [0.4, 0.24, 0.4], times(JAM, 1), WOOD);
  },
  // The good china in its dresser: plates on edge, cups on hooks, a drawer that stays shut.
  dresser: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.34;
    put('block', 0, 0, 0, [w, tall * 0.34, d], times(OAK, 1), WOOD); put('block', 0, tall * 0.34, 0, [w * 1.04, tall * 0.035, d * 1.12], times(OAK, 1.3), WOOD);
    for (const s of [-1, 1]) { put('block', s * w * 0.24, tall * 0.04, d * 0.5, [w * 0.42, tall * 0.18, 0.08], times(OAK, 0.82), WOOD); put('rockC', s * w * 0.07, tall * 0.12, d * 0.54, [w * 0.04, w * 0.04, 0.07], times(BRASS, 1.1), METAL); }
    put('block', 0, tall * 0.24, d * 0.5, [w * 0.9, tall * 0.075, 0.08], times(OAK, 1.16), WOOD); put('rockC', 0, tall * 0.26, d * 0.55, [w * 0.06, w * 0.035, 0.07], times(BRASS, 1.1), METAL);
    put('block', 0, tall * 0.34, -d * 0.36, [w * 0.94, tall * 0.6, d * 0.14], times(OAK, 0.78), WOOD); for (const s of [-1, 1]) put('block', s * w * 0.47, tall * 0.34, -d * 0.1, [w * 0.06, tall * 0.62, d * 0.6], times(OAK, 1.05), WOOD);
    for (let r = 0; r < 2; r++) { const y = tall * (0.38 + r * 0.26); put('block', 0, y, -d * 0.08, [w * 0.92, tall * 0.025, d * 0.6], times(OAK, 1.2), WOOD);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.21; put('pillar', x, y + tall * 0.02, -d * 0.16, [w * 0.17, tall * 0.16, 0.08], times(CHINA, 0.94 + (i % 2) * 0.08), SOFT); put('rockC', x, y + tall * 0.07, -d * 0.11, [w * 0.07, w * 0.07, 0.06], times(r ? SAGE : ROSE, 1.04), CLOTH); }
      for (let i = 0; i < 3; i++) if (roll(4 + r * 3 + i) < 0.8) put('pillar', (i - 1) * w * 0.24, y + tall * 0.02, d * 0.12, [w * 0.09, tall * 0.065, w * 0.09], times(i === 1 ? PLUM : CHINA, 1.04), GLASS); }
    put('block', 0, tall * 0.94, -d * 0.06, [w * 1.06, tall * 0.05, d * 0.82], times(OAK, 1.3), WOOD);
  },
  // Boxes nobody opened, one on the other, ribbons and tissue paper.
  tissuebox: ({ wide, tall }, { put, roll }) => {
    const w = wide, shades = [ROSE, SAGE, PLUM, MUSTARD], first = Math.floor(roll(5) * 4);
    const box = (x, y, z, bw, bh, i) => { const c = shades[(first + i) % 4]; put('block', x, y, z, [bw, bh, bw * 0.74], times(c, 0.96), CLOTH); put('block', x, y + bh, z, [bw * 1.08, bh * 0.2, bw * 0.82], times(c, 1.14), CLOTH); put('block', x, y, z + bw * 0.375, [bw * 0.12, bh * 1.22, 0.06], times(CHINA, 1), CLOTH); put('rockC', x, y + bh * 1.2, z + bw * 0.1, [bw * 0.3, bh * 0.3, bw * 0.24], times(CHINA, 0.96), CLOTH); };
    box(-w * 0.24, 0, 0, w * 0.46, tall * 0.42, 0); box(w * 0.26, 0, w * 0.06, w * 0.4, tall * 0.34, 1); box(-w * 0.18, tall * 0.52, -w * 0.02, w * 0.34, tall * 0.28, 2);
    put('rockC', w * 0.26, tall * 0.42, w * 0.1, [w * 0.24, tall * 0.18, w * 0.2], times(SHEET, 1.04), SOFT);
  },
  // The bandstand of the ball: instruments under sheets, bunting hung and faded.
  bandstand: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.66, shades = [ROSE, MUSTARD, SAGE, PLUM];
    put('block', 0, 0, 0, [w, tall * 0.11, d], times([0.72, 0.56, 0.5], 1), STONE); put('block', 0, tall * 0.11, 0, [w * 1.04, tall * 0.03, d * 1.06], times(OAK, 1.2), WOOD);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { put('block', sx * w * 0.45, tall * 0.13, sz * d * 0.42, [w * 0.045, tall * 0.56, w * 0.045], times(CHINA, 0.92), WOOD); }
    for (let i = 0; i < 4; i++) { const s = 1.14 - i * 0.26; put('block', 0, tall * (0.69 + i * 0.065), 0, [w * s, tall * 0.07, d * s * 1.04], times(i % 2 ? CHINA : ROSE, i % 2 ? 0.96 : 1), CLOTH); }
    put('cap', 0, tall * 0.94, 0, [w * 0.1, tall * 0.1, w * 0.1], times(BRASS, 1.1), METAL);
    for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; put('block', u * w * 0.88, tall * (0.62 - (0.25 - u * u) * 0.2), d * 0.46, [w * 0.06, tall * 0.065, 0.06], times(shades[i % 4], 1.06), CLOTH); }
    // A drum, a harp and something long, all covered.
    put('rockC', -w * 0.2, tall * 0.14, 0, [w * 0.26, tall * 0.22, w * 0.26], times(SHEET, 1), CLOTH); put('rockC', w * 0.14, tall * 0.14, -d * 0.1, [w * 0.2, tall * 0.4, w * 0.18], times(SHEET, 0.94), CLOTH); put('rockC', w * 0.3, tall * 0.14, d * 0.12, [w * 0.14, tall * 0.18, w * 0.14], times(SHEET, 1.06), CLOTH);
    if (roll(6) < 0.6) put('block', -w * 0.2, tall * 0.36, d * 0.08, [w * 0.04, tall * 0.14, w * 0.04], times(BRASS, 1), METAL);
  },
  // A stand of shoes, all shining, none ever worn; the tins beside.
  shoeshine: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.36;
    for (const s of [-1, 1]) put('block', s * w * 0.42, 0, 0, [w * 0.07, tall * 0.34, d * 0.8], times(OAK, 0.9), WOOD);
    put('block', 0, tall * 0.34, 0, [w, tall * 0.07, d], times(OAK, 1.2), WOOD); put('block', 0, tall * 0.08, -d * 0.1, [w * 0.84, tall * 0.05, d * 0.5], times(OAK, 1), WOOD);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.22; for (const s of [-1, 1]) shoe(put, x + s * w * 0.045, tall * 0.41, 0, w * 0.16, i % 2 ? 1 : 1.35); }
    for (let i = 0; i < 5; i++) put('pillar', (i - 2) * w * 0.16, tall * 0.13, d * 0.04, [w * 0.1, tall * (0.09 + (roll(7 + i) < 0.4 ? 0.09 : 0)), w * 0.1], times(i % 2 ? BRASS : [0.34, 0.26, 0.3], 1), METAL);
    put('block', w * 0.34, tall * 0.42, d * 0.42, [w * 0.16, tall * 0.07, w * 0.08], times(MUSTARD, 1), CLOTH);
  },
  // Shelves of preserves, each with its cloth hat and its date.
  jarwall: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.24, shades = [JAM, [0.56, 0.12, 0.34], [0.98, 0.64, 0.18], [0.44, 0.6, 0.22]];
    for (const s of [-1, 1]) put('block', s * w * 0.48, 0, 0, [w * 0.05, tall * 0.98, d], times(OAK, 0.9), WOOD); put('block', 0, 0, -d * 0.44, [w * 0.94, tall * 0.96, d * 0.1], times(OAK, 0.62), WOOD);
    for (let r = 0; r < 3; r++) { const y = tall * (0.04 + r * 0.32); put('block', 0, y, 0, [w * 0.96, tall * 0.035, d], times(OAK, 1.2), WOOD);
      for (let i = 0; i < 5; i++) if (roll(8 + r * 5 + i) < 0.92) jar(put, (i - 2) * w * 0.18, y + tall * 0.035, d * 0.14, w * 0.062, shades[(i + r) % 4]); }
    put('block', 0, tall * 0.97, 0, [w * 1.02, tall * 0.045, d * 1.1], times(OAK, 1.3), WOOD);
  },
};
