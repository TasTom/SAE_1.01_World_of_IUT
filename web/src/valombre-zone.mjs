// Valombre, the first continuous zone: one large map walked from end to end
// instead of small screens. Painted here from a few authored shapes; the noise
// is seeded, so the land is the same for every player and every save.
export const ZONE_WIDTH = 200, ZONE_HEIGHT = 120;
// Where the hero stands when coming in through each way.
export const FROM_VILLAGE = { x: 3, y: 60 }, FROM_ABBEY = { x: 196, y: 30 };
export const ABBEY_ENTRY = { x: 4, y: 34 };

// Named parts of the zone, first match wins. Levels are advice, not a lock.
const PARTS = [
  { id: 'parvis', name: 'Le Parvis de Cendre', levels: '5 à 7', test: x => x >= 150 },
  { id: 'hills', name: 'Les Collines Grises', levels: '4 à 6', test: (x, y) => y < 28 },
  { id: 'marsh', name: 'Le Marais des Roseaux', levels: '4 à 6', test: (x, y) => y >= 92 },
  { id: 'woods', name: 'Roncenoire', levels: '2 à 4', test: x => x >= 76 },
  { id: 'meadows', name: 'Les Prés de Clairval', levels: '1 à 2', test: () => true },
];
export const partAt = (x, y) => PARTS.find(part => part.test(x, y));

function hash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, salt) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const a = hash(ix, iy, salt), b = hash(ix + 1, iy, salt), c = hash(ix, iy + 1, salt), d = hash(ix + 1, iy + 1, salt);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// Ways, as broken lines. They cross the river on level stretches only.
const WAYS = [
  { width: 1.4, points: [[1, 60], [14, 60], [28, 55], [44, 57], [56, 62], [88, 62], [98, 57], [112, 54], [128, 50], [146, 46], [160, 42], [174, 33], [186, 30], [198, 30]] },
  { width: 0.9, points: [[28, 55], [30, 46], [34, 37]] },
  { width: 0.9, points: [[28, 55], [30, 68], [38, 76], [44, 84]] },
  { width: 0.9, points: [[44, 57], [50, 42], [54, 26], [58, 18], [88, 18], [96, 14], [112, 12]] },
  { width: 0.9, points: [[98, 57], [96, 48], [101, 40], [112, 36], [122, 30], [130, 28]] },
  { width: 0.9, points: [[98, 57], [104, 66], [112, 70], [116, 76], [120, 78]] },
  { width: 0.9, points: [[112, 70], [102, 80], [98, 90], [96, 102], [84, 106]] },
  { width: 0.8, points: [[96, 102], [112, 108], [130, 106]] },
];
// Open ground kept free of trees and rocks: x, y, radius.
const CLEARINGS = [
  [10, 60, 5], [34, 36, 8], [44, 84, 5], [50, 90, 5], [36, 42, 3],
  [101, 40, 7], [112, 70, 8], [119, 79, 5], [130, 28, 9], [92, 46, 4], [104, 34, 3],
  [60, 14, 5], [112, 12, 8], [96, 102, 6], [84, 106, 4], [130, 106, 6],
  [192, 30, 9], [168, 70, 7],
];

