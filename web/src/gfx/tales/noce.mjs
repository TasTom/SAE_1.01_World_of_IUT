// "Les deux noces": the people of both halves, what they push, carry and hang, four signs that turn, an arch
// put up in ten minutes, a white bow on the hip, and the train that grew for twenty years.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE, CRYSTAL, SNOW } = CLS, FLAT = { flat: true };
const OAK = [0.55, 0.38, 0.25], DARK = [0.3, 0.21, 0.17], CREAM = [1, 0.95, 0.84], WHITE = [1, 0.99, 1], ROSE = [0.95, 0.5, 0.56], LEAF = [0.36, 0.56, 0.28], GOLD = [0.98, 0.78, 0.32], STRAW = [0.88, 0.7, 0.38], ASH = [0.62, 0.6, 0.64], INK = [0.2, 0.14, 0.2];
const sides = make => [-1, 1].flatMap(make), ring = (n, make) => Array.from({ length: n }, (_, i) => make(i / n * Math.PI * 2, i));
const light = (color, radius, height = 1) => ({ light: { color, radius, height } });
// Five floors at the start; what is left of them depends on how far one is.
const FLOORS = { fen: 5, coast: 5, frost: 3.5, ash: 3.5, moor: 3, pre: 3 };
function cake(entity) {
  const place = entity.id.split('.')[1], floors = FLOORS[place] || 5, whole = Math.floor(floors), table = place === 'pre', dust = place === 'ash' ? [0.74, 0.68, 0.7] : CREAM, base = 0.62, parts = [];
  if (table) parts.push(part('pillar', 0, 0, 0, [1.5, base, 1.5], WHITE, CLOTH));
  else parts.push(part('block', 0, 0.4, 0, [1.5, 0.16, 1.15], OAK, WOOD), part('tube', 0, 0.02, 0.62, [0.56, 0.12, 0.56], DARK, WOOD, { turn: [0.56, 0, 0, 0, 0, 0.56, 0, -0.14, 0] }), ...sides(s => [part('block', s * 0.62, 0.5, -0.95, [0.1, 0.1, 1], OAK, WOOD), part('pillar', s * 0.55, 0, -0.4, [0.11, 0.42, 0.11], DARK, WOOD)]));
  for (let i = 0; i < whole; i++) {
    const wide = 1.16 - i * 0.2, y = base + i * 0.36; parts.push(part('pillar', 0, y, 0, [wide, 0.34, wide], i % 2 ? dust : dust.map(v => v * 0.92), SNOW), ...ring(9 - i, a => part('ball', Math.cos(a) * wide * 0.47, y + 0.24, Math.sin(a) * wide * 0.47, [0.15, 0.13, 0.15], i % 2 ? ROSE : WHITE, SNOW)));
  }
  if (floors > whole) parts.push(part('pillar', -0.14, base + whole * 0.36, 0, [0.34, 0.26, 0.42], dust, SNOW));
  const y = base + floors * 0.36; parts.push(...sides(s => [part('pillar', s * 0.09, y, 0, [0.12, 0.26, 0.12], s < 0 ? WHITE : [0.24, 0.24, 0.34], SNOW), part('ball', s * 0.09, y + 0.25, 0, [0.12, 0.12, 0.12], [0.98, 0.8, 0.68], SNOW)]));
  if (place === 'coast') parts.push(part('block', 0, base + 0.05, 0.6, [0.3, 0.22, 0.03], [0.86, 0.3, 0.28], CLOTH));
  return { parts, tall: y + 0.5, mark: '?' };
}
const chair = (x = 0, z = 0, spoon = false) => [...sides(s => [part('pillar', x + s * 0.3, 0, z + 0.28, [0.1, 0.5, 0.1], OAK, WOOD), part('pillar', x + s * 0.3, 0, z - 0.28, [0.1, 1.4, 0.1], OAK, WOOD)]), part('block', x, 0.47, z, [0.78, 0.1, 0.74], STRAW, CLOTH),
  ...[0.8, 1.04, 1.28].map(y => part('block', x, y, z - 0.28, [0.66, 0.1, 0.07], OAK, WOOD)), part('block', x + 0.2, 1.12, z - 0.2, [0.2, 0.34, 0.05], ROSE, CLOTH), ...(spoon ? [part('block', x, 0.58, z, [0.08, 0.04, 0.44], [0.86, 0.9, 1], METAL), part('ball', x, 0.57, z + 0.24, [0.18, 0.06, 0.2], [0.86, 0.9, 1], METAL)] : [])];

