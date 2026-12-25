// "Sifflez le traître": a theatre that folds into a cart, a horse for two, four machines for a storm, three
// boxes with four faces and their marks on the boards, a hole with a small shell over it, and a turnip.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE, CRYSTAL, SNOW, FOLIAGE } = CLS, FLAT = { flat: true };
const OAK = [0.55, 0.38, 0.25], DARK = [0.3, 0.21, 0.17], CREAM = [1, 0.95, 0.84], WHITE = [1, 0.99, 1], RED = [0.8, 0.2, 0.2], WINE = [0.56, 0.13, 0.17], GOLD = [0.98, 0.78, 0.32], STRAW = [0.88, 0.7, 0.38], INK = [0.12, 0.09, 0.13], STEEL = [0.7, 0.75, 0.84], LEAF = [0.36, 0.56, 0.28], LAMP = [2, 1.4, 0.6], TOILE = [0.86, 0.76, 0.6];
const sides = make => [-1, 1].flatMap(make), row = (n, make) => Array.from({ length: n }, (_, i) => make(i, n)).flat(), dim = (tint, v) => tint.map(one => one * v);
const light = (color, radius, height = 1) => ({ light: { color, radius, height } });
const wheel = (x, z) => part('tube', x, 0.02, z, [0.6, 0.12, 0.6], DARK, WOOD, { turn: [0.6, 0, 0, 0, 0, 0.6, 0, -0.14, 0] });
// A curtain: folds, one light, one dark, and a hem of gold.
const folds = (wide, y, z, high, n) => [...row(n, i => part('block', -wide / 2 + wide / n * (i + 0.5), y, z + (i % 2) * 0.05, [wide / n, high, 0.1], i % 2 ? RED : WINE, CLOTH)), part('block', 0, y, z + 0.08, [wide, 0.09, 0.08], GOLD, CLOTH)];
const told = (game, event) => !!game?.townQuests?.events.includes(event);
const turnip = (x, y, z, k = 1) => [part('ball', x, y, z, [0.3 * k, 0.26 * k, 0.3 * k], [0.96, 0.9, 0.94], SNOW), part('ball', x, y + 0.11 * k, z, [0.27 * k, 0.17 * k, 0.27 * k], [0.66, 0.3, 0.6], SNOW), part('cone', x, y + 0.24 * k, z, [0.13 * k, 0.2 * k, 0.13 * k], LEAF, FOLIAGE)];

