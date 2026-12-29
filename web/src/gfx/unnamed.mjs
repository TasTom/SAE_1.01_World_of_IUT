// The country where nobody can call anybody: a crier's drum with nothing to announce, signposts whose
// boards are blank, washing with a white name tag on every sheet, an empty cradle, a bell that was
// never christened and a great book open at a page of empty lines.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, ROCK = { cls: CLS.STONE };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const OAK = [0.62, 0.44, 0.28], PALE = [0.86, 0.72, 0.52], PAPER = [0.98, 0.96, 0.9], RED = [0.82, 0.28, 0.24], LINEN = [0.95, 0.94, 0.98], LILAC = [0.66, 0.52, 0.84], GOLD = [0.93, 0.76, 0.34], BRONZE = [0.74, 0.55, 0.28], STONE = [0.64, 0.62, 0.7], INK = [0.2, 0.18, 0.3];

export const UNNAMED = {
  // A red drum on a crossed stand, the sticks laid across it: the last notice stops half way.
  criersdrum: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.72, tall * 0.8), y = tall * 0.36;
    for (const s of [-1, 1]) for (const z of [-0.14, 0.14]) put('block', s * w * 0.3, 0, z * w, [w * 0.07, y, w * 0.07], times(OAK, 0.8), WOOD);
    put('block', 0, y * 0.42, 0, [w * 0.68, tall * 0.04, w * 0.08], times(OAK, 0.95), WOOD);
    put('pillar', 0, y, 0, [w * 0.86, tall * 0.34, w * 0.86], times(RED, 1), CLOTH);
    for (const h of [0, 0.32]) put('disc', 0, y + tall * h, 0, [w * 0.94, tall * 0.045, w * 0.94], times(GOLD, 1), METAL);
    put('disc', 0, y + tall * 0.36, 0, [w * 0.82, tall * 0.035, w * 0.82], times(PAPER, 0.95), SOFT);
    for (let i = 0; i < 5; i++) put('block', (i - 2) * w * 0.17, y + tall * 0.06, w * 0.44, [w * 0.022, tall * 0.24, 0.02], times(PAPER, 0.9), CLOTH);
    for (const s of [-1, 1]) { put('block', s * w * 0.12, y + tall * 0.4 + (s > 0 ? tall * 0.022 : 0), s * w * 0.04, [w * 0.66, tall * 0.025, w * 0.05], times(PALE, 1), { ...WOOD, yaw: s * 0.5 }); put('ball', s * w * 0.4, y + tall * 0.405, -w * 0.1 * s, [w * 0.09, w * 0.09, w * 0.09], times(PALE, 1.1), WOOD); }
    put('block', w * 0.52, tall * 0.02, w * 0.3, [w * 0.34, tall * 0.2, 0.03], times(PAPER, 0.9 + roll(2) * 0.1), SOFT);
    put('block', w * 0.44, tall * 0.16, w * 0.33, [w * 0.14, tall * 0.02, 0.01], times(INK, 1.2), CLOTH);
  },
  // Four boards on one post, each pointing its own way, not a word on any of them.
  blankpost: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.8, tall * 0.72);
    put('block', 0, 0, 0, [w * 0.14, tall * 0.92, w * 0.14], times(OAK, 0.78), WOOD);
    put('ball', 0, tall * 0.9, 0, [w * 0.2, w * 0.2, w * 0.2], times(GOLD, 0.9), METAL);
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? -1 : 1, y = tall * (0.74 - i * 0.135), len = w * (0.5 + roll(4 + i) * 0.14), turn = (roll(8 + i) - 0.5) * 0.5;
      put('block', s * len * 0.52, y, w * 0.05 + i * 0.004, [len, tall * 0.085, w * 0.06], times(i % 2 ? LINEN : PALE, 0.98 - i * 0.03), { ...SOFT, yaw: turn });
      put('rockC', s * len * 1.04, y - tall * 0.006, w * 0.05 - s * turn * len, [w * 0.1, tall * 0.095, w * 0.05], times(i % 2 ? LINEN : PALE, 0.94), SOFT);
      put('ball', s * w * 0.03, y + tall * 0.033, w * 0.1, [w * 0.045, w * 0.045, w * 0.03], times(INK, 1.6), METAL);
    }
    put('rockC', w * 0.02, 0, w * 0.04, [w * 0.42, tall * 0.08, w * 0.34], times(STONE, 0.9), ROCK);
  },
  // Washing on a line: every sheet has a white tag waiting for a name.
  washline: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.92, tall * 1.7), top = tall * 0.82;
    for (const s of [-1, 1]) { put('block', s * w * 0.5, 0, 0, [w * 0.05, top + tall * 0.06, w * 0.05], times(OAK, 0.82), WOOD); put('block', s * w * 0.5, top, 0, [w * 0.04, tall * 0.04, w * 0.2], times(OAK, 0.95), WOOD); }
    put('block', 0, top + tall * 0.01, 0, [w, tall * 0.018, w * 0.014], times(PALE, 0.9), WOOD);
    const colours = [LINEN, LILAC, LINEN, [0.96, 0.82, 0.74]];
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * w * 0.235, sw = w * (0.17 + roll(4 + i) * 0.03), sh = tall * (0.36 + roll(10 + i) * 0.14), c = colours[i];
      put('block', x, top - sh, (i % 2) * w * 0.012, [sw, sh, w * 0.022], times(c, 0.94 + roll(16 + i) * 0.1), SOFT);
      put('block', x, top - sh, (i % 2) * w * 0.012 + w * 0.016, [sw * 0.92, tall * 0.025, 0.01], times(c, 0.72), CLOTH);
      put('block', x + sw * 0.24, top - sh * 0.42, (i % 2) * w * 0.012 + w * 0.02, [sw * 0.3, tall * 0.08, 0.01], times(PAPER, 1.02), SOFT);
      for (const s of [-1, 1]) put('block', x + s * sw * 0.34, top - tall * 0.008, w * 0.02, [w * 0.016, tall * 0.055, w * 0.02], times(PALE, 1), WOOD);
    }
    put('pillar', w * 0.36, 0, w * 0.2, [w * 0.2, tall * 0.18, w * 0.2], times(PALE, 0.82), WOOD);
    put('ball', w * 0.36, tall * 0.16, w * 0.2, [w * 0.17, w * 0.09, w * 0.17], times(LINEN, 0.96), SOFT);
  },
  // Rockers, a little hood and a blanket turned down. Nothing in it but a ribbon.
  emptycradle: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.8, tall * 1.5), y = tall * 0.2;
    for (const s of [-1, 1]) { put('rockC', s * w * 0.36, 0, 0, [w * 0.12, tall * 0.16, w * 0.62], times(OAK, 0.8), WOOD); put('ball', s * w * 0.36, tall * 0.07, w * 0.3, [w * 0.09, w * 0.09, w * 0.09], times(OAK, 0.92), WOOD); put('ball', s * w * 0.36, tall * 0.07, -w * 0.3, [w * 0.09, w * 0.09, w * 0.09], times(OAK, 0.92), WOOD); }
    put('block', 0, y, 0, [w * 0.82, tall * 0.08, w * 0.44], times(OAK, 0.95), WOOD);
    for (const s of [-1, 1]) put('block', 0, y + tall * 0.07, s * w * 0.21, [w * 0.82, tall * 0.26, w * 0.05], times(PALE, 0.9), WOOD);
    put('block', -w * 0.39, y + tall * 0.07, 0, [w * 0.05, tall * 0.4, w * 0.44], times(PALE, 0.95), WOOD);
    put('block', w * 0.39, y + tall * 0.07, 0, [w * 0.05, tall * 0.22, w * 0.44], times(PALE, 0.95), WOOD);
    put('ball', -w * 0.27, y + tall * 0.34, 0, [w * 0.34, tall * 0.3, w * 0.46], times(LINEN, 0.96), SOFT);
    put('block', w * 0.08, y + tall * 0.2, 0, [w * 0.52, tall * 0.1, w * 0.38], times(LILAC, 1), CLOTH);
    put('block', -w * 0.16, y + tall * 0.29, 0, [w * 0.12, tall * 0.045, w * 0.4], times(LINEN, 1.04), SOFT);
    put('block', w * 0.1, y + tall * 0.305, w * 0.05, [w * 0.26, tall * 0.02, w * 0.05], times(RED, 1), CLOTH);
    for (let i = 0; i < 3; i++) put('ball', w * (-0.1 + i * 0.14), tall * 0.02, w * 0.38 + (i % 2) * w * 0.04, [w * 0.05, w * 0.05, w * 0.05], times(LILAC, 1.1 + roll(2 + i) * 0.1), SOFT);
  },
  // A bronze bell in a timber frame, hung where nobody can ring it, with one band left smooth.
  blankbell: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.82, tall * 0.8), top = tall * 0.82;
    for (const s of [-1, 1]) { put('block', s * w * 0.44, 0, 0, [w * 0.11, top, w * 0.11], times(OAK, 0.78), WOOD); put('block', s * w * 0.44, 0, 0, [w * 0.14, tall * 0.08, w * 0.5], times(OAK, 0.66), WOOD); }
    put('block', 0, top, 0, [w * 1.02, tall * 0.1, w * 0.16], times(OAK, 0.95), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.21, top + tall * 0.09, 0, [w * 0.52, tall * 0.05, w * 0.22], times(RED, 0.8), ROCK);
    put('block', 0, top - tall * 0.09, 0, [w * 0.08, tall * 0.1, w * 0.08], times(STONE, 0.8), METAL);
    put('ball', 0, top - tall * 0.24, 0, [w * 0.44, tall * 0.18, w * 0.44], times(BRONZE, 1.06), METAL);
    put('pillar', 0, tall * 0.3, 0, [w * 0.5, tall * 0.28, w * 0.5], times(BRONZE, 1), METAL);
    put('disc', 0, tall * 0.42, 0, [w * 0.54, tall * 0.06, w * 0.54], times(BRONZE, 1.3), METAL);
    put('disc', 0, tall * 0.28, 0, [w * 0.68, tall * 0.07, w * 0.68], times(BRONZE, 0.92), METAL);
    put('ball', 0, tall * 0.22, 0, [w * 0.14, w * 0.14, w * 0.14], times(STONE, 0.7 + roll(2) * 0.1), METAL);
    put('block', w * 0.18, tall * 0.04, w * 0.14, [w * 0.03, tall * 0.22, w * 0.03], times(PALE, 0.9), WOOD);
  },
  // A lectern with the registry open: ruled lines, and nothing on any of them.
  bigbook: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.82, tall * 0.9), y = tall * 0.5;
    put('block', 0, 0, 0, [w * 0.52, tall * 0.07, w * 0.4], times(OAK, 0.72), WOOD);
    put('pillar', 0, tall * 0.06, 0, [w * 0.18, tall * 0.44, w * 0.18], times(OAK, 0.92), WOOD);
    put('block', 0, y, -w * 0.02, [w * 0.96, tall * 0.08, w * 0.5], times(OAK, 1.05), WOOD);
    for (const s of [-1, 1]) {
      put('block', s * w * 0.23, y + tall * 0.08, 0, [w * 0.44, tall * 0.05, w * 0.44], times([0.56, 0.3, 0.34], 1), CLOTH);
      put('block', s * w * 0.22, y + tall * 0.125, 0, [w * 0.4, tall * 0.035, w * 0.4], times(PAPER, 0.96), SOFT);
      for (let i = 0; i < 4; i++) put('block', s * w * 0.22, y + tall * 0.162, (i - 1.5) * w * 0.09, [w * (0.3 - roll(4 + i + (s > 0 ? 4 : 0)) * 0.08), tall * 0.006, w * 0.012], times(STONE, 0.8), CLOTH);
    }
    put('block', 0, y + tall * 0.13, 0, [w * 0.03, tall * 0.05, w * 0.42], times(RED, 0.9), CLOTH);
    put('block', w * 0.36, y + tall * 0.17, w * 0.04, [w * 0.04, tall * 0.02, w * 0.28], times(INK, 1.4), { ...METAL, yaw: 0.4 });
    put('ball', w * 0.43, y + tall * 0.18, w * 0.16, [w * 0.09, w * 0.11, w * 0.09], times(INK, 1.2), METAL);
  },
};
