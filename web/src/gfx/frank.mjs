// The country where nobody lies: a fruit stall that says its apples are middling, boards covered in
// notes that say exactly what was meant, tall glasses that flatter nobody (and one that somebody has
// covered with a sheet), hedges clipped so that nothing can be hidden behind them, and plain benches.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, ROCK = { cls: CLS.STONE }, GLASS = { cls: CLS.CRYSTAL }, GREEN = { cls: CLS.GRASS };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const OAK = [0.68, 0.47, 0.28], PALE = [0.86, 0.68, 0.46], PAPER = [0.98, 0.95, 0.85], RED = [0.84, 0.22, 0.2], LINEN = [0.95, 0.96, 0.97], SILVER = [0.68, 0.84, 0.97], GOLD = [0.93, 0.74, 0.32], SLATE = [0.19, 0.25, 0.3], INK = [0.18, 0.16, 0.24], LEAF = [0.32, 0.56, 0.28], STONE = [0.66, 0.66, 0.7];
const FRUIT = [[0.86, 0.2, 0.18], [0.66, 0.76, 0.24], [0.9, 0.46, 0.2]];

export const CANDOUR = {
  // Superb apples under a striped awning, and a slate that says what they are worth.
  applestall: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.82, tall * 1.45), y = tall * 0.34;
    for (const s of [-1, 1]) for (const z of [-0.17, 0.17]) put('block', s * w * 0.46, 0, z * w, [w * 0.05, z < 0 ? tall * 0.9 : tall * 0.72, w * 0.05], times(OAK, 0.82), WOOD);
    put('block', 0, y - tall * 0.06, 0, [w, tall * 0.08, w * 0.42], times(OAK, 1.05), WOOD);
    put('block', 0, y - tall * 0.2, w * 0.21, [w * 0.96, tall * 0.14, 0.04], times(PALE, 0.82), WOOD);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const c = FRUIT[(i < 4 ? 0 : i < 6 ? 1 : 2)], d = w * 0.105; put('ball', (i - 3) * w * 0.128 + (r % 2) * w * 0.03, y + tall * 0.015 + (2 - r) * tall * 0.028, (r - 1) * w * 0.11, [d, d * 0.9, d], times(c, 0.9 + roll(4 + r * 7 + i) * 0.22), SOFT); }
    for (let i = 0; i < 6; i++) put('block', (i - 2.5) * w * 0.18, tall * (0.8 - (i % 2) * 0.004), w * 0.02, [w * 0.182, tall * 0.075, w * 0.52], times(i % 2 ? LINEN : RED, 1), CLOTH);
    for (let i = 0; i < 6; i++) put('rockC', (i - 2.5) * w * 0.18, tall * 0.73, w * 0.28, [w * 0.17, tall * 0.08, 0.05], times(i % 2 ? LINEN : RED, 0.92), CLOTH);
    put('block', w * 0.3, y - tall * 0.18, w * 0.26, [w * 0.24, tall * 0.19, 0.04], times(SLATE, 1), ROCK);
    for (let i = 0; i < 2; i++) put('block', w * 0.3, y - tall * (0.07 + i * 0.065), w * 0.29, [w * (0.17 - i * 0.05), tall * 0.022, 0.02], times(PAPER, 1), SOFT);
    put('pillar', -w * 0.56, 0, w * 0.2, [w * 0.17, tall * 0.18, w * 0.17], times(PALE, 0.9), WOOD);
    for (let i = 0; i < 3; i++) put('ball', -w * 0.56 + (i - 1) * w * 0.045, tall * 0.16, w * 0.2 + (i % 2) * w * 0.04, [w * 0.085, w * 0.08, w * 0.085], times(FRUIT[1], 0.8 + i * 0.1), SOFT);
  },
  // Two posts, a little roof, and every plain sentence of the week pinned up.
  noticeboard: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.84, tall * 0.84), y = tall * 0.32, h = tall * 0.48;
    for (const s of [-1, 1]) put('block', s * w * 0.46, 0, 0, [w * 0.08, tall * 0.86, w * 0.08], times(OAK, 0.85), WOOD);
    put('block', 0, y, 0, [w * 0.9, h, w * 0.06], times(PALE, 0.78), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.25, tall * 0.82, 0, [w * 0.58, tall * 0.055, w * 0.24], times(RED, 0.8), { ...ROCK, yaw: 0 });
    put('block', 0, tall * 0.87, 0, [w * 0.34, tall * 0.05, w * 0.22], times(RED, 0.95), ROCK);
    for (let i = 0; i < 9; i++) { const pw = w * (0.18 + roll(4 + i) * 0.08), ph = h * (0.2 + roll(14 + i) * 0.08), x = ((i % 3) - 1) * w * 0.27 + (roll(24 + i) - 0.5) * w * 0.05, at = y + h * (0.06 + Math.floor(i / 3) * 0.31) + (roll(34 + i) - 0.5) * h * 0.05;
      put('block', x, at, w * 0.04 + i * 0.002, [pw, ph, 0.02], times(PAPER, 0.88 + roll(44 + i) * 0.14), SOFT);
      for (let k = 0; k < 2; k++) put('block', x - pw * 0.06, at + ph * (0.26 + k * 0.28), w * 0.056, [pw * (0.66 - k * 0.22), ph * 0.11, 0.01], times(INK, 1.2), CLOTH);
      put('ball', x, at + ph * 0.86, w * 0.064, [w * 0.03, w * 0.03, w * 0.03], times(i % 2 ? RED : GOLD, 1), METAL); }
  },
  // A tall glass on two feet, turned to the road: whoever passes gets the truth without asking.
  mirrorstand: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.66, tall * 0.56), y = tall * 0.2, h = tall * 0.66;
    for (const s of [-1, 1]) { put('block', s * w * 0.5, 0, 0, [w * 0.12, tall * 0.07, w * 0.44], times(OAK, 0.75), WOOD); put('block', s * w * 0.5, 0, 0, [w * 0.085, tall * 0.62, w * 0.085], times(OAK, 0.95), WOOD); put('ball', s * w * 0.5, tall * 0.6, 0, [w * 0.14, w * 0.14, w * 0.14], times(GOLD, 1), METAL); }
    put('block', 0, y, 0, [w * 0.82, h, w * 0.07], times(OAK, 1.1), WOOD);
    put('disc', 0, y + h - w * 0.05, 0, [w * 0.82, w * 0.14, w * 0.07], times(OAK, 1.1), WOOD);
    put('ball', 0, y + h - w * 0.04, 0, [w * 0.46, w * 0.24, w * 0.09], times(GOLD, 0.95), METAL);
    put('block', 0, y + tall * 0.035, w * 0.045, [w * 0.66, h - tall * 0.07, 0.02], times(SILVER, 0.92 + roll(2) * 0.12), GLASS);
    for (let i = 0; i < 4; i++) put('block', -w * 0.18 + i * w * 0.06, y + h * (0.2 + i * 0.17), w * 0.062, [w * 0.05, h * 0.2, 0.01], times(LINEN, 1.05), GLASS);
  },
  // The same glass under a dust sheet: somebody could not bear to look, and said so.
  veiledmirror: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.66, tall * 0.56), top = tall * 0.86;
    for (const s of [-1, 1]) put('block', s * w * 0.48, 0, 0, [w * 0.12, tall * 0.07, w * 0.44], times(OAK, 0.75), WOOD);
    put('block', 0, tall * 0.1, -w * 0.03, [w * 0.78, tall * 0.7, w * 0.08], times(OAK, 0.9), WOOD);
    put('ball', 0, top - w * 0.2, 0, [w * 0.92, w * 0.34, w * 0.3], times(LINEN, 0.96), SOFT);
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * w * 0.15, low = tall * (0.12 + roll(4 + i) * 0.22); put('block', x, low, w * (0.06 + (i % 2) * 0.035), [w * 0.17, top - w * 0.12 - low, 0.05], times(LINEN, 0.86 + (i % 2) * 0.13), SOFT); }
    put('rockC', w * 0.34, tall * 0.05, w * 0.12, [w * 0.3, tall * 0.12, w * 0.14], times(LINEN, 0.88), SOFT);
    put('block', -w * 0.02, tall * 0.56, w * 0.12, [w * 0.86, tall * 0.022, 0.03], times([0.62, 0.5, 0.42], 1), CLOTH);
  },
  // Clipped square and low: nobody can talk behind it without being seen.
  cuthedge: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.9, tall * 2.6), n = 4;
    put('block', 0, 0, 0, [w * 1.02, tall * 0.07, w * 0.28], times(STONE, 0.9), ROCK);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w / n, h = tall * (0.52 + roll(2 + i) * 0.035);
      put('block', x, tall * 0.06, 0, [w / n * 1.02, h, w * 0.23], times(LEAF, 0.9 + (i % 2) * 0.14), GREEN);
      put('block', x, tall * 0.06 + h, 0, [w / n * 0.96, tall * 0.04, w * 0.2], times(LEAF, 1.34), GREEN);
      for (let k = 0; k < 5; k++) put('rockC', x + (roll(10 + i * 5 + k) - 0.5) * w / n * 0.8, tall * (0.12 + roll(30 + i * 5 + k) * 0.38), w * 0.115, [w * 0.04, tall * 0.07, 0.04], times(LEAF, 0.7 + roll(50 + i + k) * 0.75), GREEN); }
    if (roll(3) < 0.5) { put('block', w * 0.2, tall * 0.42, w * 0.135, [w * 0.14, tall * 0.13, 0.02], times(PAPER, 1), SOFT); put('block', w * 0.2, tall * 0.47, w * 0.15, [w * 0.09, tall * 0.02, 0.01], times(INK, 1.2), CLOTH); }
  },
  // A bench with no cushion and no name carved in it, only what was said on it.
  plainbench: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.86, tall * 2.4), y = tall * 0.34;
    for (const s of [-1, 1]) { put('block', s * w * 0.42, 0, 0, [w * 0.07, y, w * 0.28], times(STONE, 0.95), ROCK); put('block', s * w * 0.42, y, -w * 0.12, [w * 0.05, tall * 0.42, w * 0.05], times(OAK, 0.8), WOOD); }
    for (let i = 0; i < 3; i++) put('block', 0, y, (i - 1) * w * 0.095, [w, tall * 0.07, w * 0.082], times(PALE, 0.88 + i * 0.08), WOOD);
    for (let i = 0; i < 2; i++) put('block', 0, y + tall * (0.18 + i * 0.16), -w * 0.13, [w, tall * 0.1, w * 0.04], times(PALE, 0.95 + i * 0.07), WOOD);
    for (let i = 0; i < 3; i++) put('block', w * (-0.24 + roll(4 + i) * 0.1) + i * w * 0.035, y + tall * 0.071, w * 0.08, [w * 0.012, tall * 0.008, w * 0.07], times(INK, 1), CLOTH);
  },
};
