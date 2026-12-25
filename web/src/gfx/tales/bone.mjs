// How what the tale of the Ossuary brings is drawn. The ten bones are written once: the same
// pieces lie in the grass, hang on the sheet, and walk about once they are put together.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const IVORY = [1, 0.94, 0.76], AGED = [0.86, 0.76, 0.56], HOLLOW = [0.16, 0.12, 0.12], PLANK = [0.5, 0.36, 0.25], DARK = [0.34, 0.25, 0.2], PAPER = [0.98, 0.92, 0.76], RED = [0.9, 0.22, 0.18], EARTH = [0.24, 0.16, 0.11], PEBBLE = [1, 1, 0.98];
// A mass by its middle, and a shaft from one point to another, both seen from the front.
const lump = (x, y, z, w, h, d, tint = IVORY, model = 'ball') => part(model, x, y - h / 2, z, [w, h, d], tint, CLS.STONE);
function shaft(x, y, x2, y2, wide, z = 0, tint = IVORY, model = 'taper') {
  const long = Math.hypot(x2 - x, y2 - y), i = (x2 - x) / long, j = (y2 - y) / long;
  return part(model, x, y, z, [wide, long, wide], tint, CLS.STONE, { turn: [j, -i, 0, i, j, 0, 0, 0, 1] });
}
// Two legs, one a little nearer than the other.
const pair = leg => [-1, 1].flatMap(side => leg(side * 0.11 + 0.02, side * 0.13));
// Each bone around its own middle; the beast looks to the left.
const BONES = {
  crane: () => [lump(0.1, 0.04, 0, 0.36, 0.32, 0.3), lump(-0.2, -0.05, 0, 0.46, 0.18, 0.2), lump(0.28, 0.12, 0, 0.13, 0.14, 0.12), lump(-0.4, -0.01, 0.02, 0.12, 0.12, 0.14, HOLLOW), lump(0.03, 0.06, 0.14, 0.13, 0.13, 0.08, HOLLOW), lump(-0.16, -0.17, 0.02, 0.4, 0.07, 0.16, AGED, 'block')],
  echine: () => [0, 1, 2, 3, 4, 5, 6].map(i => lump(-0.6 + i * 0.2, Math.sin(i * 0.5) * 0.03, 0, 0.19, 0.19, 0.17, i % 2 ? AGED : IVORY)),
  cotes: () => [0, 1, 2, 3].map(i => { const x = -0.26 + i * 0.18; return shaft(x, 0.2, x - 0.05, -0.24 + Math.abs(i - 1) * 0.03, 0.09, 0.13, i % 2 ? AGED : IVORY); }).concat(lump(-0.05, -0.26, 0, 0.6, 0.1, 0.18)),
  avant: () => pair((x, z) => [shaft(x, 0.22, x - 0.05, -0.18, 0.13, z), lump(x - 0.13, -0.21, z, 0.26, 0.11, 0.15)]),
  arriere: () => pair((x, z) => [shaft(x - 0.06, 0.22, x + 0.1, -0.02, 0.14, z), shaft(x + 0.1, 0, x, -0.2, 0.1, z, AGED), lump(x - 0.07, -0.21, z, 0.24, 0.1, 0.14)]),
  queue: () => [0, 1, 2, 3, 4].map(i => lump(-0.14 + i * 0.1, -0.12 + i * i * 0.028, 0, 0.16 - i * 0.02, 0.16 - i * 0.02, 0.14 - i * 0.018, i % 2 ? AGED : IVORY)),
  chat: () => [lump(0.04, 0.03, 0, 0.44, 0.42, 0.36), lump(-0.06, 0.05, 0.17, 0.16, 0.18, 0.08, HOLLOW), lump(0.16, 0.05, 0.17, 0.16, 0.18, 0.08, HOLLOW), ...[-0.06, 0.12].map(x => part('cone', x, -0.12, 0.16, [0.06, 0.13, 0.06], PEBBLE, CLS.STONE, { turn: [1, 0, 0, 0, -1, 0, 0, 0, -1] }))],
  brechet: () => [lump(0, 0.16, 0, 0.46, 0.12, 0.3), lump(0, 0.02, 0, 0.32, 0.24, 0.12, AGED, 'block'), shaft(-0.2, 0.16, 0.1, -0.26, 0.1), shaft(0.22, 0.14, 0.1, -0.26, 0.08)],
  ailes: () => pair((x, z) => [shaft(x, 0.22, x + 0.24, 0.02, 0.07, z), shaft(x + 0.24, 0.02, x - 0.1, -0.22, 0.055, z, AGED), shaft(x + 0.24, 0.02, x + 0.06, -0.24, 0.04, z)]),
  lievre: () => pair((x, z) => [shaft(x, 0.24, x - 0.18, 0.02, 0.1, z), shaft(x - 0.18, 0.02, x + 0.2, -0.12, 0.07, z, AGED), shaft(x + 0.2, -0.12, x - 0.24, -0.24, 0.08, z)]),
};
// Where each of the six places is, on the sheet as on the ground.
const PLACES = { queue: [0.92, 1.12], dos: [0.16, 1], poitrine: [-0.12, 0.76], arriere: [0.6, 0.6], avant: [-0.36, 0.6], tete: [-0.82, 1.14] };
const moved = (parts, dx, dy, dz = 0, k = 1) => parts.map(one => ({ ...one, dx: one.dx * k + dx, y: one.y * k + dy, dz: one.dz * k + dz, scale: one.scale.map(v => v * k) }));
const beast = (on, dx = 0, dy = 0, dz = 0, k = 1) => Object.entries(PLACES).flatMap(([place, [x, y]]) => (on[place] ? moved(BONES[on[place]](), dx + x * k, dy + y * k, dz, k) : []));
const WHOLE = Object.fromEntries(Object.keys(PLACES).map(place => [place, { tete: 'crane', dos: 'echine', poitrine: 'cotes' }[place] || place]));
const pebbles = (n, gap = 0) => Array.from({ length: n }, (_, i) => { const a = gap + i / n * (Math.PI * 2 - gap * 2) + Math.PI / 2; return part('ball', Math.cos(a) * 0.82, 0, Math.sin(a) * 0.6, [0.24, 0.2, 0.22], PEBBLE, CLS.STONE); });
// A small board on a stake, at the head of a grave; `lines` of writing.
const plank = (dx, dz, words) => [part('pillar', dx, 0, dz, [0.1, 0.62, 0.1], DARK, CLS.WOOD), part('block', dx, 0.5, dz + 0.05, [0.86, 0.42, 0.07], [0.72, 0.52, 0.34], CLS.WOOD), ...words.map(([y, wide]) => part('block', dx, y, dz + 0.1, [wide, 0.07, 0.03], EARTH, CLS.WOOD))];
const boot = (x, z, tint = EARTH, k = 1) => [part('disc', x, 0.05, z - 0.08 * k, [0.25 * k, 1, 0.34 * k], tint, CLS.SOIL, { flat: true }), part('disc', x, 0.05, z + 0.22 * k, [0.19 * k, 1, 0.19 * k], tint, CLS.SOIL, { flat: true })];

