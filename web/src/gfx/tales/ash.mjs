// How what the tale of Les Terres de scories brings is drawn: irons that apologise, a forge
// that was given away piece by piece, and a scale that leans for real.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls = CLS.METAL, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const IRON = [0.42, 0.42, 0.48], STEEL = [0.72, 0.76, 0.84], DARK = [0.2, 0.18, 0.22], WOOD = [0.52, 0.35, 0.22], BEAM = [0.34, 0.23, 0.17], BRASS = [0.95, 0.72, 0.28], RED = [0.82, 0.26, 0.18], PALE = [0.95, 0.93, 0.86], RUST = [0.66, 0.34, 0.2], WALL = [0.44, 0.36, 0.36], HOT = [1.9, 0.75, 0.2];
/** Turned about the axis that comes towards the eye: positive leans to the left. */
const tilt = a => ({ turn: [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1] });
/** A bar from one point to another, in the plane that faces the eye. */
const bar = (x1, y1, x2, y2, z, wide, tint, cls = CLS.METAL) => part('block', x1, y1, z, [wide, Math.hypot(x2 - x1, y2 - y1), wide], tint, cls, tilt(Math.atan2(x1 - x2, y2 - y1)));

// The five things, standing on (x, y), `s` times their size on the ground.
const THINGS = {
  ball: (x, y, z, s) => [part('ball', x, y, z, [0.86 * s, 0.8 * s, 0.86 * s], IRON), part('ball', x - 0.16 * s, y + 0.44 * s, z + 0.27 * s, [0.24 * s, 0.2 * s, 0.14 * s], STEEL),
    ...[-1, 1].map(k => part('block', x + k * 0.26 * s, y + 0.68 * s, z, [0.1 * s, 0.32 * s, 0.1 * s], RED, CLS.WOOD)), part('block', x, y + 0.95 * s, z, [0.62 * s, 0.13 * s, 0.13 * s], RED, CLS.WOOD)],
  shoe: (x, y, z, s) => [0, 1, 2, 3, 4, 5, 6].map(i => { const at = k => { const a = (-50 + k * 40) * Math.PI / 180; return [x + Math.cos(a) * 0.42 * s, y + (0.45 + Math.sin(a) * 0.46) * s]; }; return bar(...at(i), ...at(i + 1), z, 0.17 * s, i % 2 ? STEEL : [0.6, 0.64, 0.74]); })
    .concat([-1, 1].map(k => part('block', x + k * 0.3 * s, y, z, [0.24 * s, 0.12 * s, 0.2 * s], STEEL))),
  keys: (x, y, z, s) => [0, 1, 2, 3, 4, 5].map(i => { const at = k => { const a = k * Math.PI / 3; return [x + Math.cos(a) * 0.28 * s, y + (0.9 + Math.sin(a) * 0.28) * s]; }; return bar(...at(i), ...at(i + 1), z, 0.09 * s, IRON); })
    .concat([[-0.3, 0.12], [0, 0], [0.3, 0.12]].flatMap(([k, up], i) => { const tint = i === 1 ? BRASS : [0.86, 0.5, 0.26]; return [part('block', x + k * s, y + up * s, z + 0.06, [0.1 * s, 0.62 * s, 0.09 * s], tint), part('block', x + (k + 0.1) * s, y + (up + 0.04) * s, z + 0.06, [0.18 * s, 0.1 * s, 0.08 * s], tint), part('block', x + (k + 0.08) * s, y + (up + 0.2) * s, z + 0.06, [0.14 * s, 0.08 * s, 0.08 * s], tint)]; })),
  feather: (x, y, z, s) => [bar(x + 0.34 * s, y, x - 0.3 * s, y + 1.12 * s, z, 0.06 * s, WOOD, CLS.WOOD),
    ...[0.28, 0.44, 0.58, 0.46, 0.26].map((wide, i) => { const t = 0.24 + i * 0.17; return part('block', x + (0.34 - t * 0.64) * s, y + t * 1.12 * s, z + 0.03, [wide * s, 0.2 * s, 0.1 * s], i % 2 ? [0.84, 0.88, 0.98] : PALE, CLS.CLOTH, tilt(0.52)); })],
  oath: (x, y, z, s) => [-1, 1].flatMap(k => { const cx = x + k * 0.42 * s; return [part('block', cx, y, z, [0.6 * s, 0.13 * s, 0.17 * s], RUST), part('block', cx, y + 0.44 * s, z, [0.6 * s, 0.13 * s, 0.17 * s], RUST), part('block', cx + k * 0.24 * s, y + 0.1 * s, z, [0.13 * s, 0.38 * s, 0.17 * s], RUST), part('block', cx - k * 0.22 * s, y + 0.1 * s, z, [0.12 * s, 0.13 * s, 0.17 * s], HOT, CLS.EMISSIVE, { flat: true }), part('block', cx - k * 0.22 * s, y + 0.34 * s, z, [0.12 * s, 0.1 * s, 0.17 * s], HOT, CLS.EMISSIVE, { flat: true })]; }),
};
const lying = (name, tall, s = 1) => () => ({ parts: THINGS[name](0, 0.02, 0, s), tall, mark: '?' });

