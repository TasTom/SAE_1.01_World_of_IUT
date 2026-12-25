// How the tale of the dry quay is drawn: the ghost tide and its poles, prints and shells, the things
// kept by Malo, the anchor and its rope, the cork belt, and the Fish that has no size.
import { CLS } from '../materials.mjs';
import { LOW, drowned, tide } from '../../ordeals/reef.mjs';

const part = (model, dx, y, dz, scale, tint, cls, more = {}) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls, ...more });
const WOOD = [0.56, 0.4, 0.27], DARK = [0.36, 0.26, 0.2], PALE = [0.86, 0.72, 0.52], CORK = [0.96, 0.62, 0.32], STRAP = [0.28, 0.5, 0.9], BRASS = [1, 0.78, 0.36], IRON = [0.42, 0.46, 0.54], CHALK = [1.05, 1.05, 1], HEMP = [0.86, 0.72, 0.46];
const GHOST = [0.45, 0.85, 1.15], FAINT = [0.3, 0.56, 0.78], SAND = [0.42, 0.32, 0.27], PINK = [1, 0.62, 0.66], ROSE = [0.86, 0.42, 0.5];
const DYED = [[1, 0.45, 0.55], [1, 0.62, 0.3], [0.66, 0.45, 0.95]];

const running = (entity, game) => (game?.townQuests?.trial?.quest === 'reef.tale4' ? { state: game.townQuests.trial.state, at: tide(game.townQuests.trial.state, game.steps) } : null);
// The water each pole draws, never further than nine tiles from it, row by row, once and for all: [x, length, row].
const SHARE = { 'reef.tale-pole1': [22, 31, 34, 50], 'reef.tale-pole2': [31, 39.5, 34, 50], 'reef.tale-pole3': [39.5, 51, 44, 59], 'reef.tale-pole4': [22, 39.5, 51, 57] };
const ROWS = Object.fromEntries(Object.entries(SHARE).map(([id, [from, to, top, bottom]]) => {
  const rows = [];
  for (let y = top; y <= bottom; y++) for (let x = from, begun = null; x <= to + 0.25; x += 0.25) {
    const wet = x < to && drowned(x, y);
    if (wet) begun ??= x; else if (begun !== null) { if (x - begun > 0.6) rows.push([(begun + x) / 2, x - begun, y]); begun = null; }
  }
  return [id, rows];
}));
// A sheet of dim water with rounded shores, and pale wavelets on it that slide a little with each step.
// Before it comes, and before it goes, only the wavelets are there.
const SHEET = [0.2, 0.32, 0.38], WAVE = [0.85, 1.25, 1.35], hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
export const SHEET_DEEP = 1.04;
function water(entity, at) {
  const near = !at.high && at.left <= 8; if (!at.high && !near) return [];
  const parts = [], flat = { flat: true };
  for (const [x, long, y] of ROWS[entity.id]) {
    const dx = x - entity.x, dz = y - entity.y, slide = (at.left % 18) * 0.05;
    if (at.high) parts.push(part('block', dx, 0.1, dz, [long, 0.05, SHEET_DEEP], SHEET, CLS.CRYSTAL, flat), ...[-1, 1].map(s => part('disc', dx + s * long / 2, 0.15, dz, [0.55, 1, 0.52], SHEET, CLS.CRYSTAL, flat)));
    for (let from = 0, i = 0; from < long; from += 2.3, i++) {
      const room = Math.min(2.3, long - from), wide = Math.min(room, 0.7 + hash(x + i, y) * 0.9); if (room < 0.7 || near && (y + i) % 2) continue;
      const at2 = from + wide / 2 + (hash(y, x + i) * 0.7 + slide) % 1 * (room - wide);
      parts.push(part('disc', dx - long / 2 + at2, near ? 0.2 : 0.34, dz + (hash(i, y + x) - 0.5) * 0.6, [wide / 2, 1, near ? 0.13 : 0.18], near ? FAINT : WAVE, CLS.CRYSTAL, flat));
    }
  }
  return parts;
}

