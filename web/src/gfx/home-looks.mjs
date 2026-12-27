// How the traveller's house looks: every piece twice, under its sheet and put back
// in order, then what the road brought home. Appearance only; see ../home.mjs.
import { CLS } from './materials.mjs';
import { biome } from './biomes.mjs';
import { ALL_REGIONS } from '../campaign-content.mjs';
import { chroniclesKnown, pactsFound } from '../saga.mjs';
import { SOUVENIRS, lettersReceived } from '../home.mjs';

const solid = (model, dx, y, dz, scale, tint, cls = CLS.WOOD, extra = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...extra });
const shining = (model, dx, y, dz, scale, tint, extra = {}) => solid(model, dx, y, dz, scale, tint, CLS.EMISSIVE, { flat: true, ...extra });
const OAK = [0.6, 0.4, 0.22], DARK = [0.3, 0.19, 0.11], LINEN = [0.89, 0.85, 0.78], PAPER = [0.92, 0.87, 0.74], IRON = [0.28, 0.27, 0.34], BRASS = [0.91, 0.72, 0.34], VELVET = [0.58, 0.22, 0.24];
const roll = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
const deep = (tint, v) => tint.map(c => Math.min(1, c * v));

// A piece of furniture waiting: a sheet over it, its folds down to the floor.
const sheet = (dx, dz, w, high, d) => {
  const folds = Math.max(3, Math.round(w * 1.3)), lumps = Math.max(2, Math.round(w)), cloth = CLS.SOIL;
  return [solid('block', dx, 0.06, dz, [w * 0.96, high, d * 0.96], deep(LINEN, 0.8), cloth),
    // What it hides makes bumps; the hem falls where it wants.
    ...Array.from({ length: lumps }, (_, i) => solid('cap', dx + (i + 0.5 - lumps / 2) * w / lumps + (roll(i + w) - 0.5) * 0.3, high * 0.98, dz + (roll(i + d) - 0.5) * d * 0.3, [w / lumps * 1.15, 0.12 + roll(i + high) * 0.2, d * 0.8], deep(LINEN, 0.96 + roll(i) * 0.12), cloth)),
    ...Array.from({ length: folds }, (_, i) => solid('pillar', dx + (i + 0.5 - folds / 2) * w / folds + (roll(i * 3 + w) - 0.5) * 0.2, 0, dz + d / 2 - 0.02, [w / folds * (0.4 + roll(i + 5) * 0.4), high * (0.84 + roll(i + w) * 0.16), 0.16], deep(LINEN, 0.92 + (i % 2) * 0.2), cloth))];
};
const flame = (dx, y, dz, size) => shining('flame', dx, y, dz, [size, size * 1.9, size], [1, 0.78, 0.34], { sway: 0.08 });
const legs = (dx, dz, w, d, high) => [-1, 1].flatMap(i => [-1, 1].map(j => solid('block', dx + i * (w / 2 - 0.12), 0, dz + j * (d / 2 - 0.12), [0.18, high, 0.18], DARK)));
const chair = (dx, dz, back, high = 0.5) => [solid('block', dx, high, dz, [0.66, 0.1, 0.62], OAK), solid('block', dx, high + 0.08, dz, [0.54, 0.04, 0.5], VELVET, CLS.SOIL), solid('block', dx + back * 0.3, high, dz, [0.1, high * 1.32, 0.62], deep(OAK, 1.15)), solid('block', dx + back * 0.3, high * 2.24, dz, [0.12, 0.07, 0.66], BRASS, CLS.METAL), ...legs(dx, dz, 0.66, 0.62, high)];

