// "Onze bougies de retard": a cloth in the grass with fifteen plates and a cake of eleven candles, chairs that
// came out of the ground, walnuts, a slate as big as a door, an open suitcase, and a candle on the hip.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE, FOLIAGE, FLOWER } = CLS, FLAT = { flat: true };
const OAK = [0.55, 0.38, 0.25], DARK = [0.28, 0.2, 0.17], CREAM = [0.98, 0.92, 0.8], WHITE = [1.05, 1.02, 0.96], BRASS = [0.98, 0.76, 0.32], RED = [0.82, 0.28, 0.26], ROSE = [0.98, 0.62, 0.7], SKY = [0.55, 0.7, 0.95], NUT = [0.62, 0.42, 0.24], SLATE = [0.16, 0.19, 0.2], FLAME = [2.2, 1.5, 0.5];
const light = (color, radius, height = 1) => ({ light: { color, radius, height } });
const has = (game, event) => !!game?.townQuests?.events.includes(event);
const done = (game, quest) => !!game?.townQuests?.completed.includes(quest);
const ring = (n, make) => Array.from({ length: n }, (_, i) => make(i / n * Math.PI * 2, i));

// A plate with its spoon; `cup` changes the colour of the glass beside it.
const plate = (x, z, cup) => [part('disc', x, 0.62, z, [0.62, 1, 0.5], WHITE, CLOTH, FLAT), part('disc', x, 0.63, z, [0.36, 1, 0.3], SKY, CLOTH, FLAT), part('block', x + 0.42, 0.63, z, [0.06, 0.02, 0.36], BRASS, METAL), part('pillar', x - 0.4, 0.62, z - 0.12, [0.16, 0.24, 0.16], cup, CLOTH)];
// The cake, and its eleven candles: lit until they are blown out for good.
function cake(game) {
  const lit = !done(game, 'fete.tale17'), candles = ring(11, (a, i) => { const x = Math.cos(a) * 0.46, z = Math.sin(a) * 0.3;
    return [part('pillar', x, 1.08, z, [0.07, 0.24, 0.07], [ROSE, SKY, CREAM][i % 3], CLOTH), ...(lit ? [part('ball', x, 1.32, z, [0.08, 0.14, 0.08], FLAME, EMISSIVE, FLAT)] : [part('ball', x, 1.32, z, [0.04, 0.05, 0.04], DARK, STONE)])]; }).flat();
  return [part('pillar', 0, 0.62, 0, [1.3, 0.3, 0.92], [0.86, 0.62, 0.36], CLOTH), part('pillar', 0, 0.9, 0, [1.36, 0.1, 0.96], ROSE, CLOTH), part('pillar', 0, 0.99, 0, [1.12, 0.1, 0.8], CREAM, CLOTH), ...candles];
}
function cloth(entity, game) {
  const cups = [RED, SKY, BRASS, ROSE], xs = [-9, -6, -3, 0, 3, 6, 9];
  const parts = [part('block', 0, 0.5, 0, [19.4, 0.12, 1.9], WHITE, CLOTH), ...[-1, 1].map(s => part('block', 0, 0.3, s * 0.95, [19.4, 0.22, 0.06], CREAM, CLOTH)), ...ring(18, (_, i) => part('block', -9.2 + i * 1.08, 0.3, 0.99, [0.3, 0.14, 0.03], RED, CLOTH)),
    ...xs.map(x => part('block', x, 0, 0, [0.2, 0.5, 1.4], OAK, WOOD)), ...xs.flatMap((x, i) => [...plate(x, -0.58, cups[i % 4]), ...plate(x, 0.58, cups[(i + 2) % 4])]), ...plate(-8, 0, RED),
    ...cake(game), ...[-5, 5].flatMap(x => [part('pillar', x, 0.62, 0, [0.6, 0.38, 0.6], [0.5, 0.56, 0.68], METAL), part('ball', x, 0.98, 0, [0.5, 0.22, 0.5], [0.86, 0.62, 0.26], CLOTH)]),
    ...[-7.5, -2.2, 2.2, 7.5].flatMap((x, i) => [part('pillar', x, 0.62, 0.1, [0.18, 0.26, 0.18], SKY, CLOTH), ...ring(5, (a, k) => part('ball', x + Math.cos(a) * 0.14, 0.98 + (k % 2) * 0.12, 0.1 + Math.sin(a) * 0.1, [0.14, 0.13, 0.14], [ROSE, RED, BRASS, CREAM][(i + k) % 4], FLOWER))]),
    // The letter nobody signed, once the last question is asked.
    ...(has(game, 'trial:fete.tale17') ? [part('block', 1.15, 0.63, 0.45, [0.6, 0.02, 0.36], CREAM, CLOTH), part('ball', 1.15, 0.65, 0.45, [0.1, 0.05, 0.1], [0.3, 0.28, 0.36], STONE)] : [])];
  return { parts, tall: 1.8, mark: null, ...light([1.7, 1.15, 0.6], 7, 1.4) };
}
const chair = (x, z, legs = 4) => [...[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].slice(0, legs).map(([a, b]) => part('block', x + a, 0, z + b, [0.07, 0.46, 0.07], OAK, WOOD)), part('block', x, 0.46, z, [0.48, 0.08, 0.48], [0.76, 0.54, 0.32], WOOD),
  ...[-0.2, 0.2].map(a => part('block', x + a, 0.52, z - 0.2, [0.07, 0.6, 0.07], OAK, WOOD)), part('block', x, 0.92, z - 0.2, [0.46, 0.16, 0.06], [0.76, 0.54, 0.32], WOOD)];
