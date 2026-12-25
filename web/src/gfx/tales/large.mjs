// "La rue qui flotte": six front doors that stand by themselves, the raft that carries them, a beach marked out
// with pebbles, windows without a house, a hinge on the hip, and a wave full of spoons.
import { CLS } from '../materials.mjs';
import { DOORS, happy, wayOf } from '../../large.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const { WOOD, STONE, METAL, CLOTH, EMISSIVE, CRYSTAL, SNOW } = CLS, FLAT = { flat: true };
const OAK = [0.55, 0.38, 0.25], DARK = [0.28, 0.2, 0.17], CREAM = [0.98, 0.92, 0.8], BRASS = [0.98, 0.76, 0.32], SAND = [0.86, 0.74, 0.5], ASH = [0.6, 0.6, 0.66], STRAW = [0.8, 0.62, 0.34], LIT = [2, 1.4, 0.65], INK = [0.2, 0.15, 0.2], ROPE = [0.78, 0.66, 0.46];
const PAINT = { pelagie: [0.24, 0.44, 0.78], honore: [0.95, 0.74, 0.24], albertine: [0.84, 0.28, 0.22], philemon: [0.28, 0.58, 0.38], josse: [0.26, 0.26, 0.32], colline: [0.62, 0.4, 0.82] };
const sides = make => [-1, 1].flatMap(make), ring = (n, make) => Array.from({ length: n }, (_, i) => make(i / n * Math.PI * 2, i));
const light = (color, radius, height = 1) => ({ light: { color, radius, height } });
const whoIs = entity => entity.id.split('-').at(-1);
// Everything a little smaller and moved: one door serves for the raft, the beach and the back.
const small = (parts, k, x = 0, y = 0, z = 0) => parts.map(p => ({ ...p, dx: p.dx * k + x, y: p.y * k + y, dz: p.dz * k + z, scale: p.scale.map(v => v * k) }));

// What tells one door from another, besides the paint.
const SIGNS = {
  pelagie: [part('block', 0, 1.36, 0.1, [0.42, 0.24, 0.05], BRASS, METAL)],
  honore: [part('block', 0, 0.98, 0.1, [0.5, 0.16, 0.05], BRASS, METAL), part('block', 0, 1.03, 0.13, [0.36, 0.05, 0.03], INK, CLOTH)],
  albertine: [part('ball', 0, 1.24, 0.1, [0.46, 0.28, 0.12], STRAW, CLOTH), ...[-0.1, 0.02, 0.14].map(x => part('block', x, 1.36, 0.17, [0.04, 0.12, 0.03], CREAM, CLOTH))],
  philemon: [part('block', 0, 1.16, 0.1, [0.54, 0.4, 0.04], [0.14, 0.17, 0.17], STONE), ...[0, 1].map(i => part('block', -0.05 + i * 0.05, 1.26 + i * 0.13, 0.13, [0.34 - i * 0.12, 0.04, 0.02], CREAM, CLOTH))],
  josse: ring(8, a => part('ball', Math.cos(a) * 0.2, 1.25 + Math.sin(a) * 0.2, 0.1, [0.12, 0.12, 0.08], BRASS, METAL)).concat(part('ball', 0, 1.13, 0.08, [0.28, 0.28, 0.06], [0.5, 0.75, 0.9], CRYSTAL)),
  colline: [part('ball', 0.28, 0.5, 0.12, [0.13, 0.13, 0.12], BRASS, METAL), part('block', -0.18, 0.62, 0.1, [0.2, 0.04, 0.02], CREAM, CLOTH), ...[[-0.12, 1.3], [0.12, 1.3], [0, 1.44]].map(([x, y]) => part('ball', x, y, 0.09, [0.16, 0.16, 0.06], [1, 0.86, 0.5], CLOTH))],
};
/** One front door in its frame, facing south. `glow`: light under it and in the lantern. */
function door(who, { glow = false, lantern = false } = {}) {
  const paint = PAINT[who];
  return [...sides(s => [part('block', s * 0.5, 0, 0, [0.13, 2, 0.2], OAK, WOOD)]), part('block', 0, 1.94, 0, [1.2, 0.15, 0.24], OAK, WOOD), part('block', 0, 0.04, 0, [0.88, 1.9, 0.12], paint, WOOD),
    ...[0.24, 1.12].flatMap(y => sides(s => [part('block', s * 0.21, y, 0.06, [0.33, y < 1 ? 0.58 : 0.66, 0.04], paint.map(v => v * 0.8), WOOD)])), part('ball', 0.32, 0.92, 0.11, [0.13, 0.13, 0.13], BRASS, METAL), ...SIGNS[who],
    ...(glow ? [part('block', 0, 0.0, 0.1, [0.86, 0.06, 0.05], LIT, EMISSIVE, FLAT)] : []),
    ...(lantern ? [part('block', 0, 2.06, 0.02, [0.05, 0.16, 0.05], DARK, METAL), part('ball', 0, 2.18, 0.02, [0.3, 0.32, 0.3], glow ? LIT : [0.3, 0.3, 0.36], glow ? EMISSIVE : CRYSTAL, glow ? FLAT : {})] : [])];
}
const mat = (z = 0.62) => [part('block', 0, 0.02, z, [0.92, 0.05, 0.5], [0.6, 0.42, 0.24], CLOTH), part('block', 0, 0.06, z, [0.7, 0.02, 0.3], [0.84, 0.3, 0.24], CLOTH, FLAT)];
const pebbles = () => sides(s => sides(t => [part('stoneB', s * 1.1, 0, t * 0.8, [0.34, 0.24, 0.3], ASH, STONE)]));
const flat = (who, stays) => (stays ? small(mat(0), 1.5) : [part('block', 0, 0.05, 0, [2, 0.14, 1], OAK, WOOD), part('block', 0, 0.16, 0, [1.84, 0.08, 0.84], PAINT[who], WOOD), part('ball', 0.05, 0.22, 0.28, [0.14, 0.12, 0.14], BRASS, METAL), ...sides(s => [part('block', s * 0.44, 0.23, 0, [0.62, 0.03, 0.56], PAINT[who].map(v => v * 0.8), WOOD)])]);
const chosen = (game, n, value) => game?.townQuests?.choices['large.tale' + n] === value;
const stateOf = game => (game?.townQuests?.trial?.quest === 'large.tale9' ? game.townQuests.trial.state : null);