// Foes: id, kind, x, y, level, elite. Those of the quest keep their old ids.
const FOES = [
  // Meadows
  ['valombre-wolf-7', 'wolf', 46, 50, 1], ['valombre-wolf-8', 'wolf', 22, 72, 1], ['valombre-wolf-9', 'wolf', 22, 48, 1],
  ['valombre-wolf-1', 'wolf', 36, 41, 2], ['valombre-wolf-2', 'wolf', 50, 91, 2],
  // Roncenoire
  ['wolf-1', 'wolf', 92, 46, 2], ['wolf-2', 'wolf', 101, 39, 3], ['shade-1', 'shade', 128, 31, 3], ['valombre-shade-6', 'shade', 136, 25, 3],
  ['valombre-wolf-10', 'wolf', 94, 72, 2], ['valombre-wolf-3', 'wolf', 109, 74, 3], ['valombre-wolf-11', 'wolf', 126, 62, 3],
  ['valombre-wolf-12', 'wolf', 134, 74, 4], ['valombre-wolf-4', 'wolf', 140, 47, 4, 'ancien'],
  // Grey hills
  ['valombre-wolf-13', 'wolf', 40, 16, 4], ['valombre-wolf-5', 'wolf', 60, 12, 4, 'cuirasse'], ['valombre-wolf-14', 'wolf', 96, 22, 4],
  ['valombre-wolf-6', 'wolf', 110, 13, 5, 'ardent'], ['valombre-wolf-15', 'wolf', 126, 10, 5],
  // Reed marsh
  ['valombre-shade-7', 'shade', 58, 104, 4], ['valombre-shade-8', 'shade', 112, 96, 4], ['valombre-shade-1', 'shade', 100, 104, 4],
  ['valombre-shade-2', 'shade', 128, 106, 5, 'vorace'],
  // Ash parvis
  ['valombre-shade-3', 'shade', 160, 52, 5], ['valombre-shade-9', 'shade', 186, 56, 5], ['valombre-shade-10', 'shade', 192, 46, 6],
  ['valombre-shade-5', 'shade', 169, 70, 5, 'ancien'], ['valombre-shade-4', 'shade', 180, 22, 6, 'spectral'],
];
const NAMES = { wolf: ['w', 'Loup des ronces'], shade: ['s', 'Ombre affamée'] };

// People met out on the land: id, x, y, name, what they say first.
const PEOPLE = [
  ['valombre-folk-bertin', 14, 56, 'Bertin, meunier', 'Le moulin est à l\'arrêt depuis que les prés ne sont plus sûrs.'],
  ['valombre-folk-gaspard', 37, 45, 'Gaspard, fermier sans toit', 'On apprend à dormir dehors. Pas à l\'aimer.'],
  ['valombre-folk-nella', 40, 65, 'Nella, bergère', 'Les bêtes sentent l\'ombre avant nous.'],
  ['valombre-folk-tilde', 104, 55, 'Tilde, cueilleuse', 'Ce qui pousse ici soigne ou tue. Il faut regarder deux fois.'],
  ['valombre-folk-maelle', 117, 67, 'Maëlle, chasseresse', 'Asseyez-vous au feu, mais gardez votre lame à portée.'],
  ['valombre-folk-odon', 122, 27, 'Frère Odon, ermite', 'La forêt n\'est pas mauvaise. Elle a seulement peur.'],
  ['valombre-folk-rolf', 64, 21, 'Rolf, carrier', 'La pierre des collines est la meilleure du pays, quand on peut y monter.'],
  ['valombre-folk-ondine', 92, 100, 'Ondine, vannière', 'Dans le marais, on marche où les roseaux se tiennent droits.'],
  ['valombre-folk-aude', 169, 37, 'Sœur Aude, pèlerine', 'Ceux qui montent à l\'abbaye ne redescendent pas tous.'],
];
const STELES = [['valombre-stele-1', 158, 60], ['valombre-stele-2', 182, 52], ['valombre-stele-3', 188, 42]];
const HERBS = [['herb-1', 44, 84], ['herb-2', 104, 34], ['herb-3', 84, 106], ['valombre-herb-4', 94, 52], ['valombre-herb-5', 47, 66],
  ['valombre-herb-6', 68, 97], ['valombre-herb-7', 55, 34], ['valombre-herb-8', 121, 44]];
// Broken walls: x, y, then rows where '#' is standing stone.
const RUINS = [
  [30, 31, ['###  ###', '#      #', '#       ', '#      #', '## #####']],
  [126, 22, ['##   ##', '#     #', '       ', '#     #']],
  [134, 30, ['#', '#', ' ', '#']],
  [186, 23, ['#######', '#     #', '       ']],
  [186, 35, ['       ', '#     #', '#######']],
  [166, 68, ['# # #', '     ', '# # #']],
  [108, 8, ['####', '#   ', '#  #']],
];