const DONE = {
  bed: () => ({ tall: 1.75, parts: [
    // Warm bedside woven runner under the oak bedframe.
    solid('block', 0, 0.01, -0.7, [3.35, 0.025, 3.35], deep(VELVET, 0.88), CLS.CLOTH), solid('block', 0, 0.03, -0.7, [2.95, 0.02, 2.95], BRASS, CLS.CLOTH),
    solid('block', 0, 0.1, -1, [2.74, 0.35, 2.8], DARK), solid('block', 0, 0, -2.35, [2.84, 1.48, 0.16], OAK), solid('block', 0, 1.44, -2.35, [2.92, 0.09, 0.22], BRASS, CLS.METAL), solid('block', 0, 0, 0.38, [2.84, 0.72, 0.14], OAK),
    // Four turned bedposts with gleaming brass finials.
    ...[-1.34, 1.34].flatMap(x => [[-2.35, 1.66], [0.38, 0.92]].map(([z, h]) => solid('pillar', x, 0, z, [0.22, h, 0.22], DARK))),
    ...[-1.34, 1.34].flatMap(x => [[-2.35, 1.66], [0.38, 0.92]].map(([z, h]) => solid('rockC', x, h, z, [0.22, 0.16, 0.22], BRASS, CLS.METAL))),
    // Mattress, linen fold, indigo wool quilt with gold piping, footboard throw & twin plump pillows.
    solid('block', 0, 0.44, -0.75, [2.52, 0.26, 2.1], [0.22, 0.42, 0.6], CLS.SOIL),
    solid('block', 0, 0.66, 0.06, [2.56, 0.12, 0.52], VELVET, CLS.SOIL),
    solid('block', 0, 0.5, -1.55, [2.54, 0.24, 0.52], LINEN, CLS.SNOW),
    ...[-0.64, 0.64].map(x => solid('block', x, 0.52, -2.02, [0.98, 0.34, 0.52], deep(LINEN, 1.12), CLS.SNOW)),
    ...[-0.82, 0, 0.82].map(x => solid('block', x, 0.7, -0.62, [0.14, 0.025, 1.72], BRASS, CLS.METAL))] }),
  table: () => ({ tall: 1.3, light: { color: [1.8, 1.1, 0.48], radius: 5.4, height: 1.5, flicker: true }, parts: [...legs(0, -0.5, 4, 1.5, 0.74), solid('block', 0, 0.74, -0.5, [4.32, 0.12, 1.72], OAK),
    ...[-2.12, 2.12].map(x => solid('block', x, 0.74, -0.5, [0.08, 0.14, 1.74], BRASS, CLS.METAL)),
    solid('block', 0, 0.86, -0.5, [1.52, 0.02, 1.8], VELVET, CLS.SOIL),
    ...[-0.68, 0.68].map(x => solid('block', x, 0.875, -0.5, [0.09, 0.015, 1.82], BRASS, CLS.METAL)),
    ...[-1.55, 1.55].flatMap(x => [solid('pillar', x, 0.86, -0.5, [0.58, 0.05, 0.58], [0.94, 0.93, 0.96], CLS.CRYSTAL), solid('pillar', x * 0.72, 0.86, -0.85, [0.22, 0.28, 0.22], [0.5, 0.7, 0.82], CLS.CRYSTAL)]),
    solid('rockA', 0.34, 0.88, -0.3, [0.64, 0.28, 0.38], [0.84, 0.56, 0.26], CLS.SOIL),
    solid('pillar', 0.78, 0.88, -0.78, [0.28, 0.38, 0.28], [0.46, 0.3, 0.22], CLS.METAL),
    solid('pillar', -0.3, 0.86, -0.6, [0.34, 0.07, 0.34], BRASS, CLS.METAL), solid('pillar', -0.3, 0.92, -0.6, [0.16, 0.34, 0.16], LINEN, CLS.SNOW), flame(-0.3, 1.26, -0.6, 0.19), ...chair(-2.7, -0.5, -1, 0.62), ...chair(2.7, -0.5, 1)] }),
  board: game => { const n = Math.min(27, lettersReceived(game)), inks = [PAPER, [0.88, 0.74, 0.6], [0.72, 0.8, 0.86], [0.86, 0.86, 0.72]];
    return { tall: 2.15, parts: [...[-1.35, 1.35].map(x => solid('block', x, 0, 0, [0.16, 2.12, 0.2], DARK)), solid('block', 0, 0.55, 0, [2.6, 1.45, 0.12], [0.64, 0.46, 0.28], CLS.SOIL), solid('block', 0, 1.98, 0, [2.92, 0.14, 0.26], OAK), solid('block', 0, 2.11, 0, [2.98, 0.05, 0.28], BRASS, CLS.METAL), solid('block', 0, 0.47, 0.04, [2.92, 0.1, 0.32], OAK),
      ...[-1.32, 1.32].flatMap(x => [0.56, 1.96].map(y => solid('block', x, y, 0.12, [0.12, 0.12, 0.04], BRASS, CLS.METAL))),
      solid('pillar', 0.96, 0.57, 0.14, [0.16, 0.14, 0.16], [0.2, 0.22, 0.36], CLS.CRYSTAL),
      ...Array.from({ length: n }, (_, i) => solid('block', (i % 9 - 4) * 0.275, 1.52 - Math.floor(i / 9) * 0.42 + roll(i) * 0.08, 0.08 + (i % 2) * 0.02, [0.21, 0.29, 0.02], inks[Math.floor(roll(i + 40) * 4)], CLS.SNOW))] }; },
  books: game => { const n = Math.round(chroniclesKnown(game).length / 12 * 26), spines = [[0.64, 0.26, 0.24], [0.27, 0.4, 0.62], [0.36, 0.52, 0.29], [0.78, 0.62, 0.33], [0.5, 0.34, 0.64]];
    return { tall: 2.38, parts: [solid('block', 0, 0, -0.1, [2.92, 2.32, 0.6], deep(DARK, 0.72)), ...[0, 0.75, 1.5, 2.22].map(y => solid('block', 0, y, 0.12, [2.94, 0.09, 0.72], OAK)), solid('block', 0, 2.31, 0.16, [3.04, 0.07, 0.78], BRASS, CLS.METAL), ...[-1.42, 1.42].map(x => solid('block', x, 0, 0.12, [0.12, 2.32, 0.72], OAK)),
      ...[0.75, 1.5].map(y => solid('block', 0, y + 0.06, 0.46, [2.82, 0.03, 0.04], BRASS, CLS.METAL)),
      solid('block', -0.95, 2.38, 0.16, [0.46, 0.12, 0.32], spines[0]), solid('block', -0.92, 2.5, 0.16, [0.38, 0.1, 0.28], spines[1]),
      solid('block', 0.6, 0.1, 0.34, [0.6, 0.42, 0.05], PAPER, CLS.SNOW), shining('disc', 0.6, 0.3, 0.38, [0.2, 1, 0.2], [1, 0.8, 0.3]), shining('block', 0.6, 0.24, 0.38, [0.16, 0.16, 0.02], [1, 0.78, 0.3]),
      ...Array.from({ length: n }, (_, i) => solid('block', (i % 13 - 6) * 0.205, 0.84 + Math.floor(i / 13) * 0.75, 0.22, [0.15, 0.42 + roll(i) * 0.16, 0.36], spines[Math.floor(roll(i + 9) * 5)]))] }; },
  pots: () => ({ tall: 1.55, parts: [-2, -1, 0, 1, 2].flatMap((x, i) => [solid('pillar', x, 0, 0, [0.84, 0.07, 0.8], [0.54, 0.28, 0.18], CLS.SOIL), solid('pillar', x, 0.06, 0, [0.74, 0.5, 0.7], [0.7, 0.36, 0.22], CLS.SOIL), solid('pillar', x, 0.34, 0, [0.77, 0.05, 0.73], BRASS, CLS.METAL), solid('pillar', x, 0.5, 0, [0.84, 0.12, 0.8], [0.8, 0.44, 0.28], CLS.SOIL),
    ...[0, 1, 2].map(k => solid('crystal', x + (k - 1) * 0.2, 0.6, (k % 2) * 0.16 - 0.08, [0.22, 0.52 + roll(i * 3 + k) * 0.58, 0.22], [0.26 + roll(i + k) * 0.16, 0.58 + roll(i * 2 + k) * 0.22, 0.28], CLS.GRASS, { sway: 0.03 })),
    ...(i % 2 ? [] : [0, 1, 2].map(k => solid('rockC', x + (k - 1) * 0.22, 0.98 + roll(i + k * 7) * 0.3, 0.16, [0.22, 0.2, 0.22], [[0.94, 0.34, 0.28], [0.98, 0.78, 0.3], [0.84, 0.54, 0.92]][i / 2], CLS.CRYSTAL)))]) }),
  map: game => { const known = ALL_REGIONS.filter(r => game.visited.includes(r.id + '.wild')).length;
    return { tall: 1.25, parts: [...legs(0.5, -0.5, 3.7, 1.7, 0.6), solid('block', 0.5, 0.6, -0.5, [3.94, 0.12, 1.94], OAK),
      ...[-1.4, 2.4].flatMap(x => [-1.4, 0.4].map(z => solid('block', x, 0.61, z, [0.14, 0.13, 0.14], BRASS, CLS.METAL))),
      solid('block', 0.5, 0.72, -0.5, [3.62, 0.02, 1.7], BRASS, CLS.METAL), solid('block', 0.5, 0.735, -0.5, [3.48, 0.02, 1.56], [0.34, 0.52, 0.64], CLS.SOIL),
      solid('pillar', 2.04, 0.75, 0.16, [0.28, 0.04, 0.28], BRASS, CLS.METAL), solid('pillar', -1.05, 0.76, 0.16, [0.14, 0.12, 0.56], PAPER, CLS.SNOW, { yaw: 1.57 }),
      ...[[-0.5, -0.7, 1.1, 0.8], [0.7, -0.4, 1, 0.9], [1.7, -0.75, 0.7, 0.6], [0.1, 0.05, 0.4, 0.24]].map(([x, z, w, d], i) => solid('rockB', x, 0.74, z, [w, 0.08, d], [[0.5, 0.66, 0.38], [0.78, 0.66, 0.42], [0.68, 0.76, 0.88], [0.42, 0.58, 0.36]][i], CLS.SOIL)),
      ...Array.from({ length: known }, (_, i) => shining('crystal', -0.85 + (i % 9) * 0.34, 0.8, -0.95 + Math.floor(i / 9) * 0.5 + roll(i) * 0.3, [0.17, 0.42, 0.17], [1, 0.46, 0.22]))] }; },
  lamps: () => ({ tall: 2.0, light: { color: [2.25, 1.58, 0.78], radius: 7.4, height: 1.95 }, parts: [solid('pillar', 0, 0, 0, [0.56, 0.1, 0.56], IRON, CLS.METAL), solid('pillar', 0, 0.09, 0, [0.42, 0.08, 0.42], BRASS, CLS.METAL), solid('pillar', 0, 0.12, 0, [0.13, 1.44, 0.13], IRON, CLS.METAL), solid('pillar', 0, 1.38, 0, [0.36, 0.08, 0.36], BRASS, CLS.METAL), shining('cap', 0, 1.46, 0, [0.72, 0.52, 0.72], [1, 0.84, 0.5]), solid('pillar', 0, 1.92, 0, [0.16, 0.12, 0.16], BRASS, CLS.METAL)] }),
  window: game => { const day = !!game.saga.ending, glass = day ? [1, 0.88, 0.6] : [0.3, 0.44, 0.76];
    return { tall: 2.28, light: { color: day ? [2.6, 2, 1.2] : [0.58, 0.82, 1.6], radius: day ? 9 : 5.4, height: 1.75 }, parts: [
      solid('block', 0.5, 0.65, 0.56, [1.94, 1.52, 0.1], OAK), ...[-1, 1].flatMap(i => [0, 1].map(j => shining('block', 0.5 + i * 0.41, 0.78 + j * 0.66, 0.63, [0.68, 0.56, 0.04], deep(glass, 0.9 + j * 0.16)))),
      ...(day ? [shining('block', 0.86, 1.52, 0.67, [0.24, 0.2, 0.03], [1, 1, 0.9])] : [[0.2, 1.7], [0.95, 1.5], [0.7, 1.1]].map(([x, y]) => shining('block', x, y, 0.67, [0.07, 0.06, 0.03], [1, 1, 1]))),
      // Brass curtain rod & draped crimson side curtains + flower sill.
      solid('block', 0.5, 2.22, 0.68, [2.46, 0.06, 0.08], BRASS, CLS.METAL),
      ...[-0.56, 1.56].map(x => solid('block', x, 0.62, 0.68, [0.24, 1.62, 0.16], VELVET, CLS.SOIL)),
      solid('block', 0.5, 0.58, 0.74, [2.24, 0.1, 0.42], deep(OAK, 1.18)), solid('stoneA', 1.2, 0.68, 0.76, [0.42, 0.3, 0.26], [0.7, 0.42, 0.26], CLS.SOIL), solid('rockC', 1.2, 0.96, 0.76, [0.3, 0.2, 0.28], [0.98, 0.78, 0.34], CLS.CRYSTAL), ...[-0.55, 1.55].map(x => solid('block', x, 0.6, 0.62, [0.14, 1.64, 0.14], deep(OAK, 0.8)))] }; },
};
const WAITING = {
  hearth: () => ({ tall: 1.05, parts: [...[-0.52, 0.52].map(x => solid('pillar', x, 0, 0.16, [0.1, 0.44, 0.1], IRON, CLS.METAL)), ...[0, 1, 2].map(i => solid('block', 0, 0.08 + (i === 2 ? 0.14 : 0), i === 2 ? 0 : i * 0.3 - 0.15, [0.9, 0.13, 0.15], deep(OAK, 0.8 + i * 0.15), CLS.WOOD, { yaw: i === 2 ? 0.8 : 0.1 }))] }),
  bed: () => ({ tall: 1.3, parts: [...sheet(0, -1, 2.7, 0.66, 2.8), solid('block', 0, 0, -2.35, [2.8, 1.35, 0.16], DARK)] }),
  table: () => ({ tall: 1, parts: [...sheet(0, -0.5, 4.3, 0.86, 1.6), ...chair(-2.7, -0.5, -1, 0.62)] }),
  board: () => ({ tall: 2, parts: [...[-1.35, 1.35].map(x => solid('block', x, 0, 0, [0.16, 2, 0.2], DARK)), ...[0.5, 1.9].map(y => solid('block', 0, y, 0, [2.86, 0.12, 0.2], DARK))] }),
  books: () => { const { parts, tall } = DONE.books({ campaign: { completed: [] }, defeated: [], visited: [], bag: {}, saga: { seen: [], pacts: [] }, flags: {} }); return { tall, parts: parts.map(part => ({ ...part, tint: [...deep(part.tint.slice(0, 3), 0.85), 1] })) }; },
  pots: () => ({ tall: 0.7, parts: [-2, -1, 0, 1, 2].flatMap(x => [solid('pillar', x, 0, 0, [0.74, 0.55, 0.7], [0.52, 0.32, 0.24], CLS.SOIL), solid('pillar', x, 0.5, 0, [0.6, 0.08, 0.56], [0.36, 0.3, 0.26], CLS.SOIL)]) }),
  map: () => ({ tall: 0.8, parts: sheet(0.5, -0.5, 3.8, 0.62, 1.8) }),
  lamps: () => ({ tall: 1.6, parts: DONE.lamps().parts.slice(0, 3) }),
  window: () => ({ tall: 2.2, parts: [solid('block', 0.5, 0.65, 0.5, [1.9, 1.5, 0.12], DARK), ...Array.from({ length: 12 }, (_, i) => solid(i % 2 ? 'stoneA' : 'stoneB', 0.5 + (i % 4 - 1.5) * 0.42 + (Math.floor(i / 4) % 2) * 0.1 - 0.05, 0.72 + Math.floor(i / 4) * 0.45, 0.5, [0.42, 0.44, 0.3], deep([0.5, 0.48, 0.5], 0.75 + roll(i) * 0.45), CLS.STONE))] }),
};