// --- The scale: one post, one beam, two pans two tiles away. What it reads is the state of the trial.
const TOP = 2.25, REACH = 2, SLOPE = 0.16;
const running = game => (game?.townQuests?.trial?.quest === 'ash.tale3' ? game.townQuests.trial.state : null);
const leanOf = game => running(game)?.lean || 0;
/** How far the end of the beam goes down, on one side (-1 left, 1 right). */
const drop = (lean, side) => Math.sin(lean * SLOPE) * REACH * side;
const post = lean => [part('block', 0, 0, 0, [1, 0.18, 0.72], DARK, CLS.STONE), part('block', 0, 0.16, 0, [0.62, 0.16, 0.5], IRON), part('pillar', 0, 0.3, 0, [0.24, TOP - 0.3, 0.24], IRON),
  ...[-1, 1].map(k => bar(0, TOP + 0.08, k * REACH * Math.cos(lean * SLOPE), TOP + 0.08 - drop(lean, k), 0.02, 0.17, BRASS)), part('ball', 0, TOP - 0.08, 0.05, [0.4, 0.38, 0.34], RED),
  // The needle: straight up when level, over the side that wins.
  bar(0, TOP + 0.2, Math.sin(lean * 0.3) * 0.6, TOP + 0.2 + Math.cos(lean * 0.3) * 0.6, 0.12, 0.1, lean ? RED : [0.5, 1.3, 0.6])];
const pan = (dx, side, lean, held = [], no = false) => {
  const y = TOP - 1.42 - drop(lean, side), top = TOP + 0.06 - drop(lean, side), n = held.length + (no ? 1 : 0), s = n > 2 ? 0.5 : 0.62, at = i => dx + (i - (n - 1) / 2) * Math.min(0.62, 1.5 / n);
  return [...[-1, 1].map(k => bar(dx + k * 0.72, y + 0.1, dx, top, 0, 0.05, STEEL)), part('tube', dx, y, 0, [1.62, 0.13, 1.24], BRASS), part('tube', dx, y + 0.11, 0, [1.4, 0.05, 1.04], [0.62, 0.44, 0.2]),
    ...(no ? [part('ball', at(0), y + 0.15, 0.12, [0.36, 0.34, 0.36], [0.05, 0.04, 0.07], CLS.STONE), part('ball', at(0) - 0.07, y + 0.34, 0.24, [0.1, 0.08, 0.06], [0.75, 0.6, 1])] : []),
    ...held.flatMap((name, i) => THINGS[name](at(i + (no ? 1 : 0)), y + 0.15, 0.08, s))];
};
const panLook = (side, key) => (entity, game) => { const state = running(game); return { parts: pan(0, side, leanOf(game), state?.[key], !!state && side < 0), tall: 1.9, mark: null }; };

// --- The forge: walls, a door, a fire. The roof went on a Tuesday.
const GLOW = { color: [1.9, 0.85, 0.3], radius: 4.5, height: 1 };
function forge({ roof = false, names = 1, lock = false, stool = false }) {
  const paint = [PALE, [0.95, 0.75, 0.3], [0.5, 0.8, 0.95], [0.95, 0.5, 0.4], [0.6, 0.9, 0.55], [0.8, 0.65, 0.95]];
  return [part('block', 0, 0, -0.72, [3, 1.75, 0.18], WALL, CLS.STONE), ...[-1, 1].flatMap(k => [part('block', k * 1.42, 0, -0.1, [0.18, 1.7, 1.2], WALL, CLS.STONE), part('block', k * 0.98, 0, 0.46, [0.98, 1.6, 0.16], [0.54, 0.44, 0.42], CLS.STONE)]),
    part('block', -0.95, 0.42, 0.56, [0.5, 0.5, 0.05], HOT, CLS.EMISSIVE, { flat: true }), part('block', -0.95, 0.42, 0.59, [0.07, 0.5, 0.05], DARK),
    part('block', 0, 0, 0.5, [0.94, 1.5, 0.12], WOOD, CLS.WOOD), part('block', 0, 1.52, 0.52, [1.16, 0.16, 0.2], BEAM, CLS.WOOD),
    ...Array.from({ length: names }, (_, i) => (names > 1 ? part('block', i % 2 ? 0.22 : -0.22, 1.24 - Math.floor(i / 2) * 0.2, 0.58, [0.36, 0.11, 0.04], paint[i], CLS.CLOTH) : part('block', 0, 1.12, 0.58, [0.66, 0.2, 0.04], PALE, CLS.CLOTH))),
    ...(lock ? [part('block', 0.24, 0.5, 0.6, [0.38, 0.44, 0.1], BRASS), part('ball', 0.24, 0.6, 0.67, [0.2, 0.24, 0.08], [0.05, 0.04, 0.07], CLS.STONE)] : [part('ball', 0.3, 0.55, 0.57, [0.2, 0.2, 0.06], names > 1 ? HOT : DARK, names > 1 ? CLS.EMISSIVE : CLS.METAL, names > 1 ? { flat: true } : {})]),
    part('block', 1, 0.2, -0.5, [0.5, 2.3, 0.44], [0.36, 0.28, 0.3], CLS.STONE), part('block', 1, 2.48, -0.5, [0.34, 0.06, 0.3], HOT, CLS.EMISSIVE, { flat: true }),
    ...(roof ? [part('block', 0, 1.72, 0.26, [3.3, 0.16, 0.78], RED, CLS.ROOF), part('block', 0, 1.92, -0.12, [3.1, 0.16, 0.7], [0.68, 0.2, 0.15], CLS.ROOF), part('block', -0.7, 1.9, 0.46, [0.36, 0.1, 0.3], [0.95, 0.6, 0.35], CLS.ROOF)] : [part('block', 0, 1.7, -0.72, [3.05, 0.1, 0.24], BEAM, CLS.WOOD), part('block', -0.5, 1.68, -0.1, [0.13, 0.12, 1.3], BEAM, CLS.WOOD)]),
    ...(stool ? [part('tube', 0.95, 0.42, 1.02, [0.6, 0.12, 0.52], WOOD, CLS.WOOD), ...[-1, 1].map(k => part('pillar', 0.95 + k * 0.18, 0, 1.02, [0.09, 0.44, 0.09], BEAM, CLS.WOOD)), ...THINGS.ball(1.42, 0, 1.02, 0.42), part('pillar', -0.62, 0, 0.96, [0.1, 0.9, 0.1], BEAM, CLS.WOOD), part('block', -0.62, 0.62, 1, [0.82, 0.44, 0.07], PALE, CLS.CLOTH)] : [])];
}
const forgeLook = (how, tall = 2.6) => () => ({ parts: forge(how), tall, mark: '?', light: GLOW });