export function buildValombre() {
  const width = ZONE_WIDTH, height = ZONE_HEIGHT;
  const grid = value => Array.from({ length: height }, () => Array(width).fill(value));
  const tiles = grid(' '), colors = grid('grass'), blocked = grid(false);
  const clear = grid(false);
  const area = {
    id: 'forest', name: 'Valombre', subtitle: 'Des prés de Clairval au parvis de l\'abbaye',
    width, height, large: true, biome: 'meadow', tiles, colors, blocked,
    entities: [], flora: [], lightPoints: [], partAt,
  };
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const put = (x, y, char, color, solid = false) => {
    if (!inside(x, y)) return;
    tiles[y][x] = char; colors[y][x] = color; blocked[y][x] = solid;
  };
  const disc = (cx, cy, radius, visit) => {
    for (let y = Math.floor(cy - radius); y <= cy + radius; y++) for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      if (inside(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) visit(x, y);
    }
  };

  // 1. Ground, its borders between parts wandering instead of running straight.
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const part = partAt(x + (noise(x / 9, y / 9, 1) - 0.5) * 14, y + (noise(x / 9, y / 9, 2) - 0.5) * 14).id;
    const patch = noise(x / 6, y / 6, 3), grain = hash(x, y, 4);
    const char = grain < 0.08 ? ',' : grain < 0.22 ? '.' : ' ';
    const color = part === 'woods' ? (patch > 0.68 ? 'grass' : 'forestfloor')
      : part === 'hills' ? (patch > 0.52 ? 'rockfloor' : 'moss')
      : part === 'marsh' ? (patch > 0.55 ? 'wetground' : 'moss')
      : part === 'parvis' ? (patch > 0.6 ? 'stonefloor' : 'ash')
      : patch > 0.72 ? 'moss' : 'grass';
    put(x, y, char, color);
  }

  // 2. The river, the meadow pond and the pools of the marsh.
  const river = y => 72 + 5 * Math.sin(y / 13) + 2.5 * Math.sin(y / 5.3);
  for (let y = 1; y < height - 1; y++) for (let x = Math.floor(river(y) - 5); x <= river(y) + 5; x++) {
    const off = Math.abs(x - river(y));
    if (off <= 2.4) put(x, y, (x + y * 2) % 5 ? '~' : '-', off > 1.4 ? 'water' : 'waterdeep', true);
    else if (off <= 3.8) put(x, y, y % 3 ? ',' : '"', 'shore');
  }
  const pool = (x, y) => put(x, y, '~', 'water', true);
  disc(20, 90, 6, pool); disc(24, 92, 5, pool);
  for (let y = 93; y < height - 2; y++) for (let x = 1; x < 150; x++) {
    if (noise(x / 5, y / 4, 5) > 0.74 && Math.abs(x - river(y)) > 5) pool(x, y);
  }

  // 3. Ways and clearings. A way over water is a timber bridge with rails.
  for (const way of WAYS) for (let i = 1; i < way.points.length; i++) {
    const [ax, ay] = way.points[i - 1], [bx, by] = way.points[i];
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let n = 0; n <= steps; n++) {
      const cx = ax + (bx - ax) * n / steps, cy = ay + (by - ay) * n / steps;
      disc(cx, cy, way.width + 1.6, (x, y) => { clear[y][x] = true; });
      disc(cx, cy, way.width, (x, y) => {
        if (colors[y][x] === 'wood' || colors[y][x].startsWith('water')) put(x, y, x % 2 ? '=' : '|', 'wood');
        else put(x, y, (x + y) % 3 ? '.' : ':', 'path');
      });
    }
  }
  const rails = [];
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    if (colors[y][x].startsWith('water') && (colors[y - 1][x] === 'wood' || colors[y + 1][x] === 'wood')) rails.push([x, y]);
  }
  for (const [x, y] of rails) put(x, y, '-', 'wood', true);
  const spots = [...FOES.map(f => [f[2], f[3], 3]), ...PEOPLE.map(p => [p[1], p[2], 3]), ...STELES.map(s => [s[1], s[2], 3]), ...HERBS.map(h => [h[1], h[2], 2])];
  for (const [cx, cy, radius] of [...CLEARINGS, ...spots]) disc(cx, cy, radius, (x, y) => { clear[y][x] = true; });

  // 4. Ruins, with a paved floor around them.
  for (const [left, top, rows] of RUINS) rows.forEach((row, dy) => [...row].forEach((char, dx) => {
    const x = left + dx, y = top + dy;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (inside(x + i, y + j)) clear[y + j][x + i] = true;
    if (char === '#') put(x, y, '#', 'stone', true);
    else put(x, y, '.', 'stonefloor');
  }));

  // 5. Trees and boulders on a jittered lattice; each blocks the cells under it.
  const free = (x, y) => inside(x, y) && !blocked[y][x] && !clear[y][x] && colors[y][x] !== 'path';
  const grow = (x, y, kind, wide, key) => {
    const left = Math.round(x) - 1, top = Math.round(y) - 1;
    const cells = [[left, top], [left + 1, top], [left, top + 1], [left + 1, top + 1]];
    if (!cells.every(([i, j]) => free(i, j))) return;
    for (const [i, j] of cells) put(i, j, kind === 'rock' ? '^' : (i + j) % 2 ? 'o' : '(', kind === 'rock' ? 'slate' : 'leaf', true);
    area.flora.push({ x, z: y, kind, wide, key, cells });
  };
  const step = 2.3;
  for (let j = 0; j * step < height; j++) for (let i = 0; i * step < width; i++) {
    const x = i * step + hash(i, j, 6) * 1.3, y = j * step + hash(i, j, 7) * 1.3;
    const part = partAt(x, y).id, roll = hash(i, j, 8), dense = noise(x / 11, y / 11, 9), key = i * 131 + j;
    const edge = Math.min(x, y, width - x, height - y) < 3 + noise(x / 7, y / 7, 10) * 6;
    const pick = list => list[Math.floor(hash(i, j, 11) * list.length)];
    const wide = 2.2 + hash(i, j, 12) * 0.6;
    if (part === 'hills') {
      if (edge || dense > 0.64) grow(x, y, roll < 0.7 ? 'rock' : 'pine', wide, key);
      else if (roll < 0.05) grow(x, y, pick(['pine', 'rock']), wide, key);
    } else if (part === 'woods') {
      if (edge || dense > 0.47) grow(x, y, pick(['oak', 'oak', 'ancient', 'oak', 'birch']), wide, key);
      else if (roll < 0.07) grow(x, y, pick(['oak', 'dead']), wide, key);
    } else if (part === 'marsh') {
      if (edge || dense > 0.66) grow(x, y, pick(['willow', 'willow', 'dead']), wide, key);
      else if (roll < 0.05) grow(x, y, pick(['willow', 'dead']), wide, key);
    } else if (part === 'parvis') {
      if (edge || dense > 0.62) grow(x, y, pick(['dead', 'rock', 'dead', 'pine']), wide, key);
      else if (roll < 0.04) grow(x, y, 'dead', wide, key);
    } else if (edge || dense > 0.7) grow(x, y, pick(['oak', 'birch', 'oak', 'pine']), wide, key);
    else if (roll < 0.018) grow(x, y, pick(['oak', 'birch']), wide, key);
  }

  // 6. The frame of the map.
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) { tiles[y][x] = '-'; colors[y][x] = 'stone'; blocked[y][x] = true; }
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) { tiles[y][x] = y % (height - 1) ? '|' : '+'; colors[y][x] = 'stone'; blocked[y][x] = true; }

  populate(area);
  return area;
}

