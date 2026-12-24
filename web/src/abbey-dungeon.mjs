// The Abbaye de Cendre: the dungeon that closes Valombre. One map of seven
// rooms. Two levers raise the choir grille, a key opens the sanctuary, and two
// optional braziers weaken its keeper.
import { FROM_ABBEY } from './valombre-zone.mjs';

export const ABBEY_WIDTH = 104, ABBEY_HEIGHT = 68;

// Rooms: id, name, advised level, left, top, right, bottom (inclusive).
const ROOMS = [
  ['narthex', 'Le Narthex', '6', 2, 27, 14, 40],
  ['nave', 'La Grande Nef', '6', 18, 25, 46, 43],
  ['scriptorium', 'Le Scriptorium', '7', 22, 6, 42, 18],
  ['crypt', 'La Crypte', '7', 20, 50, 44, 62],
  ['cloister', 'Le Cloître', '7 à 8', 52, 23, 70, 45],
  ['refectory', 'Le Réfectoire', '8', 52, 6, 76, 18],
  ['cells', 'Les Cellules', '8', 52, 50, 74, 62],
  ['sanctum', 'Le Sanctuaire de Cendre', '9', 78, 22, 100, 46],
];
const HALLS = [
  [15, 33, 17, 35], [30, 19, 33, 24], [30, 44, 33, 49], [47, 33, 51, 35],
  [60, 19, 63, 22], [60, 46, 63, 49], [71, 33, 77, 35],
];
const PILLARS = [[23, 29], [29, 29], [35, 29], [41, 29], [23, 38], [29, 38], [35, 38], [41, 38], [83, 27], [83, 40], [91, 27], [91, 40]];
// Partitions inside rooms, as rectangles of wall.
const WALLS = [[68, 6, 68, 11], [68, 13, 68, 18], [59, 50, 59, 57], [66, 55, 66, 62]];
const TORCHES = [
  [4, 28], [12, 28], [20, 26], [44, 26], [20, 42], [44, 42], [24, 7], [40, 17], [22, 51], [42, 51],
  [53, 24], [69, 44], [54, 7], [74, 17], [54, 61], [72, 61], [80, 23], [98, 23], [80, 45], [98, 45], [99, 31], [99, 37],
];

export function abbeyPartAt(x, y) {
  let best = ROOMS[0], distance = Infinity;
  for (const room of ROOMS) {
    const [, , , left, top, right, bottom] = room;
    const away = Math.max(left - x, 0, x - right) + Math.max(top - y, 0, y - bottom);
    if (away < distance) { best = room; distance = away; }
  }
  return { id: best[0], name: best[1], levels: best[2] };
}

export function buildAbbeyDungeon() {
  const width = ABBEY_WIDTH, height = ABBEY_HEIGHT;
  const grid = fill => Array.from({ length: height }, () => Array(width).fill(fill));
  const tiles = grid('#'), colors = grid('stone'), blocked = grid(true);
  const area = {
    id: 'abbey', name: 'Abbaye de Cendre', subtitle: 'Ce qui veille sous la pierre',
    width, height, large: true, dungeon: true, tiles, colors, blocked,
    entities: [], lightPoints: [], partAt: abbeyPartAt,
  };
  const paint = (left, top, right, bottom, char, color, solid) => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      tiles[y][x] = typeof char === 'function' ? char(x, y) : char; colors[y][x] = color; blocked[y][x] = solid;
    }
  };
  const flags = (x, y) => ((x * 7 + y * 13) % 11 === 0 ? ',' : (x + y) % 2 ? '.' : ' ');
  for (const [, , , left, top, right, bottom] of ROOMS) paint(left, top, right, bottom, flags, 'stonefloor', false);
  for (const [left, top, right, bottom] of HALLS) paint(left, top, right, bottom, flags, 'stonefloor', false);
  // A worn runner leads from the door to the altar.
  paint(2, 34, 56, 34, ':', 'path', false);
  paint(66, 34, 95, 34, ':', 'path', false);
  // The cloister garden, dead for a long time.
  paint(58, 30, 64, 38, (x, y) => ((x + y) % 2 ? 'o' : '('), 'leaf', true);
  for (const [x, y] of PILLARS) paint(x, y, x + 1, y + 1, 'O', 'slate', true);
  for (const [left, top, right, bottom] of WALLS) paint(left, top, right, bottom, '#', 'stone', true);
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) tiles[y][x] = '-';
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) tiles[y][x] = y % (height - 1) ? '|' : '+';
  area.lightPoints.push(...TORCHES.map(([x, y]) => ({ x, y, r: 16, power: 0.9 })));
  populate(area);
  return area;
}

