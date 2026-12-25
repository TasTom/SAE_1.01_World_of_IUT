// The country of the long goodbye: a line one can walk on, nine coaches, signals that have
// always been green, luggage in heaps, clocks five minutes slow. Same rules as THINGS in
// world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, STONE = { cls: CLS.STONE }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL };
const LIT = { cls: CLS.EMISSIVE, flat: true }, LAMP = { tint: [1, 0.84, 0.5, 1] }, DARK = { tint: [0.1, 0.08, 0.1, 1] };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const LEATHER = [[0.66, 0.4, 0.24], [0.46, 0.3, 0.26], [0.78, 0.56, 0.32], [0.34, 0.42, 0.56], [0.68, 0.26, 0.24], [0.42, 0.5, 0.38]], BRASS = [0.94, 0.74, 0.38], IRON = [0.34, 0.36, 0.42], RED = [0.8, 0.26, 0.22], CREAM = [0.97, 0.92, 0.8], WINE = [0.56, 0.2, 0.22];
// A wheel seen from the side: a rim, a hub, and what holds one to the other.
const wheel = (put, x, z, r, color = IRON) => { put('rockC', x, 0.06, z, [r * 2, r * 2, 0.2], times(color, 1), METAL); put('rockC', x, 0.06 + r * 0.42, z + 0.09, [r * 1.16, r * 1.16, 0.1], times(color, 1.9), METAL); put('rockC', x, 0.06 + r * 0.78, z + 0.15, [r * 0.44, r * 0.44, 0.1], times(RED, 1.1), METAL); };
const suitcase = (put, x, y, z, w, h, c, roll) => {
  const d = 0.62; put('block', x, y, z, [w, h, d], times(c, 1), WOOD); put('block', x, y + h * 0.46, z, [w * 1.02, h * 0.07, d * 1.03], times(c, 0.6), WOOD);
  for (const s of [-1, 1]) { put('block', x + s * w * 0.28, y, z + d * 0.51, [w * 0.09, h, 0.05], times(c, 1.45), CLOTH); put('block', x + s * w * 0.28, y + h * 0.46, z + d * 0.55, [w * 0.1, h * 0.17, 0.05], times(BRASS, 1), METAL); put('rockC', x + s * w * 0.47, y + h * 0.78, z + d * 0.46, [0.13, 0.13, 0.13], times(BRASS, 1.05), METAL); }
  if (roll < 0.6) put('block', x + w * 0.05, y + h * 0.12, z + d * 0.52, [w * 0.22, h * 0.24, 0.04], roll < 0.3 ? times(CREAM, 1) : hue(0.5, 0.72, 0.8), SOFT);
};