function populate(area) {
  const add = (id, x, y, type, glyph, name, extra = {}) => {
    // Whatever stands here is never inside a wall.
    area.blocked[y][x] = false;
    if ('#~o(^'.includes(area.tiles[y][x])) { area.tiles[y][x] = '.'; area.colors[y][x] = 'path'; }
    area.entities.push({ id, x, y, type, glyph, name, ...extra });
  };
  add('to-village', 1, 60, 'portal', '<', 'Clairval', { to: 'village', tx: 62, ty: 14 });
  add('to-abbey', 198, 30, 'portal', '>', 'Abbaye de Cendre', { to: 'abbey', tx: ABBEY_ENTRY.x, ty: ABBEY_ENTRY.y, needs: 'key' });

  // The historical quest pieces keep their ids, spread over the new land.
  for (const [id, x, y] of HERBS) add(id, x, y, 'herb', '!', 'Feuille de lune');
  add('forest-chest', 119, 79, 'chest', '$', 'Le coffre d\'un éclaireur', { loot: { ironblade: 1, tonic: 2 }, gold: 9 });
  add('runes', 130, 26, 'runes', '&', 'Le sanctuaire des racines');
  // A foe's level sets its strength and reward, and is written in its name.
  for (const [id, enemy, x, y, level, elite] of FOES) {
    const [glyph, name] = NAMES[enemy];
    add(id, x, y, 'enemy', glyph, `${name} niv. ${level}`, { enemy, level, ...(elite ? { elite } : {}) });
  }
  for (const [id, x, y, name, line] of PEOPLE) add(id, x, y, 'townsfolk', name[0], name, { text: [line], art: 'hero' });
  STELES.forEach(([id, x, y], index) => add(id, x, y, 'notice', '|', 'Une stèle des veilleurs', { text: [
    ['Ici veilla Orsane, qui portait le bois.', 'Ici veilla Perrin, qui ne dormait jamais deux nuits de suite.', 'Ici veilla Ysolde, la dernière à fermer la porte.'][index],
    'La mousse a commencé à manger les lettres.',
  ] }));

  const cache = (id, x, y, name, loot, gold) => add(id, x, y, 'chest', '$', name, { loot, gold });
  cache('valombre-chest-farm', 33, 33, 'Le coffre de la vieille ferme', { tonic: 2 }, 8);
  cache('valombre-chest-pond', 14, 86, 'Un panier oublié au bord de l\'eau', { tonic: 1 }, 6);
  cache('valombre-chest-quarry', 114, 9, 'La cache des carriers', { elixir: 1, tonic: 1 }, 18);
  cache('valombre-chest-marsh', 133, 108, 'Une barque échouée', { elixir: 1 }, 14);
  cache('valombre-chest-graves', 168, 66, 'L\'offrande des tombes', { tonic: 2 }, 16);

  add('valombre-camp-hunters', 113, 68, 'camp', '*', 'Le feu des chasseurs');
  add('valombre-camp-pilgrims', 172, 36, 'camp', '*', 'Le feu des pèlerins');

  const sign = (id, x, y, name, text) => add(id, x, y, 'notice', '|', name, { text });
  sign('valombre-sign-gate', 12, 57, 'La borne de Clairval', ['À l\'est : le pont, puis Roncenoire.', 'Au nord du pont : les Collines Grises. Au sud : le Marais.', 'Qui s\'éloigne du chemin s\'expose aux loups.']);
  sign('valombre-sign-woods', 101, 61, 'Le poteau du carrefour', ['Au nord : le sanctuaire des racines.', 'Au sud-est : le feu des chasseurs, puis les roseaux.', 'À l\'est : la route de l\'abbaye.']);
  sign('valombre-sign-parvis', 152, 41, 'La borne du Parvis', ['Ici commence le Parvis de Cendre.', 'Les ombres y sont plus anciennes que les tombes.']);

  area.lightPoints.push({ x: 194, y: 27, r: 20, power: 0.7 }, { x: 194, y: 33, r: 20, power: 0.7 });
}
