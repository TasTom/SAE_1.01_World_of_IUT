import { WIDTH, HEIGHT } from './world.mjs';
import { REGION_BY_ID } from './campaign-content.mjs';
import { SCALE_X, SCALE_Y, hash, field, strand } from './ascii-scene.mjs';
import { collectDrift, collectShoreline, collectWaterEchoes, findMoonReflection } from './water-atmosphere.mjs';
import { composeRoncenoire } from './roncenoire-scene.mjs';
import { composeAbbey } from './abbey-scene.mjs';
import { propPlacementsFor } from './prop-placement.mjs';

const REGION_THEME = Object.fromEntries(Object.values(REGION_BY_ID).map(region => [region.id, region.theme]));

// Regional surface themes change only decorative glyphs. Collisions, entities and
// saves continue to use the shared logical map.
export function themeForArea(area) {
  if (area.interior) return area.interiorTheme || 'valombre';
  if (area.generated || area.region) return REGION_THEME[area.region] || 'wilds';
  if (area.id === 'citadel') return 'citadel';
  if (area.id === 'crossroads') return 'crossroads';
  return 'valombre';
}

const GRASS_BLADES = {
  marsh: ['|', '|', '/', '!', '~', ';', ',', "'", '.', '"', ':'],
  mountain: ["'", ',', '.', ';', ':', '-', '|', '/', '\\', '.', "'"],
  coast: ['|', '/', '~', ',', '.', "'", ';', ':', '"', '.', '|'],
  desert: ['.', '.', '-', '~', "'", ',', ';', ':', '.', '.', '-'],
  snow: ['*', '.', "'", ':', ';', '.', "'", '*', '.', ':', "'"],
  forest: ['|', '/', '|', '/', ',', "'", '.', '"', ';', ',', "'"],
  volcanic: ['.', ':', "'", '^', '*', ',', ';', '.', '.', ':', "'"],
  crystal: ['*', '+', '.', "'", ':', ';', ',', '*', '+', '.', "'"],
  moor: ['"', ';', '|', 'i', ',', "'", '.', ';', '"', '/', "'"],
  valombre: ['|', '/', ',', ',', "'", "'", '.', '.', '"', '"', ';'],
  crossroads: ['|', '/', ',', ',', "'", "'", '.', '.', '"', '"', ';'],
  citadel: ['.', ':', '+', '-', '|', '.', ':', '+', '-', '|', '.'],
  wilds: ['|', '/', ',', ',', "'", "'", '.', '.', '"', '"', ';'],
};

const FOREST_LITTER = {
  marsh: ['~', ',', '|', ';', '.', "'", '~', ',', '|'],
  mountain: [':', ',', '.', ';', '-', '+', ':', ',', '.'],
  coast: ['~', ',', 'o', ';', '.', "'", '~', ',', 'o'],
  desert: ['~', '-', '.', "'", ',', ';', ':', '-', '.'],
  snow: ['*', '.', "'", ':', ';', '.', "'", '*', "'"],
  forest: [',', ',', ',', '"', '"', ';', ';', "'", '.'],
  volcanic: ['.', ':', "'", '^', '*', ',', ';', '.', ':'],
  crystal: ['*', '+', '.', "'", ':', ';', ',', '*', '+'],
  moor: [',', '"', ';', "'", '`', '.', ',', ';', "'"],
  valombre: [',', ',', ',', '"', '"', ';', ';', "'", '.'],
  crossroads: [',', ',', ',', '"', '"', ';', ';', "'", '.'],
  citadel: ['.', ':', '+', '-', '|', '.', ':', '+', '-', '|', '.'].slice(0, 9),
  wilds: [',', ',', ',', '"', '"', ';', ';', "'", '.'],
};

const OPEN_WATER = {
  marsh: ['~', '=', '-'],
  mountain: ['~', '.', '-'],
  coast: ['~', '-', 'o'],
  desert: ['~', '-', '*'],
  snow: ['-', '_', '*'],
  forest: ['~', '.', '-'],
  volcanic: ['~', '^', '*'],
  crystal: ['~', '-', '*'],
  moor: ['~', '`', '-'],
  valombre: ['~', '.', '-'],
  crossroads: ['~', '.', '-'],
  citadel: ['~', '-', '*'],
  wilds: ['~', '.', '-'],
};