// The shapes the glass cases of the Court do not have. Same shares of a stand.
export const OWN = {
  scale: (tint, p) => [['pillar', 0, 0, 0, [0.4, 0.05, 0.3], tint('wood', 1)], ['cap', 0, 0.05, 0, [0.62, 0.3, 0.5], tint(p, 1.1)], ['cap', 0, 0.2, 0, [0.4, 0.2, 0.32], tint(p, 1.5)]],
  pearl: (tint, p) => [['cap', 0, 0, 0, [0.6, 0.12, 0.6], tint('cloth4', 1)], ['rockC', 0, 0.08, 0, [0.34, 0.34, 0.34], { tint: [0.96, 0.92, 1, 1] }, { cls: CLS.EMISSIVE, flat: true }]],
  tooth: (tint, p) => [['pillar', 0, 0, 0, [0.4, 0.05, 0.4], tint('wood', 1)], ['crystal', 0, 0.04, 0, [0.34, 0.5, 0.34], { tint: [0.72, 0.9, 1, 1] }, { cls: CLS.CRYSTAL }]],
  bottle: (tint, p) => [['block', 0, 0, 0, [0.6, 0.04, 0.3], tint('wood', 0.9)], ['block', -0.05, 0.05, 0, [0.46, 0.2, 0.22], { tint: [0.4, 0.72, 0.6, 1] }, { cls: CLS.CRYSTAL }], ['block', 0.24, 0.1, 0, [0.16, 0.1, 0.1], { tint: [0.4, 0.72, 0.6, 1] }, { cls: CLS.CRYSTAL }], ['block', 0.35, 0.1, 0, [0.07, 0.11, 0.1], tint('wood', 1.3)], ['block', -0.05, 0.11, 0.1, [0.26, 0.08, 0.05], tint('page', 1.2)]],
  sprout: (tint, p) => [['pillar', 0, 0, 0, [0.38, 0.16, 0.38], { tint: [0.7, 0.36, 0.22, 1] }], ['pillar', 0, 0.16, 0, [0.05, 0.22, 0.05], { tint: [0.3, 0.6, 0.28, 1] }], ...[-1, 1].map(s => ['rockC', s * 0.12, 0.34, 0, [0.22, 0.1, 0.16], { tint: [0.44, 0.86, 0.36, 1] }, { cls: CLS.GRASS }])],
  coal: (tint, p) => [['pillar', 0, 0, 0, [0.4, 0.06, 0.4], tint('metal', 1)], ['rockA', 0, 0.06, 0, [0.42, 0.32, 0.4], { tint: [0.16, 0.15, 0.2, 1] }, { cls: CLS.METAL }], ['block', 0.05, 0.28, 0.12, [0.1, 0.06, 0.05], { tint: [1, 0.62, 0.3, 1] }, { cls: CLS.EMISSIVE, flat: true }]],
};
const colours = biome('meadow');
const tint = (paint, v = 1) => { const c = paint === 'leaf' ? [96, 150, 80] : colours[paint] || colours.wall; return { tint: [...c.map(n => Math.min(1, n * v / 255)), 1] }; };
function souvenirLook(entity, game, exhibits) {
  const { show, paint } = SOUVENIRS.find(s => s.id === entity.souvenir), wide = 1.05, tall = 1.75, lit = game?.home.done.includes('lamps');
  return { tall: 1.75, light: lit && entity.x % 3 === 0 ? { color: [1.5, 1, 0.5], radius: 2.4, height: 1.4 } : null, parts: [
    solid('block', 0, 0.72, -0.08, [0.84, 0.08, 0.66], DARK), solid('block', 0, 0.75, 0.26, [0.42, 0.04, 0.03], BRASS, CLS.METAL),
    ...(OWN[show] || exhibits[show])(tint, paint).map(([model, x, y, z, size, colour, extra = {}]) => ({ model, dx: x * wide, y: 0.8 + y * tall, dz: z * wide - 0.08, scale: size.map((v, i) => v * (i === 1 ? tall : wide)), cls: CLS.WOOD, ...colour, ...extra })),
    ...(lit ? [shining('block', 0, 0.8, 0.36, [0.3, 0.07, 0.07], [1, 0.82, 0.44])] : [])] };
}

