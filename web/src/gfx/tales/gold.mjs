// How the tale of the blond terraces is drawn: what is mended by night, six piglets, a trough, a mule.
import { CLS } from '../materials.mjs';

const { WOOD, CLOTH, METAL, STONE, SOIL, CRYSTAL } = CLS;
const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const PLANK = [0.62, 0.42, 0.26], DARK = [0.36, 0.25, 0.18], STRAW = [0.95, 0.74, 0.3], PALE = [1, 0.88, 0.52], PAPER = [1.05, 1, 0.86], RED = [0.86, 0.26, 0.2], IRON = [0.62, 0.67, 0.75], PINK = [0.96, 0.62, 0.58], ROSE = [1.05, 0.76, 0.7], SNOUT = [1.08, 0.5, 0.5];
const sides = make => [-1, 1].flatMap(make);

/** A piglet, a tile long at most, nose towards +z. `down`: asleep on its side of the straw. */
function piglet(x = 0, z = 0, { down = false, fat = 1, k = 1 } = {}) {
  const lift = down ? 0 : 0.17, at = (model, dx, y, dz, [w, h, d], tint, cls = SOIL) => part(model, x + dx * k, y * k, z + dz * k, [w * k, h * k, d * k], tint, cls);
  return [...(down ? [] : sides(s => [0.18, -0.2].map(dz => at('pillar', s * 0.14, 0, dz, [0.11, 0.22, 0.11], SNOUT)))),
    at('ball', 0, lift, -0.04, [0.52 * fat, 0.46, 0.78], PINK), at('ball', 0, lift + (down ? 0 : 0.1), 0.34, [0.4, 0.38, 0.38], ROSE), at('pillar', 0, lift + (down ? 0.08 : 0.18), 0.52, [0.2, 0.15, 0.14], SNOUT),
    ...sides(s => [at('cone', s * 0.14, lift + (down ? 0.28 : 0.4), 0.3, [0.15, 0.2, 0.08], SNOUT), ...(down ? [] : [at('block', s * 0.1, lift + 0.33, 0.5, [0.05, 0.07, 0.05], [0.12, 0.07, 0.1])])]), at('ball', 0, lift + 0.3, -0.44, [0.1, 0.1, 0.12], SNOUT)];
}
const posts = (lean = 0) => [-0.8, 0.8].map(x => part('pillar', x + lean * x, 0, 0, [0.17, 1.15, 0.17], DARK, WOOD));
const paper = (x, y, z, w = 0.26) => part('block', x, y, z, [w, 0.3, 0.04], PAPER, CLOTH);
const straw = (w, d) => part('disc', 0, 0.04, 0, [w, 1, d], STRAW, CLOTH, { flat: true });