function pole(entity, game) {
  const run = running(entity, game), full = !run ? 0.35 : run.at.high ? 1.45 : 0.35 + (1 - run.at.left / LOW) * 1.05;
  return { parts: [part('pillar', 0, 0, 0, [0.2, 1.95, 0.2], PALE, CLS.WOOD), ...[0.3, 0.75, 1.2].map(y => part('block', 0, y, 0, [0.22, 0.2, 0.22], STRAP, CLS.WOOD)), part('block', 0, 1.9, 0, [0.34, 0.1, 0.34], DARK, CLS.WOOD),
    part('tube', 0, full, 0, [0.46, 0.16, 0.46], BRASS, CLS.METAL), ...(run ? water(entity, run.at) : [])], tall: 2.1, mark: run ? null : '?', ...(run?.at.high ? { light: { color: [0.4, 0.9, 1.4], radius: 6, height: 0.8 } } : {}) };
}
// Two small bare feet, heels to the sea. Under water, only a ring.
function print(entity, game) {
  const run = running(entity, game), got = run?.state.got.includes(entity.id);
  if (run?.at.high) return { parts: [part('disc', 0, 0.36, 0, [0.5, 1, 0.4], GHOST, CLS.CRYSTAL, { flat: true }), part('disc', 0, 0.39, 0, [0.34, 1, 0.26], FAINT, CLS.CRYSTAL, { flat: true })], tall: 0.6, mark: null };
  const tint = got ? [0.62, 0.5, 0.42] : SAND;
  return { parts: [part('disc', 0, 0.03, 0, [0.72, 1, 0.6], [0.95, 0.8, 0.66], CLS.SAND, { flat: true }), ...[-1, 1].flatMap(s => [part('disc', s * 0.22, 0.06, 0.16, [0.13, 1, 0.15], tint, CLS.SOIL, { flat: true }), part('disc', s * 0.23, 0.06, -0.08, [0.17, 1, 0.17], tint, CLS.SOIL, { flat: true }),
    ...(got ? [] : [-0.1, 0, 0.1].map((x, i) => part('disc', s * (0.23 + x), 0.06, -0.31 + (i === 2 ? 0.04 : 0), [0.05, 1, 0.06], tint, CLS.SOIL, { flat: true })))])], tall: 0.6, mark: got ? null : '?' };
}
// A great shell: shut on dry sand, wide open with its light when the water is in.
function shell(entity, game) {
  const run = running(entity, game), got = run?.state.got.includes(entity.id), open = run?.at.high && !got;
  const ribs = (y, z, tint) => [-0.36, -0.18, 0, 0.18, 0.36].map(x => part('block', x, y, z, [0.07, 0.1, 0.5 - Math.abs(x) * 0.6], tint, CLS.STONE));
  return { parts: [part('ball', 0, 0, 0, [1.15, 0.44, 0.9], got ? [0.7, 0.6, 0.6] : ROSE, CLS.STONE),
    ...(open ? [part('ball', 0, 0.36, -0.4, [1.2, 0.95, 0.3], PINK, CLS.STONE), ...ribs(0.75, -0.24, CHALK), part('disc', 0, 0.42, 0.02, [0.45, 1, 0.33], [1.1, 0.95, 0.9], CLS.STONE, { flat: true }), part('ball', 0, 0.4, 0.02, [0.34, 0.32, 0.34], [1.3, 1.5, 1.6], CLS.EMISSIVE, { flat: true })]
      : [part('ball', 0, 0.26, -0.02, [1.18, 0.4, 0.92], got ? [0.8, 0.7, 0.7] : PINK, CLS.STONE), ...ribs(0.6, 0, got ? [0.9, 0.84, 0.84] : CHALK), part('block', 0, 0.3, 0.42, [0.8, 0.05, 0.08], DARK, CLS.STONE)])],
  tall: open ? 1.4 : 0.8, mark: open || !run ? '?' : null, ...(open ? { light: { color: [0.9, 1.3, 1.5], radius: 4, height: 0.8 } } : {}) };
}

