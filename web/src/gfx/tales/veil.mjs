// How what the tale of the Veil brings is drawn: the plates, the foot of the bridge, the Secret.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const PLANK = [0.52, 0.37, 0.25], DARK = [0.34, 0.25, 0.2], TIN = [0.74, 0.8, 0.88], BRASS = [0.86, 0.62, 0.28], WATER = [0.3, 0.42, 0.72], PAPER = [0.95, 0.9, 0.76], CHALK = [1.25, 1.25, 1.2], WOOL = [0.86, 0.3, 0.26], LILAC = [0.7, 0.56, 0.92], LAMP = [1.8, 1.15, 0.45];
const GLOW = { color: [1.7, 1.05, 0.45], radius: 4, height: 1 };
// The order of the plates in the state of the trial (ordeals/veil.mjs).
const PLATES = ['bonne', 'nuit', 'nora', 'cest', 'moi'];
const crate = (x, z, y = 0) => [part('block', x, y, z, [0.86, 0.5, 0.62], PLANK, CLS.WOOD), part('block', x, y + 0.5, z, [0.94, 0.09, 0.7], [0.66, 0.48, 0.32], CLS.WOOD), part('block', x, y + 0.2, z + 0.32, [0.9, 0.08, 0.04], DARK, CLS.WOOD)];
// The last timbers of the bridge, and the water under them.
const span = [part('disc', 0, 0.04, 0.42, [2, 1, 1.1], WATER, CLS.STONE, { flat: true }), ...[-0.95, 0.95].map(x => part('pillar', x, 0, -0.4, [0.2, 1.5, 0.2], DARK, CLS.WOOD)), part('block', 0, 1.42, -0.4, [2.4, 0.18, 0.5], PLANK, CLS.WOOD)];
const lantern = (x, y, z) => [part('block', x, y, z, [0.3, 0.07, 0.3], DARK, CLS.METAL), part('block', x, y + 0.07, z, [0.22, 0.3, 0.22], LAMP, CLS.EMISSIVE, { flat: true }), part('block', x, y + 0.37, z, [0.32, 0.08, 0.32], DARK, CLS.METAL)];
const sock = (x, y, z) => [part('block', x, y, z, [0.18, 0.42, 0.14], WOOL, CLS.CLOTH), part('block', x, y, z + 0.12, [0.18, 0.15, 0.34], WOOL, CLS.CLOTH), part('block', x, y + 0.36, z, [0.2, 0.09, 0.16], PAPER, CLS.CLOTH)];
// A drop that sat down: two hands, two feet, and eyes that have said everything.
const secret = (w, h, y = 0) => [part('ball', 0, y, 0, [w, h, w * 0.9], LILAC, CLS.CRYSTAL), part('ball', 0, y + h * 0.66, -0.02, [w * 0.62, h * 0.62, w * 0.56], LILAC.map(v => v * 1.14), CLS.CRYSTAL), part('ball', 0.03, y + h * 1.16, -0.03, [w * 0.24, h * 0.34, w * 0.24], LILAC.map(v => v * 1.3), CLS.CRYSTAL),
  ...[-1, 1].flatMap(s => [part('ball', s * w * 0.15, y + h * 0.88, w * 0.24, [w * 0.17, h * 0.2, 0.08], [1.6, 1.5, 1.1], CLS.EMISSIVE, { flat: true }), part('ball', s * w * 0.15, y + h * 0.91, w * 0.29, [w * 0.08, h * 0.11, 0.06], [0.08, 0.05, 0.12], CLS.CRYSTAL), part('ball', s * w * 0.5, y + h * 0.36, w * 0.18, [w * 0.24, h * 0.24, w * 0.24], LILAC.map(v => v * 1.1), CLS.CRYSTAL), part('ball', s * w * 0.24, y - h * 0.06, w * 0.44, [w * 0.26, h * 0.2, w * 0.36], LILAC.map(v => v * 0.85), CLS.CRYSTAL)]),
  part('block', 0, y + h * 0.76, w * 0.27, [w * 0.2, h * 0.05, 0.05], [0.36, 0.2, 0.46], CLS.CRYSTAL)];
const frame = [...[-0.72, 0.72].map(x => part('pillar', x, 0, 0, [0.14, 1.95, 0.14], DARK, CLS.WOOD)), part('block', 0, 1.9, 0, [1.72, 0.14, 0.18], PLANK, CLS.WOOD), ...[-0.3, 0.3].map(x => part('pillar', x, 1.5, 0, [0.05, 0.42, 0.05], PAPER, CLS.CLOTH))];

