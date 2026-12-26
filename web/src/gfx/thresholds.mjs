// The country wide open: doors standing alone in their frames with nothing behind them, washing
// that the wind will not leave on the line, trunks that gape, shutters flung back, a stack of doors
// lifted off their hinges, and a stall of pots with every lid in the air.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, GLASS = { cls: CLS.CRYSTAL };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const BLUE = [0.26, 0.5, 0.78], RED = [0.8, 0.3, 0.24], OCHRE = [0.9, 0.64, 0.22], SAGE = [0.46, 0.66, 0.46], CHALK = [0.97, 0.95, 0.88], OAK = [0.64, 0.44, 0.26], IRON = [0.34, 0.3, 0.32], BRASS = [0.96, 0.78, 0.34], CLAY = [0.78, 0.46, 0.3];
const PAINT = [BLUE, RED, OCHRE, SAGE];

// A door leaf, its two panels and its knob, centred on x and standing on y.
function leaf(put, x, y, z, w, h, colour, depth = w * 0.1) {
  put('block', x, y, z, [w, h, depth], times(colour, 1), WOOD);
  for (const v of [0.1, 0.56]) put('block', x, y + h * v, z + depth * 0.6, [w * 0.66, h * 0.34, 0.03], times(colour, 0.74), WOOD);
  put('ball', x + w * 0.3, y + h * 0.48, z + depth * 0.7, [w * 0.13, w * 0.13, 0.09], times(BRASS, 1), METAL);
}

