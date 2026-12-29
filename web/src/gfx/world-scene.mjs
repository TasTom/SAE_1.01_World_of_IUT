// Turns a logical map (65 x 27 tiles) into a 3D scene: a continuous ground with
// organic edges, and a solid model for everything that blocks the way. Pure
// data, no rendering: collisions and saves are never touched.
import { crumbOf, dressHall, floorOf, furnishRoom, inlaysOf, roomColours, wallsOf } from './rooms.mjs';
import { biome, biomeName, isSunless } from './biomes.mjs';
import { CLS } from './materials.mjs';
import { palette as palette8 } from './actors.mjs';
import { propPlacementsFor } from '../prop-placement.mjs';
import { LANDMARKS } from './landmarks.mjs';
import { NEARLY } from './nearly.mjs';
import { SKYFALL } from './skyfall.mjs';
import { HIDEOUTS } from './hideouts.mjs';
import { RAILWAY } from './railway.mjs';
import { BEDROOM } from './bedroom.mjs';
import { BAKEHOUSE } from './bakehouse.mjs';
import { dressFixtures } from './clairval-crafts.mjs';
import { PARLOUR } from './parlour.mjs';
import { SCHOLAR } from './scholar.mjs';
import { CHAMPIONS } from './champions.mjs';
import { ASSENT } from './assent.mjs';
import { UNBROKEN } from './unbroken.mjs';
import { THRESHOLDS } from './thresholds.mjs';
import { CHALKLAND } from './chalk.mjs';
import { CANDOUR } from './frank.mjs';
import { UNNAMED } from './unnamed.mjs';
import { caveWall } from './caverns.mjs';

export const MARGIN = 14;
const TEXELS = 6;
const HEIGHT_STEPS = 4;

// Follow the two railings out of Clairval. Low lamps on the near bank leave
// the deck visible; the taller pair at the back frame the crossing.
function dressClairval(place, lights, hash) {
  const timber = [0.48, 0.27, 0.15, 1], bronze = [0.72, 0.45, 0.19, 1];
  const lantern = (x, z, h, power) => {
    const part = (model, y, width, height, tint, cls = CLS.METAL) =>
      place(model, x, z, { y, scale: [width, height, width], tint, cls });
    part('pillar', 0, 0.28, h, timber, CLS.WOOD);
    part('taper', 0, 0.46, 0.48, bronze);
    part('taper', h - 0.15, 0.65, 0.2, bronze);
    part('tube', h, 0.5, 0.88, [1, 0.78, 0.32, 1], CLS.CRYSTAL);
    part('cone', h + 0.87, 0.71, 0.34, [0.17, 0.34, 0.32, 1]);
    part('ball', h + 1.18, 0.15, 0.19, bronze);
    lights.push({ x, y: h + 0.42, z, color: [2.85, 1.42, 0.42].map(c => c * power), radius: 5.9 });
  };
  for (const x of [53.35, 60.65]) {
    lantern(x, 12.5, 2.14, 1);
    lantern(x, 16.5, 0.91, 0.61);
  }
  lantern(25.75, 16.5, 2.18, 1.05);
  lantern(19.25, 16.5, 1.9, 0.8);
  lantern(35.54, 18.15, 1.83, 1.05);
  // Flowering banks, with gaps for the road and the river.
  for (const [x, z] of [[25.7, 12], [35.5, 12.1], [27, 20.9], [33.8, 20.8],
    [53.2, 11.5], [58.9, 11.5], [53.1, 17.5], [58.9, 17.5]]) {
    for (let i = 0; i < 5; i++) {
      const u = x + (hash(x * 10, i, 8) - 0.5) * 1.85;
      const v = z + (hash(z * 10, i, 9) - 0.5) * 0.94;
      place('bush', u, v, { scale: [0.88, 0.42, 0.8], yaw: i, flat: true });
      place('flowers', u, v, { y: 0.18, scale: 1.05, yaw: i * 2.3, sway: 0.04, flat: true });
    }
  }
}

const GROUND_BY_COLOR = {
  grass: [CLS.GRASS, 'grass'], moss: [CLS.GRASS, 'moss'], forestfloor: [CLS.GRASS, 'moss'], flower: [CLS.GRASS, 'grass'],
  path: [CLS.PATH, 'path'], cobble: [CLS.PAVING, 'paving'], flagstone: [CLS.PAVING, 'paving'], stonefloor: [CLS.PAVING, 'paving'],
  slate: [CLS.PAVING, 'rock'], rockfloor: [CLS.STONE, 'rock'], water: [CLS.WATER, 'water'], waterdeep: [CLS.WATER, 'water'],
  shore: [CLS.SOIL, 'soil'], wood: [CLS.WOOD, 'wood'], plank: [CLS.WOOD, 'wood'], sand: [CLS.SAND, 'sand'],
  wheat: [CLS.GRASS, 'wheat'], snow: [CLS.SNOW, 'snow'], snowground: [CLS.SNOW, 'snow'], lava: [CLS.LAVA, 'lava'], ash: [CLS.SOIL, 'soil'],
  ice: [CLS.SNOW, 'ice'], marshfloor: [CLS.SOIL, 'soil'], wetground: [CLS.SOIL, 'soil'], crystal: [CLS.PAVING, 'inlay'], copper: [CLS.PAVING, 'brass'], gold: [CLS.PAVING, 'brass'],
  cloth1: [CLS.SOIL, 'cloth1'], cloth2: [CLS.SOIL, 'cloth2'], cloth3: [CLS.SOIL, 'cloth3'], cloth4: [CLS.SOIL, 'cloth4'], thread: [CLS.SOIL, 'seam'], page: [CLS.SOIL, 'page'], script: [CLS.SOIL, 'page'], linen: [CLS.SOIL, 'linen'], china: [CLS.CRYSTAL, 'china'],
};
// Letters three blocks wide and five high, for the stones of a land that is a book.
const LETTERS = { A: '010101111101101', K: '101101110101101', V: '101101101101010', O: '111101101101111', E: '111100110100111', R: '110101110101101', S: '011100010001110', T: '111010010010010', Z: '111001010100111' };
const TREE_COLORS = new Set(['leaf', 'leaflight', 'leafshade']);
const LIQUID = new Set(['water', 'waterdeep', 'lava']);

// Each kind of tree comes in several shapes (see tools/lowpoly/game_trees.py).
const SHAPES = {
  oak: ['oak', 'oak', 'oak2', 'oak3'], ancient: ['ancient', 'ancient2', 'oak3'],
  pine: ['pine', 'pine2'], willow: ['willow', 'willow2'], dead: ['dead', 'dead2'],
  rock: ['rockA', 'rockB', 'rockC'],
};
const GROWTH = { wheat: [['corn', 0.94]], thread: [['stitch', 1]], script: [['stroke', 1]], china: [], linen: [['rubble', 0.004]], page: [['tuft', 0.006], ['rubble', 0.003]], ice: [['rock', 0.006]], forestfloor: biome('darkwood').scatter, wetground: biome('marsh').scatter, ash: biome('abbey').scatter, rockfloor: biome('mountain').scatter };
const LEAFY = new Set([...Object.values(SHAPES).flat().filter(model => !/^(dead|rock)/.test(model)), 'birch']);
// Warm, fresh, cool and dull greens, so neighbours do not blend into one mass.
const FOLIAGE_TINTS = [[0.53, 0.5, 0.45], [0.48, 0.51, 0.47], [0.43, 0.5, 0.54], [0.45, 0.46, 0.44]];

