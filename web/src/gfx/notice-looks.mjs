// What can be read without being a signpost: prints, boots, a lantern on its post.
// A sign of a region file asks for one with `look`.
import { CLS } from './materials.mjs';
import { TALE_LOOKS } from './tales/index.mjs';
import { TOWN_QUEST_BY_ID, rowLit } from '../town-quests.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const PLANK = [0.5, 0.36, 0.25], DARK = [0.34, 0.25, 0.2], FRESH = [0.98, 0.8, 0.5], SNOW = [0.9, 0.95, 1];
// Half a hut seen from its gable: the roof climbs to the side `cut` (-1 left, 1 right) and stops there, the sawn edge still pale.
function half(cut, dx = 0, drop = 0, joined = false) {
  const parts = [part('block', dx, -drop, 0, [1.8, 0.14, 1.7], DARK, CLS.WOOD)];
  for (let i = 0; i < 5; i++) {
    const x = dx + cut * (0.72 - i * 0.36), top = 2.45 - i * 0.29 - drop, shade = PLANK.map(v => v * (i % 2 ? 0.82 : 1.06));
    parts.push(part('block', x, 0.1 - drop, 0.62, [0.36, top + drop - 0.1, 0.12], shade, CLS.WOOD), part('block', x, 0.1 - drop, -0.7, [0.36, top + drop - 0.1, 0.12], DARK, CLS.WOOD),
      part('block', x - cut * 0.03, top, -0.02, [0.44, 0.15, 1.72], DARK, CLS.WOOD), part('block', x - cut * 0.03, top + 0.15, -0.04, [0.42, 0.13, 1.6], SNOW, CLS.CLOTH));
  }
  parts.push(part('block', dx - cut * 0.86, 0.1 - drop, 0, [0.1, 1.2, 1.4], PLANK, CLS.WOOD));
  if (!joined) parts.push(part('block', dx + cut * 0.93, 0.02 - drop, 0.63, [0.08, 2.5, 0.16], FRESH, CLS.WOOD), part('block', dx + cut * 0.93, 0.02 - drop, 0, [0.07, 0.16, 1.7], FRESH, CLS.WOOD), part('block', dx + cut * 0.93, 2.44 - drop, -0.02, [0.07, 0.17, 1.74], FRESH, CLS.WOOD));
  return parts;
}
// Hers: the lit window, and the bed that no longer fits. His: the stove and its pipe, out in the snow.
const windowSide = (dx, out) => [part('block', dx - 0.1, 0.85, 0.69, [0.62, 0.62, 0.04], DARK, CLS.WOOD), ...[-1, 1].map(s => part('block', dx - 0.1 + s * 0.14, 0.92, 0.72, [0.22, 0.48, 0.04], [1.6, 1.2, 0.55], CLS.EMISSIVE, { flat: true })),
  ...(out ? [part('block', dx + 1.15, 0.05, 0, [0.75, 0.34, 0.75], DARK, CLS.WOOD), part('block', dx + 1.15, 0.38, 0, [0.74, 0.16, 0.74], [0.78, 0.26, 0.24], CLS.CLOTH), part('block', dx + 1.3, 0.52, -0.05, [0.34, 0.12, 0.6], SNOW, CLS.CLOTH)] : [])];
const stoveSide = (dx, out) => { const x = out ? dx - 1.25 : dx - 0.35, z = out ? 0.1 : -0.1; return [part('block', dx + 0.12, 0.12, 0.69, [0.56, 1.15, 0.04], [0.62, 0.34, 0.2], CLS.WOOD), part('ball', dx + 0.3, 0.62, 0.74, [0.09, 0.09, 0.06], [1, 0.8, 0.4], CLS.METAL),
  ...(out ? [part('block', x, 0.1, z, [0.6, 0.7, 0.55], [0.24, 0.24, 0.3], CLS.METAL), part('block', x, 0.28, z + 0.29, [0.36, 0.28, 0.04], [1.9, 0.75, 0.2], CLS.EMISSIVE, { flat: true })] : []), part('pillar', x, out ? 0.8 : 2, z, [0.17, out ? 1.9 : 1.15, 0.17], [0.3, 0.3, 0.36], CLS.METAL), part('block', x, out ? 2.66 : 3.1, z, [0.34, 0.09, 0.34], [0.3, 0.3, 0.36], CLS.METAL)]; };