const RELIC_LOOKS = {
  mirror: game => {
    const glass = game.saga.ending ? [1, 0.88, 0.62] : [0.36, 0.48, 0.68];
    if (!game.saga.ending && pactsFound(game).length < 4) return { tall: 2.4, parts: sheet(0, 0, 1.1, 2.1, 0.5) };
    return { tall: 2.55, light: { color: deep(glass, 1.05), radius: 3.6, height: 1.35 }, parts: [solid('block', 0, 0, -0.1, [1.24, 2.42, 0.2], [0.64, 0.44, 0.22]), solid('block', 0, 2.38, -0.08, [1.34, 0.14, 0.26], BRASS, CLS.METAL), shining('block', 0, 0.2, 0.03, [0.92, 2, 0.06], glass.map(v => v * 0.82)), shining('block', -0.2, 0.9, 0.08, [0.1, 0.9, 0.03], [1, 1, 1]), ...[-0.56, 0.56].flatMap(x => [0.18, 2.26].map(y => solid('block', x, y, 0.02, [0.14, 0.14, 0.08], BRASS, CLS.METAL))), solid('block', 0, 0, 0, [1.44, 0.16, 0.62], DARK)] };
  },
  cot: game => {
    const open = !!game.saga.ending;
    if (!open && !game.visited.includes('isle.cursed')) return { tall: 0.9, parts: sheet(0.5, -0.5, 1.6, 0.62, 1.8) };
    return { tall: 1.15, parts: [solid('block', 0.5, 0.1, -0.5, [1.5, 0.3, 1.7], DARK), solid('block', 0.5, 0, -1.35, [1.6, 1, 0.12], OAK), solid('block', 0.5, 0, 0.36, [1.6, 0.56, 0.1], OAK), ...[-0.25, 1.25].map(x => solid('rockC', x, 1.02, -1.35, [0.16, 0.12, 0.16], BRASS, CLS.METAL)), solid('block', 0.5, 0.4, open ? 0 : -0.3, [1.36, 0.18, open ? 0.6 : 1.2], [0.76, 0.6, 0.3], CLS.SOIL), solid('block', 0.5, 0.56, open ? 0 : -0.3, [1.38, 0.03, 0.08], BRASS, CLS.METAL), solid('block', 0.5, 0.4, -1.02, [0.84, 0.24, 0.38], LINEN, CLS.SNOW), ...(open ? [solid('block', 0.5, 0.38, -0.55, [1.36, 0.1, 0.7], deep(LINEN, 1.15), CLS.SNOW)] : [])] };
  },
};

