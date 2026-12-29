// What the two gathering trades find on the ground: a plant or a stone of each country.
// The common one is modest; the fine one glows, so it is seen from afar.
import { CLS } from './materials.mjs';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
// [leaf or stone, flower or crystal], first for the common find, then for the fine one.
const COLORS = {
  valombre: ['#4a8a5a', '#c8f0e0', '#6a5a5a', '#ff9a50'], fen: ['#3a3430', '#7a9a50', '#5a6a5a', '#e8f8f0'], peaks: ['#6a4a40', '#f09858', '#4a4a50', '#ffffff'], coast: ['#8a8474', '#80d8c8', '#4a9a78', '#f8f0c0'],
  dunes: ['#c8a070', '#ffd878', '#4a7a50', '#a060d0'], frost: ['#a8b8c8', '#c8f0ff', '#5a9a6a', '#70a8ff'], wild: ['#7a5030', '#9ac850', '#6a5a40', '#ffb030'], ash: ['#3a3034', '#a878c8', '#6a3a2a', '#ff7030'],
  veil: ['#6a6080', '#c0a8ff', '#7a7a9a', '#a8f0f0'], moor: ['#4a382c', '#8a6a48', '#6a8a5a', '#ffffff'], gold: ['#c89a40', '#ffe070', '#7a5a3a', '#ffd030'], bone: ['#c8bc9c', '#fff4d8', '#6a9a6a', '#fff8f0'],
  spore: ['#5a5078', '#50d0e8', '#6a6478', '#c070ff'], rust: ['#8a4a28', '#ff9040', '#5a4034', '#ff4038'], reef: ['#c86a80', '#ffb0c0', '#4a5a6a', '#9080e0'], hour: ['#6a6470', '#f0c860', '#4a9a5a', '#ffe080'],
  quilt: ['#8a7ab0', '#e8ecff', '#a86a7a', '#4a4058'], ink: ['#24243a', '#5a68d8', '#8aa850', '#fff0d0'], feast: ['#b8b4c0', '#ffffff', '#8a9a48', '#ff5030'], mimic: ['#b87a64', '#f0b090', '#5ab088', '#f8b0d0'], lune: ['#5a5a94', '#ffe27a', '#6a7ac8', '#fff4cc'], cache: ['#9a6a4a', '#70c0f0', '#5a9a5a', '#fffdf4'], quai: ['#6a8a4a', '#e84a3c', '#4a4a5a', '#7ab0ff'], murmure: ['#7a9a6a', '#ffe8a0', '#9a94a8', '#c8d4ff'], rebours: ['#c8a860', '#ffe490', '#e8e4f0', '#ffffff'], bravo: ['#8a7a4a', '#ffe0a0', '#7a9a48', '#e8584c'], accord: ['#8a9a50', '#e8c080', '#c85a48', '#fff0d8'], coque: ['#a88a50', '#f0d880', '#6a9a70', '#fff8e4'], seuil: ['#7a90b0', '#d8e8ff', '#d86a50', '#fff6e0'], franc: ['#7ab06a', '#ffffff', '#a8b8c8', '#f8f0c0'], appel: ['#6a9868', '#7ca8ec', '#8c88a0', '#fff0c8'], craie: ['#5c747c', '#f4f8ff', '#b44a62', '#fff0cc'], savoir: ['#8a7a58', '#fff0c0', '#6a9a58', '#5a90d0'], housse: ['#8a9a58', '#f4e8d0', '#b070a0', '#ffffff'],
};
const part = (model, dx, y, dz, scale, tint, cls, extra) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...extra });

export function cropLook(crop) {
  const [a, b, c, d] = COLORS[crop.land].map(rgb), base = crop.fine ? c : a, tip = crop.fine ? d : b, bright = crop.fine ? { flat: true } : {}, shine = crop.fine ? CLS.EMISSIVE : null;
  const parts = crop.trade === 'cueillette'
    ? [part('bush', 0, 0, 0, [0.62, 0.66, 0.62], base.map(v => 0.35 + v), CLS.GRASS, { sway: 0.05 }),
      ...[[-0.42, 0.5, 0.2], [0.4, 0.62, 0.12], [0.02, 0.98, 0.06], [-0.16, 0.24, 0.5], [0.3, 0.2, 0.46]].map(([x, y, z]) => part('stoneB', x, y, z, [0.17, 0.17, 0.17], tip, shine ?? CLS.GRASS, { ...bright, sway: 0.05 }))]
    : [part('rockB', 0, 0, 0, [1.05, 0.5, 0.95], base, CLS.STONE), part('rockA', -0.4, 0, 0.24, [0.5, 0.34, 0.5], base.map(v => v * 0.85), CLS.STONE),
      ...[[-0.2, 0.2, 0.7], [0.2, 0.05, 0.95], [0.02, -0.2, 0.6]].map(([x, z, high]) => part('crystal', x, 0.22, z, [0.26, high, 0.26], tip, shine ?? CLS.CRYSTAL, bright))];
  return { parts, tall: 1.1, mark: '*', light: crop.fine ? { color: d.map(v => 0.5 + v * 1.4), radius: 3, height: 0.8 } : null, ...(crop.fine ? { emitter: 'spark' } : {}) };
}