const GLOW = { color: [1.7, 0.95, 0.4], radius: 5, height: 1 };
const LOOKS = {
  halfwindow: () => ({ parts: [...half(1), ...windowSide(0, true)], tall: 2.9, mark: '?', light: { ...GLOW, radius: 4 } }),
  halfstove: () => ({ parts: [...half(-1), ...stoveSide(0, true)], tall: 2.9, mark: '?', light: GLOW }),
  // Together again, one side lower than the other, red wool in the crack.
  cabin: () => ({ parts: [...half(1, -0.95, 0, true), ...windowSide(-0.95), ...half(-1, 0.95, 0.16, true), ...stoveSide(0.95), part('block', 0, 0.1, 0.68, [0.13, 2.4, 0.1], [0.86, 0.28, 0.24], CLS.CLOTH), part('block', 0, 2.42, 0, [0.2, 0.22, 1.7], [0.86, 0.28, 0.24], CLS.CLOTH)], tall: 3.3, mark: '?', light: GLOW }),
  saw: () => ({ parts: [part('block', 0, 0, 0, [0.95, 0.42, 0.44], PLANK, CLS.WOOD), part('block', 0.02, 0.42, 0, [0.95, 0.05, 0.42], SNOW, CLS.CLOTH), part('block', 0, 0.44, 0, [1.9, 0.24, 0.05], [0.76, 0.82, 0.9], CLS.METAL), ...[-1, 1].flatMap(s => [part('pillar', s * 0.98, 0.42, 0, [0.1, 0.5, 0.1], [0.72, 0.42, 0.2], CLS.WOOD), part('ball', s * 0.98, 0.9, 0, [0.13, 0.1, 0.13], [0.9, 0.72, 0.36], CLS.METAL)])], tall: 1, mark: '?' }),
  crate: () => ({ parts: [part('block', 0, 0, 0, [0.9, 0.42, 0.6], PLANK, CLS.WOOD), part('block', 0, 0.4, 0, [0.78, 0.06, 0.48], [0.64, 0.68, 0.76], CLS.METAL), ...[-0.38, 0.38].map(x => part('block', x, 0.02, 0.3, [0.08, 0.38, 0.03], [0.78, 0.62, 0.32], CLS.METAL)), part('block', 0, 0.3, -0.34, [0.95, 0.5, 0.06], DARK, CLS.WOOD), part('block', 0, 0.42, -0.3, [0.5, 0.24, 0.03], [0.88, 0.82, 0.66], CLS.CLOTH)], tall: 0.9, mark: '?' }),
  // A breath of heat under the snow; then the hole that was dug.
  buried: (entity, game) => (game?.townQuests?.events.includes('read:' + entity.id)
    ? { parts: [part('disc', 0, 0.04, 0, [0.62, 1, 0.5], [0.2, 0.26, 0.38], CLS.STONE, { flat: true }), part('ball', 0.6, 0.02, 0.1, [0.5, 0.34, 0.44], SNOW, CLS.CLOTH), part('ball', -0.5, 0, 0.3, [0.4, 0.26, 0.36], SNOW, CLS.CLOTH)], tall: 0.5 }
    : { parts: [part('ball', 0, -0.12, 0, [1.25, 0.6, 1.05], SNOW, CLS.CLOTH), part('ball', 0.05, 0.12, 0.05, [0.62, 0.4, 0.55], [1.5, 0.75, 0.35], CLS.EMISSIVE, { flat: true })], tall: 0.8, mark: '?', light: { color: [1.7, 0.8, 0.35], radius: 4, height: 0.6 } }),
  // A young tree that stands very straight, on two red clogs. It rocks from one foot to the other when it walks.
  shy: entity => { const lean = entity.walks ? ((Math.round(entity.x * 2) + Math.round(entity.y * 2)) % 2 ? 0.07 : -0.07) : 0;
    return { parts: [part('pillar', 0, 0.12, 0, [0.2, 1.15, 0.2], [0.5, 0.36, 0.24], CLS.WOOD), part('pillar', 0.2 + lean, 0.95, 0.02, [0.1, 0.4, 0.1], [0.5, 0.36, 0.24], CLS.WOOD),
      ...[[0, 1.1, 0, 1.05, 0.8], [-0.36, 1.25, 0.12, 0.62, 0.55], [0.38, 1.2, 0.1, 0.62, 0.55], [0.04, 1.65, -0.02, 0.8, 0.66], [-0.05, 2.1, 0, 0.42, 0.42]].map(([x, y, z, w, h], i) => part('ball', x + lean * (0.4 + i * 0.4), y, z, [w, h, w * 0.9], i % 2 ? [0.42, 0.72, 0.3] : [0.34, 0.6, 0.26], CLS.FOLIAGE)),
      part('block', 0, 0.78, 0.09, [0.26, 0.1, 0.08], [0.5, 1.05, 0.5], CLS.CLOTH), part('block', 0.12, 0.62, 0.11, [0.07, 0.2, 0.05], [0.5, 1.05, 0.5], CLS.CLOTH),
      ...[-1, 1].flatMap(s => [part('ball', s * 0.17, Math.max(0, s * lean) * 1.4, 0.14, [0.27, 0.24, 0.46], [0.95, 0.2, 0.15], CLS.WOOD), part('ball', s * 0.17, Math.max(0, s * lean) * 1.4 + 0.12, 0.04, [0.2, 0.16, 0.22], [0.6, 0.12, 0.1], CLS.WOOD)])], tall: 2.5, mark: null }; },
  ribbon: () => ({ parts: [part('pillar', 0, 0, 0, [0.17, 1.2, 0.17], [0.5, 0.36, 0.24], CLS.WOOD), ...[[0, 1.05, 0, 0.95, 0.75], [-0.3, 1.2, 0.1, 0.55, 0.5], [0.3, 1.25, 0.08, 0.55, 0.5], [0, 1.6, 0, 0.62, 0.55]].map(([x, y, z, w, h], i) => part('ball', x, y, z, [w, h, w * 0.9], i % 2 ? [0.46, 0.66, 0.28] : [0.36, 0.55, 0.24], CLS.FOLIAGE)),
    part('block', 0, 0.62, 0.02, [0.27, 0.12, 0.27], [0.75, 1.35, 0.65], CLS.CLOTH), ...[-1, 1].flatMap(s => [part('ball', s * 0.17, 0.66, 0.16, [0.34, 0.25, 0.12], [0.75, 1.35, 0.65], CLS.CLOTH), part('block', s * 0.09, 0.32, 0.16, [0.09, 0.34, 0.05], [0.4, 1.1, 0.45], CLS.CLOTH)])], tall: 2.2, mark: '?' }),
  // Earth patted flat, with the marks of small hands.
  patch: () => ({ parts: [part('disc', 0, 0.04, 0, [0.95, 1, 0.75], [0.3, 0.2, 0.13], CLS.SOIL, { flat: true }), part('ball', 0, -0.12, 0, [1.3, 0.36, 1], [0.5, 0.35, 0.22], CLS.SOIL), ...[[-0.3, 0.1], [0.05, 0.25], [0.32, -0.02]].map(([x, z]) => part('disc', x, 0.24, z, [0.11, 1, 0.13], [0.24, 0.15, 0.1], CLS.SOIL, { flat: true })), part('ball', 0.62, 0, 0.3, [0.24, 0.18, 0.22], [0.46, 0.32, 0.2], CLS.SOIL), part('ball', -0.66, 0, 0.12, [0.2, 0.15, 0.2], [0.5, 0.36, 0.24], CLS.SOIL)], tall: 0.6, mark: '?' }),
  clogs: () => ({ parts: [0, 1, 2, 3].flatMap(i => { const x = i % 2 ? 0.34 : -0.34, z = 1.1 - i * 0.72; return [part('disc', x, 0.04, z, [0.34, 1, 0.42], [0.62, 0.46, 0.3], CLS.SOIL, { flat: true }), part('disc', x, 0.07, z, [0.17, 1, 0.28], [0.12, 0.07, 0.05], CLS.SOIL, { flat: true }), ...(i > 1 ? [part('block', x, 0.05, z, [0.4, 0.04, 0.05], [0.56, 0.4, 0.26], CLS.WOOD), part('block', x, 0.05, z - 0.1, [0.05, 0.05, 0.42], [0.56, 0.4, 0.26], CLS.WOOD)] : [])]; }), tall: 0.6, mark: '?' }),
  // A slab of bark worn smooth at the height of a child, notched from one to a hundred.
  base: (entity, game) => { const won = game?.townQuests?.events.includes('lead:wild.tale4'); return { parts: [part('pillar', 0, 0, -0.3, [0.95, 2.1, 0.8], [0.3, 0.21, 0.15], CLS.WOOD), part('pillar', -0.2, 2, -0.34, [0.42, 0.75, 0.4], [0.26, 0.18, 0.13], CLS.WOOD), part('pillar', 0.26, 2, -0.3, [0.3, 0.35, 0.3], [0.34, 0.24, 0.17], CLS.WOOD),
    ...[[-0.6, 0.05, 0.6], [0.58, 0.1, -0.5], [-0.1, 0.3, 0.1]].map(([x, z, yaw]) => part('block', x, 0, z, [0.6, 0.2, 0.26], [0.27, 0.19, 0.13], CLS.WOOD, { yaw })), part('ball', 0.5, 1.75, -0.3, [0.55, 0.45, 0.5], [0.26, 0.42, 0.2], CLS.FOLIAGE),
    part('block', 0, 0.6, 0.1, [0.46, 0.62, 0.05], [0.72, 0.54, 0.34], CLS.WOOD), ...[0, 1, 2, 3, 4].map(i => part('block', -0.24 + i * 0.12, 1.38, 0.12, [0.04, 0.2, 0.05], [0.8, 0.64, 0.42], CLS.WOOD)),
    ...(won ? [part('block', 0.02, 0.86, 0.12, [0.2, 0.2, 0.04], [1.7, 0.6, 0.35], CLS.EMISSIVE, { flat: true }), ...[0, 1, 2, 3].map(i => part('block', -0.05 + i * 0.05, 1.04, 0.12, [0.035, 0.13, 0.04], [1.7, 0.6, 0.35], CLS.EMISSIVE, { flat: true }))] : [])], tall: 2.6, mark: '?', ...(won ? { light: { color: [0.9, 0.45, 0.24], radius: 3, height: 1 } } : {}) }; },
  // Four bare prints, left and right, going away.
  steps: () => ({ parts: [0, 1, 2, 3].map(i => part('disc', i % 2 ? 0.3 : -0.3, 0.05, 0.9 - i * 0.6, [0.27, 1, 0.42], [0.5, 0.78, 0.95], CLS.STONE, { flat: true })), tall: 0.6, mark: '?' }),
  // Somebody lying flat, with nobody standing above.
  shade: () => ({ parts: [[0, -0.75, 0.4, 0.34], [0.1, -1, 0.54, 0.2], [0, -0.15, 0.55, 0.62], [-0.2, 0.62, 0.22, 0.55], [0.2, 0.62, 0.22, 0.55]].map(([x, z, w, d]) => part('disc', x, 0.05, z, [w, 1, d], [0.1, 0.07, 0.24], CLS.STONE, { flat: true })), tall: 0.6, mark: '?' }),
  parasol: () => ({ parts: [part('disc', 0, 0.04, 0, [1.3, 1, 1], [0.1, 0.08, 0.2], CLS.STONE, { flat: true }), part('pillar', 0, 0, -0.3, [0.1, 2.28, 0.1], [0.5, 0.36, 0.22], CLS.WOOD), part('pillar', 0, 1.76, -0.3, [0.22, 0.14, 0.22], [0.88, 0.7, 0.36], CLS.METAL), part('cap', 0, 1.84, -0.3, [2.18, 0.34, 1.84], [0.36, 0.52, 0.96], CLS.CLOTH), part('cap', 0, 2.02, -0.3, [1.52, 0.26, 1.28], [0.94, 0.9, 0.8], CLS.CLOTH), part('cap', 0, 2.2, -0.3, [0.82, 0.22, 0.68], [0.36, 0.52, 0.96], CLS.CLOTH), part('ball', 0, 2.38, -0.3, [0.15, 0.15, 0.15], [0.94, 0.76, 0.38], CLS.METAL)], tall: 2.5, mark: '?' }),
  boots: () => ({ parts: [0, 1, 2, 3].flatMap(i => { const x = i * 0.42 - 0.63; return [part('pillar', x, 0, 0, [0.07, 0.62, 0.07], [0.5, 0.36, 0.22], CLS.WOOD), part('block', x, 0.42, 0, [0.24, 0.5, 0.24], [0.4, 0.3, 0.3], CLS.CLOTH), part('block', x, 0.84, 0.1, [0.24, 0.15, 0.42], [0.52, 0.4, 0.36], CLS.CLOTH)]; }), tall: 1.2, mark: '?' }),
  lamp: (entity, game) => {
    const quest = TOWN_QUEST_BY_ID[entity.row], lit = !!game && quest.row.order.slice(0, rowLit(game, quest)).includes(entity.id), tint = entity.tint;
    return {
      parts: [
        part('pillar', 0, 0, 0, [0.28, 0.18, 0.28], [0.38, 0.36, 0.42], CLS.STONE),
        part('pillar', 0, 0.16, 0, [0.14, 1.08, 0.14], [0.46, 0.33, 0.2], CLS.WOOD),
        part('pillar', 0, 1.18, 0, [0.48, 0.1, 0.48], [0.42, 0.42, 0.48], CLS.METAL),
        part('pillar', 0, 1.27, 0, [0.44, 0.5, 0.44], tint.map(v => (lit ? v ** 2 : 0.1 + v * 0.35)), lit ? CLS.EMISSIVE : CLS.CRYSTAL, lit ? { flat: true } : {}),
        part('cap', 0, 1.74, 0, [0.66, 0.24, 0.66], [0.38, 0.4, 0.46], CLS.METAL),
        part('ball', 0, 1.94, 0, [0.14, 0.12, 0.14], [0.9, 0.72, 0.36], CLS.METAL),
      ],
      tall: 2.08, mark: lit ? null : '?', ...(lit ? { light: { color: tint.map(v => v * 1.5), radius: 5, height: 1.4 } } : {}),
    };
  },
};
for (const { looks } of TALE_LOOKS) Object.assign(LOOKS, looks);
export const noticeLook = (entity, game) => LOOKS[entity.look](entity, game);
