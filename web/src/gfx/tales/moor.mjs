// How the tale of the moor is drawn: six pierced stones that turn, a wind, a kettle that was never cold.
import { CLS } from '../materials.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const ROCK = [0.66, 0.64, 0.7], PALE = [0.84, 0.82, 0.86], WHITE = [0.98, 0.96, 0.9], COPPER = [0.95, 0.52, 0.26], SHADE = [0.62, 0.3, 0.16], ROPE = [0.92, 0.72, 0.36], CLAY = [0.36, 0.56, 0.78], SOOT = [0.2, 0.17, 0.18],
  LEATHER = [0.58, 0.34, 0.2], HEATHER = [0.74, 0.42, 0.78], STRAW = [0.9, 0.78, 0.4], AIR = [0.7, 1.35, 1.5], SUNG = [1.8, 1.25, 0.45], SOLE = [0.95, 0.86, 0.66];
const flat = { flat: true };

// The same six directions, ropes and legs as in ordeals/moor.mjs (north, east, south, west).
const GOAL = [1, 2, 1, 0, 1, 2], ASKEW = [3, 0, 2, 3, 0, 1], LEG = [6, 6, 7, 6, 6, 6], WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const ROPES = { 1: [3, 6], 2: [0, 6], 3: [0, 6], 4: [1, 6] };
function windOf(game) {
  const quests = game?.townQuests, trial = quests?.trial;
  if (trial?.quest === 'moor.tale3') { const lost = trial.state.turns.findIndex((dir, i) => dir !== GOAL[i]); return { turns: trial.state.turns, reach: lost < 0 ? 6 : lost }; }
  return quests?.events.includes('trial:moor.tale3') ? { turns: GOAL, reach: 6 } : { turns: ASKEW, reach: 0 };
}
// Two uprights and a lintel, open along the way it faces; the beak on top shows that way from everywhere.
function stone(entity, game) {
  const i = +entity.id.slice(-1) - 1, { turns, reach } = windOf(game), dir = turns[i], sings = i < reach, [ux, uz] = WAY[dir];
  const set = (model, along, across, y, [long, high, wide], tint, cls, more) => part(model, ux * along - uz * across, y, uz * along + ux * across, ux ? [long, high, wide] : [wide, high, long], tint, cls, more);
  const parts = [
    set('pillar', 0, -0.46, 0, [0.6, 1.72, 0.4], ROCK, CLS.STONE), set('pillar', 0, 0.46, 0, [0.6, 1.72, 0.4], ROCK, CLS.STONE), set('block', 0, 0, 0, [0.5, 0.34, 0.6], ROCK, CLS.STONE),
    set('block', -0.04, 0, 1.68, [0.76, 0.36, 1.36], PALE, CLS.STONE), set('block', 0.6, 0, 1.73, [0.6, 0.27, 0.5], PALE, CLS.STONE),
    set('block', 1.02, 0, 1.75, [0.36, 0.24, 0.34], sings ? SUNG : [0.95, 0.36, 0.24], sings ? CLS.EMISSIVE : CLS.CLOTH, sings ? flat : {}),
  ];
  // White pebbles at its foot, always on the side one looks from.
  for (let n = 0; n <= i; n++) parts.push(part('ball', (n % 3 - (Math.min(i, 2)) / 2) * 0.32, 0.02, 0.82 + (n > 2 ? 0.3 : 0), [0.26, 0.22, 0.26], WHITE, CLS.SNOW));
  // Its rope goes from its neck down to the foot of the one it pulls.
  if (ROPES[i]) {
    const [to, far] = ROPES[i], [rx, rz] = WAY[to];
    for (const side of [-0.46, 0.46]) parts.push(set('block', 0, side, 0.98, [0.7, 0.13, 0.5], ROPE, CLS.CLOTH));
    for (let n = 0; n < 5; n++) { const a = 0.95 + n * (far - 1.7) / 4, long = (far - 1.7) / 4 + 0.06; parts.push(part('block', rx * a, Math.max(0.1, 0.78 - n * 0.24), rz * a, rx ? [long, 0.12, 0.12] : [0.12, 0.12, long], ROPE, CLS.CLOTH)); }
  }
  // The wind itself, from this stone to the next.
  if (sings) for (let n = 0; n < 4; n++) parts.push(set('block', 1.7 + n * (LEG[i] - 2.4) / 3.4, 0, 1.3, [0.62, 0.07, 0.12], AIR, CLS.EMISSIVE, flat));
  return { parts, tall: 2.2, mark: null, ...(sings ? { light: { color: [1.5, 1.1, 0.5], radius: 3.2, height: 1.4 } } : {}) };
}

