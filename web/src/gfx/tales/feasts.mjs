// The four feasts of the year: what stands on the square of Clairval, who minds it, and what hangs in
// every refuge while it lasts. Text and rules: src/almanac/feasts.mjs.
import { CLS } from '../materials.mjs';
import { FEASTS, placeId } from '../../almanac/feasts.mjs';
import { almanacMark, feastDone, feastStep } from '../../almanac/rules.mjs';
import { season } from '../../almanac/calendar.mjs';
import { FEAST_BY_ID } from '../../almanac/feasts.mjs';

// `roll` leans to the left, `pitch` towards the eye: turned into the matrix the renderer reads.
const turned = (a, b) => { const [c, s, k, t] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return [c, s, 0, -s * k, c * k, t, s * t, -c * t, k]; };
const part = (model, dx, y, dz, scale, tint, cls, { roll = 0, pitch = 0, ...more } = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...(roll || pitch ? { turn: turned(roll, pitch) } : {}), ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE, FOLIAGE, FLOWER, WATER } = { WATER: CLS.CRYSTAL, ...CLS }, FLAT = { flat: true };
const OAK = [0.55, 0.38, 0.25], DARK = [0.3, 0.21, 0.17], PALE = [0.76, 0.58, 0.38], CREAM = [0.98, 0.92, 0.8], SNOW = [0.86, 0.92, 1.04], BRASS = [0.98, 0.76, 0.32], RED = [0.86, 0.26, 0.24], ROSE = [0.98, 0.6, 0.7], SKY = [0.5, 0.68, 0.98], LEAF = [0.44, 0.7, 0.32], PINE = [0.2, 0.42, 0.3], IRON = [0.26, 0.26, 0.32], PUMPKIN = [0.98, 0.52, 0.16], GOLD = [0.94, 0.74, 0.34], VIOLET = [0.64, 0.46, 0.86], FLAME = [2.2, 1.5, 0.5];
const light = (color, radius, height = 1, flicker = false) => ({ light: { color, radius, height, ...(flicker ? { flicker } : {}) } });
const ring = (n, make) => Array.from({ length: n }, (_, i) => make(i / n * Math.PI * 2, i));
const done = (game, id) => !!game?.almanac && feastDone(game, FEAST_BY_ID[id]);
const stepOf = (game, id) => (game?.almanac ? feastStep(game, FEAST_BY_ID[id]) : 0);
const candle = (x, y, z, tall = 0.24, wide = 0.08, tint = CREAM) => [part('pillar', x, y, z, [wide, tall, wide], tint, CLOTH), part('flame', x, y + tall, z, [wide * 1.3, wide * 2.4, wide * 1.3], FLAME, EMISSIVE, { flat: true, sway: 0.1 })];
const legs = (xs, zs, tall) => xs.flatMap(x => zs.map(z => part('block', x, 0, z, [0.1, tall, 0.1], DARK, WOOD)));
const marked = look => (entity, game) => ({ ...look(entity, game), mark: almanacMark(entity, game) });

// Forty-one candles on a stepped board, and one more at the very end, set there by a small hand.
const board = (entity, game) => ({ tall: 1.7, ...light([2, 1.2, 0.5], 7, 1.6, true), parts: [...legs([-1.7, 0, 1.7], [-0.3, 0.3], 0.62),
  ...[0, 1, 2].flatMap(row => [part('block', 0, 0.6 + row * 0.24, 0.34 - row * 0.34, [3.7, 0.08, 0.34], [OAK, PALE, OAK][row], WOOD), ...Array.from({ length: 13 }, (_, i) => candle(-1.68 + i * 0.28, 0.68 + row * 0.24, 0.34 - row * 0.34, 0.12 + ((i * 5 + row * 3) % 4) * 0.045, 0.085, [CREAM, [1, 0.84, 0.66], [0.94, 0.9, 1]][(i + row) % 3])).flat()]),
  part('block', 0, 0.36, 0.52, [3.6, 0.22, 0.05], CREAM, CLOTH), ...Array.from({ length: 12 }, (_, i) => part('block', -1.6 + i * 0.29, 0.44, 0.55, [0.18, 0.03, 0.02], DARK, CLOTH, FLAT)),
  ...(stepOf(game, 'hiver') === 6 || done(game, 'hiver') && game.almanac.ends.hiver === 0 ? candle(2.02, 0.84, 0.1, 0.34, 0.12, RED) : []), part('disc', 0, 0.015, 0.2, [4.4, 1, 1.9], SNOW, STONE, FLAT)] });
