// What each arm, armour, ring and charm looks like once it is worn. Lengths are those
// of the human figure (5.24 tall). Every object of the game has its own entry here; a
// test refuses one that has none, and two that would look the same.
import { CLS } from './materials.mjs';
import { dressed } from './wardrobe.mjs';
import { wholeSet } from '../sets.mjs';

const { METAL, WOOD, CLOTH, EMISSIVE, STONE, CRYSTAL } = CLS;
const p = (on, shape, at, size, color, cls = METAL, turn) => ({ on, shape, at, size, color, cls, ...(turn ? { turn } : {}) });

// --- Arms -------------------------------------------------------------------------
// All are held at the origin and point along +y.
const hilt = (grip, guard, wide = 0.7) => [p('grip', 'tube', [0, -0.32, 0], [0.13, 0.62, 0.13], grip, WOOD), p('grip', 'ball', [0, -0.46, 0], [0.22, 0.2, 0.22], guard), p('grip', 'block', [0, 0.28, 0], [0.16, 0.12, wide], guard)];
const sword = ({ blade, grip = '#5a3418', guard = '#d0a048', long = 2.5, wide = 0.34, shape = 'blade', core, cls = METAL, more = [] }) => [...hilt(grip, guard, wide * 2.2),
  p('grip', shape, [0, 0.38, 0], [0.09, long, wide], blade, cls), ...(core ? [p('grip', 'block', [0, 0.45, 0], [0.12, long * 0.7, wide * 0.22], core, EMISSIVE)] : []), ...more];
const shaft = (color, from, to, thick = 0.17, on = 'grip') => p(on, 'tube', [0, from, 0], [thick, to - from, thick], color, WOOD);
const hammer = ({ head, wood = '#6a4426', long = 2.1, size = [0.62, 0.62, 1.15], shape = 'block', cls = METAL, more = [] }) => [shaft(wood, -0.7, long), p('grip', shape, [0, long - size[1] * 0.5, 0], size, head, cls), ...more];
const spear = ({ head, wood = '#7a5530', long = 2.9, tip = 0.9, wide = 0.36, shape = 'leafy', cls = METAL, more = [] }) => [shaft(wood, -1.5, long - tip + 0.1), p('grip', shape, [0, long - tip, 0], [0.1, tip, wide], head, cls), ...more];
const scythe = ({ blade, wood = '#6a4a2a', long = 2.4, reach = 1.35, shape = 'scythe', cls = METAL, more = [] }) => [shaft(wood, -1.3, long), p('grip', shape, [0, long - reach * 0.86, 0], [0.09, reach, reach], blade, cls), ...more];
const flail = ({ head, wood = '#7a5a34', chain = '#a8a8b0', shape = 'ball', size = 0.75, cls = METAL, more = [] }) => [shaft(wood, -0.7, 1.35), ...[0, 1, 2].map(i => p('grip', 'ball', [0, 1.42 + i * 0.2, 0.06 + i * 0.13], [0.17, 0.17, 0.17], chain)), p('grip', shape, [0, 1.75, 0.62], [size, size, size], head, cls), ...more];
const staff = ({ wood, top, long = 2.2, more = [] }) => [shaft(wood, -1.75, long, 0.15), ...top(long), ...more];
const spikes = (y, z, r, color) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => p('grip', 'cone', [a * r, y, z + b * r], [0.16, 0.3, 0.16], color, METAL, [b * 90, 0, -a * 90]));

