// What grows on the land without a name: things seen once, from afar, and made again with
// great care. Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, STONE = { cls: CLS.STONE }, METAL = { cls: CLS.METAL }, LEAF = { cls: CLS.GRASS }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL };
const LIT = { cls: CLS.EMISSIVE, flat: true };

export const NEARLY = {
  // A door that came up in the night, frame and all, with the earth still on its step.
  straydoor: ({ wide, tall, paint = 'cloth1' }, { put, tint, roll }) => {
    const w = wide, h = tall, deep = 0.24, panel = w * 0.76;
    for (const s of [-1, 1]) put('block', s * w * 0.44, 0, 0, [w * 0.13, h, deep], tint('linen', s > 0 ? 0.86 : 0.98), WOOD);
    put('block', 0, h * 0.93, 0, [w * 1.12, h * 0.08, deep * 1.3], tint('linen', 1.02), WOOD); put('block', 0, 0, 0.05, [w * 1.05, 0.12, deep * 1.8], tint('linen', 0.74), STONE);
    put('block', 0, 0.1, 0.02, [panel, h * 0.84, deep * 0.6], tint(paint, 0.98), WOOD);
    for (const [y, high] of [[0.12, 0.3], [0.52, 0.32]]) for (const s of [-1, 1]) { put('block', s * panel * 0.23, h * y, deep * 0.36, [panel * 0.36, h * high, 0.05], tint(paint, 0.72), WOOD); put('block', s * panel * 0.23, h * (y + 0.03), deep * 0.42, [panel * 0.24, h * (high - 0.07), 0.05], tint(paint, 1.2), WOOD); }
    put('rockC', panel * 0.38, h * 0.44, deep * 0.55, [0.15, 0.15, 0.12], { tint: [1, 0.82, 0.4, 1] }, METAL);
    for (let i = 0; i < 4; i++) put('rockC', (roll(i) - 0.5) * w * 1.3, 0, 0.12 + roll(i + 4) * 0.2, [0.3, 0.2, 0.26], tint('soil', 0.9 + roll(i + 8) * 0.3), { cls: CLS.SOIL });
    // Two leaves on the lintel: it is still growing.
    put('crystal', w * 0.2, h, 0, [0.1, h * 0.07, 0.08], tint('moss', 1.1), LEAF); for (const s of [-1, 1]) put('rockC', w * 0.2 + s * 0.13, h * 1.05, 0, [0.24, 0.12, 0.16], tint('moss', 1.25), LEAF);
  },
  // A house set down the wrong way up: it stands on its ridge, and the lawn is on top.
  upturned: ({ wide, tall }, { put, tint, light, roll }) => {
    const d = wide * 0.7, roof = tall * 0.36, body = tall * 0.46, shade = ['cloth1', 'cloth2', 'cloth3'][Math.floor(roll(1) * 2.99)], sill = roof + body;
    for (let i = 0; i < 6; i++) { const t = (i + 1) / 6; put('block', 0, roof * i / 6, 0, [wide * (0.16 + t * 0.92), roof / 6 * 1.04, d * (0.3 + t * 0.78)], tint(shade, 0.7 + i * 0.07), STONE); }
    put('block', 0, roof, 0, [wide * 0.86, body, d * 0.86], tint('wall', 1), STONE);
    for (const s of [-1, 1]) put('block', s * wide * 0.42, roof, d * 0.42, [wide * 0.06, body, 0.16], tint('wood', 0.9), WOOD);
    put('block', 0, roof + body * 0.0, d * 0.43, [wide * 0.86, 0.14, 0.12], tint('wood', 0.9), WOOD);
    // The door hangs from what was the floor. Its step hangs too.
    put('block', -wide * 0.14, sill - body * 0.7, d * 0.44, [wide * 0.2, body * 0.7, 0.1], tint('cloth4', 1), WOOD); put('rockC', -wide * 0.075, sill - body * 0.36, d * 0.47, [0.13, 0.13, 0.1], { tint: [1, 0.82, 0.4, 1] }, METAL); put('block', -wide * 0.14, sill - 0.14, d * 0.5, [wide * 0.28, 0.14, 0.4], tint('rock', 1), STONE);
    put('block', wide * 0.2, sill - body * 0.68, d * 0.44, [wide * 0.2, body * 0.36, 0.08], { tint: [1, 0.86, 0.52, 1] }, LIT); put('block', wide * 0.2, sill - body * 0.52, d * 0.46, [wide * 0.22, 0.06, 0.08], tint('wood', 1), WOOD); put('block', wide * 0.2, sill - body * 0.68, d * 0.46, [0.06, body * 0.36, 0.08], tint('wood', 1), WOOD); light(tall * 0.55, [1.3, 1, 0.5], 4);
    // The chimney goes down, and so does the smoke.
    put('block', wide * 0.36, roof * 0.18, d * 0.2, [wide * 0.12, roof * 0.82, wide * 0.12], tint('rock', 0.86), STONE); for (let i = 0; i < 3; i++) put('rockC', wide * (0.42 + i * 0.1), 0.02, d * 0.24 + i * 0.12, [0.5 + i * 0.16, 0.34 + i * 0.08, 0.46], tint('china', 1), SOFT);
    put('block', 0, sill, 0, [wide * 1.02, tall * 0.07, d * 1.04], tint('soil', 0.9), { cls: CLS.SOIL }); put('block', 0, sill + tall * 0.065, 0, [wide * 1.04, tall * 0.04, d * 1.06], tint('moss', 1.1), LEAF);
    for (let i = 0; i < 7; i++) put('crystal', (roll(i + 2) - 0.5) * wide * 0.92, sill + tall * 0.1, (roll(i + 9) - 0.5) * d * 0.9, [0.2, 0.26 + roll(i + 16) * 0.24, 0.2], tint(i % 3 ? 'moss' : 'cloth4', 1.2), LEAF);
  },
  // It had seen a mill, and it had seen a daisy.
  petalmill: ({ wide, tall }, { put, tint, roll }) => {
    const w = wide * 0.5, hub = tall * 0.68, r = tall * 0.21, turn = roll(1) * 1.05;
    put('pillar', 0, 0, 0, [w * 1.1, tall * 0.3, w * 1.1], tint('wall', 0.86), STONE); put('pillar', 0, tall * 0.28, 0, [w * 0.94, tall * 0.28, w * 0.94], tint('wall', 0.96), STONE); put('pillar', 0, tall * 0.54, 0, [w * 0.8, tall * 0.2, w * 0.8], tint('wall', 1.04), STONE); put('cap', 0, tall * 0.73, 0, [w * 1.04, tall * 0.17, w * 1.04], tint('cloth2', 0.95), WOOD);
    put('block', 0, 0, w * 0.52, [w * 0.34, tall * 0.17, 0.14], tint('cloth3', 0.95), WOOD); put('block', 0, tall * 0.36, w * 0.47, [w * 0.2, tall * 0.08, 0.1], { tint: [1, 0.86, 0.5, 1] }, LIT);
    for (let i = 0; i < 7; i++) { const a = turn + i / 7 * Math.PI * 2; for (const [k, s] of [[0.5, 0.62], [0.85, 0.82], [1.2, 0.66]]) put('rockC', Math.cos(a) * r * k, hub + Math.sin(a) * r * k - r * s * 0.3, w * 0.62 + k * 0.04, [r * s, r * s * 0.8, 0.22], tint(i % 2 ? 'cloth1' : 'crystal', 0.9 + k * 0.16), LEAF); }
    put('cap', 0, hub - r * 0.26, w * 0.72, [r * 0.62, r * 0.56, 0.34], tint('wheat', 1.1), SOFT);
    for (const s of [-1, 1]) put('rockC', s * w * 0.66, 0, 0.2, [w * 0.5, tall * 0.05, w * 0.4], tint('moss', 1.1), LEAF);
  },
  // A street lamp, as a flower would understand it.
  lampflower: ({ tall, paint = 'crystal' }, { put, tint, light, roll }) => {
    const side = roll(1) < 0.5 ? -1 : 1, n = 8, bend = tall * 0.2, at = t => [side * Math.sin(t * Math.PI * 0.62) * bend * (t < 0.62 ? 0.35 : 0.35 + (t - 0.62) * 1.9), tall * (t < 0.75 ? t * 1.16 : 0.87 + Math.sin((t - 0.75) * 6.28) * 0.07)];
    for (let i = 0; i < n; i++) { const [x, y] = at(i / n), [, up] = at((i + 1) / n); put('pillar', x, y, 0, [0.2 - i * 0.012, Math.max(0.16, (up - y) * 1.15), 0.2 - i * 0.012], tint('moss', 0.78 + i * 0.05), LEAF); }
    const [hx, hy] = at(1), s = tall * 0.15;
    put('cap', hx, hy - s * 0.3, 0, [s * 1.5, s * 0.8, s * 1.5], tint(paint, 1), LEAF); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put('rockC', hx + Math.cos(a) * s * 0.72, hy - s * 0.85, Math.sin(a) * s * 0.72, [s * 0.62, s * 0.8, s * 0.5], tint(paint, i % 2 ? 1.16 : 0.92), LEAF); }
    put('rockC', hx, hy - s * 1.15, 0, [s * 0.8, s * 0.86, s * 0.8], { tint: [1, 0.86, 0.5, 1] }, LIT); light(hy - s, [1.9, 1.4, 0.7], 5);
    for (const [k, y] of [[-1, 0.2], [1, 0.36]]) { put('rockC', k * tall * 0.07, tall * y, 0.03, [tall * 0.15, 0.1, tall * 0.07], tint('moss', 1.15), LEAF); put('rockC', k * tall * 0.14, tall * y + 0.05, 0.03, [tall * 0.09, 0.09, tall * 0.05], tint('moss', 1.3), LEAF); }
  },
  // Steps that go up very seriously, and stop.
  nostairs: ({ wide, tall }, { put, tint, roll }) => {
    const n = 7, way = roll(1) < 0.5 ? -1 : 1, d = 0.9;
    for (let i = 0; i < n; i++) {
      const x = way * (i / (n - 1) - 0.5) * wide * 0.86, top = tall * (0.1 + i * 0.13), step = wide / n * 1.06;
      // The last ones forgot to hold on to anything.
      if (i < 4) put('block', x, 0, 0, [step, top, d * 0.86], tint('wall', 0.74 + i * 0.05), STONE); else put('block', x, top - 0.34, 0, [step, 0.34, d * 0.8], tint('wood', 0.86), WOOD);
      put('block', x, top, 0, [step * 1.1, 0.1, d], tint('linen', 1.02), WOOD); put('block', x, top + 0.09, 0, [step * 1.08, 0.03, d * 0.5], tint('cloth1', 0.95 + (i % 2) * 0.14), { cls: CLS.SOIL });
      put('pillar', x, top + 0.1, -d * 0.44, [0.07, tall * 0.15, 0.07], tint('metal', 0.95), METAL); put('block', x, top + 0.1 + tall * 0.14, -d * 0.44, [step * 1.08, 0.1, 0.1], tint('cloth2', 1), WOOD);
    }
    put('rockC', -way * wide * 0.5, 0, 0.3, [0.5, 0.26, 0.4], tint('moss', 1.1), LEAF);
  },
  // Its idea of a moon: hung on a hook, within reach, so that one may see to it.
  wrongmoon: ({ wide, tall }, { put, tint, light }) => {
    const r = wide * 0.5, y = tall * 0.6, x = wide * 0.42;
    put('pillar', -x, 0, -0.1, [0.22, tall * 0.96, 0.22], tint('wood', 0.9), WOOD); put('block', -x * 0.36, tall * 0.94, -0.1, [x * 1.5, 0.16, 0.18], tint('wood', 1.1), WOOD); put('block', -x * 0.82, tall * 0.84, -0.1, [0.34, 0.14, 0.14], tint('wood', 1), WOOD); put('pillar', 0.05, y + r, -0.1, [0.06, tall * 0.94 - y - r, 0.06], tint('linen', 1), WOOD);
    const n = 15; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = -Math.PI * 0.72 + t * Math.PI * 1.44, w = Math.sin(t * Math.PI) * r * 0.5 + r * 0.1; put('rockC', 0.05 + Math.cos(a) * r * (0.9 - w / r * 0.5) - r * 0.1, y + Math.sin(a) * r * 0.9 - w * 0.5, 0, [w * 1.15, w * 1.1, 0.34], { tint: [1, 0.93, 0.66, 1] }, LIT); }
    // The seam where the two halves were sewn.
    for (const k of [-1, 0, 1]) put('block', r * 0.58, y + k * r * 0.16, 0.2, [r * 0.34, 0.05, 0.06], tint('cloth1', 0.8), WOOD); light(y, [1.7, 1.5, 0.9], 6);
    put('rockC', -x, 0, 0.1, [0.6, 0.3, 0.5], tint('rock', 1), STONE);
  },
};