// Needles, books, candles: each drawn from plain solids. `put(model, dx, y, dz, scale, tint)`.
const THINGS = {
  // A reel of thread as big as a barn. `paint` is the colour of its thread.
  spool: ({ wide, tall, paint = 'cloth1' }, { put, tint }) => {
    const wood = { cls: CLS.WOOD };
    put('pillar', 0, 0, 0, [wide, tall * 0.13, wide], tint('wood', 1.1), wood); put('pillar', 0, tall * 0.87, 0, [wide, tall * 0.13, wide], tint('wood', 1.25), wood);
    for (let i = 0; i < 6; i++) put('pillar', 0, tall * (0.13 + i * 0.123), 0, [wide * (i % 2 ? 0.8 : 0.74), tall * 0.125, wide * (i % 2 ? 0.8 : 0.74)], tint(paint, i % 2 ? 1.15 : 0.9), { cls: CLS.SOIL });
    put('disc', 0, tall + 0.01, 0, [wide * 0.4, 1, wide * 0.4], { tint: [0.06, 0.04, 0.05, 1] });
  },
  // Planted in the ground, eye in the air, with what is left of its thread.
  needle: ({ tall, paint = 'cloth1' }, { put, tint, roll }) => {
    const lean = (roll(1) - 0.5) * tall * 0.2, metal = { cls: CLS.METAL }, n = 7;
    for (let i = 0; i < n; i++) { const w = 0.2 + i * 0.045; put('pillar', lean * i / n, tall * i / n * 0.86, 0, [w, tall / n * 0.9, w], tint('metal', 1.1 + i * 0.06), metal); }
    for (const side of [-1, 1]) put('pillar', lean + side * 0.24, tall * 0.84, 0, [0.16, tall * 0.13, 0.2], tint('metal', 1.4), metal);
    put('block', lean, tall * 0.95, 0, [0.62, tall * 0.05, 0.24], tint('metal', 1.5), metal);
    for (let i = 0; i < 5; i++) put('block', lean + 0.3 + i * 0.26, tall * (0.88 - i * i * 0.035), 0.1, [0.32, 0.12, 0.12], tint(paint, 1.2), { cls: CLS.SOIL });
  },
  button: ({ wide, tall, paint = 'cloth4' }, { put, tint }) => {
    put('cap', 0, 0, 0, [wide, tall, wide], tint(paint, 0.9), { cls: CLS.CRYSTAL }); put('cap', 0, tall * 0.55, 0, [wide * 0.66, tall * 0.4, wide * 0.66], tint(paint, 1.2), { cls: CLS.CRYSTAL });
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('rockC', u * wide * 0.12, tall * 0.84, v * wide * 0.12, [wide * 0.12, tall * 0.16, wide * 0.12], { tint: [0.08, 0.05, 0.07, 1] });
  },
  // A feather on its nib.
  quill: ({ tall, paint = 'page' }, { put, tint, roll }) => {
    const lean = (roll(1) < 0.5 ? -1 : 1) * tall * 0.34, n = 9;
    put('crystal', 0, 0, 0, [0.4, tall * 0.16, 0.4], { tint: [0.14, 0.14, 0.2, 1] }, { cls: CLS.METAL });
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = Math.sin(Math.min(1, t * 1.15) * Math.PI) * tall * 0.17 + 0.14; put('block', lean * t * t, tall * (0.12 + t * 0.86), 0, [i < 2 ? 0.2 : w * 2, tall / n * 0.9, 0.14], tint(paint, 0.8 + t * 0.35), { cls: CLS.SNOW, yaw: roll(2) * 0.5 }); }
  },
  inkwell: ({ wide, tall }, { put, tint }) => {
    put('stoneA', 0, 0, 0, [wide, tall * 0.8, wide], tint('crystal', 0.7), { cls: CLS.CRYSTAL }); put('pillar', 0, tall * 0.72, 0, [wide * 0.6, tall * 0.24, wide * 0.6], tint('metal', 1.1), { cls: CLS.METAL });
    put('disc', 0, tall * 0.97, 0, [wide * 0.46, 1, wide * 0.46], { tint: [0.03, 0.03, 0.07, 1] }); put('block', 0, tall * 0.26, wide * 0.42, [wide * 0.5, tall * 0.24, 0.12], tint('page', 1), { cls: CLS.SNOW });
  },
  books: ({ wide, tall }, { put, tint, roll }) => {
    const high = 0.44, n = Math.max(2, Math.round(tall / high));
    for (let i = 0; i < n; i++) {
      const w = wide * (0.72 + roll(i + 3) * 0.28), yaw = (roll(i + 13) - 0.5) * 0.7, paint = ['cloth1', 'cloth2', 'cloth3', 'cloth4'][Math.floor(roll(i + 23) * 4)];
      put('block', 0, i * high, 0, [w, high * 0.94, w * 0.7], tint(paint, 1), { cls: CLS.WOOD, yaw }); put('block', 0.05, i * high + 0.08, w * 0.04, [w * 0.94, high * 0.62, w * 0.7], tint('page', 1.1), { cls: CLS.SNOW, yaw });
    }
  },
  letter: ({ tall }, { put, tint, roll }) => {
    const bits = LETTERS[Object.keys(LETTERS)[Math.floor(roll(1) * 9)]], cell = tall / 5;
    [...bits].forEach((bit, i) => { if (bit === '1') put('block', (i % 3 - 1) * cell, tall - cell * (1 + Math.floor(i / 3)), 0, [cell * 1.02, cell * 1.02, cell * 0.9], tint('rock', 0.7 + roll(i + 9) * 0.25)); });
  },
  // A sheet that never fell flat.
  leaf: ({ wide, tall }, { put, tint, roll }) => {
    for (let i = 0; i < 4; i++) put('block', (i - 1.5) * wide * 0.25, Math.sin(i * 1.1 + roll(1) * 3) * tall * 0.12 + tall * 0.12, 0, [wide * 0.26, tall * (0.8 + roll(i + 2) * 0.2), 0.12], tint('page', 0.9 + (i % 2) * 0.18), { cls: CLS.SNOW });
    for (const y of [0.35, 0.5, 0.65]) put('block', -wide * 0.06, tall * (y + 0.1), 0.1, [wide * 0.62, 0.09, 0.05], { tint: [0.12, 0.12, 0.2, 1] });
  },
  candle: ({ wide, tall, paint = 'linen' }, { put, tint, light, roll }) => {
    put('cap', 0, 0, 0, [wide * 1.7, tall * 0.1 + 0.2, wide * 1.7], tint('metal', 0.9), { cls: CLS.METAL }); put('pillar', 0, 0.1, 0, [wide, tall * 0.86, wide], tint(paint, 0.98), { cls: CLS.SNOW });
    for (let i = 0; i < 4; i++) { const a = roll(i) * 6.3; put('rockC', Math.cos(a) * wide * 0.46, tall * (0.45 + roll(i + 5) * 0.3), Math.sin(a) * wide * 0.46, [wide * 0.26, tall * 0.26, wide * 0.26], tint(paint, 1.12), { cls: CLS.SNOW }); }
    put('flame', 0, tall * 0.86, 0, [wide * 0.6, tall * 0.24 + 0.4, wide * 0.6], { tint: [1, 0.72, 0.26, 1] }, { cls: CLS.EMISSIVE, flat: true, sway: 0.1 }); light(tall * 0.9, [2.2, 1.4, 0.6], 4 + tall * 0.8);
  },
  fork: ({ tall }, { put, tint }) => {
    const metal = { cls: CLS.METAL };
    put('pillar', 0, 0, 0, [0.42, tall * 0.62, 0.3], tint('metal', 1), metal); put('block', 0, tall * 0.6, 0, [tall * 0.27, tall * 0.1, 0.32], tint('metal', 1.15), metal);
    for (const i of [-1.5, -0.5, 0.5, 1.5]) put('pillar', i * tall * 0.08, tall * 0.66, 0, [tall * 0.045, tall * 0.34, 0.22], tint('metal', 1.35), metal);
  },
  knife: ({ tall }, { put, tint }) => {
    put('pillar', 0, tall * 0.66, 0, [tall * 0.1, tall * 0.34, 0.34], tint('wood', 0.8), { cls: CLS.WOOD }); put('block', 0, tall * 0.62, 0, [tall * 0.16, tall * 0.05, 0.4], tint('metal', 0.9), { cls: CLS.METAL });
    put('block', 0, 0, 0, [tall * 0.15, tall * 0.63, 0.12], tint('metal', 1.4), { cls: CLS.METAL }); put('block', tall * 0.05, 0, 0.05, [tall * 0.03, tall * 0.6, 0.08], tint('linen', 1.1), { cls: CLS.METAL });
  },
  cup: ({ wide, tall, paint = 'linen' }, { put, tint }) => {
    const glaze = { cls: CLS.CRYSTAL };
    put('cap', 0, 0, 0, [wide * 1.35, tall * 0.14, wide * 1.35], tint(paint, 0.95), glaze); put('pillar', 0, tall * 0.1, 0, [wide * 0.72, tall * 0.4, wide * 0.72], tint(paint, 0.9), glaze); put('pillar', 0, tall * 0.4, 0, [wide * 0.92, tall * 0.56, wide * 0.92], tint(paint, 1), glaze);
    put('block', 0, tall * 0.62, wide * 0.42, [wide * 0.72, tall * 0.13, 0.12], tint('cloth1', 1.1), glaze); put('disc', 0, tall * 0.97, 0, [wide * 0.86, 1, wide * 0.86], { tint: [0.24, 0.11, 0.06, 1] });
    for (const [dx, y] of [[0.52, 0.76], [0.62, 0.6], [0.52, 0.44]]) put('block', wide * dx, tall * y, 0, [wide * 0.16, tall * 0.15, wide * 0.16], tint(paint, 0.9), glaze);
  },
  cake: ({ wide, tall, paint = 'cloth1' }, { put, tint, roll }) => {
    for (let i = 0; i < 3; i++) {
      const w = wide * (1 - i * 0.27), y = tall * 0.27 * i;
      put('pillar', 0, y, 0, [w, tall * 0.2, w], tint('wheat', 0.9), { cls: CLS.SOIL }); put('pillar', 0, y + tall * 0.19, 0, [w * 1.06, tall * 0.09, w * 1.06], tint(i % 2 ? paint : 'linen', 1.1), { cls: CLS.SNOW });
      for (let k = 0; k < 5; k++) put('rockC', (k - 2) * w * 0.22, y + tall * 0.11, w * 0.45, [w * 0.13, tall * 0.13, w * 0.12], tint(i % 2 ? paint : 'linen', 1.05 + roll(k + i * 5) * 0.1), { cls: CLS.SNOW });
    }
    put('rockC', 0, tall * 0.82, 0, [wide * 0.22, tall * 0.16, wide * 0.22], { tint: [0.86, 0.12, 0.16, 1] }, { cls: CLS.CRYSTAL });
  },
  // --- The isles
  // A plate of a shell as wide as a field, ringed like an old tree.
  shellplate: ({ wide, tall }, { put, tint }) => {
    for (let i = 0; i < 4; i++) put('cap', 0, tall * 0.2 * i, 0, [wide * (1 - i * 0.22), tall * 0.42, wide * (0.8 - i * 0.18)], tint(i % 2 ? 'moss' : 'rock', 0.85 + i * 0.14), { cls: CLS.STONE });
    for (const [u, v] of [[-0.5, 0], [0.5, 0], [-0.25, 0.4], [0.25, 0.4]]) put('rockC', u * wide * 0.9, 0, v * wide * 0.8, [wide * 0.16, tall * 0.3, wide * 0.16], tint('rock', 0.7), { cls: CLS.STONE });
  },
  // The eye of something that would rather sleep.
  eye: ({ wide, tall }, { put, tint, light }) => {
    put('cap', 0, 0, 0, [wide * 1.3, tall, wide], tint('moss', 0.8), { cls: CLS.STONE }); put('cap', 0, tall * 0.3, wide * 0.16, [wide * 0.8, tall * 0.6, wide * 0.7], { tint: [0.95, 0.8, 0.4, 1] }, { cls: CLS.CRYSTAL });
    put('block', 0, tall * 0.35, wide * 0.5, [wide * 0.1, tall * 0.42, 0.1], { tint: [0.05, 0.05, 0.05, 1] }); put('block', 0, tall * 0.84, wide * 0.24, [wide * 0.95, tall * 0.14, wide * 0.6], tint('moss', 1), { cls: CLS.STONE }); light(tall, [1.2, 0.9, 0.4], 3);
  },
  oyster: ({ wide, tall }, { put, tint, light }) => {
    put('cap', 0, 0, 0, [wide, tall * 0.26, wide * 0.8], tint('rock', 0.8), { cls: CLS.STONE }); put('cap', 0, tall * 0.14, 0.05, [wide * 0.82, tall * 0.14, wide * 0.62], tint('linen', 1), { cls: CLS.CRYSTAL });
    for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.2; put('pillar', u * wide, tall * 0.16, -wide * 0.28, [wide * 0.22, tall * (0.8 - Math.abs(u) * 0.8), 0.4], tint(i % 2 ? 'rock' : 'wall', 0.95), { cls: CLS.STONE }); }
    put('rockC', 0, tall * 0.24, 0.1, [wide * 0.2, wide * 0.2, wide * 0.2], { tint: [1, 0.96, 0.98, 1] }, { cls: CLS.CRYSTAL }); light(tall * 0.4, [0.9, 0.9, 1.1], 2.6);
  },
  iceberg: ({ wide, tall }, { put, tint, roll }) => {
    put('cap', 0, 0, 0, [wide * 1.1, tall * 0.12, wide * 0.8], tint('snow', 1), { cls: CLS.SNOW });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + roll(i), far = i ? wide * 0.26 : 0, h = tall * (i ? 0.35 + roll(i + 7) * 0.4 : 1); put('crystal', Math.cos(a) * far, 0, Math.sin(a) * far * 0.7, [wide * (i ? 0.3 : 0.5), h, wide * (i ? 0.28 : 0.44)], tint(i % 2 ? 'ice' : 'snow', 0.9 + roll(i + 3) * 0.2), { cls: CLS.SNOW, yaw: roll(i + 2) * 3 }); }
  },
  // A ship lying on its side, ribs to the wind.
  hull: ({ wide, tall }, { put, tint, roll }) => {
    const wood = { cls: CLS.WOOD }, n = 9;
    // The keel curves up to the bow; ribs show wherever the planks are gone.
    const curve = t => tall * (0.9 * t * t * (t > 0 ? 2.1 : 1.1));
    for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / n; put('pillar', t * wide, curve(t), -0.55, [0.24, tall * (0.62 + roll(i) * 0.36), 0.28], tint('wood', 0.78), wood); }
    for (let row = 0; row < 4; row++) for (let k = 0; k < 11; k++) {
      const t = (k - 5) / 11, gone = row && roll(row * 11 + k + 20) < (Math.abs(t + 0.12) < 0.14 ? 0.85 : 0.13);
      if (!gone && Math.abs(t) < 0.38 + row * 0.04) put('block', t * wide, curve(t) + tall * (0.02 + row * 0.13), 0.42 - row * 0.02, [wide / 10.4, tall * 0.12, 0.2], tint(row === 3 ? 'cloth1' : 'wood', 0.78 + row * 0.12 + roll(row + k) * 0.16), wood);
    }
    put('pillar', wide * 0.5, curve(0.46) * 0.9, 0.2, [0.34, tall * 0.62, 0.34], tint('wood', 1.35), wood); put('block', wide * 0.58, curve(0.46) + tall * 0.42, 0.2, [wide * 0.2, 0.2, 0.2], tint('wood', 1.3), wood);
    put('pillar', -wide * 0.2, tall * 0.3, 0, [0.3, tall * 0.95, 0.3], tint('wood', 1), wood);
  },
  mast: ({ tall }, { put, tint, roll }) => {
    const wood = { cls: CLS.WOOD }, cloth = { cls: CLS.SOIL };
    put('pillar', 0, 0, 0, [0.36, tall, 0.36], tint('wood', 0.95), wood); put('block', 0, tall * 0.78, 0, [tall * 0.46, 0.2, 0.2], tint('wood', 1.15), wood); put('block', 0, tall * 0.44, 0, [tall * 0.3, 0.16, 0.16], tint('wood', 1), wood);
    for (let i = 0; i < 5; i++) put('block', (i - 2) * tall * 0.088, tall * (0.78 - 0.16 - roll(i) * 0.14), 0.1, [tall * 0.09, tall * (0.14 + roll(i) * 0.14), 0.1], tint('linen', 0.7 + roll(i + 4) * 0.3), cloth);
    put('pillar', 0, tall * 0.88, 0, [0.9, 0.5, 0.9], tint('wood', 0.8), wood);
  },
  // The first of all trees: its foot is a hill, its head a weather.
  greattree: ({ wide, tall }, { put, tint, roll, light }) => {
    const bark = { cls: CLS.WOOD };
    put('ancient', 0, 0, 0, [wide * 1.15, tall, wide * 0.95], {}, { cls: CLS.FOLIAGE, sway: 0.02, fitted: true });
    // Roots run out from the foot, thinner and lower with every step, some with light in them.
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.35; for (let k = 0; k < 6; k++) { const r = wide * (0.06 + k * 0.058), w = wide * (0.12 - k * 0.014), b = a + Math.sin(k + i * 2) * 0.1; put('rockC', Math.cos(b) * r, -0.1, Math.sin(b) * r * 0.66, [w, tall * (0.15 - k * 0.022), w], tint('wood', 0.75 + ((i + k) % 2) * 0.12 + roll(i) * 0.1), { ...bark, yaw: b }); }
      if (i % 2) put('crystal', Math.cos(a) * wide * 0.36, 0, Math.sin(a) * wide * 0.25, [0.26, 0.7, 0.26], tint('glow', 1.1), { cls: CLS.EMISSIVE, flat: true }); }
    light(tall * 0.3, [0.5, 1.4, 1.1], 9);
  },
  root: ({ wide, tall }, { put, tint, roll }) => {
    for (let i = 0; i < 6; i++) { const t = (i - 2.5) / 5; put('rockC', t * wide, tall * 0.5 * Math.cos(t * 2.8) - 0.2, Math.sin(i + roll(1) * 6) * 0.3, [wide * 0.24, tall * 0.5, 0.9], tint('wood', 0.75 + (i % 2) * 0.16), { cls: CLS.WOOD }); }
  },
  smokestack: ({ wide, tall }, { put, tint, light }) => {
    put('block', 0, 0, 0, [wide * 1.1, tall * 0.18, wide * 1.1], tint('wall', 0.7), { cls: CLS.STONE });
    for (let i = 0; i < 5; i++) put('pillar', 0, tall * (0.16 + i * 0.16), 0, [wide * (0.86 - i * 0.075), tall * 0.165, wide * (0.86 - i * 0.075)], tint(i === 3 ? 'metal' : 'wall', 0.8 + (i % 2) * 0.16), { cls: CLS.STONE });
    put('block', 0, tall * 0.05, wide * 0.56, [wide * 0.4, tall * 0.1, 0.1], { tint: [1, 0.55, 0.15, 1] }, { cls: CLS.EMISSIVE, flat: true }); put('flame', 0, tall * 0.95, 0, [wide * 0.4, tall * 0.16, wide * 0.4], { tint: [1, 0.55, 0.2, 1] }, { cls: CLS.EMISSIVE, flat: true, sway: 0.12 }); light(1.2, [2.2, 1, 0.3], 5);
  },
  // A tall mirror. It shows the sky, whatever stands in front.
  lookingglass: ({ wide, tall }, { put, tint, light }) => {
    const frame = { cls: CLS.METAL };
    put('block', 0, tall * 0.08, 0, [wide * 0.72, tall * 0.8, 0.14], { tint: [0.62, 0.72, 0.95, 1] }, { cls: CLS.CRYSTAL }); put('block', wide * 0.08, tall * 0.3, 0.09, [wide * 0.12, tall * 0.46, 0.04], { tint: [0.95, 0.97, 1, 1] }, { cls: CLS.EMISSIVE, flat: true });
    for (const side of [-1, 1]) { put('pillar', side * wide * 0.4, 0, 0, [wide * 0.13, tall * 0.92, 0.32], tint('metal', 1.2), frame); put('block', side * wide * 0.4, 0, 0, [wide * 0.24, 0.24, 0.9], tint('metal', 0.9), frame); }
    put('block', 0, tall * 0.88, 0, [wide * 0.9, tall * 0.08, 0.34], tint('metal', 1.35), frame); put('crystal', 0, tall * 0.94, 0, [wide * 0.24, tall * 0.12, 0.3], tint('metal', 1.5), frame); light(tall * 0.6, [0.6, 0.7, 1.2], 2.4);
  },
  // The house on the cursed isle: too many windows, and all of them lit.
  manor: ({ wide, tall }, { put, tint, light }) => {
    const stone = { cls: CLS.STONE }, lit = { cls: CLS.EMISSIVE, flat: true };
    put('block', 0, 0, 0, [wide * 0.9, tall * 0.52, 3.4], tint('wall', 0.75), stone); put('block', 0, tall * 0.5, 0, [wide * 0.95, tall * 0.05, 3.8], tint('wall', 1.15), stone);
    for (let i = 0; i < 4; i++) put('block', 0, tall * (0.55 + i * 0.055), 0, [wide * (0.88 - i * 0.07), tall * 0.06, 3.2 - i * 0.7], tint('cloth3', 0.65 + i * 0.06), stone);
    for (const u of [-0.43, 0, 0.43]) { const high = u ? 0.74 : 0.86; put('pillar', u * wide, 0, 0.5, [u ? 2.6 : 3.4, tall * high, 3], tint('wall', u ? 0.88 : 1), stone); put('crystal', u * wide, tall * high, 0.5, [u ? 3 : 3.8, tall * 0.3, 3.2], tint('cloth3', 0.75), stone); }
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const u = (i - 3.5) * 0.115; if (Math.abs(u) > 0.09) put('block', u * wide, tall * (0.1 + row * 0.2), 1.76, [0.6, tall * 0.12, 0.08], { tint: [1, 0.85, 0.55, 1] }, lit); }
    for (const y of [0.42, 0.6]) put('block', 0, tall * y, 2.06, [0.9, tall * 0.1, 0.08], { tint: [0.85, 0.75, 1, 1] }, lit);
    put('block', 0, 0, 2.05, [1.7, tall * 0.26, 0.12], { tint: [0.12, 0.08, 0.16, 1] }, { cls: CLS.WOOD }); for (const side of [-1, 1]) put('pillar', side * 1.2, 0, 2.3, [0.4, tall * 0.3, 0.4], tint('wall', 1.25), stone);
    light(2.4, [1.6, 1.2, 1.7], 8);
  },
  // --- The traveller's house. `bare` only keeps the floor for a piece that changes.
  bare: () => {},
  chimney: ({ tall }, { put, tint }) => {
    const stone = { cls: CLS.STONE };
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) put(i % 2 ? 'stoneA' : 'stoneB', side * 1.15, i * 0.45, 0, [0.7, 0.48, 0.95], tint('rock', 0.75 + ((i + side) % 2) * 0.14), stone);
    put('block', 0, 1.32, 0.05, [3.1, 0.2, 1.15], tint('wood', 1), { cls: CLS.WOOD }); put('block', 0, 1.5, -0.1, [2.1, tall - 1.5, 0.75], tint('rock', 0.8), stone);
    put('block', 0, 0, -0.42, [1.7, 1.32, 0.12], { tint: [0.05, 0.04, 0.05, 1] }, stone); put('block', 0, 0, 0.35, [1.9, 0.09, 0.5], tint('rock', 1.05), stone);
    put('pillar', -1, 1.52, 0.25, [0.24, 0.34, 0.24], tint('metal', 1), { cls: CLS.METAL }); put('rockC', 0.95, 1.5, 0.25, [0.34, 0.24, 0.3], tint('page', 1));
  },
  sideboard: ({ wide, tall }, { put, tint }) => {
    put('block', 0, 0, 0, [wide, tall, 0.8], tint('wood', 0.62), { cls: CLS.WOOD }); put('block', 0, tall, 0, [wide + 0.16, 0.08, 0.96], tint('wood', 1.05), { cls: CLS.WOOD });
    for (let i = 0; i < wide; i++) { put('block', i - wide / 2 + 0.5, tall * 0.2, 0.42, [0.84, tall * 0.62, 0.05], tint('wood', 0.85), { cls: CLS.WOOD }); put('block', i - wide / 2 + 0.5, tall * 0.5, 0.47, [0.16, 0.07, 0.05], tint('metal', 1.3), { cls: CLS.METAL }); }
  },
  // One kept thing, on its stand, behind glass. `show` says which.
  showcase: ({ wide, tall, show, paint = 'metal' }, { put, tint, light }) => {
    const metal = { cls: CLS.METAL }, foot = tall * 0.32, w = wide * 0.66;
    put('block', 0, 0, 0, [w * 1.16, foot * 0.24, w * 1.16], tint('wall', 1.1), { cls: CLS.STONE }); put('block', 0, foot * 0.2, 0, [w, foot * 0.8, w], tint('wall', 0.8), { cls: CLS.STONE }); put('block', 0, foot * 0.4, w * 0.52, [w * 0.44, foot * 0.24, 0.06], tint('page', 1.2), { cls: CLS.SNOW });
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('pillar', i * w * 0.46, foot, j * w * 0.46, [0.09, tall - foot, 0.09], tint('metal', 1.2), metal);
    put('block', 0, tall * 0.98, 0, [w * 1.06, tall * 0.05, w * 1.06], tint('metal', 1), metal); light(tall * 0.8, [1.2, 1, 1.5], 3);
    const own = (EXHIBITS[show] || EXHIBITS.box)(tint, paint);
    for (const [model, x, y, z, [sx, sy, sz], colour, extra = {}] of own) put(model, x * w, foot + y * tall, z * w, [sx * w, sy * tall, sz * w], colour, extra);
  },
};
// What the glass cases of the Court hold: [solid, x, y, z, size, colour], in shares of the case.
const dark = { tint: [0.1, 0.08, 0.12, 1] }, shine = { cls: CLS.EMISSIVE, flat: true }, warm = { tint: [1, 0.75, 0.35, 1] };
export const EXHIBITS = {
  box: (tint, p) => [['block', 0, 0.02, 0, [0.5, 0.2, 0.4], tint(p, 1)]],
  // A clothes peg, standing: two jaws of wood, a spring of iron, and a corner of sheet still in it.
  peg: (tint, p) => [['block', 0, 0, 0, [0.62, 0.05, 0.34], tint('cloth1', 0.8)], ...[-1, 1].flatMap(s => [['block', s * 0.08, 0.05, 0, [0.1, 0.34, 0.16], tint(p, 1.35)], ['block', s * 0.13, 0.36, 0, [0.09, 0.12, 0.16], tint(p, 1.1)]]), ['pillar', 0, 0.22, 0.06, [0.3, 0.05, 0.1], tint('metal', 1.3)], ['block', 0, 0.46, 0, [0.34, 0.07, 0.05], tint('linen', 1.3)], ['block', 0.14, 0.32, 0.05, [0.12, 0.18, 0.04], tint('linen', 1.15)]],
  // A label on its card, never written, its red string still tied.
  tag: (tint, p) => [['block', 0, 0, 0, [0.56, 0.05, 0.32], tint('cloth1', 0.8)], ['block', 0, 0.05, 0, [0.34, 0.4, 0.06], tint(p, 1.25)], ['block', 0, 0.45, 0, [0.22, 0.08, 0.06], tint(p, 1.3)], ['rockC', 0, 0.45, 0.04, [0.06, 0.06, 0.04], { tint: [0.95, 0.74, 0.3, 1], cls: CLS.METAL }], ['block', -0.11, 0.53, 0.04, [0.2, 0.025, 0.025], { tint: [0.84, 0.26, 0.2, 1] }], ['block', -0.21, 0.36, 0.04, [0.025, 0.18, 0.025], { tint: [0.84, 0.26, 0.2, 1] }]],
  // The little red horse of a board game, its nose rubbed bare by a thumb.
  horse: (tint, p) => [['pillar', 0, 0, 0, [0.34, 0.08, 0.3], tint(p, 0.8)], ['ball', 0, 0.05, 0, [0.24, 0.2, 0.22], tint(p, 0.92)], ['block', -0.02, 0.18, 0, [0.17, 0.3, 0.16], tint(p)], ['block', 0.08, 0.36, 0, [0.3, 0.16, 0.15], tint(p, 1.08)], ['ball', 0.23, 0.36, 0, [0.14, 0.13, 0.14], { tint: [0.93, 0.8, 0.62, 1], cls: CLS.WOOD }], ['cone', -0.02, 0.5, 0, [0.09, 0.14, 0.08], tint(p, 0.9)], ['block', -0.13, 0.22, 0, [0.07, 0.28, 0.08], tint(p, 0.66)], ['ball', 0.09, 0.46, 0.085, [0.05, 0.05, 0.03], { tint: [0.12, 0.08, 0.1, 1] }]],
  lantern: (tint, p) => [['pillar', 0, 0, 0, [0.42, 0.05, 0.42], tint(p, 1)], ['flame', 0, 0.06, 0, [0.24, 0.24, 0.24], warm, shine], ['pillar', 0, 0.3, 0, [0.4, 0.06, 0.4], tint(p, 1.2)], ['block', 0, 0.37, 0, [0.12, 0.1, 0.08], tint(p, 1)]],
  cradle: (tint, p) => [['block', 0, 0.05, 0, [0.7, 0.06, 0.4], tint(p, 0.8)], ['block', 0, 0.1, 0.18, [0.7, 0.14, 0.06], tint(p, 1.1)], ['block', -0.34, 0.1, 0, [0.06, 0.3, 0.4], tint(p, 1.2)], ['block', 0.05, 0.12, 0, [0.5, 0.08, 0.3], tint('linen', 1.1)]],
  bell: (tint, p) => [['cap', 0, 0.04, 0, [0.62, 0.36, 0.62], tint(p, 1.2)], ['pillar', 0, 0.02, 0, [0.68, 0.06, 0.68], tint(p, 1)], ['rockC', 0, 0.4, 0, [0.14, 0.1, 0.14], tint(p, 1.4)]],
  ship: (tint, p) => [['block', 0, 0.04, 0, [0.66, 0.1, 0.22], tint(p, 1)], ['block', 0.34, 0.1, 0, [0.12, 0.06, 0.14], tint(p, 1.3)], ['pillar', 0, 0.12, 0, [0.05, 0.42, 0.05], tint(p, 1.2)], ['block', 0.02, 0.24, 0, [0.44, 0.2, 0.05], tint('linen', 1.1)]],
  mirror: (tint, p) => [['pillar', 0, 0, 0, [0.4, 0.04, 0.3], tint(p, 1)], ['block', 0, 0.08, 0, [0.5, 0.42, 0.06], tint(p, 1.3)], ['block', 0, 0.12, 0.05, [0.38, 0.34, 0.04], { tint: [0.75, 0.85, 1, 1] }, shine]],
  flower: (tint, p) => [['pillar', 0, 0, 0, [0.05, 0.3, 0.05], tint('leaf', 0.9)], ...[0, 1, 2, 3, 4].map(i => ['crystal', Math.cos(i * 1.26) * 0.13, 0.27, Math.sin(i * 1.26) * 0.13, [0.18, 0.16, 0.18], tint(p, 1.2)]), ['rockC', 0, 0.3, 0, [0.14, 0.12, 0.14], tint(p, 1.6)]],
  antlers: (tint, p) => [['rockC', 0, 0.02, 0, [0.3, 0.16, 0.3], tint(p, 0.9)], ...[-1, 1].flatMap(s => [['block', s * 0.14, 0.16, 0, [0.07, 0.22, 0.07], tint(p, 1.3)], ['block', s * 0.27, 0.32, 0, [0.28, 0.05, 0.07], tint(p, 1.4)], ['block', s * 0.38, 0.34, 0, [0.06, 0.18, 0.07], tint(p, 1.5)], ['block', s * 0.22, 0.34, 0, [0.06, 0.13, 0.07], tint(p, 1.5)]])],
  anvil: (tint, p) => [['block', 0, 0, 0, [0.4, 0.1, 0.34], tint(p, 0.8)], ['block', 0, 0.1, 0, [0.24, 0.12, 0.24], tint(p, 0.9)], ['block', 0, 0.21, 0, [0.7, 0.12, 0.32], tint(p, 1.2)], ['rockC', 0.1, 0.33, 0, [0.1, 0.05, 0.1], warm, shine]],
  books: (tint, p) => [['block', 0, 0.02, 0, [0.6, 0.05, 0.42], tint('wood', 0.9)], ['block', -0.15, 0.08, 0, [0.28, 0.05, 0.38], tint(p, 1.2)], ['block', 0.15, 0.08, 0, [0.28, 0.05, 0.38], tint(p, 1.05)], ['block', 0, 0.3, -0.14, [0.34, 0.24, 0.03], tint(p, 1.3)]],
  crown: (tint, p) => [['block', 0, 0.02, 0, [0.6, 0.1, 0.5], tint('cloth1', 0.9)], ['pillar', 0, 0.13, 0, [0.5, 0.1, 0.5], tint(p, 1.3)], ...[-0.2, -0.1, 0, 0.1, 0.2].map(x => ['crystal', x, 0.21, 0.12, [0.09, 0.16, 0.09], tint(p, 1.6)])],
  sheep: (tint, p) => [['rockC', 0, 0.1, 0, [0.56, 0.24, 0.36], tint(p, 1.2)], ['rockC', 0.3, 0.2, 0, [0.2, 0.16, 0.2], tint(p, 0.9)], ...[-0.16, 0.16].map(x => ['pillar', x, 0, 0.08, [0.08, 0.14, 0.08], tint(p, 0.8)])],
  corn: (tint, p) => [['pillar', 0, 0, 0, [0.05, 0.3, 0.05], tint('leaf', 1)], ['crystal', 0, 0.24, 0, [0.2, 0.32, 0.2], tint(p, 1.4)], ['block', 0.13, 0.14, 0, [0.22, 0.04, 0.08], tint('leaf', 1.2)]],
  egg: (tint, p) => [['pillar', 0, 0, 0, [0.4, 0.06, 0.4], tint('cloth1', 0.9)], ['cap', 0, 0.05, 0, [0.44, 0.44, 0.44], tint(p, 1.2)], ['block', 0.06, 0.24, 0.2, [0.03, 0.14, 0.03], dark]],
  candle: (tint, p) => [['cap', 0, 0, 0, [0.4, 0.06, 0.4], tint('metal', 1)], ['pillar', 0, 0.05, 0, [0.16, 0.24, 0.16], tint(p, 1.2)], ['flame', 0, 0.28, 0, [0.16, 0.18, 0.16], warm, shine]],
  leafgold: (tint, p) => [['pillar', 0, 0, 0, [0.04, 0.24, 0.04], tint('metal', 1)], ['crystal', 0, 0.2, 0, [0.42, 0.34, 0.08], tint(p, 1.5)], ['block', 0, 0.22, 0.05, [0.04, 0.24, 0.03], tint(p, 0.8)]],
  conch: (tint, p) => [0, 1, 2, 3].map(i => ['rockC', -0.18 + i * 0.13, 0.05 + i * 0.03, 0, [0.34 - i * 0.07, 0.24 - i * 0.045, 0.32 - i * 0.07], tint(i % 2 ? 'cloth1' : p, 1.2)]),
  clock: (tint, p) => [['block', 0, 0, 0, [0.5, 0.08, 0.3], tint('wood', 0.8)], ['block', 0, 0.08, 0, [0.4, 0.42, 0.24], tint('wood', 1.1)], ['block', 0, 0.2, 0.13, [0.3, 0.24, 0.03], tint(p, 1.6)], ['block', 0, 0.3, 0.16, [0.03, 0.12, 0.02], dark], ['block', 0.05, 0.3, 0.16, [0.12, 0.025, 0.02], dark]],
  spool: (tint, p) => [['pillar', 0, 0, 0, [0.5, 0.07, 0.5], tint('wood', 1.1)], ['pillar', 0, 0.07, 0, [0.38, 0.3, 0.38], tint(p, 1.2)], ['pillar', 0, 0.36, 0, [0.5, 0.07, 0.5], tint('wood', 1.3)]],
  quill: (tint, p) => [['cap', -0.12, 0, 0, [0.3, 0.14, 0.3], tint('crystal', 0.6)], ...[0, 1, 2, 3, 4].map(i => ['block', -0.08 + i * 0.05, 0.12 + i * 0.09, 0, [0.06 + Math.sin(i * 0.8) * 0.12, 0.1, 0.04], tint(p, 1 + i * 0.1)])],
  cake: (tint, p) => [['pillar', 0, 0, 0, [0.7, 0.14, 0.7], tint('linen', 1.1)], ['pillar', 0, 0.14, 0, [0.46, 0.13, 0.46], tint(p, 1.3)], ...[-0.13, 0, 0.13].flatMap(x => [['pillar', x, 0.27, 0, [0.05, 0.1, 0.05], tint('linen', 1.3)], ['flame', x, 0.37, 0, [0.08, 0.1, 0.08], warm, shine]])],
  cup: (tint, p) => [['cap', 0, 0, 0, [0.7, 0.06, 0.7], tint(p, 1)], ['pillar', 0, 0.05, 0, [0.36, 0.12, 0.36], tint(p, 1.05)], ['pillar', 0, 0.16, 0, [0.48, 0.16, 0.48], tint(p, 1.2)], ['block', 0.29, 0.16, 0, [0.12, 0.12, 0.06], tint(p, 1.1)]],
  chair: (tint, p) => [['block', 0, 0.16, 0, [0.44, 0.05, 0.4], tint(p, 1.2)], ['block', 0, 0.2, -0.18, [0.44, 0.32, 0.05], tint(p, 1)], ...[-0.18, 0.18].flatMap(x => [-0.15, 0.15].map(z => ['pillar', x, 0, z, [0.06, 0.17, 0.06], tint(p, 0.9)]))],
  cupboard: (tint, p) => [['block', 0, 0.02, -0.06, [0.56, 0.7, 0.2], tint(p, 0.8)], ['block', -0.15, 0.05, 0.06, [0.25, 0.62, 0.04], tint(p, 1.4)], ['block', 0.24, 0.05, 0.12, [0.07, 0.62, 0.2], tint(p, 1.5)], ['block', 0.08, 0.1, 0.05, [0.2, 0.5, 0.03], warm, shine], ['block', 0, 0.72, -0.03, [0.68, 0.08, 0.32], tint(p, 1.6)], ...[-0.02, 0.13].map((x, i) => ['block', x, 0.02, 0.17, [0.1, 0.09, 0.2], tint(i ? 'cloth1' : 'linen', 1.4)]), ['rockC', -0.06, 0.34, 0.1, [0.07, 0.06, 0.05], tint('metal', 1.6)]],
  alarm: (tint, p) => [...[-1, 1].flatMap(s => [['pillar', s * 0.16, 0.02, 0, [0.07, 0.12, 0.1], tint('gold', 1)], ['rockC', s * 0.17, 0.5, 0, [0.22, 0.16, 0.18], tint('gold', 1.2)], ['rockC', s * 0.17, 0.62, 0, [0.06, 0.06, 0.06], tint('gold', 1.4)]]), ['rockC', 0, 0.07, 0, [0.54, 0.54, 0.26], tint('cloth4', 1.05)], ['rockC', 0, 0.13, 0.08, [0.42, 0.42, 0.16], warm, shine], ['block', 0.01, 0.33, 0.17, [0.04, 0.16, 0.02], tint('wall', 0.3)], ['block', -0.06, 0.32, 0.17, [0.13, 0.04, 0.02], tint('wall', 0.3)], ['pillar', 0, 0.54, 0, [0.04, 0.12, 0.04], tint(p, 1.4)], ['rockC', 0, 0.62, 0, [0.09, 0.08, 0.08], tint(p, 1.6)], ['block', 0, 0, 0.02, [0.74, 0.03, 0.46], tint('cloth1', 1.05)]],
  whistle: (tint, p) => [['block', 0, 0.02, 0, [0.66, 0.08, 0.46], tint('cloth1', 1)], ['block', 0, 0.09, 0, [0.6, 0.04, 0.4], tint('cloth4', 1.1)], ['rockC', -0.1, 0.12, 0, [0.32, 0.32, 0.26], tint(p, 1.5)], ['block', 0.14, 0.27, 0, [0.34, 0.12, 0.2], tint(p, 1.6)], ['block', 0.05, 0.36, 0, [0.09, 0.06, 0.18], tint('wall', 0.4)], ['rockC', -0.12, 0.24, 0.12, [0.1, 0.1, 0.06], warm, shine], ['pillar', -0.3, 0.2, 0, [0.12, 0.05, 0.06], tint(p, 1.3)], ...[0, 1, 2, 3].map(i => ['rockC', -0.32 + i * 0.02, 0.12, 0.05 + i * 0.05, [0.07, 0.05, 0.07], tint('cloth4', 1.2)])],
  // A sheet of letter paper on a folded handkerchief: three words at the top, and nothing else.
  firstname: (tint, p) => [['block', 0, 0, 0.02, [0.66, 0.05, 0.42], tint('cloth1', 1.05)], ['block', 0, 0.05, -0.02, [0.56, 0.7, 0.04], tint(p, 1.3)], ...[0, 1, 2, 3, 4].flatMap(i => [-1, 1].map(k => ['block', -0.04 + k * (0.015 + i * 0.028), 0.22 + i * 0.09, 0.02, [0.06, 0.1, 0.02], tint('cloth1', 1.2)])), ['rockC', 0.19, 0.52, 0.03, [0.1, 0.1, 0.05], tint('cloth4', 1.3)], ['block', 0.02, 0.1, 0.03, [0.3, 0.025, 0.02], tint('wood', 0.8)]],
  whitepage: (tint, p) => [['block', 0, 0, 0.02, [0.74, 0.05, 0.46], tint('cloth2', 1.1)], ['block', 0, 0.05, -0.02, [0.56, 0.68, 0.04], tint(p, 1.3)], ...[0, 1, 2].map(i => ['block', -0.18 + i * 0.13, 0.62, 0.015, [0.09, 0.04, 0.02], dark]), ['ball', 0.2, 0.05, 0.14, [0.14, 0.14, 0.14], tint('cloth4', 1.2)]],
  smallslate: (tint, p) => [['block', 0, 0, 0.02, [0.66, 0.06, 0.3], tint('wood', 0.9)], ['block', 0, 0.06, 0, [0.72, 0.54, 0.07], tint('wood', 1.2)], ['block', 0, 0.11, 0.045, [0.6, 0.44, 0.03], tint(p, 0.55)], ['block', -0.06, 0.4, 0.07, [0.36, 0.04, 0.02], tint('linen', 1.05)], ['block', 0.02, 0.3, 0.07, [0.44, 0.04, 0.02], tint('linen', 1)], ['block', -0.1, 0.2, 0.07, [0.24, 0.04, 0.02], tint('cloth1', 1.3)], ['rockC', 0.2, 0.06, 0.14, [0.2, 0.06, 0.07], tint('linen', 1.1)]],
  knocker: (tint, p) => [['block', 0, 0, 0.02, [0.66, 0.9, 0.14], tint('cloth4', 1.05)], ['block', 0, 0.08, 0.1, [0.48, 0.74, 0.03], tint('cloth4', 0.82)], ['ball', 0, 0.58, 0.14, [0.26, 0.24, 0.12], tint('brass', 1.1)], ['disc', 0, 0.56, 0.18, [0.1, 0.1, 0.05], tint('brass', 0.6)], ...[-1, 1].map(s => ['pillar', s * 0.13, 0.3, 0.2, [0.07, 0.3, 0.07], tint('brass', 1.05)]), ['block', 0, 0.27, 0.2, [0.34, 0.08, 0.08], tint('brass', 1.2)], ['ball', 0, 0.24, 0.22, [0.16, 0.12, 0.1], tint(p, 1.3)]],
  plastercast: (tint, p) => [['block', 0, 0, 0.02, [0.86, 0.06, 0.34], tint('wood', 0.9)], ...[-1, 1].flatMap(s => [['pillar', s * 0.2, 0.06, 0, [0.3, 0.3, 0.3], tint('china', 1.05)], ['rockC', s * 0.2, 0.3, 0, [0.32, 0.14, 0.3], tint('china', 1.15)], ['rockC', s * 0.34, 0.1, 0.02, [0.2, 0.24, 0.24], tint('china', 0.98)]]), ...[['cloth2', -0.28, 0.2], ['cloth4', -0.16, 0.14], [p, 0.2, 0.24], ['cloth1', 0.3, 0.14]].map(([c, x, y]) => ['rockC', x, y, 0.16, [0.12, 0.05, 0.05], tint(c, 1.35)])],
  saltshaker: (tint, p) => [['pillar', 0, 0, 0, [0.56, 0.05, 0.5], tint('cloth1', 0.9)], ['rockC', 0, 0.05, 0, [0.44, 0.34, 0.34], tint(p, 1.2)], ['pillar', 0, 0.3, 0, [0.24, 0.16, 0.22], tint(p, 1.35)], ['rockC', 0, 0.42, 0, [0.34, 0.2, 0.28], tint(p, 1.5)], ...[-0.06, 0.06].map(x => ['rockC', x, 0.58, 0.04, [0.05, 0.05, 0.04], { tint: [0.95, 0.9, 0.8, 1], cls: CLS.SNOW }]), ['block', 0, 0.16, 0.16, [0.2, 0.08, 0.03], tint('linen', 1.25)]],
  plate: (tint, p) => [['block', 0, 0, 0.02, [0.36, 0.06, 0.24], tint('wood', 0.9)], ['rockC', 0, 0.05, 0, [0.58, 0.56, 0.1], tint(p, 1.25)], ['rockC', 0, 0.14, 0.05, [0.38, 0.38, 0.06], tint(p, 0.95)], ...[[-0.19, 0.3], [0.19, 0.3], [0, 0.5], [0, 0.11]].map(([x, y]) => ['rockC', x, y, 0.06, [0.08, 0.08, 0.05], tint('cloth2', 1.3)])],
  door: (tint, p) => [['block', 0, 0.02, 0, [0.5, 0.52, 0.06], tint('linen', 1)], ['block', 0, 0.04, 0.03, [0.38, 0.46, 0.05], tint(p, 1.1)], ['rockC', 0.13, 0.24, 0.08, [0.1, 0.07, 0.08], warm, shine]],
  letter: (tint, p) => [['block', 0, 0.06, 0, [0.6, 0.34, 0.06], tint(p, 1.2)], ['block', -0.12, 0.24, 0.04, [0.34, 0.03, 0.03], tint(p, 0.8)], ['block', 0.12, 0.24, 0.04, [0.34, 0.03, 0.03], tint(p, 0.75)], ['rockC', 0, 0.18, 0.05, [0.13, 0.09, 0.06], tint('cloth1', 1.3)]],
  bed: (tint, p) => [['block', 0, 0.04, 0, [0.74, 0.08, 0.42], tint('wood', 0.9)], ['block', 0.05, 0.11, 0, [0.6, 0.08, 0.38], tint('cloth2', 1.2)], ['block', -0.26, 0.13, 0, [0.16, 0.08, 0.32], tint(p, 1.3)], ['block', -0.37, 0.06, 0, [0.05, 0.3, 0.44], tint('wood', 1.2)]],
};
export const EXHIBIT_IDS = Object.keys(EXHIBITS);
for (const [name, draw] of Object.entries({ ...LANDMARKS, ...NEARLY, ...SKYFALL, ...HIDEOUTS, ...RAILWAY, ...BEDROOM, ...BAKEHOUSE, ...PARLOUR, ...SCHOLAR, ...CHAMPIONS, ...ASSENT, ...UNBROKEN, ...THRESHOLDS, ...CHALKLAND, ...CANDOUR, ...UNNAMED })) { if (THINGS[name]) throw new Error('Décor en double : ' + name); THINGS[name] = draw; }
export const GREAT_THINGS = Object.keys(THINGS);
// Builds one of them. `place(model, dx, y, dz, scale, paint, extra)` puts a piece down.
export function raiseThing(plant, palette, salt, place, light = () => {}) {
  const tint = (paint, v = 1) => ({ tint: rgb((palette[paint] || palette.wall).map(c => Math.min(255, c * v)), 1) });
  THINGS[plant.model](plant, { roll: n => hash(plant.key, n, salt), tint, light, put: place });
}