export default {
  looks: {
    // Varnished, tied with straw, nailed eleven times.
    'gold-fence': () => ({ parts: [...posts(), ...[0.26, 0.56, 0.86].map((y, i) => part('block', 0, y, 0.03, [1.9, 0.16, 0.1], i % 2 ? [0.86, 0.56, 0.3] : [0.94, 0.64, 0.36], WOOD)),
      ...sides(s => [0.26, 0.56, 0.86].map(y => part('ball', s * 0.8, y - 0.02, 0.06, [0.28, 0.2, 0.24], PALE, CLOTH))), ...[-0.45, -0.15, 0.15, 0.45].map(x => part('ball', x, 0.9, 0.1, [0.07, 0.07, 0.05], IRON, METAL)), paper(0.2, 0.44, 0.11)], tall: 1.3, mark: '?' }),
    // The same, by somebody who had never held a hammer.
    'gold-crooked': () => ({ parts: [...posts(0.06), part('block', -0.08, 0.2, 0.03, [1.8, 0.15, 0.1], PLANK, WOOD, { yaw: 0.12 }), part('block', 0.12, 0.62, 0.08, [1.5, 0.2, 0.09], [0.5, 0.36, 0.25], WOOD, { yaw: -0.22 }), part('block', -0.2, 0.92, 0.02, [1.2, 0.13, 0.1], [0.78, 0.54, 0.34], WOOD, { yaw: 0.2 }),
      part('block', 0.55, 0.34, 0.12, [0.14, 0.95, 0.06], [0.84, 0.6, 0.38], WOOD), ...[[-0.7, 0.98], [0.4, 0.74], [0.75, 0.66], [-0.3, 0.3]].map(([x, y]) => part('pillar', x, y, 0.14, [0.05, 0.28, 0.05], IRON, METAL)), paper(-0.2, 0.36, 0.13)], tall: 1.4, mark: '?' }),
    'gold-sheaf': () => ({ parts: [part('cone', 0, 0, 0, [0.62, 0.85, 0.62], STRAW, CLOTH), part('tube', 0, 0.5, 0, [0.34, 0.16, 0.34], RED, CLOTH), part('ball', 0, 0.62, 0, [0.62, 0.5, 0.62], PALE, CLOTH),
      ...[0, 1, 2, 3, 4, 5].map(i => part('cone', Math.cos(i * 1.047) * 0.25, 0.86 + (i % 2) * 0.1, Math.sin(i * 1.047) * 0.22, [0.15, 0.5, 0.15], i % 2 ? PALE : STRAW, CLOTH)), paper(0.05, 0.4, 0.24, 0.24)], tall: 1.5, mark: '?' }),
    // A pot on a stump, dressed warmly, and two spoons.
    'gold-soup': () => ({ parts: [part('pillar', 0, 0, 0, [0.85, 0.42, 0.8], PLANK, WOOD), part('disc', 0, 0.43, 0, [0.4, 1, 0.38], [0.84, 0.64, 0.42], WOOD, { flat: true }), part('ball', 0, 0.36, 0, [0.62, 0.5, 0.6], [0.32, 0.3, 0.36], METAL), ...sides(s => [part('ball', s * 0.33, 0.6, 0, [0.14, 0.12, 0.12], IRON, METAL)]),
      part('block', 0, 0.74, 0, [0.58, 0.07, 0.56], RED, CLOTH), part('block', 0, 0.81, 0, [0.46, 0.07, 0.46], PAPER, CLOTH), part('block', 0, 0.88, 0, [0.34, 0.07, 0.34], RED, CLOTH), part('ball', 0, 0.93, 0, [0.14, 0.13, 0.14], DARK, WOOD), paper(0.02, 0.62, 0.31, 0.24),
      ...[0.56, 0.72].flatMap(x => [part('pillar', x, 0.02, 0.2, [0.06, 0.5, 0.06], IRON, METAL), part('ball', x, 0.48, 0.2, [0.15, 0.2, 0.09], IRON, METAL)])], tall: 1.2, mark: '?' }),
    'gold-piglet': entity => ({ parts: piglet(0, 0, { fat: entity.id.endsWith('-3') ? 1.3 : 1 }), built: true, rim: true, tall: 0.9, mark: null, ...(Number.isFinite(entity.turn) ? { yaw: entity.turn } : {}) }),
    'gold-litter': () => ({ parts: [straw(1.45, 0.7), ...[0, 1, 2, 3, 4, 5].flatMap(i => piglet(i * 0.42 - 1.05, (i % 2) * 0.1 - 0.05, { down: true, k: 0.72, fat: i === 2 ? 1.2 : 1 }))], tall: 0.8, mark: '?' }),
    'gold-waiting': () => ({ parts: [straw(1.3, 0.7), ...[0, 1, 2, 3, 4].flatMap(i => piglet(i * 0.42 - 1.15, (i % 2) * 0.1 - 0.15, { down: true, k: 0.72 })), ...piglet(1.1, 0.3, { fat: 1.3, k: 0.95 })], tall: 1, mark: '?' }),
    // Long as a boat, the stone darker where one leans.
    'gold-trough': () => ({ parts: [part('block', 0, 0, 0, [2.3, 0.5, 0.95], [0.6, 0.55, 0.5], STONE), ...[-0.42, 0.42].map(z => part('block', 0, 0.48, z, [2.4, 0.2, 0.16], [0.76, 0.7, 0.62], STONE)), ...sides(s => [part('block', s * 1.13, 0.48, 0, [0.16, 0.2, 0.95], [0.76, 0.7, 0.62], STONE)]),
      part('block', 0, 0.5, 0, [2.1, 0.06, 0.7], [0.34, 0.66, 0.9], CRYSTAL, { flat: true }), part('block', 0.5, 0.67, 0.42, [0.5, 0.05, 0.17], [0.46, 0.4, 0.36], STONE), part('pillar', -1.25, 0, -0.35, [0.2, 1.4, 0.2], DARK, WOOD), part('block', -1.05, 1.18, -0.3, [0.55, 0.12, 0.12], IRON, METAL)], tall: 1.5, mark: '?' }),
    'gold-chair': () => ({ parts: [...sides(s => [part('pillar', s * 0.32, 0, 0.3, [0.11, 0.52, 0.11], PLANK, WOOD), part('pillar', s * 0.32, 0, -0.3, [0.11, 1.4, 0.11], PLANK, WOOD)]), part('block', 0, 0.48, 0, [0.82, 0.1, 0.78], [0.8, 0.56, 0.34], WOOD), part('block', 0, 0.58, 0.02, [0.7, 0.14, 0.64], RED, CLOTH), part('block', 0.03, 0.72, 0, [0.6, 0.12, 0.54], [0.4, 0.56, 0.86], CLOTH),
      ...[0.85, 1.1, 1.32].map(y => part('block', 0, y, -0.3, [0.72, 0.12, 0.08], [0.8, 0.56, 0.34], WOOD)), paper(0.05, 0.98, -0.23)], tall: 1.5, mark: '?' }),
    'gold-jar': () => ({ parts: [part('ball', 0, 0, 0, [0.95, 0.95, 0.95], [0.72, 0.4, 0.26], STONE), part('tube', 0, 0.8, 0, [0.62, 0.16, 0.62], [0.86, 0.52, 0.34], STONE), part('tube', 0, 0.42, 0, [0.99, 0.12, 0.99], PALE, STONE),
      ...[[-0.16, 0.05, 0.3], [0.14, -0.08, -0.4], [0, 0.16, 0.9], [0.2, 0.12, 0.1], [-0.12, -0.14, -0.8]].map(([x, z, yaw], i) => part('block', x, 0.88 + (i % 3) * 0.06, z, [0.24, 0.17, 0.05], i % 2 ? PAPER : [1.05, 0.9, 0.5], CLOTH, { yaw })), part('block', 0.68, 0.03, 0.34, [0.24, 0.05, 0.18], PAPER, CLOTH, { yaw: 0.5 })], tall: 1.2, mark: '?' }),
    'gold-hammers': () => ({ parts: [part('pillar', 0, 0, -0.05, [0.24, 1.75, 0.24], PLANK, WOOD), part('block', 0, 1.42, 0, [1.15, 0.14, 0.14], DARK, WOOD), ...sides(s => [part('pillar', s * 0.38, 0.62, 0.12, [0.11, 0.75, 0.11], s < 0 ? [0.86, 0.6, 0.36] : [0.7, 0.46, 0.28], WOOD), part('block', s * 0.38, 1.3, 0.12, [0.46, 0.24, 0.24], IRON, METAL), part('tube', s * 0.38, 0.72, 0.12, [0.15, 0.12, 0.15], s < 0 ? RED : [0.4, 0.56, 0.86], CLOTH)]),
      ...[0.3, 0.5, 0.7].flatMap(y => sides(s => [part('block', s * 0.05, y, 0.08, [0.05, 0.13, 0.04], [1, 0.82, 0.54], WOOD)]))], tall: 1.9, mark: '?' }),
  },
  // Worn thin in one night, a page around the handle, a thread of gold straw.
  charm: { id: 'faucille', pieces: [['tube', [0, -0.68, 0], [0.1, 0.34, 0.1], '#8a5a34', CLS.WOOD], ['tube', [0, -0.52, 0], [0.14, 0.16, 0.14], '#f4ead0', CLS.CLOTH], ['moon', [0, -0.36, 0], [0.07, 0.56, 0.5], '#d0d8e4', CLS.METAL, [0, 90, 0]], ['tube', [0, 0.1, 0], [0.05, 0.24, 0.05], '#f0c850', CLS.CLOTH]] },
  species: { 'gold.brave': { body: 'donkey', tall: 2.9, tint: '#a8683c', glow: '#ffd860' } },
};
