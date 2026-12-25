// What came down with the moon: ladders, stars, a crescent run aground, slabs of the ceiling.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, STONE = { cls: CLS.STONE }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL };
const LIT = { cls: CLS.EMISSIVE, flat: true }, GOLD = { tint: [1, 0.86, 0.46, 1] }, PALE = { tint: [1, 0.95, 0.76, 1] };
const PAPER = [[1, 0.5, 0.42], [1, 0.82, 0.42], [0.5, 0.78, 1], [0.7, 0.92, 0.6], [0.86, 0.62, 1]].map(c => ({ tint: [...c, 1] }));
// A star of five points in the plane of the picture, by lumps that shrink outwards.
const star = (put, x, y, z, r, turn, deep, skin, cls, core = true) => {
  for (let i = 0; i < 5; i++) { const a = turn + i / 5 * Math.PI * 2; for (const [far, w] of [[0.3, 0.5], [0.52, 0.36], [0.74, 0.23], [0.93, 0.12]]) put('rockC', x + Math.cos(a) * r * far, y + Math.sin(a) * r * far - r * w * 0.5, z, [r * w, r * w, deep * (1.1 - far * 0.6)], skin(far, i), cls); }
  put('rockC', x, y - r * 0.33, z, [r * 0.66, r * 0.66, deep * 1.2], skin(0, 0), cls); if (core) put('rockC', x, y - r * 0.2, z + deep * 0.5, [r * 0.4, r * 0.4, deep * 0.4], PALE, LIT);
};