// Which doors are aboard, and in what order: the violet one has flown away on the ice, the red one stays under
// its tree, and at the furnace all but one are ashore.
function raft(entity, game) {
  const place = entity.id.split('.')[1], stay = chosen(game, 6, 'stay') && ['tree', 'furnace', 'cursed'].includes(place), lost = place === 'ice' && !game?.townQuests?.events.includes('race:large.tale4');
  const aboard = DOORS.filter(who => (place === 'furnace' ? who === 'colline' : !(who === 'albertine' && stay) && !(who === 'colline' && lost)));
  const parts = [...[-0.9, -0.45, 0, 0.45, 0.9].map((z, i) => part('block', 0, 0.12, z, [4.5, 0.2, 0.42], OAK.map(v => v * (i % 2 ? 0.9 : 1.06)), WOOD)), ...sides(s => [part('block', s * 1.7, 0.02, 0, [0.3, 0.14, 2.3], DARK, WOOD), part('pillar', s * 2.1, 0.3, 0.9, [0.14, 0.5, 0.14], DARK, WOOD), part('ball', s * 2.1, 0.7, 0.9, [0.24, 0.16, 0.24], ROPE, CLOTH)])];
  DOORS.forEach((who, i) => { const x = -1.72 + i * 0.69; if (aboard.includes(who)) parts.push(...small(door(who, { glow: place === 'cursed' }), 0.62, x, 0.32, -0.45), part('block', x, 0.32, 0.12, [0.46, 0.04, 0.28], [0.6, 0.42, 0.24], CLOTH)); });
  // A line between two poles, and somebody's washing.
  parts.push(...sides(s => [part('pillar', s * 2.1, 0.3, -0.95, [0.1, 1.9, 0.1], DARK, WOOD)]), part('block', 0, 2.08, -0.95, [4.2, 0.03, 0.03], ROPE, CLOTH), ...[[-1.4, 0.3], [-0.5, 0.42], [0.6, 0.34], [1.5, 0.4]].map(([x, w], i) => part('block', x, 1.72 - (i % 2) * 0.06, -0.95, [w, 0.36, 0.04], [[0.95, 0.5, 0.42], CREAM, [0.45, 0.66, 0.9], [0.95, 0.78, 0.4]][i], CLOTH)));
  if (chosen(game, 1, 'street')) parts.push(part('block', 0, 0.4, 1.14, [1.7, 0.32, 0.06], CREAM, WOOD), ...[0, 1, 2, 3, 4, 5, 6].map(i => part('block', -0.6 + i * 0.2, 0.49, 1.18, [0.11, 0.14, 0.02], INK, CLOTH)));
  if (chosen(game, 1, 'boat')) parts.push(part('cone', 2.1, 1.3, 0.9, [0.5, 0.7, 0.5], BRASS, METAL, { turn: [1, 0, 0, 0, 0, 1, 0, -1, 0] }), part('pillar', 2.1, 0.7, 0.9, [0.1, 0.6, 0.1], DARK, WOOD));
  if (place === 'ice' && lost) parts.push(part('block', 1.72, 0.62, -0.1, [0.4, 0.06, 0.36], STRAW, WOOD), part('block', 1.72, 0.66, -0.28, [0.4, 0.46, 0.05], STRAW, WOOD), ...sides(s => [part('block', 1.72 + s * 0.16, 0.32, 0.04, [0.05, 0.32, 0.05], OAK, WOOD)]));
  return { parts, tall: 2.3, mark: '?', ...(place === 'cursed' ? light([1.7, 1.15, 0.55], 5, 1) : {}) };
}

