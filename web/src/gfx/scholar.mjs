// The country that knows everything: labels as big as doors, towers of books, globes on their
// stands, signposts that point every way, cabinets of small drawers, and great slates.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL }, LEAF = { cls: CLS.GRASS };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const PARCH = [0.96, 0.84, 0.56], OCHRE = [0.95, 0.66, 0.24], CHALK = [0.97, 0.95, 0.88], RED = [0.84, 0.28, 0.2], SAGE = [0.44, 0.66, 0.36], PLUM = [0.56, 0.36, 0.68], SLATE = [0.16, 0.27, 0.22], OAK = [0.64, 0.4, 0.24], BRASS = [0.98, 0.76, 0.34], INK = [0.3, 0.18, 0.2], SEA = [0.3, 0.6, 0.78];
const COVERS = [RED, SAGE, PLUM, OCHRE, [0.24, 0.42, 0.66]];
// One big book lying flat: two boards, the pages, a gilt band on the spine side.
const volume = (put, x, y, z, w, h, d, c) => {
  put('block', x, y, z, [w, h * 0.2, d], times(c, 0.94), CLOTH); put('block', x + w * 0.02, y + h * 0.2, z, [w * 0.94, h * 0.6, d * 0.93], times(CHALK, 0.95), SOFT); put('block', x, y + h * 0.8, z, [w, h * 0.2, d], times(c, 1.08), CLOTH);
  put('block', x - w * 0.47, y, z, [w * 0.07, h, d * 1.02], times(c, 0.86), CLOTH); put('block', x - w * 0.47, y + h * 0.42, z + d * 0.52, [w * 0.08, h * 0.16, 0.06], times(BRASS, 1), METAL);
};

