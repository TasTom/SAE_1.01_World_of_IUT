// The country where everybody wins: podiums with nothing but first steps, cups as tall as
// children, skittles standing for once, dice, a lottery wheel, bunting and rosettes on posts.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const RED = [0.86, 0.27, 0.22], GOLD = [1, 0.79, 0.3], CREAM = [0.98, 0.93, 0.8], GREEN = [0.4, 0.66, 0.34], PLUM = [0.62, 0.3, 0.52], OAK = [0.66, 0.43, 0.24], INK = [0.24, 0.14, 0.16], BLUE = [0.3, 0.52, 0.76];
const FLAGS = [RED, GOLD, CREAM, GREEN, PLUM];
const LANES = [[-0.32, 0], [-0.12, 0.34], [0.1, -0.06], [0.3, 0.26], [0.0, -0.4]];
// A ribbon rosette: a ring of petals, a heart, and two tails.
const rosette = (put, x, y, z, r, c) => {
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; put('ball', x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74 - r * 0.3, z, [r * 0.62, r * 0.62, r * 0.22], times(c, i % 2 ? 1.12 : 0.92), CLOTH); }
  put('ball', x, y - r * 0.42, z + r * 0.16, [r * 0.86, r * 0.86, r * 0.3], times(CREAM, 1), SOFT); put('ball', x, y - r * 0.24, z + r * 0.34, [r * 0.42, r * 0.42, r * 0.2], times(GOLD, 1.05), METAL);
  for (const s of [-1, 1]) { put('block', x + s * r * 0.34, y - r * 2.1, z - r * 0.05, [r * 0.34, r * 1.45, r * 0.12], times(c, s < 0 ? 1 : 0.84), CLOTH); put('rockC', x + s * r * 0.42, y - r * 2.34, z - r * 0.05, [r * 0.36, r * 0.34, r * 0.14], times(c, s < 0 ? 0.9 : 0.74), CLOTH); }
};