const looks = {
  // An oval of washed pebbles round a hole; the board says TIBIA in large, the rest in small.
  'bone-tombe': () => ({ parts: [part('disc', 0, 0.04, 0, [1.35, 1, 0.95], EARTH, CLS.SOIL, { flat: true }), ...pebbles(11, 0.25), ...plank(0, -0.72, [[0.72, 0.6], [0.58, 0.34]]), part('pillar', 1.02, 0, -0.3, [0.08, 1.15, 0.08], PLANK, CLS.WOOD), part('block', 1.02, 0, -0.3, [0.3, 0.36, 0.07], [0.6, 0.64, 0.7], CLS.METAL)], tall: 1.3, mark: '?' }),
  'bone-tombe-close': () => ({ parts: [part('ball', 0, -0.14, 0, [1.3, 0.44, 0.9], [0.44, 0.6, 0.3], CLS.GRASS), ...pebbles(12), part('ball', 0.3, 0.16, 0.3, [0.24, 0.2, 0.22], AGED, CLS.STONE), ...plank(0, -0.72, [[0.72, 0.6], [0.58, 0.44]])], tall: 1.1, mark: '?' }),
  // Seven prints for the way another makes in two.
  'bone-pas': () => ({ parts: [0, 1, 2, 3, 4, 5, 6].flatMap(i => boot(-1.05 + i * 0.35, i % 2 ? 0.26 : -0.26)), tall: 0.5, mark: '?' }),
  'bone-pas-grands': () => ({ parts: [...[[-1, -0.26], [0, 0.26], [1, -0.26]].flatMap(([x, z]) => boot(x, z, EARTH, 1.25)), part('ball', 1.45, 0, 0.3, [0.34, 0.26, 0.3], PEBBLE, CLS.STONE)], tall: 0.5, mark: '?' }),
  'bone-pas-chien': () => ({ parts: [...[0, 1, 2, 3, 4].flatMap(i => boot(0.1 + i * 0.32, i % 2 ? 0.24 : -0.24)), ...[0, 1, 2, 3, 4, 5].map(i => part('disc', -1.3 + i * 0.2, 0.05, i % 2 ? 0.13 : -0.13, [0.16, 1, 0.16], [0.36, 0.24, 0.16], CLS.SOIL, { flat: true }))], tall: 0.5, mark: '?' }),
  'bone-pas-tous': () => ({ parts: [[-0.9, EARTH, 1.1], [-0.3, [0.4, 0.26, 0.16], 1], [0.3, [0.3, 0.2, 0.2], 0.8], [0.9, [0.36, 0.22, 0.12], 0.95]].flatMap(([x, tint, k], n) => [...boot(x - 0.13, -0.25, tint, k), ...(n === 3 ? [] : boot(x + 0.13, 0.3, tint, k))]), tall: 0.5, mark: '?' }),
  // A board on two posts, written with care; and a scrap of pencil underneath.
  'bone-panneau': () => ({ parts: [...[-0.62, 0.62].map(x => part('pillar', x, 0, 0, [0.13, 1.75, 0.13], DARK, CLS.WOOD)), part('block', 0, 0.7, 0.06, [1.6, 0.98, 0.09], [0.66, 0.47, 0.3], CLS.WOOD), part('block', 0, 1.68, 0.02, [1.78, 0.12, 0.26], DARK, CLS.WOOD), part('block', 0, 1.38, 0.12, [1.2, 0.15, 0.03], PAPER, CLS.CLOTH), part('block', -0.1, 1.17, 0.12, [1, 0.07, 0.03], PAPER, CLS.CLOTH), part('block', -0.2, 1.03, 0.12, [0.8, 0.07, 0.03], PAPER, CLS.CLOTH), part('block', 0.36, 0.76, 0.13, [0.56, 0.2, 0.03], [0.96, 0.94, 0.88], CLS.CLOTH)], tall: 1.9, mark: '?' }),
  // The hip bone of a dragon, laid flat and full of rain.
  'bone-bassin': () => ({ parts: [...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, low = i === 2 || i === 3; return part('stoneB', Math.cos(a) * 1.12, 0, Math.sin(a) * 0.78, [0.66, low ? 0.4 : 0.62, 0.5], i % 2 ? AGED : IVORY, CLS.STONE); }),
    part('disc', 0, 0.36, 0, [1.95, 1, 1.3], [0.3, 0.55, 0.85], CLS.WATER, { flat: true }), ...[-1, 1].flatMap(s => [part('ball', s * 1.42, 0.3, -0.5, [0.8, 1.3, 0.34], IVORY, CLS.STONE), part('ball', s * 1.4, 0.62, -0.38, [0.4, 0.6, 0.2], AGED, CLS.STONE)])], tall: 1.7, mark: '?' }),
  // Six hooks on a blue sheet: what hangs there is what the traveller hung.
  'bone-cadre': (entity, game) => { const trial = game?.townQuests?.trial, on = trial?.quest === 'bone.tale3' ? trial.state.on : {};
    return { parts: [...[-1, 1].map(s => part('pillar', s * 1.42, 0, 0, [0.15, 2.25, 0.15], PLANK, CLS.WOOD)), part('block', 0, 2.12, 0, [3.05, 0.14, 0.17], PLANK, CLS.WOOD), part('block', 0, 0.24, -0.03, [2.7, 1.88, 0.05], [0.16, 0.26, 0.56], CLS.CLOTH),
      ...Object.entries(PLACES).map(([place, [x, y]]) => (on[place] ? part('ball', x, 0.42 + y + 0.22, 0.05, [0.08, 0.08, 0.08], [0.8, 0.8, 0.84], CLS.METAL) : part('disc', x, 0.42 + y, 0.04, [0.2, 1, 0.2], [0.62, 0.72, 0.95], CLS.CLOTH, { turn: [1, 0, 0, 0, 0, 1, 0, -1, 0] }))),
      ...beast(on, 0, 0.42, 0.2)], tall: 2.4, mark: '?' }; },
  // One bone in the grass, on a little heap of fresh earth.
  'bone-os': entity => ({ parts: [part('ball', 0, -0.1, 0, [0.9, 0.3, 0.6], [0.42, 0.29, 0.2], CLS.SOIL), ...moved(BONES[entity.id.split('-').at(-1)]?.() || BONES.echine(), 0, 0.52, 0.05, 1.25)], tall: 0.95, mark: '?' }),
  // Long, low, and very pleased; asleep, his chin on his paws.
  'bone-tibia': () => ({ parts: beast(WHOLE, 0, -0.36, 0, 1), tall: 1.25, mark: null }),
  'bone-tibia-dort': () => ({ parts: [part('block', 0.05, 0, -0.05, [2.3, 0.2, 0.9], [0.7, 0.66, 0.6], CLS.STONE), ...beast({ ...WHOLE, avant: null, arriere: null, tete: null, queue: null }, 0, -0.32), ...moved(BONES.crane(), -0.86, 0.4, 0.06), shaft(-0.42, 0.28, -1.1, 0.26, 0.12, 0.16), shaft(0.56, 0.44, 0.24, 0.27, 0.14, 0.16), ...moved(BONES.queue(), 0.92, 0.42), ...[-0.9, -0.3, 0.35, 0.95].map(x => part('ball', x, 0, 0.62, [0.24, 0.2, 0.22], PEBBLE, CLS.STONE))], tall: 1, mark: '?' }),
};

export default {
  looks,
  charm: { id: 'laisse', pieces: [['hoop', [0, -0.05, 0], [0.34, 0.09, 0.44], '#e03a2c', CLS.CLOTH, [90, 0, 0]], ['block', [0.03, -0.62, 0], [0.11, 0.5, 0.05], '#e03a2c', CLS.CLOTH, [0, 0, 6]], ['block', [-0.1, -0.7, 0.03], [0.1, 0.46, 0.05], '#b82a20', CLS.CLOTH, [0, 0, -14]], ['ball', [0, -0.24, 0.02], [0.15, 0.12, 0.12], '#f0c850', CLS.METAL], ['hook', [-0.17, -0.8, 0.03], [0.08, 0.15, 0.15], '#d8dce4', CLS.METAL, [180, 0, 0]]] },
  // A large blue drop with two eyes: it leans on people.
  species: { 'bone.chagrin': { body: 'blot', tall: 2.9, tint: '#5a94d8', glow: '#f0f8ff' } },
};
