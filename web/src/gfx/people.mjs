// What tells one person from another at a dozen characters tall: hair, beards, hats,
// skirts, aprons, what they carry. Each is one more model on the skeleton of the figure,
// coloured by its palette, so any of them goes with any colours. Baked the first time
// somebody wears it.
import { bake } from './wardrobe.mjs';

const HAIR = 1, LEATHER = 2, SHIRT = 3, TROUSERS = 4, CLOAK = 5, LINING = 6, CLASP = 7;
export const INK = 10; // a tag of its own: the colour of the piece, whatever the palette
const p = (on, shape, at, size, tag, turn, color = '#ffffff') => ({ on, shape, at, size, cls: tag, turn, color });
const mane = (size = [0.86, 0.5, 0.92], at = [0, 0.44, -0.07]) => p('head', 'helm', at, size, HAIR);

const EXTRAS = {
  // Two eyes, larger than they are: the real ones are lost below a character.
  eyes: () => [-1, 1].map(s => p('head', 'block', [s * 0.155, 0.32, 0.31], [0.14, 0.17, 0.09], INK, [0, 0, 0], '#1c1420')),
  // Hair
  long: () => [mane(), p('head', 'block', [0, -0.42, -0.36], [0.74, 0.95, 0.24], HAIR), p('head', 'block', [0.36, -0.2, -0.12], [0.14, 0.75, 0.34], HAIR), p('head', 'block', [-0.36, -0.2, -0.12], [0.14, 0.75, 0.34], HAIR)],
  bun: () => [mane(), p('head', 'ball', [0, 0.72, -0.42], [0.46, 0.46, 0.46], HAIR)],
  curls: () => [p('head', 'ball', [0, 0.3, -0.12], [1.08, 0.82, 1], HAIR), p('head', 'ball', [0.34, 0.12, -0.2], [0.42, 0.42, 0.5], HAIR), p('head', 'ball', [-0.34, 0.12, -0.2], [0.42, 0.42, 0.5], HAIR)],
  tail: () => [mane(), p('head', 'ball', [0, 0.5, -0.5], [0.3, 0.3, 0.3], CLASP), p('head', 'cone', [0, 0.6, -0.55], [0.34, 1.2, 0.34], HAIR, [168, 0, 0])],
  plaits: () => [mane(), ...[-1, 1].flatMap(s => [p('head', 'tube', [s * 0.36, -0.55, 0.06], [0.2, 0.95, 0.2], HAIR), p('head', 'ball', [s * 0.36, -0.66, 0.06], [0.24, 0.2, 0.24], CLASP)])],
  // Beards
  beard: () => [p('head', 'block', [0, -0.12, 0.24], [0.52, 0.34, 0.26], HAIR)],
  greatbeard: () => [p('head', 'block', [0, -0.12, 0.24], [0.6, 0.34, 0.28], HAIR), p('head', 'cone', [0, 0.02, 0.28], [0.52, 0.85, 0.26], HAIR, [180, 0, 0])],
  // On the head
  hat: () => [p('head', 'brim', [0, 0.55, -0.04], [1.4, 0.6, 1.4], CLOAK), p('head', 'tube', [0, 0.58, -0.04], [0.76, 0.4, 0.8], CLOAK), p('head', 'tube', [0, 0.59, -0.04], [0.8, 0.12, 0.84], CLASP)],
  straw: () => [p('head', 'brim', [0, 0.55, -0.04], [1.75, 0.7, 1.75], CLASP), p('head', 'cap', [0, 0.52, -0.04], [0.92, 0.42, 0.92], CLASP), p('head', 'tube', [0, 0.6, -0.04], [0.86, 0.1, 0.88], LEATHER)],
  kerchief: () => [p('head', 'helm', [0, 0.42, -0.08], [0.92, 0.56, 0.98], LINING), p('head', 'leafy', [0, 0.5, -0.45], [0.36, 0.7, 0.12], LINING, [160, 0, 0])],
  cap: () => [p('head', 'cap', [0, 0.5, -0.1], [1.06, 0.44, 1.1], CLOAK), p('head', 'block', [0, 0.52, 0.42], [0.6, 0.08, 0.3], LEATHER)],
  // On the body
  gown: () => [p('hips', 'gown', [0, -2.02, 0.04], [1.7, 2.35, 1.5], CLOAK), p('hips', 'tube', [0, 0.16, 0.02], [0.92, 0.16, 0.76], CLASP)],
  skirt: () => [p('hips', 'gown', [0, -1.35, 0.04], [1.5, 1.65, 1.3], LINING), p('hips', 'tube', [0, 0.16, 0.02], [0.92, 0.16, 0.76], LEATHER)],
  apron: () => [p('hips', 'block', [0, -1.0, 0.36], [0.78, 1.15, 0.08], LINING), p('chest', 'block', [0, -0.78, 0.33], [0.62, 0.72, 0.08], LINING), p('hips', 'tube', [0, 0.1, 0], [0.94, 0.12, 0.76], LEATHER)],
  leatherapron: () => [p('hips', 'block', [0, -1.15, 0.36], [0.86, 1.3, 0.08], LEATHER), p('chest', 'block', [0, -0.78, 0.33], [0.7, 0.86, 0.08], LEATHER)],
  belly: () => [p('chest', 'ball', [0, -1.3, 0.1], [1.12, 1.1, 1.02], SHIRT), p('hips', 'tube', [0, 0.02, 0.02], [1, 0.16, 0.9], LEATHER)],
  satchel: () => [p('hips', 'block', [0.54, -0.42, 0.1], [0.24, 0.5, 0.56], LEATHER), p('hips', 'block', [0.67, -0.12, 0.1], [0.04, 0.2, 0.5], CLASP), p('chest', 'block', [0, -0.75, 0.33], [0.12, 1.35, 0.06], LEATHER, [0, 0, -34])],
  basket: () => [p('chest', 'tube', [0, -0.95, -0.56], [0.86, 1, 0.66], LEATHER), p('chest', 'ball', [0.12, -0.05, -0.56], [0.5, 0.4, 0.5], LINING), p('chest', 'ball', [-0.16, -0.08, -0.52], [0.44, 0.4, 0.44], CLASP)],
  shawl: () => [p('chest', 'gown', [0, -0.55, -0.02], [1.75, 0.95, 1.25], LINING), p('chest', 'ball', [0, 0, 0.4], [0.2, 0.2, 0.16], CLASP)],
  staff: () => [p('grip', 'tube', [0, -1.7, 0], [0.13, 3.7, 0.13], LEATHER), p('grip', 'ball', [0, 1.9, 0], [0.34, 0.36, 0.34], CLASP)],
  hammer: () => [p('grip', 'tube', [0, -0.4, 0], [0.13, 1.5, 0.13], LEATHER), p('grip', 'block', [0, 1, 0], [0.34, 0.36, 0.74], TROUSERS)],
};
// What makes a stranger of a figure: worn by the hostile ones, in colours of its own.
const LIT = 29; // shines, in the colour of the clasp
const q = (on, shape, at, size, color, turn) => p(on, shape, at, size, INK, turn, color);
const sides = make => [-1, 1].flatMap(s => make(s, s > 0 ? 'l' : 'r'));
const claws = color => ['r', 'l'].flatMap(s => [-1, 0, 1].map(k => q(s + 'hand', 'cone', [k * 0.1, 0.42, 0.06], [0.1, 0.36, 0.1], color, [0, 0, k * -10])));
const leaves = (color, other) => sides((s, l) => [0, 1, 2].map(i => q(l + 'shoulder', 'leafy', [s * 0.12, 0.05 - i * 0.05, 0.1 - i * 0.12], [0.1, 0.55, 0.34], i % 2 ? other : color, [0, 0, -s * (35 + i * 25)])));
export const STRANGE = {
  lit: () => sides(s => [p('head', 'block', [s * 0.155, 0.31, 0.33], [0.17, 0.13, 0.1], LIT)]),
  claws: () => claws('#e8dcc0'),
  weed: () => [mane([0.88, 0.5, 0.94]), ...[-0.34, -0.12, 0.14, 0.36].flatMap((x, i) => [q('head', 'leafy', [x, 0.6, i % 2 ? 0.36 : -0.3], [0.2, 1.1 + (i % 2) * 0.35, 0.09], i % 2 ? '#4a8a4a' : '#2f6a4a', [180, 0, x * 20])]), ...leaves('#3f7a4a', '#6a9a50'), q('hips', 'leafy', [0.3, 0.1, 0.32], [0.22, 1.3, 0.1], '#4a8a4a', [180, 0, 8]), q('hips', 'leafy', [-0.26, 0.1, 0.34], [0.2, 0.95, 0.1], '#6a9a50', [180, 0, -6])],
  barnacles: () => [[0.3, 0.05, 0.3], [-0.28, -0.35, 0.34], [0.12, -0.7, 0.36], [-0.32, 0.12, 0.2]].map(([x, y, z], i) => q('chest', 'cone', [x, y, z], [0.26, 0.2, 0.26], i % 2 ? '#f0d8c8' : '#d8a898', [70, 0, 0])).concat(sides((s, l) => [q(l + 'shoulder', 'coral', [s * 0.12, 0, 0], [0.8, 0.8, 0.7], '#e88a78', [180, 0, 0])])),
  net: () => [...[-50, -20, 10, 40].map(a => q('chest', 'tube', [0.1, -0.5, 0.36], [0.05, 0.95, 0.05], '#d8c890', [0, 0, a])), ...[0, 1, 2].map(i => q('chest', 'ball', [0.36 - i * 0.34, -0.75 - (i % 2) * 0.12, 0.42], [0.2, 0.2, 0.2], i % 2 ? '#e87048' : '#f0e0b0')), q('hips', 'gown', [0, -1.1, 0.04], [1.35, 1.35, 1.2], '#8a8a60')],
  harpoon: () => [q('grip', 'tube', [0, -1.6, 0], [0.12, 3.9, 0.12], '#8a6a44'), q('grip', 'cone', [0, 2.2, 0], [0.2, 0.85, 0.2], '#e0e8f0'), ...[-1, 1].map(s => q('grip', 'cone', [0, 2.45, s * 0.12], [0.1, 0.5, 0.12], '#c0ccd8', [s * -150, 0, 0]))],
  pithelm: () => [q('head', 'helm', [0, 0.38, -0.02], [1, 0.52, 1.06], '#c89040'), q('head', 'brim', [0, 0.4, 0], [1.3, 0.6, 1.36], '#a87430'), q('head', 'tube', [0, 0.62, 0.42], [0.36, 0.16, 0.36], '#6a4a30', [80, 0, 0]), p('head', 'ball', [0, 0.5, 0.62], [0.32, 0.34, 0.16], LIT)],
  crust: () => [[0.3, 0.1, 0.2, 0.55], [-0.34, -0.1, 0.12, 0.6], [0.1, -0.7, 0.3, 0.5], [-0.24, -0.9, 0.24, 0.44]].map(([x, y, z, w], i) => q('chest', i % 2 ? 'rockB' : 'rockA', [x, y - 0.2, z], [w, w * 0.8, w * 0.7], i % 2 ? '#8f8a86' : '#b0aaa2')).concat(sides((s, l) => [q(l + 'shoulder', 'rockA', [s * 0.12, -0.2, 0], [0.74, 0.62, 0.72], '#a09a94', [180, 0, 0]), q(l + 'shin', 'rockB', [0, 0.35, 0], [0.56, 0.62, 0.56], '#8a8480')])),
  pick: () => [q('grip', 'tube', [0, -0.8, 0], [0.13, 2.4, 0.13], '#7a5434'), q('grip', 'cone', [0, 1.35, 0.05], [0.2, 0.95, 0.24], '#d8dce4', [100, 0, 0]), q('grip', 'cone', [0, 1.35, -0.05], [0.2, 0.85, 0.24], '#b8bcc8', [-100, 0, 0])],
  faceless: () => [q('head', 'ball', [0, -0.08, 0.05], [0.76, 0.86, 0.78], '#f4ece4'), q('head', 'brim', [0, 0.52, -0.02], [1.35, 0.6, 1.3], '#1e3350'), q('head', 'tube', [0, 0.52, -0.04], [0.8, 0.34, 0.82], '#28456a'), q('head', 'tube', [0, 0.54, -0.04], [0.84, 0.12, 0.86], '#f0d070'), q('chest', 'gown', [0, -0.25, 0], [1.5, 0.62, 1.15], '#e8ecf4'), q('chest', 'leafy', [0, 0.1, 0.42], [0.3, 0.85, 0.1], '#c83a3a', [180, 0, 0])],
  turban: () => [q('head', 'ball', [0, 0.38, -0.05], [1.12, 0.62, 1.14], '#f4dca0'), q('head', 'hoop', [0, 0.5, -0.05], [1.14, 0.15, 1.16], '#d88a3a'), p('head', 'crystal', [0, 0.58, 0.5], [0.2, 0.4, 0.14], LIT), q('head', 'block', [0, -0.12, 0.24], [0.62, 0.34, 0.32], '#d88a3a'), q('head', 'leafy', [0.1, 0.4, -0.5], [0.42, 1.3, 0.12], '#d88a3a', [168, 0, 0])],
  frozen: () => [...[-0.34, -0.12, 0.12, 0.34].map((x, i) => q('head', 'crystal', [x, 0.62, -0.05], [0.26, 0.55 + (i % 3 ? 0.35 : 0), 0.26], i % 2 ? '#e8f8ff' : '#90d0ff', [0, 0, -x * 60])), ...sides((s, l) => [0, 1, 2].map(i => q(l + 'shoulder', 'crystal', [s * (0.05 + i * 0.14), -0.05, (i - 1) * 0.16], [0.28, 0.75 - i * 0.12, 0.28], i % 2 ? '#e8f8ff' : '#90d0ff', [180, 0, s * (12 + i * 22)]))), ...[-0.3, 0, 0.3].map((x, i) => q('hips', 'cone', [x, 0, 0.32], [0.2, 0.7 + (i % 2) * 0.3, 0.16], '#b0e0ff', [180, 0, 0]))],
  bark: () => [q('chest', 'tube', [0, -1.15, 0], [1.02, 1.35, 0.84], '#7a5630'), ...[-0.3, 0, 0.3].map((x, i) => q('chest', 'block', [x, -1.1, 0.42], [0.1, 1.2, 0.06], i % 2 ? '#a07a48' : '#543818')), q('head', 'tube', [0, 0.0, 0], [0.86, 0.72, 0.86], '#8a6438'), ...sides(s => [q('head', 'cone', [s * 0.26, 0.55, 0], [0.2, 1.0, 0.2], '#8a6438', [0, 0, -s * 34]), q('head', 'cone', [s * 0.62, 1.0, 0], [0.14, 0.6, 0.14], '#a07a48', [0, 0, s * 25]), q('head', 'leafy', [s * 0.8, 1.2, 0], [0.42, 0.55, 0.12], '#8ac048', [0, 0, -s * 40])]), ...leaves('#6a9a38', '#a8c850'), ...sides((s, l) => [q(l + 'shin', 'tube', [0, 0, 0], [0.5, 0.95, 0.5], '#6a4826'), q(l + 'arm', 'tube', [0, 0.05, 0], [0.42, 0.8, 0.42], '#7a5630')])],
  furnace: () => [q('chest', 'block', [0, -0.66, 0], [1.08, 0.95, 0.72], '#4a4048'), ...[[-0.24, -0.6, 28], [0.2, -0.5, -22], [0, -0.95, 60]].map(([x, y, a]) => p('chest', 'block', [x, y, 0.38], [0.1, 0.6, 0.06], LIT, [0, 0, a])), q('head', 'helm', [0, -0.08, 0], [0.96, 1.05, 1], '#5a4c50'), p('head', 'block', [0, 0.28, 0.45], [0.66, 0.13, 0.12], LIT), p('head', 'flame', [0, 0.78, -0.05], [0.5, 0.95, 0.5], LIT), ...sides((s, l) => [q(l + 'shoulder', 'cap', [s * 0.12, 0.14, 0], [0.86, 0.6, 0.86], '#5a4c50', [180, 0, 0]), p(l + 'arm', 'hoop', [0, 0.1, 0], [0.48, 0.16, 0.48], LIT), q(l + 'shin', 'tube', [0, 0.1, 0.02], [0.46, 0.75, 0.48], '#4a4048')])],
  straws: () => [q('head', 'ball', [0, -0.12, 0.02], [0.86, 0.94, 0.86], '#d8b878'), ...sides(s => [q('head', 'block', [s * 0.17, 0.28, 0.4], [0.2, 0.06, 0.08], '#2a1a14', [0, 0, 45]), q('head', 'block', [s * 0.17, 0.28, 0.4], [0.2, 0.06, 0.08], '#2a1a14', [0, 0, -45])]), ...[-0.2, 0, 0.2].map(x => q('head', 'block', [x, 0.02 + Math.abs(x) * 0.4, 0.41], [0.07, 0.15, 0.06], '#2a1a14')), q('head', 'brim', [0, 0.52, -0.04], [1.7, 0.6, 1.7], '#8a5a2c'), q('head', 'cone', [0, 0.55, -0.06], [0.84, 0.95, 0.84], '#a8703a', [-14, 0, 8]), q('chest', 'tube', [-2.1, -0.3, -0.35], [0.14, 4.2, 0.14], '#7a5430', [0, 0, -90]), ...['r', 'l'].flatMap(l => [-1, 0, 1].map(i => q(l + 'hand', 'cone', [i * 0.09, -0.05, 0], [0.12, 0.65, 0.12], '#f0d060', [0, 0, -i * 18]))), ...[-1, 0, 1].map(i => q('chest', 'cone', [i * 0.2, 0.12, 0.25], [0.12, 0.5, 0.12], '#f0d060', [70, 0, i * -30]))],
  sprouted: () => [q('head', 'cap', [0, 0.22, 0], [1.9, 0.95, 1.9], '#9a58d8'), ...[[0.5, 0.75, 0.42], [-0.45, 0.8, 0.45], [0, 0.9, 0.68], [0.1, 1.05, -0.2]].map(([x, y, z]) => p('head', 'ball', [x, y, z], [0.24, 0.16, 0.24], LIT)), ...sides((s, l) => [q(l + 'shoulder', 'cap', [s * 0.12, 0.1, 0], [0.85, 0.5, 0.85], '#48b0a8', [180, 0, 0]), q('chest', 'cap', [s * 0.32, -0.75, 0.3], [0.44, 0.3, 0.44], '#d070c8')]), p('chest', 'ball', [0, -0.45, 0.38], [0.22, 0.22, 0.14], LIT)],
  rake: () => [q('grip', 'tube', [0, -1.7, 0], [0.13, 3.9, 0.13], '#8a5a34'), q('grip', 'block', [0, 2.1, 0], [0.14, 0.14, 1.25], '#7a7a84'), ...[-0.54, -0.27, 0, 0.27, 0.54].map(z => q('grip', 'cone', [0.02, 2.16, z], [0.12, 0.5, 0.12], '#c0c4cc', [0, 0, -110]))],
  windfall: () => [...leaves('#e07028', '#f0b838'), q('chest', 'tube', [0, -0.95, -0.56], [0.95, 0.95, 0.75], '#7a4c2c'), ...[[0.2, -0.05], [-0.22, -0.02], [0, 0.12]].map(([x, y], i) => q('chest', 'ball', [x, y, -0.55], [0.55, 0.45, 0.5], ['#e07028', '#f0b838', '#b84428'][i])), q('head', 'brim', [0, 0.52, -0.04], [1.5, 0.6, 1.5], '#5a3a28'), q('head', 'helm', [0, 0.54, -0.04], [0.8, 0.4, 0.84], '#7a4c2c'), q('head', 'leafy', [0.34, 0.66, 0.2], [0.34, 0.5, 0.1], '#f0a030', [0, 0, -30])],
  spade: () => [q('grip', 'tube', [0, -1.5, 0], [0.13, 3.2, 0.13], '#7a5838'), q('grip', 'leafy', [0, 1.5, 0], [0.12, 1.1, 0.7], '#b0b4c0'), q('grip', 'tube', [0, -1.55, -0.25], [0.12, 0.5, 0.12], '#7a5838', [90, 0, 0])],
  lantern: () => [q('offhand', 'hoop', [0, 0.06, 0], [0.34, 0.08, 0.34], '#8a7a50'), q('lhand', 'tube', [0, 0.35, 0.05], [0.5, 0.12, 0.5], '#8a7a50'), p('lhand', 'ball', [0, 0.45, 0.05], [0.42, 0.52, 0.42], LIT), q('lhand', 'tube', [0, 0.95, 0.05], [0.5, 0.1, 0.5], '#8a7a50')],
  tomorrow: () => [q('head', 'helm', [0, 0.3, -0.02], [1.08, 0.72, 1.12], '#c8d8e8'), p('head', 'block', [0, 0.26, 0.42], [0.84, 0.2, 0.2], LIT), q('head', 'tube', [0.4, 0.8, -0.1], [0.08, 0.7, 0.08], '#a8b8c8'), p('head', 'ball', [0.4, 1.45, -0.1], [0.2, 0.2, 0.2], LIT), p('chest', 'hoop', [0, -0.3, 0], [1.06, 0.12, 0.84], LIT), p('chest', 'hoop', [0, -0.75, 0], [0.98, 0.12, 0.8], LIT), ...sides((s, l) => [p(l + 'arm', 'hoop', [0, 0.2, 0], [0.46, 0.12, 0.46], LIT)])],
  shackled: () => sides((s, l) => [q(l + 'arm', 'tube', [0, 0.5, 0], [0.5, 0.22, 0.5], '#b0acb8'), ...[0, 1, 2, 3].map(i => q(l + 'hand', 'block', [s * 0.18, 0.2 + i * 0.22, 0], [i % 2 ? 0.08 : 0.2, 0.22, i % 2 ? 0.2 : 0.08], '#a8a4b0'))]).concat([q('chest', 'tube', [0, 0.16, 0], [0.8, 0.26, 0.72], '#b0acb8')]),
  mask: () => [q('head', 'ball', [0, -0.1, 0.12], [0.72, 0.9, 0.72], '#f0e4d0'), ...sides(s => [q('head', 'block', [s * 0.16, 0.28, 0.45], [0.18, 0.1, 0.06], '#201420')]), q('head', 'cone', [0, 0.2, 0.4], [0.14, 0.4, 0.14], '#e0c8a0', [90, 0, 0])],
  quills: () => [...[-40, -14, 14, 40].map((a, i) => q('head', 'leafy', [a / 90, 0.5, -0.2], [0.3, 1, 0.08], i % 2 ? '#f4ead8' : '#c8b8e8', [-20, 0, -a])), q('chest', 'gown', [0, -0.2, 0], [1.3, 0.55, 1.05], '#f4ead8')],
};
Object.assign(EXTRAS, STRANGE);
export const EXTRA_IDS = Object.keys(EXTRAS);