// A wheel on two trestles. Bare, or with fifty-one fathoms on it, three of its turns dyed.
function reel(full) {
  const wheel = z => [part('block', 0, 0.32, z, [0.12, 1.2, 0.09], WOOD, CLS.WOOD), part('block', 0, 0.86, z, [1.2, 0.12, 0.09], WOOD, CLS.WOOD), ...[[0.32, 0], [1.44, 0]].map(([y]) => part('block', 0, y, z, [0.7, 0.1, 0.1], DARK, CLS.WOOD)), ...[-1, 1].map(s => part('block', s * 0.58, 0.58, z, [0.1, 0.68, 0.1], DARK, CLS.WOOD))];
  return [...wheel(-0.4), ...wheel(0.4), ...[-1, 1].map(s => part('block', 0, 0, s * 0.56, [0.9, 0.12, 0.12], DARK, CLS.WOOD)), part('block', 0, 0, 0.56, [0.12, 0.9, 0.08], DARK, CLS.WOOD),
    part('block', 0, 0.78, 0, [0.26, 0.26, 0.76], PALE, CLS.WOOD), part('block', 0.2, 0.9, 0.62, [0.5, 0.08, 0.08], CHALK, CLS.WOOD),
    ...(full ? [-0.27, -0.14, 0, 0.14, 0.27].map((z, i) => part('ball', 0, 0.52, z, [0.82, 0.8, 0.17], i < 2 ? HEMP : DYED[i - 2], CLS.CLOTH)) : [])];
}
// An old anchor planted by one arm.
const anchor = () => [part('block', 0, 0, 0, [0.17, 1.85, 0.17], IRON, CLS.METAL), part('block', 0, 1.42, 0, [1.05, 0.15, 0.17], WOOD, CLS.WOOD), part('tube', 0, 1.82, 0, [0.36, 0.26, 0.16], IRON, CLS.METAL), part('block', 0, 0.06, 0, [1.3, 0.2, 0.19], IRON, CLS.METAL), ...[-1, 1].flatMap(s => [part('block', s * 0.68, 0.1, 0, [0.17, 0.5, 0.17], IRON, CLS.METAL), part('cone', s * 0.68, 0.55, 0, [0.38, 0.32, 0.2], IRON, CLS.METAL)])];
const board = () => [...[-1, 1].map(s => part('pillar', s * 0.5, 0, -0.05, [0.13, 0.75, 0.13], DARK, CLS.WOOD)), part('block', 0, 0.55, 0, [1.4, 0.95, 0.12], [0.2, 0.27, 0.27], CLS.STONE), part('block', 0, 1.48, 0.01, [1.5, 0.09, 0.16], WOOD, CLS.WOOD), part('block', 0, 0.48, 0.01, [1.5, 0.09, 0.16], WOOD, CLS.WOOD)];
const line = (y, long, tint = CHALK) => part('block', (long - 1.15) / 2, y, 0.08, [long, 0.09, 0.03], tint, CLS.EMISSIVE, { flat: true });

