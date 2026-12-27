// The lost beasts: animals a house could keep, built from plain solids. Written like the
// bodies of beasts.mjs: one tall, facing south, then stretched to a hill or to a lapful.
import { CLS } from './materials.mjs';
import { swung } from './oddities.mjs';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const shade = (hex, amount) => [...rgb(hex).map(v => Math.min(1, v * amount)), 1];
const piece = (model, [dx, y, dz], scale, tint, extra = {}) => ({ model, dx, y, dz, scale, tint, cls: CLS.SOIL, ...extra });
const glowing = { cls: CLS.EMISSIVE, flat: true };
const both = make => [-1, 1].flatMap(make);
const eyes = (y, dz, apart, size, color) => both(side => [piece('block', [side * apart, y, dz], [size, size, 0.04], shade(color, 1), glowing), piece('block', [side * apart, y + size * 0.1, dz + 0.02], [size * 0.35, size * 0.7, 0.03], [0.05, 0.04, 0.07, 1])]);
// Four legs: half the width between them, front and back, thickness, height.
const legs = (x, front, back, thick, tall, tint) => both(side => [front, back].map(z => piece('pillar', [side * x, 0, z], [thick, tall, thick], tint)));

const STILL = {
  // A sheep that has left the count: a scarf, and a number crossed out.
  sheep: (skin, glow) => [
    ...legs(0.15, 0.14, -0.26, 0.08, 0.3, shade('#4a4054', 1)), piece('rockB', [0, 0.2, -0.06], [0.52, 0.44, 0.72], shade(skin, 0.96)),
    ...[[0.18, 0.34, 0.14], [-0.18, 0.36, 0.12], [0.22, 0.32, -0.12], [-0.22, 0.34, -0.14], [0.14, 0.34, -0.34], [-0.14, 0.32, -0.34], [0, 0.48, 0.06], [0.1, 0.5, -0.16], [-0.1, 0.5, -0.2], [0, 0.42, -0.42]].map(([x, y, z], i) => piece('rockC', [x, y, z], [0.3, 0.26, 0.3], shade(skin, 0.96 + (i % 3) * 0.06))),
    piece('pillar', [0, 0.4, 0.26], [0.26, 0.16, 0.24], shade('#d8584c', 1)), piece('block', [0.1, 0.2, 0.36], [0.1, 0.26, 0.05], shade('#d8584c', 0.9)), piece('block', [0.1, 0.18, 0.365], [0.1, 0.05, 0.05], shade('#fff2e0', 1)),
    piece('rockA', [0, 0.5, 0.36], [0.24, 0.28, 0.3], shade('#4a4054', 1.05)), piece('rockC', [0, 0.49, 0.5], [0.16, 0.14, 0.14], shade('#6a5c74', 1.1)), piece('rockC', [0, 0.72, 0.32], [0.3, 0.2, 0.28], shade(skin, 1.08)), piece('rockC', [0.08, 0.74, 0.38], [0.18, 0.16, 0.18], shade(skin, 1.02)),
    ...both(side => piece('rockC', [side * 0.2, 0.62, 0.32], [0.24, 0.1, 0.12], shade('#4a4054', 1.2))), piece('block', [0.27, 0.36, -0.06], [0.03, 0.2, 0.3], shade('#fffaf0', 1)), piece('block', [0.29, 0.44, -0.06], [0.03, 0.04, 0.28], shade('#d8584c', 1)), ...eyes(0.64, 0.5, 0.08, 0.06, glow),
  ],
  // A bat that sees with its ears. It flies a little too close to things.
  bat: (skin, glow) => [
    piece('rockA', [0, 0.36, 0], [0.32, 0.38, 0.28], shade(skin, 1)), piece('rockC', [0, 0.38, 0.08], [0.22, 0.28, 0.18], shade(skin, 1.5)), piece('rockA', [0, 0.62, 0.05], [0.34, 0.3, 0.3], shade(skin, 1.12)), piece('rockC', [0, 0.64, 0.2], [0.13, 0.1, 0.1], shade('#e8a8a0', 1)),
    ...both(side => [piece('crystal', [side * 0.13, 0.84, 0.02], [0.18, 0.34, 0.1], shade(skin, 1.15)), piece('crystal', [side * 0.13, 0.86, 0.06], [0.1, 0.24, 0.06], shade('#e8a8a0', 1)), piece('crystal', [side * 0.045, 0.6, 0.2], [0.04, -0.07, 0.03], shade('#ffffff', 1.2)),
      ...[0, 1, 2, 3].map(i => piece('block', [side * (0.2 + i * 0.14), 0.44 + i * 0.03 - (i % 2) * 0.02, -0.04 - i * 0.12], [0.16, 0.38 - i * 0.05, 0.15], shade(skin, 0.72 + (i % 2) * 0.16))), ...[0, 1, 2].map(i => piece('pillar', [side * (0.27 + i * 0.14), 0.47 + i * 0.03, -0.03 - i * 0.12], [0.045, 0.4 - i * 0.04, 0.05], shade(skin, 1.3))), piece('rockC', [side * 0.08, 0.3, 0.04], [0.09, 0.09, 0.1], shade('#e8a8a0', 0.9))]),
    piece('block', [0.04, 0.8, 0.16], [0.12, 0.05, 0.03], shade('#fff0e0', 1)), piece('block', [0.04, 0.8, 0.165], [0.05, 0.12, 0.03], shade('#fff0e0', 1)), ...eyes(0.7, 0.2, 0.08, 0.07, glow),
  ],
  // A magpie in evening dress, with somebody's button in her beak.
  magpie: (skin, glow) => [
    ...both(side => [piece('pillar', [side * 0.07, 0, 0.02], [0.04, 0.2, 0.04], shade('#4a4a56', 1)), piece('rockC', [side * 0.07, 0, 0.06], [0.1, 0.04, 0.16], shade('#4a4a56', 1))]),
    piece('rockA', [0, 0.17, 0], [0.38, 0.36, 0.44], shade(skin, 1)), piece('rockA', [0, 0.17, 0.09], [0.31, 0.28, 0.32], shade('#fbf8f0', 1.05)),
    ...both(side => [piece('rockC', [side * 0.18, 0.22, -0.04], [0.12, 0.26, 0.42], shade(skin, 0.86)), piece('rockC', [side * 0.21, 0.36, 0.05], [0.1, 0.12, 0.2], shade('#fbf8f0', 1)), piece('block', [side * 0.2, 0.22, -0.22], [0.06, 0.1, 0.26], shade('#4a7ab8', 1.1))]),
    ...[0, 1, 2].map(i => piece('block', [0, 0.26 + i * 0.05, -0.28 - i * 0.15], [0.13 - i * 0.02, 0.05, 0.24], shade(i % 2 ? '#4a8a90' : skin, 1.2))),
    piece('rockA', [0, 0.47, 0.13], [0.29, 0.27, 0.29], shade(skin, 1.06)), piece('crystal', [0, 0.5, 0.33], [0.09, 0.09, 0.2], shade('#3a3a44', 1)), piece('rockC', [0, 0.46, 0.45], [0.12, 0.12, 0.04], shade('#f0c860', 1.2), { cls: CLS.METAL }), ...eyes(0.6, 0.25, 0.08, 0.07, glow),
  ],
  // Lying in the wheat, a daisy at the corner of her mouth. She is watching.
  cow: (skin, glow) => [
    piece('rockB', [0, 0, -0.16], [0.7, 0.5, 0.86], shade(skin, 1)), piece('rockC', [0.2, 0.2, -0.2], [0.36, 0.32, 0.4], shade('#a8643c', 1)), piece('rockC', [-0.24, 0.22, -0.38], [0.28, 0.28, 0.34], shade('#a8643c', 0.94)), piece('rockC', [0, 0.42, -0.04], [0.3, 0.12, 0.26], shade('#a8643c', 1.06)),
    ...both(side => [piece('rockC', [side * 0.24, 0, 0.26], [0.16, 0.14, 0.34], shade(skin, 0.94)), piece('rockC', [side * 0.24, 0, 0.44], [0.14, 0.12, 0.12], shade('#4a3a34', 1))]),
    piece('pillar', [0, 0.26, 0.2], [0.3, 0.32, 0.28], shade(skin, 1.02)), piece('block', [0, 0.3, 0.3], [0.33, 0.07, 0.2], shade('#c8483c', 1)), piece('cap', [0, 0.18, 0.4], [0.13, 0.14, 0.13], shade('#f0c860', 1.1), { cls: CLS.METAL }),
    piece('rockA', [0, 0.52, 0.28], [0.36, 0.34, 0.36], shade(skin, 1.08)), piece('rockC', [0.12, 0.62, 0.32], [0.18, 0.2, 0.24], shade('#a8643c', 1.04)), piece('rockC', [0, 0.48, 0.47], [0.29, 0.2, 0.2], shade('#f2b8a4', 1)), ...both(side => piece('rockC', [side * 0.07, 0.56, 0.57], [0.05, 0.05, 0.03], shade('#8a4a44', 1))),
    ...both(side => [piece('rockC', [side * 0.27, 0.68, 0.22], [0.24, 0.09, 0.12], shade('#a8643c', 1)), piece('crystal', [side * 0.15, 0.82, 0.24], [0.08, 0.17, 0.08], shade('#f0e4c4', 1.1))]),
    piece('pillar', [0.18, 0.5, 0.56], [0.2, 0.03, 0.03], shade('#6a9a50', 1.1)), piece('rockC', [0.29, 0.46, 0.57], [0.15, 0.14, 0.05], shade('#fffdf4', 1.1)), piece('rockC', [0.29, 0.5, 0.6], [0.06, 0.06, 0.03], shade('#ffd040', 1.2)),
    piece('pillar', [0.12, 0.2, -0.6], [0.05, 0.24, 0.05], shade(skin, 0.9)), piece('rockC', [0.13, 0.12, -0.61], [0.11, 0.13, 0.11], shade('#a8643c', 0.9)), ...eyes(0.71, 0.42, 0.11, 0.07, glow),
  ],
  // Sitting very straight, nose to the wind, and a neckerchief too large for him.
  dog: (skin, glow) => [
    piece('rockB', [0, 0, -0.14], [0.44, 0.4, 0.48], shade(skin, 0.86)), piece('pillar', [0, 0.1, 0.04], [0.34, 0.5, 0.32], shade(skin, 1)), piece('rockC', [0, 0.12, 0.17], [0.22, 0.4, 0.14], shade('#f6e6cc', 1)),
    ...both(side => [piece('pillar', [side * 0.11, 0, 0.19], [0.11, 0.38, 0.11], shade(skin, 1.06)), piece('rockC', [side * 0.11, 0, 0.25], [0.15, 0.08, 0.2], shade('#f6e6cc', 1)), piece('rockC', [side * 0.21, 0, -0.02], [0.18, 0.13, 0.34], shade(skin, 1.04))]),
    piece('block', [0, 0.5, 0.05], [0.42, 0.09, 0.38], shade('#d8483c', 1)), piece('crystal', [0, 0.36, 0.23], [0.26, 0.2, 0.05], shade('#d8483c', 1.15)), piece('rockC', [0, 0.36, 0.27], [0.08, 0.08, 0.04], shade('#f0c860', 1.1), { cls: CLS.METAL }),
    piece('rockA', [0, 0.58, 0.08], [0.36, 0.32, 0.34], shade(skin, 1.12)), piece('rockA', [0, 0.6, 0.31], [0.2, 0.17, 0.28], shade('#f6e6cc', 1)), piece('rockC', [0, 0.71, 0.45], [0.1, 0.08, 0.07], [0.12, 0.09, 0.1, 1]), piece('block', [0, 0.72, 0.24], [0.07, 0.16, 0.05], shade('#f6e6cc', 1)),
    ...both(side => [piece('pillar', [side * 0.21, 0.5, 0.06], [0.1, 0.34, 0.2], shade(skin, 0.6)), piece('rockC', [side * 0.17, 0.78, 0.06], [0.16, 0.1, 0.18], shade(skin, 0.66))]),
    ...[[0, 0.06, -0.42], [0.06, 0.12, -0.52], [0.13, 0.21, -0.56]].map(([x, y, z], i) => piece('rockC', [x, y, z], [0.13, 0.13, 0.17], shade(i > 1 ? '#f6e6cc' : skin, 1))), ...eyes(0.76, 0.25, 0.1, 0.06, glow),
  ],
  // Sitting up, tail curled round, as if the place were hers.
  cat: (skin, glow) => [
    piece('rockB', [0, 0, -0.12], [0.5, 0.44, 0.56], shade(skin, 0.86)), piece('rockA', [0, 0.18, 0.02], [0.38, 0.4, 0.36], shade(skin, 1)),
    piece('rockC', [0, 0.16, 0.16], [0.2, 0.34, 0.14], shade('#f4e8d8', 1)),
    piece('pillar', [0, 0.44, 0.06], [0.34, 0.055, 0.34], shade('#c43e38', 1), { cls: CLS.CLOTH }),
    piece('rockC', [0, 0.39, 0.21], [0.085, 0.085, 0.075], shade('#f2c85c', 1.1), { cls: CLS.METAL }),
    ...both(side => [piece('pillar', [side * 0.1, 0, 0.2], [0.1, 0.32, 0.1], shade(skin, 1.05)), piece('rockC', [side * 0.1, 0, 0.26], [0.13, 0.07, 0.16], shade('#f4e8d8', 1))]),
    piece('rockA', [0, 0.52, 0.1], [0.42, 0.32, 0.36], shade(skin, 1.12)), piece('rockC', [0, 0.54, 0.26], [0.18, 0.12, 0.1], shade('#f4e8d8', 1)), piece('block', [0, 0.62, 0.31], [0.05, 0.03, 0.03], shade('#d87080', 1)),
    ...both(side => [piece('crystal', [side * 0.14, 0.76, 0.08], [0.14, 0.22, 0.09], shade(skin, 0.95)), piece('crystal', [side * 0.14, 0.78, 0.11], [0.07, 0.13, 0.05], shade('#e8a0a0', 1)), piece('block', [side * 0.2, 0.6, 0.27], [0.18, 0.012, 0.02], shade('#ffffff', 1))]),
    ...[0.34, 0.2, 0.06].map(z => piece('block', [0, 0.44 - z * 0.1, -z], [0.34, 0.03, 0.06], shade(skin, 0.55))),
    ...[[0.26, 0.04, -0.3], [0.36, 0.05, -0.16], [0.36, 0.07, 0], [0.28, 0.1, 0.12]].map(([x, y, z], i) => piece('rockC', [x, y, z], [0.14, 0.13, 0.18], shade(skin, i === 3 ? 0.55 : 0.92))),
    ...eyes(0.68, 0.28, 0.09, 0.07, glow),
  ],
  // Wider than tall, all throat, eyes on top.
  frog: (skin, glow) => [
    piece('rockB', [0, 0.08, -0.06], [0.86, 0.56, 0.8], shade(skin, 0.9)), piece('rockA', [0, 0.06, 0.18], [0.76, 0.4, 0.5], shade('#e0e4a0', 1)), piece('rockA', [0, 0.38, 0.14], [0.74, 0.34, 0.54], shade(skin, 1.1)),
    piece('block', [0, 0.47, 0.41], [0.52, 0.025, 0.05], shade(skin, 0.3)),
    ...both(side => [piece('rockB', [side * 0.44, 0, -0.14], [0.34, 0.4, 0.54], shade(skin, 0.75)), piece('rockC', [side * 0.5, 0, 0.16], [0.3, 0.07, 0.3], shade(skin, 1.15)), piece('pillar', [side * 0.3, 0, 0.32], [0.12, 0.26, 0.12], shade(skin, 0.95)), piece('rockC', [side * 0.32, 0, 0.42], [0.24, 0.05, 0.2], shade(skin, 1.2)),
      piece('rockA', [side * 0.24, 0.64, 0.14], [0.26, 0.26, 0.26], shade(skin, 1.15)), piece('block', [side * 0.24, 0.72, 0.27], [0.15, 0.13, 0.04], shade(glow, 1), glowing), piece('block', [side * 0.24, 0.77, 0.3], [0.13, 0.035, 0.03], [0.05, 0.05, 0.05, 1])]),
    ...[[-0.2, -0.2], [0.14, -0.3], [0.24, -0.08], [-0.06, -0.06]].map(([x, z]) => piece('disc', [x, 0.66 - Math.abs(z) * 0.2, z], [0.14, 1, 0.12], shade(skin, 0.6))),
  ],
  // Horns that have already been round once, a beard, a bell.
  goat: (skin, glow) => [
    ...legs(0.13, 0.16, -0.26, 0.08, 0.34, shade(skin, 0.6)), piece('rockB', [0, 0.27, -0.06], [0.42, 0.36, 0.74], shade(skin, 1)), piece('rockC', [0, 0.24, -0.02], [0.44, 0.16, 0.62], shade(skin, 1.25)),
    piece('pillar', [0, 0.46, 0.28], [0.2, 0.22, 0.22], shade(skin, 1.05)), piece('rockA', [0, 0.6, 0.36], [0.24, 0.24, 0.34], shade(skin, 1.12)), piece('rockC', [0, 0.6, 0.52], [0.15, 0.12, 0.13], shade(skin, 0.55)),
    piece('crystal', [0, 0.42, 0.5], [0.09, -0.2, 0.08], shade('#f4ecdc', 1)), piece('crystal', [0, 0.42, 0.48], [0.1, 0.2, 0.08], shade('#f4ecdc', 1)),
    ...both(side => [[0.09, 0.8, 0.3, 0.11], [0.15, 0.88, 0.22, 0.12], [0.22, 0.88, 0.12, 0.12], [0.27, 0.8, 0.06, 0.1], [0.29, 0.7, 0.1, 0.08]].map(([x, y, z, w], i) => piece('block', [side * x, y, z], [w, w * 0.9, 0.13], shade('#d8c09a', 0.7 + i * 0.1), { cls: CLS.WOOD }))),
    ...both(side => piece('block', [side * 0.19, 0.72, 0.3], [0.16, 0.05, 0.08], shade(skin, 0.8))),
    piece('block', [0, 0.46, 0.39], [0.24, 0.04, 0.05], shade('#a03c30', 1)), piece('pillar', [0, 0.33, 0.44], [0.13, 0.13, 0.13], shade(glow, 0.95), { cls: CLS.METAL }), piece('crystal', [0, 0.54, -0.46], [0.09, 0.18, 0.09], shade(skin, 1.2)),
    ...eyes(0.73, 0.49, 0.085, 0.05, glow),
  ],
  // Neck first, dignity second, the rest follows.
  goose: (skin, glow) => [
    ...both(side => [piece('pillar', [side * 0.09, 0, 0], [0.045, 0.18, 0.045], shade(glow, 0.9)), piece('rockC', [side * 0.09, 0, 0.06], [0.13, 0.03, 0.18], shade(glow, 1))]),
    piece('rockB', [0, 0.14, -0.1], [0.4, 0.34, 0.66], shade(skin, 0.95)), piece('rockA', [0, 0.17, 0.12], [0.32, 0.32, 0.32], shade(skin, 1.05)), piece('crystal', [0, 0.32, -0.42], [0.2, 0.16, 0.2], shade(skin, 0.9)),
    ...both(side => [piece('rockC', [side * 0.2, 0.2, -0.12], [0.12, 0.24, 0.5], shade(skin, 0.78)), piece('rockC', [side * 0.21, 0.26, -0.34], [0.09, 0.12, 0.22], shade('#6a7078', 1))]),
    ...[[0.4, 0.2], [0.5, 0.23], [0.6, 0.24], [0.7, 0.24]].map(([y, z], i) => piece('pillar', [0, y, z], [0.13 - i * 0.008, 0.13, 0.13 - i * 0.008], shade(skin, 1.05))),
    piece('rockA', [0, 0.78, 0.27], [0.19, 0.18, 0.24], shade(skin, 1.1)), piece('block', [0, 0.84, 0.42], [0.1, 0.055, 0.17], shade(glow, 1)), piece('block', [0, 0.81, 0.41], [0.09, 0.025, 0.14], shade(glow, 0.7)),
    // The hat of her rank.
    piece('block', [0, 0.95, 0.26], [0.32, 0.055, 0.13], shade('#2f4a80', 1)), piece('block', [0, 0.99, 0.26], [0.19, 0.06, 0.11], shade('#2f4a80', 1.2)), piece('block', [0, 0.98, 0.33], [0.06, 0.05, 0.02], shade('#ffd870', 1), glowing),
    ...both(side => piece('block', [side * 0.075, 0.88, 0.37], [0.035, 0.035, 0.03], [0.05, 0.05, 0.08, 1])),
  ],
  // A dome that walks, and the bucket it was sent with.
  turtle: (skin, glow) => [
    ...both(side => [0.26, -0.28].map(z => piece('rockC', [side * 0.36, 0, z], [0.24, 0.24, 0.26], shade(skin, 0.75)))),
    piece('rockB', [0, 0.12, 0], [0.86, 0.22, 0.96], shade('#d8c898', 1)), piece('rockB', [0, 0.22, 0], [0.82, 0.44, 0.9], shade(skin, 0.8), { cls: CLS.STONE }), piece('rockA', [0, 0.44, 0], [0.56, 0.24, 0.6], shade(skin, 1.05), { cls: CLS.STONE }),
    ...[[0, 0.62, 0.05], [-0.26, 0.5, 0.16], [0.26, 0.5, 0.16], [-0.26, 0.5, -0.18], [0.26, 0.5, -0.18]].map(([x, y, z]) => piece('disc', [x, y + 0.02, z], [0.2, 1, 0.18], shade(glow, 0.55))),
    piece('rockA', [0, 0.24, 0.52], [0.24, 0.24, 0.3], shade('#a8a068', 1)), piece('block', [0, 0.3, 0.665], [0.15, 0.018, 0.03], [0.12, 0.1, 0.06, 1]), piece('rockC', [0, 0.14, -0.5], [0.1, 0.08, 0.18], shade('#a8a068', 0.9)),
    piece('pillar', [0, 0.64, -0.06], [0.3, 0.24, 0.3], shade('#9a6a3a', 1), { cls: CLS.WOOD }), piece('pillar', [0, 0.86, -0.06], [0.33, 0.035, 0.33], shade('#5a5a64', 1), { cls: CLS.METAL }), piece('disc', [0, 0.9, -0.06], [0.26, 1, 0.26], shade(glow, 0.9), glowing),
    ...both(side => piece('block', [side * 0.16, 0.95, -0.06], [0.025, 0.14, 0.025], shade('#5a5a64', 1))), piece('block', [0, 1, -0.06], [0.34, 0.025, 0.03], shade('#5a5a64', 1)),
    ...eyes(0.36, 0.65, 0.07, 0.05, '#fff0b0'),
  ],
  // Rows of thorns, and in the middle a very gentle face.
  hedgehog: (skin, glow) => [
    piece('rockB', [0, 0.06, -0.12], [0.78, 0.62, 0.8], shade(skin, 0.62)),
    ...[-0.42, -0.26, -0.08, 0.08].flatMap((z, row) => [-2, -1, 0, 1, 2].map(i => { const a = i * 0.52, r = 0.36 - Math.abs(row - 1.6) * 0.04; return piece('crystal', [Math.sin(a) * r, 0.34 + Math.cos(a) * 0.3 - Math.abs(row - 2) * 0.03, z], [0.1, 0.3 - Math.abs(i) * 0.03, 0.1], shade((i + row) % 2 ? '#e8d8b0' : skin, (i + row) % 2 ? 0.9 : 1.1)); })),
    ...both(side => [-0.3, -0.05].map(z => piece('crystal', [side * 0.4, 0.2, z], [0.16, 0.24, 0.1], shade(skin, 0.95)))),
    piece('rockA', [0, 0.08, 0.26], [0.46, 0.4, 0.42], shade('#ecd4ac', 1)), piece('rockC', [0, 0.14, 0.46], [0.2, 0.16, 0.24], shade('#ecd4ac', 1.05)), piece('rockC', [0, 0.23, 0.57], [0.09, 0.08, 0.08], [0.1, 0.07, 0.08, 1]),
    ...both(side => [piece('rockC', [side * 0.19, 0.38, 0.28], [0.14, 0.13, 0.08], shade('#c89a70', 1)), piece('rockC', [side * 0.18, 0, 0.3], [0.13, 0.08, 0.18], shade('#c89a70', 1))]),
    ...eyes(0.31, 0.46, 0.1, 0.055, '#ffffff'), piece('disc', [0.24, 0.72, 0.02], [0.16, 1, 0.14], shade(glow, 0.9)),
  ],
  // Puffed up over something she will not show.
  hen: (skin, glow) => [
    ...both(side => [piece('pillar', [side * 0.11, 0, 0.04], [0.04, 0.16, 0.04], shade('#e0a040', 1)), piece('rockC', [side * 0.11, 0, 0.1], [0.13, 0.03, 0.16], shade('#e0a040', 1))]),
    piece('rockB', [0, 0.1, -0.06], [0.62, 0.5, 0.7], shade(skin, 0.95)), piece('rockA', [0, 0.16, 0.16], [0.48, 0.44, 0.38], shade(skin, 1.15)),
    ...both(side => [piece('rockC', [side * 0.31, 0.2, -0.06], [0.14, 0.3, 0.46], shade(skin, 0.72)), piece('rockC', [side * 0.33, 0.18, -0.2], [0.1, 0.18, 0.26], shade(skin, 0.58))]),
    ...[-0.16, -0.05, 0.06, 0.17].map((x, i) => piece('crystal', [x, 0.42, -0.4 - (i % 2) * 0.04], [0.13, 0.36 + (i % 2) * 0.06, 0.13], shade(skin, 0.6 + i * 0.12))),
    piece('pillar', [0, 0.52, 0.2], [0.24, 0.18, 0.24], shade(skin, 1.15)), piece('rockA', [0, 0.62, 0.22], [0.27, 0.26, 0.28], shade(skin, 1.2)),
    piece('crystal', [0, 0.71, 0.36], [0.1, 0.09, 0.17], shade('#f0b040', 1)), piece('rockC', [0, 0.57, 0.36], [0.08, 0.13, 0.06], shade('#d83040', 1)),
    ...[[0.12, 0.13], [0.2, 0.17], [0.28, 0.13]].map(([z, h]) => piece('crystal', [0, 0.83, z], [0.08, h, 0.11], shade('#e03848', 1))),
    ...both(side => piece('block', [side * 0.12, 0.75, 0.3], [0.04, 0.05, 0.05], [0.06, 0.04, 0.06, 1])), ...[[-0.24, 0.05], [0.26, 0.12], [0.02, 0.3]].map(([x, z]) => piece('crystal', [x, 0.02, z], [0.06, 0.12, 0.06], shade(glow, 1), glowing)),
  ],
  // Two lamps and a silence.
  owl: (skin, glow) => [
    ...both(side => piece('rockC', [side * 0.13, 0, 0.12], [0.16, 0.06, 0.2], shade('#e0b050', 1))), piece('rockB', [0, 0.03, -0.02], [0.56, 0.66, 0.5], shade(skin, 0.85)), piece('rockA', [0, 0.08, 0.13], [0.4, 0.5, 0.3], shade('#e8dcc8', 0.95)),
    ...[0.2, 0.3, 0.4].flatMap((y, row) => [-1, 0, 1].map(i => piece('block', [(i + (row % 2) * 0.5 - 0.25) * 0.11, y, 0.285], [0.05, 0.03, 0.02], shade(skin, 0.6)))),
    ...both(side => [piece('rockC', [side * 0.29, 0.12, -0.02], [0.14, 0.5, 0.38], shade(skin, 0.62)), piece('crystal', [side * 0.2, 0.84, 0.06], [0.12, 0.2, 0.1], shade(skin, 0.7))]),
    piece('rockA', [0, 0.52, 0.02], [0.58, 0.4, 0.46], shade(skin, 1.05)), ...both(side => [piece('disc', [side * 0.13, 0.72, 0.26], [0.02, 1, 0.02], shade(skin, 1)), piece('rockC', [side * 0.13, 0.6, 0.2], [0.26, 0.26, 0.1], shade('#f4ead8', 1)), piece('block', [side * 0.13, 0.665, 0.262], [0.14, 0.14, 0.04], shade(glow, 1), glowing), piece('block', [side * 0.13, 0.7, 0.29], [0.065, 0.075, 0.03], [0.05, 0.03, 0.08, 1])]),
    piece('crystal', [0, 0.58, 0.29], [0.07, 0.12, 0.07], shade('#e0a040', 1)), piece('crystal', [0, 0.1, -0.28], [0.24, 0.24, 0.14], shade(skin, 0.6)),
  ],
  // Ears up, feet planted: the answer is no.
  donkey: (skin, glow) => [
    ...legs(0.13, 0.18, -0.28, 0.095, 0.36, shade(skin, 0.7)), ...both(side => [0.18, -0.28].map(z => piece('pillar', [side * 0.13, 0, z], [0.11, 0.06, 0.11], shade('#3a3438', 1)))),
    piece('rockB', [0, 0.28, -0.06], [0.42, 0.36, 0.78], shade(skin, 1)), piece('rockC', [0, 0.25, -0.02], [0.36, 0.14, 0.6], shade('#e4dccc', 1)), piece('pillar', [0, 0.44, 0.28], [0.2, 0.28, 0.24], shade(skin, 1.02)),
    piece('rockA', [0, 0.62, 0.38], [0.24, 0.24, 0.36], shade(skin, 1.1)), piece('rockA', [0, 0.58, 0.56], [0.2, 0.19, 0.2], shade('#ece4d4', 1)), ...both(side => [piece('block', [side * 0.05, 0.69, 0.66], [0.035, 0.03, 0.02], [0.15, 0.12, 0.12, 1]),
      piece('pillar', [side * 0.1, 0.8, 0.28], [0.085, 0.26, 0.07], shade(skin, 0.9)), piece('pillar', [side * 0.1, 0.83, 0.31], [0.045, 0.19, 0.04], shade('#e8b8a8', 0.9))]),
    ...[0.32, 0.22, 0.12].map((z, i) => piece('crystal', [0, 0.76 - i * 0.07, z - 0.06], [0.07, 0.15, 0.13], shade('#40383a', 1))), piece('block', [0, 0.6, -0.05], [0.05, 0.06, 0.6], shade('#40383a', 1)),
    piece('block', [0, 0.4, -0.45], [0.04, 0.24, 0.05], shade(skin, 0.8)), piece('rockC', [0, 0.32, -0.46], [0.08, 0.13, 0.08], shade('#40383a', 1)),
    piece('block', [0, 0.68, 0.5], [0.25, 0.035, 0.04], shade('#a83c34', 1)), piece('block', [0, 0.5, 0.42], [0.1, 0.09, 0.02], shade('#e8c060', 1), { cls: CLS.METAL }), ...eyes(0.77, 0.52, 0.085, 0.05, glow),
  ],
  // Round at both ends, polite in the middle.
  pig: (skin, glow) => [
    ...legs(0.2, 0.22, -0.26, 0.14, 0.24, shade(skin, 0.75)), piece('rockB', [0, 0.14, -0.08], [0.72, 0.62, 0.92], shade(skin, 1)), piece('rockA', [0, 0.24, 0.3], [0.52, 0.5, 0.42], shade(skin, 1.12)),
    piece('pillar', [0, 0.36, 0.53], [0.24, 0.19, 0.16], shade(skin, 1.25)), ...both(side => [piece('block', [side * 0.055, 0.43, 0.612], [0.04, 0.07, 0.02], shade(skin, 0.35)), piece('crystal', [side * 0.19, 0.68, 0.32], [0.2, 0.2, 0.09], shade(skin, 0.85)), piece('rockC', [side * 0.22, 0.34, 0.46], [0.09, 0.08, 0.05], shade('#ff8a90', 1))]),
    ...[[0, 0.5, -0.53], [0.06, 0.56, -0.56], [0, 0.62, -0.55]].map(([x, y, z]) => piece('block', [x, y, z], [0.07, 0.05, 0.05], shade(skin, 1.15))),
    piece('block', [0, 0.28, 0.36], [0.5, 0.05, 0.3], shade(glow, 0.9)), ...both(side => piece('crystal', [side * 0.09, 0.2, 0.53], [0.14, 0.13, 0.07], shade(glow, 1))),
    ...both(side => piece('block', [side * 0.13, 0.56, 0.5], [0.05, 0.06, 0.04], [0.06, 0.04, 0.06, 1])),
  ],
  // The mail, in its own time.
  snail: (skin, glow) => [
    piece('rockC', [0, 0, 0.02], [0.4, 0.15, 1.1], shade('#d8c49a', 1)), piece('rockA', [0, 0.04, 0.46], [0.28, 0.32, 0.32], shade('#e4d2a8', 1)),
    ...[[0.62, 0.5, 0], [0.5, 0.44, 0.02], [0.36, 0.38, 0.05], [0.2, 0.32, 0.08]].map(([size, wide, z], i) => piece('stoneB', [0, 0.42 - size / 2 + 0.06, -0.12 + z * 0.4], [wide, size * 1.12, size * 1.1], shade(i % 2 ? '#f0e4c0' : skin, 1 - i * 0.03), { cls: CLS.STONE })),
    ...both(side => [[0.5, 0.86], [0.34, 1.15], [0.18, 0.7]].map(([size, light], i) => piece('stoneA', [side * (0.22 + i * 0.03), 0.44 - size / 2, -0.12], [0.1, size, size], shade(i % 2 ? '#f0e4c0' : skin, light), { cls: CLS.STONE }))),
    piece('block', [0, 0.6, 0.17], [0.3, 0.12, 0.05], shade('#c8a040', 1), { cls: CLS.METAL }), piece('block', [0, 0.645, 0.2], [0.21, 0.035, 0.02], [0.05, 0.04, 0.05, 1]),
    ...both(side => [piece('pillar', [side * 0.09, 0.32, 0.54], [0.035, 0.32, 0.035], shade('#e4d2a8', 0.95)), piece('rockC', [side * 0.09, 0.62, 0.54], [0.1, 0.1, 0.1], shade(glow, 1), glowing), piece('pillar', [side * 0.07, 0.12, 0.62], [0.025, 0.09, 0.025], shade('#e4d2a8', 0.8))]),
    piece('block', [0.24, 0.12, 0.3], [0.1, 0.16, 0.22], shade('#8a5230', 1), { cls: CLS.WOOD }), piece('block', [0.27, 0.22, 0.3], [0.08, 0.08, 0.2], shade('#fff8e4', 1)),
  ],
  // Scales, sails, and an open mouth.
  fish: (skin, glow) => [
    piece('rockB', [0, 0.18, 0], [0.4, 0.56, 0.86], shade(skin, 1)), piece('rockA', [0, 0.22, 0.28], [0.34, 0.44, 0.4], shade(skin, 1.25)), piece('rockC', [0, 0.2, 0.06], [0.34, 0.2, 0.6], shade('#fff0d0', 1)),
    ...[-0.2, -0.04, 0.12].flatMap(z => both(side => [0.36, 0.5].map((y, i) => piece('block', [side * 0.19, y, z + i * 0.07], [0.04, 0.09, 0.1], shade(i ? '#ffd890' : skin, 1.15))))),
    ...[[0.34, -0.12], [0.3, 0], [0.2, 0.12]].map(([h, z]) => piece('crystal', [0, 0.62, z], [0.06, h, 0.2], shade('#ffc890', 0.95))), ...both(side => piece('crystal', [side * 0.24, 0.2, 0.14], [0.26, 0.2, 0.13], shade('#ffc890', 1))),
    ...[[0.62, -0.5, 0.36], [0.4, -0.54, 0.24], [0.1, -0.5, 0.32]].map(([y, z, h]) => piece('crystal', [0, y, z], [0.07, h, 0.24], shade('#ffb070', 1))),
    piece('pillar', [0, 0.34, 0.48], [0.14, 0.14, 0.08], shade('#ffb0a0', 1)), piece('pillar', [0, 0.37, 0.51], [0.08, 0.08, 0.06], shade('#401820', 1)), ...both(side => [piece('block', [side * 0.155, 0.49, 0.38], [0.05, 0.1, 0.1], shade(glow, 1), glowing), piece('block', [side * 0.18, 0.51, 0.39], [0.03, 0.05, 0.05], [0.04, 0.04, 0.08, 1]), piece('crystal', [side * 0.09, 0.28, 0.52], [0.03, 0.08, 0.03], shade('#ffd890', 1))]),
  ],
  // Brass, rivets, and a key that must not be turned a fourth time.
  mouse: (skin, glow) => [
    piece('rockB', [0, 0.05, -0.12], [0.56, 0.52, 0.74], shade(skin, 0.95), { cls: CLS.METAL }), piece('rockA', [0, 0.1, 0.28], [0.36, 0.36, 0.42], shade(skin, 1.15), { cls: CLS.METAL }), piece('rockC', [0, 0.2, 0.5], [0.1, 0.1, 0.1], shade('#3a2a2a', 1)),
    ...both(side => [piece('stoneA', [side * 0.22, 0.42, 0.18], [0.28, 0.3, 0.06], shade(skin, 0.9), { cls: CLS.METAL }), piece('stoneA', [side * 0.22, 0.46, 0.21], [0.18, 0.2, 0.04], shade('#e89a90', 1)), piece('pillar', [side * 0.23, 0, 0.12], [0.16, 0.16, 0.16], shade('#6a5a50', 1), { cls: CLS.METAL }), piece('pillar', [side * 0.24, 0, -0.32], [0.2, 0.2, 0.2], shade('#6a5a50', 1), { cls: CLS.METAL }), piece('block', [side * 0.17, 0.26, 0.47], [0.2, 0.012, 0.02], shade('#ffffff', 1))]),
    ...[-0.3, -0.06].map(z => piece('block', [0, 0.52, z], [0.4, 0.03, 0.05], shade(skin, 0.5), { cls: CLS.METAL })),
    piece('pillar', [0, 0.54, -0.18], [0.07, 0.2, 0.07], shade('#e8d8a0', 1), { cls: CLS.METAL }), piece('block', [0, 0.74, -0.18], [0.4, 0.07, 0.07], shade('#ffe8a0', 1), { cls: CLS.METAL }), ...both(side => [piece('block', [side * 0.17, 0.78, -0.18], [0.07, 0.17, 0.07], shade('#ffe8a0', 1), { cls: CLS.METAL }), piece('block', [side * 0.1, 0.92, -0.18], [0.15, 0.06, 0.07], shade('#ffe8a0', 1), { cls: CLS.METAL })]),
    ...[[0.1, -0.52, 0.12], [0.06, -0.62, 0.1], [0.04, -0.7, 0.08]].map(([y, z, w], i) => piece('block', [i * 0.06, y, z], [w, 0.05, 0.13], shade('#c87868', 1))), ...eyes(0.32, 0.46, 0.09, 0.07, glow),
  ],
  // Stuffed, sitting, one new eye.
  bear: (skin, glow) => [
    piece('rockB', [0, 0, -0.04], [0.58, 0.54, 0.48], shade(skin, 0.95)), piece('rockA', [0, 0.06, 0.14], [0.36, 0.38, 0.2], shade('#ecd6ac', 1)), ...both(side => [piece('rockA', [side * 0.2, 0, 0.3], [0.24, 0.22, 0.36], shade(skin, 1.02)), piece('rockC', [side * 0.2, 0.04, 0.465], [0.16, 0.15, 0.05], shade('#ecd6ac', 1)), piece('rockA', [side * 0.34, 0.2, 0.06], [0.2, 0.34, 0.22], shade(skin, 0.86)), piece('rockA', [side * 0.21, 0.8, -0.02], [0.2, 0.2, 0.12], shade(skin, 0.9)), piece('rockC', [side * 0.21, 0.84, 0.045], [0.11, 0.11, 0.04], shade('#ecd6ac', 1))]),
    piece('rockA', [0, 0.46, 0], [0.54, 0.44, 0.44], shade(skin, 1.1)), piece('rockC', [0, 0.5, 0.2], [0.25, 0.19, 0.14], shade('#f4e4c4', 1)), piece('block', [0, 0.62, 0.275], [0.08, 0.05, 0.04], [0.14, 0.08, 0.08, 1]), piece('block', [0, 0.555, 0.275], [0.02, 0.07, 0.02], [0.14, 0.08, 0.08, 1]),
    piece('pillar', [-0.13, 0.69, 0.2], [0.09, 0.09, 0.06], shade('#4a90d0', 1), glowing), piece('block', [0.13, 0.69, 0.215], [0.07, 0.07, 0.03], [0.1, 0.06, 0.06, 1]),
    ...[0.12, 0.2, 0.28].map(y => piece('block', [0, y, 0.25], [0.1, 0.02, 0.02], shade('#a04838', 1))), piece('block', [0.2, 0.78, 0.16], [0.14, 0.12, 0.06], shade('#c85a5a', 1)), piece('block', [0, 0.45, 0.17], [0.3, 0.06, 0.1], shade(glow, 0.9)), ...both(side => piece('crystal', [side * 0.13, 0.4, 0.21], [0.16, 0.16, 0.06], shade(glow, 1))),
  ],
  // Blue outside, flowers within, ears that have heard things.
  rabbit: (skin, glow) => [
    piece('rockB', [0, 0, -0.08], [0.48, 0.42, 0.52], shade(skin, 0.95)), piece('rockA', [0, 0.05, 0.1], [0.32, 0.32, 0.24], shade(glow, 0.95)), ...both(side => [piece('rockC', [side * 0.19, 0, 0.18], [0.16, 0.11, 0.34], shade(skin, 1.12)), piece('pillar', [side * 0.09, 0.08, 0.2], [0.09, 0.22, 0.09], shade(skin, 1.05))]),
    piece('rockA', [0, 0.36, 0.08], [0.36, 0.3, 0.34], shade(skin, 1.15)), piece('rockC', [0, 0.38, 0.22], [0.17, 0.13, 0.12], shade('#f0ecf4', 1)), piece('block', [0, 0.47, 0.285], [0.05, 0.035, 0.03], shade('#e87890', 1)),
    piece('pillar', [-0.1, 0.62, 0.03], [0.11, 0.38, 0.08], shade(skin, 1)), piece('pillar', [-0.1, 0.65, 0.065], [0.06, 0.3, 0.04], shade(glow, 1)), piece('pillar', [0.11, 0.62, 0.03], [0.11, 0.2, 0.08], shade(skin, 1)), piece('block', [0.17, 0.78, 0.05], [0.22, 0.1, 0.08], shade(skin, 0.9)), piece('block', [0.25, 0.7, 0.07], [0.1, 0.16, 0.07], shade(skin, 1.1)),
    piece('rockC', [0, 0.14, -0.36], [0.18, 0.18, 0.16], shade('#ffffff', 1)), ...[[-0.18, 0.3, 0.06], [0.2, 0.2, 0], [0.06, 0.38, -0.2]].map(([x, y, z], i) => piece('block', [x, y, z], [0.08, 0.02, 0.08], shade(['#ffe080', '#a0e0a0', '#ff9ab0'][i], 1))), ...both(side => [-0.2, -0.05].map(z => piece('block', [side * 0.235, 0.24, z], [0.02, 0.03, 0.08], shade('#ffffff', 0.9)))),
    ...eyes(0.51, 0.23, 0.11, 0.06, '#ffffff'),
  ],
};