const UPRIGHT = new Set(['staff', 'harpoon', 'pick', 'rake', 'spade']); // held like a pole
/** The model of one of them. Coloured like the figure itself. */
export function extraModel(library, id) {
  const name = 'extra:' + id;
  if (!library.rig || !EXTRAS[id]) return null;
  if (!library.get(name)) {
    const model = bake(library, EXTRAS[id](), UPRIGHT.has(id) ? 'long' : 'heavy');
    model.meta.kind = 'human'; library.models.set(name, model);
  }
  return name;
}

const HEADS = ['long', 'bun', 'curls', 'tail', 'plaits', 'hat', 'straw', 'kerchief', 'cap', null, null], BODIES = [['gown'], ['skirt', 'apron'], ['skirt', 'shawl'], ['gown', 'shawl'], ['apron'], ['satchel'], ['belly'], ['belly', 'apron'], ['basket'], [], []];
/** Somebody nobody described: always the same for the same number. */
export function drawnBy(seed, hood) {
  const head = HEADS[(seed >>> 9) % HEADS.length], body = BODIES[(seed >>> 15) % BODIES.length];
  const bearded = !['long', 'bun', 'plaits'].includes(head) && !body.includes('gown') && !body.includes('skirt') && (seed >>> 19) % 5 < 2;
  return [...(hood || !head ? [] : [head]), ...body, ...(bearded ? [(seed >>> 21) & 1 ? 'beard' : 'greatbeard'] : [])];
}