export const RAILWAY = {
  // Four paces of line: sleepers, two rails that shine where nothing has passed, and a poppy.
  track: ({ wide }, { put, tint, roll }) => {
    put('block', 0, -0.06, 0, [wide, 0.12, 2.3], tint('soil', 1.12), STONE); for (let i = 0; i < 6; i++) put('rockC', (i - 2.5) * wide / 6 + (roll(i) - 0.5) * 0.3, 0, (i % 2 ? 1 : -1) * (0.98 + roll(i + 9) * 0.2), [0.42, 0.16, 0.34], tint('rock', 0.86 + roll(i + 20) * 0.36), STONE);
    for (let i = 0; i < 5; i++) put('block', (i - 2) * wide / 5, 0.03, 0, [0.34, 0.11, 2], tint('wood', 0.7 + roll(i + 4) * 0.22), WOOD);
    for (const s of [-1, 1]) { put('block', 0, 0.12, s * 0.64, [wide * 1.01, 0.08, 0.2], times(IRON, 1.1), METAL); put('block', 0, 0.19, s * 0.64, [wide * 1.01, 0.06, 0.1], hue(0.78, 0.82, 0.9), METAL); }
    if (roll(31) < 0.42) { const x = (roll(32) - 0.5) * wide * 0.8, z = roll(33) < 0.5 ? 1.12 : -1.12; for (let i = 0; i < 2; i++) { put('pillar', x + i * 0.26, 0, z + i * 0.1, [0.05, 0.4 + i * 0.1, 0.05], tint('leaf', 0.9), SOFT); put('rockC', x + i * 0.26, 0.36 + i * 0.1, z + i * 0.1, [0.24, 0.17, 0.24], times([0.94, 0.24, 0.18], 1), SOFT); put('rockC', x + i * 0.26, 0.45 + i * 0.1, z + 0.05 + i * 0.1, [0.09, 0.08, 0.09], DARK, SOFT); } }
  },
  // Where the line begins. Two buffers, a red beam, and somebody's geranium.
  bufferstop: ({ wide, tall }, { put, tint, light }) => {
    for (const s of [-1, 1]) { put('block', -0.3, 0, s * 0.7, [0.3, tall * 0.8, 0.3], tint('wood', 0.8), WOOD); put('block', -0.66, 0, s * 0.7, [0.26, tall * 0.5, 0.26], tint('wood', 0.65), WOOD); put('rockC', 0.34, tall * 0.44, s * 0.7, [0.24, 0.5, 0.5], times(IRON, 1.5), METAL); put('block', 0.1, tall * 0.54, s * 0.7, [0.5, 0.18, 0.18], times(IRON, 1.1), METAL); }
    put('block', -0.1, tall * 0.42, 0, [0.36, tall * 0.36, 2.3], times(RED, 1), WOOD); for (const z of [-0.8, 0, 0.8]) put('block', -0.08, tall * 0.43, z, [0.37, tall * 0.34, 0.3], times(CREAM, 1), WOOD);
    put('pillar', -0.1, tall * 0.78, 0, [0.26, 0.2, 0.26], tint('rock', 1), STONE); put('rockC', -0.1, tall * 0.86, 0, [0.42, 0.42, 0.42], times([1, 0.34, 0.26], 1), LIT); light(tall, [1.6, 0.5, 0.35], 3); put('rockC', -0.7, 0, 1, [wide * 0.4, 0.4, 0.5], tint('leaf', 1), SOFT);
  },
  // A coach of the 8.12: wine below, cream above, a face behind one window in three.
  carriage: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.97, d = 2.5, floor = tall * 0.2, body = tall * 0.6, n = 6, step = w * 0.92 / n;
    for (const s of [-1, 1]) for (const k of [-0.62, 0.62]) { wheel(put, s * w * 0.35 + k, d * 0.42, tall * 0.1); } for (const s of [-1, 1]) { put('block', s * w * 0.35, tall * 0.12, d * 0.36, [2, tall * 0.07, 0.24], times(IRON, 0.9), METAL); put('block', s * w * 0.5, floor, 0, [0.3, 0.24, 0.6], times(IRON, 1), METAL); }
    put('block', 0, floor - 0.08, 0, [w, 0.2, d], times(IRON, 0.8), METAL); put('block', 0, floor + 0.08, 0, [w, body * 0.48, d], times(WINE, 1.1), WOOD); put('block', 0, floor + body * 0.46, 0, [w, body * 0.5, d * 0.98], times(CREAM, 0.94), WOOD); put('block', 0, floor + body * 0.48, 0, [w * 1.002, 0.09, d * 1.03], times(BRASS, 1), METAL);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * step, warm = roll(i + 3), y = floor + body * 0.53, h = body * 0.33;
      put('block', x, y, d * 0.495, [step * 0.72, h, 0.05], times(WINE, 0.8), WOOD); put('block', x, y + 0.05, d * 0.505, [step * 0.6, h - 0.1, 0.05], warm < 0.6 ? LAMP : hue(0.62, 0.78, 0.9), warm < 0.6 ? LIT : GLASS);
      if (warm < 0.34) { put('rockC', x, y + 0.06, d * 0.52, [step * 0.3, h * 0.56, 0.06], hue(0.9, 0.7, 0.54), SOFT); put('rockC', x, y + h * 0.42, d * 0.525, [step * 0.32, h * 0.26, 0.06], times(LEATHER[i % 6], 0.9), CLOTH); } else if (warm < 0.5) put('block', x - step * 0.2, y + 0.05, d * 0.52, [step * 0.18, h - 0.1, 0.05], times(RED, 1), CLOTH);
      if (warm > 0.86) { put('block', x + step * 0.12, y + h * 0.1, d * 0.6, [step * 0.42, 0.05, 0.3], times(CREAM, 1.02), SOFT); put('block', x + step * 0.3, y - h * 0.2, d * 0.66, [step * 0.24, h * 0.4, 0.05], times(CREAM, 1), SOFT); }
      put('block', x + step * 0.5, floor + 0.12, d * 0.5, [0.06, body * 0.32, 0.05], times(WINE, 0.66), WOOD); }
    for (const s of [-1, 1]) { put('block', s * w * 0.475, floor + 0.1, d * 0.5, [w * 0.05, body * 0.84, 0.07], times(WINE, 1.4), WOOD); put('rockC', s * w * 0.46, floor + body * 0.42, d * 0.55, [0.12, 0.12, 0.1], times(BRASS, 1.1), METAL); put('block', s * w * 0.47, tall * 0.06, d * 0.56, [w * 0.08, 0.08, 0.3], tint('wood', 1), WOOD); }
    // The roof is round, with its little chimneys. Two of them smoke a pipe.
    put('block', 0, floor + body * 0.94, 0, [w * 1.02, 0.14, d * 1.08], times(BRASS, 0.8), METAL); put('block', 0, floor + body + 0.02, 0, [w, tall * 0.09, d * 0.86], times([0.5, 0.52, 0.58], 1.1), METAL); put('block', 0, floor + body + tall * 0.09, 0, [w * 0.98, tall * 0.06, d * 0.5], times([0.5, 0.52, 0.58], 1.32), METAL);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.24; put('pillar', x, floor + body + tall * 0.12, 0, [0.3, tall * 0.07, 0.3], times(IRON, 1.2), METAL); put('cap', x, floor + body + tall * 0.18, 0, [0.46, 0.16, 0.46], times(IRON, 1.6), METAL); } light(floor + body * 0.6, [1.5, 1.15, 0.6], 4.6);
  },
  // The coal, and the shovel stuck in it.
  tender: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.94, d = 2.4, c = [0.26, 0.33, 0.42]; for (const x of [-0.32, 0, 0.32]) wheel(put, x * w, d * 0.42, tall * 0.15); put('block', 0, tall * 0.22, 0, [w, tall * 0.46, d], times(c, 1), METAL);
    for (const y of [0.24, 0.62]) put('block', 0, tall * y, 0, [w * 1.01, 0.09, d * 1.02], times(BRASS, 0.95), METAL); for (let i = 0; i < 7; i++) put('rockC', (i / 6 - 0.5) * w * 0.92, tall * 0.42, d * 0.51, [0.1, 0.1, 0.06], times(BRASS, 1), METAL);
    for (let i = 0; i < 12; i++) put('rockC', (roll(i) - 0.5) * w * 0.78, tall * (0.62 + (i % 3) * 0.07), (roll(i + 20) - 0.5) * d * 0.6, [0.8, 0.56, 0.7], times([0.17, 0.18, 0.24], 0.8 + roll(i + 40) * 0.8), STONE);
    put('pillar', w * 0.2, tall * 0.8, 0.2, [0.1, tall * 0.3, 0.1], hue(0.66, 0.46, 0.3), WOOD); put('block', w * 0.2, tall * 1.08, 0.2, [0.34, 0.09, 0.09], hue(0.66, 0.46, 0.3), WOOD); put('block', -w * 0.18, tall * 0.34, d * 0.51, [w * 0.34, tall * 0.2, 0.05], times(CREAM, 1), SOFT); put('block', -w * 0.18, tall * 0.4, d * 0.53, [w * 0.24, tall * 0.07, 0.04], times(WINE, 1), SOFT);
  },
  // Two seats, a rack, a window. On one of the seats, more often than not, a folded coat.
  compartment: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.94, high = tall * 0.92; put('block', 0, 0, -0.3, [w, high, 0.16], tint('wood', 1.02), WOOD); put('block', 0, high * 0.42, -0.2, [w * 0.34, high * 0.42, 0.06], hue(0.68, 0.84, 0.94), GLASS); put('block', 0, high * 0.56, -0.17, [w * 0.33, high * 0.05, 0.04], tint('leaf', 1), SOFT); for (const s of [-1, 1]) put('block', s * w * 0.19, high * 0.4, -0.16, [w * 0.07, high * 0.47, 0.09], times(RED, 1.02), CLOTH); put('block', 0, high * 0.38, -0.14, [w * 0.42, 0.09, 0.16], times(BRASS, 1), METAL);
    for (const s of [-1, 1]) { put('block', s * w * 0.36, high * 0.1, 0.06, [w * 0.26, high * 0.18, 0.62], times(WINE, 1.35), CLOTH); put('block', s * w * 0.36, high * 0.26, -0.18, [w * 0.26, high * 0.32, 0.16], times(WINE, 1.55), CLOTH); put('block', s * w * 0.36, high * 0.5, -0.08, [w * 0.2, high * 0.09, 0.08], times(CREAM, 1), SOFT); for (const x of [-0.11, 0.11]) put('pillar', s * w * 0.36 + x * w, 0, 0.26, [0.1, high * 0.1, 0.1], times(BRASS, 0.9), METAL);
      put('block', s * w * 0.35, high * 0.76, 0, [w * 0.27, 0.06, 0.46], times(BRASS, 0.95), METAL); suitcase(put, s * w * 0.35, high * 0.78, 0, w * 0.2, high * 0.15, LEATHER[Math.floor(roll(s + 3) * 6)], roll(s + 5)); }
    if (roll(1) < 0.55) { put('block', w * 0.36, high * 0.28, 0.12, [w * 0.18, 0.13, 0.4], tint('cloth1', 1.1), CLOTH); put('block', w * 0.36, high * 0.33, 0.18, [w * 0.12, 0.06, 0.2], tint('cloth1', 1.4), CLOTH); }
    put('block', 0, high * 0.97, -0.1, [w * 1.05, 0.14, 0.6], tint('wood', 1.25), WOOD); put('rockC', 0, high * 0.87, 0.02, [0.24, 0.22, 0.24], LAMP, LIT); light(high * 0.7, [1.5, 1.15, 0.6], 3);
  },
  // An arm that is up, a lamp that is green. It has always been.
  semaphore: ({ tall }, { put, tint, light, roll }) => {
    put('rockC', 0, 0, 0, [0.9, 0.34, 0.8], tint('rock', 1), STONE); put('block', 0, 0.1, 0, [0.44, tall * 0.1, 0.44], times(IRON, 1), METAL); put('pillar', 0, 0, 0, [0.2, tall * 0.94, 0.2], times(CREAM, 0.95), METAL); for (let i = 0; i < 3; i++) put('pillar', 0, tall * (0.14 + i * 0.2), 0, [0.22, tall * 0.08, 0.22], times(RED, 0.95), METAL);
    for (let i = 0; i < 6; i++) put('block', -0.28, tall * (0.16 + i * 0.12), 0, [0.36, 0.05, 0.09], times(IRON, 1.3), METAL); put('block', -0.45, tall * 0.14, 0, [0.05, tall * 0.64, 0.07], times(IRON, 1.2), METAL);
    // The arm climbs by steps: it is raised, for good.
    for (let i = 0; i < 5; i++) put('block', 0.26 + i * 0.27, tall * 0.8 + i * 0.13, 0.08, [0.3, 0.32, 0.09], i === 3 ? times(CREAM, 1.02) : times(RED, 1.08), METAL); put('rockC', 0, tall * 0.92, 0, [0.34, 0.3, 0.34], times(BRASS, 1), METAL); put('pillar', 0, tall * 0.96, 0, [0.07, tall * 0.08, 0.07], times(BRASS, 1.1), METAL);
    put('block', -0.24, tall * 0.76, 0.04, [0.38, 0.42, 0.32], times(IRON, 0.7), METAL); put('rockC', -0.24, tall * 0.76 + 0.08, 0.22, [0.28, 0.28, 0.12], hue(0.36, 1, 0.56), LIT); light(tall * 0.78, [0.4, 1.6, 0.8], 4.2);
    if (roll(1) < 0.24) { for (let i = 0; i < 5; i++) put('rockC', Math.cos(i * 1.26) * 0.2, tall * 0.94, Math.sin(i * 1.26) * 0.16, [0.26, 0.16, 0.22], tint('wood', 0.8 + (i % 2) * 0.3), CLOTH); put('rockC', 0, tall * 0.97, 0, [0.24, 0.28, 0.34], times([0.2, 0.22, 0.3], 1), SOFT); put('rockC', 0.04, tall * 0.98, 0.12, [0.14, 0.18, 0.14], times(CREAM, 1), SOFT); }
  },
  // Suitcases, hat boxes, a cello perhaps. Each knows who it is waiting for.
  luggage: ({ wide, tall }, { put, light, roll }) => {
    const pick = n => LEATHER[Math.floor(roll(n) * 6)]; let y = 0;
    const rows = Math.max(3, Math.round(tall / 0.62)), h = tall * 0.8 / rows; for (let i = 0; i < rows; i++) { const w = wide * (0.66 - i * 0.06 + roll(i) * 0.1); suitcase(put, -wide * 0.12 + (roll(i + 9) - 0.5) * 0.24, y, 0, w, h * 0.95, pick(i + 20), roll(i + 30)); y += h * 0.95; }
    suitcase(put, wide * 0.34, 0, 0.18, wide * 0.3, tall * 0.42, pick(41), 0.2); const hat = roll(2);
    put('pillar', -wide * 0.12, y, 0, [0.76, tall * 0.15, 0.7], hat < 0.5 ? times(CREAM, 1) : hue(0.92, 0.66, 0.7), SOFT); put('pillar', -wide * 0.12, y + tall * 0.12, 0, [0.84, tall * 0.05, 0.78], hat < 0.5 ? times(RED, 1) : times(CREAM, 1), SOFT); put('rockC', -wide * 0.12, y + tall * 0.16, 0, [0.3, 0.15, 0.26], times(RED, 1.1), CLOTH);
    if (roll(3) < 0.35) { put('rockC', wide * 0.36, tall * 0.42, 0.18, [0.4, 0.42, 0.34], hue(0.76, 0.54, 0.34), SOFT); put('rockC', wide * 0.36, tall * 0.56, 0.2, [0.32, 0.32, 0.3], hue(0.8, 0.58, 0.38), SOFT); for (const s of [-1, 1]) put('rockC', wide * 0.36 + s * 0.13, tall * 0.66, 0.18, [0.13, 0.13, 0.1], hue(0.72, 0.5, 0.32), SOFT); }
    else if (roll(3) < 0.6) { put('pillar', wide * 0.36, tall * 0.4, 0.3, [0.13, tall * 0.44, 0.13], hue(0.28, 0.36, 0.52), CLOTH); put('rockC', wide * 0.36, tall * 0.84, 0.3, [0.18, 0.18, 0.16], times(BRASS, 1), METAL); } if (roll(4) < 0.25) light(tall * 0.5, [1.2, 0.95, 0.6], 2.4);
  },
  // Twelve minutes past eight, or five minutes less, depending on whom one asks.
  stationclock: ({ tall }, { put, tint, light }) => {
    put('block', 0, 0, 0, [0.8, 0.3, 0.7], tint('rock', 1.1), STONE); put('block', 0, 0.26, 0, [0.5, tall * 0.1, 0.44], times([0.24, 0.32, 0.3], 1.2), METAL); put('pillar', 0, 0, 0, [0.24, tall * 0.7, 0.24], times([0.24, 0.34, 0.32], 1.4), METAL); for (const y of [0.18, 0.44, 0.64]) put('pillar', 0, tall * y, 0, [0.36, 0.1, 0.36], times(BRASS, 1), METAL);
    for (const s of [-1, 1]) { put('rockC', s * 0.3, tall * 0.62, 0, [0.42, 0.13, 0.13], times([0.24, 0.34, 0.32], 1.5), METAL); put('rockC', s * 0.46, tall * 0.65, 0, [0.16, 0.16, 0.16], times(BRASS, 1), METAL); }
    const y = tall * 0.66, r = tall * 0.29; put('rockC', 0, y, 0, [r * 1.12, r * 1.12, 0.44], times([0.24, 0.34, 0.32], 1.3), METAL); put('rockC', 0, y + r * 0.09, 0.14, [r * 0.94, r * 0.94, 0.26], hue(1, 0.96, 0.82), LIT);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; put('block', Math.sin(a) * r * 0.37, y + r * 0.53 + Math.cos(a) * r * 0.37, 0.28, [i % 3 ? 0.05 : 0.09, i % 3 ? 0.05 : 0.09, 0.04], DARK, METAL); }
    for (let i = 1; i < 5; i++) { put('block', Math.sin(1.26) * r * 0.08 * i, y + r * 0.53 + Math.cos(1.26) * r * 0.08 * i, 0.3, [0.09, 0.06, 0.04], DARK, METAL); if (i < 4) put('block', Math.sin(4.3) * r * 0.08 * i, y + r * 0.53 + Math.cos(4.3) * r * 0.08 * i, 0.3, [0.1, 0.08, 0.04], DARK, METAL); }
    put('cap', 0, y + r * 1.06, 0, [r * 0.5, 0.2, 0.36], times(BRASS, 1.05), METAL); put('rockC', 0, y + r * 1.06 + 0.14, 0, [0.14, 0.2, 0.14], times(BRASS, 1.2), METAL); light(y + r * 0.5, [1.7, 1.45, 0.95], 5);
  },
  // Staves, hoops, a leather hose. It drips, once a minute, for company.
  watertower: ({ wide, tall }, { put, tint }) => {
    const r = wide * 0.42, base = tall * 0.46; for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) { put('block', x * r * 0.72, 0, z, [0.26, base, 0.26], tint('wood', 0.86 + z * 0.2), WOOD); put('rockC', x * r * 0.72, 0, z, [0.5, 0.22, 0.44], tint('rock', 1), STONE); } for (const y of [0.16, 0.34]) put('block', 0, tall * y, 0.52, [r * 1.6, 0.14, 0.12], tint('wood', 1), WOOD);
    put('block', 0, base, 0, [r * 2.1, 0.2, 1.7], tint('wood', 0.75), WOOD); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; put('block', Math.cos(a) * r * 0.86, base + 0.16, Math.sin(a) * 0.76, [r * 0.48, tall * 0.34, 0.3], tint('wood', 0.98 + (i % 3) * 0.13), WOOD); }
    for (const y of [0.05, 0.17, 0.29]) put('pillar', 0, base + 0.1 + tall * y, 0, [r * 2.12, 0.1, 1.9], times(IRON, 1.2), METAL); put('pillar', 0, base + 0.12 + tall * 0.33, 0, [r * 2.2, 0.12, 2], times(WINE, 1.2), WOOD); for (let i = 0; i < 3; i++) put('pillar', 0, base + 0.2 + tall * (0.34 + i * 0.045), 0, [r * (1.94 - i * 0.6), tall * 0.05, 1.8 - i * 0.54], times(WINE, 1.35 + i * 0.16), WOOD); put('rockC', 0, tall * 0.98, 0, [0.22, 0.26, 0.22], times(BRASS, 1.1), METAL);
    put('block', r * 0.9, base + 0.1, 0.7, [r * 0.8, 0.16, 0.16], times(BRASS, 0.95), METAL); put('pillar', r * 1.24, base * 0.42, 0.7, [0.22, base * 0.7, 0.22], tint('soil', 0.8), CLOTH); put('rockC', r * 1.24, base * 0.3, 0.7, [0.15, 0.2, 0.15], hue(0.6, 0.86, 1), LIT); put('rockC', r * 1.24, -0.02, 0.8, [0.9, 0.1, 0.6], tint('water', 1.1), GLASS);
  },
  // Glass and iron over a bit of platform, for those who came early, or late.
  awning: ({ wide, tall }, { put, tint, light, roll }) => {
    const n = Math.max(2, Math.round(wide / 2.2)), green = [0.24, 0.36, 0.34]; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * wide * 0.8 / (n - 1); put('rockC', x, 0, 0, [0.42, 0.26, 0.4], tint('rock', 1.05), STONE); put('pillar', x, 0, 0, [0.18, tall * 0.84, 0.18], times(green, 1.4), METAL); put('pillar', x, tall * 0.3, 0, [0.28, 0.09, 0.28], times(BRASS, 1), METAL); for (const s of [-1, 1]) for (const k of [1, 2]) put('rockC', x + s * k * 0.18, tall * (0.66 + k * 0.05), 0, [0.24, 0.12, 0.12], times(green, 1.7), METAL); }
    for (let i = 0; i < 3; i++) put('block', 0, tall * (0.92 - i * 0.055), (i - 0.5) * 0.62, [wide, 0.09, 0.62], i % 2 ? hue(0.66, 0.8, 0.86) : hue(0.8, 0.9, 0.94), GLASS); for (let i = 0; i <= 6; i++) put('block', (i / 6 - 0.5) * wide, tall * 0.88, 0.3, [0.08, 0.16, 1.9], times(green, 1.5), METAL);
    put('block', 0, tall * 0.8, 1.2, [wide * 1.02, 0.12, 0.09], times(green, 1.6), METAL); for (let i = 0; i < Math.round(wide * 2.2); i++) put('crystal', (i / (Math.round(wide * 2.2) - 1) - 0.5) * wide * 0.98, tall * 0.72, 1.2, [0.24, 0.3, 0.08], i % 2 ? times(CREAM, 1) : times(RED, 1), METAL);
    put('block', wide * 0.18, tall * 0.6, 0.9, [wide * 0.3, tall * 0.1, 0.07], times([0.2, 0.32, 0.56], 1.2), METAL); put('block', wide * 0.18, tall * 0.63, 0.95, [wide * 0.2, tall * 0.03, 0.04], times(CREAM, 1), METAL); put('rockC', -wide * 0.24, tall * 0.62, 0.7, [0.32, 0.34, 0.32], LAMP, LIT); light(tall * 0.62, [1.6, 1.2, 0.65], 4); if (roll(1) < 0.5) suitcase(put, -wide * 0.26, 0, 0.42, 0.9, 0.62, LEATHER[Math.floor(roll(2) * 6)], roll(3));
  },
  // Handkerchiefs put out to dry between two goodbyes. All of them wave the same way.
  hankyline: ({ wide, tall }, { put, tint, roll }) => {
    const x = wide * 0.48, high = tall * 0.92, n = 6; for (const s of [-1, 1]) { put('pillar', s * x, 0, 0, [0.16, tall, 0.16], tint('wood', 0.95), WOOD); put('rockC', s * x, tall * 0.96, 0, [0.26, 0.26, 0.26], times(RED, 1), WOOD); put('rockC', s * x, 0, 0, [0.42, 0.2, 0.4], tint('rock', 1), STONE); } put('block', 0, high, 0, [x * 2, 0.05, 0.05], tint('thread', 0.9), CLOTH);
    for (let i = 0; i < n; i++) { const w = x * 2 / n * 0.86, cx = (i - (n - 1) / 2) * x * 2 / n, c = [[1, 1, 1], [0.96, 0.9, 0.8], [0.72, 0.82, 0.98], [1, 0.82, 0.8]][Math.floor(roll(i + 4) * 4)], long = tall * (0.24 + roll(i + 11) * 0.1); for (let k = 0; k < 3; k++) put('block', cx + (k - 1) * w * 0.33 + k * 0.05, high - long + k * 0.09, 0.05 + k * 0.1, [w * 0.36, long * (1 - k * 0.1), 0.08], hue(...c.map(v => v * (0.86 + k * 0.08))), SOFT); put('block', cx + w * 0.06, high - long + 0.1, 0.24, [w * 0.7, 0.07, 0.04], times(i % 2 ? RED : [0.36, 0.5, 0.76], 1), CLOTH); for (const s of [-1, 1]) put('block', cx + s * w * 0.4, high - 0.08, 0.06, [0.08, 0.2, 0.09], tint('cloth3', 1), WOOD); }
  },
};