export const SKYFALL = {
  // One of the ladders of forty years: mended so often that no two rungs are of the same wood.
  skyladder: ({ wide, tall }, { put, tint, light, roll }) => {
    const w = wide * 0.62, n = Math.max(6, Math.round(tall / 0.62)), bits = Math.ceil(tall / 2.6);
    for (const s of [-1, 1]) for (let i = 0; i < bits; i++) { const from = tall * i / bits, hold = i % 2 ? 0.1 : 0; put('pillar', s * w * 0.5, from, -hold, [0.19, tall / bits + 0.22, 0.17], tint('wood', 0.78 + roll(i * 2 + s) * 0.34), WOOD); if (i) for (const k of [0, 0.12]) put('pillar', s * w * 0.5, from + k, -0.05, [0.3, 0.09, 0.32], tint('linen', 0.86), CLOTH); }
    for (let i = 0; i < n; i++) { const y = tall * (i + 0.6) / (n + 0.2); if (roll(i + 30) < 0.08 && i > 1) continue; put('block', (roll(i + 9) - 0.5) * 0.08, y, 0.02, [w * 1.16, 0.11, 0.15], roll(i + 17) < 0.2 ? tint(['cloth1', 'cloth3', 'cloth4'][i % 3], 0.95) : tint('wood', 0.8 + roll(i + 3) * 0.5), WOOD); }
    for (const s of [-1, 1]) put('rockC', s * w * 0.56, 0, 0.05, [0.5, 0.26, 0.44], tint('rock', 0.95 + s * 0.08), STONE);
    // Somebody's lunch, left on a rung, and a small star that uses it as a perch.
    put('rockC', w * 0.18, tall * 0.42, 0.18, [0.3, 0.26, 0.26], tint('cloth4', 0.9), CLOTH); if (roll(5) < 0.6) star(put, -w * 0.2, tall * 0.8, 0.16, 0.26, 1.57, 0.12, () => GOLD, LIT, false); light(tall * 0.8, [0.9, 0.75, 0.4], 3);
  },
  // Stuck by one point in its own little crater. The grass around keeps its distance, politely.
  fallenstar: ({ wide, tall }, { put, tint, light, roll }) => {
    const r = Math.min(tall * 0.58, wide * 0.56), lean = 1.57 + (roll(1) - 0.5) * 0.9, y = tall * 0.46;
    star(put, 0, y, 0, r, lean, r * 0.34, (far, i) => ({ tint: [1.0 - far * 0.04, 0.84 - far * 0.12 + (i % 2) * 0.03, 0.42 - far * 0.12, 1] }), LIT);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = wide * (0.42 + roll(i) * 0.1); put('rockC', Math.cos(a) * d, 0, Math.sin(a) * d * 0.7, [0.44 + roll(i + 9) * 0.3, 0.24 + roll(i + 4) * 0.16, 0.4], tint(i % 3 ? 'soil' : 'moss', 0.9 + roll(i + 2) * 0.3), CLOTH); }
    for (let i = 0; i < 3; i++) put('crystal', (roll(i + 20) - 0.5) * wide * 1.1, 0, 0.3 + roll(i + 25) * 0.4, [0.16, 0.24, 0.14], GOLD, LIT);
    light(y, [1.9, 1.45, 0.6], 3 + wide);
  },
  // An old crescent, run aground on its back, horns in the air. A village once moored in one.
  crescent: ({ wide, tall }, { put, tint, light, roll }) => {
    const r = Math.min(wide * 0.5, tall * 0.62), cy = r * 0.98, n = 23;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = -Math.PI * 0.5 + (t - 0.5) * Math.PI * 1.36, w = Math.sin(t * Math.PI) ** 0.8 * r * 0.56 + r * 0.08, mid = r * 1.02 - w * 0.5, x = Math.cos(a) * mid, y = cy + Math.sin(a) * mid;
      put('rockC', x, y - w * 0.52, 0, [w * 1.12, w * 1.06, w * 0.8 + 0.2], tint('china', 0.84 + roll(i) * 0.16 + (y / tall) * 0.1), STONE);
      if (i > 1 && i < n - 2) put('rockC', Math.cos(a) * (r * 1.02 - w * 0.98), cy + Math.sin(a) * (r * 1.02 - w * 0.98) - w * 0.1, w * 0.16, [r * 0.2, r * 0.16, w * 0.5], PALE, LIT);
      if (roll(i + 40) < 0.5 && w > r * 0.3) { put('rockC', Math.cos(a) * mid, y - w * 0.14, w * 0.42, [w * 0.36, w * 0.34, 0.12], tint('linen', 0.72), STONE); put('rockC', Math.cos(a) * mid + 0.03, y - w * 0.1, w * 0.45, [w * 0.2, w * 0.19, 0.12], tint('rock', 0.9), STONE); }
    }
    for (let i = 0; i < 8; i++) put('rockC', (roll(i + 60) - 0.5) * wide * 0.7, 0, r * 0.18 + roll(i + 70) * 0.5, [0.6 + roll(i) * 0.5, 0.3 + roll(i + 5) * 0.2, 0.5], tint(i % 2 ? 'china' : 'soil', 0.86), STONE);
    light(cy * 0.6, [1.5, 1.35, 0.85], 6);
  },
  // Paper lanterns on a string, between two posts that have been ready for some time.
  dancelamp: ({ wide, tall }, { put, tint, light, roll }) => {
    const x = wide * 0.46, n = 6, from = Math.floor(roll(1) * 5);
    for (const s of [-1, 1]) { put('pillar', s * x, 0, 0, [0.16, tall, 0.16], tint('wood', 0.98), WOOD); put('rockC', s * x, tall - 0.04, 0, [0.28, 0.24, 0.28], tint('metal', 1.1), METAL); put('block', s * x, 0, 0, [0.44, 0.16, 0.4], tint('rock', 1), STONE); put('block', s * x, tall * 0.7, 0.1, [0.34, 0.16, 0.06], tint('cloth1', 1.2), CLOTH); for (const k of [-0.1, 0.1]) put('block', s * x + k, tall * 0.55, 0.11, [0.1, tall * 0.15, 0.04], tint('cloth1', 1.05), CLOTH); }
    const sag = u => tall * (0.95 - (1 - (u * 2 - 1) ** 2) * 0.2);
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14; put('block', -x + u * x * 2, sag(u), 0, [x * 2 / 14 * 1.14, 0.05, 0.05], tint('thread', 0.8), CLOTH); }
    for (let i = 0; i < n; i++) { const u = (i + 0.7) / (n + 0.4), y = sag(u), s = tall * (0.13 + (i % 2) * 0.03), hue = PAPER[(i + from) % 5]; put('block', -x + u * x * 2, y - 0.1, 0, [0.03, 0.12, 0.03], tint('thread', 0.7), CLOTH); put('rockC', -x + u * x * 2, y - 0.1 - s * 1.1, 0, [s * 0.94, s * 1.1, s * 0.94], hue, LIT); put('pillar', -x + u * x * 2, y - 0.12, 0, [s * 0.4, 0.06, s * 0.4], tint('wood', 0.7), WOOD); put('pillar', -x + u * x * 2, y - 0.12 - s * 1.12, 0, [s * 0.4, 0.06, s * 0.4], tint('wood', 0.7), WOOD); }
    light(tall * 0.75, [1.7, 1.25, 0.75], 5);
  },
  // The sky being where it is, the telescope looks down. There is a cushion for the stomach.
  telescope: ({ wide, tall }, { put, tint, light }) => {
    const n = 9, a = [-wide * 0.4, tall * 0.92], b = [wide * 0.36, tall * 0.2];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), w = tall * (0.12 + u * 0.13), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; put('rockC', x, y - w * 0.6, 0, [wide / n * 1.5, w * 1.25, w * 1.2], tint(i % 4 === 3 ? 'metal' : 'cloth2', i % 4 === 3 ? 1.2 : 0.95 + u * 0.1), METAL); }
    put('rockC', b[0] + wide * 0.09, b[1] - tall * 0.2, 0.02, [tall * 0.24, tall * 0.26, tall * 0.3], { tint: [0.74, 0.9, 1, 1] }, LIT); put('rockC', a[0] - wide * 0.05, a[1] - 0.06, 0, [0.2, 0.18, 0.18], tint('metal', 1.2), METAL);
    // Three legs, spread like someone reading on the floor.
    const top = tall * 0.56; for (const [x, z] of [[-0.3, 0.3], [0.16, 0.42], [-0.06, -0.4]]) for (let i = 0; i < 5; i++) { const u = i / 5; put('pillar', x * wide * u - 0.02, top * (1 - u) - top / 5, z * u, [0.13, top / 5 * 1.25, 0.13], tint('wood', 0.86 + i * 0.05), WOOD); }
    put('rockC', 0, top - 0.16, 0, [0.36, 0.36, 0.36], tint('metal', 1.05), METAL); put('rockC', -wide * 0.36, 0, 0.42, [0.9, 0.26, 0.6], tint('cloth1', 1.15), CLOTH); put('rockC', -wide * 0.36, 0.16, 0.42, [0.7, 0.14, 0.46], tint('cloth4', 1), CLOTH); light(tall * 0.2, [0.5, 0.8, 1.2], 3);
  },
  // A fishing net, dried on its poles. What is caught in it was not on the licence.
  starnet: ({ wide, tall }, { put, tint, light, roll }) => {
    const x = wide * 0.48, high = tall * 0.92, sag = u => high * (1 - (1 - (u * 2 - 1) ** 2) * 0.22);
    for (const s of [-1, 0, 1]) { put('pillar', s * x, 0, -0.08, [0.15, tall * (s ? 1 : 0.86), 0.15], tint('wood', 0.86 + s * 0.08), WOOD); put('rockC', s * x, 0, -0.06, [0.44, 0.24, 0.4], tint('rock', 1), STONE); }
    for (let i = 0; i <= 9; i++) { const u = i / 9, up = sag(u) * (i % 3 ? 1 : 1.03); put('block', -x + u * x * 2, high * 0.12, 0.03, [0.045, up - high * 0.12, 0.045], tint('thread', 0.62 + (i % 2) * 0.12), CLOTH); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, y = high * 0.13 + (sag(u) - high * 0.13) * j / 5; put('block', -x + u * x * 2, y, 0.05, [x * 2 / 6 * 1.06, 0.05, 0.045], tint(j === 5 ? 'wood' : 'thread', j === 5 ? 1.1 : 0.7), CLOTH); }
    for (const [i, [u, v]] of [[0.17, 0.62], [0.42, 0.34], [0.63, 0.66], [0.86, 0.4]].entries()) star(put, -x + u * x * 2, high * v, 0.14, tall * (0.12 + roll(i) * 0.04), 1.57 + roll(i + 4), 0.14, () => GOLD, LIT, false);
    for (let i = 0; i < 5; i++) put('rockC', -x + (i + 0.5) / 5 * x * 2, high * 0.05, 0.08, [0.2, 0.2, 0.2], tint(i % 2 ? 'cloth1' : 'cloth4', 1), WOOD); light(tall * 0.5, [1.3, 1, 0.45], 4);
  },
  // A piece of the ceiling. The painted side is up; the plaster shows along the break.
  skyslab: ({ wide, tall }, { put, tint, light, roll }) => {
    const n = 7, d = wide * 0.5, way = roll(1) < 0.5 ? -1 : 1, top = i => tall * (0.2 + i / (n - 1) * 0.66) * (1 + (roll(i) - 0.5) * 0.14);
    for (let i = 0; i < n; i++) {
      const x = way * (i / (n - 1) - 0.5) * wide * 0.86, y = top(i), w = wide / n * 1.12, thick = tall * 0.17;
      put('block', x, Math.max(0, y - thick), 0, [w, thick, d], tint('cloth2', 0.62 + (i % 2) * 0.05), STONE); put('block', x, y - 0.02, 0, [w, 0.09, d * 0.98], { tint: [0.16, 0.22, 0.52, 1] }, STONE);
      put('block', x, Math.max(0, y - thick), d * 0.5, [w, thick * 0.92, 0.12], tint('china', 0.8 + roll(i + 9) * 0.18), STONE); put('block', x, Math.max(0, y - thick * 0.5), d * 0.52, [w * 0.94, 0.1, 0.14], tint('wood', 0.8), WOOD);
      for (let k = 0; k < 2; k++) if (roll(i * 3 + k + 20) < 0.7) put('rockC', x + (roll(i + k * 7 + 30) - 0.5) * w * 0.7, y + 0.05, (roll(i + k * 5 + 40) - 0.5) * d * 0.8, [0.17, 0.13, 0.17], PALE, LIT);
      if (i > 1) put('rockC', x, 0, -d * 0.1, [w * 1.1, Math.max(0.3, y - thick), d * 0.7], tint('rock', 0.8 + roll(i + 50) * 0.2), STONE);
    }
    for (let i = 0; i < 6; i++) put('rockC', (roll(i + 60) - 0.5) * wide, 0, d * 0.5 + roll(i + 66) * 0.5, [0.4 + roll(i) * 0.4, 0.26 + roll(i + 2) * 0.2, 0.4], tint(i % 2 ? 'china' : 'cloth2', 0.84), STONE); light(tall * 0.7, [0.7, 0.75, 1.3], 4);
  },
  // Balls that went round a small lamp. They still do their best, a little crooked.
  orrery: ({ wide, tall }, { put, tint, light, roll }) => {
    const hub = tall * 0.6, r = wide * 0.5;
    put('pillar', 0, 0, 0, [wide * 0.34, tall * 0.07, wide * 0.34], tint('wood', 0.8), WOOD); put('pillar', 0, tall * 0.06, 0, [wide * 0.24, tall * 0.07, wide * 0.24], tint('wood', 1.05), WOOD); put('pillar', 0, tall * 0.1, 0, [wide * 0.05, hub - tall * 0.1, wide * 0.05], tint('metal', 1.05), METAL); for (const y of [0.22, 0.4]) put('rockC', 0, tall * y, 0, [wide * 0.1, wide * 0.08, wide * 0.1], tint('metal', 1.25), METAL);
    put('rockC', 0, hub, 0, [wide * 0.17, wide * 0.17, wide * 0.17], { tint: [1, 0.84, 0.4, 1] }, LIT);
    // [distance, angle, height, size, colour, ringed]
    for (const [far, a, up, size, hue, ringed] of [[0.42, 2.5, 0.1, 0.1, 'cloth1'], [0.62, 0.5, -0.06, 0.14, 'cloth3'], [0.8, 3.5, 0.16, 0.2, 'cloth4', true], [0.95, 5.6, -0.02, 0.15, 'cloth2'], [0.98, 1.5, 0.24, 0.11, 'china']]) {
      const x = Math.cos(a) * r * far, z = Math.sin(a) * r * far * 0.6, y = hub + up * tall, s = wide * size, n = 9;
      for (let i = 1; i <= n; i++) { const u = i / n; put('rockC', x * u, hub + (y - hub) * u * u + s * 0.3, z * u, [r * far / n * 1.3, 0.09, 0.12], tint('metal', 0.95), METAL); }
      put('rockC', x, y, z, [s, s, s], tint(hue, 1.1), GLASS); put('rockC', x - s * 0.12, y + s * 0.5, z + s * 0.2, [s * 0.5, s * 0.3, s * 0.6], tint(hue, 1.4), GLASS);
      if (ringed) for (let i = 0; i < 16; i++) { const b = i / 16 * Math.PI * 2; put('rockC', x + Math.cos(b) * s * 0.92, y + s * 0.42 + Math.cos(b) * s * 0.2, z + Math.sin(b) * s * 0.7, [s * 0.38, s * 0.09, s * 0.3], tint('metal', 1.3), METAL); }
    }
    // The ring that broke: half of it lies in the grass.
    for (let i = 0; i < 7; i++) { const b = i / 7 * Math.PI; put('rockC', wide * 0.24 + Math.cos(b) * wide * 0.17, 0.02, wide * 0.3 + Math.sin(b) * wide * 0.1, [wide * 0.08, 0.13, 0.2], tint('metal', 1.1), METAL); } light(hub, [1.9, 1.4, 0.65], 6);
  },
  // Pigeonholes for wishes. Those that hum were asked very hard.
  wishrack: ({ wide, tall }, { put, tint, light, roll }) => {
    const d = 0.62, cols = Math.max(4, Math.round(wide * 1.9)), rows = 5, cw = wide * 0.9 / cols, ch = tall * 0.8 / rows;
    put('block', 0, 0, -d * 0.4, [wide * 0.96, tall * 0.94, 0.12], tint('wood', 0.5), WOOD); for (const s of [-1, 1]) put('block', s * wide * 0.47, 0, 0, [0.13, tall * 0.94, d], tint('wood', 0.95), WOOD); put('block', 0, tall * 0.92, 0.02, [wide, 0.17, d * 1.15], tint('wood', 1.16), WOOD); put('block', 0, 0, 0.02, [wide, 0.2, d * 1.1], tint('wood', 0.8), WOOD);
    for (let j = 0; j <= rows; j++) put('block', 0, 0.18 + j * ch, 0, [wide * 0.92, 0.07, d * 0.94], tint('wood', 1), WOOD); for (let i = 1; i < cols; i++) put('block', -wide * 0.45 + i * cw, 0.18, 0, [0.06, rows * ch, d * 0.9], tint('wood', 0.86), WOOD);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = roll(j * 13 + i * 5), x = -wide * 0.45 + (i + 0.5) * cw, y = 0.24 + j * ch; if (q < 0.18) continue; if (q > 0.86) put('rockC', x, y + ch * 0.12, d * 0.24, [cw * 0.52, ch * 0.5, 0.2], PAPER[Math.floor(roll(i + j * 3) * 4.99)], LIT); else for (const k of [0, 1]) put('pillar', x + (k - 0.5) * cw * 0.4, y, d * 0.22, [cw * 0.3, ch * (0.5 + roll(i + j + k) * 0.3), 0.18], tint(k ? 'linen' : 'china', 0.9 + q * 0.2), SOFT); }
    put('block', -wide * 0.2, tall * 0.98, 0.06, [0.6, 0.28, 0.4], tint('linen', 1), SOFT); put('block', -wide * 0.18, tall * 0.98 + 0.26, 0.06, [0.56, 0.12, 0.38], tint('china', 1), SOFT); light(tall * 0.5, [1, 0.85, 0.6], 3);
  },
};