const LEAF_CANOPY = {
  marsh: { chars: [',', ';', '|', '/', '\\', "'", ',', '|'], inks: [16, 17, 18] },
  mountain: { chars: [',', ';', ';', ':', '+', '#', ',', ':'], inks: [4, 12, 24] },
  coast: { chars: [',', ';', '~', '/', '\\', "'", ',', ';'], inks: [16, 17, 11] },
  desert: { chars: [',', ';', ':', '.', '`', "'", ',', ';'], inks: [7, 3, 25] },
  snow: { chars: [',', ';', '*', ':', '.', "'", ',', ';'], inks: [23, 7, 12] },
  forest: { chars: [',', ';', ':', 'o', 'v', '/', '\\', "'"], inks: [16, 17, 18, 19] },
  volcanic: { chars: [',', ';', ';', ':', '^', '.', ',', ';'], inks: [4, 24, 27] },
  crystal: { chars: [',', ';', ';', ':', '+', '*', ',', ';'], inks: [28, 29, 11] },
  moor: { chars: [',', ';', ':', '"', '|', '/', '\\', "'"], inks: [16, 17, 18, 6] },
  valombre: { chars: [',', ';', ':', 'o', 'v', '/', '\\', "'"], inks: [16, 17, 18, 19] },
  crossroads: { chars: [',', ';', ':', 'o', 'v', '/', '\\', "'"], inks: [16, 17, 18, 19] },
  citadel: { chars: [',', ';', ';', ':', '+', '=', ',', ';'], inks: [12, 24, 28] },
  wilds: { chars: [',', ';', ':', 'o', 'v', '/', '\\', "'"], inks: [16, 17, 18, 19] },
};

// Fine detail is derived from the authored logical map: tiles and colors stay the
// single source of truth, so collisions, quest markers and saves need no new data.
const INK_BY_COLOR = {
  grass: [0, 1, 2], forestfloor: [4, 16, 0], leaf: [17, 18, 19], leaflight: [19, 2, 25], leafshade: [16, 17],
  flower: [25, 2, 3], path: [5, 6], cobble: [6, 7], wood: [8, 9, 10],
  roof: [9, 10, 7], slate: [11, 12], moss: [16, 17, 18], stone: [12, 24, 7],
  stonefloor: [12, 24, 6], rockfloor: [4, 12, 24], copper: [9, 10, 26],
  shore: [17, 6], water: [13, 14, 15], waterdeep: [13, 14], marshfloor: [16, 17, 4],
  wetground: [5, 6, 17], sand: [7, 3, 25], snow: [23, 7, 3], snowground: [7, 12, 23],
  lava: [35, 27, 26], ash: [4, 24, 5], crystal: [28, 29, 11], magic: [29, 25, 15],
  gold: [20, 21, 30],
  // Interior floors: quiet surfaces so furniture and labels stay readable.
  plank: [8, 9, 10], flagstone: [12, 24, 6],
};

const pick = (values, n) => values[n % values.length];
const inkFor = (color, n = 0) => pick(INK_BY_COLOR[color] || [0, 1, 2], n);

const STONE_MARKS = {
  marsh: ['~', '#', '+', '-', '#'],
  mountain: ['o', '#', '+', '^', '#'],
  coast: ['o', '#', '+', '~', '#'],
  desert: ['~', '#', '+', '.', '#'],
  snow: ['*', '#', '+', '*', '#'],
  forest: ['#', '+', '#', '+', '#'],
  volcanic: ['^', '#', '+', '^', '#'],
  crystal: ['+', '*', '#', '+', '*'],
  moor: ['"', '#', '+', '|', '#'],
  valombre: ['#', '+', '#', '+', '#'],
  crossroads: ['#', '+', '#', '+', '#'],
  citadel: ['+', '#', '=', '+', '#'],
  wilds: ['#', '+', '#', '+', '#'],
};