// What moves in each of them: which pieces, about which hinge, and how. A piece may belong
// to an ear and to the head that carries the ear: the smaller joint comes first.
const { sin, max } = Math, calm = (t, pace, much) => sin(t * pace) * much, peck = t => max(0, sin(t * 0.7)) ** 8;
const nose = (y, z) => p => p.y >= y && p.dz >= z;
const JOINTS = {
  cat: [[p => p.dx > 0.24 && p.y < 0.2, [0.1, 0.05, -0.3], t => [0, calm(t, 1.45, 0.22), 0]], [p => p.model === 'crystal' && p.y > 0.7, [0, 0.76, 0.08], t => [calm(t, 2.0, 0.07), 0, 0]], [nose(0.5, 0), [0, 0.5, 0.06], t => [calm(t, 0.8, 0.05), calm(t, 0.45, 0.28), calm(t, 0.6, 0.06)]]],
  sheep: [[p => p.y >= 0.485 && p.dz > 0.2, [0, 0.5, 0.26], t => [calm(t, 0.8, 0.06), calm(t, 0.42, 0.18), calm(t, 0.5, 0.05)]], [p => p.dx === 0.1 && p.dz > 0.35, [0.1, 0.46, 0.34], t => [calm(t, 1.2, 0.12), 0, 0]]],
  bat: [[p => Math.abs(p.dx) >= 0.2, [0, 0.58, -0.02], () => [0, 0, 0], (t, side) => [0, side * calm(t, 1.5, 0.16), side * calm(t, 1.5, 0.2)]], [p => p.y >= 0.6, [0, 0.62, 0.04], t => [calm(t, 0.8, 0.08), calm(t, 0.55, 0.3), calm(t, 0.45, 0.1)]], [() => true, [0, 1, 0], t => [calm(t, 0.9, 0.05), 0, calm(t, 0.7, 0.06)]]],
  magpie: [[p => p.dz < -0.25, [0, 0.28, -0.2], t => [calm(t, 1.6, 0.1), 0, 0]], [p => p.y >= 0.44, [0, 0.47, 0.1], t => [calm(t, 0.8, 0.06), calm(t, 0.5, 0.22), calm(t, 0.6, 0.12)]]],
  cow: [[p => p.dz < -0.55, [0, 0.42, -0.56], t => [0, 0, calm(t, 1.1, 0.16)]], [p => p.y >= 0.44 && p.dz > 0.18, [0, 0.5, 0.24], t => [calm(t, 0.9, 0.035), calm(t, 0.35, 0.1), calm(t, 0.45, 0.03)]]],
  dog: [[p => p.dz < -0.4, [0, 0.1, -0.36], t => [0, calm(t, 2.4, 0.4), 0]], [p => p.y >= 0.5 && Math.abs(p.dx) > 0.19, [0, 0.8, 0.06], t => [0, 0, calm(t, 1.2, 0.05)]], [p => p.y >= 0.56 || p.y >= 0.5 && Math.abs(p.dx) > 0.19, [0, 0.58, 0.05], t => [calm(t, 0.7, 0.04) - 0.05, calm(t, 0.4, 0.12), calm(t, 0.5, 0.08)]]],
  frog: [[nose(0.38, 0), [0, 0.38, -0.1], t => [calm(t, 1.7, 0.035) - 0.02, 0, 0]], [p => p.y === 0.06, [0, 0.2, 0.18], t => [calm(t, 1.7, 0.08), 0, 0]]],
  goat: [[p => p.y === 0.33, [0, 0.46, 0.42], t => [0, 0, calm(t, 2.2, 0.3)]], [p => p.dz < -0.4, [0, 0.54, -0.42], t => [0, 0, calm(t, 2.4, 0.4)]], [p => p.y > 0.4 && p.dz > 0.04 && p.model !== 'pillar', [0, 0.55, 0.3], t => [calm(t, 0.9, 0.07) + 0.03, calm(t, 0.5, 0.2), 0]]],
  goose: [[p => p.dz < -0.4, [0, 0.35, -0.34], t => [0, calm(t, 2.6, 0.25), 0]], [p => Math.abs(p.dx) >= 0.2 && p.y >= 0.2 && p.y < 0.3, [0, 0.4, -0.1], t => [0, 0, 0], (t, side) => [side * max(0, calm(t, 1.4, 0.014)), 0, 0]], [nose(0.4, 0.2), [0, 0.4, 0.16], t => [calm(t, 1.1, 0.07), calm(t, 0.6, 0.26), 0]]],
  turtle: [[p => p.dz > 0.45, [0, 0.3, 0.42], t => [calm(t, 0.9, 0.1), calm(t, 0.5, 0.2), 0], t => [0, 0, calm(t, 0.4, 0.035)]], [p => p.dz < -0.45, [0, 0.18, -0.42], t => [0, calm(t, 1.6, 0.3), 0]], [p => p.y >= 0.6 && p.dz < 0.05 && p.model !== 'disc', [0, 0.64, -0.06], t => [0, 0, calm(t, 0.8, 0.03)]]],
  hedgehog: [[nose(0.05, 0.24), [0, 0.2, 0.14], t => [calm(t, 1.7, 0.06), calm(t, 0.6, 0.16), 0]], [p => p.model === 'crystal', [0, 0.3, -0.1], t => [calm(t, 1.2, 0.03), 0, 0]]],
  hen: [[p => p.y === 0.42 && p.dz < -0.3, [0, 0.42, -0.34], t => [calm(t, 1.5, 0.1), 0, 0]], [p => Math.abs(p.dx) > 0.3 && p.y < 0.3, [0, 0.45, -0.06], () => [0, 0, 0], (t, side) => [side * max(0, calm(t, 1.8, 0.02)), 0, 0]], [nose(0.52, 0.1), [0, 0.5, 0.18], t => [peck(t) * 0.55, calm(t, 0.9, 0.3) * (1 - peck(t)), 0]]],
  owl: [[p => Math.abs(p.dx) === 0.29, [0, 0.55, 0], () => [0, 0, 0], (t, side) => [side * max(0, calm(t, 1.1, 0.012)), 0, 0]], [p => p.y >= 0.52, [0, 0.55, 0.02], t => [0, calm(t, 0.42, 0.55), calm(t, 0.31, 0.16)]]],
  donkey: [[p => p.y >= 0.8 && p.dz < 0.33, [0, 0.8, 0.29], t => [calm(t, 1.3, 0.13), 0, calm(t, 0.7, 0.06)]], [p => p.dz < -0.42, [0, 0.6, -0.44], t => [0, 0, calm(t, 1.5, 0.28)]], [p => p.y >= 0.5 && p.dz >= 0.27, [0, 0.62, 0.26], t => [calm(t, 0.8, 0.07), calm(t, 0.45, 0.14), 0]]],
  pig: [[p => p.dz < -0.5, [0, 0.55, -0.5], t => [0, 0, calm(t, 3, 0.35)]], [p => p.model === 'crystal' && p.y > 0.6, [0, 0.7, 0.32], t => [calm(t, 1.7, 0.12), 0, 0]], [nose(0.2, 0.28), [0, 0.4, 0.2], t => [calm(t, 1.2, 0.06), calm(t, 0.5, 0.12), 0]]],
  snail: [[p => p.y >= 0.3 && p.dz >= 0.5, [0, 0.32, 0.54], t => [calm(t, 0.9, 0.16), 0, calm(t, 0.7, 0.14)]], [p => p.cls === CLS.STONE, [0, 0.1, -0.12], t => [calm(t, 0.8, 0.035), 0, calm(t, 0.6, 0.03)]], [nose(0.03, 0.4), [0, 0.1, 0.36], t => [calm(t, 0.8, 0.05), calm(t, 0.5, 0.12), 0]]],
  fish: [[p => p.dz <= -0.5, [0, 0.4, -0.42], t => [0, calm(t, 2.6, 0.42), 0]], [p => p.model === 'crystal' && Math.abs(p.dx) > 0.2, [0, 0.3, 0.14], t => [calm(t, 2.2, 0.35), 0, 0]], [() => true, [0, 0.45, 0.1], t => [calm(t, 1.1, 0.04), calm(t, 1.3, 0.09), 0]]],
  mouse: [[p => p.y >= 0.54 && Math.abs(p.dz + 0.18) < 0.02, [0, 0.5, -0.18], t => [0, t * 0.5, 0]], [p => p.dz <= -0.5, [0, 0.08, -0.46], t => [0, calm(t, 1.9, 0.3), 0]], [nose(0.1, 0.17), [0, 0.3, 0.12], t => [calm(t, 1.6, 0.05), calm(t, 0.7, 0.18), 0]]],
  bear: [[p => p.y > 0.455, [0, 0.47, 0], t => [calm(t, 0.7, 0.04), calm(t, 0.4, 0.14), calm(t, 0.55, 0.11)]]],
  rabbit: [[p => p.y >= 0.6 && p.dx < 0, [-0.1, 0.62, 0.03], t => [calm(t, 1.5, 0.12), 0, calm(t, 0.9, 0.09)]], [p => p.y >= 0.6 && p.dx > 0, [0.11, 0.62, 0.03], t => [calm(t, 1.2, 0.13), 0, 0]], [nose(0.36, 0), [0, 0.38, 0.04], t => [calm(t, 2.4, 0.045), calm(t, 0.5, 0.2), 0]]],
};
const rigged = (parts, joints, t) => parts.map(still => {
  let part = still;
  for (const [mine, pivot, turn, move] of joints) if (mine(still)) [part] = swung([part], pivot, turn(t), move?.(t, Math.sign(still.dx)));
  return part;
});
// Breath for all, and a step forward or back for those who are pushed.
const stirred = (parts, { t = 0, hit = 0 }) => parts.map(part => ({ ...part, y: part.y + sin(t * 1.6) * 0.01 * part.y + max(0, hit) * 0.03, dz: part.dz + hit * 0.2 * (part.y + 0.3) }));
export const PETS = Object.fromEntries(Object.entries(STILL).map(([body, draw]) => [body, (skin, glow, pose = {}) => stirred(rigged(draw(skin, glow), JOINTS[body], pose.t || 0), pose)]));
