// Authored surface compositions; collisions and entities stay independent.
import { ground, base, field, trail, lettering, solidArt } from './scenery-paint.mjs';

function village(a) {
  base(a, 'grass');
  // A compact square around Mira and the fire, with lanes serving actual buildings.
  trail(a, [[1, 14], [26, 14], [34, 14], [52, 14]], 1);
  trail(a, [[30, 1], [30, 11], [30, 21], [29, 25]], 1);
  trail(a, [[14, 9], [14, 12], [19, 14]], 0);
  trail(a, [[44, 9], [44, 14]], 0);
  trail(a, [[13, 21], [13, 18], [26, 18]], 0);
  trail(a, [[46, 21], [46, 18], [35, 18]], 0);
  field(a, 30, 15.5, 7.5, 4.2, (x, y) => [(x + y) % 2 ? '.' : ':', 'cobble']);
  field(a, 14, 10, 5, 1.7, (x, y) => [x % 3 === 0 ? ':' : '.', 'path']);
  // Reeds, ripples and a timber crossing give the river a continuous direction.
  for (let y = 1; y < 26; y++) {
    for (const x of [53, 58]) ground(a, x, y, y % 4 === 0 ? '"' : ',', 'shore');
    if (y >= 12 && y <= 16) continue;
    for (let x = 54; x <= 57; x++) {
      a.tiles[y][x] = (x + y * 2) % 5 === 0 ? '-' : '~';
      a.colors[y][x] = x === 54 || x === 57 ? 'water' : 'waterdeep';
    }
  }
  for (let y = 13; y <= 15; y++) for (let x = 52; x <= 59; x++) ground(a, x, y, x % 2 ? '=' : '|', 'wood');
  trail(a, [[60, 14], [63, 14]], 1);
  solidArt(a, 10, 6, ['+------+', '|//////|', '+--[]--+'], 'roof');
  solidArt(a, 40, 6, ['+------+', '|======|', '+--[]--+'], 'slate');
  solidArt(a, 9, 22, ['+-##---+', '|//////|', '+--[]--+'], 'roof');
  solidArt(a, 41, 22, ['+------+', '|::::::|', '+--[]--+'], 'moss');
  lettering(a, 10, 5, 'AUBERGE');
  lettering(a, 40, 5, 'ARCHIVES');
  lettering(a, 9, 21, 'FORGE');
  lettering(a, 41, 21, 'HERBES');
  // A kitchen garden beside Lys; a worn yard and coal near Orren.
  for (let x = 41; x <= 49; x++) ground(a, x, 20, x % 2 ? '"' : ';', 'leaf');
  field(a, 13, 19, 4, 1, (x, y) => [x % 3 ? '.' : ':', 'ash']);
  ground(a, 10, 19, '#', 'ash'); ground(a, 11, 19, '%', 'ash');
  field(a, 37, 10, 2.8, 1, (x, y) => [(x + y) % 2 ? '"' : "'", 'flower']);
  // The old flower strip covered two solid crown cells with spaces.
  solidArt(a, 34, 20, ['  .  ', ' (o) ', '(oOo)', "  '  "], 'leaf');
  solidArt(a, 23, 7, [' .---. ', '( ~~~ )', ' `---` '], 'stone');
  for (const x of [25, 26, 27]) ground(a, x, 8, '~', 'water');
  a.colors[8][26] = 'water';
  return a;
}