const sill = (entity, game) => ({ tall: 1.2, ...light([2.1, 1.2, 0.5], 4, 0.9, true), parts: [part('disc', 0, 0.015, 0, [1.2, 1, 0.9], SNOW, STONE, FLAT), part('block', 0, 0, 0, [0.7, 0.5, 0.34], OAK, WOOD), part('block', 0, 0.5, 0, [0.86, 0.08, 0.46], PALE, WOOD), part('pillar', 0, 0.58, 0, [0.34, 0.05, 0.3], BRASS, METAL),
  ...(done(game, 'hiver') && game.almanac.ends.hiver ? [part('ball', 0, 0.62, 0, [0.12, 0.06, 0.12], CREAM, CLOTH)] : [part('pillar', 0, 0.62, 0, [0.22, 0.12, 0.2], ROSE, CLOTH), part('pillar', 0, 0.72, 0, [0.18, 0.12, 0.16], CREAM, CLOTH), ...candle(0, 0.82, 0, 0.14, 0.13, [1, 0.8, 0.6])]), part('block', 0.24, 0.6, 0.14, [0.26, 0.02, 0.18], CREAM, CLOTH, { yaw: 0.4 })] });
// What was lent comes home: bowls, books, a boot; at the end, something very small and very clean.
function returns(entity, game) {
  const back = stepOf(game, 'printemps') >= 6, left = !done(game, 'printemps') || game.almanac.ends.printemps === 1;
  return { tall: 1.5, parts: [...legs([-1.7, 1.7], [-0.4, 0.4], 0.66), part('block', 0, 0.64, 0, [3.8, 0.1, 1.1], PALE, WOOD), part('block', 0, 0.42, 0.54, [3.7, 0.24, 0.04], [0.62, 0.8, 0.52], CLOTH), ...ring(9, (_, i) => part('block', -1.6 + i * 0.4, 0.34, 0.56, [0.22, 0.12, 0.03], [ROSE, CREAM, SKY][i % 3], CLOTH)),
    ...(back ? [...[-1.4, -0.95].map((x, i) => part('cap', x, 0.98, 0.1, [0.4, 0.26, 0.4], [SKY, RED][i], STONE, { pitch: Math.PI })), ...[0, 1, 2].map(i => part('block', -0.3, 0.74 + i * 0.09, -0.1, [0.46, 0.08, 0.34], [RED, LEAF, VIOLET][i], CLOTH, { yaw: i * 0.3 })), part('pillar', 0.35, 0.74, 0, [0.22, 0.42, 0.26], DARK, CLOTH), part('block', 0.35, 0.74, 0.18, [0.22, 0.14, 0.36], DARK, CLOTH), part('block', 0.85, 0.74, 0.1, [0.3, 0.05, 0.2], CREAM, CLOTH, { yaw: -0.3 })]
      : [part('block', -1.1, 0.74, 0, [0.3, 0.05, 0.2], CREAM, CLOTH, { yaw: 0.2 })]),
    ...(back && left ? [part('disc', 1.5, 0.78, 0.1, [0.34, 1, 0.3], [0.86, 0.96, 1.2], EMISSIVE, FLAT), part('pillar', 1.5, 0.74, 0.1, [0.4, 0.05, 0.36], BRASS, METAL)] : []), part('block', 0, 0.74, -0.42, [1.4, 0.5, 0.06], OAK, WOOD), ...[0.94, 1.08].map(y => part('block', 0, y, -0.38, [1.1, 0.05, 0.02], CREAM, CLOTH, FLAT))] };
}
const bucket = () => ({ tall: 0.9, ...light([0.5, 0.8, 1.5], 3.4, 0.7), parts: [part('taper', 0, 0.62, 0, [1.12, 0.62, 1.12], OAK, WOOD, { pitch: Math.PI }), part('tube', 0, 0.44, 0, [1.12, 0.08, 1.12], IRON, STONE), part('tube', 0, 0.12, 0, [0.96, 0.07, 0.96], IRON, STONE), part('hoop', 0, 0.6, 0, [1.16, 0.08, 1.16], PALE, WOOD), part('disc', 0, 0.63, 0, [0.98, 1, 0.98], [0.4, 0.66, 1.1], EMISSIVE, FLAT), ...ring(4, (a, i) => part('disc', Math.cos(a) * 0.24, 0.65, Math.sin(a) * 0.2, [0.07, 1, 0.07], i ? [1.6, 1.5, 0.9] : [2, 1.9, 1.5], EMISSIVE, FLAT)), part('pillar', 0.78, 0, 0.3, [0.2, 0.22, 0.2], BRASS, METAL)] });
const spyglass = () => ({ tall: 2, parts: [...ring(3, a => part('block', Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26, [0.07, 1.1, 0.07], OAK, WOOD, { roll: Math.cos(a) * 0.32, pitch: -Math.sin(a) * 0.32 })), part('ball', 0, 1.02, 0, [0.24, 0.22, 0.24], BRASS, METAL), part('tube', 0, 0.95, 0.42, [0.2, 1.4, 0.2], BRASS, METAL, { pitch: -0.95 }), part('tube', 0, 1.42, -0.24, [0.28, 0.4, 0.28], [0.5, 0.34, 0.2], WOOD, { pitch: -0.95 }), part('block', 0.6, 0, 0.75, [0.62, 0.36, 0.5], PALE, WOOD)] });
const cauldron = (entity, game) => ({ tall: 2.1, ...light([2.2, 1.1, 0.4], 7, 1, true), emitter: 'ember', parts: [...ring(7, (a, i) => part('block', Math.cos(a) * 0.8, 0.02, Math.sin(a) * 0.6, [0.62, 0.14, 0.16], i % 2 ? DARK : OAK, WOOD, { yaw: -a })), ...ring(4, a => part('flame', Math.cos(a) * 0.4, 0.06, Math.sin(a) * 0.34, [0.3, 0.55, 0.3], [2.1, 0.9, 0.25], EMISSIVE, { flat: true, sway: 0.16 })),
  part('ball', 0, 0.34, 0, [1.9, 1.15, 1.7], [0.15, 0.15, 0.2], STONE), part('tube', 0, 1.22, 0, [1.66, 0.14, 1.5], [0.24, 0.23, 0.3], STONE), part('disc', 0, 1.37, 0, [1.44, 1, 1.28], done(game, 'automne') ? [1.35, 0.8, 0.28] : [1.1, 0.66, 0.26], EMISSIVE, FLAT), ...ring(6, (a, i) => part('ball', Math.cos(a) * 0.42, 1.36, Math.sin(a) * 0.36, [0.17, 0.09, 0.17], [PUMPKIN, LEAF, CREAM][i % 3], CLOTH)), ...[-1, 1].map(s => part('hoop', s * 0.96, 0.9, 0, [0.36, 0.1, 0.36], [0.24, 0.23, 0.3], STONE)), part('tube', 0.4, 1.3, 0, [0.09, 1, 0.09], PALE, WOOD, { roll: -0.4 })] });