// What each box shows, standing on its lid and painted on its front: act by act.
const P = (x, y, w, h, tint, cls = CLOTH, model = 'block', deep = 0.12, z = -0.05) => part(model, x, y, z, [w, h, deep], tint, cls);
const FACES = [
  [ // A throne, a boat, a stump, a table.
    [P(0, 0.9, 0.62, 0.9, RED), ...sides(s => [P(s * 0.34, 0.9, 0.12, 1.02, GOLD, METAL), P(s * 0.34, 1.9, 0.18, 0.18, GOLD, METAL, 'ball')]), part('block', 0, 0.9, 0.18, [0.7, 0.24, 0.4], GOLD, METAL)],
    [P(0, 0.9, 0.9, 0.22, OAK, WOOD, 'block', 0.5), ...sides(s => [P(s * 0.46, 1.02, 0.16, 0.26, OAK, WOOD, 'block', 0.3)]), P(0, 1.1, 0.07, 1, DARK, WOOD), P(0.2, 1.3, 0.38, 0.62, CREAM), P(0, 0.88, 0.94, 0.06, [0.3, 0.6, 0.9], CRYSTAL, 'block', 0.6)],
    [part('pillar', 0, 0.9, 0, [0.66, 0.5, 0.6], OAK, WOOD), part('disc', 0, 1.42, 0, [0.56, 1, 0.5], [0.94, 0.76, 0.5], WOOD), part('disc', 0, 1.44, 0, [0.28, 1, 0.24], OAK, WOOD), P(0.34, 0.9, 0.2, 0.34, LEAF, FOLIAGE, 'cone')],
    [part('block', 0, 1.02, 0, [1, 0.1, 0.9], [0.92, 0.72, 0.46], WOOD), part('block', 0, 1.12, 0, [0.5, 0.03, 0.92], RED, CLOTH), ...sides(s => [part('pillar', s * 0.24, 1.14, 0.12, [0.24, 0.12, 0.24], WHITE, SNOW)]), part('ball', 0, 1.14, -0.22, [0.42, 0.24, 0.28], [0.86, 0.6, 0.3], CLOTH)],
  ],
  [ // A statue, a lighthouse, a fir, a stove.
    [P(0, 0.9, 0.6, 0.22, STEEL, STONE, 'block', 0.5), P(0, 1.12, 0.4, 0.66, [0.86, 0.86, 0.9], STONE, 'pillar', 0.34), P(0, 1.76, 0.3, 0.32, [0.9, 0.9, 0.95], STONE, 'ball', 0.3), P(0.28, 1.3, 0.12, 0.62, [0.86, 0.86, 0.9], STONE)],
    [...row(4, i => P(0, 0.9 + i * 0.26, 0.46 - i * 0.05, 0.26, i % 2 ? RED : WHITE, STONE, 'pillar', 0.44 - i * 0.05)), P(0, 1.94, 0.3, 0.24, LAMP, EMISSIVE, 'ball', 0.3), P(0, 2.12, 0.36, 0.16, RED, CLOTH, 'cone', 0.36)],
    [P(0, 0.9, 0.14, 0.3, DARK, WOOD), ...row(3, i => P(0, 1.1 + i * 0.3, 0.92 - i * 0.22, 0.5, dim(LEAF, 0.8 + i * 0.16), FOLIAGE, 'cone', 0.6 - i * 0.12))],
    [part('block', 0, 0.9, 0, [0.9, 0.3, 0.8], [0.24, 0.24, 0.3], METAL), P(0, 0.96, 0.4, 0.17, LAMP, EMISSIVE, 'block', 0.04, 0.42), part('pillar', 0.02, 1.2, 0.06, [0.42, 0.3, 0.42], [0.86, 0.46, 0.26], METAL), P(0.34, 1.2, 0.14, 0.8, [0.3, 0.3, 0.36], METAL, 'pillar', 0.14, -0.26)],
  ],
  [ // A chandelier, the moon, an owl, a door.
    [P(0, 1.16, 0.9, 0.1, GOLD, METAL), P(0, 0.9, 0.08, 1, GOLD, METAL), ...[-0.4, -0.14, 0.14, 0.4].flatMap(x => [P(x, 1.26, 0.09, 0.22, CREAM), P(x, 1.46, 0.12, 0.18, LAMP, EMISSIVE, 'ball')])],
    [P(0, 0.9, 0.09, 0.2, DARK, WOOD), P(0, 1.04, 0.86, 0.86, [1.4, 1.3, 0.8], EMISSIVE, 'ball', 0.2), P(0.2, 1.18, 0.62, 0.66, [0.2, 0.22, 0.42], CLOTH, 'ball', 0.24, 0.03)],
    [P(0, 0.9, 0.7, 0.12, OAK, WOOD), P(0, 1, 0.54, 0.62, [0.6, 0.44, 0.3], CLOTH, 'ball', 0.4), ...sides(s => [P(s * 0.13, 1.32, 0.2, 0.2, [1.7, 1.3, 0.4], EMISSIVE, 'ball', 0.1, 0.16), P(s * 0.18, 1.56, 0.12, 0.18, [0.6, 0.44, 0.3], CLOTH, 'cone')]), P(0, 1.26, 0.09, 0.12, GOLD, METAL, 'cone', 0.12, 0.2)],
    [P(0, 0.9, 0.74, 1.16, [0.32, 0.5, 0.62], WOOD), ...sides(s => [P(s * 0.42, 0.9, 0.12, 1.24, OAK, WOOD, 'block', 0.18)]), P(0, 2.08, 0.96, 0.13, OAK, WOOD, 'block', 0.18), P(0.24, 1.4, 0.12, 0.12, GOLD, METAL, 'ball', 0.12, 0.04)],
  ],
];
const HUES = [[0.92, 0.26, 0.24], [0.26, 0.52, 0.95], [0.98, 0.78, 0.22]];
const box = ({ box: n, face, set }) => ({ tall: 2.1, mark: null, yaw: 0, parts: [part('block', 0, 0.1, 0, [0.94, 0.74, 0.94], TOILE, CLOTH), part('block', 0, 0.8, 0, [0.98, 0.1, 0.98], HUES[n], WOOD), part('block', 0, 0.08, 0, [0.98, 0.14, 0.98], HUES[n], WOOD), ...sides(s => [part('ball', s * 0.34, 0, 0.42, [0.16, 0.16, 0.16], DARK, WOOD)]), ...FACES[n][face],
  ...(set ? [part('block', 0, 0.01, 0, [1.16, 0.04, 1.16], dim(HUES[n], 1.8), EMISSIVE, FLAT)] : [])], ...(set ? light(dim(HUES[n], 1.5), 2.5, 0.5) : {}) });