export const THRESHOLDS = {
  // A doorway with no wall on either side: the frame, the step, and the leaf swung half round.
  lonedoor: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.56, tall * 0.42), h = tall * 0.8, colour = PAINT[Math.floor(roll(2) * 3.99)], open = roll(3) < 0.5 ? -1 : 1;
    put('block', 0, 0, w * 0.1, [w * 1.5, tall * 0.045, w * 0.8], times(CHALK, 0.7), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.6, 0, 0, [w * 0.14, h, w * 0.18], times(CHALK, 0.96), WOOD);
    put('block', 0, h - tall * 0.02, 0, [w * 1.46, tall * 0.075, w * 0.24], times(CHALK, 1), WOOD);
    put('block', 0, h + tall * 0.055, 0, [w * 1.14, tall * 0.045, w * 0.2], times(colour, 0.86), WOOD);
    // The leaf, seen nearly edge on: it is open.
    const lw = w * 0.5;
    put('block', open * w * 0.5, tall * 0.045, w * 0.34, [lw * 0.3, h * 0.9, lw], times(colour, 0.8), WOOD);
    leaf(put, open * (w * 0.5 + lw * 0.4), tall * 0.045, w * 0.72, lw, h * 0.9, colour, w * 0.08);
  },
  // Two posts, a line, and everything on it pulling the same way.
  washline: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.86, tall * 2), y = tall * 0.74;
    for (const s of [-1, 1]) { put('block', s * w * 0.48, 0, 0, [w * 0.035, tall * 0.86, w * 0.035], times(OAK, 0.9), WOOD); put('ball', s * w * 0.48, tall * 0.84, 0, [w * 0.07, tall * 0.08, w * 0.06], times(OAK, 1.15), WOOD); }
    put('block', 0, y, 0, [w * 0.98, tall * 0.02, w * 0.015], times(CHALK, 0.92), CLOTH);
    const cloth = [CHALK, RED, CHALK, BLUE, OCHRE];
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * w * 0.22, c = cloth[Math.floor(roll(4 + i) * 4.99)], fly = roll(10 + i) * 0.5, h = tall * (0.3 + roll(16 + i) * 0.14);
      // Each piece rises toward its free corner, as far as the wind has it.
      for (let k = 0; k < 3; k++) put('block', x + w * 0.035 * k * (0.6 + fly), y - h + h * fly * 0.22 * k, w * (0.01 + k * 0.025), [w * 0.07, h * (1 - fly * 0.18 * k), 0.05], times(c, 1 - k * 0.07), SOFT);
      for (const s of [-1, 1]) put('block', x + s * w * 0.03 + w * 0.03, y - tall * 0.02, w * 0.03, [w * 0.016, tall * 0.07, w * 0.016], times(OAK, 1.25), WOOD);
    }
    if (roll(2) < 0.6) put('rockC', w * 0.3, 0, w * 0.14, [w * 0.2, tall * 0.1, w * 0.14], times(CHALK, 0.94), SOFT);
  },
  // A travelling trunk that will not shut, a summer dress hanging over the edge.
  opentrunk: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.7, tall * 2), h = tall * 0.38, colour = [OAK, BLUE, RED][Math.floor(roll(2) * 2.99)];
    put('block', 0, 0, 0, [w, h, w * 0.46], times(colour, 0.94), WOOD);
    for (const s of [-1, 1]) put('block', s * w * 0.32, 0, w * 0.235, [w * 0.07, h, 0.04], times(IRON, 1.4), METAL);
    put('block', 0, h, w * 0.02, [w * 0.9, tall * 0.045, w * 0.38], times(CHALK, 0.86), SOFT);
    // The lid, thrown right back.
    put('block', 0, h, -w * 0.26, [w, tall * 0.44, w * 0.09], times(colour, 1.1), WOOD);
    put('block', 0, h + tall * 0.06, -w * 0.2, [w * 0.86, tall * 0.32, 0.03], times(CHALK, 0.9), CLOTH);
    for (const s of [-1, 1]) put('block', s * w * 0.32, h, -w * 0.19, [w * 0.07, tall * 0.44, 0.03], times(IRON, 1.4), METAL);
    put('block', -w * 0.18, h * 0.34, w * 0.26, [w * 0.24, h * 0.8, 0.05], times([0.62, 0.82, 0.98], 1), SOFT);
    for (let i = 0; i < 3; i++) put('ball', -w * 0.18 + (i - 1) * w * 0.09, h * 0.3, w * 0.28, [w * 0.11, h * 0.2, 0.08], times([0.62, 0.82, 0.98], 1.08), SOFT);
    for (let i = 0; i < 3; i++) put('ball', w * (0.04 + i * 0.13), h + tall * 0.02, w * 0.04, [w * 0.14, tall * 0.12, w * 0.13], times(PAINT[Math.floor(roll(5 + i) * 3.99)], 1.05), SOFT);
  },
  // A window that has lost its house: both shutters flung out, the curtain streaming.
  shutterframe: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.42, tall * 0.34), y = tall * 0.34, h = tall * 0.5, colour = PAINT[Math.floor(roll(2) * 3.99)];
    for (const s of [-1, 1]) put('block', s * w * 0.5, 0, -w * 0.04, [w * 0.12, y + h, w * 0.12], times(OAK, 0.9), WOOD);
    put('block', 0, y - tall * 0.05, 0, [w * 1.28, tall * 0.055, w * 0.28], times(CHALK, 0.92), WOOD); put('block', 0, y + h, 0, [w * 1.24, tall * 0.065, w * 0.24], times(CHALK, 1), WOOD);
    put('block', 0, y + h * 0.48, 0.02, [w * 0.94, tall * 0.025, w * 0.08], times(CHALK, 1), WOOD); put('block', 0, y, 0.02, [w * 0.06, h, w * 0.08], times(CHALK, 1), WOOD);
    for (const s of [-1, 1]) { put('block', s * w * 0.95, y, w * 0.08, [w * 0.56, h, w * 0.1], times(colour, 1), WOOD);
      for (let i = 0; i < 5; i++) put('block', s * w * 0.95, y + h * (0.1 + i * 0.18), w * 0.15, [w * 0.44, h * 0.07, 0.03], times(colour, 0.7), WOOD); }
    for (let k = 0; k < 4; k++) put('block', w * (-0.34 + k * 0.2), y + h * (0.16 + k * 0.14), w * (0.1 + k * 0.07), [w * 0.24, h * (0.84 - k * 0.16), 0.05], times(k % 2 ? CHALK : [1, 0.86, 0.6], 1 - k * 0.03), SOFT);
    if (roll(3) < 0.5) put('block', 0, y - tall * 0.02, w * 0.14, [w * 0.6, tall * 0.02, w * 0.12], times(OCHRE, 1.1), { cls: CLS.CRYSTAL });
  },
  // Doors lifted off their hinges and leant together, since there was nowhere else to put them.
  doorpile: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.24, tall * 0.34), h = Math.min(tall * 0.8, w * 2.2);
    put('block', 0, 0, -w * 0.3, [w * 3.3, h * 0.06, w * 1.2], times(OAK, 0.7), WOOD);
    for (let i = 0; i < 4; i++) leaf(put, (i - 1.5) * w * 0.66, h * 0.05, -w * 0.5 + i * w * 0.2, w * 0.92, h * (0.82 + roll(4 + i) * 0.26), PAINT[(i + Math.floor(roll(2) * 4)) % 4], w * 0.11);
    for (let i = 0; i < 3; i++) put('block', w * (1.5 + i * 0.1), h * 0.02 * i, w * (0.3 + i * 0.06), [w * 0.34, h * 0.03, w * 0.1], times(IRON, 1.5 + i * 0.1), METAL);
  },
  // Jam on a stall, and not one lid where it belongs.
  lidstall: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.72, tall * 1.6), y = tall * 0.36;
    for (const s of [-1, 1]) for (const z of [-0.16, 0.16]) put('block', s * w * 0.46, 0, z * w, [w * 0.06, y, w * 0.06], times(OAK, 0.82), WOOD);
    put('block', 0, y - tall * 0.05, 0, [w * 1.08, tall * 0.08, w * 0.46], times(OAK, 1.08), WOOD);
    put('block', 0, y - tall * 0.2, w * 0.23, [w * 0.94, tall * 0.15, 0.04], times(roll(2) < 0.5 ? RED : BLUE, 1), CLOTH);
    const jam = [[0.62, 0.3, 0.56], [0.96, 0.66, 0.2], [0.82, 0.24, 0.28], [0.56, 0.7, 0.3]];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * w * 0.2, h = tall * (0.14 + roll(4 + i) * 0.07);
      put('pillar', x, y + tall * 0.03, w * 0.04, [w * 0.14, h, w * 0.13], times(jam[Math.floor(roll(9 + i) * 3.99)], 1.08), GLASS);
      put('disc', x, y + tall * 0.03 + h, w * 0.04, [w * 0.15, tall * 0.025, w * 0.14], times(CHALK, 0.95), CLOTH);
      // Its lid, somewhere above it.
      if (roll(14 + i) < 0.75) put('disc', x + (roll(19 + i) - 0.5) * w * 0.16, y + tall * (0.34 + roll(24 + i) * 0.3), w * 0.06, [w * 0.14, tall * 0.035, w * 0.13], times(i % 2 ? CLAY : [0.86, 0.88, 0.92], 1), METAL);
    }
  },
};
