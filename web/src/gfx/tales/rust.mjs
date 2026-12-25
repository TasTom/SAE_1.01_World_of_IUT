// How the tale of the question in the barrel is drawn: baskets that fill, heaps that shrink, one leaf in hand.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const OSIER = [0.74, 0.52, 0.28], DARK = [0.36, 0.24, 0.17], PLANK = [0.56, 0.38, 0.24], CHALK = [0.95, 0.95, 0.9], STONE = [0.62, 0.62, 0.66], APPLE = [0.92, 0.2, 0.14], LEAVES = [[0.88, 0.36, 0.14], [0.76, 0.22, 0.14], [0.95, 0.66, 0.2]];
// The stain each written leaf wears, the same in a basket and in the hand.
const STAIN = { lampes: [1, 0.9, 0.6], heure: [1, 0.9, 0.6], nom: [0.72, 0.86, 0.36], elle: [0.72, 0.86, 0.36], pots: [1, 0.5, 0.6], pommes: [1, 0.5, 0.6], tarte: [0.5, 0.66, 1], coccinelle: [0.5, 0.66, 1], echelle: [0.74, 0.52, 0.38], crochet: [0.74, 0.52, 0.38] };
const sorting = game => (game?.townQuests?.trial?.quest === 'rust.tale3' ? game.townQuests.trial.state : null);
const lying = (state, id) => Object.keys(state.at).filter(leaf => state.at[leaf] === id);
const sorted = game => !!game?.townQuests?.events.includes('trial:rust.tale3');
// A written leaf laid flat: its blade, the lines on it, its stem.
const sheet = (x, y, z, size, tint) => [part('ball', x, y, z, [0.8 * size, 0.13 * size, 0.56 * size], tint, CLS.CLOTH), part('block', x + 0.44 * size, y + 0.04 * size, z, [0.26 * size, 0.06 * size, 0.06 * size], DARK, CLS.WOOD), ...[-0.1, 0.06].map(dz => part('block', x - 0.03 * size, y + 0.12 * size, z + dz * size, [0.42 * size, 0.03 * size, 0.05 * size], DARK, CLS.WOOD))];