const ARMS = {
  rustblade: ['blade', () => sword({ blade: '#a08468', guard: '#6a5a48', long: 1.9, wide: 0.27 })],
  ironblade: ['blade', () => sword({ blade: '#c8d2da', long: 2.3 })],
  cinderblade: ['blade', () => sword({ blade: '#6a4a48', guard: '#c86a30', core: '#ff9a38', long: 2.4, wide: 0.4 })],
  'fen.weapon': ['blade', () => sword({ blade: '#7fb09a', guard: '#4a6a4a', grip: '#4a5a34', long: 2.3, shape: 'leafy', wide: 0.46 })],
  'peaks.weapon': ['heavy', () => hammer({ head: '#c88448', size: [0.6, 0.6, 1.1], more: [p('grip', 'block', [0, 1.5, 0.62], [0.72, 0.72, 0.14], '#8a5a34'), p('grip', 'block', [0, 1.5, -0.62], [0.72, 0.72, 0.14], '#8a5a34')] })],
  'peaks.lair.prize': ['heavy', () => hammer({ head: '#e0a848', shape: 'bell', size: [1.15, 1.2, 1.15], long: 2.2, more: [p('grip', 'ball', [0, 1.5, 0], [0.34, 0.3, 0.34], '#fff0b0', EMISSIVE)] })],
  'coast.weapon': ['blade', () => sword({ blade: '#a8c8e0', guard: '#d8b050', shape: 'sabre', long: 2.4, wide: 0.42, grip: '#22406a', more: [p('grip', 'ball', [0, -0.72, 0], [0.26, 0.28, 0.26], '#ffd070', EMISSIVE)] })],
  'dunes.weapon': ['heavy', () => scythe({ blade: '#ffd878', cls: CRYSTAL, wood: '#a87c48' })],
  'dunes.lair.prize': ['blade', () => sword({ blade: '#2a2834', guard: '#f0d890', grip: '#1a1820', long: 2.7, wide: 0.3 })],
  'frost.weapon': ['long', () => spear({ head: '#bfe8ff', cls: CRYSTAL, wood: '#8aa0c0', tip: 1.2, wide: 0.5, more: [p('grip', 'crystal', [0, 1.55, 0.12], [0.2, 0.55, 0.2], '#a8f0e0', CRYSTAL, [50, 0, 0]), p('grip', 'crystal', [0, 1.55, -0.12], [0.2, 0.55, 0.2], '#c8a8ff', CRYSTAL, [-50, 0, 0])] })],
  'wild.weapon': ['bow', () => [p('bow', 'bowlimb', [0, 0, -0.95], [0.2, 1.55, 1.25], '#a07a3c', WOOD), p('bow', 'tube', [0, -1.42, -0.42], [0.05, 2.84, 0.05], '#e8e0c0', CLOTH), p('bow', 'leafy', [0, 1.2, -0.3], [0.05, 0.5, 0.3], '#8ac850', CLOTH), p('bow', 'leafy', [0, -1.2, -0.3], [0.05, 0.5, 0.3], '#8ac850', CLOTH, [180, 0, 0]), ...quiver('#6a4a28', '#c8e890')]],
  'wild.lair.prize': ['long', () => staff({ wood: '#7a5430', top: y => [p('grip', 'tube', [0, y - 0.3, 0], [0.12, 0.9, 0.12], '#7a5430', WOOD, [35, 0, 0]), p('grip', 'tube', [0, y - 0.3, 0], [0.12, 0.8, 0.12], '#7a5430', WOOD, [-40, 0, 0]), p('grip', 'cap', [0, y + 0.3, 0.35], [0.7, 0.5, 0.7], '#7ac850', CLOTH), p('grip', 'cap', [0, y + 0.2, -0.4], [0.6, 0.45, 0.6], '#a8e070', CLOTH), p('grip', 'ball', [0, y + 0.2, 0], [0.2, 0.2, 0.2], '#ff9a70', EMISSIVE)] })],
  'ash.weapon': ['blade', () => sword({ blade: '#3a2f3a', shape: 'shard', guard: '#8a3420', core: '#ff5a28', long: 2.4, wide: 0.5 })],
  'veil.weapon': ['blade', () => sword({ blade: '#b8a0f0', guard: '#6a4a98', cls: CRYSTAL, long: 2.4, wide: 0.24, more: [p('grip', 'blade', [0.18, 0.5, 0.16], [0.05, 2.1, 0.18], '#e0d0ff', EMISSIVE), p('grip', 'blade', [-0.18, 0.5, -0.16], [0.05, 1.7, 0.18], '#8a6ad0', CRYSTAL)] })],
  'veil.lair.prize': ['blade', () => sword({ blade: '#e8d8a0', guard: '#a88448', grip: '#3a2450', long: 2.1, wide: 0.22, more: [p('grip', 'hoop', [-0.06, -0.62, 0], [0.42, 0.12, 0.42], '#a88448', METAL, [0, 0, -90])] })],
  'moor.weapon': ['heavy', () => scythe({ blade: '#b0a8b8', wood: '#5a4a3a', reach: 1.6, more: [p('grip', 'cap', [0, 1.5, 0], [0.34, 0.4, 0.34], '#a878b8', CLOTH)] })],
  'gold.weapon': ['heavy', () => flail({ head: '#d8a848', size: 0.62, wood: '#b08a48' })],
  'gold.lair.prize': ['heavy', () => flail({ head: '#c8a068', shape: 'stoneA', size: 0.95, cls: CLOTH, chain: '#8a7048', more: [p('grip', 'tube', [0, 2.5, 0.62], [0.3, 0.26, 0.3], '#f0d070', CLOTH), p('grip', 'block', [0, 2.15, 0.62], [0.98, 0.12, 0.98], '#8a3a2c', CLOTH)] })],
  'bone.weapon': ['long', () => spear({ head: '#f0e8d0', shape: 'sabre', wood: '#d8ccb0', tip: 1.4, wide: 0.46, cls: STONE })],
  'spore.weapon': ['blade', () => [shaft('#5a4a5a', -0.5, 0.6, 0.14), p('grip', 'hook', [0, 1.15, 0.1], [0.09, 0.85, 0.85], '#50d0e0', CRYSTAL), p('grip', 'cap', [0, 0.42, 0], [0.5, 0.34, 0.5], '#3a7ad0', CLOTH)]],
  'spore.lair.prize': ['long', () => staff({ wood: '#6a5a6a', top: y => [p('grip', 'cap', [0, y - 0.1, 0.26], [0.75, 0.5, 0.75], '#40c8ff', EMISSIVE), p('grip', 'cap', [0, y - 0.5, -0.26], [0.6, 0.42, 0.6], '#ff80d0', EMISSIVE)] })],
  'rust.weapon': ['heavy', () => [shaft('#6a4426', -0.9, 2.1), p('grip', 'moon', [0, 1.6, -0.35], [0.1, 0.95, 0.95], '#d07a3a'), p('grip', 'block', [0, 1.35, 0], [0.24, 0.5, 0.3], '#5a4038')]],
  'rust.lair.prize': ['blade', () => [shaft('#5a3a24', -0.5, 2.5, 0.09), p('grip', 'hook', [0, -0.55, 0.16], [0.1, 0.28, 0.28], '#5a3a24', WOOD, [180, 0, 0]), p('grip', 'canopy', [0, 0.55, 0], [1.05, 1.75, 1.05], '#d86a2c', CLOTH), p('grip', 'canopy', [0, 0.7, 0], [0.8, 1.1, 1.12], '#8a3a24', CLOTH), p('grip', 'cone', [0, 2.3, 0], [0.12, 0.4, 0.12], '#f0d8a0')]],
  'reef.weapon': ['long', () => spear({ head: '#f0c8d8', wood: '#5a8a9a', cls: CRYSTAL, tip: 0.9, more: [p('grip', 'cone', [0, 2, 0.1], [0.16, 0.6, 0.16], '#f8e0e8', CRYSTAL, [155, 0, 0]), p('grip', 'cone', [0, 2, -0.1], [0.16, 0.6, 0.16], '#f8e0e8', CRYSTAL, [-155, 0, 0]), p('grip', 'hoop', [0, 0.9, 0], [0.3, 0.3, 0.3], '#f0e0b0', CLOTH)] })],
  'hour.weapon': ['long', () => spear({ head: '#f0c860', wood: '#4a3a5a', shape: 'leafy', tip: 1.1, wide: 0.55, more: [p('grip', 'hoop', [-0.06, 1.45, 0], [0.6, 0.12, 0.6], '#f0c860', METAL, [0, 0, -90])] })],
  'hour.lair.prize': ['long', () => spear({ head: '#fff0c0', wood: '#c89a40', shape: 'blade', tip: 1.9, wide: 0.3, cls: EMISSIVE, more: [p('grip', 'ball', [0, 0.85, 0], [0.5, 0.42, 0.5], '#8a5ac8'), p('grip', 'hoop', [-0.05, -1.3, 0], [0.75, 0.1, 0.75], '#c89a40', METAL, [0, 0, -90])] })],
  'quilt.weapon': ['blade', () => shears('#d0d4e0', '#d04a5a', 2.1)],
  'quilt.lair2.prize': ['long', () => [p('grip', 'cone', [0, -1.4, 0], [0.26, 4.4, 0.26], '#e8ecf8'), p('grip', 'hoop', [-0.07, -1.7, 0], [0.55, 0.14, 0.55], '#e8ecf8', METAL, [0, 0, -90]), p('grip', 'tube', [0.1, -1.5, 0.1], [0.05, 1.6, 0.05], '#ff4a5a', EMISSIVE, [22, 0, 12])]],
  'ink.weapon': ['long', () => [p('grip', 'cone', [0, 2.6, 0], [0.3, 1, 0.3], '#2a2a4a'), p('grip', 'tube', [0, -1.6, 0], [0.12, 4.2, 0.12], '#f0ece0', WOOD), p('grip', 'leafy', [0, -1.9, 0], [0.08, 2.9, 0.85], '#4a5ac8', CLOTH), p('grip', 'ball', [0, 3.45, 0], [0.16, 0.2, 0.16], '#5a7aff', EMISSIVE)]],
  'ink.lair.prize': ['heavy', () => [shaft('#8a8a98', -0.7, 0.5, 0.16), p('grip', 'block', [0, 0.4, 0], [0.3, 2.1, 0.5], '#8a8a98'), ...[0, 1, 2, 3, 4].map(i => p('grip', 'block', [0, 0.55 + i * 0.38, 0.36], [0.26, 0.28, 0.3], i % 2 ? '#2a2a34' : '#d8d0c0'))]],
  'feast.weapon': ['long', () => [shaft('#c8ccd8', -1.5, 1.7, 0.16), p('grip', 'block', [0, 1.6, 0], [0.12, 0.36, 0.86], '#d8dce8'), ...[-0.34, -0.11, 0.12, 0.35].map(z => p('grip', 'cone', [0, 1.9, z], [0.13, 1, 0.13], '#eef0fa'))]],
  'feast.lair2.prize': ['blade', () => [shaft('#f0e0c0', -0.6, 0.9, 0.17), p('grip', 'blade', [0, 0.9, 0], [0.09, 1.7, 1.15], '#f4d060'), p('grip', 'block', [0, 0.85, 0], [0.18, 0.2, 0.5], '#d04a5a'), p('grip', 'ball', [0, 1.5, 0], [0.22, 0.24, 0.24], '#e84a5a', EMISSIVE)]],
  'court.blade': ['blade', () => sword({ blade: '#fff4d0', guard: '#ffd860', grip: '#8a2030', core: '#ffe080', long: 2.9, wide: 0.46, more: [p('grip', 'crystal', [0, 0.1, 0], [0.3, 0.4, 0.3], '#ff5a50', CRYSTAL)] })],
  'oeuvre.lame': ['blade', () => sword({ blade: '#f4f8ff', guard: '#e8b850', grip: '#7a4a28', core: '#ffb870', shape: 'leafy', long: 2.8, wide: 0.5, more: [p('grip', 'ball', [0, -0.56, 0], [0.3, 0.3, 0.3], '#ff7a50', EMISSIVE), p('grip', 'crystal', [0.1, 0.42, 0], [0.12, 0.5, 0.22], '#ffd890', EMISSIVE)] })],
  'court.shear': ['blade', () => shears('#5a4a9a', '#d8c8ff', 2.7, '#b8a0ff')],
};
function shears(blade, grip, long, core) {
  return [...[1, -1].flatMap(s => [p('grip', 'hoop', [-0.05, -0.32, s * 0.27], [0.46, 0.13, 0.46], grip, METAL, [0, 0, -90]), p('grip', 'blade', [s * 0.06, 0.1, s * 0.06], [0.08, long, 0.3], blade, METAL, [s * 7, 0, 0])]), p('grip', 'ball', [0, 0.4, 0], [0.26, 0.22, 0.22], grip), ...(core ? [p('grip', 'block', [0, 0.7, 0], [0.16, long * 0.7, 0.05], core, EMISSIVE)] : [])];
}
function quiver(color, feather) { return [p('chest', 'tube', [-0.2, -0.75, -0.42], [0.34, 1.15, 0.34], color, WOOD, [0, 0, -18]), ...[-0.1, 0.02, 0.12].map((x, i) => p('chest', 'leafy', [x - 0.02, 0.3 + i * 0.05, -0.42], [0.05, 0.45, 0.16], feather, CLOTH, [0, 0, -18]))]; }
export const HOLD_OF = id => ARMS[id]?.[0] || 'blade';