export function solidGlyph(color, fx, fy, n, theme = 'valombre') {
  if (['leaf', 'leaflight', 'leafshade'].includes(color)) {
    // Canopies are masses, not stipple: a lit crown row, a shaded underside and
    // a few leaf gaps give every grove a readable volume.
    const canopy = LEAF_CANOPY[theme] || LEAF_CANOPY.valombre;
    const inks = canopy.inks, lit = inks[inks.length - 1], mid = inks[Math.min(1, inks.length - 1)], low = inks[0];
    if (fy > 0 && fy < SCALE_Y - 1 && n % 6 === 0) return [' ', low];
    const glyph = canopy.chars[(n + Math.floor(fy / 2)) % canopy.chars.length];
    return [glyph, fy === 0 ? lit : fy >= SCALE_Y - 1 ? low : n % 4 === 0 ? lit : mid];
  }
  if (['water', 'waterdeep'].includes(color)) return ['~.-'.at(n % 3), pick([13, 14, 15], n)];
  if (color === 'shore') return [n % 4 === 0 ? '"' : ',', pick([17, 6], n)];
  // A consistent top light keeps timber, roofs and masonry volumetric when the map is small.
  const bevel = fy === 0 ? 0 : fy === SCALE_Y - 1 ? 2 : 1;
  if (color === 'wood') return [fy === 0 || fy === 3 ? '-' : fx % 4 === 0 ? '|' : '=:', pick([[10, 9, 8], [9, 10, 9], [9, 8, 8]][bevel], n)];
  if (color === 'roof') return [fy === 0 || fy === 3 ? '-' : (fx + fy) % 2 ? '/' : '\\', pick([[10, 9, 7], [9, 10, 9], [9, 7, 24]][bevel], n)];
  if (color === 'slate') return [fy === 0 ? '_' : fy === 3 ? '-' : (fx + fy) % 2 ? ':' : '|', pick([[12, 11, 11], [11, 12, 11], [11, 12, 24]][bevel], n)];
  if (color === 'copper') return [fy === 0 || fy === 3 ? '=' : fx % 4 === 0 ? '|' : ':', pick([[10, 9, 26], [9, 10, 9], [9, 26, 24]][bevel], n)];
  if (color === 'stone') {
    const marks = STONE_MARKS[theme] || STONE_MARKS.valombre;
    const ch = fy === 0 || fy === 3 ? '=' : (fx + (fy % 2) * 2) % 4 === 0 ? '|' : marks[n % marks.length];
    return [ch, pick([[12, 24, 12], [12, 24, 4], [24, 12, 4]][bevel], n)];
  }
  if (color === 'stonefloor') {
    const seam = fy % 2 === 0 || (fx + Math.floor(fy / 2) * 3) % 6 === 0;
    const grout = n % 13 === 0 ? ' ' : n % 4 === 0 ? '.' : "'";
    return [seam ? (n % 3 ? '-' : '+') : grout, pick([7, 12, 24], n)];
  }
  if (color === 'rockfloor') return [fy % 2 === 0 ? '-' : fx % 4 === 0 ? '|' : ':', pick([[12, 24, 4], [4, 12, 24], [24, 12, 4]][bevel], n)];
  if (color === 'sand') return [fy === 0 ? '~' : fy === 3 ? '_' : '.', pick([7, 3, 25], n)];
  if (color === 'snow' || color === 'snowground') return [fy === 0 ? '*' : n % 7 === 0 ? "'" : '.', pick([23, 7, 3], n)];
  if (color === 'ash') return [n % 5 === 0 ? ':' : '.', pick([4, 24, 5], n)];
  if (color === 'lava') return [n % 3 === 0 ? '^' : '~', pick([35, 27, 26], n)];
  if (color === 'crystal') return [fx % 4 === 0 ? '|' : n % 3 === 0 ? '*' : '/', pick([28, 29, 11], n)];
  if (color === 'magic') return [n % 4 === 0 ? '*' : '+', pick([29, 28, 25], n)];
  if (color === 'moss') return [",;'\"".at(n % 4), pick([16, 17, 18], n)];
  if (color === 'marshfloor') return [n % 4 === 0 ? '~' : n % 2 ? ',' : '.', pick([16, 17, 4], n)];
  if (color === 'wetground') return [n % 3 === 0 ? '`' : n % 2 ? ',' : '.', pick([5, 6, 17], n)];
  if (color === 'flower') return [n % 5 === 0 ? '*' : n % 3 === 0 ? "'" : ' ', pick([25, 2, 3], n)];
  if (color === 'gold') return [n % 4 === 0 ? '*' : '+', pick([20, 21, 30], n)];
  return [n % 5 === 0 ? '#' : n % 3 === 0 ? '=' : '+', pick([12, 24, 4], n)];
}