const looks = {
  'rust-basket': (entity, game) => {
    const state = sorting(game), there = state ? lying(state, entity.id) : [], n = sorted(game) ? 2 : there.length;
    return { parts: [part('tube', 0, 0, 0, [1, 0.5, 0.8], OSIER.map(v => v * 0.8), CLS.WOOD), part('tube', 0, 0.42, 0, [1.18, 0.14, 0.96], OSIER, CLS.WOOD), part('tube', 0, 0.5, 0, [0.96, 0.08, 0.74], DARK, CLS.SOIL),
      ...[-1, 1].map(s => part('pillar', s * 0.52, 0.45, -0.1, [0.1, 0.75, 0.1], OSIER, CLS.WOOD)), part('block', 0, 1.16, -0.1, [1.14, 0.1, 0.12], OSIER, CLS.WOOD),
      part('block', 0, 0.1, 0.46, [0.58, 0.32, 0.05], entity.tint || CHALK, CLS.CLOTH), part('block', 0, 0.24, 0.49, [0.36, 0.05, 0.02], DARK, CLS.WOOD),
      ...Array.from({ length: Math.min(n, 5) }, (_, i) => sheet(-0.18 + (i % 2) * 0.34, 0.58 + i * 0.12, 0.1 - (i % 3) * 0.1, 0.72, STAIN[there[i]] || entity.tint || CHALK)).flat(),
      ...there.slice(0, 5).flatMap((leaf, i) => (state.stones.includes(leaf) ? [part('rockA', -0.18 + (i % 2) * 0.34, 0.64 + i * 0.12, 0.1 - (i % 3) * 0.1, [0.34, 0.26, 0.3], STONE, CLS.STONE)] : []))], tall: 1.3, mark: n === 2 ? null : '?', yaw: 0 };
  },
  'rust-heap': (entity, game) => {
    const state = sorting(game), n = state ? lying(state, entity.id).length : sorted(game) ? 0 : 2, wide = 1.35 + Math.min(n, 5) * 0.08;
    return { parts: [part('ball', 0, -0.3, 0, [wide, 0.95, wide * 0.8], LEAVES[1], CLS.FOLIAGE), part('ball', -0.3, -0.12, 0.18, [0.8, 0.5, 0.6], LEAVES[0], CLS.FOLIAGE), part('ball', 0.34, -0.1, 0.05, [0.7, 0.55, 0.6], LEAVES[2], CLS.FOLIAGE), part('ball', 0.02, 0.24, -0.1, [0.7, 0.42, 0.6], LEAVES[0], CLS.FOLIAGE),
      ...Array.from({ length: Math.min(n, 5) }, (_, i) => sheet([-0.4, 0.38, 0, -0.1, 0.5][i], [0.44, 0.48, 0.68, 0.3, 0.22][i], [0.2, 0.1, 0, 0.46, 0.42][i], 0.6, [1, 0.88, 0.6])).flat()], tall: 1, mark: n ? '?' : null, yaw: 0 };
  },
  // On the ground; or in the hand: then it floats over the traveller, who stands a little nearer than the leaf itself.
  'rust-leaf': (entity, game) => { const held = sorting(game)?.hand; return held ? { parts: sheet(0, 2.65, 1.3, 1.25, STAIN[held]), tall: 2.9, mark: null, yaw: 0 } : { parts: [part('disc', 0, 0.03, 0, [1.1, 1, 0.8], DARK, CLS.SOIL, { flat: true }), ...sheet(0, 0.05, 0, 1.2, LEAVES[2])], tall: 0.5, mark: '?', yaw: 0 }; },
  'rust-slate': () => ({ parts: [...[-1, 1].map(s => part('pillar', s * 0.48, 0, 0, [0.12, 1.75, 0.12], PLANK, CLS.WOOD)), part('block', 0, 0.55, 0.04, [1.2, 1.08, 0.12], PLANK, CLS.WOOD), part('block', 0, 0.63, 0.1, [1.02, 0.92, 0.06], [0.16, 0.19, 0.24], CLS.STONE),
    ...[1.36, 1.14, 0.92].flatMap((y, i) => [part('block', -0.12 - i * 0.04, y, 0.15, [0.56 - i * 0.08, 0.06, 0.03], CHALK, CLS.CLOTH), part('ball', 0.34 - i * 0.08, y - 0.04, 0.16, [0.13, 0.13, 0.05], [1.3, 1.3, 1.2], CLS.EMISSIVE, { flat: true })])], tall: 1.8, mark: '?', yaw: 0 }),
  'rust-knees': () => ({ parts: [part('disc', 0, 0.03, 0, [1.8, 1, 1.4], [0.5, 0.56, 0.26], CLS.GRASS, { flat: true }), ...[-1, 1].flatMap(s => [part('disc', s * 0.32, 0.06, 0.1, [0.46, 1, 0.72], [0.22, 0.14, 0.1], CLS.SOIL, { flat: true }), part('ball', s * 0.32, -0.06, -0.38, [0.5, 0.2, 0.2], [0.42, 0.29, 0.18], CLS.SOIL)]), ...[-0.75, 0.75].map(x => part('ball', x, 0, -0.2, [0.26, 0.24, 0.22], [0.5, 0.62, 0.28], CLS.GRASS))], tall: 0.5, mark: '?', yaw: 0 }),
  // The lowest branch, still loaded, at the height of a child.
  'rust-low': () => ({ parts: [part('pillar', -0.75, 0, -0.1, [0.32, 2, 0.32], PLANK, CLS.WOOD), part('block', 0.12, 1.36, -0.05, [1.7, 0.14, 0.16], PLANK, CLS.WOOD), part('ball', -0.75, 1.75, -0.15, [1.05, 0.8, 0.85], LEAVES[0], CLS.FOLIAGE), part('ball', 0.05, 1.44, -0.18, [0.7, 0.3, 0.4], LEAVES[2], CLS.FOLIAGE), part('ball', 0.72, 1.44, -0.16, [0.55, 0.3, 0.4], LEAVES[0], CLS.FOLIAGE),
    ...[-0.42, -0.2, 0.02, 0.24, 0.46, 0.68, 0.88].map((x, i) => part('ball', x, 1.08 - (i % 2) * 0.12, 0.06, [0.23, 0.25, 0.23], APPLE, CLS.CRYSTAL)), part('ball', 0.35, 1.18, 0.2, [0.23, 0.25, 0.23], APPLE, CLS.CRYSTAL)], tall: 2.4, mark: '?', yaw: 0 }),
  'rust-barrel': () => ({ parts: [part('tube', 0, 0, 0, [1, 1.15, 1], PLANK, CLS.WOOD), ...[0.14, 0.55, 0.96].map(y => part('tube', 0, y, 0, [1.09, 0.1, 1.09], [0.4, 0.42, 0.5], CLS.METAL)), part('tube', 0, 1.12, 0, [0.88, 0.06, 0.88], [0.16, 0.34, 0.56], CLS.WATER), part('ball', -0.14, 1.14, 0.12, [0.28, 0.06, 0.2], [0.62, 0.84, 1], CLS.WATER),
    part('pillar', -0.62, 0, -0.42, [0.13, 2.2, 0.13], DARK, CLS.WOOD), part('block', -0.18, 2.1, -0.36, [1.1, 0.12, 0.26], [0.4, 0.42, 0.5], CLS.METAL), part('block', 0.3, 1.9, -0.34, [0.13, 0.24, 0.2], [0.4, 0.42, 0.5], CLS.METAL)], tall: 2.3, mark: '?', yaw: 0 }),
  'rust-bench': () => ({ parts: [...[-1, 1].map(s => part('block', s * 0.68, 0, 0, [0.16, 0.5, 0.5], DARK, CLS.WOOD)), part('block', 0, 0.5, 0, [1.8, 0.12, 0.62], PLANK, CLS.WOOD), part('block', 0, 0.78, -0.3, [1.8, 0.42, 0.1], PLANK, CLS.WOOD), part('ball', -0.55, 0.55, 0.04, [0.56, 0.22, 0.48], [0.8, 0.26, 0.2], CLS.CLOTH), part('ball', 0.55, 0.55, 0.04, [0.56, 0.22, 0.48], [0.36, 0.56, 0.3], CLS.CLOTH),
    part('tube', 0, 0.62, 0.08, [0.4, 0.06, 0.4], CHALK, CLS.STONE), ...[-0.09, 0.09].map(x => part('ball', x, 0.66, 0.08, [0.15, 0.13, 0.15], APPLE, CLS.CRYSTAL)), part('block', 0, 1.1, -0.32, [0.7, 0.42, 0.08], [0.16, 0.19, 0.24], CLS.STONE), ...[1.38, 1.22].map(y => part('block', 0, y, -0.27, [0.46, 0.05, 0.03], CHALK, CLS.CLOTH))], tall: 1.6, mark: '?', yaw: 0 }),
  'rust-board': () => ({ parts: [...[-1, 1].map(s => part('pillar', s * 0.78, 0, 0, [0.15, 1.75, 0.15], DARK, CLS.WOOD)), part('block', 0, 0.95, 0.06, [2, 0.76, 0.12], PLANK, CLS.WOOD), part('block', -0.22, 1.44, 0.14, [1.15, 0.12, 0.03], CHALK, CLS.CLOTH), part('block', -0.3, 1.14, 0.14, [0.9, 0.14, 0.03], [1, 0.72, 0.24], CLS.CLOTH), ...[0.3, 0.5, 0.7].map(x => part('ball', x, 1.12, 0.14, [0.15, 0.15, 0.06], DARK, CLS.SOIL)), part('ball', -0.78, 1.72, 0, [0.26, 0.26, 0.26], APPLE, CLS.CRYSTAL), part('ball', 0.78, 1.72, 0, [0.26, 0.26, 0.26], APPLE, CLS.CRYSTAL)], tall: 2, mark: '?', yaw: 0 }),
  // One flower, and nobody asks how.
  'rust-bloom': () => ({ parts: [part('pillar', 0, 0, 0, [0.3, 1.35, 0.3], PLANK, CLS.WOOD), ...[[0, 1.1, -0.1, 1.5, 0.95], [-0.5, 1.2, 0.1, 0.85, 0.7], [0.5, 1.25, 0, 0.85, 0.7], [0, 1.75, -0.1, 1, 0.7]].map(([x, y, z, w, h], i) => part('ball', x, y, z, [w, h, w * 0.85], LEAVES[i % 3], CLS.FOLIAGE)),
    ...[[0, 0.13], [0.13, 0.03], [0.08, -0.12], [-0.08, -0.12], [-0.13, 0.03]].map(([x, y]) => part('ball', 0.16 + x * 1.35, 1.52 + y * 1.35, 0.68, [0.22, 0.22, 0.1], [1.35, 1.35, 1.4], CLS.EMISSIVE, { flat: true })), part('ball', 0.16, 1.55, 0.74, [0.15, 0.15, 0.1], [1.3, 0.95, 0.3], CLS.EMISSIVE, { flat: true })], tall: 2.6, mark: '?', yaw: 0 }),
};
// The small picking pole: a handle in its page, and a hook that looks like a question.
const { WOOD, CLOTH, CRYSTAL } = CLS, POLE = '#a86a38';
export default {
  looks,
  charm: { id: 'cueilloir', pieces: [['ball', [0, -0.86, 0], [0.15, 0.15, 0.15], '#e03828', CRYSTAL], ['tube', [0, -0.68, 0], [0.09, 0.4, 0.09], POLE, WOOD], ['tube', [0, -0.62, 0], [0.14, 0.2, 0.14], '#f4e6c0', CLOTH], ['tube', [0, -0.3, 0], [0.08, 0.2, 0.08], POLE, WOOD, [0, 0, -40]], ['tube', [0.13, -0.16, 0], [0.08, 0.2, 0.08], POLE, WOOD], ['tube', [0.13, 0.03, 0], [0.08, 0.2, 0.08], POLE, WOOD, [0, 0, 50]], ['tube', [-0.02, 0.15, 0], [0.08, 0.2, 0.08], POLE, WOOD, [0, 0, 125]]] },
  species: { 'rust.question': { body: 'blot', tall: 3.1, tint: '#4aa4e0', glow: '#fff2b0' } },
};