// --- Armours ----------------------------------------------------------------------
// body: colours given to the clothes of the figure: { shirt, trousers, leather, cloak, lining, clasp }.
// cloak: false when the armour leaves no room for one; hood: raised on the head.
const both = make => [make('r', 1), make('l', -1)].flat();
const pads = (color, { shape = 'cap', size = [0.72, 0.5, 0.72], cls = METAL, rim } = {}) => both((s, k) => [p(s + 'shoulder', shape, [k * 0.1, 0.12, 0], size, color, cls, [180, 0, 0]), ...(rim ? [p(s + 'shoulder', 'block', [k * 0.12, 0.05, 0], [size[0] * 0.95, 0.12, size[2] * 0.95], rim, cls)] : [])]);
const bracers = (color, cls = METAL) => both(s => [p(s + 'arm', 'tube', [0, 0.22, 0], [0.36, 0.5, 0.36], color, cls)]);
const greaves = (color, cls = METAL) => both(s => [p(s + 'shin', 'tube', [0, 0.12, 0.03], [0.42, 0.72, 0.44], color, cls)]);
const plateOn = (color, trim, { wide = 1.02, deep = 0.62, cls = METAL } = {}) => [p('chest', 'block', [0, -0.62, 0], [wide * 0.86, 0.5, deep * 0.92], color, cls), p('chest', 'block', [0, -0.2, 0.02], [wide, 0.5, deep], color, cls), p('chest', 'block', [0, 0.26, 0.02], [wide * 0.7, 0.1, deep * 0.96], trim, cls)];
const belt = (color, buckle) => [p('hips', 'block', [0, 0.14, 0], [0.84, 0.17, 0.6], color, WOOD), p('hips', 'block', [0, 0.12, 0.31], [0.22, 0.21, 0.06], buckle)];
const skirt = (color, long = 0.85, cls = CLOTH, wide = 0.95) => [p('hips', 'pillar', [0, 0.2, 0], [wide, long, 0.72], color, cls, [180, 0, 0])];
const rows = (on, n, make) => Array.from({ length: n }, (_, i) => make(i, n)).flat();
const scales = (a, b, cls = METAL) => rows('chest', 4, i => [-0.36, -0.12, 0.12, 0.36].map((x, j) => p('chest', 'block', [x + (i % 2 ? 0.05 : -0.05), -0.66 + i * 0.22, 0.32], [0.21, 0.2, 0.09], (i + j) % 2 ? a : b, cls)));
const helm = (color, trim, { crest, cls = METAL, visor = true, shape = 'helm' } = {}) => [p('head', shape, [0, 0.36, -0.02], [0.86, 0.62, 0.92], color, cls), ...(visor ? [p('head', 'block', [0, 0.34, 0.02], [0.88, 0.12, 0.94], trim, cls)] : []), ...(crest ? [p('head', 'leafy', [0, 0.8, -0.35], [0.1, 0.65, 0.6], crest, CLOTH, [-25, 0, 0])] : [])];
const hat = (color, band, { high = 0.45, wide = 1.45, cls = CLOTH, shape = 'tube' } = {}) => [p('head', 'brim', [0, 0.52, -0.02], [wide, 0.6, wide], color, cls), p('head', shape, [0, 0.55, -0.02], [0.72, high, 0.74], color, cls), p('head', 'tube', [0, 0.56, -0.02], [0.75, 0.12, 0.77], band, cls)];
const collar = (color, high = 0.34, wide = 0.86, cls = CLOTH) => [p('chest', 'tube', [0, 0.28, -0.04], [wide, high, wide * 0.78], color, cls)];
const buttons = (color, n = 4, x = 0) => rows('chest', n, i => [p('chest', 'ball', [x, -0.62 + i * 0.24, 0.34], [0.11, 0.11, 0.08], color)]);