export default {
  looks: {
    // Lit while it speaks, and once it has been touched at the right time.
    'veil-plate': (entity, game) => {
      const { quest, state } = game?.townQuests?.trial || {}, on = quest === entity.trial && !!state, i = PLATES.indexOf(entity.id.split('-').at(-1)), tint = entity.tint;
      const lit = on && state.lit.includes(i);
      const face = tint.map(v => (lit ? 0.35 + v * 1.5 : 0.1 + v * 0.55)), cls = lit ? CLS.EMISSIVE : CLS.METAL, more = lit ? { flat: true } : {};
      return { parts: [...frame, part('ball', 0, 0.42, 0.02, [1.24, 1.24, 0.16], lit ? tint.map(v => v * 1.2) : BRASS, CLS.METAL), part('ball', 0, 0.52, 0.09, [1.04, 1.04, 0.14], face, cls, more), part('ball', 0, 0.88, 0.17, [0.32, 0.32, 0.14], lit ? [1.9, 1.9, 1.8] : tint, cls, more),
        ...(lit ? [-1, 1].map(s => part('block', s * 1, 0.7, 0.06, [0.1, 0.7, 0.1], face, CLS.EMISSIVE, { flat: true })) : [])],
      tall: 2.1, mark: on ? null : '?', ...(lit ? { light: { color: tint.map(v => v * 1.9), radius: 5.5, height: 1.2 } } : {}) };
    },
    // The sixth: its back to whoever passes, and a chalk cross.
    'veil-mute': () => ({ parts: [...frame, part('ball', 0, 0.42, 0, [1.24, 1.24, 0.18], [0.42, 0.42, 0.48], CLS.STONE), part('block', 0, 0.94, 0.11, [0.62, 0.09, 0.05], CHALK, CLS.CLOTH), part('block', 0, 0.68, 0.11, [0.09, 0.62, 0.05], CHALK, CLS.CLOTH)], tall: 2.1, mark: '?' }),
    'veil-seat': () => ({ parts: [...span, ...crate(0, 0.1), ...[-0.16, 0.16].map(x => part('disc', x, 0.07, 0.72, [0.18, 1, 0.3], [0.1, 0.13, 0.26], CLS.STONE, { flat: true }))], tall: 1.7, mark: '?' }),
    // A funnel as wide as a hat, on its stand, and the can of oil.
    'veil-funnel': () => ({ parts: [part('pillar', 0, 0, -0.3, [0.14, 1.75, 0.14], DARK, CLS.WOOD), part('block', 0, 0.82, -0.12, [0.7, 0.08, 0.5], PLANK, CLS.WOOD), part('pillar', 0, 0.5, 0.05, [0.14, 0.42, 0.14], TIN, CLS.METAL), ...[[0.9, 0.34], [1.02, 0.54], [1.14, 0.76], [1.26, 0.98], [1.38, 1.16]].map(([y, w], i) => part('pillar', 0, y, 0.05, [w, 0.14, w], TIN.map(v => v * (0.78 + i * 0.08)), CLS.METAL)), part('disc', 0, 1.53, 0.05, [0.98, 1, 0.98], [0.2, 0.22, 0.32], CLS.STONE, { flat: true }),
      part('pillar', 0.62, 0, 0.15, [0.44, 0.5, 0.44], [0.62, 0.3, 0.22], CLS.METAL), part('pillar', 0.62, 0.5, 0.15, [0.16, 0.2, 0.16], TIN, CLS.METAL)], tall: 1.75, mark: '?' }),
    'veil-slate': () => ({ parts: [part('block', 0, 0.12, -0.05, [1.36, 1.12, 0.12], PLANK, CLS.WOOD), part('block', 0, 0.22, 0.03, [1.14, 0.9, 0.07], [0.16, 0.19, 0.24], CLS.STONE), ...[[0.94, 0.72, 0], [0.7, 0.84, 0.04], [0.44, 0.94, 0]].map(([y, w, x]) => part('block', x, y, 0.09, [w, 0.08, 0.03], CHALK, CLS.CLOTH)), part('block', 0, 0.34, 0.09, [0.94, 0.04, 0.03], CHALK, CLS.CLOTH), part('block', -0.14, 0.27, 0.09, [0.5, 0.04, 0.03], CHALK, CLS.CLOTH), ...[-0.5, 0.5].map(x => part('block', x, 0, 0.1, [0.12, 0.2, 0.5], DARK, CLS.WOOD)), part('block', 0.6, 0.04, 0.42, [0.26, 0.1, 0.1], CHALK, CLS.CLOTH)], tall: 1.35, mark: '?' }),
    'veil-secret': () => ({ parts: secret(0.74, 0.56, 0.08), tall: 1.05, mark: '?', light: { color: [1, 0.8, 1.4], radius: 3, height: 0.6 } }),
    'veil-secret-fat': () => ({ parts: secret(1.4, 1.05, 0.1), tall: 1.85, mark: '?', light: { color: [1, 0.8, 1.4], radius: 4, height: 1 } }),
    // Upside down, with somebody under it.
    'veil-bucket': () => ({ parts: [...[[0.1, 0.8], [0.3, 0.74], [0.5, 0.68], [0.68, 0.62]].map(([y, w], i) => part('pillar', 0, y, 0, [w, 0.2, w], TIN.map(v => v * (0.8 + i * 0.09)), CLS.METAL)), part('pillar', 0, 0.12, 0, [0.88, 0.08, 0.88], DARK, CLS.METAL), ...[-1, 1].map(s => part('ball', s * 0.2, 0, 0.5, [0.24, 0.18, 0.38], LILAC, CLS.CRYSTAL)), part('ball', 0, 0.88, 0, [0.18, 0.1, 0.18], DARK, CLS.METAL)], tall: 1.05, mark: '?' }),
    'veil-nook': () => ({ parts: [...span, ...crate(-0.3, 0.1), ...lantern(0.55, 0.05, 0.2), part('block', 0, 1.32, -0.02, [1.9, 0.04, 0.04], PAPER, CLS.CLOTH), ...sock(0.2, 0.92, 0), ...sock(0.6, 0.92, 0)], tall: 1.8, mark: '?', light: GLOW }),
    'veil-bench': () => ({ parts: [part('block', 0, 0.46, 0.05, [1.9, 0.12, 0.6], [0.72, 0.52, 0.32], CLS.WOOD), ...[-0.75, 0.75].map(x => part('block', x, 0, 0.05, [0.16, 0.48, 0.52], DARK, CLS.WOOD)), part('block', 0, 0.8, -0.28, [1.9, 0.3, 0.1], [0.72, 0.52, 0.32], CLS.WOOD), ...[-0.75, 0.75].map(x => part('block', x, 0.5, -0.28, [0.12, 0.62, 0.1], DARK, CLS.WOOD)), ...[-1, 1].map(s => part('block', -0.28 + s * 0.17, 0.59, 0.12, [0.32, 0.06, 0.42], PAPER, CLS.CLOTH)), part('block', -0.28, 0.58, 0.12, [0.05, 0.1, 0.44], WOOL, CLS.CLOTH), ...lantern(0.6, 0.58, 0.08)], tall: 1.3, mark: '?', light: GLOW }),
    // Seven lines, and what makes a big voice: a boot, a jug, a letter box.
    'veil-rota': () => ({ parts: [...[-0.66, 0.66].map(x => part('pillar', x, 0, -0.1, [0.14, 1.85, 0.14], DARK, CLS.WOOD)), part('block', 0, 0.72, -0.04, [1.5, 1.12, 0.1], PLANK, CLS.WOOD), part('block', 0, 0.8, 0.03, [1.26, 0.94, 0.05], PAPER, CLS.CLOTH), ...[0, 1, 2, 3, 4, 5, 6].map(i => part('block', i === 1 ? 0.04 : -0.1, 1.62 - i * 0.125, 0.07, [i === 1 ? 1.04 : 0.74, 0.055, 0.03], i === 1 ? WOOL : [0.24, 0.2, 0.34], CLS.CLOTH)),
      part('block', -0.62, 0, 0.42, [0.4, 0.44, 0.32], [0.3, 0.46, 0.8], CLS.METAL), part('block', -0.62, 0.28, 0.6, [0.26, 0.06, 0.03], [0.06, 0.08, 0.16], CLS.STONE), part('pillar', 0, 0, 0.45, [0.34, 0.36, 0.34], [0.3, 0.7, 0.62], CLS.CRYSTAL), part('pillar', 0, 0.36, 0.45, [0.16, 0.24, 0.16], [0.3, 0.7, 0.62], CLS.CRYSTAL), part('block', 0.56, 0.1, 0.36, [0.24, 0.5, 0.26], [0.42, 0.28, 0.2], CLS.CLOTH), part('block', 0.56, 0, 0.46, [0.26, 0.17, 0.48], [0.3, 0.2, 0.16], CLS.CLOTH)], tall: 1.95, mark: '?' }),
  },
  // A tin funnel, mouth down, on a loop of string.
  charm: { id: 'entonnoir', pieces: [['tube', [0, 0.08, 0], [0.05, 0.24, 0.05], '#c8b890', CLS.CLOTH], ['tube', [0, -0.1, 0], [0.1, 0.24, 0.1], '#d8e0ea', CLS.METAL], ['cone', [0, -0.46, 0], [0.5, 0.42, 0.5], '#b8c4d2', CLS.METAL], ['tube', [0, -0.5, 0], [0.52, 0.07, 0.52], '#f0c860', CLS.METAL]] },
  species: { 'veil.secret': { body: 'blot', tall: 3.1, tint: '#a88ae0', glow: '#fff0b0' } },
};