function forest(a) {
  base(a, 'forestfloor');
  // Separate clearings: entry, wolf hollow, moonleaf bed, shrine and ruined lodge.
  field(a, 8, 14, 7, 3, (x, y) => [(x + y) % 4 ? '.' : ',', 'grass']);
  field(a, 21, 14, 7.8, 3.2, (x, y) => [(x * 2 + y) % 5 ? '.' : ':', 'path']);
  field(a, 11, 18, 4.5, 2, (x, y) => [(x + y) % 4 === 0 ? '"' : '.', 'moss']);
  field(a, 49, 9, 7.3, 3.1, (x, y) => [(x + y) % 4 === 0 ? ':' : '.', 'moss']);
  field(a, 41, 21, 10, 2.4, (x, y) => [(x + y) % 6 === 0 ? '`' : '.', 'stonefloor']);
  trail(a, [[1, 14], [8, 13], [15, 14], [21, 14], [26, 13], [30, 11], [30, 8], [35, 7], [43, 7], [47, 9], [55, 7], [63, 7]], 1);
  trail(a, [[9, 14], [10, 16], [11, 18]], 0);
  trail(a, [[26, 14], [29, 16], [30, 19], [33, 21], [42, 21], [49, 21], [52, 20]], 0);
  trail(a, [[30, 11], [32, 11]], 0);
  // A wet hollow and a fallen bough are ground details, never new barriers.
  field(a, 7, 17, 3.5, .9, (x, y) => [x % 2 ? '~' : '-', 'waterdeep']);
  lettering(a, 18, 18, "--/--", 'leafshade');
  lettering(a, 42, 4, '.  ,  .', 'moss');
  for (const [x, y] of [[10, 19], [12, 17], [31, 10], [33, 12], [51, 19], [53, 21]]) ground(a, x, y, '"', 'flower');
  // Plans seen from above, retaining every historical blocked cell.
  solidArt(a, 35, 18, [' .--. ', '+ :: +', '| .. |', '+----+'], 'stone');
  solidArt(a, 48, 5, ['  __  ', ' /::\\ ', ' |::| ', ' +--+ '], 'moss');
  ground(a, 50, 7, '+', 'magic'); ground(a, 51, 7, ':', 'magic');
  return a;
}

function abbey(a) {
  base(a, 'stonefloor');
  // Masonry joints define the nave; side chapels have different floor treatments.
  for (let y = 4; y < 23; y++) for (let x = 6; x < 59; x++) {
    const joint = y % 4 === 0 ? (x % 6 === 0 ? '+' : '-') : (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0 ? '|' : ' ';
    ground(a, x, y, joint, 'stonefloor');
  }
  field(a, 11, 20, 3.5, 1.8, (x, y) => [x % 2 ? ':' : '.', 'ash']);
  field(a, 33, 6, 6, 1.8, (x, y) => [(x + y) % 3 ? '.' : ':', 'slate']);
  for (let x = 6; x <= 58; x++) {
    solidArt(a, x, 3, [x % 6 === 0 ? '+' : '='], 'stone');
    solidArt(a, x, 23, [x % 6 === 0 ? '+' : '='], 'stone');
  }
  for (let y = 3; y <= 23; y++) {
    solidArt(a, 5, y, [y % 4 === 3 ? '+' : '|'], 'stone');
    solidArt(a, 59, y, [y % 4 === 3 ? '+' : '|'], 'stone');
  }
  for (const x of [15, 27, 39, 51]) {
    solidArt(a, x, 7, ['.---.', '|o:o|', '|:o:|', "'---'"], 'slate');
    solidArt(a, x, 17, x === 27 || x === 51 ? ['.---.', '|:/.|', '|.::|', "'---'"] : ['.---.', '|:o:|', '|o:o|', "'---'"], 'stone');
  }
  for (let x = 1; x <= 58; x++) {
    ground(a, x, 12, '-', 'slate'); ground(a, x, 16, '-', 'slate');
    for (let y = 13; y <= 15; y++) ground(a, x, y, x % 4 === 0 ? ':' : '.', 'cobble');
  }
  // Crossings in the processional aisle and traces of the sealed southern vault.
  for (const x of [10, 22, 34, 46]) {
    ground(a, x, 12, '+', 'stone'); ground(a, x, 16, '+', 'stone');
    ground(a, x, 14, '+', 'slate');
  }
  lettering(a, 30, 21, ':..:..:..:', 'magic');
  lettering(a, 31, 22, '` - - `', 'slate');
  solidArt(a, 50, 11, [' +=====+ ', ' |  +  | ', ' +-----+ '], 'gold');
  ground(a, 54, 12, '+', 'magic');
  return a;
}

const compositions = { village, forest, abbey };
export function composeValombre(area) {
  return compositions[area.id]?.(area) || area;
}