export const SCHOLAR = {
  // A label as big as a door on its stake, three lines of writing and a red string.
  bigtag: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.86, tint = [PARCH, OCHRE, CHALK][Math.floor(roll(2) * 2.99)];
    put('block', 0, 0, -0.1, [w * 0.12, tall * 0.34, w * 0.12], times(OAK, 1.05), WOOD);
    put('block', 0, tall * 0.28, 0, [w, tall * 0.5, 0.2], times(tint, 1), CLOTH); put('block', 0, tall * 0.78, 0, [w * 0.74, tall * 0.1, 0.2], times(tint, 1.04), CLOTH); put('block', 0, tall * 0.88, 0, [w * 0.46, tall * 0.08, 0.2], times(tint, 1.08), CLOTH);
    put('ball', 0, tall * 0.85, 0.08, [w * 0.13, w * 0.13, 0.12], times(BRASS, 1.1), METAL);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) if (roll(3 + i * 5 + j) < 0.84) put('block', (j - 2) * w * 0.17, tall * (0.64 - i * 0.11), 0.13, [w * 0.13, tall * 0.036, 0.06], times(INK, 1.1), SOFT);
    put('block', -w * 0.24, tall * 0.93, 0.08, [w * 0.44, tall * 0.028, 0.08], times(RED, 1.05), CLOTH); put('block', -w * 0.46, tall * 0.66, 0.08, [0.1, tall * 0.29, 0.08], times(RED, 0.95), CLOTH); put('rockC', -w * 0.46, tall * 0.6, 0.08, [w * 0.12, tall * 0.08, 0.1], times(RED, 1.12), CLOTH);
  },
  // A tower of dictionaries, none quite over the other; the top one lies open.
  bookstack: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.5, first = Math.floor(roll(4) * 5);
    let y = 0; for (let i = 0; i < 5; i++) { const h = tall * (0.14 + roll(5 + i) * 0.06), s = 1 - i * 0.09; if (y + h > tall * 0.86) break; volume(put, (roll(11 + i) - 0.5) * w * 0.16, y, (roll(17 + i) - 0.5) * d * 0.2, w * 0.78 * s, h, d * s, COVERS[(first + i) % 5]); y += h; }
    for (const s of [-1, 1]) { put('block', s * w * 0.16, y, 0, [w * 0.3, tall * 0.04, d * 0.74], times(CHALK, s < 0 ? 1 : 0.9), SOFT); for (let k = 0; k < 3; k++) put('block', s * w * 0.16, y + tall * 0.042, (k - 1) * d * 0.2, [w * 0.22, 0.03, d * 0.05], times(INK, 1.3), SOFT); }
    put('block', 0, y, 0, [w * 0.04, tall * 0.07, d * 0.78], times(RED, 1), CLOTH);
    put('block', w * 0.36, 0, d * 0.5, [w * 0.18, tall * 0.34, w * 0.07], times(COVERS[(first + 3) % 5], 1.05), CLOTH);
  },
  // A globe on its stand: seas, lands, and a brass half ring.
  globestand: ({ wide, tall }, { put, roll }) => {
    const r = Math.min(wide * 0.38, tall * 0.28), cy = tall * 0.62, turn = roll(3) * 6.28;
    put('pillar', 0, 0, 0, [wide * 0.5, tall * 0.07, wide * 0.5], times(OAK, 0.9), WOOD); put('pillar', 0, tall * 0.07, 0, [wide * 0.13, cy - r - tall * 0.07, wide * 0.13], times(OAK, 1.15), WOOD);
    put('ball', 0, cy - r, 0, [r * 2, r * 2, r * 2], times(SEA, 1), GLASS);
    for (let i = 0; i < 9; i++) { const a = turn + i * 2.4, h = ((i % 5) - 2) * 0.34, c = Math.cos(h); put('rockC', Math.cos(a) * r * 0.9 * c, cy + Math.sin(h) * r * 0.9 - r * 0.2, Math.sin(a) * r * 0.9 * c, [r * 0.6, r * 0.4, r * 0.6], times(i % 3 ? SAGE : OCHRE, 1.05), LEAF); }
    for (let i = 0; i <= 8; i++) { const a = -1.57 + i / 8 * 3.14; put('ball', -Math.cos(a) * r * 1.18, cy + Math.sin(a) * r * 1.18 - r * 0.09, 0, [r * 0.18, r * 0.18, r * 0.18], times(BRASS, 1.05), METAL); }
    put('ball', 0, cy + r * 1.08, 0, [r * 0.3, r * 0.3, r * 0.3], times(BRASS, 1.2), METAL);
  },
  // A signpost that points every way at once, each board well filled in.
  manyarrows: ({ wide, tall }, { put, roll }) => {
    const w = wide;
    put('block', 0, 0, 0, [w * 0.09, tall * 0.94, w * 0.09], times(OAK, 0.95), WOOD); put('cap', 0, tall * 0.92, 0, [w * 0.2, tall * 0.08, w * 0.2], times(RED, 1), CLOTH);
    for (let i = 0; i < 4; i++) { const s = (i + Math.floor(roll(2) * 2)) % 2 ? 1 : -1, y = tall * (0.34 + i * 0.145), len = w * (0.5 + roll(5 + i) * 0.18), tint = [PARCH, OCHRE, CHALK, SAGE][(i + Math.floor(roll(9) * 4)) % 4];
      put('block', s * len * 0.48, y, w * 0.07, [len, tall * 0.11, 0.12], times(tint, 1), WOOD); put('block', s * len * 1.02, y + tall * 0.022, w * 0.07, [w * 0.08, tall * 0.066, 0.11], times(tint, 1.06), WOOD);
      for (let j = 0; j < 4; j++) put('block', s * (len * 0.18 + j * len * 0.2), y + tall * 0.04, w * 0.07 + 0.08, [len * 0.13, tall * 0.026, 0.05], times(INK, 1.1), SOFT); }
    put('rockC', 0, 0, 0, [w * 0.3, tall * 0.07, w * 0.3], times([0.56, 0.5, 0.46], 1), SOFT);
  },
  // A cabinet of little drawers, a white slip and a brass knob on each.
  cardfiles: ({ wide, tall }, { put, roll }) => {
    const w = wide, d = wide * 0.28, open = Math.floor(roll(3) * 12);
    put('block', 0, tall * 0.06, 0, [w, tall * 0.86, d], times(OAK, 0.82), WOOD); put('block', 0, tall * 0.92, 0, [w * 1.06, tall * 0.06, d * 1.12], times(OAK, 1.3), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.44, 0, 0, [w * 0.08, tall * 0.08, d * 0.9], times(OAK, 0.7), WOOD);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, out = i === open ? d * 0.34 : 0, x = (c - 1.5) * w * 0.235, y = tall * (0.11 + r * 0.2);
      put('block', x, y, d * 0.5 + out * 0.5, [w * 0.215, tall * 0.17, 0.1 + out], times(OAK, 1.16 + ((r + c) % 2) * 0.1), WOOD); put('block', x, y + tall * 0.09, d * 0.56 + out, [w * 0.12, tall * 0.045, 0.05], times(CHALK, 1), SOFT); put('ball', x, y + tall * 0.03, d * 0.58 + out, [w * 0.04, w * 0.04, w * 0.04], times(BRASS, 1.1), METAL);
      if (i === open) for (let k = 0; k < 3; k++) put('block', x + (k - 1) * w * 0.05, y + tall * 0.17, d * 0.62, [w * 0.04, tall * 0.07, 0.07], times(k % 2 ? PARCH : CHALK, 1), SOFT); }
    if (roll(7) < 0.6) volume(put, w * 0.2, tall * 0.98, 0, w * 0.34, tall * 0.11, d * 0.9, COVERS[Math.floor(roll(8) * 5)]);
  },
  // A great slate on two legs, sums and arrows in chalk, the chalks on the ledge.
  bigslate: ({ wide, tall }, { put, roll }) => {
    const w = wide;
    for (const s of [-1, 1]) { put('block', s * w * 0.44, 0, 0, [w * 0.06, tall * 0.96, w * 0.06], times(OAK, 1), WOOD); put('block', s * w * 0.44, 0, 0, [w * 0.1, tall * 0.05, w * 0.34], times(OAK, 0.8), WOOD); }
    put('block', 0, tall * 0.3, 0, [w * 0.9, tall * 0.6, 0.16], times(SLATE, 1), SOFT); for (const y of [0.28, 0.9]) put('block', 0, tall * y, 0, [w * 0.96, tall * 0.05, 0.22], times(OAK, 1.3), WOOD);
    for (let r = 0; r < 4; r++) { let x = -w * 0.38; for (let j = 0; j < 7 && x < w * 0.36; j++) { const len = w * (0.04 + roll(10 + r * 7 + j) * 0.07); if (roll(40 + r * 7 + j) < 0.82) put('block', x + len / 2, tall * (0.78 - r * 0.12) + (roll(70 + j + r) - 0.5) * tall * 0.02, 0.11, [len, tall * 0.028, 0.04], times(CHALK, 0.96), SOFT); x += len + w * 0.035; } }
    put('block', 0, tall * 0.25, 0.14, [w * 0.9, tall * 0.03, 0.3], times(OAK, 1.1), WOOD); for (let i = 0; i < 4; i++) put('block', (i - 1.5) * w * 0.09 + w * 0.2, tall * 0.28, 0.2, [w * 0.055, tall * 0.022, 0.07], times([CHALK, OCHRE, RED, SEA][i], 1.05), SOFT);
    put('block', -w * 0.3, tall * 0.28, 0.2, [w * 0.14, tall * 0.05, 0.14], times(PLUM, 1), CLOTH);
  },
};