const ARMOURS = {
  coat: { make: () => belt('#4a3020', '#b08a50') },
  mail: { body: { shirt: '#8a929c', leather: '#4a3a30' }, make: () => [...plateOn('#8f98a4', '#6a5a48', { wide: 0.98, deep: 0.58 }), ...belt('#5a3a24', '#c0a060'), ...skirt('#808a96', 0.6, METAL, 0.9)] },
  'fen.armor': { body: { shirt: '#9aa860', trousers: '#4a5a38', cloak: '#4a6a4a', lining: '#9ab868' }, make: () => [...rows('chest', 7, i => [p('chest', 'tube', [-0.42 + i * 0.14, -0.7, 0.28], [0.13, 1.02, 0.13], i % 2 ? '#a8b460' : '#7f9048', WOOD)]), ...belt('#5a4a28', '#c8c870'), ...pads('#8a9a50', { shape: 'pillar', size: [0.6, 0.5, 0.6], cls: WOOD })] },
  'fen.lair.prize': { body: { shirt: '#5a8a8a', trousers: '#3a4a4a', cloak: '#3a6a78', lining: '#7ac8c0' }, make: () => [...belt('#6a4a2a', '#70c8c8'), p('chest', 'block', [0, 0.1, -0.05], [1.9, 0.16, 0.2], '#7a5430', WOOD), ...[-0.95, 0.95].flatMap(x => [p('chest', 'tube', [x, -0.75, -0.05], [0.05, 0.85, 0.05], '#c8b890', CLOTH), p('chest', 'pillar', [x, -1.15, -0.05], [0.44, 0.46, 0.44], '#8a6038', WOOD), p('chest', 'disc', [x, -0.72, -0.05], [0.4, 1, 0.4], '#60d0e8', EMISSIVE)])] },
  'peaks.armor': { cloak: false, body: { shirt: '#7a4a30', trousers: '#4a3a38' }, make: () => [...plateOn('#d08848', '#f0b870'), ...pads('#d08848', { rim: '#8a5030' }), ...belt('#4a3020', '#f0c070'), ...greaves('#b87840')] },
  'coast.armor': { body: { shirt: '#5a86a8', trousers: '#2c3a50', cloak: '#3a78a8', lining: '#a8d8f0' }, make: () => [...skirt('#3a6a90', 1), ...collar('#a8d8f0', 0.3), ...belt('#2a3040', '#d8c060'), ...buttons('#d8c060', 4, 0.2)] },
  'coast.lair.prize': { cloak: false, body: { shirt: '#22304a', trousers: '#1c2434' }, make: () => [...plateOn('#263a5c', '#c8a848', { cls: CLOTH }), ...skirt('#22324e', 1.05), ...collar('#1c2a44', 0.5, 0.95), ...buttons('#f0c858', 4, 0.2), ...buttons('#f0c858', 4, -0.2), p('head', 'tube', [0, 0.5, -0.02], [0.8, 0.26, 0.84], '#1c2a44', CLOTH), p('head', 'block', [0, 0.5, 0.4], [0.7, 0.07, 0.36], '#0e1420', CLOTH)] },
  'dunes.armor': { cloak: false, body: { shirt: '#c8843c', trousers: '#8a5a34', cloak: '#c86a30', lining: '#ffd070' }, make: () => [...scales('#ffb850', '#e8803a'), ...pads('#ffc868', { size: [0.66, 0.46, 0.66] }), ...belt('#8a3a24', '#ffe090'), ...skirt('#c8702c', 0.75)] },
  'frost.armor': { body: { shirt: '#9ac0e0', trousers: '#4a6088', cloak: '#7aa8e0', lining: '#e0f4ff' }, make: () => [...plateOn('#c0dcf4', '#a8f0e0'), ...pads('#d8ecff', { shape: 'crystal', size: [0.6, 0.75, 0.6], cls: CRYSTAL }), ...belt('#4a6088', '#c8a8ff')] },
  'frost.lair.prize': { body: { shirt: '#d8e4d0', trousers: '#6a7a68', cloak: '#88b088', lining: '#e8ffd8' }, make: () => [p('chest', 'block', [0, -0.75, 0.3], [0.7, 1.05, 0.08], '#9ad078', CLOTH), p('hips', 'block', [0, -0.75, 0.34], [0.86, 0.95, 0.08], '#9ad078', CLOTH), p('chest', 'leafy', [0.1, -0.35, 0.36], [0.4, 0.5, 0.1], '#e8ffd0', EMISSIVE), p('chest', 'tube', [0.1, -0.6, 0.38], [0.06, 0.34, 0.06], '#6a9a50', WOOD), ...belt('#7a6a48', '#f0f0d0')] },
  'wild.armor': { cloak: false, body: { shirt: '#6a4a2c', trousers: '#4a3a24' }, make: () => [...plateOn('#7a5630', '#5a8a34', { cls: WOOD }), ...pads('#8a6238', { shape: 'stoneB', size: [0.7, 0.5, 0.7], cls: WOOD }), ...both((s, k) => [p(s + 'shoulder', 'leafy', [k * 0.22, -0.12, 0], [0.07, 0.55, 0.36], '#7ac048', CLOTH, [170, 0, k * 25])]), ...greaves('#7a5630', WOOD), ...bracers('#7a5630', WOOD)] },
  'ash.armor': { cloak: false, body: { shirt: '#3a3036', trousers: '#2a2228' }, make: () => [...plateOn('#4a4048', '#ff6a30'), p('chest', 'block', [0.1, -0.55, 0.33], [0.06, 0.6, 0.05], '#ff7a30', EMISSIVE, [0, 0, 25]), ...pads('#4a4048', { shape: 'stoneA', size: [0.74, 0.55, 0.74], cls: STONE }), ...greaves('#4a4048', STONE), ...belt('#2a2024', '#ff8a40')] },
  'ash.lair.prize': { cloak: false, body: { shirt: '#4a2a28', trousers: '#2a1e20' }, make: () => [...plateOn('#8a3a2c', '#e0a060'), p('chest', 'shard', [0, -0.6, 0.34], [0.5, 0.85, 0.06], '#2a1a1c', METAL, [0, 90, 0]), ...pads('#8a3a2c', { rim: '#e0a060' }), ...both((s, k) => [0, 1].map(i => p(s + 'shoulder', 'cone', [k * (0.2 + i * 0.2), -0.05 + i * 0.16, 0], [0.18, 0.5, 0.18], '#e0a060', METAL, [180, 0, k * (25 + i * 30)]))), ...belt('#2a1a1c', '#e0a060'), ...bracers('#8a3a2c')] },
  'veil.armor': { body: { shirt: '#7a68a8', trousers: '#3a3054', cloak: '#6a4aa8', lining: '#d0b8ff' }, make: () => [...plateOn('#a088d0', '#e8d8ff', { cls: CRYSTAL }), ...rows('head', 3, i => [p('head', 'block', [-0.6 + i * 0.6, 0.95 + (i % 2) * 0.2, -0.2], [0.3, 0.36, 0.04], '#f0e8ff', EMISSIVE, [0, i * 40, 12 - i * 12])]), ...belt('#3a2a50', '#e0c8ff')] },
  'moor.armor': { body: { shirt: '#8a7a88', trousers: '#4a424a', cloak: '#8a5a98', lining: '#c8a0d0' }, hood: true, make: () => [...rows('chest', 5, i => [p('chest', 'cap', [-0.42 + i * 0.21, 0.18, 0.18], [0.3, 0.26, 0.3], i % 2 ? '#b080c0' : '#8a5a98', CLOTH)]), ...belt('#4a3a34', '#c8b890')] },
  'moor.lair.prize': { body: { shirt: '#6a5a50', trousers: '#4a3e3a', cloak: '#5a4a68', lining: '#d8d0c8' }, make: () => [...collar('#e8e0d4', 0.42, 1.25), ...pads('#e8e0d4', { size: [0.85, 0.46, 0.85], cls: CLOTH }), ...skirt('#5a4a68', 1.2, CLOTH, 1.05), p('hips', 'block', [0, -1.02, 0], [1.1, 0.16, 0.84], '#e8e0d4', CLOTH), p('head', 'hoop', [0, 0.62, -0.02], [0.8, 0.22, 0.84], '#f0c850')] },
  'gold.armor': { body: { shirt: '#e0b860', trousers: '#8a6a3a', cloak: '#a8843c', lining: '#f0d888' }, make: () => [...rows('chest', 4, i => [p('chest', 'block', [0, -0.68 + i * 0.24, 0], [0.98 - (i % 2) * 0.08, 0.2, 0.62], i % 2 ? '#e8c468' : '#c89c48', WOOD)]), ...hat('#e8c468', '#a83a30', { cls: WOOD }), ...belt('#7a4a28', '#f0e0a0')] },
  'bone.armor': { cloak: false, body: { shirt: '#9a8a70', trousers: '#5a5040' }, make: () => [...scales('#f0e8d0', '#c8bc9c', STONE), ...pads('#f0e8d0', { shape: 'conch', size: [0.9, 0.6, 0.7], cls: STONE }), ...belt('#5a4838', '#f8f0d8')] },
  'bone.lair.prize': { cloak: false, body: { shirt: '#4a4440', trousers: '#3a3430' }, make: () => [...rows('chest', 4, i => [-1, 1].map(k => p('chest', 'rib', [k * 0.06, -0.72 + i * 0.24, 0.12], [0.46, 0.34, 0.9], '#f4ecd8', STONE, [0, k < 0 ? 180 : 0, 0]))), ...rows('chest', 5, i => [p('chest', 'stoneB', [0, -0.75 + i * 0.24, -0.38], [0.3, 0.2, 0.3], '#f4ecd8', STONE)]), ...helm('#f4ecd8', '#c8bc9c', { cls: STONE }), ...both((s, k) => [p(s + 'shoulder', 'cone', [k * 0.2, 0, 0], [0.26, 0.8, 0.26], '#f4ecd8', STONE, [180, 0, k * 40])]), ...greaves('#e0d8c0', STONE)] },
  'spore.armor': { body: { shirt: '#4a6aa8', trousers: '#2c3450', cloak: '#3a5ab0', lining: '#80d8f0' }, make: () => [...hat('#4a78d0', '#80e8ff', { shape: 'cap', high: 0.6, wide: 1.3 }), ...pads('#4a78d0', { cls: CLOTH, size: [0.8, 0.44, 0.8] }), ...rows('chest', 3, i => [p('chest', 'ball', [-0.25 + i * 0.25, -0.35 - (i % 2) * 0.22, 0.33], [0.16, 0.16, 0.1], '#80f0ff', EMISSIVE)]), ...belt('#2c3450', '#80d8f0')] },
  'rust.armor': { body: { shirt: '#a85a30', trousers: '#5a3a28', cloak: '#c8602c', lining: '#f0b040' }, make: () => [...rows('chest', 9, i => [p('chest', 'leafy', [-0.6 + i * 0.15, 0.3, i % 2 ? 0.2 : 0.3], [0.06, 0.55, 0.34], ['#d86a2c', '#f0a838', '#a83a24'][i % 3], CLOTH, [165, 90, (i - 4) * 9])]), ...belt('#4a2a1c', '#f0c060')] },
  'reef.armor': { body: { shirt: '#d87a8a', trousers: '#3a5a70', cloak: '#e08898', lining: '#ffd8d8' }, make: () => [...scales('#ff9aa8', '#f8c8c8'), ...pads('#ffb0b8', { shape: 'cap', rim: '#f8e8d8' }), ...belt('#3a6a78', '#fff0e0'), ...skirt('#d86a80', 0.6)] },
  'reef.lair.prize': { cloak: false, body: { shirt: '#2a5a6a', trousers: '#1c3a4a' }, make: () => [...plateOn('#3a8a98', '#f0e0c0'), ...pads('#3a8a98', { shape: 'conch', size: [1, 0.66, 0.8], cls: STONE }), ...helm('#3a8a98', '#f0e0c0', { crest: '#ff7a80' }), p('chest', 'ball', [0, -0.3, 0.34], [0.26, 0.26, 0.18], '#c8fff0', EMISSIVE), ...greaves('#3a8a98'), ...belt('#1c3a4a', '#f0e0c0')] },
  'hour.armor': { cloak: false, body: { shirt: '#5a4060', trousers: '#2f2638' }, make: () => [...plateOn('#6a4a78', '#f0c860', { cls: CLOTH }), ...skirt('#5a3e68', 1.05), ...hat('#4a3458', '#f0c860', { high: 0.75, wide: 1.2 }), ...both(s => [0, 1, 2].map(i => p(s + 'arm', 'hoop', [0, 0.15 + i * 0.17, 0], [0.42, 0.07, 0.42], '#f0c860'))), p('chest', 'hoop', [0.24, -0.2, 0.3], [0.3, 0.08, 0.3], '#f0c860', METAL, [90, 0, 0])] },
  'quilt.armor': { body: { shirt: '#c85a6a', trousers: '#4a4a78', cloak: '#d86a7a', lining: '#f0d070' }, make: () => [...rows('chest', 4, i => [-0.33, 0, 0.33].map((x, j) => p('chest', 'block', [x, -0.7 + i * 0.25, 0.27], [0.32, 0.24, 0.1], ['#e87a80', '#70a8d8', '#f0d070', '#90c880'][(i * 2 + j) % 4], CLOTH))), ...rows('hips', 6, i => [p('hips', 'block', [-0.4 + i * 0.16, -0.6, 0.3], [0.15, 0.72, 0.08], ['#70a8d8', '#f0d070', '#e87a80'][i % 3], CLOTH)]), ...belt('#4a3a5a', '#fff0d0')] },
  'quilt.lair.prize': { cloak: false, body: { shirt: '#f0e4d0', trousers: '#4a3a4a' }, make: () => [...plateOn('#a83a4a', '#f0d8a0', { cls: CLOTH }), ...rows('chest', 4, i => [-0.38, -0.2, 0.2, 0.38].map((x, j) => p('chest', 'ball', [x, -0.62 + i * 0.22, 0.34], [0.14, 0.14, 0.08], ['#ffe070', '#70d0f0', '#f0f0f0', '#90e080'][(i + j) % 4]))), ...belt('#4a2a34', '#ffe070')] },
  'ink.armor': { cloak: false, body: { shirt: '#4a4a5a', trousers: '#2a2a38' }, make: () => [p('chest', 'block', [0.27, -0.72, 0.24], [0.5, 1.02, 0.16], '#8a3a34', WOOD, [0, 14, 0]), p('chest', 'block', [-0.27, -0.72, 0.24], [0.5, 1.02, 0.16], '#8a3a34', WOOD, [0, -14, 0]), p('chest', 'block', [0, -0.68, 0.2], [0.86, 0.94, 0.1], '#f0e8d8', CLOTH), ...pads('#8a3a34', { shape: 'block', size: [0.66, 0.22, 0.74], cls: WOOD, rim: '#f0e8d8' }), ...belt('#2a2a38', '#d8b060')] },
  'ink.lair2.prize': { cloak: false, body: { shirt: '#3a2a24', trousers: '#241c1c' }, make: () => [...plateOn('#5a3424', '#e0b860', { cls: WOOD }), ...rows('chest', 5, i => [p('chest', 'block', [0, -0.68 + i * 0.22, -0.33], [0.5, 0.1, 0.12], '#e0b860')]), ...collar('#5a3424', 0.42, 0.9, WOOD), ...pads('#5a3424', { cls: WOOD, rim: '#e0b860' }), ...skirt('#4a2a1e', 0.85, WOOD), ...belt('#241c1c', '#e0b860')] },
  'feast.armor': { cloak: false, body: { shirt: '#8a8a94', trousers: '#4a4048' }, make: () => [...plateOn('#c8ccd8', '#f0f0f8'), ...pads('#d8dce8', { shape: 'bell', size: [0.7, 0.5, 0.7] }), ...helm('#c8ccd8', '#f0f0f8', { shape: 'bell' }), p('head', 'ball', [0, 0.95, -0.02], [0.2, 0.2, 0.2], '#f0f0f8'), ...bracers('#c8ccd8'), ...belt('#8a3a34', '#f0f0f8')] },
  'feast.lair.prize': { cloak: false, body: { shirt: '#f0e8e0', trousers: '#4a3a3a' }, make: () => [p('chest', 'block', [0, -0.75, 0.28], [0.84, 1.1, 0.12], '#c83a34'), p('hips', 'block', [0, -0.85, 0.33], [1, 1.05, 0.12], '#c83a34'), ...rows('chest', 3, i => [p('chest', 'ball', [-0.25 + i * 0.25, -0.2 - (i % 2) * 0.3, 0.36], [0.13, 0.13, 0.06], '#fff0e0')]), p('head', 'tube', [0, 0.5, -0.02], [0.74, 0.5, 0.76], '#f8f4ee', CLOTH), p('head', 'cap', [0, 0.92, -0.02], [1.05, 0.5, 1.05], '#f8f4ee', CLOTH), ...belt('#f8f4ee', '#3a2a2a')] },
  'court.coat': { body: { shirt: '#e8dcc8', trousers: '#3a3048', cloak: '#8a2f5a', lining: '#ffd890', clasp: '#fff0b0' }, make: () => [...skirt('#7a2850', 1.2, CLOTH, 1.05), ...collar('#ffd890', 0.5, 1.02), ...pads('#8a2f5a', { cls: CLOTH, rim: '#ffd890' }), ...buttons('#ffe8a0', 4), ...hat('#5a1e40', '#ffd890', { high: 0.55, wide: 1.5 }), ...belt('#3a1a30', '#ffe8a0')] },
  'oeuvre.habit': { body: { shirt: '#c8543c', trousers: '#3a4a78', cloak: '#3f7a52', lining: '#ffd880', clasp: '#fff0c0' }, make: () => [...skirt('#4a6ab0', 1.05, CLOTH, 1.05), ...rows('chest', 4, i => [-0.33, 0, 0.33].map((x, j) => p('chest', 'block', [x, -0.7 + i * 0.25, 0.28], [0.3, 0.23, 0.1], ['#e8b040', '#4a8ad0', '#d8503c', '#5aa860', '#a878d8'][(i * 3 + j) % 5], CLOTH))), ...pads('#e8b850', { cls: CLOTH, rim: '#fff0c0' }), ...collar('#fff0c0', 0.46, 1), ...bracers('#5aa860', CLOTH), ...belt('#5a3420', '#ffe080')] },
  'court.mail': { cloak: false, body: { shirt: '#2a2838', trousers: '#1c1a28' }, make: () => [...plateOn('#4a4a68', '#b0a0ff'), ...pads('#4a4a68', { rim: '#b0a0ff', size: [0.85, 0.6, 0.85] }), ...helm('#4a4a68', '#b0a0ff', { crest: '#8a6af0' }), ...greaves('#4a4a68'), ...bracers('#4a4a68'), ...skirt('#3a3850', 0.7, METAL), p('chest', 'crystal', [0, -0.45, 0.32], [0.3, 0.55, 0.16], '#c8b8ff', EMISSIVE), ...belt('#1c1a28', '#b0a0ff')] },
};
export const ARMOUR_LOOKS = ARMOURS;