const FUR = [0.19, 0.18, 0.27];
// Sitting up, black on a warm crimson cushion: two sharp ears, white bib, green eyes, brass bell & tail.
const catLook = () => ({ tall: 1.5, parts: [
  solid('pillar', 0, 0, 0, [1.22, 0.09, 1.04], VELVET, CLS.CLOTH), solid('pillar', 0, 0.07, 0, [1.02, 0.03, 0.86], BRASS, CLS.CLOTH),
  solid('rockC', -0.08, 0.06, -0.05, [0.86, 0.8, 0.66], FUR, CLS.SOIL), solid('pillar', 0, 0.36, 0.05, [0.5, 0.5, 0.42], deep(FUR, 1.2), CLS.SOIL), solid('rockC', 0.02, 0.26, 0.22, [0.32, 0.46, 0.22], [0.95, 0.92, 0.86], CLS.SNOW),
  solid('block', 0.02, 0.82, 0.1, [0.62, 0.36, 0.42], deep(FUR, 1.35), CLS.SOIL), ...[-0.2, 0.24].map(x => solid('crystal', x, 1.14, 0.08, [0.24, 0.36, 0.14], deep(FUR, 1.3), CLS.SOIL)),
  ...[-0.13, 0.17].map(x => shining('block', x, 0.98, 0.33, [0.13, 0.1, 0.03], [0.6, 1, 0.45])), solid('block', 0.02, 0.86, 0.33, [0.09, 0.07, 0.03], [0.95, 0.55, 0.55], CLS.SOIL),
  shining('rockC', 0.02, 0.68, 0.32, [0.12, 0.12, 0.12], BRASS),
  ...[-0.14, 0.16].map(x => solid('rockC', x, 0.06, 0.3, [0.2, 0.14, 0.22], [0.95, 0.92, 0.86], CLS.SNOW)), ...[0, 1, 2, 3].map(i => solid('rockC', 0.42 + Math.sin(i * 0.9) * 0.2, 0.06 + i * 0.13, -0.05, [0.2, 0.2, 0.2], deep(FUR, 1.1), CLS.SOIL))] });
const cupLook = () => ({ tall: 1.3, light: { color: [0.8, 1.1, 1.6], radius: 3.2, height: 1.2 }, emitter: 'spark', parts: [solid('pillar', -2.6, 0.86, -0.5, [0.48, 0.05, 0.48], BRASS, CLS.METAL), solid('pillar', -2.6, 0.9, -0.5, [0.3, 0.3, 0.3], [0.96, 0.96, 1], CLS.CRYSTAL), shining('disc', -2.6, 1.2, -0.5, [0.24, 1, 0.24], [0.6, 0.82, 1])] });

export function homeLook(entity, game, exhibits) {
  if (entity.type === 'souvenir') return souvenirLook(entity, game, exhibits);
  if (entity.type === 'homecat') return catLook();
  if (entity.type === 'homeguest') return cupLook();
  if (entity.relic) return RELIC_LOOKS[entity.relic](game);
  return { ...(game?.home.done.includes(entity.piece) ? DONE : WAITING)[entity.piece](game), mark: game?.home.done.includes(entity.piece) ? null : '?' };
}