export default {
  looks: {
    'ash-ball': lying('ball', 1.2), 'ash-shoe': lying('shoe', 1.1), 'ash-keys': lying('keys', 1.3), 'ash-feather': lying('feather', 1.3), 'ash-oath': lying('oath', 0.8),
    // One link, wide open on its engraving, still warm at the heart.
    'ash-link': () => ({ parts: [part('block', 0, 0.04, 0, [1.25, 0.22, 0.34], IRON), part('block', 0, 0.76, 0, [1.25, 0.22, 0.34], IRON), ...[-1, 1].map(k => part('block', k * 0.56, 0.2, 0, [0.24, 0.62, 0.34], STEEL)), part('block', 0, 0.26, 0.04, [0.78, 0.06, 0.28], HOT, CLS.EMISSIVE, { flat: true }), part('block', 0.86, 0.32, 0, [0.5, 0.17, 0.2], DARK)], tall: 1.1, mark: '?', light: { color: [1.6, 0.7, 0.25], radius: 3, height: 0.6 } }),
    'ash-bucket': () => ({ parts: [part('tube', 0, 0, 0, [1.1, 0.72, 1], WOOD, CLS.WOOD), part('tube', 0, 0.14, 0, [1.16, 0.09, 1.06], IRON), part('tube', 0, 0.52, 0, [1.16, 0.09, 1.06], IRON), part('tube', 0, 0.68, 0, [0.94, 0.06, 0.84], [0.06, 0.08, 0.16], CLS.WATER), part('ball', 0.18, 0.72, 0.14, [0.2, 0.05, 0.16], [0.6, 0.7, 0.95]), bar(-0.42, 0.55, -0.8, 1.35, 0.1, 0.09, STEEL), bar(-0.3, 0.55, -0.62, 1.4, 0.16, 0.09, STEEL)], tall: 1.3, mark: '?' }),
    'ash-scale': (entity, game) => ({ parts: post(leanOf(game)), tall: 3, mark: null }),
    'ash-pan-left': panLook(-1, 'left'), 'ash-pan-right': panLook(1, 'right'),
    'ash-scale-flat': () => ({ parts: [...post(0), ...pan(-REACH, -1, 0), ...pan(REACH, 1, 0)], tall: 3, mark: '?' }),
    'ash-forge': forgeLook({ names: 6 }), 'ash-forge-him': forgeLook({ roof: true }), 'ash-forge-door': forgeLook({ roof: true, lock: true }), 'ash-forge-maud': forgeLook({ roof: true, stool: true }),
  },
  charm: { id: 'verrou', pieces: [['tube', [0, 0.1, 0], [0.05, 0.36, 0.05], '#6a5a48', CLS.CLOTH], ['block', [0, -0.36, 0], [0.46, 0.4, 0.08], '#7a7e8c', CLS.METAL], ['block', [0.05, -0.2, 0.08], [0.62, 0.11, 0.1], '#f0b848', CLS.METAL], ['ball', [-0.02, -0.18, 0.16], [0.14, 0.14, 0.12], '#d85038', CLS.METAL], ['block', [0.26, -0.24, 0.07], [0.09, 0.2, 0.09], '#50545e', CLS.METAL]] },
  species: { 'ash.volonte': { body: 'golem', tall: 3.1, tint: '#57484a', glow: '#ffd070', brass: true, bare: true, wears: ['chains'], light: [0.9, 0.55, 0.2], emitter: 'spark' } },
};