function populate(area) {
  const add = (id, x, y, type, glyph, name, extra = {}) => area.entities.push({ id, x, y, type, glyph, name, ...extra });
  const foe = (id, enemy, x, y, level, elite, name) => add(id, x, y, 'enemy', enemy === 'shade' ? 's' : 'v',
    name || `${enemy === 'shade' ? 'Ombre affamée' : 'Veilleur desséché'} niv. ${level}`, { enemy, level, ...(elite ? { elite } : {}) });
  const chest = (id, x, y, name, loot, gold) => add(id, x, y, 'chest', '$', name, { loot, gold });

  add('to-forest-abbey', 2, 34, 'portal', '<', 'Le Parvis de Cendre', { to: 'forest', tx: FROM_ABBEY.x, ty: FROM_ABBEY.y });
  add('abbey-sign', 7, 30, 'notice', '|', 'La règle de la porte', { text: [
    'La grille du chœur ne se lève qu\'avec deux leviers : au scriptorium, au nord, et dans la crypte, au sud.',
    'La clé du sanctuaire reste au réfectoire, derrière le Chantre.',
    'Allumez les braseros de l\'aube : le Gardien les craint encore.',
  ] });

  foe('shade-2', 'shade', 26, 34, 6);
  foe('shade-3', 'shade', 38, 34, 6);
  foe('abbey-watch-1', 'watcher', 45, 27, 6);
  foe('abbey-watch-2', 'watcher', 28, 12, 7);
  foe('abbey-shade-1', 'shade', 37, 10, 7);
  foe('abbey-watch-3', 'watcher', 27, 56, 7);
  foe('abbey-shade-2', 'shade', 37, 56, 7);
  foe('abbey-watch-4', 'watcher', 56, 40, 7);
  foe('abbey-shade-3', 'shade', 67, 27, 8);
  // The cantor stands in the only doorway to the key.
  foe('abbey-chantre', 'watcher', 68, 12, 8, 'spectral', 'Le Chantre sans voix niv. 8');
  foe('abbey-shade-4', 'shade', 55, 59, 8);
  foe('abbey-watch-5', 'watcher', 70, 58, 8);
  add('sentinel', 95, 34, 'enemy', 'G', 'Gardien de Cendre', { enemy: 'sentinel' });

  add('abbey-lever-north', 40, 7, 'lever', 'L', 'Le levier du scriptorium', { group: 'choir' });
  add('abbey-lever-south', 42, 61, 'lever', 'L', 'Le levier de la crypte', { group: 'choir' });
  add('abbey-brazier-1', 55, 8, 'brazier', 'B', 'Un brasero de l\'aube');
  add('abbey-brazier-2', 72, 52, 'brazier', 'B', 'Un brasero de l\'aube');
  for (const [i, y] of [33, 34, 35].entries()) {
    add('abbey-gate-choir-' + (i + 1), 49, y, 'gate', '#', 'La grille du chœur', { group: 'choir' });
    add('abbey-gate-sanctum-' + (i + 1), 74, y, 'gate', '#', 'La porte du sanctuaire', { group: 'sanctum', needs: 'abbeykey' });
  }

  chest('abbey-chest', 22, 61, 'Une cache sous les dalles', { mail: 1, tonic: 2 }, 12);
  chest('abbey-chest-library', 23, 7, 'L\'armoire du copiste', { elixir: 2 }, 30);
  chest('abbey-chest-chantre', 74, 12, 'Le coffre du Chantre', { abbeykey: 1, elixir: 1 }, 40);
  chest('abbey-chest-cell', 53, 51, 'La paillasse d\'un moine', { elixir: 1, tonic: 2 }, 25);

  add('abbey-camp-door', 8, 38, 'camp', '*', 'Le feu du portier');
  add('abbey-camp', 54, 25, 'camp', '*', 'Le feu du veilleur');
  add('inscription', 69, 31, 'inscription', '?', 'Les mots du dernier veilleur');
}