const hole = ({ lit }) => ({ tall: 1, mark: '?', yaw: 0, parts: [part('block', 0, 0, 0, [0.96, 0.34, 0.8], OAK, WOOD), part('block', 0, 0.32, -0.08, [0.68, 0.05, 0.5], lit ? [1.3, 0.8, 0.35] : INK, lit ? EMISSIVE : CLOTH, FLAT), ...row(5, i => part('block', -0.36 + i * 0.18, 0.34, 0.26, [0.17, 0.5 - Math.abs(i - 2) * 0.12, 0.12], i % 2 ? WINE : RED, CLOTH)), ...(lit ? sides(s => [part('ball', s * 0.09, 0.42, -0.02, [0.08, 0.1, 0.06], [2, 1.8, 1.3], EMISSIVE, FLAT)]) : [])], ...(lit ? light([1.6, 1, 0.45], 3.5, 0.8) : {}) });
const trunk = () => ({ tall: 1.3, mark: '?', yaw: 0, parts: [part('block', 0, 0, 0, [1.36, 0.74, 0.86], [0.66, 0.16, 0.15], WOOD), part('block', 0, 0.74, 0, [1.42, 0.2, 0.92], [0.76, 0.22, 0.19], WOOD), ...[-0.5, 0.5].map(x => part('block', x, 0, 0.02, [0.12, 0.96, 0.92], GOLD, METAL)), part('block', 0, 0.62, 0.45, [0.2, 0.22, 0.06], GOLD, METAL), part('ball', 0.26, 0.42, 0.43, [0.13, 0.13, 0.05], INK, CLOTH)] });
const machine = { // Each one is lit once it has been set going, until the storm is over.
  vent: [part('block', 0, 0, 0, [1.1, 0.14, 0.8], OAK, WOOD), ...sides(s => [part('block', s * 0.52, 0.1, 0, [0.1, 0.9, 0.2], OAK, WOOD)]), part('ball', 0, 0.42, 0, [0.94, 0.9, 0.9], [0.86, 0.84, 0.78], CLOTH), ...[-0.3, 0, 0.3].map(x => part('ball', x, 0.4, 0, [0.07, 0.95, 0.95], DARK, WOOD)), part('block', 0.7, 0.8, 0, [0.28, 0.07, 0.07], DARK, WOOD)],
  eclair: [part('block', 0, 0, 0, [0.9, 0.12, 0.6], OAK, WOOD), ...sides(s => [part('pillar', s * 0.5, 0, 0, [0.11, 1.5, 0.11], OAK, WOOD)]), part('ball', 0, 0.5, 0, [0.94, 1.1, 0.14], [1, 0.62, 0.32], METAL), part('ball', 0, 0.64, 0.06, [0.7, 0.8, 0.1], [1.5, 1.25, 0.8], EMISSIVE, FLAT)],
  tole: [...sides(s => [part('pillar', s * 0.72, 0, 0, [0.13, 2, 0.13], OAK, WOOD)]), part('block', 0, 1.94, 0, [1.6, 0.13, 0.13], OAK, WOOD), part('block', 0, 0.42, 0, [1.06, 1.36, 0.05], STEEL, METAL), ...[0.7, 1.05, 1.4].map(y => part('block', 0, y, 0.03, [1, 0.05, 0.05], dim(STEEL, 0.7), METAL)), ...sides(s => [part('block', s * 0.4, 1.76, 0, [0.04, 0.2, 0.04], CREAM, CLOTH)])],
  pois: [...sides(s => [part('pillar', s * 0.5, 0, 0, [0.11, 0.8, 0.11], OAK, WOOD)]), part('pillar', 0, 0.7, 0, [1.2, 0.2, 1], STRAW, WOOD), part('disc', 0, 0.92, 0, [1, 1, 0.8], [0.78, 0.74, 0.5], CLOTH), ...row(9, i => part('ball', Math.cos(i * 2.4) * 0.1 * Math.sqrt(i) * 1.1, 0.9, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i), [0.14, 0.12, 0.14], i % 2 ? LEAF : [0.7, 0.8, 0.4], SNOW))],
};
const ORDER = ['vent', 'eclair', 'tole', 'pois'], storm = key => (entity, game) => {
  const lit = told(game, 'row:confins.tale5') || game?.townQuests?.row?.quest === 'confins.tale5' && ORDER.indexOf(key) < game.townQuests.row.lit;
  return { parts: machine[key], tall: 2.1, mark: lit ? null : '?', yaw: 0, ...(lit ? light(key === 'eclair' ? [2, 2, 2.4] : [0.9, 1, 1.5], 4, 1.2) : {}) };
};