// --- Rings and charms -------------------------------------------------------------
// A ring is a band and a stone on the glove; a charm hangs from the belt, or the neck.
const RINGS = {
  ronce: ['#6a9a3a', '#3a5a20', 'cone'], fondeur: ['#ff8a30', '#8a4a28'], cachet: ['#d83a3a', '#a8842c', 'tube'], chaine: ['#a8aab4', '#6a6c78', 'hoop'], ecuyer: ['#c8d0dc', '#5a78b0'], dent: ['#fff4e0', '#c84a3a', 'cone'],
  mousse: ['#7ad070', '#4a7a40', 'cap'], perle: ['#f4e8ff', '#c0b0d8'], de: ['#d8dce8', '#8a8c9a', 'bell'], signet: ['#c85a4a', '#e0c060', 'block'], rond: ['#f0f0f8', '#c8a050', 'hoop'], etain: ['#b8bcc8', '#8a8e9a', 'block'],
  mineur: ['#ffe070', '#5a5048', 'crystal'], usurier: ['#ffd030', '#8a6a20', 'tube'], pecheur: ['#50b8e0', '#c8b080', 'hook'], secret: ['#a070e0', '#3a2a5a', 'crystal'], gland: ['#b07a3a', '#6a8a34', 'ball'], scorie: ['#ff5020', '#3a2c30', 'rockA'],
  the: ['#f8f8ff', '#4a80c8', 'hoop'], vide: ['#241838', '#b080ff'], affame: ['#c02848', '#4a1420', 'shard'], jumeau: ['#70e0c0', '#e07090', 'crystal'], passeur: ['#80a8ff', '#d8d8e8', 'leafy'],
  verrier: ['#ffc060', '#f0e0b0', 'cone'], bourgeon: ['#90e070', '#b8d8f0', 'bell'], alveole: ['#ffc030', '#a87020', 'tube'], souffleur: ['#c0a0ff', '#4a3a70', 'cap'], gerbe: ['#f0d060', '#c89a40', 'block'],
  'oeuvre.anneau': ['#fff0a0', '#e84a5a', 'crystal'], feuille: ['#f07030', '#7a4a28', 'leafy'], remontoir: ['#a080e0', '#c8ccd8', 'moon'],
};
const GLOWING = new Set(['fondeur', 'scorie', 'vide', 'perle', 'secret', 'jumeau', 'passeur', 'mineur', 'oeuvre.anneau', 'affame', 'mousse']);
export const ringPieces = (id, hand) => { const [stone, band, shape = 'ball'] = RINGS[id]; return [p(hand + 'hand', 'hoop', [0, 0.02, 0], [0.56, 0.2, 0.56], band), p(hand + 'hand', shape, [hand === 'r' ? -0.24 : 0.24, 0.05, 0.16], [0.4, 0.4, 0.4], stone, GLOWING.has(id) ? EMISSIVE : METAL)]; };