function walnuts(entity, game) {
  if (has(game, 'read:' + entity.id)) return { parts: [part('disc', 0, 0.02, 0, [0.7, 1, 0.5], [0.45, 0.55, 0.28], FOLIAGE, FLAT)], tall: 0.2, mark: null };
  return { parts: [...ring(9, (a, i) => part('ball', Math.cos(a) * (0.16 + (i % 3) * 0.1), 0.02, Math.sin(a) * (0.12 + (i % 3) * 0.07), [0.24, 0.2, 0.22], NUT.map(v => v * (0.85 + (i % 3) * 0.14)), WOOD)), part('disc', 0.36, 0.03, -0.2, [0.4, 1, 0.24], [0.9, 0.68, 0.2], FOLIAGE, FLAT)], tall: 0.6, mark: '?' };
}
// VIOLETTE in chalk: eight letters, a few strokes each.
const STROKES = { V: [[-0.05, 0.02, 0.04, 0.34], [0.07, 0.02, 0.04, 0.34]], I: [[0, 0.02, 0.04, 0.34]], O: [[-0.07, 0.02, 0.04, 0.34], [0.07, 0.02, 0.04, 0.34], [0, 0.34, 0.16, 0.04], [0, 0, 0.16, 0.04]], L: [[-0.06, 0.02, 0.04, 0.34], [0.01, 0, 0.16, 0.04]],
  E: [[-0.06, 0.02, 0.04, 0.34], [0.01, 0.34, 0.14, 0.04], [0, 0.17, 0.12, 0.04], [0.01, 0, 0.14, 0.04]], T: [[0, 0.02, 0.04, 0.34], [0, 0.34, 0.18, 0.04]] };
const slate = (entity, game) => ({ parts: [...[-1, 1].map(s => part('pillar', s * 1.3, 0, 0, [0.14, 2.3, 0.14], OAK, WOOD)), part('block', 0, 0.62, 0, [2.5, 1.5, 0.1], SLATE, STONE), part('block', 0, 2.08, 0, [2.7, 0.14, 0.18], OAK, WOOD), part('block', 0, 0.54, 0.05, [2.6, 0.1, 0.22], OAK, WOOD),
  part('block', 0.7, 0.66, 0.14, [0.22, 0.06, 0.06], CREAM, CLOTH), ...(done(game, 'fete.tale14') ? [...'VIOLETTE'].flatMap((letter, i) => STROKES[letter].map(([x, y, w, h]) => part('block', -0.98 + i * 0.28 + x, 1.2 + y, 0.07, [w, h, 0.02], CREAM, CLOTH, FLAT))) : [part('block', 0.5, 0.9, 0.07, [0.6, 0.04, 0.02], CREAM, CLOTH, FLAT)])], tall: 2.5, mark: done(game, 'fete.tale14') ? null : '?' });
const suitcase = () => ({ parts: [part('block', 0, 0.05, 0.05, [1.05, 0.28, 0.7], [0.55, 0.34, 0.24], WOOD), part('block', 0, 0.3, -0.32, [1.05, 0.66, 0.1], [0.55, 0.34, 0.24], WOOD), part('block', 0, 0.33, -0.25, [0.9, 0.56, 0.02], [0.82, 0.5, 0.44], CLOTH), ...[-0.3, 0.3].map(x => part('block', x, 0.05, 0.41, [0.14, 0.28, 0.02], BRASS, METAL)),
  part('block', -0.2, 0.34, 0.05, [0.42, 0.05, 0.3], WHITE, CLOTH), part('block', 0.22, 0.34, 0.12, [0.34, 0.05, 0.24], [0.62, 0.62, 0.66], CLOTH), part('block', 0.24, 0.4, -0.04, [0.3, 0.02, 0.22], CREAM, CLOTH), ...[0, 1, 2].map(i => part('block', 0.16 + i * 0.08, 0.43, -0.04, [0.02, 0.02, 0.16], RED, CLOTH, FLAT))], tall: 1, mark: '?' });
const oneChair = () => ({ parts: [...chair(0, 0), part('ball', 0, 0.52, 0.02, [0.42, 0.16, 0.42], RED, CLOTH)], tall: 1.4, mark: '?' });
const chairs = () => ({ parts: ring(15, (_, i) => chair((i % 5) * 0.78 - 1.56, Math.floor(i / 5) * 0.7 - 0.7, i === 14 ? 3 : 4)).flat(), tall: 1.3, mark: '?' });

export default {
  looks: { 'fete-nappe': cloth, 'fete-chaises': chairs, 'fete-noix': walnuts, 'fete-ardoise': slate, 'fete-valise': suitcase, 'fete-chaise': oneChair },
  people: {},
  // A new candle, its wick still white, tied with a red thread.
  charm: { id: 'douzieme', pieces: [['tube', [0, -0.18, 0.04], [0.12, 0.42, 0.12], '#f8ecd8', CLOTH], ['tube', [0, 0.1, 0.04], [0.03, 0.1, 0.03], '#fffaf0', CLOTH], ['hoop', [0, -0.12, 0.04], [0.18, 0.06, 0.18], '#e0504a', CLOTH], ['ball', [0, -0.42, 0.04], [0.14, 0.06, 0.14], '#e8b850', METAL]] },
  species: { 'fete.contretemps': { body: 'alarmclock', tall: 2.7, tint: '#c8a05a', glow: '#fff0b0' }, 'fete.empechement': { body: 'luggager', tall: 3.4, tint: '#8a5a4c', glow: '#ffdca0' } },
};