const LOOKS = {
  'reef-pole': pole, 'reef-print': print, 'reef-shell': shell,
  'reef-reel': () => ({ parts: reel(false), tall: 1.7, mark: '?' }),
  // The rope leaves at the height of a knee, from stake to stake, towards the sea.
  'reef-reel-full': () => ({ parts: [...reel(true), part('block', 1.7, 0.62, 0, [2.4, 0.07, 0.07], HEMP, CLS.CLOTH), part('pillar', 2.9, 0, 0, [0.13, 0.78, 0.13], WOOD, CLS.WOOD), part('block', 2.9, 0.58, 0, [0.22, 0.14, 0.2], DYED[1], CLS.CLOTH)], tall: 1.7, mark: '?' }),
  // Four slabs of cork on a strap, much too small for the nail that holds them.
  'reef-belt': () => ({ parts: [part('pillar', 0, 0, -0.12, [0.17, 1.55, 0.17], DARK, CLS.WOOD), part('block', 0, 1.3, -0.12, [0.95, 0.12, 0.13], WOOD, CLS.WOOD), part('block', 0, 0.86, 0.02, [1.1, 0.09, 0.07], STRAP, CLS.CLOTH),
    ...[-0.42, -0.14, 0.14, 0.42].map((x, i) => part('block', x, 0.68 + Math.abs(x) * 0.3, 0.06, [0.23, 0.44, 0.17], i % 2 ? CORK.map(v => v * 0.85) : CORK, CLS.WOOD)), ...[-1, 1].map(s => part('block', s * 0.4, 1.02, 0, [0.07, 0.32, 0.06], STRAP, CLS.CLOTH))], tall: 1.6, mark: '?' }),
  // Three full lines, and one that stops half way.
  'reef-board': () => ({ parts: [...board(), line(1.28, 1.1), line(1.08, 1.1), line(0.88, 1.1), line(0.68, 0.5, [1.3, 0.75, 0.6])], tall: 1.6, mark: '?' }),
  'reef-sum': () => ({ parts: [...board(), line(1.28, 1.1), line(1.12, 1.1), line(0.96, 1.1), line(0.8, 0.55), part('block', 0, 0.62, 0.08, [1.15, 0.12, 0.03], [1.5, 1.05, 0.4], CLS.EMISSIVE, { flat: true })], tall: 1.6, mark: '?' }),
  // Three steps going down to nothing, the last one hollowed.
  'reef-step': () => ({ parts: [part('block', -0.42, 0, 0, [0.42, 0.55, 1.3], [0.68, 0.6, 0.6], CLS.STONE), part('block', 0, 0, 0, [0.44, 0.36, 1.3], [0.76, 0.68, 0.66], CLS.STONE), part('block', 0.44, 0, 0, [0.46, 0.18, 1.3], [0.84, 0.76, 0.72], CLS.STONE), part('disc', 0.44, 0.2, 0, [0.2, 1, 0.36], [0.5, 0.44, 0.46], CLS.STONE, { flat: true }),
    part('pillar', -0.45, 0.5, -0.6, [0.14, 0.75, 0.14], WOOD, CLS.WOOD), part('ball', -0.45, 1.2, -0.6, [0.24, 0.24, 0.24], [1, 0.42, 0.36], CLS.METAL)], tall: 1.5, mark: '?' }),
  // Its rope goes to Katell, four tiles away, with some to spare in a coil.
  'reef-anchor': () => ({ parts: [...anchor(), part('ball', 0, 0.68, 0, [0.42, 0.3, 0.4], HEMP, CLS.CLOTH), part('block', 0.55, 0.36, 0.1, [0.85, 0.09, 0.09], HEMP, CLS.CLOTH), ...[0.62, 0.44, 0.26].map((w, i) => part('disc', 1.35, 0.06 + i * 0.09, 0.2, [w, 1, w * 0.8], i % 2 ? HEMP.map(v => v * 0.7) : HEMP, CLS.CLOTH, { flat: true })), part('block', 2.65, 0.08, 0.06, [2, 0.1, 0.1], HEMP, CLS.CLOTH)], tall: 2.1, mark: '?' }),
  'reef-anchor-free': () => ({ parts: [...anchor(), part('block', 0, 0.76, 0, [0.21, 0.08, 0.21], [0.8, 0.84, 0.9], CLS.METAL)], tall: 2.1, mark: '?' }),
  // Two posts, a flag on each, and a notice. The thread is where one thinks it is.
  'reef-gap': () => ({ parts: [...[-1, 1].flatMap(s => [part('pillar', s * 1.05, 0, 0, [0.15, 1.15, 0.15], WOOD, CLS.WOOD), part('block', s * 1.05, 1.1, 0, [0.2, 0.1, 0.2], CHALK, CLS.WOOD), part('block', s * 0.88, 0.86, 0.02, [0.32, 0.22, 0.04], DYED[0], CLS.CLOTH)]), part('block', 1.05, 0.36, 0.1, [0.62, 0.36, 0.06], PALE, CLS.WOOD), part('block', 1.05, 0.5, 0.14, [0.46, 0.06, 0.02], DARK, CLS.WOOD)], tall: 1.4, mark: '?' }),
};

export default {
  looks: LOOKS,
  charm: { id: 'liege', pieces: [['tube', [0, 0.1, 0], [0.62, 0.07, 0.07], '#4a80e0', CLS.CLOTH], ...[-0.27, -0.09, 0.09, 0.27].map((x, i) => ['block', [x, -0.2 + Math.abs(x) * 0.25, 0], [0.15, 0.36, 0.14], i % 2 ? '#d88a48' : '#f8a858', CLS.WOOD]), ['tube', [0, -0.3, 0.02], [0.66, 0.06, 0.06], '#4a80e0', CLS.CLOTH], ['ball', [0, -0.27, 0.1], [0.14, 0.14, 0.08], '#ffd060', CLS.METAL]] },
  species: { 'reef.poisson': { body: 'fish', tall: 3.1, tint: '#4a9ad0', glow: '#fff0a0', hover: 0.4 } },
};