export default {
  looks: {
    // The cart, let down on its side: five steps, a red curtain half drawn, a shell in front.
    'confins-treteau': () => ({ tall: 3, mark: '?', yaw: 0, parts: [part('block', 0, 0.42, -0.1, [3.2, 0.16, 1.1], OAK, WOOD), ...sides(s => [wheel(s * 1.1, 0.45), part('pillar', s * 1.5, 0.5, -0.5, [0.14, 2, 0.14], DARK, WOOD), part('ball', s * 1.5, 2.44, -0.5, [0.22, 0.22, 0.22], GOLD, METAL)]), part('block', 0, 0.58, -0.62, [3, 1.8, 0.08], [0.34, 0.42, 0.62], CLOTH),
      ...sides(s => row(4, i => part('block', s * (1.36 - i * 0.2), 0.58, -0.42 + (i % 2) * 0.05, [0.2, 1.8, 0.1], i % 2 ? RED : WINE, CLOTH))), part('block', 0, 2.26, -0.4, [3.2, 0.3, 0.16], RED, CLOTH), ...row(7, i => part('ball', -1.35 + i * 0.45, 2.14, -0.36, [0.42, 0.24, 0.12], i % 2 ? GOLD : RED, CLOTH)), part('ball', 0, 0.5, 0.42, [0.4, 0.34, 0.24], WINE, CLOTH), part('disc', 0.5, 1.76, -0.54, [0.3, 1, 0.3], GOLD, METAL)], ...light([1.7, 1.15, 0.55], 6, 1.6) }),
    // Canvas and hair, two places, a big button in the middle, looking a little to the side.
    'confins-cheval': (entity, game) => {
      const whole = !entity.id.startsWith('confins.bone') || !!game?.townQuests?.completed?.includes('confins.tale2'), gap = whole ? 0 : 0.34, sag = whole ? 0 : -0.3;
      return { tall: 2, mark: '?', yaw: 0, parts: [...sides(s => [part('ball', s * (0.4 + gap), 0.62 + sag, 0, [0.94, 0.72, 0.62], s < 0 ? TOILE : dim(TOILE, 0.92), CLOTH), ...sides(z => [part('pillar', s * (0.55 + gap), 0, z * 0.17, [0.17, 0.8 + sag, 0.17], z < 0 ? DARK : [0.42, 0.36, 0.46], CLOTH)])]), ...(whole ? [part('ball', 0, 0.84, 0.3, [0.28, 0.28, 0.1], RED, WOOD)] : []),
        part('taper', -0.74 - gap, 0.98 + sag, 0.02, [0.42, 0.66, 0.36], TOILE, CLOTH), part('ball', -0.92 - gap, 1.44 + sag, 0.08, [0.68, 0.4, 0.36], TOILE, CLOTH), part('ball', -1.18 - gap, 1.42 + sag, 0.12, [0.26, 0.26, 0.3], [0.94, 0.66, 0.6], CLOTH), ...sides(s => [part('cone', -0.7 - gap, 1.74 + sag, 0.06 + s * 0.12, [0.13, 0.26, 0.12], TOILE, CLOTH), part('ball', -0.92 - gap, 1.6 + sag, 0.08 + s * 0.17, [0.13, 0.14, 0.08], WHITE, SNOW), part('ball', -0.93 - gap, 1.62 + sag, 0.1 + s * 0.2, [0.06, 0.08, 0.05], INK, SNOW)]),
        ...row(5, i => part('ball', -0.58 - gap + i * 0.03, 1.68 - i * 0.14 + sag, 0, [0.2, 0.22, 0.16], [0.5, 0.26, 0.14], CLOTH)), part('taper', 0.88 + gap, 0.5 + sag, 0, [0.2, 0.56, 0.16], [0.5, 0.26, 0.14], CLOTH)] };
    },
    // Leaves over it; swept aside once it is read.
    'confins-page': (entity, game) => { const read = told(game, 'read:' + entity.id), leaves = row(read ? 5 : 11, i => { const a = i * 2.4, r = read ? 0.62 : 0.13 * Math.sqrt(i + 1); return part('ball', Math.cos(a) * r, 0.02 + (read ? 0 : (11 - i) * 0.012), Math.sin(a) * r * 0.8, [0.32, 0.09, 0.24], [[0.9, 0.42, 0.16], [0.78, 0.24, 0.14], [0.96, 0.68, 0.22]][i % 3], CLOTH); });
      return { tall: 0.5, mark: read ? null : '?', yaw: 0, parts: [...leaves, part('block', 0.05, read ? 0.03 : 0.1, 0.06, [0.46, 0.03, 0.6], CREAM, CLOTH), ...[-0.12, 0, 0.12].map(z => part('block', 0.05, read ? 0.07 : 0.14, 0.06 + z, [0.32, 0.01, 0.04], INK, CLOTH, FLAT))] }; },
    'confins-vent': storm('vent'), 'confins-eclair': storm('eclair'), 'confins-tole': storm('tole'), 'confins-pois': storm('pois'),
    'confins-caisse': entity => ({ tall: 1.1, mark: '?', yaw: 0, parts: [part('block', 0, 0, 0, [0.94, 0.72, 0.9], OAK, WOOD), part('block', 0, 0.72, 0, [1, 0.1, 0.96], dim(OAK, 1.3), WOOD), ...sides(s => [part('block', s * 0.4, 0, 0.44, [0.12, 0.74, 0.06], DARK, WOOD)]), part('block', 0, 0.26, 0.46, [0.5, 0.2, 0.04], CREAM, CLOTH),
      ...({ 0: [part('tube', 0, 0.84, 0, [0.4, 0.2, 0.4], GOLD, METAL)], 1: [part('ball', 0, 0.82, 0, [0.5, 0.16, 0.5], STEEL, METAL)], 2: [part('cone', 0, 0.82, 0, [0.4, 0.34, 0.24], INK, CLOTH)], 3: turnip(0, 0.84, 0) }[entity.id.split('caisse-')[1]] || [])] }),
    // Half a hull on its side, seen from behind, and a cloth with a slit.
    'confins-coulisse': () => ({ tall: 3, mark: '?', yaw: 0, parts: [...row(7, i => { const a = (i + 0.5) / 7 * Math.PI; return part('block', -Math.cos(a) * 1.7, Math.sin(a) * 2.1 - 0.3, -0.5, [0.62, 0.5, 1.3], i % 2 ? OAK : dim(OAK, 0.82), WOOD); }), part('block', 0, 0, -0.3, [2.7, 1.8, 0.08], TOILE, CLOTH), part('block', 0.1, 0.1, -0.24, [0.14, 1.5, 0.04], [1.5, 0.95, 0.4], EMISSIVE, FLAT), part('block', -0.8, 0, -0.1, [0.5, 0.42, 0.4], DARK, WOOD)], ...light([1.6, 1, 0.45], 4, 1) }),
    // The small house where it is ten past four: one lit window, and steam that never left.
    'confins-maison': (entity, game) => ({ tall: 3.8, mark: '?', yaw: 0, parts: [part('block', 0, 0, -0.5, [3.6, 2, 1.6], [0.82, 0.8, 0.88], STONE), ...[-1.74, 1.74].map(x => part('block', x, 0, 0.3, [0.16, 2, 0.14], DARK, WOOD)), ...row(5, i => part('block', 0, 2 + i * 0.26, -0.5, [4 - i * 0.7, 0.28, 2 - i * 0.14], i % 2 ? [0.34, 0.4, 0.56] : [0.4, 0.46, 0.64], WOOD)), part('block', -1.1, 2.6, -0.8, [0.4, 1, 0.4], [0.6, 0.58, 0.66], STONE),
      part('block', 0.6, 0, 0.32, [0.82, 1.42, 0.1], [0.3, 0.46, 0.42], WOOD), part('block', 0.6, 1.42, 0.34, [1, 0.12, 0.14], DARK, WOOD), part('ball', 0.88, 0.68, 0.4, [0.1, 0.1, 0.08], GOLD, METAL), part('block', 0.6, 0, 0.62, [1, 0.12, 0.4], [0.66, 0.64, 0.7], STONE), ...(game?.townQuests?.choices?.['confins.tale8'] === 'door' ? [part('block', 0.88, 0.5, 0.42, [0.05, 0.2, 0.05], GOLD, METAL)] : []),
      part('block', -0.86, 0.72, 0.32, [1, 0.82, 0.06], DARK, WOOD), ...sides(s => [0, 1].map(j => part('block', -0.86 + s * 0.22, 0.78 + j * 0.37, 0.36, [0.37, 0.32, 0.04], [1.8, 1.25, 0.55], EMISSIVE, FLAT))), ...row(3, i => part('ball', -1.1 + i * 0.1, 3.6 + i * 0.22, -0.8, [0.3 + i * 0.12, 0.2, 0.3], [0.94, 0.94, 1], SNOW))], ...light([1.7, 1.15, 0.5], 6, 1.2) }),
    'confins-malle': trunk,
    'confins-linge': () => ({ tall: 2, mark: '?', yaw: 0, parts: [...sides(s => [part('pillar', s * 1.45, 0, 0, [0.12, 1.9, 0.12], OAK, WOOD)]), part('block', 0, 1.8, 0, [2.9, 0.04, 0.04], CREAM, CLOTH), part('block', -0.8, 0.5, 0, [0.96, 1.3, 0.05], WHITE, CLOTH), part('block', 0.1, 1, 0, [0.5, 0.8, 0.05], [0.7, 0.8, 0.92], CLOTH), ...row(6, i => part('block', 0.64 + (i % 3) * 0.24, 0.9 + Math.floor(i / 3) * 0.44, 0, [0.24, 0.44, 0.05], i % 2 ? RED : CREAM, CLOTH))] }),
    'confins-boite': box,
    // The marks of an act, painted on the boards: a square of colour with a cross, one for each box.
    'confins-marques': entity => ({ tall: 0.2, mark: null, yaw: 0, parts: entity.marks.flatMap(([x, y], n) => { const dx = x - entity.x, dz = y - entity.y, hue = dim(HUES[n], 1.25); return [...sides(s => [part('block', dx + s * 0.4, 0.03, dz, [0.12, 0.03, 0.92], hue, EMISSIVE, FLAT), part('block', dx, 0.03, dz + s * 0.4, [0.92, 0.03, 0.12], hue, EMISSIVE, FLAT)]), part('block', dx, 0.03, dz, [0.34, 0.03, 0.1], hue, EMISSIVE, FLAT), part('block', dx, 0.03, dz, [0.1, 0.03, 0.34], hue, EMISSIVE, FLAT)]; }) }),
    'confins-toile': () => ({ tall: 4, mark: null, yaw: 0, parts: [...sides(s => [part('pillar', s * 5.4, 0, 0, [0.3, 3.9, 0.3], OAK, WOOD), part('ball', s * 5.4, 3.8, 0, [0.42, 0.42, 0.42], GOLD, METAL), ...row(3, i => part('block', s * (5.05 - i * 0.26), 0, 0.12 + (i % 2) * 0.05, [0.26, 3.6, 0.1], i % 2 ? RED : WINE, CLOTH))]), part('block', 0, 0.1, -0.1, [10.6, 1.5, 0.1], [0.5, 0.62, 0.5], CLOTH), part('block', 0, 1.5, -0.1, [10.6, 1.1, 0.1], [0.86, 0.68, 0.58], CLOTH), part('block', 0, 2.5, -0.1, [10.6, 1.2, 0.1], [0.42, 0.5, 0.78], CLOTH),
      ...row(6, i => part('ball', -4 + i * 1.6, 1.1 + (i % 2) * 0.2, -0.05, [2, 0.9, 0.06], i % 2 ? [0.4, 0.52, 0.42] : [0.44, 0.56, 0.4], CLOTH)), ...row(4, i => part('ball', -3.6 + i * 2.3, 2.8 + (i % 2) * 0.3, 0, [1.2, 0.3, 0.06], CREAM, CLOTH)), part('block', 0, 3.6, 0.1, [11, 0.36, 0.2], RED, CLOTH), ...row(12, i => part('ball', -4.95 + i * 0.9, 3.46, 0.14, [0.86, 0.3, 0.12], i % 2 ? GOLD : RED, CLOTH))] }),
    'confins-rampe': () => ({ tall: 0.6, mark: null, yaw: 0, parts: [part('block', 0, 0, 0.1, [4.9, 0.18, 0.4], OAK, WOOD), ...row(6, i => [part('block', -2.05 + i * 0.82, 0.16, 0.14, [0.44, 0.3, 0.08], GOLD, METAL), part('ball', -2.05 + i * 0.82, 0.2, -0.02, [0.18, 0.24, 0.18], LAMP, EMISSIVE, FLAT)])], ...light([1.7, 1.2, 0.6], 5, 0.7) }),
    'confins-sifflet': () => ({ tall: 1.9, mark: '?', yaw: 0, parts: [part('pillar', 0, 0, 0, [0.18, 1.8, 0.18], OAK, WOOD), part('block', 0, 1.12, 0.06, [0.56, 0.46, 0.06], INK, WOOD), part('block', 0, 1.2, 0.11, [0.34, 0.05, 0.02], CREAM, CLOTH), part('block', 0.02, 1.4, 0.14, [0.03, 0.24, 0.03], RED, CLOTH), part('ball', 0.05, 1.28, 0.16, [0.24, 0.17, 0.15], [1.2, 1, 0.5], METAL)], ...light([1.4, 1.1, 0.5], 2.5, 1.3) }),
    'confins-trou': hole,
    'confins-rideau': () => ({ tall: 3.8, mark: '?', yaw: 0, parts: [...folds(10.8, 0.1, 0, 3.5, 24), part('block', 0, 0.02, 0.24, [10.4, 0.04, 0.12], [1.8, 1.2, 0.5], EMISSIVE, FLAT)], ...light([1.6, 1, 0.45], 6, 0.5) }),
    'confins-banc': () => ({ tall: 0.9, mark: '?', yaw: 0, parts: [part('block', 0, 0.42, 0, [4.7, 0.12, 0.56], OAK, WOOD), ...[-1.9, 0, 1.9].map(x => part('block', x, 0, 0, [0.16, 0.44, 0.5], DARK, WOOD))] }),
    'confins-rang': entity => ({ tall: 1, mark: '?', yaw: 0, parts: [part('block', 0, 0.42, 0, [1.9, 0.12, 0.56], dim(OAK, 0.8), WOOD), ...sides(s => [part('block', s * 0.75, 0, 0, [0.14, 0.44, 0.5], DARK, WOOD)]), part('disc', 0, 0.04, 0.42, [1, 1, 0.5], [0.4, 0.34, 0.6], CRYSTAL, FLAT), ...(entity.id.endsWith('fin') ? [...turnip(0, 0.56, 0, 1.2), part('block', 0, 0.68, 0.16, [0.36, 0.06, 0.04], RED, CLOTH)] : [part('disc', 0, 0.06, 0.42, [0.56, 1, 0.26], [0.8, 0.7, 1.4], EMISSIVE, FLAT)])], ...(entity.id.endsWith('fin') ? {} : light([0.8, 0.7, 1.5], 3, 0.5)) }),
  },
  // Skin, hair, leather, shirt, trousers, cloth, lining, clasp.
  people: {
    cunegonde: { colors: ['#e8b896', '#8a8088', '#3a2a2a', '#f8f0e0', '#2c2634', '#b8283a', '#e8b84a', '#ffd868'], variant: 'original', hood: false, cape: false, scale: 0.94, extras: ['bun', 'hat', 'belly', 'buttonhole'] },
    olympe: { colors: ['#d8a080', '#5a2c20', '#a8402c', '#f0dcae', '#5a3a6a', '#7a3c9a', '#e8c868', '#ffe080'], variant: 'mystic', hood: false, cape: true, scale: 1.1, extras: ['long', 'gown'] },
    hilarion: { colors: ['#e2ac8a', '#e8e4e0', '#2a2024', '#4a3a4a', '#241e2a', '#35263e', '#8a2a3a', '#c8c0d0'], variant: 'guard', hood: false, cape: true, scale: 1.02, extras: [] },
    placide: { colors: ['#b8805c', '#3a2c24', '#6a4a30', '#8a9aa8', '#3c4454', '#5a6a78', '#7a8a98', '#c8a860'], variant: 'guard', hood: false, cape: false, scale: 1.2, extras: ['beard', 'belly', 'leatherapron'] },
    fanchon: { colors: ['#f0c8a8', '#d87a34', '#7a5236', '#e8f0c8', '#4a5a4a', '#5a9a78', '#a8d8a8', '#ffe080'], variant: 'scout', hood: false, cape: false, scale: 0.86, extras: ['plaits', 'cap', 'satchel'] },
    marceline: { colors: ['#e8c0a0', '#c8c4c8', '#6a5a50', '#e8e0d8', '#5a5a68', '#6a7a94', '#a8b4c8', '#d8c8a0'], variant: 'original', hood: false, cape: false, scale: 0.88, extras: ['bun', 'shawl', 'skirt'] },
    // A sheet, with two shoes.
    'marceline-drap': { colors: ['#fbf8f4', '#fbf8f4', '#5a3a2c', '#fbf8f4', '#f4f0ea', '#fbf8f4', '#f4f0ea', '#fbf8f4'], variant: 'mystic', hood: true, cape: true, scale: 0.92, extras: ['faceless', 'gown'] },
  },
  // A turnip tied with a red ribbon, a leaf still on.
  charm: { id: 'navet', pieces: [['ball', [0, -0.12, 0.03], [0.3, 0.28, 0.28], '#f6eef2', SNOW], ['ball', [0, -0.02, 0.03], [0.27, 0.18, 0.25], '#a84a98', SNOW], ['cone', [0, -0.34, 0.03], [0.09, 0.14, 0.09], '#f6eef2', SNOW, [180, 0, 0]], ['ball', [-0.07, 0.16, 0.03], [0.1, 0.24, 0.07], '#5a9a3c', CLOTH, [0, 0, 24]], ['ball', [0.07, 0.17, 0.03], [0.1, 0.26, 0.07], '#6cb048', CLOTH, [0, 0, -20]], ['block', [0, 0.08, 0.05], [0.24, 0.06, 0.2], '#d8362c', CLOTH]] },
  species: {
    'confins.bronca': { body: 'shade', tall: 3.2, tint: '#a83a4c', glow: '#ffe8a0', hover: 0.16, holds: 'pages' },
  },
};