export function hash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise(x, y, salt = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const a = hash(ix, iy, salt), b = hash(ix + 1, iy, salt), c = hash(ix, iy + 1, salt), d = hash(ix + 1, iy + 1, salt);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

const seedOf = text => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

// Ground under every tile. Cells that are objects (walls, trees, labels) take
// the ground of the nearest open tile so no hole appears beneath them.
function groundPlan(area, width, height, floor) {
  const plan = Array.from({ length: height }, () => Array(width).fill(null));
  const queue = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    // A room has one floor: the crumbs and letters of its map are things laid on it.
    const color = floor && !area.blocked[y][x] ? floor : area.colors[y][x];
    const known = GROUND_BY_COLOR[color];
    if (known && (LIQUID.has(color) || !area.blocked[y][x])) { plan[y][x] = known; queue.push([x, y]); }
  }
  for (let at = 0; at < queue.length; at++) {
    const [x, y] = queue[at];
    if (LIQUID.has(area.colors[y][x])) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || plan[ny][nx]) continue;
      plan[ny][nx] = plan[y][x];
      queue.push([nx, ny]);
    }
  }
  return plan.map(row => row.map(cell => cell || [CLS.GRASS, 'grass']));
}

function buildGround(area, palette, { indoor, cave, entities = [] }) {
  const height = area.blocked.length, width = area.blocked[0].length;
  const buried = (tx, tz) => {
    // In a dungeon only solid rock vanishes; a walled garden or a pillar stays.
    if (area.dungeon && area.colors[tz]?.[tx] !== 'stone') return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (area.blocked[tz + dy]?.[tx + dx] === false) return false;
    return true;
  };
  const laid = indoor && floorOf(area), plan = groundPlan(area, width, height, laid);
  const mineral = (cave || area.walls === 'rock') && area.region !== 'quilt';
  // A hearth never sits in water: give it a stone landing.
  for (const camp of entities.filter(e => e.type === 'camp')) {
    for (let y = camp.y - 1; y <= camp.y + 1; y++) for (let x = camp.x - 1; x <= camp.x + 1; x++) {
      if (plan[y]?.[x]?.[0] === CLS.WATER && !area.blocked[y][x]) plan[y][x] = [CLS.PAVING, 'paving'];
    }
  }
  const rect = [-MARGIN, -MARGIN, width + MARGIN * 2, height + MARGIN * 2];
  const tw = rect[2] * TEXELS, th = rect[3] * TEXELS;
  const colors = new Uint8Array(tw * th * 4), kinds = new Uint8Array(tw * th);
  const salt = seedOf(area.id);
  const wild = area.soft ? 0.42 : indoor || area.dungeon ? 0 : cave ? 0.3 : 0.45;

  const cellAt = (x, z) => {
    const tx = Math.floor(x), tz = Math.floor(z);
    const inside = tx >= 0 && tz >= 0 && tx < width && tz < height;
    if (!inside && (indoor || cave || area.dungeon)) return null;
    if ((indoor || cave || area.dungeon) && buried(tx, tz)) return null;
    return plan[Math.max(0, Math.min(height - 1, tz))][Math.max(0, Math.min(width - 1, tx))];
  };
  // A garden or a cave has no inlays; a paved hall does.
  const inlay = area.dungeon && !area.soft || indoor && !area.flora ? inlaysOf(area, (x, y) => plan[y][x][0] === CLS.PAVING) : null;
  // Domain warping: tile boundaries wander instead of following the grid.
  const sample = (x, z) => cellAt(
    x + (noise(x * 1.15, z * 1.15, salt) - 0.5) * wild * 2,
    z + (noise(x * 1.15, z * 1.15, salt + 1) - 0.5) * wild * 2,
  );

  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
    const x = rect[0] + (i + 0.5) / TEXELS, z = rect[1] + (j + 0.5) / TEXELS;
    const cell = sample(x, z);
    const index = j * tw + i;
    if (!cell) { colors.set([4, 4, 7, 255], index * 4); kinds[index] = CLS.VOID; continue; }
    const [kind, tone] = cell;
    const [r, g, b] = palette[tone];
    let shade = 1 + (noise(x * 0.55, z * 0.55, salt + 2) - 0.5) * 0.34;
    let rgb = [r, g, b];
    const near = reach => [sample(x + reach, z), sample(x - reach, z), sample(x, z + reach), sample(x, z - reach)].map(c => c?.[0]);
    if (kind === CLS.WATER) {
      if (near(0.4).some(k => k !== undefined && k !== CLS.WATER)) rgb = rgb.map((v, c) => v + ([120, 160, 176][c] - v) * 0.5);
    } else if (kind !== CLS.LAVA) {
      if (near(0.34).includes(CLS.WATER)) shade *= 0.66;
      else if (kind === CLS.PATH && near(0.3).includes(CLS.GRASS)) shade *= 0.8;
    }
    if (kind === CLS.PAVING) {
      const row = Math.floor(z * 1.6), shift = (row & 1) * 0.5;
      const slabX = x * 1.05 + shift;
      shade *= 0.86 + hash(Math.floor(slabX), row, salt) * 0.28;
      if (z * 1.6 - row < 0.16 || slabX - Math.floor(slabX) < 0.1) shade *= 0.62;
      else if (indoor || area.dungeon) {
        // Old halls: a slab sunk here, one greened there, a crack across a third.
        const age = hash(Math.floor(slabX), row, salt + 9);
        if (age > 0.94) shade *= 0.66;
        else if (age > 0.84) rgb = rgb.map((v, c) => v * 0.78 + palette.moss[c] * 0.22);
        else if (age < 0.09 && Math.abs(slabX - Math.floor(slabX) - 0.2 - (z * 1.6 - row) * 0.6) < 0.07) shade *= 0.5;
        const line = inlay && age < 0.92 ? inlay(x, z) : 0;
        if (line) { rgb = rgb.map((v, c) => v * (1 - line * 0.85) + (palette.bone[c] * 0.5 + palette.metal[c] * 0.5) * line * 0.85); shade = 1.05; }
      }
      // Clairval: an eight-rayed brass sun in the square, worn between the slabs.
      if (area.id === 'village') {
        const u = x - 31.5, v = z - 16.5, d = Math.hypot(u, v);
        const ray = Math.cos(8 * Math.atan2(v, u));
        if (Math.abs(d - 3.35) < 0.12 || Math.abs(d - 1.32) < 0.13 ||
            (d > 1.55 && d < 3 && ray > 0.4 + 0.4 * (d - 1.55))) {
          rgb = [224, 165, 85];
        } else if (d < 3.2) rgb = [86, 107, 125];
      }
    } else if (kind === CLS.WOOD) {
      if (indoor) { shade *= 0.86; rgb = [r * 0.84 + 8, g * 0.9 + 8, b + 8]; }
      const row = Math.floor(z * 2.2);
      const run = x * 0.45 + hash(row, 5, salt);
      // Each board has its own age; now and then a new one among them.
      const age = hash(row, Math.floor(run), salt + 8);
      shade *= 0.74 + age * 0.44;
      if (age > 0.9) rgb = [rgb[0] * 1.08, rgb[1] * 1.12, rgb[2] * 1.1];
      else if (age < 0.12) rgb = [rgb[0] * 0.86, rgb[1] * 0.92, rgb[2]];
      if (z * 2.2 - row < 0.16 || run - Math.floor(run) < 0.035) shade *= 0.55;
    } else if (kind === CLS.PATH) {
      if (hash(Math.floor(x * 5), Math.floor(z * 5), salt) > 0.93) shade *= 1.3;
    }
    // Dry channels and quartz seams. Keep the cloth and all puzzle surfaces intact.
    if (mineral && (kind === CLS.STONE || kind === CLS.SAND || kind === CLS.PAVING || kind === CLS.SOIL)) {
      const cut = noise(x * 0.33, z * 0.42, salt + 93);
      const bed = noise(x * 0.14 + cut * 0.38, z * 0.19 - cut * 0.3, salt + 98);
      const fault = Math.abs(bed - 0.48);
      shade *= 0.53 + 0.48 * bed + 0.32 * (cut - 0.5);
      if (fault < 0.016) shade *= 0.78 + 0.22 * cut;
      else if (fault < 0.042) shade *= 1.13;
      if (bed < 0.45) rgb = rgb.map((v, c) => v * 0.73 + palette.rock[c] * 0.27);
    }
    if (laid) {
      // A few straws around each crumb of the map, thinning outwards.
      let crumb = null, near = 0;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const cx = Math.floor(x) + u, cz = Math.floor(z) + v, found = crumbOf(area, cx, cz, laid), close = found ? 1 - Math.hypot(cx + 0.5 - x, cz + 0.5 - z) / 1.5 : 0; if (close > near) { near = close; crumb = found; } }
      if (crumb && hash(i, j, salt + 12) < near * 0.55) { rgb = rgb.map((v, c) => v * 0.45 + palette[crumb][c] * 0.62); shade = Math.max(shade, 0.95); }
    }
    colors.set([Math.min(255, rgb[0] * shade), Math.min(255, rgb[1] * shade), Math.min(255, rgb[2] * shade), 255], index * 4);
    kinds[index] = kind;
  }

  // Water sits below its banks.
  const hw = rect[2] * HEIGHT_STEPS + 1, hh = rect[3] * HEIGHT_STEPS + 1;
  let field = new Float32Array(hw * hh);
  for (let j = 0; j < hh; j++) for (let i = 0; i < hw; i++) {
    const cell = sample(rect[0] + i / HEIGHT_STEPS, rect[1] + j / HEIGHT_STEPS);
    field[j * hw + i] = cell?.[0] === CLS.WATER ? -0.38 : cell?.[0] === CLS.LAVA ? -0.16 : 0;
  }
  const smooth = new Float32Array(field);
  for (let j = 1; j < hh - 1; j++) for (let i = 1; i < hw - 1; i++) {
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += field[(j + dy) * hw + i + dx];
    smooth[j * hw + i] = sum / 9;
  }
  field = smooth;
  const heightAt = (x, z) => {
    const i = Math.max(0, Math.min(hw - 1, Math.round((x - rect[0]) * HEIGHT_STEPS)));
    const j = Math.max(0, Math.min(hh - 1, Math.round((z - rect[1]) * HEIGHT_STEPS)));
    return field[j * hw + i];
  };
  // The plank shader must use the same stagger as the baked floor colour.
  return { ground: { colors, kinds, width: tw, height: th, rect, heightAt, boardSalt: salt }, plan };
}