// Worn in front, a little larger than life: it has to be told from another at a glance.
const BIG = 1.9;
const hang = (...pieces) => pieces.map(([shape, at, size, color, cls = METAL, turn]) => p('hips', shape, [0.4 + at[0] * BIG, -0.3 + at[1] * BIG, 0.52 + at[2] * BIG], size.map(v => v * BIG), color, cls, turn));
const string = color => ['tube', [0, 0.1, 0], [0.05, 0.36, 0.05], color, CLOTH];
const CHARMS = {
  plume: () => hang(string('#8a6a48'), ['leafy', [0, -0.5, 0], [0.06, 0.7, 0.26], '#f0f0ff', CLOTH]),
  oeuf: () => hang(string('#6a5a48'), ['ball', [0, -0.28, 0], [0.34, 0.44, 0.34], '#a8a498', STONE]),
  boucle: () => hang(['hoop', [0, -0.2, 0], [0.4, 0.1, 0.4], '#e0c060', METAL, [90, 0, 0]], ['block', [0, -0.18, 0], [0.05, 0.36, 0.06], '#e0c060']),
  grelot: () => hang(string('#c83a3a'), ['ball', [0, -0.24, 0], [0.36, 0.34, 0.36], '#f0c040'], ['block', [0, -0.2, 0], [0.38, 0.05, 0.1], '#6a4a18']),
  miel: () => hang(string('#8a6a30'), ['crystal', [0, -0.32, 0], [0.3, 0.5, 0.3], '#ffb030', EMISSIVE]),
  marquepage: () => hang(['block', [0, -0.62, 0], [0.18, 0.9, 0.04], '#c03a4a', CLOTH], ['cone', [0, -0.62, 0], [0.2, 0.2, 0.05], '#e8e8f0', METAL, [180, 0, 0]]),
  poids: () => hang(string('#6a6a78'), ['tube', [0, -0.3, 0], [0.4, 0.4, 0.4], '#8a8a98'], ['hoop', [0, 0.1, 0], [0.18, 0.08, 0.18], '#8a8a98']),
  graine: () => hang(string('#6a8a3a'), ['ball', [0, -0.2, 0], [0.24, 0.3, 0.24], '#c89a50', WOOD], ['leafy', [0, 0.06, 0], [0.05, 0.3, 0.18], '#80d850', EMISSIVE]),
  montre: () => hang(['tube', [0, 0, 0], [0.04, 0.4, 0.04], '#f0d070'], ['tube', [0, -0.2, 0.04], [0.42, 0.08, 0.42], '#f0d070', METAL, [90, 0, 0]], ['disc', [0, -0.2, 0.13], [0.34, 1, 0.34], '#fff8e0', EMISSIVE, [90, 0, 0]]),
  bouton: () => hang(['tube', [0, -0.15, 0.04], [0.46, 0.07, 0.46], '#e86a90', METAL, [90, 0, 0]], ['ball', [0.07, -0.18, 0.12], [0.08, 0.08, 0.05], '#5a2438'], ['ball', [-0.07, -0.18, 0.12], [0.08, 0.08, 0.05], '#5a2438']),
  buvard: () => hang(['block', [0, -0.45, 0], [0.36, 0.5, 0.06], '#e8a8b8', CLOTH], ['ball', [0.05, -0.3, 0.05], [0.14, 0.12, 0.05], '#3a3a7a']),
  saliere: () => hang(string('#6a6a6a'), ['pillar', [0, -0.35, 0], [0.26, 0.42, 0.26], '#3a3844', CRYSTAL], ['ball', [0, 0.02, 0], [0.22, 0.16, 0.22], '#d0d0dc']),
  medaille: () => hang(['block', [0, -0.12, 0], [0.18, 0.36, 0.04], '#4a6ac8', CLOTH], ['tube', [0, -0.34, 0.03], [0.34, 0.06, 0.34], '#f0c850', METAL, [90, 0, 0]]),
  mitaine: () => hang(['stoneB', [0, -0.42, 0], [0.34, 0.5, 0.2], '#d84a4a', CLOTH], ['block', [0, 0, 0], [0.36, 0.12, 0.24], '#f8f0e8', CLOTH]),
  epi: () => hang(['tube', [0, -0.6, 0], [0.05, 0.7, 0.05], '#c8a040', WOOD], ['leafy', [0, -0.75, 0], [0.18, 0.55, 0.24], '#f0c850', WOOD]),
  filtre: () => hang(['cone', [0, 0.05, 0], [0.4, 0.55, 0.4], '#f0ead8', CLOTH, [180, 0, 0]], ['hoop', [0, 0.02, 0], [0.42, 0.07, 0.42], '#8a6a48', WOOD]),
  epingle: () => hang(['tube', [-0.06, -0.55, 0], [0.05, 0.65, 0.05], '#e0e4f0'], ['tube', [0.08, -0.55, 0], [0.05, 0.65, 0.05], '#e0e4f0'], ['ball', [0, 0.05, 0], [0.24, 0.18, 0.1], '#f080a8'], ['hoop', [0, -0.58, 0], [0.18, 0.05, 0.06], '#e0e4f0', METAL, [90, 0, 0]]),
  plumier: () => hang(['block', [0, -0.6, 0], [0.2, 0.7, 0.2], '#a0683a', WOOD], ['block', [0, 0.06, 0], [0.24, 0.08, 0.24], '#f0c860']),
  bavoir: () => hang(['cap', [0, -0.05, 0.02], [0.5, 0.5, 0.1], '#fff8f0', CLOTH, [180, 0, 0]], ['ball', [0.04, -0.3, 0.08], [0.13, 0.13, 0.04], '#e04848']),
  nageoire: () => hang(['leafy', [0, 0.05, 0], [0.06, 0.6, 0.46], '#60c8c0', CRYSTAL, [175, 90, 0]]),
  glacon: () => hang(string('#8aa8d0'), ['block', [0, -0.35, 0], [0.32, 0.4, 0.3], '#c8f0ff', CRYSTAL]),
  boussole: () => hang(['tube', [0, -0.15, 0.03], [0.42, 0.1, 0.42], '#b88448', METAL, [90, 0, 0]], ['block', [0, -0.28, 0.14], [0.07, 0.28, 0.03], '#ff4040', EMISSIVE, [0, 0, 35]]),
  parapluie: () => hang(['tube', [0, -0.4, 0], [0.08, 0.6, 0.08], '#6a4024', WOOD], ['hook', [0, -0.42, 0.13], [0.09, 0.17, 0.17], '#6a4024', WOOD, [180, 0, 0]]),
  etiquette: () => hang(string('#c8b890'), ['block', [0, -0.42, 0], [0.42, 0.28, 0.04], '#f8f0d8', CLOTH, [0, 0, 14]]),
  epoussette: () => hang(['tube', [0, -0.15, 0], [0.07, 0.4, 0.07], '#4a3060', WOOD], ['cap', [0, -0.1, 0], [0.4, 0.55, 0.4], '#c8a0e8', CLOTH, [180, 0, 0]]),
  chaussette: () => hang(['block', [0, -0.42, 0], [0.18, 0.5, 0.18], '#f0d060', CLOTH], ['block', [0, -0.5, 0.1], [0.18, 0.16, 0.34], '#60a0e0', CLOTH], ['block', [0, 0, 0], [0.2, 0.1, 0.2], '#60a0e0', CLOTH]),
  gauche: () => hang(['stoneA', [0, -0.35, 0], [0.26, 0.34, 0.14], '#a8b8a0', CLOTH], ...[0, 1, 2].map(i => ['tube', [-0.09 + i * 0.09, -0.6, 0], [0.07, 0.3, 0.08], '#a8b8a0', CLOTH])),
  oeil: () => hang(string('#6a2a3a'), ['ball', [0, -0.26, 0], [0.38, 0.36, 0.38], '#fff8f0', EMISSIVE], ['ball', [0, -0.16, 0.16], [0.17, 0.17, 0.08], '#8a1830']),
  bougie: () => hang(['tube', [0, -0.45, 0], [0.18, 0.45, 0.18], '#241c2c', CLOTH], ['flame', [0, 0, 0], [0.16, 0.32, 0.16], '#c070ff', EMISSIVE]),
  battant: () => hang(['tube', [0, -0.35, 0], [0.07, 0.55, 0.07], '#7a5a40', WOOD], ['ball', [0, -0.6, 0], [0.34, 0.34, 0.34], '#e0a848'], ['hoop', [0, 0.12, 0], [0.2, 0.08, 0.2], '#c88448']),
  parjure: () => hang(['block', [0, -0.42, 0], [0.42, 0.5, 0.05], '#f0e4c8', CLOTH], ['cone', [0, 0.06, 0.04], [0.4, 0.3, 0.05], '#d8c8a8', CLOTH, [180, 0, 0]], ['ball', [0, -0.26, 0.08], [0.15, 0.13, 0.06], '#d03030']),
  bouillotte: () => hang(['ball', [0, -0.55, 0], [0.46, 0.56, 0.24], '#d84848', CLOTH], ['tube', [0, -0.02, 0], [0.16, 0.16, 0.16], '#f0c860'], ['block', [0, -0.3, 0.12], [0.2, 0.18, 0.03], '#ffd8c8', EMISSIVE]),
  osselet: () => hang(['tube', [0, -0.45, 0], [0.13, 0.42, 0.13], '#f0e8d0', STONE], ...[[-1, -0.5], [1, -0.5], [-1, -0.05], [1, -0.05]].map(([x, y]) => ['ball', [x * 0.08, y, 0], [0.18, 0.18, 0.18], '#fff8e8', STONE])),
  coquillage: () => hang(string('#8ab8c8'), ['conch', [0, -0.42, 0], [0.44, 0.46, 0.36], '#ffb8c8', STONE], ['ball', [0.05, -0.28, 0.14], [0.12, 0.12, 0.08], '#50d0d0', EMISSIVE]),
  'oeuvre.fiole': () => hang(['ball', [0, -0.56, 0], [0.5, 0.5, 0.42], '#c8f0ff', CRYSTAL], ['ball', [0, -0.52, 0.06], [0.34, 0.3, 0.34], '#9a60f0', EMISSIVE], ['tube', [0, -0.08, 0], [0.16, 0.3, 0.16], '#c8f0ff', CRYSTAL], ['tube', [0, 0.16, 0], [0.2, 0.12, 0.2], '#8a5a34', WOOD]),
  craie: () => hang(string('#c8c0b8'), ['shard', [0, -0.42, 0], [0.18, 0.5, 0.36], '#fffaf0', STONE, [0, 90, 0]]),
};
export const LOOKED = { weapon: ARMS, armor: ARMOURS, ring: RINGS, charm: CHARMS };