const ring = (radius, tint = ROCK) => [0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.898 + 0.3; return part('ball', Math.cos(a) * radius, -0.04, Math.sin(a) * radius * 0.85, [0.36, 0.28, 0.32], tint.map(v => v * (i % 2 ? 0.86 : 1.06)), CLS.STONE); });
const kettle = (x, y, z, k = 1) => [
  part('ball', x, y, z, [0.8 * k, 0.66 * k, 0.74 * k], COPPER, CLS.METAL), part('disc', x, y + 0.06 * k, z, [0.3 * k, 1, 0.28 * k], SHADE, CLS.METAL), part('ball', x, y + 0.5 * k, z, [0.46 * k, 0.2 * k, 0.42 * k], SHADE, CLS.METAL), part('ball', x, y + 0.64 * k, z, [0.14 * k, 0.14 * k, 0.14 * k], WHITE, CLS.METAL),
  part('block', x + 0.46 * k, y + 0.28 * k, z, [0.34 * k, 0.14 * k, 0.15 * k], COPPER, CLS.METAL), part('block', x + 0.62 * k, y + 0.36 * k, z, [0.13 * k, 0.28 * k, 0.14 * k], COPPER, CLS.METAL),
  ...[-1, 1].map(s => part('block', x + s * 0.24 * k, y + 0.56 * k, z, [0.06 * k, 0.4 * k, 0.06 * k], SOOT, CLS.METAL)), part('block', x, y + 0.92 * k, z, [0.54 * k, 0.09 * k, 0.1 * k], [0.5, 0.32, 0.2], CLS.WOOD),
];
const bowl = (x, z, full) => [part('ball', x, -0.02, z, [0.4, 0.3, 0.38], CLAY, CLS.CRYSTAL), part('disc', x, 0.27, z, [full ? 0.25 : 0.15, 1, full ? 0.23 : 0.14], full ? WHITE : SOOT, CLS.CRYSTAL)];
const shoe = (x, y, z) => [part('ball', x, y, z, [0.24, 0.2, 0.46], LEATHER, CLS.CLOTH), part('block', x, y - 0.02, z, [0.22, 0.07, 0.44], SOLE, CLS.WOOD)];