export default {
  looks: {
    'noce-gateau': cake,
    'noce-chaise': entity => ({ parts: chair(0, 0, entity.id.startsWith('noce.pre')), tall: 1.6, mark: '?' }),
    // The heat, a table laid for twenty, and glasses that shine through.
    'noce-mirage': () => ({ parts: [part('block', 0, 0.62, 0, [3, 0.1, 0.9], [1.5, 1.35, 1.1], EMISSIVE, FLAT), part('block', 0, 0.1, 0.44, [3, 0.55, 0.05], [1.15, 1.05, 0.95], CRYSTAL), ...[-1.2, -0.6, 0, 0.6, 1.2].flatMap((x, i) => [part('pillar', x, 0, -0.75, [0.32, 1.35, 0.3], i % 2 ? [1.1, 0.95, 0.85] : [0.8, 0.85, 1.1], CRYSTAL), part('ball', x, 1.32, -0.75, [0.3, 0.32, 0.3], [1.25, 1.05, 0.85], CRYSTAL), part('pillar', x, 0.72, 0.1, [0.09, 0.24, 0.09], [1.6, 1.3, 0.6], EMISSIVE, FLAT)])],
      tall: 1.9, mark: '?', ...light([1.8, 1.4, 0.8], 7, 1.2) }),
    // Blown green, half in the sand, with a card inside; a hole once it is out.
    'noce-bouteille': (entity, game) => (game?.townQuests?.events.includes('read:' + entity.id)
      ? { parts: [part('disc', 0, 0.04, 0, [0.7, 1, 0.55], [0.4, 0.32, 0.24], STONE, FLAT), part('ball', 0.5, -0.05, 0.12, [0.5, 0.26, 0.4], [0.9, 0.78, 0.55], SNOW)], tall: 0.4, mark: null }
      : { parts: [part('ball', 0, -0.2, 0, [1, 0.44, 0.8], [0.92, 0.8, 0.56], SNOW), part('pillar', 0, 0.08, 0, [0.32, 0.5, 0.32], [0.3, 0.85, 0.6], CRYSTAL), part('pillar', 0, 0.56, 0, [0.14, 0.26, 0.14], [0.3, 0.85, 0.6], CRYSTAL), part('ball', 0, 0.8, 0, [0.17, 0.14, 0.17], [0.85, 0.25, 0.2], CLOTH), part('block', 0.02, 0.16, 0.15, [0.16, 0.3, 0.04], CREAM, CLOTH)], tall: 1, mark: '?', ...light([0.6, 1.4, 0.9], 3, 0.8) }),
    'noce-cloche': (entity, game) => {
      const lit = !!game && (game.townQuests.events.includes('row:noce.tale6') || game.townQuests.row?.quest === 'noce.tale6' && ['petite', 'felee', 'grande', 'muette'].slice(0, game.townQuests.row.lit).some(key => entity.id.endsWith(key))), big = entity.id.endsWith('grande') ? 1.45 : entity.id.endsWith('petite') ? 0.8 : 1.05, tint = entity.tint.map(v => v * (lit ? 1.3 : 0.85));
      return { parts: [part('pillar', -0.5, 0, 0, [0.16, 2.2, 0.16], OAK, WOOD), part('block', -0.05, 2.05, 0, [1.1, 0.12, 0.12], OAK, WOOD), part('block', 0.32, 1.66, 0, [0.04, 0.42, 0.04], CREAM, CLOTH), part('cone', 0.32, 1.7 - 0.52 * big, 0, [0.5 * big, 0.55 * big, 0.5 * big], tint, METAL), part('tube', 0.32, 1.68 - 0.52 * big, 0, [0.56 * big, 0.1, 0.56 * big], tint.map(v => v * 0.8), METAL),
        ...(entity.id.endsWith('muette') ? [] : [part('ball', 0.32, 1.56 - 0.52 * big, 0, [0.14, 0.16, 0.14], DARK, METAL)]), ...(entity.id.endsWith('felee') ? [part('block', 0.36, 1.2, 0.2, [0.04, 0.34, 0.04], INK, CLOTH)] : []), part('block', 0.32, 1.72, 0.1, [0.3, 0.12, 0.06], ROSE, CLOTH)], tall: 2.3, mark: lit ? null : '?', ...(lit ? light([1.6, 1.15, 0.5], 4, 1.4) : {}) };
    },
    'noce-ecorce': () => ({ parts: [part('pillar', 0, 0, -0.2, [0.9, 1.9, 0.75], [0.36, 0.25, 0.18], WOOD), part('block', 0, 0.62, 0.2, [0.56, 0.8, 0.06], [0.82, 0.62, 0.4], WOOD), ...[0, 1, 2, 3].map(i => part('block', -0.02 + (i % 2) * 0.04, 0.74 + i * 0.16, 0.25, [0.38 - (i % 3) * 0.06, 0.05, 0.03], DARK, WOOD)), part('ball', 0.1, 1.8, -0.2, [1, 0.4, 0.8], LEAF, CLOTH)], tall: 2.1, mark: '?' }),
    'noce-borne': () => ({ parts: [part('stoneA', 0, 0, 0, [0.72, 1.35, 0.6], ASH, STONE), ...[0, 1, 2, 3, 4, 5, 6].map(i => part('block', -0.2 + (i % 4) * 0.13, 1.02 - Math.floor(i / 4) * 0.2, 0.31, [0.05, 0.14, 0.04], [1.3, 0.75, 0.4], CLOTH))], tall: 1.5, mark: '?' }),
    'noce-echo': () => ({ parts: [part('crystal', 0, 0, 0, [0.5, 1.3, 0.5], [0.72, 0.62, 1.1], CRYSTAL), ...[0, 1, 2].flatMap(i => ring(12 + i * 4, a => part('ball', Math.cos(a) * (0.45 + i * 0.22), 0.3 + i * 0.42, Math.sin(a) * (0.45 + i * 0.22), [0.13, 0.07, 0.13], [1.3 - i * 0.2, 1.15 - i * 0.2, 1.8 - i * 0.2], EMISSIVE, FLAT)))], tall: 1.8, mark: '?', ...light([0.9, 0.75, 1.6], 5) }),
    'noce-flaque': () => ({ parts: [part('disc', 0, 0.04, 0, [1.5, 1, 1.05], [0.3, 0.24, 0.5], CRYSTAL, FLAT), part('disc', -0.1, 0.06, 0.05, [0.95, 1, 0.62], [0.85, 0.75, 1.4], EMISSIVE, FLAT), ...ring(7, a => part('stoneB', Math.cos(a) * 1.5 * 0.55, 0, Math.sin(a) * 0.62, [0.26, 0.2, 0.22], ASH, STONE))], tall: 0.7, mark: '?', ...light([0.95, 0.75, 1.7], 5) }),
    // The board swings round its post towards the way it tells.
    'noce-panneau': (entity, game) => {
      const n = ['nw', 'ne', 'se', 'sw'].findIndex(key => entity.id.endsWith(key)), way = game?.townQuests?.trial?.state.signs?.[n] ?? (n < 2 ? 1 : 3), [x, z] = [[0, -1], [1, 0], [0, 1], [-1, 0]][way], flat = x !== 0, board = [1.25, 0.72, 0.3].map((far, i) => [x * far * 0.62, z * far * 0.62, i]);
      return { parts: [part('pillar', 0, 0, 0, [0.2, 1.9, 0.2], OAK, WOOD), part('ball', 0, 1.86, 0, [0.28, 0.28, 0.28], ROSE, CLOTH),
        part('block', x * 0.5, 1.2, z * 0.5, flat ? [1.15, 0.46, 0.14] : [0.46, 0.46, 1.15], [1.05, 0.88, 0.58], WOOD), ...board.slice(0, 1).flatMap(([dx, dz]) => sides(s => [part('block', dx * 1.5 - x * 0.12, 1.27 + s * 0.17, dz * 1.5 - z * 0.12, flat ? [0.4, 0.17, 0.18] : [0.18, 0.17, 0.4], [0.9, 0.3, 0.26], WOOD)])),
        part('block', x * 1.36, 1.3, z * 1.36, flat ? [0.3, 0.26, 0.18] : [0.18, 0.26, 0.3], [1.3, 0.4, 0.3], WOOD)], tall: 2.1, mark: '?', ...light([1.5, 1.05, 0.5], 3, 1.6) };
    },
    'noce-arche': () => ({ parts: [...sides(s => [part('pillar', s * 1.35, 0, 0, [0.16, 2.7, 0.16], OAK, WOOD)]), ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI, x = -Math.cos(a) * 1.35, y = 2.55 + Math.sin(a) * 0.75; return part('ball', x, y, 0, [0.42, 0.36, 0.36], [LEAF, WHITE, LEAF, ROSE][i % 4], CLOTH); }),
      ...sides(s => [0.5, 1.1, 1.7, 2.2].map((y, i) => part('ball', s * 1.35, y, 0.06, [0.28, 0.26, 0.26], [LEAF, WHITE, ROSE, LEAF][i], CLOTH))), ...sides(s => [part('block', s * 1.18, 1.2, 0.06, [0.24, 1.3, 0.06], WHITE, CLOTH)])], tall: 3.6, mark: '?', ...light([1.7, 1.25, 0.8], 7, 2) }),
    'noce-table': () => ({ parts: [part('block', 0, 0.72, 0, [5, 0.1, 1.1], [0.86, 0.82, 0.78], CLOTH), part('block', 0, 0.79, 0.02, [5.04, 0.05, 0.36], [0.72, 0.24, 0.28], CLOTH), ...Array.from({ length: 11 }, (_, i) => part('block', -2.27 + i * 0.454, 0.36, 0.56, [0.44, 0.38, 0.06], i % 2 ? [0.62, 0.56, 0.6] : [0.78, 0.73, 0.72], CLOTH)), ...[-2.3, 2.3].map(x => part('block', x, 0, 0, [0.16, 0.72, 0.9], OAK, WOOD)), ...[-2, -1.35, -0.7, 0, 0.7, 1.35, 2].flatMap((x, i) => [part('disc', x, 0.88, 0.32, [0.27, 1, 0.24], [[0.3, 0.5, 0.95], [0.95, 0.7, 0.25], [0.35, 0.7, 0.45]][i % 3], CLOTH, FLAT), part('pillar', x + 0.2, 0.84, -0.12, [0.1, 0.26, 0.1], [0.85, 0.5, 0.6], CRYSTAL)]),
      ...[-1.7, 0, 1.7].flatMap(x => [part('pillar', x, 0.84, -0.3, [0.08, 0.4, 0.08], CREAM, CLOTH), part('ball', x, 1.24, -0.3, [0.14, 0.2, 0.14], [2, 1.4, 0.6], EMISSIVE, FLAT)]), part('ball', -0.55, 0.92, -0.2, [0.5, 0.34, 0.4], STRAW, CLOTH), ...ring(5, a => part('ball', 0.9 + Math.cos(a) * 0.16, 0.95, -0.24 + Math.sin(a) * 0.12, [0.2, 0.2, 0.2], [0.9, 0.35, 0.28], CLOTH))], tall: 1.6, mark: '?', ...light([1.7, 1.2, 0.6], 6, 1.6) }),
  },
  // Skin, hair, leather, shirt, trousers, cloth, lining, clasp.
  people: {
    blandine: { colors: ['#f0c8a8', '#8a4a24', '#e8dcc8', '#fffaf2', '#f4ecdc', '#fffdf8', '#f8eee4', '#f0a0a8'], variant: 'mystic', hood: false, cape: false, extras: ['long', 'gown', 'bride'] },
    seraphin: { colors: ['#d8a080', '#f0ece4', '#5a4030', '#e8e0d0', '#2c2c3a', '#3a3a4e', '#6a4a5a', '#d8b060'], variant: 'guard', hood: false, cape: true, scale: 1.16, extras: ['hat', 'beard', 'belly'] },
    capucine: { colors: ['#e8b896', '#c85a2c', '#7a5236', '#f8c8c0', '#5a4a5a', '#f09a94', '#f8b8a8', '#fff0d0'], variant: 'scout', hood: false, cape: false, scale: 0.94, extras: ['plaits', 'skirt', 'trainload'] },
    'capucine-mariee': { colors: ['#e8b896', '#c85a2c', '#e8dcc8', '#fffaf2', '#f4ecdc', '#fffdf8', '#f8b8a8', '#f0a0a8'], variant: 'scout', hood: false, cape: false, scale: 0.94, extras: ['plaits', 'gown', 'bride'] },
    amedee: { colors: ['#c98a62', '#2a2018', '#6a4020', '#e8d8b0', '#3a3440', '#7a3654', '#a85a6a', '#d8b060'], variant: 'original', hood: false, cape: false, scale: 0.98, extras: ['cap', 'fiddle'] },
    aurelien: { colors: ['#e2ac8a', '#8a7a68', '#5a4030', '#f4ecdc', '#2c3040', '#34405e', '#8a94b0', '#e8a0a0'], variant: 'original', hood: false, cape: false, scale: 1.04, extras: ['greatbeard', 'belly', 'buttonhole'] },
    eustache: { colors: ['#c98a62', '#6a4020', '#5a4030', '#d8c8a0', '#3a3a30', '#56702f', '#8a9a50', '#d8b060'], variant: 'guard', hood: false, cape: false, scale: 1.08, extras: ['beard', 'backchair', 'buttonhole'] },
    joachim: { colors: ['#f0c8a8', '#d8a850', '#8a6a48', '#f8f4ec', '#4a4a56', '#e8e4dc', '#f8f8f4', '#c8d0dc'], variant: 'scout', hood: false, cape: false, scale: 0.96, extras: ['apron', 'platters'] },
  },
  // A white bow, two gold threads, a drop of red at each end.
  charm: { id: 'noeud', pieces: [...[-1, 1].flatMap(s => [['ball', [s * 0.15, 0, 0.02], [0.28, 0.22, 0.12], '#fffaf2', CLOTH, [0, 0, s * 20]], ['block', [s * 0.09, -0.24, 0.02], [0.12, 0.34, 0.05], '#f4ece4', CLOTH, [0, 0, s * 14]], ['ball', [s * 0.13, -0.42, 0.03], [0.09, 0.09, 0.09], '#e05a5a', CLOTH]]), ['ball', [0, 0, 0.07], [0.13, 0.14, 0.12], '#f0c040', METAL]] },
  species: {
    'noce.gourmande': { body: 'wolf', tall: 2.4, tint: '#fbf6f2', glow: '#ff9ab8', wool: true, dark: '#e8c8d0', pale: '#ffffff', mane: '#ffd0da' },
    'noce.traine': { body: 'train', tall: 3.4, tint: '#fbf8ff', glow: '#ffb0b8' },
  },
};