// Connected groups of the cells accepted by `test`.
function components(width, height, test, diagonal) {
  const seen = new Set(), groups = [];
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1], ...(diagonal ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [])];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (seen.has(y * width + x) || !test(x, y)) continue;
    const cells = [], stack = [[x, y]];
    seen.add(y * width + x);
    while (stack.length) {
      const [cx, cy] = stack.pop();
      cells.push([cx, cy]);
      for (const [dx, dy] of steps) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || seen.has(ny * width + nx) || !test(nx, ny)) continue;
        seen.add(ny * width + nx);
        stack.push([nx, ny]);
      }
    }
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
    const box = { x: Math.min(...xs), y: Math.min(...ys) };
    box.w = Math.max(...xs) - box.x + 1; box.h = Math.max(...ys) - box.y + 1;
    groups.push({ cells, ...box, cx: box.x + box.w / 2, cy: box.y + box.h / 2, fill: cells.length / (box.w * box.h) });
  }
  return groups;
}

const rgb = (color, amount = 1) => [color[0] / 255, color[1] / 255, color[2] / 255, amount];

export function buildScene(area, library, { regionTheme, entities = [] } = {}) {
  const indoor = !!area.interior, cave = !!area.generated;
  const height = area.blocked.length, width = area.blocked[0].length;
  const name = biomeName(area, regionTheme);
  const palette = { ...biome(name) };
  // Indoors: pale plaster walls, a dim floor, warm furniture, so each reads apart.
  const matter = indoor ? roomColours(area, palette) : null;
  if (cave) { palette.paving = palette.rock.map(v => v * 0.82); palette.wall = palette.rock.map(v => v * 0.9); }
  const walled = !!area.dungeon, rocky = cave || area.walls === 'rock';
  // A lair may paint its own stone over the colours of its region.
  if (area.tone) Object.assign(palette, area.tone);
  palette.ice = palette.water.map((v, c) => v * 0.5 + palette.snow[c] * 0.36);
  palette.inlay = palette.paving.map((v, c) => v * 0.72 + palette.crystal[c] * 0.14);
  palette.brass = palette.paving.map((v, c) => v * 0.66 + palette.metal[c] * 0.3);
  const { ground, plan } = buildGround(area, palette, { indoor, cave, entities });
  const statics = [], lights = [], emitters = [], covered = new Set();
  const salt = seedOf(area.id);
  const size = model => library.size(model);
  const place = (model, x, z, options = {}) => {
    const item = { model, x, z, y: ground.heightAt(x, z), yaw: 0, scale: 1, ...options };
    const s = Array.isArray(item.scale) ? item.scale : [item.scale, item.scale, item.scale];
    const d = size(model);
    item.scale = s;
    // Under a fallen sky, what grows is not green.
    if (palette.sprig && (model === 'tuft' || model === 'flowers')) item.tint ??= [...palette.sprig, 1];
    item.radius ??= Math.max(d[0] * s[0], d[1] * s[1], d[2] * s[2]) * 0.8 + 0.5;
    statics.push(item);
    return item;
  };
  // Scale a model to a footprint (w x d tiles) and optionally a height.
  const fit = (model, x, z, w, d, tall, options = {}) => {
    const [mw, mh, md] = size(model);
    const sx = w / mw, sz = d / md;
    return place(model, x, z, { ...options, scale: [sx, tall ? tall / mh : Math.min(sx, sz), sz] });
  };
  const cover = cells => cells.forEach(([x, y]) => covered.add(`${x},${y}`));
  const cover1 = (x, y) => covered.add(`${x},${y}`);
  dressFixtures(area,library,place,cover1,lights,emitters);
  const colorAt = (x, y) => area.colors[y][x];
  const border = (x, y) => x === 0 || y === 0 || x === width - 1 || y === height - 1;
  const open = (x, y) => area.blocked[y]?.[x] === false;

  // One mushroom: a pale foot under a wide cap.
  const toadstool = (x, z, across, high, tone, light, extra = {}) => {
    const yaw = hash(x * 7, z * 5, salt) * 6.3;
    place('pillar', x, z, { ...extra, yaw, scale: [across * 0.2, high * 0.8, across * 0.2], tint: rgb(tone.map(v => (v * 0.4 + 88) * light), 1), cls: CLS.CRYSTAL });
    return place('cap', x, z, { ...extra, y: ground.heightAt(x, z) + high * 0.62, yaw, scale: [across, high * 0.38, across], tint: rgb(tone.map(v => v * light), 1), cls: CLS.CRYSTAL });
  };

  const tree = (kind, x, z, wide, key, extra = {}) => {
    if (kind === 'toadstools') {
      // A sleeping clump, dimmer than the giants that light the way.
      const tone = hash(key, 51, salt) < 0.7 ? palette.crystal : palette.glow, light = 0.34 + hash(key, 52, salt) * 0.2, side = hash(key, 53, salt) < 0.5 ? -1 : 1;
      toadstool(x + side * wide * 0.3, z + 0.35, wide * 0.5, 0.8 + hash(key, 54, salt) * 0.5, tone, light, extra);
      return toadstool(x, z, wide * (0.75 + hash(key, 55, salt) * 0.25), 1.5 + hash(key, 56, salt) * 1.3, tone, light, extra);
    }
    if (kind === 'coral') {
      // A reef left dry: each clump keeps one of the colours of the region.
      const tone = palette.corals[Math.floor(hash(key, 51, salt) * palette.corals.length)], dim = 0.62 + hash(key, 52, salt) * 0.3;
      if (hash(key, 53, salt) < 0.5) place('coral', x + wide * 0.4, z + 0.5, { ...extra, yaw: hash(key, 54, salt) * 6.3, scale: [wide * 0.7, 0.9, wide * 0.7], tint: rgb(tone.map(v => v * dim * 0.8), 1), cls: CLS.SOIL });
      return place('coral', x, z, { ...extra, yaw: hash(key, 55, salt) * 6.3, scale: [wide * 1.25, 1.5 + hash(key, 56, salt) * 1.6, wide * 1.25], tint: rgb(tone.map(v => v * dim), 1), cls: CLS.SOIL });
    }
    const shapes = SHAPES[kind];
    const model = shapes ? shapes[Math.floor(hash(key, 13, salt) * shapes.length)] : kind;
    const [mw, mh] = size(model);
    const jitter = 0.86 + hash(key, 11, salt) * 0.3;
    // Trees keep their own proportions: a slender birch stays slender.
    let s = (wide / (LEAFY.has(model) ? 2.8 : mw)) * jitter;
    const cap = kind === 'rock' ? 1.8 : model === 'bush' ? 1.6 : model === 'crystal' ? 3.2 : 4.6;
    s = Math.min(s, cap / mh);
    if (model === 'crystal') {
      return place('crystal', x, z, { scale: [wide * 0.34 * jitter, cap * 0.8 * jitter, wide * 0.34 * jitter], yaw: hash(key, 2, salt) * 6.3, tint: rgb(palette.wall, 0.85), cls: CLS.CRYSTAL, ...extra });
    }
    const bare = kind === 'rock' || model === 'stump';
    // Only planted scenery, never the distant belt or small scattered props.
    const landscape = kind === 'rock' ? 'boulder' : LEAFY.has(model) || kind === 'dead' ? 'tree' : null;
    return place(model, x, z, {
      ...(landscape ? { landscape } : {}),
      scale: s, yaw: hash(key, 12, salt) * Math.PI * 2, sway: bare || model.startsWith('dead') ? 0 : 0.03,
      ...(palette.leaves && !bare && kind !== 'dead' ? { tint: rgb(palette.leaves[Math.floor(hash(key, 14, salt) * palette.leaves.length)], 2) }
        : palette.leaf && !bare ? { tint: rgb(palette.leaf, 0.55) }
        : LEAFY.has(model) ? { tint: [...FOLIAGE_TINTS[Math.floor(hash(key, 14, salt) * FOLIAGE_TINTS.length)], 0.6] } : {}),
      // Boulders are procedural: a tint of weight 1 paints them outright.
      ...(kind === 'rock' ? { tint: rgb(palette.rock, 1), cls: CLS.STONE } : {}),
      ...extra,
    });
  };

  // 1. Town buildings: each authored 8 x 3 facade carries two houses.
  for (const [index, house] of (area.houseLabels || []).entries()) {
    const label = String(house.label);
    const models = label.includes('FORGE') ? ['forge', 'cottage'] : label.includes('HERB') ? ['herbalist', 'cottage']
      : label.includes('AUBERGE') ? ['townhouse', 'townhouse'] : index % 2 ? ['cottage', 'townhouse'] : ['townhouse', 'cottage'];
    models.forEach((model, half) => {
      const x = house.x + 2 + half * 4, z = house.y + 1.45;
      const [mw, mh] = size(model);
      // Taller walls and a shallower roof than the source: seen from above, the
      // facade with its door and windows must read, not only the roof.
      const s = 3.9 / mw;
      place(model, x, z, { scale: [s, s * 1.4, s * 0.8], yaw: (hash(x, z) - 0.5) * 0.1, radius: 5 });
      lights.push({ x, y: 1.1, z: house.y + 3.6, color: [1.5, 0.82, 0.32], radius: 3.6 });
      if (half === 0) emitters.push({ type: 'smoke', x: x + 0.9, y: mh * s * 1.4, z: z - 0.4 });
    });
    for (let y = house.y; y < house.y + 3; y++) for (let x = house.x; x < house.x + 8; x++) cover1(x, y);
  }

  // A large zone lists its trees and boulders one by one, where they block.
  const traceProps = /^(mimic|lune|cache|quai|murmure|rebours|housse|savoir|bravo|accord|coque|seuil|craie|franc|appel)\.wild$/.test(area.id)
    || /^(mimic|lune|cache|quai|murmure|rebours|housse|savoir|bravo|accord|coque|seuil|craie|franc|appel)\.town$/.test(area.id)
    || /^(mimic|lune|cache|quai|murmure|rebours|housse|savoir|bravo|accord|coque|seuil|craie|franc|appel)\.hamlet$/.test(area.id);
  for (const plant of area.flora || []) {
    if (plant.model === 'lairdoor') {
      // Two posts, a lintel and a black mouth, under a heap of boulders.
      const { x, z, key } = plant, stone = v => ({ tint: rgb(palette.wall.map(c => c * v), 1), cls: CLS.STONE });
      const threshold = { x, z, floor: ground.heightAt(x, z + 0.7) };
      place('block', x, z + 0.55, { threshold, landscape:'mouth', scale: [1.7, 2.1, 0.5], tint: [0.02, 0.02, 0.03, 1], cls: CLS.STONE });
      for (const side of [-1, 1]) {
        place('pillar', x + side * 1.2, z + 0.7, { threshold, landscape:'post', scale: [0.75, 2.5, 0.8], ...stone(0.95) });
        place('pillar', x + side * 1.2, z + 1.15, { threshold, landscape:'torch', scale: [0.34, 0.8, 0.34], tint: [0.3, 0.27, 0.32, 1], cls: CLS.METAL });
        place('flame', x + side * 1.2, z + 1.15, { threshold, landscape:'fire', y: 0.8, scale: [0.5, 0.8, 0.5], tint: [1, 0.62, 0.2, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.08 });
      }
      place('block', x, z + 0.7, { threshold, landscape:'lintel', y: 2.4, scale: [3.5, 0.55, 0.95], ...stone(1.1) });
      for (let i = 0; i < 9; i++) {
        const roll = hash(key + i, 61, salt), spread = i / 8 * 5 - 2.5;
        place(SHAPES.rock[i % 3], x + spread, z - 0.5 - roll * 0.8, { landscape:'ridge', scale: [1.7 + roll, 2.6 - Math.abs(spread) * 0.45 + roll * 0.7, 1.6], yaw: roll * 40, tint: rgb(palette.rock.map(v => v * (0.5 + roll * 0.3)), 1), cls: CLS.STONE });
      }
      lights.push({ threshold, x, y: 1.4, z: z + 1.9, color: plant.light || [2, 1.1, 0.45], radius: 5.5, flicker: true });
    } else if (plant.model === 'shelf') {
      // A bookcase: a dark frame and two rows of spines, no two alike.
      const { x, z, wide, tall, key } = plant;
      place('block', x, z, { scale: [wide, tall, 0.8], tint: rgb(palette.wood.map(v => v * 0.42), 1), cls: CLS.WOOD });
      const spines = [[150, 66, 60], [70, 98, 146], [92, 122, 74], [186, 150, 84], [120, 84, 150], [196, 184, 156]], count = Math.floor(wide / 0.42);
      for (const row of [0.12, 0.55]) for (let i = 0; i < count; i++) {
        const roll = hash(key + i, row * 100, salt);
        if (roll < 0.12) continue;
        place('block', x - wide / 2 + 0.25 + i * (wide - 0.5) / Math.max(1, count - 1), z + 0.42, { y: tall * row, scale: [0.3, tall * (0.24 + roll * 0.1), 0.14], tint: rgb(spines[Math.floor(hash(key, i, 7 + row * 10) * 6)].map(v => v * (0.7 + roll * 0.4)), 1), cls: CLS.PAVING });
      }
    } else if (plant.model === 'mill') {
      // A round tower, a cap of thatch and four sails turned to the traveller.
      const { x, z, wide, tall } = plant, wood = v => rgb(palette.wood.map(c => c * v), 1);
      place('pillar', x, z, { scale: [wide, tall, wide], tint: rgb(palette.wall, 1), cls: CLS.STONE });
      place('rockB', x, z, { y: tall * 0.9, scale: [wide * 1.3, tall * 0.42, wide * 1.3], tint: rgb(palette.wheat.map(c => c * 0.62), 1), cls: CLS.WOOD });
      place('block', x, z + wide * 0.47, { scale: [wide * 0.26, tall * 0.34, 0.2], tint: wood(0.45), cls: CLS.WOOD });
      const hub = { y: tall * 0.92, scale: [tall * 0.62, tall * 0.62, 1], yaw: 0, radius: tall };
      place('sailcloth', x, z + wide * 0.7, { ...hub, tint: rgb(palette.wall.map(c => c * 1.2), 1), cls: CLS.WOOD });
      place('sailspar', x, z + wide * 0.7, { ...hub, tint: wood(0.55), cls: CLS.WOOD });
    } else if (plant.model === 'glowcap') {
      // Giant mushrooms that light the ground around them: one tall, two at its foot.
      const { x, z, wide, tall, key } = plant, tone = palette[plant.paint || 'glow'], turn = hash(key, 41, salt) * 6.3;
      for (const [k, dx, dz] of [[1, 0, 0], [0.5, 0.42, 0.24], [0.36, -0.36, 0.3]]) {
        const px = x + dx * wide, pz = z + dz * wide, high = tall * k, across = wide * (0.62 + k * 0.3) * (k < 1 ? 0.7 : 1);
        toadstool(px, pz, across, high, tone, 0.72 + k * 0.2);
        // Bright freckles on the cap.
        if (k > 0.4) for (let i = 0; i < 5; i++) {
          const a = turn + i * 1.26, r = across * (i % 2 ? 0.32 : 0.2);
          place('rockC', px + Math.cos(a) * r, pz + Math.sin(a) * r, { y: high * (i % 2 ? 0.86 : 0.93), scale: [across * 0.1, high * 0.05, across * 0.1], tint: rgb(tone.map(v => v * 0.5 + 118), 1), cls: CLS.EMISSIVE });
        }
      }
      if (plant.light) lights.push({ x, y: tall * 0.5, z: z + wide * 0.5, color: plant.light, radius: 3 + tall });
    } else if (plant.model === 'lamp') {
      // A street lamp: an iron post, a glass box, a small roof.
      const { x, z, tall } = plant, iron = { tint: [0.24, 0.22, 0.28, 1], cls: CLS.METAL };
      place('pillar', x, z, { scale: [0.42, 0.3, 0.42], ...iron });
      place('pillar', x, z, { scale: [0.17, tall * 0.78, 0.17], ...iron });
      place('block', x, z, { y: tall * 0.76, scale: [0.42, tall * 0.17, 0.42], tint: rgb(palette.glow, 1), cls: CLS.EMISSIVE, flat: true });
      place('cap', x, z, { y: tall * 0.9, scale: [0.72, tall * 0.13, 0.72], ...iron });
      lights.push({ x, y: tall * 0.8, z: z + 0.5, color: plant.light || [1.7, 1.15, 0.5], radius: 5.5 });
    } else if (plant.model === 'clocktower') {
      // A square tower with a lit dial. The hands say ten past four, like all the others.
      const { x, z, wide, tall } = plant, stone = v => ({ tint: rgb(palette.wall.map(c => c * v), 1), cls: CLS.PAVING });
      const hand = (angle, long, thick) => { for (let i = 1; i <= 5; i++) { const r = long * i / 5; place('block', x + Math.sin(angle) * r, z + wide * 0.56, { y: tall * 0.7 + Math.cos(angle) * r - thick / 2, scale: [thick, thick, 0.06], tint: [0.12, 0.08, 0.1, 1], cls: CLS.METAL }); } };
      place('pillar', x, z, { scale: [wide * 1.16, tall * 0.12, wide * 1.16], ...stone(0.7) });
      place('pillar', x, z, { scale: [wide, tall * 0.86, wide], ...stone(0.95) });
      place('block', x, z, { y: tall * 0.86, scale: [wide * 1.12, tall * 0.05, wide * 1.12], ...stone(1.12) });
      place('crystal', x, z, { y: tall * 0.88, scale: [wide * 1.15, tall * 0.34, wide * 1.15], tint: rgb(palette.crystal, 1), cls: CLS.METAL });
      const dial = wide * 0.4;
      for (let i = -4; i <= 4; i++) { const half = Math.sqrt(1 - (i / 4.6) ** 2) * dial; place('block', x, z + wide * 0.5, { y: tall * 0.7 + (i - 0.5) * dial / 4.5, scale: [half * 2, dial / 4.4, 0.08], tint: rgb(palette.glow, 1), cls: CLS.EMISSIVE, flat: true }); }
      hand(2.18, dial * 0.6, dial * 0.17); hand(1.05, dial * 0.9, dial * 0.12);
      lights.push({ x, y: tall * 0.6, z: z + wide, color: plant.light || [1.9, 1.3, 0.6], radius: 4 + tall * 0.7 });
    } else if (THINGS[plant.model]) {
      // Preserve exact ownership across the vegetation pass. Adjacent props
      // (notably rails beneath a carriage) can occupy the very same point.
      const firstPart = statics.length, firstLight = lights.length;
      const { x, z } = plant;
      raiseThing(plant, palette, salt, (model, dx, y, dz, scale, paint, { fitted, ...extra } = {}) => place(model, x + dx, z + dz, { y: ground.heightAt(x, z) + y, scale: fitted ? scale.map((v, i) => v / size(model)[i]) : scale, cls: CLS.STONE, ...paint, ...extra }),
        (y, color, radius) => lights.push({ x, y, z: z + 0.6, color: plant.light || color, radius, flicker: true }));
      if (traceProps) {
        for (let i=firstPart;i<statics.length;i++) statics[i].propOrigin=plant;
        for (let i=firstLight;i<lights.length;i++) lights[i].propOrigin=plant;
      }
    } else if (plant.model === 'anchor') {
      const { x, z, tall } = plant, rust = v => ({ tint: rgb([150 * v, 92 * v, 70 * v], 1), cls: CLS.METAL });
      place('pillar', x, z, { scale: [0.26, tall, 0.26], ...rust(1) });
      place('block', x, z, { y: tall * 0.8, scale: [tall * 0.55, 0.2, 0.2], ...rust(1.15) });
      for (const side of [-1, 1]) for (const [dx, y] of [[0.14, 0], [0.3, 0.1], [0.4, 0.26]]) place('block', x + side * dx * tall, z, { y: y * tall, scale: [tall * 0.17, tall * 0.16, 0.26], ...rust(0.9) });
    } else if (plant.model === 'scarecrow') {
      const { x, z, tall } = plant, pole = { tint: rgb(palette.wood.map(c => c * 0.7), 1), cls: CLS.WOOD };
      place('block', x, z, { scale: [0.16, tall, 0.16], ...pole });
      place('block', x, z, { y: tall * 0.62, scale: [tall * 0.8, 0.16, 0.16], ...pole });
      place('pillar', x, z + 0.05, { y: tall * 0.34, scale: [0.7, tall * 0.36, 0.4], tint: rgb(palette.wheat.map(c => c * 0.7), 1), cls: CLS.SOIL });
      place('rockA', x, z + 0.05, { y: tall * 0.72, scale: [0.55, 0.55, 0.5], tint: rgb(palette.wheat, 1), cls: CLS.SOIL });
    } else if (plant.model === 'human') {
      // Someone caught in the middle of a step, colours faded like an old photograph.
      const roll = n => hash(plant.key, n, salt), scale = plant.tall / size('human')[1];
      const cloth = ['#8a7c74', '#6e7686', '#7e6a70', '#74786a', '#8e8472', '#665e6c'], pick = n => cloth[Math.floor(roll(n) * cloth.length)];
      const colors = palette8(['#c4b8ac', roll(21) < 0.4 ? '#cfc8c0' : '#5a5250', '#564c4a', pick(22), pick(23), pick(24), '#a89c90', '#b8a070']);
      const wear = ['original', 'scout', 'guard', 'mystic'][Math.floor(roll(25) * 4)], stride = roll(26);
      const pose = { scale, yaw: roll(27) * 6.3, palette: colors, id: 1000 + (plant.key % 900), clip: stride < 0.3 ? 'idle' : stride < 0.88 ? 'run' : 'strike', clipTime: roll(28) * 0.45 };
      place('human', plant.x, plant.z, pose);
      if (roll(29) < 0.55) place(`hood-${wear}`, plant.x, plant.z, pose);
      if (roll(30) < 0.6) place(`cape-${wear}`, plant.x, plant.z, pose);
    } else if (plant.model) {
      // A monument: one model stretched to the size the region file gives it.
      const model = Array.isArray(plant.model) ? plant.model[Math.floor(hash(plant.key, 13, salt) * plant.model.length)] : plant.model;
      const [mw, mh, md] = size(model);
      const plain = ['rockA', 'rockB', 'rockC', 'stoneA', 'stoneB', 'block', 'pillar', 'crystal'].includes(model);
      // Procedural models are bare: their colour comes whole from the tint.
      const bare = plain || ['rib', 'coral', 'conch'].includes(model);
      const tone = 0.62 + hash(plant.key, 15, salt) * 0.3;
      place(model, plant.x, plant.z, {
        scale: plant.giant || !plain ? [plant.wide / mw, plant.tall / mh, plant.wide / (plant.giant ? mw : Math.max(mw, md))] : [plant.wide / mw, plant.tall / mh, plant.wide * 0.75 / md],
        ...(plant.deep ? { scale: [plant.wide / mw, plant.tall / mh, plant.deep / md] } : {}),
        yaw: plant.turn !== undefined ? plant.turn * Math.PI / 2 : plant.deep ? 0 : plain || plant.giant ? hash(plant.key, 12, salt) * 6.3 : (hash(plant.key, 12, salt) - 0.5) * 0.3,
        ...(plant.paint || bare ? { tint: rgb(palette[plant.paint || 'rock'].map(v => v * tone), bare ? 1 : 0.7) } : {}),
        ...(plant.light ? { glow: 1.6 } : {}),
        ...(bare ? { cls: model === 'crystal' ? CLS.CRYSTAL : plant.paint === 'wood' ? CLS.WOOD : CLS.STONE } : {}),
        ...(plant.giant ? { sway: 0.015 } : {}),
        ...(plant.giant && (LEAFY.has(model) || model.startsWith('dead')) ? { landscape:'giant' } : {}),
      });
      if (plant.light) lights.push({ x: plant.x, y: plant.tall * 0.6, z: plant.z + 0.8, color: plant.light, radius: 3 + plant.tall });
      else if (model === 'crystal') lights.push({ x: plant.x, y: 1.4, z: plant.z + 0.6, color: palette.crystal.map(v => v / 190), radius: 3.2 });
    } else if (plant.tall) {
      // A cliff boulder keeps its own height and shade instead of a tree's growth.
      const model = SHAPES.rock[Math.floor(hash(plant.key, 13, salt) * SHAPES.rock.length)];
      const [mw, mh, md] = size(model);
      place(model, plant.x, plant.z, { scale: [plant.wide / mw, plant.tall / mh, plant.wide * 0.9 / md], yaw: hash(plant.key, 12, salt) * 6.3,
        tint: rgb(palette.rock.map(v => v * plant.tone), 1), cls: CLS.STONE, landscape:'ridge' });
    } else tree(plant.kind, plant.x, plant.z, plant.wide, plant.key);
    cover(plant.cells);
  }

  // 2. Trees, one or several per authored crown.
  const isTree = (x, y) => area.blocked[y][x] && !border(x, y) && TREE_COLORS.has(colorAt(x, y)) && !covered.has(`${x},${y}`);
  for (const [index, group] of components(width, height, isTree, true).entries()) {
    const across = Math.max(1, Math.round(group.w / 3.2)), down = Math.max(1, Math.round(group.h / 2.8));
    for (let i = 0; i < across; i++) for (let j = 0; j < down; j++) {
      const key = index * 37 + i * 7 + j;
      const kind = palette.trees[Math.floor(hash(key, 1, salt) * palette.trees.length)];
      const wide = Math.max(1.8, Math.min(2.8, (group.w / across) * 0.85));
      // Off the grid, so a wood never lines up in rows.
      const dx = across > 1 ? (hash(key, 15, salt) - 0.5) * 0.8 : 0, dz = down > 1 ? (hash(key, 16, salt) - 0.5) * 0.8 : 0;
      tree(kind, group.x + (group.w / across) * (i + 0.5) + dx, group.y + (group.h / down) * (j + 0.6) + dz, wide, key);
    }
    cover(group.cells);
  }

  // 3. Liquids are carved into the ground, the frame is a natural edge.
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!area.blocked[y][x]) continue;
    if (LIQUID.has(colorAt(x, y)) || (border(x, y) && !indoor && !cave)) cover1(x, y);
  }

  // 4. Every remaining obstacle gets a body matching what it is.
  const rest = (x, y) => area.blocked[y][x] && !covered.has(`${x},${y}`);
  const family = (x, y) => {
    const color = colorAt(x, y);
    if (color === 'wood' || color === 'plank') return 'wood';
    if (['stone', 'slate', 'flagstone', 'stonefloor', 'roof', 'copper', 'magic', 'cobble'].includes(color)) return 'stone';
    if (color === 'shore') return 'reed';
    if (color === 'gold') return 'gold';
    if (color === 'crystal') return 'crystal';
    return 'rock';
  };

  // Wall cells are merged into horizontal runs to keep the draw count low.
  const runs = (cells, heightOf, options) => {
    const rows = new Map();
    for (const [x, y] of cells) (rows.get(y) || rows.set(y, []).get(y)).push(x);
    for (const [y, xs] of rows) {
      xs.sort((a, b) => a - b);
      let start = xs[0], last = xs[0];
      for (let i = 1; i <= xs.length; i++) {
        if (i < xs.length && xs[i] === last + 1 && heightOf(xs[i], y) === heightOf(start, y) && xs[i] - start < 6) { last = xs[i]; continue; }
        const length = last - start + 1;
        place('block', start + length / 2, y + 0.5, { scale: [length, heightOf(start, y), 1], radius: length / 2 + 2, ...options });
        start = last = xs[i];
      }
    }
  };

  const atRim = (x, y) => [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => open(x + dx, y + dy)));
  if (rocky) {
    const wall = caveWall({ area, place, lights, open, hash, noise, salt, palette });
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (!rest(x, y)) continue;
      cover1(x, y);
      if (!atRim(x, y)) continue;
      wall(x, y);
    }
  } else if (walled) {
    // Hall walls: tall behind a floor, cut low in front so they never hide it.
    const wallCells = [], pillars = [];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (!rest(x, y)) continue;
      if (colorAt(x, y) === 'slate') pillars.push([x, y]);
      else { cover1(x, y); if (atRim(x, y)) wallCells.push([x, y]); }
    }
    const solid = (x, y) => colorAt(x, y) === 'slate';
    for (const [x, y] of pillars) {
      cover1(x, y);
      // One column for each square of four cells, placed from its upper left one.
      if (y < 0 || solid(x - 1, y) || solid(x, y - 1)) continue;
      fit('column', x + 1, y + 1, 1.7, 1.7, 2.6, { tint: rgb(palette.wall, 0.8), cls: CLS.STONE });
    }
    const tall = (x, y) => (open(x, y - 1) || open(x - 1, y - 1) || open(x + 1, y - 1) ? 0.4
      : open(x, y + 1) || open(x - 1, y + 1) || open(x + 1, y + 1) ? 2.1 : 1.1);
    // A hull or a gallery is walled with planks, everything else with stone.
    const planks = area.walls === 'wood', skin = planks ? palette.wood : palette.wall, matter = planks ? CLS.WOOD : CLS.STONE;
    runs(wallCells, tall, { tint: rgb(skin, 1), cls: matter, id: 1 });
    dressHall({ area, palette, name, wallCells, tall, planks, place, lights, emitters, salt, hash, open, taken: new Set([...entities, ...(area.doors || [])].map(e => `${e.x},${e.y}`)) });
    for (const [x, y] of wallCells) {
      // Coping stones cap the wall, joints of two tones so a long run is not flat.
      const tone = 0.56 + hash(x, y, salt + 101) * 0.22;
      place('block', x + 0.5, y + 0.5, { y: tall(x, y), scale: [0.96, 0.13, 1.02], tint: rgb(skin.map(v => v * tone), 1), cls: matter, id: 2 + ((x + y * 3) % 50) });
      if (tall(x, y) > 1.5 && x % 6 === 3) {
        place('block', x + 0.5, y + 1.04, { scale: [0.5, 2.1, 0.16], tint: rgb(skin.map(v => v * 0.66), 1), cls: matter, id: 61 });
      }
    }
  } else if (indoor) {
    furnishRoom({ area, palette, matter, walls: wallsOf(area), place, runs, lights, emitters, salt, hash, open, covered, entities });
  }

  // One cell of a ruined wall: up to three stones piled off true.
  const masonry = (x, y, tall, index, lone) => {
    const paint = step => ({ ...(!rough && step<2 ? { stonework:true } : {}), tint: rgb(palette.wall.map(v => v * (0.52 + hash(x, y, salt + 72 + step) * 0.4)), 1), cls: CLS.STONE, id: 2 + (index % 60) });
    const roll = hash(x, y, salt + 71), turn = (hash(x, y, salt + 73) - 0.5) * 0.3;
    const base = tall * (0.34 + roll * 0.34);
    // Lone stones are boulders: only a standing wall is squared masonry.
    const rough = lone || roll < 0.3;
    place(rough ? (roll < 0.15 ? 'rockA' : 'rockB') : roll < 0.65 ? 'stoneA' : 'stoneB', x + 0.5, y + 0.5, { scale: rough ? [1.2, base * 1.1, 1.15] : [1.02, base, 0.96], yaw: rough ? roll * 40 : turn, ...paint(0) });
    const second = hash(x, y, salt + 74);
    if (rough || second < 0.34) return;
    const size = 0.55 + second * 0.35, rise = tall * (0.2 + second * 0.3);
    place(second < 0.6 ? 'stoneB' : 'stoneA', x + 0.5 + (hash(x, y, 75) - 0.5) * (1 - size), y + 0.5, { y: base * 0.95, scale: [size, rise, size * 0.95], yaw: -turn * 2, ...paint(1) });
    if (second > 0.78) place('rockC', x + 0.5 + (hash(x, y, 76) - 0.5) * 0.5, y + 0.55, { y: base * 0.95 + rise * 0.9, scale: [0.4, tall * 0.2, 0.4], yaw: second * 30, ...paint(2) });
  };

  const byFamily = wanted => components(width, height, (x, y) => rest(x, y) && family(x, y) === wanted, false);

  for (const [index, group] of byFamily('wood').entries()) {
    const { x, y, w, h, cx, cy } = group;
    if (h === 1 && w >= 3) {
      // Bridge parapets border open planks, unlike fences around fields.
      const rail=group.cells.some(([u,v])=>[-1,1].some(dy=>open(u,v+dy) && colorAt(u,v+dy)==='wood'));
      fit('fence', cx, cy, w, 0.3, 0.9, rail ? { rail:w } : {});
    } else if (w <= 3 && h <= 3) {
      fit(index % 2 ? 'barrel' : 'crate', cx, cy, w * 0.8, h * 0.8, 1);
    } else {
      place('block', cx, cy, { scale: [w * 0.9, 0.5, h * 0.7], tint: rgb(palette.wood, 1), cls: CLS.WOOD });
      for (let i = 0; i < w; i += 2) place('barrel', x + i + 0.6, cy, { y: 0.5, scale: 1.1 });
    }
    cover(group.cells);
  }

  for (const [index, group] of byFamily('stone').entries()) {
    const { w, h, cx, cy, fill, cells } = group;
    const compact = w >= 3 && w <= 8 && h >= 2 && h <= 5 && fill > 0.55;
    if (compact && (area.id === 'abbey' || area.id === 'citadel')) {
      // A great column, standing or broken, among its own fallen stones.
      for (const [x, y] of cells) {
        const roll = hash(x, y, salt + 81);
        if (Math.abs(x + 0.5 - cx) < 1 && Math.abs(y + 0.5 - cy) < 1) continue;
        const tone = 0.5 + hash(x, y, salt + 82) * 0.4;
        place(['rockA', 'rockB', 'rockC'][Math.floor(roll * 3)], x + 0.5 + (hash(x, y, 83) - 0.5) * 0.3, y + 0.5, {
          scale: [0.95, 0.22 + roll * 0.34, 0.95], yaw: roll * 30, tint: rgb(palette.wall.map(v => v * tone), 1), cls: CLS.STONE, id: 2 + ((x + y * 5) % 50),
        });
      }
      const broken = hash(group.x, group.y, salt + 83) < 0.4;
      fit('column', cx, cy - 0.1, 2, 2, broken ? 1.5 : 3.2, { tint: rgb(palette.wall, 0.75), cls: CLS.STONE });
    } else if (compact && area.safe && w <= 7 && h <= 3) {
      fit('well', cx, cy, 2.4, 2.6, 2.6);
    } else if (compact) {
      fit('corner', cx, cy, w, h, Math.min(2.4, h * 0.7), { tint: rgb(palette.wall, 0.6), cls: CLS.STONE });
      // Fallen stones fill the footprint of the ruin.
      for (const [x, y] of cells) {
        const roll = hash(x, y, salt + 91);
        if (roll < 0.25) continue;
        place(roll < 0.6 ? 'stoneA' : 'rockB', x + 0.3 + hash(x, y, 92) * 0.4, y + 0.4 + hash(x, y, 93) * 0.3, {
          scale: [0.45 + roll * 0.3, 0.18 + roll * 0.24, 0.4 + roll * 0.2], yaw: roll * 40, tint: rgb(palette.wall.map(v => v * (0.5 + roll * 0.35)), 1), cls: CLS.STONE, id: 2 + ((x + y * 3) % 50),
        });
      }
    } else if (area.safe) {
      // In a town these rings are basins and kerbs: low rounded stones, never slabs.
      for (const [x, y] of cells) for (let k = 0; k < 2; k++) {
        const along = area.blocked[y][x - 1] || area.blocked[y][x + 1];
        const model = ['rockA', 'rockB', 'rockC'][Math.floor(hash(x, y, salt + 61 + k) * 3)];
        const tone = 0.62 + hash(x, y, salt + 63 + k) * 0.3;
        place(model, x + (along ? 0.25 + k * 0.5 : 0.5), y + (along ? 0.5 : 0.25 + k * 0.5), {
          scale: [0.52, 0.3 + hash(x, y, k) * 0.14, 0.52], yaw: hash(x, y, salt + k) * 6.3,
          tint: rgb(palette.wall.map(v => v * tone), 1), cls: CLS.STONE, id: 2 + ((x * 2 + y + k) % 50),
        });
      }
    } else {
      // Broken masonry: courses of hewn stones, some fallen, no two walls alike.
      const tall = area.id === 'abbey' || area.id === 'citadel' ? 1.5 : 0.95;
      const inside = new Set(cells.map(([x, y]) => `${x},${y}`));
      for (const [x, y] of cells) {
        const core = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => inside.has(`${x + dx},${y + dy}`));
        if (!core) { masonry(x, y, tall, index, cells.length <= 3); continue; }
        // Within a thick ruin only rubble is left, well below the walls.
        const roll = hash(x, y, salt + 77);
        place(roll < 0.5 ? 'rockB' : 'rockC', x + 0.5, y + 0.5, { scale: [1.25, 0.18 + roll * 0.3, 1.2], yaw: roll * 40, tint: rgb(palette.wall.map(v => v * (0.34 + roll * 0.2)), 1), cls: CLS.STONE, id: 2 + (index % 60) });
      }
    }
    cover(cells);
  }

  for (const group of byFamily('gold')) {
    const { w, h, cx, cy, cells } = group;
    place('block', cx, cy, { scale: [w * 0.92, 0.55, h * 0.75], tint: rgb(palette.wall, 1), cls: CLS.STONE });
    place('block', cx, cy, { y: 0.55, scale: [w * 0.55, 0.3, h * 0.45], tint: [0.95, 0.72, 0.28, 1], cls: CLS.METAL });
    place('flame', cx, cy, { y: 0.85, scale: [0.5, 0.9, 0.5], tint: [1, 0.66, 0.24, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.05 });
    lights.push({ x: cx, y: 1.6, z: cy, color: [2, 1.15, 0.4], radius: 6, flicker: true });
    cover(cells);
  }

  for (const group of byFamily('reed')) {
    for (const [x, y] of group.cells) {
      place('tuft', x + 0.3 + hash(x, y, salt) * 0.4, y + 0.3 + hash(y, x, salt) * 0.4, { scale: 1.3 + hash(x, y, 4) * 0.7, yaw: hash(x, y, 5) * 6, sway: 0.06 });
    }
    cover(group.cells);
  }

  for (const [index, group] of byFamily('crystal').entries()) {
    const { cells } = group;
    for (const [x, y] of cells) if ((x + y * 3) % 3 === 0 || cells.length < 4) {
      place('crystal', x + 0.5, y + 0.5, { scale: [1, 1.2 + hash(x, y, salt) * 1.8, 1], yaw: hash(x, y, 2) * 6, tint: [0.55, 0.62, 1, 1], cls: CLS.CRYSTAL });
    } else place('rockC', x + 0.5, y + 0.5, { scale: [1.15, 0.5, 1.15], tint: rgb(palette.rock, 1), cls: CLS.STONE });
    if (index < 8) lights.push({ x: group.cx, y: 1.8, z: group.cy, color: [0.55, 0.65, 1.5], radius: 4.5 });
    cover(cells);
  }

  for (const [index, group] of byFamily('rock').entries()) {
    const { x, y, w, h, cx, cy, fill, cells } = group;
    const tint = rgb(palette.rock, 1);
    const peak = name === 'snow' ? rgb(palette.snow, 1) : tint;
    if (w >= 2 && h >= 2 && w <= 9 && h <= 6 && fill > 0.45) {
      // An outcrop is a pile of boulders of several sizes, never one flat top.
      const height = Math.min(2.6, 0.7 + h * 0.42);
      fit(['rockA', 'rockB', 'rockC'][index % 3], cx, cy, w * 0.66, h * 0.66, height, { landscape:'ridge', yaw: hash(x, y, 95) - 0.5, tint: peak, cls: CLS.STONE });
      for (const [px, py] of cells) {
        const roll = hash(px, py, salt + 96), rim = px === x || py === y || px === x + w - 1 || py === y + h - 1;
        if (!rim && roll < 0.45) continue;
        const inner = rim ? 0.55 : 1;
        place(['rockA', 'rockB', 'rockC'][Math.floor(roll * 3)], px + 0.5 + (hash(px, py, 97) - 0.5) * 0.4, py + 0.5 + (hash(px, py, 98) - 0.5) * 0.3, {
          landscape:'boulder', scale: [0.95 + roll * 0.5, height * inner * (0.25 + roll * 0.45), 0.95 + roll * 0.4], yaw: roll * 50,
          tint: rgb((name === 'snow' && roll > 0.6 ? palette.snow : palette.rock).map(v => v * (0.82 + roll * 0.3)), 1), cls: CLS.STONE, id: 2 + ((px + py * 5) % 50),
        });
      }
      if (name === 'volcanic') { lights.push({ x: cx, y: 1.5, z: y + h + 0.2, color: [1.8, 0.6, 0.15], radius: 4 }); emitters.push({ type: 'ember', x: cx, y: 1.2, z: cy }); }
    } else {
      for (const [px, py] of cells) {
        place(['rockA', 'rockB', 'rockC'][(px + py) % 3], px + 0.5, py + 0.5, {
          landscape:'boulder', scale: [1.15, 0.7 + hash(px, py, salt) * 0.7, 1.15], yaw: hash(px, py, 3) * 6.3, tint, cls: CLS.STONE,
        });
      }
    }
    cover(cells);
  }

  const taken = new Set([...entities, ...(area.doors || [])].map(e => `${e.x},${e.y}`));

  // 5. Authored decorations from the project's placement plan.
  const PROP = {
    rock1: ['rock', 0.55], bush2: ['bush', 1], fence: ['fence', 0.45], torch: ['torch', 1.3], column: ['column', 0.7], arch: ['arch', 0.75],
    'grass-tuft': ['tuft', 1], 'flower-cluster': ['flowers', 1.2], 'mushroom-cluster': ['mushrooms', 1], 'old-stump': ['stump', 1],
    well: ['well', 1], barrel: ['barrel', 1.3], bench: ['bench', 1.3], crate: ['crate', 1.3], signpost: ['signpost', 1.3],
    'market-awning': ['awning', 1.4], 'town-gate': ['gate', 1.8], 'rubble-pile': ['rubble', 1.1], 'broken-wall': ['brokenwall', 1],
    'broken-arch': ['brokenarch', 1.2], 'ruined-corner': ['corner', 1], 'willow-tree': ['willow', 1.4], 'pine-tree': ['pine', 1.5],
  };
  if (!indoor && !cave && (!area.large || area.id==='village')) for (const prop of propPlacementsFor(area.id, entities)) {
    const match = PROP[prop.asset];
    if (!match || prop.entityType) continue;
    const [model, base] = match;
    const tx = Math.floor(prop.x), ty = Math.floor(prop.y - 0.01);
    if (taken.has(`${tx},${ty}`)) continue;
    // Tall pieces may only stand where the way is already blocked or at the rim.
    const tall = size(model)[1] * base > 1.4;
    if (tall && open(tx, ty) && model !== 'gate' && model !== 'arch') continue;
    place(model, prop.x, prop.y - 0.35, {
      scale: base * (prop.scale || 1),
      yaw: { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[prop.facing] || 0,
      ...(model === 'torch' ? { glow: 1.2 } : {}),
    });
    if (model === 'torch') lights.push({ x: prop.x, y: 1.6, z: prop.y - 0.1, color: [1.8, 0.95, 0.35], radius: 4, flicker: true });
  }

  // 6. Small growth on open ground.
  if (!indoor) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    if (!open(x, y) || taken.has(`${x},${y}`)) continue;
    const kind = plan[y][x][0];
    if (kind === CLS.WATER || kind === CLS.LAVA || kind === CLS.WOOD || kind === CLS.PATH) continue;
    if (area.plain) continue; // A trial to be read at a glance: nothing grows there but what stops.
    let roll = hash(x, y, salt + 21);
    // Flowers come in drifts, reeds and stones follow the water, tufts and pebbles the path.
    if (kind === CLS.GRASS && !area.dungeon) {
      const about = (reach, wanted) => { for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) if (plan[y + j]?.[x + i]?.[0] === wanted) return true; return false; };
      const luck = hash(x, y, salt + 61), px = x + 0.15 + hash(x, y, 62) * 0.7, pz = y + 0.15 + hash(x, y, 63) * 0.7, turn = hash(x, y, 64) * 6.3;
      if (about(1, CLS.WATER)) {
        if (luck < 0.5) { for (let i = 0; i < 2; i++) place('corn', px + (i - 0.5) * 0.5, pz + i * 0.2, { scale: [0.7, 1 + hash(x + i, y, 65) * 0.7, 0.7], yaw: turn + i, sway: 0.09, tint: rgb(palette.moss.map((v, c) => v * (0.95 + hash(x, y + i, 66) * 0.4) + [26, 22, 0][c]), 1), cls: CLS.GRASS }); continue; }
        if (luck < 0.66) { place('rockB', px, pz, { scale: [0.6, 0.34, 0.5], yaw: turn, tint: rgb(palette.rock, 1), cls: CLS.STONE }); continue; }
      } else if (about(1, CLS.PATH)) {
        if (luck < 0.13) { place('tuft', px, pz, { scale: 0.65 + hash(x, y, 65) * 0.3, yaw: turn, sway: 0.04 }); continue; }
        if (luck < 0.2) { for (let i = 0; i < 2; i++) place('rockA', px + i * 0.32, pz + i * 0.14, { scale: 0.3 - i * 0.1, yaw: turn + i, tint: rgb(palette.rock.map(v => v * 1.1), 1), cls: CLS.STONE }); continue; }
      } else if (palette.scatter.some(([model]) => model === 'flowers') && noise(x * 0.17, y * 0.17, salt + 67) > 0.66 && luck < 0.34) {
        place('flowers', px, pz, { scale: 0.7 + hash(x, y, 65) * 0.45, yaw: turn, sway: 0.04 }); continue;
      }
    }
    // Each kind of ground grows its own small things.
    for (const [model, chance] of ((area.large || area.flora) && GROWTH[area.colors[y][x]]) || palette.scatter) {
      const odds = kind === CLS.PAVING ? chance * 0.15 : chance;
      if (roll < odds) {
        const px = x + 0.2 + hash(x, y, 31) * 0.6, pz = y + 0.2 + hash(x, y, 32) * 0.6;
        const small = { tuft: 0.55, flowers: 0.85, mushrooms: 0.8, bush: 0.6, rock: 0.22, stump: 0.6, rubble: 0.6, dead: 0.35, crystal: 1 }[model] || 0.6;
        // A drift of fallen leaves; the dry skeleton of a small coral.
        if (model === 'leafpile') place('rockA', px, pz, { scale: [0.7 + hash(x, y, 33) * 0.7, 0.16 + hash(x, y, 35) * 0.12, 0.6 + hash(x, y, 37) * 0.5], yaw: hash(x, y, 34) * 6.3, tint: rgb(palette.leaves[Math.floor(hash(x, y, 36) * palette.leaves.length)].map(v => v * 0.85), 1), cls: CLS.GRASS });
        else if (model === 'coral') place('coral', px, pz, { scale: [0.6, 0.35 + hash(x, y, 33) * 0.4, 0.6], yaw: hash(x, y, 34) * 6.3, tint: rgb(palette.corals[Math.floor(hash(x, y, 36) * palette.corals.length)].map(v => v * 0.8), 1), cls: CLS.SOIL });
        // A cross-stitch of thick thread; three strokes of ink, never the same word.
        else if (model === 'stitch') for (const turn of [0.72, -0.72]) place('block', x + 0.5, y + 0.5, { scale: [1.02, 0.12, 0.17], yaw: turn, tint: rgb(palette.thread, 1), cls: CLS.SNOW });
        else if (model === 'stroke') for (let i = 0; i < 3; i++) { const tall = hash(x + i, y, 41) < 0.35; place('block', x + 0.2 + i * 0.3, y + 0.5 + (hash(x, y + i, 42) - 0.5) * 0.12, { scale: hash(x + i, y, 43) < 0.4 ? [0.26, 0.04, 0.12] : [0.1, 0.04, tall ? 0.72 : 0.42], yaw: (hash(x, y + i, 44) - 0.5) * 0.5, tint: rgb(palette.script, 1), cls: CLS.SOIL }); }
        else if (model === 'conch') place('conch', px, pz, { scale: 0.3 + hash(x, y, 33) * 0.25, yaw: hash(x, y, 34) * 6.3, tint: rgb(palette.bone, 1), cls: CLS.CRYSTAL });
        else if (model === 'cap') toadstool(px, pz, 0.36 + hash(x, y, 33) * 0.3, 0.4 + hash(x, y, 35) * 0.4, hash(x, y, 36) < 0.5 ? palette.glow : palette.crystal, 0.75);
        else if (model === 'crystal') place('crystal', px, pz, { scale: [0.25, 0.55, 0.25], tint: [0.6, 0.7, 1, 1], cls: CLS.CRYSTAL });
        else place(model, px, pz, {
          scale: small * (0.8 + hash(x, y, 33) * 0.5), yaw: hash(x, y, 34) * 6.3, sway: model === 'tuft' || model === 'flowers' ? 0.04 : 0,
          ...(model === 'rock' ? { tint: rgb(palette.rock, 0.7), cls: CLS.STONE } : {}),
          ...(model === 'corn' ? { scale: 1.05 + hash(x, y, 33) * 0.45, sway: 0.07, yaw: (hash(x, y, 34) - 0.5) * 1.2, tint: rgb(palette.wheat.map(v => v * (0.85 + hash(x, y, 35) * 0.4)), 1), cls: CLS.GRASS } : {}),
        });
        break;
      }
      roll -= odds;
    }
  }

  if (area.id === 'village') dressClairval(place, lights, hash);
  for(const {x,z} of area.stalls||[]) lights.push({
    x:x+.5,y:1.72,z:z+1.32,color:[1.08,.64,.27],radius:3.85,flicker:true
  });

  // Broad leaves on still water, a few with a flower, never where the current runs open.
  if (!indoor && !cave && !walled && palette.lilies !== false && !['snow', 'volcanic', 'desert'].includes(name)) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    if (plan[y][x][0] !== CLS.WATER || hash(x, y, salt + 71) > 0.2) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => plan[y + j][x + i][0] !== CLS.WATER)) continue;
    const px = x + 0.3 + hash(x, y, 72) * 0.4, pz = y + 0.3 + hash(x, y, 73) * 0.4;
    for (let i = 0; i < 2; i++) place('cap', px + i * 0.42, pz + i * 0.24, { y: -0.4, scale: [0.62 - i * 0.16, 0.08, 0.5 - i * 0.12], tint: rgb(palette.moss.map(v => v * (1.1 - i * 0.15)), 1), cls: CLS.CRYSTAL });
    if (hash(x, y, 74) < 0.4) place('crystal', px, pz, { y: -0.36, scale: [0.2, 0.22, 0.2], tint: [0.96, 0.8, 0.9, 1], cls: CLS.FLOWER });
  }

  // 7. Beyond the frame the land goes on, denser and out of reach.
  if (!indoor && !cave && !walled) {
    const step = 2.1;
    for (let j = 0; j * step < ground.rect[3]; j++) for (let i = 0; i * step < ground.rect[2]; i++) {
      const x = ground.rect[0] + i * step + hash(i, j, salt + 41) * 1.5;
      const z = ground.rect[1] + j * step + hash(i, j, salt + 42) * 1.5;
      if (x > 0.7 && x < width - 0.7 && z > 0.7 && z < height - 0.7) continue;
      const tx = Math.max(0, Math.min(width - 1, Math.floor(x))), tz = Math.max(0, Math.min(height - 1, Math.floor(z)));
      const kind = plan[tz][tx][0];
      if (kind === CLS.WATER || kind === CLS.LAVA || kind === CLS.PATH || kind === CLS.WOOD) continue;
      // Ways in and out stay readable.
      if (entities.some(e => e.type === 'portal' && Math.hypot(e.x + 0.5 - x, e.y + 0.5 - z) < 3.2)) continue;
      const south = z > height - 1.5;
      const pick = palette.far[Math.floor(hash(i, j, salt + 43) * palette.far.length)];
      const kindOfTree = south && z < height + 4 ? (pick === 'rock' || pick === 'crystal' ? 'rock' : palette.low || 'bush') : pick;
      tree(kindOfTree, x, z, kindOfTree === 'bush' ? 1.6 : kindOfTree === 'rock' ? 2 : 2.7, i * 131 + j, { landscape:null, flat: z < -5 || z > height + 3 });
    }
  }

  for (const light of area.lightPoints || []) {
    lights.push({ x: light.x + 0.5, y: 1.8, z: light.y + 0.5, color: (light.color || [2.2, 1.3, 0.55]).map(v => v * light.power), radius: 4 + light.r / 7, flicker: true });
    if (light.power > 0.8) {
      // Indoors of stone, a flame stands in an iron cresset instead of on the floor.
      const lift = walled ? 0.8 : 0;
      if (walled) place('pillar', light.x + 0.5, light.y + 0.5, { scale: [0.3, lift / size('pillar')[1], 0.3], tint: [0.3, 0.27, 0.32, 1], cls: CLS.METAL });
      place('flame', light.x + 0.5, light.y + 0.5, { y: ground.heightAt(light.x + 0.5, light.y + 0.5) + lift, scale: [0.6, walled ? 0.8 : 1.1, 0.6], tint: light.color ? [...light.color.map(v => Math.min(1, v / Math.max(...light.color))), 1] : [1, 0.62, 0.2, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.08 });
      emitters.push({ type: 'ember', x: light.x + 0.5, y: walled ? 1.4 : 0.8, z: light.y + 0.5 });
    }
  }

  // A rocky weir upstream from Clairval's bridge, on blocked river tiles only.
  if (area.id === 'village') for (let x = 54; x < 58; x++) {
    if (!area.blocked[3]?.[x] || plan[3]?.[x]?.[0] !== CLS.WATER) continue;
    const i = x - 54, z = [3.95,3.56,3.78,4.17][i], h = [.93,1.27,1.08,.84][i];
    const crag = (px,pz,w,high) => {
      const model = i % 2 ? 'rockA' : 'rockC', d = size(model);
      place(model,px,pz,{ y:-.38, yaw:x*2.3, scale:[w/d[0],high/d[1],w/d[2]], tint:[.32,.41,.46,1], cls:CLS.STONE });
    };
    crag(x+.5,z-.55,1.36,h+.12);
    crag(x+.02,z+.12,.59,h+.35);
    crag(x+.15,z+.51,.62,.87);
    if (x === 57) crag(x+.87,z+.14,.78,1.47);
    for (let j = 0; j < 5; j++) {
      const w = .12 + .08 * hash(x,j), height = h + .3 + .12 * hash(j,x);
      place('tube',x+.23+j*.142,z+.18+.08 * Math.cos(j+x),{ y:-.38, scale:[w*1.18,height,.29], tint:[.35,.68,.79,1], cls:CLS.WATER });
    }
    emitters.push({ type: 'cascade', x: x + .5, y: h, z: z + .12 });
  }
  return {
    ground, statics, lights, emitters, covered, plan, palette, biome: name, indoor, cave: cave || walled, width, height,
    sunless: !indoor && isSunless(name),
    air: indoor || cave || walled ? 'dust' : palette.air, mist: indoor ? 0.08 : cave || walled ? 0.2 : palette.mist,
  };
}