export default {
  looks: {
    'moor-stone': stone,
    // Grass and heather in a turning ring, higher and tighter as it climbs.
    'moor-gust': () => ({ parts: [part('disc', 0, 0.05, 0, [0.72, 1, 0.6], [0.52, 0.6, 0.34], CLS.GRASS, flat),
      ...Array.from({ length: 13 }, (_, i) => { const a = i * 0.92, r = 0.74 - i * 0.045; return part('block', Math.cos(a) * r, 0.1 + i * 0.12, Math.sin(a) * r * 0.85, [0.36, 0.09, 0.12], i % 3 === 0 ? HEATHER : i % 3 === 1 ? STRAW : [0.62, 0.82, 0.4], CLS.CLOTH, { yaw: Math.PI / 2 - a }); })], tall: 1.8, mark: null }),
    'moor-kettle': () => ({ parts: [...[[-0.3, 0.1], [0.3, 0.12], [0, -0.28]].map(([x, z]) => part('ball', x, -0.04, z, [0.3, 0.26, 0.28], ROCK, CLS.STONE)), ...kettle(0, 0.18, 0, 1.15), ...bowl(-0.8, 0.42, false), ...bowl(0.72, 0.52, true)], tall: 1.5, mark: '?', light: { color: [1.3, 0.7, 0.35], radius: 3, height: 0.6 } }),
    // Buckled, the sun hat on top, and shoes that have never walked.
    'moor-bag': () => ({ parts: [part('block', 0, 0, 0, [0.95, 0.85, 0.6], LEATHER, CLS.CLOTH), part('block', 0, 0.55, 0.03, [1, 0.36, 0.66], [0.72, 0.44, 0.24], CLS.CLOTH), part('block', 0, 0.12, 0.33, [0.16, 0.6, 0.05], ROPE, CLS.CLOTH), part('block', 0, 0.36, 0.36, [0.28, 0.2, 0.05], [1, 0.82, 0.35], CLS.METAL),
      part('pillar', -0.6, 0.62, 0, [0.09, 0.4, 0.4], ROPE, CLS.CLOTH), part('disc', 0, 0.93, 0, [0.6, 1, 0.5], STRAW, CLS.CLOTH), part('ball', 0, 0.92, 0, [0.6, 0.34, 0.52], STRAW, CLS.CLOTH), part('block', 0, 0.98, 0.02, [0.62, 0.09, 0.54], [0.85, 0.3, 0.26], CLS.CLOTH), ...shoe(0.66, 0.24, 0.18), ...shoe(0.66, 0.5, 0.02)], tall: 1.4, mark: '?' }),
    // A track that goes, turns round, and comes back.
    'moor-rut': () => ({ parts: [part('block', 0, 0.03, 0.1, [0.95, 0.03, 2.2], [0.42, 0.3, 0.2], CLS.SOIL), part('disc', 0, 0.045, -1.05, [0.85, 1, 0.55], [0.42, 0.3, 0.2], CLS.SOIL),
      ...[-0.75, -0.2, 0.35, 0.9].flatMap((z, i) => [part('disc', -0.24 + (i % 2) * 0.12, 0.09, z, [0.1, 1, 0.19], [0.18, 0.12, 0.09], CLS.SOIL, flat), part('disc', 0.24 - (i % 2) * 0.12, 0.09, z + 0.2, [0.1, 1, 0.19], [0.18, 0.12, 0.09], CLS.SOIL, flat)]), part('disc', 0, 0.09, -1.12, [0.19, 1, 0.1], [0.18, 0.12, 0.09], CLS.SOIL, flat),
      ...[-1, 1].flatMap(s => [-0.5, 0.6].map(z => part('ball', s * 0.62, -0.06, z, [0.3, 0.26, 0.5], HEATHER, CLS.FOLIAGE)))], tall: 0.6, mark: '?' }),
    'moor-hearth': () => ({ parts: [part('disc', 0, 0.04, 0, [0.6, 1, 0.5], [0.44, 0.38, 0.34], CLS.SOIL), ...ring(0.72)], tall: 0.5, mark: '?' }),
    // The goodbye, under a bowl turned upside down on the warm stones, and a kettle that looks elsewhere.
    'moor-bowl': () => ({ parts: [part('disc', 0, 0.04, 0, [0.6, 1, 0.5], SOOT, CLS.SOIL), ...ring(0.74), part('block', 0, 0.02, 0.05, [0.74, 0.2, 0.62], PALE, CLS.STONE), part('disc', 0, 0.235, 0.05, [0.33, 1, 0.28], [1.7, 1.1, 0.5], CLS.EMISSIVE, flat), part('cap', 0, 0.24, 0.05, [0.52, 0.32, 0.48], CLAY, CLS.CRYSTAL), part('pillar', 0, 0.54, 0.05, [0.22, 0.07, 0.2], CLAY, CLS.CRYSTAL), ...kettle(-0.95, 0, -0.1, 0.8)], tall: 1, mark: '?', light: { color: [1.6, 1, 0.45], radius: 3.4, height: 0.6 } }),
    'moor-days': () => ({ parts: [...Array.from({ length: 21 }, (_, i) => part('ball', (i % 7 - 3) * 0.29, 0.01, Math.floor(i / 7) * 0.34 - 0.1, [0.22, 0.2, 0.22], WHITE, CLS.SNOW)), ...bowl(0, -0.62, true)], tall: 0.6, mark: '?' }),
    'moor-unpacked': () => ({ parts: [part('block', 0, 0, 0, [0.95, 0.5, 0.6], LEATHER, CLS.CLOTH), part('block', 0, 0.48, 0, [0.8, 0.04, 0.46], SOOT, CLS.CLOTH), part('block', 0, 0.42, -0.36, [0.98, 0.62, 0.08], [0.72, 0.44, 0.24], CLS.CLOTH), part('block', 0, 0.02, 0.55, [0.2, 0.05, 0.5], ROPE, CLS.CLOTH),
      ...[-0.78, 0.78].flatMap(x => [...shoe(x, 0.02, 0.2), part('ball', x, 0.18, 0.06, [0.34, 0.42, 0.34], HEATHER, CLS.FOLIAGE)])], tall: 1.1, mark: '?' }),
    'moor-slate': () => ({ parts: [part('block', 0, 0.1, 0, [1.1, 0.95, 0.12], [0.3, 0.34, 0.42], CLS.STONE), ...[-0.57, 0.57].map(x => part('block', x, 0.02, 0, [0.1, 1.12, 0.16], [0.66, 0.46, 0.28], CLS.WOOD)), part('block', 0, 1.03, 0, [1.24, 0.1, 0.16], [0.66, 0.46, 0.28], CLS.WOOD),
      ...[[0.86, 0.72], [0.72, 0.6]].map(([y, w]) => part('block', -0.08, y, 0.08, [w, 0.05, 0.03], WHITE, CLS.SNOW)), part('block', 0, 0.44, 0.08, [0.66, 0.13, 0.03], WHITE, CLS.SNOW), ...[0.34, 0.27, 0.2].map((y, i) => part('block', 0, y, 0.08, [0.7 - i * 0.08, 0.035, 0.03], WHITE, CLS.SNOW)), ...bowl(-0.42, 0.5, false), ...bowl(0.42, 0.5, false)], tall: 1.3, mark: '?' }),
  },
  charm: { id: 'bouilloire', pieces: [
    ['hoop', [0, -0.02, 0], [0.34, 0.1, 0.3], '#5a3a28', CLS.WOOD, [90, 0, 0]], ['ball', [0, -0.52, 0], [0.46, 0.42, 0.44], '#e08a48', CLS.METAL], ['ball', [0, -0.2, 0], [0.26, 0.13, 0.25], '#a85a30', CLS.METAL], ['ball', [0, -0.09, 0], [0.09, 0.09, 0.09], '#fff4d8', CLS.METAL],
    ['tube', [0, -0.34, 0.2], [0.11, 0.3, 0.11], '#e08a48', CLS.METAL, [40, 0, 0]], ['tube', [0, 0.12, 0], [0.05, 0.22, 0.05], '#8a6a48', CLS.CLOTH],
  ] },
  species: { 'moor.bouilloire': { body: 'teapot', tall: 2.9, tint: '#d07a40', glow: '#ffe0a0' } },
};