export const CHAMPIONS = {
  // A podium of first places only, side by side, each with its own number one.
  podium: ({ wide, tall }, { put, roll }) => {
    const n = 4, w = wide / n;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, h = tall * (0.56 + roll(3 + i) * 0.22), c = [RED, GREEN, PLUM, BLUE][(i + Math.floor(roll(2) * 4)) % 4];
      put('block', x, 0, 0, [w * 0.94, h, w * 0.9], times(c, 1), WOOD); put('block', x, h, 0, [w, tall * 0.08, w * 0.98], times(GOLD, 1), METAL);
      put('block', x, h * 0.22, w * 0.47, [w * 0.14, h * 0.56, 0.08], times(CREAM, 1), SOFT); put('block', x - w * 0.1, h * 0.62, w * 0.47, [w * 0.16, h * 0.1, 0.08], times(CREAM, 1), SOFT); put('block', x, h * 0.18, w * 0.47, [w * 0.4, h * 0.09, 0.08], times(CREAM, 0.96), SOFT); }
  },
  // A cup taller than a child, two handles, a ribbon tied to one of them.
  bigcup: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide, tall * 0.62), gold = roll(2) < 0.28 ? [0.86, 0.9, 0.94] : GOLD;
    put('block', 0, 0, 0, [w * 0.62, tall * 0.12, w * 0.46], times(OAK, 0.82), WOOD); put('block', 0, tall * 0.04, w * 0.24, [w * 0.34, tall * 0.05, 0.06], times(CREAM, 1), SOFT);
    put('pillar', 0, tall * 0.12, 0, [w * 0.14, tall * 0.2, w * 0.14], times(gold, 0.92), METAL); put('ball', 0, tall * 0.18, 0, [w * 0.24, w * 0.14, w * 0.24], times(gold, 1.08), METAL);
    put('ball', 0, tall * 0.3, 0, [w * 0.66, tall * 0.34, w * 0.5], times(gold, 0.98), METAL); put('pillar', 0, tall * 0.46, 0, [w * 0.66, tall * 0.34, w * 0.5], times(gold, 1.02), METAL); put('pillar', 0, tall * 0.8, 0, [w * 0.76, tall * 0.05, w * 0.58], times(gold, 1.18), METAL);
    for (const s of [-1, 1]) { put('block', s * w * 0.44, tall * 0.68, 0, [w * 0.2, tall * 0.05, w * 0.1], times(gold, 1), METAL); put('block', s * w * 0.53, tall * 0.46, 0, [w * 0.08, tall * 0.26, w * 0.1], times(gold, 1.06), METAL); put('block', s * w * 0.42, tall * 0.44, 0, [w * 0.2, tall * 0.05, w * 0.1], times(gold, 0.9), METAL); }
    put('block', 0, tall * 0.62, w * 0.27, [w * 0.14, tall * 0.1, 0.05], times(CREAM, 1), SOFT);
    if (roll(5) < 0.7) rosette(put, w * 0.46, tall * 0.62, w * 0.3, w * 0.14, roll(6) < 0.5 ? RED : PLUM);
  },
  // Three skittles, one of them leaning, and the ball that has stopped short.
  skittles: ({ wide, tall }, { put, roll }) => {
    const h = tall * 0.9, gap = wide * 0.24;
    for (let i = 0; i < 3; i++) { const x = (i - 1) * gap, z = i === 1 ? -wide * 0.12 : wide * 0.04, k = i === 1 ? 1 : 0.86;
      put('ball', x, 0, z, [wide * 0.17, h * 0.46 * k, wide * 0.17], times(CREAM, 0.98), WOOD); put('pillar', x, h * 0.34 * k, z, [wide * 0.075, h * 0.34 * k, wide * 0.075], times(CREAM, 1), WOOD);
      put('pillar', x, h * 0.46 * k, z, [wide * 0.088, h * 0.06, wide * 0.088], times(RED, 1.05), CLOTH); put('pillar', x, h * 0.55 * k, z, [wide * 0.088, h * 0.04, wide * 0.088], times(RED, 0.9), CLOTH); put('ball', x, h * 0.64 * k, z, [wide * 0.13, h * 0.2, wide * 0.13], times(CREAM, 1.04), WOOD); }
    const c = [BLUE, GREEN, RED][Math.floor(roll(3) * 2.99)], bx = (roll(4) < 0.5 ? -1 : 1) * wide * 0.4;
    put('ball', bx, 0, wide * 0.2, [wide * 0.2, wide * 0.2, wide * 0.2], times(c, 0.95), WOOD); for (let i = 0; i < 3; i++) put('ball', bx + (i - 1) * wide * 0.03, wide * (0.11 + (i === 1 ? 0.04 : 0)), wide * 0.3, [wide * 0.022, wide * 0.022, 0.03], times(INK, 1), SOFT);
  },
  // A great die on one corner of its own, pips front and top.
  bigdie: ({ wide, tall }, { put, roll }) => {
    const s = Math.min(wide * 0.78, tall * 0.9), c = [CREAM, RED, GREEN][Math.floor(roll(2) * 2.99)], pip = c === CREAM ? INK : CREAM, face = 1 + Math.floor(roll(3) * 6);
    put('block', 0, 0, 0, [s, s, s * 0.8], times(c, 0.98), SOFT); put('block', 0, s, 0, [s * 0.96, s * 0.04, s * 0.77], times(c, 1.12), SOFT);
    const spots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[face];
    for (const [u, v] of spots) put('ball', u * s * 0.27, s * (0.42 + v * 0.27), s * 0.4, [s * 0.16, s * 0.16, 0.08], times(pip, 1), SOFT);
    for (const u of [-1, 1]) put('ball', u * s * 0.22, s * 1.01, u * s * 0.16, [s * 0.15, 0.05, s * 0.12], times(pip, 1), SOFT);
  },
  // The lottery wheel: twelve slices on a stand, and every one of them a ham.
  tombola: ({ wide, tall }, { put, roll }) => {
    const r = Math.min(wide * 0.42, tall * 0.36), cy = tall * 0.58;
    for (const s of [-1, 1]) { put('block', s * wide * 0.22, 0, -0.2, [wide * 0.07, cy, wide * 0.07], times(OAK, 0.9), WOOD); put('block', s * wide * 0.22, 0, -0.1, [wide * 0.14, tall * 0.05, wide * 0.3], times(OAK, 0.72), WOOD); }
    put('block', 0, tall * 0.22, -0.2, [wide * 0.5, tall * 0.05, 0.12], times(OAK, 1.1), WOOD);
    const turn = roll(4) * 6.28;
    for (let i = 0; i < 24; i++) { const a = turn + i / 24 * Math.PI * 2, c = [RED, CREAM, GOLD, CREAM][Math.floor(i / 2) % 4];
      for (const k of [0.34, 0.6, 0.86]) put('block', Math.cos(a) * r * k, cy + Math.sin(a) * r * k - r * 0.13, 0.02 * k, [r * (0.14 + k * 0.13), r * 0.26, 0.14], times(c, 0.92 + k * 0.1), CLOTH);
      put('ball', Math.cos(a) * r * 1.04, cy + Math.sin(a) * r * 1.04 - r * 0.06, 0.1, [r * 0.11, r * 0.11, 0.1], times(i % 2 ? GOLD : OAK, 1.1), METAL); }
    put('ball', 0, cy - r * 0.16, 0.14, [r * 0.34, r * 0.34, 0.2], times(GOLD, 1.14), METAL);
    put('rockC', 0, cy + r * 1.1, 0.16, [r * 0.2, r * 0.26, 0.14], times(PLUM, 1.1), CLOTH); put('block', 0, cy + r * 1.3, 0.1, [r * 0.1, r * 0.14, 0.1], times(OAK, 1), WOOD);
  },
  // Two posts and a string of little flags, sagging in the middle.
  bunting: ({ wide, tall }, { put, roll }) => {
    for (const s of [-1, 1]) { put('block', s * wide * 0.48, 0, 0, [0.16, tall * 0.96, 0.16], times(OAK, 1), WOOD); put('ball', s * wide * 0.48, tall * 0.95, 0, [0.3, 0.3, 0.3], times(GOLD, 1.05), METAL); }
    const n = 13, first = Math.floor(roll(3) * 5);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = (u - 0.5) * wide * 0.96, y = tall * (0.9 - Math.sin(u * Math.PI) * 0.16), c = FLAGS[(first + i) % 5];
      put('block', x, y, 0.02, [wide * 0.96 / n * 1.05, 0.05, 0.06], times(OAK, 1.2), CLOTH);
      for (let k = 0; k < 3; k++) put('block', x, y - tall * 0.05 * (k + 1), 0.04, [wide * 0.056 * (1 - k * 0.3), tall * 0.052, 0.07], times(c, 1.06 - k * 0.08), CLOTH); }
  },
  // A rosette as wide as a plate at the top of a post.
  rosettepost: ({ wide, tall }, { put, roll }) => {
    const c = [RED, GOLD, PLUM, GREEN, BLUE][Math.floor(roll(2) * 4.99)], r = Math.min(wide * 0.3, tall * 0.16);
    put('block', 0, 0, -0.1, [wide * 0.1, tall * 0.78, wide * 0.1], times(OAK, 0.95), WOOD); put('rockC', 0, 0, -0.1, [wide * 0.34, tall * 0.06, wide * 0.3], times([0.56, 0.48, 0.42], 1), SOFT);
    rosette(put, 0, tall * 0.84, 0.06, r, c);
    for (let i = 0; i < 4; i++) { const [u, v] = LANES[i]; if (roll(8 + i) < 0.6) put('rockC', u * wide, 0, v * wide * 0.6, [wide * 0.09, tall * 0.02, wide * 0.09], times(FLAGS[i], 1.05), CLOTH); }
  },
};