const leftovers = () => ({ tall: 0.9, parts: [part('taper', 0, 0.42, 0, [1.08, 0.42, 0.88], PALE, WOOD, { pitch: Math.PI }), part('hoop', 0, 0.36, 0, [1.06, 0.1, 0.86], OAK, WOOD), ...ring(5, (a, i) => part('ball', Math.cos(a) * 0.28, 0.4, Math.sin(a) * 0.2, [0.24, 0.2, 0.22], [PUMPKIN, ROSE, CREAM, LEAF, VIOLET][i], CLOTH)), ...ring(4, (a, i) => part('leafy', Math.cos(a) * 0.36, 0.42, Math.sin(a) * 0.24, [0.05, 0.5, 0.2], LEAF, FOLIAGE, { roll: -Math.cos(a) * 0.7, yaw: i }))] });

// --- In every refuge: one of four things, by the place it hangs ---------------------------------------
const pole = (tall, tint = DARK) => part('block', 0, 0, 0, [0.12, tall, 0.12], tint, WOOD);
const FESTOONS = {
  hiver: [
    () => ({ tall: 2.5, ...light([2, 1.2, 0.5], 4.2, 1.6, true), parts: [part('disc', 0, 0.015, 0, [1.7, 1, 1.4], SNOW, STONE, FLAT), part('block', 0, 0, 0, [0.18, 0.4, 0.18], DARK, WOOD), ...[[1.4, 0.3, 0.9], [1.08, 0.9, 0.85], [0.72, 1.45, 0.85]].flatMap(([wide, y, tall], i) => [part('cone', 0, y, 0, [wide, tall, wide], PINE.map(v => v * (1 + i * 0.12)), FOLIAGE), ...ring(5 - i, a => part('ball', Math.cos(a + i) * wide * 0.38, y + 0.18, Math.sin(a + i) * wide * 0.38, [0.11, 0.13, 0.11], FLAME, EMISSIVE, FLAT))]), part('crystal', 0, 2.18, 0, [0.28, 0.36, 0.28], [2, 1.6, 0.7], EMISSIVE, FLAT)] }),
    () => ({ tall: 1.3, ...light([2.1, 1.2, 0.5], 4, 0.9, true), parts: [part('ball', 0, -0.2, 0, [1.4, 0.62, 1.1], SNOW, STONE), ...candle(-0.3, 0.32, 0.06, 0.34, 0.15), ...candle(0.06, 0.4, -0.08, 0.56, 0.17, RED), ...candle(0.36, 0.3, 0.12, 0.24, 0.14, [1, 0.84, 0.66])] }),
  ],
  printemps: [
    () => ({ tall: 2.9, parts: [pole(2.7, CREAM), part('hoop', 0, 2.36, 0, [0.62, 0.16, 0.62], LEAF, FOLIAGE), ...ring(8, (a, i) => part('block', Math.cos(a) * 0.98, 0.3, Math.sin(a) * 0.98, [0.13, 2.45, 0.13], [ROSE, SKY, GOLD, RED][i % 4], CLOTH, { roll: Math.cos(a) * 0.4, pitch: -Math.sin(a) * 0.4 })), ...ring(8, (a, i) => part('ball', Math.cos(a) * 0.3, 2.36, Math.sin(a) * 0.3, [0.2, 0.18, 0.2], [ROSE, CREAM][i % 2], FLOWER)), part('ball', 0, 2.62, 0, [0.3, 0.3, 0.3], GOLD, METAL)] }),
    () => ({ tall: 1.2, parts: [part('block', 0, 0, 0, [1.1, 0.42, 0.62], PALE, WOOD), ...[-0.3, 0.3].map(x => part('block', x, 0.06, 0.32, [0.1, 0.3, 0.03], OAK, WOOD)), ...ring(9, (a, i) => part('ball', Math.cos(a) * 0.36, 0.46 + (i % 3) * 0.13, Math.sin(a) * 0.18, [0.25, 0.23, 0.25], [ROSE, CREAM, SKY, GOLD][i % 4], FLOWER)), ...ring(6, (a, i) => part('leafy', Math.cos(a) * 0.4, 0.38, Math.sin(a) * 0.2, [0.04, 0.42, 0.18], LEAF, FOLIAGE, { roll: -Math.cos(a) * 0.6, yaw: i }))] }),
  ],
  ete: [
    entity => ({ tall: 2.6, ...light([[2, 1.1, 0.5], [0.8, 1.1, 2], [1.8, 0.8, 1.2]][entity.nth % 3], 5, 2, false), parts: [pole(2.4), part('block', 0, 2.3, 0, [1.5, 0.09, 0.09], DARK, WOOD), ...[-0.62, 0.62].flatMap((x, i) => { const tint = [[1.9, 1, 0.42], [0.7, 1.05, 1.9], [1.8, 0.75, 1.1]][(entity.nth + i) % 3]; return [part('block', x, 2.06, 0, [0.03, 0.26, 0.03], DARK, WOOD), part('ball', x, 1.5, 0, [0.52, 0.6, 0.52], tint, EMISSIVE, { flat: true, sway: 0.06 }), part('pillar', x, 2.04, 0, [0.2, 0.06, 0.2], BRASS, METAL), part('pillar', x, 1.45, 0, [0.2, 0.06, 0.2], BRASS, METAL)]; })] }),
    () => ({ tall: 1.4, ...light([1, 1.1, 1.9], 3.6, 1), parts: [part('block', 0, 0.36, 0, [1.7, 0.1, 0.56], PALE, WOOD), ...[-0.7, 0.7].map(x => part('block', x, 0, 0, [0.14, 0.38, 0.46], DARK, WOOD)), part('block', -0.4, 0.46, 0, [0.6, 0.12, 0.5], SKY, CLOTH, { yaw: 0.15 }), part('pillar', 0.5, 0.46, 0, [0.3, 0.42, 0.3], [1.1, 1.2, 2], EMISSIVE, FLAT), part('pillar', 0.5, 0.86, 0, [0.36, 0.06, 0.36], BRASS, METAL)] }),
  ],
  automne: [
    () => ({ tall: 1.2, ...light([2.1, 0.95, 0.25], 4, 0.6, true), parts: [part('ball', 0, 0, 0, [1.05, 0.82, 0.95], PUMPKIN, CLOTH), ...ring(6, a => part('ball', Math.cos(a) * 0.26, 0.02, Math.sin(a) * 0.24, [0.52, 0.78, 0.5], PUMPKIN.map((v, i) => v * (0.86 + (Math.round(a * 3) % 2) * 0.16)), CLOTH)), part('pillar', 0, 0.76, 0, [0.14, 0.24, 0.14], LEAF, WOOD), ...[-0.2, 0.2].map(x => part('block', x * 1.15, 0.5, 0.46, [0.17, 0.16, 0.2], FLAME, EMISSIVE, FLAT)), ...[-0.27, -0.09, 0.09, 0.27].map((x, i) => part('block', x, i % 3 ? 0.13 : 0.2, 0.5, [0.17, 0.08, 0.14], FLAME, EMISSIVE, FLAT)), part('ball', 0.72, 0, 0.3, [0.44, 0.36, 0.42], GOLD, CLOTH)] }),
    () => ({ tall: 1.9, parts: [...ring(12, (a, i) => part('cone', Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2, [0.17, 1.5 + (i % 3) * 0.14, 0.17], GOLD.map(v => v * (0.84 + (i % 3) * 0.12)), FOLIAGE, { roll: -Math.cos(a) * 0.24, pitch: Math.sin(a) * 0.24 })), part('tube', 0, 0.62, 0, [0.66, 0.16, 0.66], RED, CLOTH), ...ring(3, (a, i) => part('ball', Math.cos(a) * 0.6, 0, 0.3 + Math.sin(a) * 0.2, [0.28, 0.24, 0.28], [RED, LEAF, PUMPKIN][i], CLOTH))] }),
  ],
};
/** What hangs at one of the places of a refuge, today. */
export const festoonLook = (entity, game) => { const shown = FESTOONS[season(game)]; return shown ? { mark: null, ...shown[entity.nth % shown.length](entity) } : { parts: [], tall: 0.1, mark: null }; };