export function openGlyph(color, fx, fy, n, theme = 'valombre', x = 0, y = 0) {
  if (['grass', 'leaf', 'leaflight', 'leafshade'].includes(color)) {
    // Vegetation grows in strands, not in a uniform hash carpet. A slow field
    // opens clearings; each column keeps one stem identifier so blades stack
    // into readable strokes with real negative space between clumps.
    const blades = GRASS_BLADES[theme] || GRASS_BLADES.valombre;
    const stem = strand(x, y, SCALE_Y);
    const bare = field(x, y) < -0.85 || stem % 4 === 0;
    if (bare) return [' ', inkFor(color, n)];
    const height = 1 + stem % SCALE_Y;
    if (fy < SCALE_Y - height) return [' ', inkFor(color, n)];
    const tip = fy === 0 || fy === SCALE_Y - height;
    const glyph = blades[(stem + (tip ? 0 : 1) + blades.length) % blades.length];
    return [glyph, inkFor(color, n)];
  }
  if (color === 'forestfloor') {
    // Leaf litter sits in patches separated by bare earth.
    const litter = FOREST_LITTER[theme] || FOREST_LITTER.valombre;
    if (field(x * 1.6, y * 1.2) > 0.45 && n % 3) return [' ', pick([4, 16, 17, 0], n)];
    const patch = Math.floor(Math.sin(x / 37 - y / 41) + Math.cos(y / 23 + x / 53) + 2);
    return [litter[(n + patch + litter.length) % litter.length], pick([4, 16, 17, 0], n)];
  }
  if (color === 'flower') return [n % 7 === 0 ? '*' : n % 4 === 0 ? "'" : n % 3 === 0 ? ';' : '.', pick([25, 2, 3], n)];
  if (color === 'path') {
    // Trodden earth keeps a faint edge and a walking grain, with worn gaps.
    const worn = field(x * 0.8 + 11, y * 0.8) > 0.75;
    if (worn && n % 2) return [' ', pick([5, 6], n)];
    const edge = fy === 0 || fy === SCALE_Y - 1;
    return [edge ? (n % 5 ? ',' : '.') : n % 7 === 0 ? ':' : n % 3 === 0 ? '.' : "'", pick([5, 6], n)];
  }
  if (color === 'cobble') {
    const joint = (fx + fy * 2) % 5 === 0 || fy === 0;
    if (!joint && field(x, y) > 0.9) return [' ', pick([6, 7], n)];
    return [joint ? ':' : n % 11 === 0 ? "'" : '.', pick([6, 7], n)];
  }
  if (color === 'water' || color === 'waterdeep') {
    // Long horizontal swells read as water; crests stay lit, troughs stay open.
    const waves = OPEN_WATER[theme] || OPEN_WATER.valombre;
    const swell = Math.sin(x * 0.33 + y * 0.85);
    if (swell < -0.55 && n % 3) return [' ', pick([13, 14], n)];
    return [swell > 0.55 ? waves[0] : waves[n % waves.length], pick([13, 14, 15], n)];
  }
  if (color === 'shore') return [n % 7 === 0 ? '"' : n % 4 === 0 ? ',' : n % 23 === 0 ? ' ' : '.', pick([17, 6], n)];
  if (color === 'sand') {
    const dune = Math.sin(x * 0.19 + y * 0.05);
    if (dune < -0.5 && n % 2) return [' ', pick([3, 7, 25], n)];
    return [dune > 0.6 ? '~' : n % 5 === 0 ? '-' : n % 7 === 0 ? '.' : n % 19 === 0 ? ' ' : '.', pick([3, 7, 25], n)];
  }
  if (color === 'snow' || color === 'snowground') {
    const drift = Math.sin(x * 0.14 + y * 0.07);
    if (drift < -0.45 && n % 3) return [' ', pick([23, 7, 3], n)];
    return [drift > 0.6 ? '*' : n % 5 === 0 ? "'" : '.', pick([23, 7, 3], n)];
  }
  if (color === 'lava') return [n % 4 === 0 ? '^' : n % 3 === 0 ? '~' : '*', pick([35, 27, 26], n)];
  if (color === 'ash') {
    if (field(x * 1.3, y) > 0.6 && n % 2) return [' ', pick([4, 24, 5], n)];
    return [n % 8 === 0 ? ':' : n % 5 === 0 ? '.' : "'", pick([4, 24, 5], n)];
  }
  if (color === 'stonefloor') return [fy % 2 === 0 || (fx + Math.floor(fy / 2) * 3) % 6 === 0 ? (n % 3 ? '-' : '+') : n % 13 === 0 ? ' ' : n % 4 === 0 ? '.' : "'", pick([6, 12, 24], n)];
  if (color === 'rockfloor') return [n % 6 === 0 ? ':' : n % 4 === 0 ? '-' : n % 17 === 0 ? ' ' : '.', pick([4, 12, 24], n)];
  if (color === 'wood') return [fy === 0 || fy === 3 ? '-' : fx % 4 === 0 ? '|' : '=', pick([8, 9, 10], n)];
  if (color === 'moss' || color === 'marshfloor') {
    const damp = Math.sin(x * 0.12 + y * 0.16);
    if (damp < -0.4 && n % 3) return [' ', pick([16, 17, 18], n)];
    return [damp > 0.65 ? '~' : n % 4 === 0 ? ',' : n % 3 === 0 ? "'" : '.', pick([16, 17, 18], n)];
  }
  if (color === 'wetground') {
    const damp = Math.sin(x * 0.14 - y * 0.1);
    if (damp < -0.35 && n % 2) return [' ', pick([5, 6, 17], n)];
    return [damp > 0.6 ? '`' : n % 3 === 0 ? ',' : '.', pick([5, 6, 17], n)];
  }
  if (color === 'crystal' || color === 'magic') return [n % 9 === 0 ? '*' : n % 7 === 0 ? '+' : n % 11 === 0 ? '.' : n % 29 === 0 ? ' ' : '+', pick([28, 29, 25], n)];
  if (color === 'gold') return [n % 4 === 0 ? '*' : n % 3 === 0 ? '+' : '.', pick([20, 21, 30], n)];
  // Interior boards: a dark stipple with one seam per tile row, so the floor
  // stays quiet under the furniture instead of becoming a wall of glyphs.
  if (color === 'plank') {
    if (fy === 0) return [n % 5 === 0 ? '+' : '-', 9];
    return [n % 6 === 0 ? ' ' : n % 4 === 0 ? "'" : '.', n % 5 === 0 ? 9 : 8];
  }
  // Interior flagstones: a 8 x 4 grid of joints, with grout flecks inside.
  if (color === 'flagstone') {
    if (fy === 0 || fx === 0) return [fy === 0 && fx === 0 ? '+' : fy === 0 ? '-' : '|', 12];
    return [n % 6 === 0 ? ' ' : n % 3 === 0 ? ',' : '.', pick([6, 24], n)];
  }
  return [n % 17 === 0 ? ' ' : '.', inkFor(color, n)];
}