export default {
  looks: {
    'large-radeau': raft,
    // Upright on the ice, leaning into the wind, with a wake of snow.
    'large-file': (entity, game) => (game?.townQuests?.events.includes('race:large.tale4') ? { parts: [part('disc', 0, 0.03, 0, [0.9, 1, 0.5], [0.7, 0.8, 0.95], SNOW, FLAT)], tall: 0.3, mark: null }
      : { parts: [...door('colline').map(p => ({ ...p, dx: p.dx + p.y * 0.16 })), ...[0, 1, 2, 3].map(i => part('ball', -0.9 - i * 0.42, 0, 0.1 - (i % 2) * 0.16, [0.52 - i * 0.09, 0.3 - i * 0.05, 0.4 - i * 0.06], [0.94, 0.97, 1], SNOW)), part('block', 0, -0.02, 0, [1.5, 0.08, 0.7], [0.66, 0.84, 0.98], CRYSTAL)], tall: 2.2, mark: '?', ...light([1.1, 0.7, 1.5], 4) }),
    // A line of foam that spells something; a hollow once it is read.
    'large-phrase': (entity, game) => (game?.townQuests?.events.includes('read:' + entity.id)
      ? { parts: [part('disc', 0, 0.04, 0, [0.8, 1, 0.55], [0.5, 0.42, 0.3], STONE, FLAT), part('ball', 0.52, -0.05, 0.1, [0.5, 0.26, 0.4], SAND, SNOW)], tall: 0.4, mark: null }
      : { parts: [part('ball', 0, -0.24, 0, [1.7, 0.46, 0.8], SAND, SNOW), ...[0, 1, 2, 3, 4, 5, 6].map(i => part('ball', -0.66 + i * 0.22, 0.12 + Math.sin(i * 1.7) * 0.03, 0.16 + Math.sin(i * 1.3) * 0.1, [0.17, 0.12, 0.14], [0.9, 1.35, 1.45], EMISSIVE, FLAT))], tall: 0.7, mark: '?', ...light([0.6, 1.3, 1.5], 3.5, 0.6) }),
    // Planks piled, ropes coiled, nails in a tin.
    'large-epave': () => ({ parts: [...[0, 1, 2, 3].flatMap(i => [-0.32, 0.08, 0.46].map((z, j) => part('block', (i % 2) * 0.12 - 0.3 + j * 0.05, i * 0.17, z, [2.3 - i * 0.1, 0.15, 0.36], OAK.map(v => v * (0.72 + ((i + j) % 3) * 0.13)), WOOD))),
      ...[0, 1].flatMap(k => ring(9, a => part('ball', 1.32 + Math.cos(a) * 0.28, 0.02 + k * 0.13, Math.sin(a) * 0.24, [0.2, 0.15, 0.2], ROPE, CLOTH))), part('block', -0.4, 0.7, 0.1, [0.5, 0.24, 0.36], [0.7, 0.36, 0.28], METAL), ...[0, 1, 2, 3].map(i => part('block', -0.55 + i * 0.1, 0.93, 0.1, [0.04, 0.06 + i * 0.03, 0.04], [0.85, 0.88, 0.95], METAL))], tall: 1.2, mark: '?' }),
    'large-seule': () => ({ parts: [...door('albertine', { glow: true }), ...mat(), part('ball', 0.86, 0, 0.3, [0.5, 0.34, 0.4], STRAW, CLOTH), part('ball', 0.86, 0.26, 0.3, [0.4, 0.26, 0.34], [0.88, 0.66, 0.36], CLOTH)], tall: 2.2, mark: '?', ...light([1.7, 1.1, 0.5], 4) }),
    'large-grince': (entity, game) => { const who = whoIs(entity), order = ['philemon', 'josse', 'honore', 'pelagie'], lit = game?.townQuests?.events.includes('row:large.tale7') || game?.townQuests?.row?.quest === 'large.tale7' && order.indexOf(who) < game.townQuests.row.lit; return { parts: [...door(who, { glow: lit, lantern: true }), ...mat()], tall: 2.5, mark: lit ? null : '?', ...(lit ? light([1.7, 1.2, 0.6], 4.5) : {}) }; },
    'large-carnet': () => ({ parts: [part('pillar', 0, 0, 0, [0.7, 0.62, 0.7], OAK, WOOD), part('block', -0.23, 0.64, 0.02, [0.46, 0.09, 0.56], CREAM, CLOTH), part('block', 0.23, 0.64, 0.02, [0.46, 0.09, 0.56], CREAM, CLOTH), ...sides(s => [0, 1, 2, 3].map(i => part('block', s * 0.23, 0.735, -0.14 + i * 0.1, [0.32 - (i % 2) * 0.08, 0.015, 0.035], INK, CLOTH, FLAT))), part('block', 0.44, 0.3, 0.3, [0.3, 0.4, 0.14], [0.5, 0.3, 0.2], CLOTH)], tall: 1, mark: '?' }),
    // A window without a wall, and an evening behind the panes.
    'large-fenetre': entity => { const key = whoIs(entity), glass = key === 'quai' ? [1.35, 1, 0.75] : key === 'cuisine' ? [1.9, 1.3, 0.6] : [1.2, 1.4, 1]; return { parts: [part('block', 0, 0.5, 0, [1.7, 0.14, 0.42], OAK, WOOD), part('block', 0, 0.62, 0, [1.4, 1.3, 0.06], glass, EMISSIVE, FLAT), ...[-0.74, 0, 0.74].map(x => part('block', x, 0.6, 0.02, [0.12, 1.36, 0.18], CREAM, WOOD)), ...[1.22, 1.9].map(y => part('block', 0, y, 0.02, [1.6, 0.1, 0.18], CREAM, WOOD)), ...sides(s => [part('block', s * 1.1, 0.62, 0.06, [0.5, 1.3, 0.08], [0.34, 0.52, 0.66], WOOD)]),
      ...sides(s => [part('pillar', s * 0.7, 0, 0, [0.12, 0.52, 0.12], DARK, WOOD)]), ...(key === 'quai' ? [0, 1, 2, 3].map(i => part('block', -0.45 + i * 0.13, 0.64 + i * 0.1, 0.06, [0.5 - i * 0.1, 0.09, 0.03], [0.5, 0.4, 0.42], STONE)) : key === 'cuisine' ? [part('ball', 0.36, 0.66, 0.08, [0.38, 0.24, 0.08], STRAW, CLOTH), part('block', 0.36, 0.62, 0.07, [0.6, 0.06, 0.05], OAK, WOOD)] : [part('block', -0.37, 1.34, 0.07, [0.5, 0.36, 0.03], [0.14, 0.2, 0.18], STONE), part('block', -0.37, 1.5, 0.09, [0.32, 0.04, 0.02], CREAM, CLOTH)])], tall: 2.2, mark: '?', ...light(glass, 5, 1.2) }; },
    // A door laid flat on the sand, or what Albertine sent in its place.
    'large-porte': (entity, game) => ({ parts: flat(whoIs(entity), whoIs(entity) === 'albertine' && chosen(game, 6, 'stay')), tall: 0.6, mark: '?' }),
    // Four pebbles, and whatever stands between them now, with its lantern.
    'large-place': (entity, game) => {
      const state = stateOf(game), n = Number(whoIs(entity)), there = state ? state.plots[n] : -1, base = [part('disc', 0, 0.03, 0, [2.1, 1, 1.5], [0.98, 0.88, 0.66], SNOW, FLAT), ...pebbles()]; if (there < 0) return { parts: base, tall: 0.5, mark: state ? '?' : null };
      const who = DOORS[there], way = wayOf(game.townQuests.choices), glow = happy(who, DOORS.map((_, i) => state.plots.indexOf(i)), way), alone = who === 'albertine' && way.stays;
      return { parts: [...base, ...(alone ? [...small(mat(0), 1.5), part('pillar', 0.95, 0, -0.3, [0.1, 1.5, 0.1], DARK, WOOD), part('ball', 0.95, 1.46, -0.3, [0.3, 0.32, 0.3], glow ? LIT : [0.3, 0.3, 0.36], glow ? EMISSIVE : CRYSTAL, glow ? FLAT : {})] : [...door(who, { glow, lantern: true }), ...mat()])], tall: 2.5, mark: null, ...(glow ? light([1.8, 1.25, 0.6], 5, 1.6) : {}) };
    },
    'large-chez': (entity, game) => { const who = whoIs(entity), alone = who === 'albertine' && chosen(game, 6, 'stay'); return { parts: [...pebbles(), ...(alone ? [...small(mat(0), 1.5), part('pillar', 0.95, 0, -0.3, [0.1, 1.5, 0.1], DARK, WOOD), part('ball', 0.95, 1.46, -0.3, [0.3, 0.32, 0.3], LIT, EMISSIVE, FLAT)] : [...door(who, { glow: true, lantern: true }), ...mat()])], tall: alone ? 1.9 : 2.5, mark: '?', ...light([1.8, 1.25, 0.6], 5, 1.6) }; },
    // Carried on the back, a little askew.
    'large-portee': (entity, game) => { const state = stateOf(game), who = DOORS[state?.held] || 'colline'; return { parts: who === 'albertine' && chosen(game, 6, 'stay') ? [part('pillar', 0, 1.15, -0.42, [0.34, 0.95, 0.34], [0.6, 0.42, 0.24], CLOTH)] : small(door(who), 0.82, 0, 0.62, -0.5), tall: 2.4, mark: null }; },
    'large-pancarte': (entity, game) => {
      const way = game?.townQuests?.choices['large.tale10'], board = way === 'craie' ? [0.17, 0.2, 0.2] : CREAM, ink = way === 'craie' ? CREAM : INK, letters = way === 'marches' ? 12 : way === 'ici' ? 3 : way === 'craie' ? 8 : 0, wide = way === 'ici' ? 0.3 : 0.12;
      return { parts: [...sides(s => [part('pillar', s * 0.85, 0, 0, [0.14, 1.5, 0.14], OAK, WOOD)]), part('block', 0, 0.85, 0.06, [2.1, 0.66, 0.1], board, WOOD), ...Array.from({ length: letters }, (_, i) => part('block', (i - (letters - 1) / 2) * wide * 1.38, 1.04 + (way === 'ici' ? i * 0.06 : 0), 0.13, [wide * 0.62, way === 'ici' ? 0.34 : 0.22, 0.03], ink, CLOTH)),
        ...(way === 'marches' ? [part('block', 0, 0, 0.7, [1.1, 0.24, 0.5], ASH, STONE)] : way === 'craie' ? [part('block', 0.7, 1.52, 0.06, [0.2, 0.07, 0.07], CREAM, CLOTH)] : way ? [] : [part('pillar', 1.25, 0, 0.3, [0.3, 0.32, 0.3], [0.5, 0.55, 0.6], METAL), part('block', 1.25, 0.26, 0.3, [0.05, 0.42, 0.05], OAK, WOOD)])], tall: 1.8, mark: '?' };
    },
    'large-cloche': () => ({ parts: [...sides(s => [part('pillar', s * 0.6, 0, 0, [0.15, 1.9, 0.15], OAK, WOOD)]), part('block', 0, 1.84, 0, [1.5, 0.15, 0.18], OAK, WOOD), part('cone', 0, 0.98, 0, [0.82, 0.88, 0.82], BRASS, METAL), ...ring(12, a => part('ball', Math.cos(a) * 0.4, 0.94, Math.sin(a) * 0.4, [0.2, 0.13, 0.2], BRASS.map(v => v * 0.85), METAL)), part('ball', 0, 0.84, 0, [0.16, 0.18, 0.16], DARK, METAL), part('ball', 0.2, 1.24, 0.26, [0.16, 0.13, 0.1], [0.5, 0.7, 0.55], STONE)], tall: 2.1, mark: '?' }),
    'large-barque': () => ({ parts: [...sides(s => [part('block', 0, 0.1, s * 0.42, [1.9, 0.46, 0.12], PAINT.colline, WOOD), part('block', 0, 0.54, s * 0.42, [2, 0.08, 0.16], CREAM, WOOD), part('block', s * 1.02, 0.16, 0, [0.14, 0.52, 0.62], PAINT.colline.map(v => v * 0.86), WOOD)]), part('block', 0, 0.06, 0, [1.9, 0.08, 0.8], OAK, WOOD), part('block', 0.1, 0.36, 0, [0.3, 0.07, 0.8], OAK, WOOD), part('pillar', -0.3, 0.1, 0, [0.09, 1.7, 0.09], OAK, WOOD), part('block', -0.02, 0.86, 0, [0.5, 0.7, 0.04], [0.98, 0.82, 0.46], CLOTH), ...[0, 1, 2, 3, 4].map(i => part('block', -0.4 + i * 0.2, 0.28, 0.49, [0.1, 0.13, 0.02], CREAM, CLOTH))], tall: 1.9, mark: '?' }),
  },
  // Skin, hair, leather, shirt, trousers, cloth, lining, clasp.
  people: {
    'large-pelagie': { colors: ['#d8a080', '#b8b4bc', '#5a4030', '#e8dcc8', '#34405e', '#2f4f8c', '#d8483c', '#e8b850'], variant: 'mystic', hood: false, cape: false, extras: ['bun', 'gown', 'shawl'] },
    'large-honore': { colors: ['#e2ac8a', '#6a4020', '#7a4a28', '#f0e4c8', '#3a3a4e', '#d8a030', '#8a5a28', '#f0d070'], variant: 'original', hood: false, cape: false, scale: 1.02, extras: ['cap', 'satchel'] },
    'large-albertine': { colors: ['#c98a62', '#8a3a1c', '#8a6a48', '#f4ecdc', '#6a4a4a', '#c04a38', '#fffaf0', '#e8c070'], variant: 'guard', hood: false, cape: false, scale: 0.98, extras: ['bun', 'skirt', 'apron'] },
    'large-philemon': { colors: ['#7a4a34', '#d8cfc0', '#4a3428', '#f4ecdc', '#3a3a30', '#3c6a4a', '#8aa078', '#d8b060'], variant: 'original', hood: false, cape: true, scale: 1.05, extras: ['hat', 'beard'] },
    'large-josse': { colors: ['#b8b48c', '#f0ece4', '#4a4a56', '#d8c8a0', '#2c3a4a', '#3a4a5a', '#7a8a9a', '#c8a060'], variant: 'guard', hood: false, cape: false, scale: 1.02, extras: ['greatbeard', 'cap', 'belly'] },
    'large-colline': { colors: ['#e8b896', '#3a2418', '#8a5a38', '#f8e0a0', '#5a4a6a', '#9a68cc', '#c8a0e8', '#fff0d0'], variant: 'scout', hood: false, cape: false, extras: ['plaits', 'skirt'] },
  },
  // Two leaves of steel, a brass pin through them, three screws and a rust stain.
  charm: { id: 'gond', pieces: [['block', [-0.12, -0.12, 0.02], [0.2, 0.36, 0.05], '#aab4c4', METAL], ['block', [0.12, -0.12, 0.02], [0.2, 0.36, 0.05], '#8c98ac', METAL], ['tube', [0, -0.16, 0.05], [0.08, 0.46, 0.08], '#e8b850', METAL], ['ball', [0, 0.16, 0.05], [0.12, 0.1, 0.12], '#f0cc70', METAL], ...[0, -0.12, -0.24].map(y => ['ball', [-0.13, y, 0.06], [0.05, 0.05, 0.04], '#4a4250', METAL]), ['ball', [0.13, -0.2, 0.05], [0.1, 0.12, 0.03], '#b8643c', CLOTH]] },
  species: { 'large.rapporteuse': { body: 'wave', tall: 3.3, tint: '#3a86b0', glow: '#d8fff4' } },
};