const EXTRAS = { ovide: ['cap', 'beard', 'leatherapron'], berthilde: ['bun', 'gown', 'shawl'], fleurette: ['plaits', 'skirt', 'kerchief'], fantine: ['kerchief', 'skirt', 'apron'], gonzague: ['hat', 'belly'], nanette: ['bun', 'gown', 'apron', 'basket'], ludivine: ['long', 'gown', 'lantern'], timoleon: ['curls'], corneille: ['greatbeard', 'long', 'shawl'], dorothee: ['bun', 'gown', 'apron'], simeon: ['straw', 'beard'], silvere: ['tail', 'satchel'] };
const people = Object.fromEntries(FEASTS.flatMap(feast => feast.people.map(one => [placeId(feast, one.key), { colors: one.colors, variant: EXTRAS[one.key].includes('gown') ? 'mystic' : 'scout', hood: false, cape: one.key === 'silvere', extras: EXTRAS[one.key], light: one.key === 'ludivine' }])));
export default {
  looks: { 'feste-planche': marked(board), 'feste-fenetre': marked(sill), 'feste-table': marked(returns), 'feste-seau': marked(bucket), 'feste-lunette': marked(spyglass), 'feste-marmite': marked(cauldron), 'feste-panier': marked(leftovers) },
  people: { ...people, 'village.quantieme': { colors: ['#d8a888', '#e8e4ec', '#4a3a48', '#f0e8d8', '#3a3448', '#5a4a80', '#c8a050', '#ffe0a0'], variant: 'mystic', hood: false, cape: false, extras: ['bun', 'gown', 'shawl', 'satchel'] } },
  species: {},
};
