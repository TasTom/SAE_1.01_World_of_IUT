// The act of the Registry: the third stone of the well, the first page on the small bed, the low
// door seen from under the water, two socks on the hip, and a book that will not close.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE } = CLS, FLAT = { flat: true };
const OAK = [0.5, 0.36, 0.25], DARK = [0.24, 0.18, 0.18], CREAM = [0.98, 0.93, 0.8], PALE = [0.72, 0.74, 0.84], INK = [0.14, 0.1, 0.2], RED = [0.86, 0.3, 0.26], GOLD = [0.95, 0.74, 0.28], WALL = [0.86, 0.78, 0.66], ROOF = [0.36, 0.3, 0.48], LIT = [1.9, 1.35, 0.6];
export default {
  looks: {
    // Half out of its place, and something pale underneath.
    'act-pierre': () => ({ parts: [part('stoneA', -0.2, 0, -0.1, [0.52, 0.4, 0.46], [0.34, 0.35, 0.44], STONE), part('stoneA', 0.26, 0.06, 0.02, [0.46, 0.34, 0.42], [0.42, 0.42, 0.52], STONE, { turn: [0.86, 0.4, 0, -0.4, 0.86, 0, 0, 0, 1] }),
      part('block', 0.02, 0.05, 0.42, [0.34, 0.1, 0.15], [0.72, 0.62, 0.42], CLOTH), part('ball', 0.2, 0.04, 0.5, [0.2, 0.12, 0.26], [0.72, 0.62, 0.42], CLOTH), part('block', -0.18, 0.05, 0.42, [0.1, 0.12, 0.18], RED, CLOTH)], tall: 0.8, mark: '?', light: { color: [1.1, 0.75, 0.35], radius: 2, height: 0.6 } }),
    // Laid on the small bed, a step behind the place one reads it from.
    'act-page': () => ({ parts: [part('block', -0.5, 0.78, -1.45, [0.6, 0.05, 0.74], [1.5, 1.35, 1], EMISSIVE, FLAT), ...[-1.67, -1.53, -1.39].map(z => part('block', -0.54, 0.84, z, [0.4, 0.02, 0.05], INK, CLOTH, FLAT)), part('block', -0.48, 0.84, -1.23, [0.3, 0.02, 0.14], [0.9, 0.82, 0.62], CLOTH, FLAT)], tall: 1, mark: '?', light: { color: [1.6, 1.2, 0.6], radius: 3, height: 1.4 } }),
    // The cottage, small as a memory: two walls, a steep roof, one lit window, a door one would have to stoop for.
    'act-porte': () => ({ parts: [part('block', 0, 0, -0.5, [3.4, 1.9, 1.5], WALL, STONE), ...[-1.62, 1.62, -0.05].map(x => part('block', x, 0, 0.27, [0.16, 1.9, 0.12], DARK, WOOD)), part('block', 0, 1.82, 0.27, [3.5, 0.16, 0.14], DARK, WOOD),
      ...[0, 1, 2, 3, 4].map(i => part('block', 0, 1.9 + i * 0.27, -0.5, [3.9 - i * 0.74, 0.3, 1.9 - i * 0.12], i % 2 ? ROOF.map(v => v * 0.84) : ROOF, WOOD)), part('block', 1.1, 2.5, -0.7, [0.4, 1.1, 0.4], PALE.map(v => v * 0.75), STONE),
      part('block', 0.78, 0, 0.3, [0.8, 1.34, 0.1], OAK, WOOD), part('block', 0.78, 1.34, 0.32, [0.96, 0.12, 0.14], DARK, WOOD), part('ball', 0.52, 0.66, 0.38, [0.12, 0.12, 0.1], GOLD, METAL), part('block', 0.78, 0, 0.56, [0.9, 0.06, 0.4], RED.map(v => v * 0.7), CLOTH),
      part('block', -0.84, 0.66, 0.28, [0.96, 0.8, 0.08], DARK, WOOD), ...[-1, 1].flatMap(s => [0, 1].map(j => part('block', -0.84 + s * 0.21, 0.72 + j * 0.36, 0.33, [0.36, 0.31, 0.04], LIT, EMISSIVE, FLAT)))], tall: 3.6, mark: '?', light: { color: [1.8, 1.2, 0.55], radius: 7, height: 1.2 } }),
  },
  charm: { id: 'chaussettes', pieces: [-0.12, 0.13].flatMap((x, i) => [['block', [x, 0.06, i * 0.05], [0.2, 0.09, 0.13], '#d8483c', CLOTH], ['block', [x, -0.16, i * 0.05], [0.16, 0.24, 0.1], '#f4ecdc', CLOTH], ['ball', [x + 0.07, -0.24, i * 0.05], [0.28, 0.15, 0.14], i ? '#e0b848' : '#f4ecdc', CLOTH]]) },
  species: {
    'act.livre': { body: 'book', tall: 3.6, tint: '#4a3a78', glow: '#ffe0a0', stack: true },
  },
};