function collectLabels(area) {
  const labels = [];
  for (let y = 1; y < HEIGHT - 1; y++) {
    let run = '', start = -1;
    for (let x = 1; x <= WIDTH - 1; x++) {
      const tile = x < WIDTH - 1 ? area.tiles[y][x] : ' ';
      const color = x < WIDTH - 1 ? area.colors[y][x] : '';
      const isLabel = tile !== ' ' && tile !== ':' && /^[A-Za-z0-9 '_-]+$/.test(tile) && (color === 'gold' || color === 'magic');
      if (isLabel) { if (!run) start = x; run += tile; }
      else {
        if (run.trim().length >= 3 && run.replace(/[^A-Za-z]/g, '').length >= 2) labels.push({ text: run.trim().slice(0, 32), x: start * SCALE_X, y: y * SCALE_Y + 1, ink: 20 });
        run = ''; start = -1;
      }
    }
  }
  return labels;
}

export function buildDetailedScene(area) {
  const theme = themeForArea(area);
  const width = WIDTH * SCALE_X, height = HEIGHT * SCALE_Y;
  const glyphs = new Uint8Array(width * height).fill(32), inks = new Uint8Array(width * height);
  const ground = new Uint8Array(width * height), water = [], lava = [], grass = [], foliage = [];
  const put = (x, y, ch, ink) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x; glyphs[i] = ch.charCodeAt(0); inks[i] = ink;
  };

  for (let ty = 0; ty < HEIGHT; ty++) for (let tx = 0; tx < WIDTH; tx++) {
    const color = area.colors[ty][tx], blocked = area.blocked[ty][tx];
    for (let fy = 0; fy < SCALE_Y; fy++) for (let fx = 0; fx < SCALE_X; fx++) {
      const x = tx * SCALE_X + fx, y = ty * SCALE_Y + fy, n = hash(x, y), i = y * width + x;
      let ch = ' ', ink = inkFor(color, n);
      if (tx === 0 || ty === 0 || tx === WIDTH - 1 || ty === HEIGHT - 1) {
        ch = tx === 0 || tx === WIDTH - 1 ? (fy === 1 ? '+' : '|') : (fx % 4 === 0 ? '+' : '-');
        ink = pick([12, 24], n);
      } else if (blocked) {
        [ch, ink] = solidGlyph(color, fx, fy, n, theme);
        if (['leaf', 'leaflight', 'leafshade'].includes(color) && n % 5 === 0) foliage.push(i);
        if (['water', 'waterdeep'].includes(color)) { ground[i] = 1; water.push(i); }
        if (color === 'lava') lava.push(i);
      } else {
        [ch, ink] = openGlyph(color, fx, fy, n, theme, x, y);
        if (['water', 'waterdeep'].includes(color)) { ground[i] = 1; water.push(i); }
        if (color === 'lava') lava.push(i);
        if (['grass', 'forestfloor', 'leaf', 'leaflight', 'leafshade'].includes(color) && ch !== ' ' && n % 7 === 0) grass.push(i);
      }
      put(x, y, ch, ink);
    }
  }

  const compose=area.id==='forest'?composeRoncenoire:area.id==='abbey'?composeAbbey:null;
  const authored=compose?.({area,width,height,glyphs,inks,ground});
  const presence = area.folk?.length ? [...area.entities, ...area.folk] : area.entities;
  const fires = [...(authored?.fires||[])], lights = [...(authored?.lights||[])];
  for (const e of presence) {
    const fx = (e.x + .5) * SCALE_X, fy = (e.y + .5) * SCALE_Y;
    if (e.type === 'camp') { fires.push({ x: fx, y: fy }); lights.push({ x: fx, y: fy, r: 34, power: .8 }); }
    else if (['rift', 'rift-stairs', 'rift-exit', 'puzzle'].includes(e.type)) lights.push({ x: fx, y: fy, r: 16, power: .45 });
    else if (e.type === 'worldending') lights.push({ x: fx, y: fy, r: 32, power: .85 });
    else if (e.type === 'delve-altar') lights.push({ x: fx, y: fy, r: 14, power: .4 });
    else if (e.type === 'enemy' && e.boss) lights.push({ x: fx, y: fy, r: 18, power: .45 });
  }
  // Interior hearths, lamps and braziers are authored in tile coordinates.
  for (const point of area.lightPoints || []) {
    lights.push({ x: (point.x + .5) * SCALE_X, y: (point.y + .5) * SCALE_Y, r: point.r || 38, power: point.power ?? .8 });
  }

  const moon = findMoonReflection({ glyphs, inks, ground, width, height, water });
  const moonCells = new Set((moon?.cells || []).map(cell => cell.y * width + cell.x));
  const openWater = water.filter(index => !moonCells.has(index));
  const rims = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const color = area.colors[Math.floor(y / SCALE_Y)][Math.floor(x / SCALE_X)];
      if (!['leaf', 'leaflight', 'leafshade'].includes(color)) continue;
      if (!area.blocked[Math.floor(y / SCALE_Y)][Math.floor(x / SCALE_X)]) continue;
      const open =
        !area.blocked[Math.floor((y - 1) / SCALE_Y)][Math.floor(x / SCALE_X)] ||
        !area.blocked[Math.floor((y + 1) / SCALE_Y)][Math.floor(x / SCALE_X)] ||
        !area.blocked[Math.floor(y / SCALE_Y)][Math.floor((x - 1) / SCALE_X)] ||
        !area.blocked[Math.floor(y / SCALE_Y)][Math.floor((x + 1) / SCALE_X)];
      if (open) rims.push(y * width + x);
    }
  }
  const echoes = collectWaterEchoes({ glyphs, inks, ground, width, height, water: openWater });
  const foam = collectShoreline({ glyphs, inks, ground, width, height, water: openWater });
  const drift = collectDrift(area, width, height);
  return {
    width, height, glyphs, inks, ground, theme, area: { ...area, entities: presence },
    props: propPlacementsFor(area.id, presence),
    water: openWater, lava, grass:authored?grass.filter(i=>!authored.protectedCells.has(i)):grass, foliage, rims, echoes, foam, moon, drift,
    fire: fires[0], fires, labels: [...collectLabels(area),...(authored?.labels||[])], lights, groves:authored?.groves||[],pillars:authored?.pillars||[],windows:authored?.windows||[],ambient: authored?.ambient ?? (area.interior ? .4 : .18),
  };
}