// The colours of a way: a scarf over whatever is worn, and its sign on the hip.
const signed = (cloth, edge, sign) => () => [p('chest', 'tube', [0, 0.2, 0], [1.02, 0.34, 0.9], cloth, CLOTH), p('chest', 'block', [0.2, -0.6, 0.46], [0.3, 0.86, 0.08], cloth, CLOTH, [0, 0, 5]), p('chest', 'block', [0.24, -0.72, 0.47], [0.32, 0.16, 0.09], edge, CLOTH, [0, 0, 5]), p('chest', 'block', [-0.12, -0.3, -0.62], [0.3, 0.6, 0.08], cloth, CLOTH, [-8, 0, -6]), ...sign.map(([shape, at, size, color, cls = METAL, turn]) => p('hips', shape, [-0.46 + at[0], -0.12 + at[1], 0.16 + at[2]], size, color, cls, turn))];
export const SIGNS = {
  braisier: signed('#e0562a', '#ffd060', [['tube', [0, -0.35, 0], [0.26, 0.34, 0.26], '#4a3a34'], ['flame', [0, -0.28, 0.02], [0.2, 0.34, 0.2], '#ff9a30', EMISSIVE]]),
  passeur: signed('#2f86c8', '#d8f4ff', [['tube', [0, -0.35, 0], [0.24, 0.36, 0.24], '#5ac8f0', CRYSTAL], ['ball', [0, 0.02, 0], [0.15, 0.12, 0.15], '#a87848', WOOD]]),
  carrier: signed('#a8763a', '#f0d8a0', [['tube', [0, -0.5, 0], [0.09, 0.6, 0.09], '#7a5430', WOOD], ['block', [0, 0.02, 0], [0.16, 0.18, 0.44], '#c0c4cc']]),
  courlis: signed('#7fe0c8', '#ffffff', [['leafy', [0, -0.55, 0], [0.05, 0.7, 0.2], '#ffffff', CLOTH, [0, 0, 8]], ['leafy', [0.1, -0.5, 0], [0.05, 0.6, 0.18], '#8ae8d0', CLOTH, [0, 0, -14]]]),
  ronceur: signed('#b8283c', '#5a8a34', [['hoop', [0, -0.25, 0], [0.42, 0.12, 0.42], '#5a8a34', WOOD, [90, 0, 0]], ['cone', [0.14, -0.1, 0.06], [0.1, 0.24, 0.1], '#e84050', METAL, [0, 0, -50]], ['cone', [-0.14, -0.3, 0.06], [0.1, 0.24, 0.1], '#e84050', METAL, [0, 0, 120]]]),
  horloger: signed('#8a62d0', '#f0d070', [['tube', [0, -0.24, 0.04], [0.42, 0.09, 0.42], '#f0d070', METAL, [90, 0, 0]], ['block', [0, -0.24, 0.15], [0.05, 0.2, 0.03], '#3a2450']]),
};

// --- Whole sets -------------------------------------------------------------------
// A crest that rises behind the shoulders, a light on the chest, another at each wrist:
// told from afar that nothing is missing, and which set it is.
const PLATES = new Set(['leafy', 'blade', 'sabre', 'shard', 'scythe', 'hook', 'moon', 'bowlimb']);
const GROW = 1.4;
const crest = ({ shape, n = 5, arc = 62, long = 1.5, wide = 0.42, thick = 0.14, from = 0.55, small = 1, colors: [a, b = a], cls = EMISSIVE, more = [] }) => [
  ...Array.from({ length: n }, (_, i) => {
    const k = n > 1 ? i / (n - 1) * 2 - 1 : 0, turn = k * arc, t = turn * Math.PI / 180, size = GROW * long * (1 - Math.abs(k) * (1 - small)), far = from * 1.3;
    return p('chest', shape, [Math.sin(t) * far, Math.cos(t) * far + 0.1, -0.62 - Math.abs(k) * 0.05], PLATES.has(shape) ? [thick, size, wide * 1.25] : [wide * 1.25, size, thick], i % 2 ? b : a, cls, [0, PLATES.has(shape) ? 90 : 0, -turn]);
  }),
  p('chest', 'ball', [0, -0.34, 0.42], [0.24, 0.24, 0.14], a, EMISSIVE),
  ...both(s => [p(s + 'arm', 'hoop', [0, 0.12, 0], [0.5, 0.12, 0.5], b, EMISSIVE)]), ...more];
const ringBehind = (color, r, thick = 0.12, y = 0.75) => p('chest', 'hoop', [0, y, -0.72], [r, thick, r], color, EMISSIVE, [90, 0, 0]);
export const CRESTS = {
  valombre: () => crest({ shape: 'flame', n: 3, arc: 34, long: 1.5, wide: 0.5, thick: 0.4, small: 0.7, colors: ['#ff9a38', '#ffd070'] }),
  fen: () => crest({ shape: 'tube', n: 7, arc: 58, long: 1.6, wide: 0.1, small: 0.7, colors: ['#7ac8c0', '#a8c860'], more: [p('chest', 'ball', [0, 2.95, -0.62], [0.3, 0.6, 0.3], '#a8c860')] }),
  peaks: () => crest({ shape: 'bell', n: 3, arc: 58, long: 0.95, wide: 0.75, thick: 0.6, from: 0.85, small: 0.75, colors: ['#ffc860', '#e08a40'] }),
  coast: () => crest({ shape: 'tube', n: 9, arc: 84, long: 0.8, wide: 0.09, thick: 0.08, from: 1.25, small: 0.75, colors: ['#ffe8a0', '#5aa0d8'], more: [ringBehind('#ffe8a0', 2.3)] }),
  dunes: () => crest({ shape: 'shard', n: 5, arc: 70, long: 1.4, wide: 0.5, small: 0.75, colors: ['#ffe0a0', '#ff9a50'] }),
  frost: () => crest({ shape: 'leafy', n: 2, arc: 30, long: 1.9, wide: 0.75, colors: ['#a0f0a0', '#c8f0ff'] }),
  wild: () => crest({ shape: 'tube', n: 4, arc: 48, long: 1.8, wide: 0.12, thick: 0.12, small: 0.8, colors: ['#8ad050', '#c89a50'], more: [-1, 1].flatMap(k => [p('chest', 'tube', [k * 1.3, 1.35, -0.62], [0.14, 1.1, 0.14], '#c89a50', EMISSIVE, [0, 0, k * 10]), p('chest', 'leafy', [k * 0.6, 2.5, -0.62], [0.1, 0.9, 0.6], '#8ad050', EMISSIVE, [0, 90, -k * 20])]) }),
  ash: () => crest({ shape: 'shard', n: 4, arc: 50, long: 1.7, wide: 0.42, small: 0.55, colors: ['#ff5a28', '#ffb040'] }),
  veil: () => crest({ shape: 'leafy', n: 7, arc: 82, long: 1.45, wide: 0.34, small: 0.8, colors: ['#e0d0ff', '#a078f0'] }),
  moor: () => crest({ shape: 'cone', n: 5, arc: 44, long: 0.95, wide: 0.3, thick: 0.3, from: 1.15, small: 0.7, colors: ['#e8c0ff', '#b070d0'], more: [ringBehind('#e8c0ff', 2.2, 0.2, 0.75)] }),
  gold: () => crest({ shape: 'leafy', n: 7, arc: 74, long: 1.85, wide: 0.3, small: 0.7, colors: ['#ffe070', '#e0a030'] }),
  bone: () => crest({ shape: 'rib', n: 6, arc: 76, long: 1.3, wide: 0.9, thick: 0.3, small: 0.8, colors: ['#fff4d8', '#e8d0a0'] }),
  spore: () => crest({ shape: 'cap', n: 3, arc: 52, long: 0.7, wide: 0.95, thick: 0.6, from: 1.1, small: 0.8, colors: ['#40d0ff', '#e070ff'], more: [p('chest', 'tube', [0, 0.1, -0.62], [0.14, 1.6, 0.14], '#a0e8ff', EMISSIVE)] }),
  rust: () => crest({ shape: 'leafy', n: 5, arc: 88, long: 1.35, wide: 0.72, small: 0.9, colors: ['#ff7a30', '#ffc040'] }),
  reef: () => crest({ shape: 'cone', n: 7, arc: 74, long: 1.25, wide: 0.24, thick: 0.24, small: 0.75, colors: ['#ff90b0', '#60e0e0'] }),
  hour: () => crest({ shape: 'block', n: 12, arc: 165, long: 0.3, wide: 0.14, thick: 0.1, from: 1.02, colors: ['#ffe080', '#c8a0ff'], more: [ringBehind('#ffe080', 3.5, 0.14, 0.1), p('chest', 'blade', [0, 0.6, -0.7], [0.08, 1.35, 0.26], '#fff8d8', EMISSIVE, [0, 90, 0])] }),
  quilt: () => crest({ shape: 'tube', n: 3, arc: 32, long: 2, wide: 0.08, thick: 0.08, from: 0.4, small: 0.9, colors: ['#f0f4ff', '#ff90b0'], more: [-1, 0, 1].map(k => p('chest', 'ball', [k * 1.75, 3.35 - Math.abs(k) * 0.72, -0.62], [0.46, 0.46, 0.24], ['#ff90b0', '#ffe080', '#80c0ff'][k + 1], EMISSIVE)) }),
  ink: () => crest({ shape: 'block', n: 5, arc: 46, long: 1.4, wide: 0.5, thick: 0.05, small: 0.85, colors: ['#fff0d0', '#e0604a'] }),
  feast: () => crest({ shape: 'tube', n: 4, arc: 26, long: 1.7, wide: 0.12, thick: 0.12, from: 0.75, colors: ['#ffffff', '#ffffff'], more: [ringBehind('#ff8a50', 2.4, 0.2, 0.75)] }),
  visite: () => crest({ shape: 'crystal', n: 5, arc: 62, long: 1.25, wide: 0.4, thick: 0.3, from: 1.1, small: 0.6, colors: ['#fff0b0', '#ff6a80'], more: [ringBehind('#ffd860', 2.5, 0.14, 0.7)] }),
  minuit: () => crest({ shape: 'moon', n: 1, long: 1.5, wide: 1.5, from: 0.95, colors: ['#c8b0ff', '#8a70ff'], more: [[-1.4, 1.2], [1.5, 1.7], [1.25, 0.6], [-1.2, 2.4]].map(([x, y]) => p('chest', 'crystal', [x, y, -0.62], [0.2, 0.34, 0.16], '#f0e8ff', EMISSIVE)) }),
  veilleurs: () => crest({ shape: 'flame', n: 6, arc: 95, long: 0.6, wide: 0.3, thick: 0.26, from: 1.05, colors: ['#ff9a40', '#70d0ff'] }),
  // Four threads, and at the end of each the stone of a trade.
  oeuvre: () => crest({ shape: 'tube', n: 4, arc: 66, long: 1.1, wide: 0.09, thick: 0.09, from: 0.9, colors: ['#ffe8b0', '#fff4d8'], more: [['#ff9a50', -2.56, 1.24], ['#e85a88', -1.05, 2.7], ['#ffd850', 1.05, 2.7], ['#a878ff', 2.56, 1.24]].map(([color, x, y]) => p('chest', 'crystal', [x, y - 0.35, -0.66], [0.55, 0.85, 0.4], color, EMISSIVE)) }),
  dessous: () => crest({ shape: 'hook', n: 4, arc: 70, long: 1, wide: 1, from: 0.75, colors: ['#b060ff', '#ff4060'] }),
};

// The part of a game that can be seen: what is worn, and nothing else.
export const outfitOf = game => ({ way: game.path?.id || null, weapon: game.player.weapon, armor: game.player.armor, rings: game.worn?.rings || [], charm: game.worn?.charm || null });
const setOn = o => wholeSet([o.weapon, o.armor, ...o.rings, o.charm])?.id;
export const outfitKey = o => [o.way || '', o.weapon, o.armor, ...o.rings, '/', o.charm || ''].join('|');
export function outfitPieces({ way, weapon, armor, rings, charm }) {
  return [...(SIGNS[way]?.() || []), ...(ARMS[weapon]?.[1]() || []), ...(ARMOURS[armor]?.make() || []), ...rings.slice(0, 2).flatMap((id, i) => (RINGS[id] ? ringPieces(id, i ? 'l' : 'r') : [])), ...(charm && CHARMS[charm] ? CHARMS[charm]() : []), ...(CRESTS[setOn({ weapon, armor, rings, charm })]?.() || [])];
}
/** The model that carries the whole outfit, baked once. */
export const outfitModel = (library, outfit) => (library.rig ? dressed(library, outfitKey(outfit), () => outfitPieces(outfit), HOLD_OF(outfit.weapon) === 'bow' ? 'blade' : HOLD_OF(outfit.weapon)) : null);
