// Authored surfaces for the remaining regions. Collisions and entities are untouched.
import { ground, base, field, trail, lettering, solidArt } from './scenery-paint.mjs';

function patch(a, x, y, rows, color) {
  rows.forEach((row, dy) => lettering(a, x, y + dy, row, color));
}
function townLabels(a) {
  lettering(a, 8, 5, 'ATELIER'); lettering(a, 45, 5, 'AUBERGE');
}
function roof(a, x, rows, color) { solidArt(a, x, 6, rows, color); }
function ring(a, cx, cy, rx, ry, color, thickness = .25) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d >= 1 - thickness && d <= 1.15) ground(a, x, y, Math.abs(y - cy) < ry * .55 ? ':' : '-', color);
  }
}
function boards(a, points, radius = 0) {
  trail(a, points, radius, 'wood');
  for (let y = 1; y < 26; y++) for (let x = 1; x < 64; x++) {
    if (!a.blocked[y][x] && a.colors[y][x] === 'wood') a.tiles[y][x] = x % 4 === 0 ? '|' : '=';
  }
}
function waves(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    return d < .55 ? [(x + y) % 3 === 0 ? '~' : '-', 'waterdeep'] : [(x * 2 + y) % 5 === 0 ? '~' : ',', 'water'];
  });
}
function dunes(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => [y % 4 === 0 ? '~' : (x + y) % 5 === 0 ? '-' : '.', 'sand']);
}
function drifts(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => [(x + y) % 7 === 0 ? '*' : y % 3 === 0 ? '-' : '.', (x + y) % 5 === 0 ? 'snow' : 'snowground']);
}
function ashField(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => {
    if ((x * 3 + y) % 31 === 0) return ['^', 'lava'];
    return [(x + y) % 6 === 0 ? ':' : '.', 'ash'];
  });
}
function crystalField(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => [(x * 2 + y) % 7 === 0 ? '*' : (x + y) % 5 === 0 ? '+' : '.', (x + y) % 6 === 0 ? 'crystal' : 'stonefloor']);
}
function undergrowth(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => [(x + y) % 4 === 0 ? ',' : (x * 2 + y) % 7 === 0 ? '"' : '.', (x + y) % 8 === 0 ? 'moss' : 'forestfloor']);
}
function roots(a, points, color = 'wood') {
  trail(a, points, 1, 'moss');
  for (let i = 1; i < points.length; i++) {
    const [sx, sy] = points[i - 1], [ex, ey] = points[i];
    const steps = Math.max(Math.abs(ex - sx), Math.abs(ey - sy));
    for (let n = 0; n <= steps; n++) {
      const x = Math.round(sx + (ex - sx) * n / (steps || 1)), y = Math.round(sy + (ey - sy) * n / (steps || 1));
      ground(a, x, y, n % 3 === 0 ? '(' : '-', color);
      ground(a, x, y + 1, n % 4 === 0 ? ')' : ' ', 'leafshade');
    }
  }
}
function lanterns(a, points) {
  for (const [x, y] of points) patch(a, x, y, [' * ', '/|\\', "'"], 'gold');
}
function glassShards(a, points) {
  for (const [x, y] of points) patch(a, x, y, [' /\\ ', '/::\\', '\\::/', ' \\/ '], 'crystal');
}
function shelves(a, x, y, w) {
  for (let row = 0; row < 3; row++) {
    lettering(a, x, y + row * 2, '|' + '='.repeat(w - 2) + '|', 'wood');
    lettering(a, x + 1, y + row * 2 + 1, ' : . '.repeat(Math.ceil((w - 2) / 5)).slice(0, w - 2), 'slate');
  }
}

// Cote des lanternes
function portLanterne(a) {
  base(a, 'shore');
  waves(a, 44, 18, 21, 8); ring(a, 44, 18, 22, 8.8, 'sand', .18);
  boards(a, [[1, 14], [18, 14], [30, 15], [44, 15], [63, 14]], 1);
  boards(a, [[30, 15], [30, 8], [30, 3]]);
  boards(a, [[18, 14], [18, 22]]);
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'slate');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'wood');
  solidArt(a, 49, 20, [' .--. ', '/|  |\\', '|::::|', "'----'"], 'wood');
  solidArt(a, 52, 21, ['  /\\  ', ' /::\\ ', '|::::|', "'----'"], 'wood');
  townLabels(a);
  lanterns(a, [[10, 10], [22, 9], [40, 10], [56, 10], [12, 22], [48, 23]]);
  patch(a, 26, 20, ['_.._', "'--'"], 'shore');
  patch(a, 38, 5, ['~ ~ ~'], 'water');
}

function grevesDuRetour(a) {
  base(a, 'shore');
  waves(a, 36, 18, 28, 8); dunes(a, 8, 6, 7, 3); dunes(a, 56, 6, 7, 3);
  boards(a, [[1, 14], [12, 13], [24, 14], [38, 15], [52, 14], [63, 14]], 1);
  for (const [x, y] of [[7, 8], [19, 23], [31, 6], [46, 22], [57, 9]]) {
    patch(a, x, y, ['  |  ', ' /|\\ ', '  |  ', "'---'"], 'wood');
  }
  patch(a, 22, 20, ['+---------+', '| ::  ::  |', '+---------+'], 'wood');
  patch(a, 44, 8, ['.--.', '/::\\', "'--'"], 'moss');
  lanterns(a, [[4, 14], [32, 14], [60, 14]]);
}

function phareAveugle(a) {
  base(a, 'shore');
  waves(a, 20, 19, 19, 7); dunes(a, 48, 12, 14, 8);
  trail(a, [[1, 14], [18, 14], [30, 12], [43, 10], [63, 14]], 1, 'sand');
  solidArt(a, 43, 6, ['  ..  ', ' /::\\ ', '|::::|', '|::::|', '|::::|', '+----+'], 'stone');
  solidArt(a, 47, 8, [' .--. ', '/|  |\\', '|::::|', "'----'"], 'slate');
  ring(a, 45, 9, 8, 4, 'cobble');
  lanterns(a, [[13, 10], [33, 8], [57, 18]]);
  patch(a, 55, 21, ['+----+', '|::::|', '+----+'], 'wood');
}

function calesDuNaufrage(a) {
  base(a, 'stonefloor');
  waves(a, 28, 17, 24, 8); waves(a, 54, 8, 10, 4);
  boards(a, [[1, 14], [14, 14], [28, 15], [42, 14], [63, 14]], 1);
  boards(a, [[28, 15], [28, 23]]);
  for (const [x, y] of [[9, 7], [35, 6], [51, 21], [18, 23]]) patch(a, x, y, ['+-------+', '| /|\\ / |', "'-------+"], 'wood');
  lettering(a, 12, 18, '~  ~  ~', 'waterdeep');
  lettering(a, 44, 18, '~  ~  ~', 'waterdeep');
  patch(a, 38, 8, [' .--. ', '/:--:\\', "'----'"], 'copper');
  lanterns(a, [[5, 14], [22, 14], [47, 14], [59, 14]]);
}

function vaisseauDesVeuves(a) {
  base(a, 'wood');
  waves(a, 8, 6, 7, 3); waves(a, 56, 21, 7, 3);
  boards(a, [[6, 14], [16, 12], [27, 13], [40, 13], [52, 15], [61, 14]], 2);
  for (const x of [12, 24, 36, 48, 58]) boards(a, [[x, 8], [x, 20]], 0);
  for (const [x, y] of [[18, 7], [30, 6], [43, 7], [54, 8]]) patch(a, x, y, ['  |  ', ' /|\\ ', '  |  '], 'wood');
  ring(a, 31, 14, 9, 4, 'wood', .3); ring(a, 31, 14, 5, 2, 'gold', .4);
  lettering(a, 27, 13, '+====+', 'gold');
  lanterns(a, [[8, 9], [56, 19]]);
  patch(a, 6, 21, ['+--------+', '| ::: [] |', '+--------+'], 'wood');
}

// Sables de verre
function mirageSurSel(a) {
  base(a, 'sand');
  dunes(a, 12, 6, 9, 4); dunes(a, 50, 20, 11, 4);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  trail(a, [[30, 13], [30, 6], [30, 3]], 0, 'cobble');
  ring(a, 30, 15, 7, 3, 'cobble');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'copper');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'sand');
  townLabels(a);
  glassShards(a, [[20, 8], [37, 8], [17, 21], [49, 21]]);
  patch(a, 28, 18, ['+--+', '|::|', '+--+'], 'water');
  patch(a, 34, 18, ['+--+', '|::|', '+--+'], 'water');
  patch(a, 4, 20, ['^ . ^ . ^'], 'gold');
}

function routeDesMiroirs(a) {
  base(a, 'sand');
  dunes(a, 14, 8, 12, 5); dunes(a, 50, 20, 14, 5);
  trail(a, [[1, 14], [16, 12], [31, 14], [46, 12], [63, 14]], 1, 'cobble');
  for (const [x, y] of [[8, 6], [19, 20], [27, 7], [38, 21], [48, 7], [58, 20]]) {
    glassShards(a, [[x, y]]);
    patch(a, x + 3, y + 1, ['\\', ' \\', '  \\'], 'gold');
  }
  patch(a, 30, 6, ['+======+', '|::  ::|', '+======+'], 'crystal');
  patch(a, 30, 21, ['+======+', '|::  ::|', '+======+'], 'crystal');
  lanterns(a, [[5, 14], [61, 14]]);
}

function observatoireEnsable(a) {
  base(a, 'sand');
  dunes(a, 9, 19, 10, 4); dunes(a, 54, 8, 10, 4); dunes(a, 32, 22, 16, 3);
  trail(a, [[1, 14], [14, 14], [27, 12], [41, 11], [63, 14]], 1, 'cobble');
  ring(a, 33, 11, 9, 4.5, 'stone'); ring(a, 33, 11, 6, 3, 'crystal', .4);
  patch(a, 33, 10, [' .--. ', '/:..:\\', "'----'"], 'crystal');
  for (const [x, y] of [[18, 6], [21, 22], [46, 7], [50, 21]]) patch(a, x, y, [' /\\ ', '/::\\', '\\::/', ' \\/ '], 'crystal');
  patch(a, 24, 16, ['--( )--'], 'slate');
  lanterns(a, [[12, 14], [56, 14]]);
}

function citernesDuMidi(a) {
  base(a, 'stonefloor');
  dunes(a, 6, 5, 5, 3); dunes(a, 57, 22, 5, 3);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  for (const [cx, cy, rx, ry] of [[16, 8, 6, 2.5], [45, 8, 7, 3], [16, 20, 6, 2.2], [45, 20, 7, 3]]) {
    ring(a, cx, cy, rx, ry, 'stone'); waves(a, cx, cy, rx - 1, ry - .8);
  }
  for (const x of [27, 34]) boards(a, [[x, 6], [x, 21]], 0);
  patch(a, 30, 14, [' /\\ ', '/::\\', '\\::/', ' \\/ '], 'crystal');
  patch(a, 6, 14, ['--( )--'], 'copper');
  lanterns(a, [[10, 14], [52, 14]]);
}

function palaisDuFauxSoleil(a) {
  base(a, 'sand');
  dunes(a, 8, 22, 8, 4); dunes(a, 56, 5, 8, 4);
  trail(a, [[1, 14], [14, 14], [24, 12], [35, 12], [46, 14], [63, 14]], 1, 'cobble');
  ring(a, 40, 14, 12, 5, 'copper'); ring(a, 40, 14, 9, 3.8, 'crystal', .35);
  ring(a, 40, 14, 5, 2.2, 'gold', .45);
  for (const [x, y] of [[23, 5], [23, 22], [57, 5], [57, 22]]) glassShards(a, [[x, y]]);
  for (const x of [26, 32, 38, 44, 50]) patch(a, x, 5, ['|', '|', '*'], 'gold');
  patch(a, 10, 8, ['+======+', '|::  ::|', '+======+'], 'stone');
  patch(a, 50, 20, ['+======+', '|::  ::|', '+======+'], 'stone');
  lanterns(a, [[7, 14], [60, 14]]);
}

// Couronne de givre
function aubegivre(a) {
  base(a, 'snowground');
  drifts(a, 10, 7, 9, 4); drifts(a, 53, 20, 10, 4);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  trail(a, [[30, 13], [30, 5], [30, 3]], 0, 'cobble');
  ring(a, 30, 15, 7, 3, 'snow');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'slate');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'wood');
  townLabels(a);
  for (const [x, y] of [[18, 8], [42, 8], [18, 21], [49, 21]]) patch(a, x, y, ['  *  ', ' *|* ', '  |  '], 'snow');
  ring(a, 56, 8, 4, 2, 'snow', .4);
  patch(a, 7, 20, ['_.._', "'--'"], 'snow');
  lanterns(a, [[13, 10], [47, 10], [31, 20]]);
}

function champsDuSilence(a) {
  base(a, 'snowground');
  drifts(a, 12, 7, 14, 4); drifts(a, 48, 21, 16, 4); drifts(a, 30, 14, 9, 3);
  trail(a, [[1, 14], [14, 13], [27, 14], [42, 13], [63, 14]], 1, 'cobble');
  for (const [x, y] of [[8, 6], [19, 21], [36, 6], [49, 20], [58, 7]]) patch(a, x, y, ['  |  ', ' /|\\ ', '  |  '], 'slate');
  patch(a, 30, 9, ['+----+', '|::::|', '+----+'], 'snow');
  lettering(a, 24, 18, '--  --  --', 'snow');
  lanterns(a, [[5, 14], [61, 14]]);
}

function jardinSousLaGlace(a) {
  base(a, 'snowground');
  drifts(a, 10, 10, 9, 5); drifts(a, 51, 18, 11, 5);
  trail(a, [[1, 14], [14, 14], [28, 13], [42, 14], [63, 14]], 1, 'cobble');
  for (const [cx, cy, r] of [[17, 8, 4], [45, 8, 5], [17, 20, 4], [45, 20, 5]]) {
    ring(a, cx, cy, r, r * .55, 'snow', .35);
    patch(a, cx - 2, cy, [' * * ', '*|.|*', ' * * '], 'crystal');
  }
  patch(a, 31, 13, [' .--. ', '/:..:\\', "'----'"], 'crystal');
  lettering(a, 28, 18, '~ . ~ . ~', 'water');
  lanterns(a, [[6, 14], [57, 14]]);
}

function tombeauDesSaisons(a) {
  base(a, 'stonefloor');
  drifts(a, 8, 5, 5, 3); drifts(a, 56, 22, 5, 3);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  for (const x of [20, 30, 40, 50]) {
    ring(a, x, 14, 3.2, 3, x % 20 === 0 ? 'snow' : 'crystal', .3);
    patch(a, x - 1, 13, ['[]'], 'gold');
  }
  ring(a, 33, 14, 12, 6, 'slate', .2);
  patch(a, 30, 6, ['+====+', '|::::|', '+====+'], 'snow');
  patch(a, 30, 21, ['+====+', '|::::|', '+====+'], 'snow');
  lettering(a, 12, 18, '/*\\  /*\\  /*\\', 'crystal');
  lanterns(a, [[5, 14], [60, 14]]);
}

function troneDeLHiver(a) {
  base(a, 'snowground');
  drifts(a, 12, 6, 10, 4); drifts(a, 50, 21, 12, 4);
  trail(a, [[1, 14], [14, 14], [25, 13], [37, 13], [50, 14], [63, 14]], 1, 'cobble');
  ring(a, 40, 14, 13, 6, 'snow'); ring(a, 40, 14, 9, 4, 'crystal', .3); ring(a, 40, 14, 5, 2.3, 'gold', .4);
  patch(a, 38, 11, [' .--. ', '/:..:\\', '|::::|', "'----'"], 'crystal');
  for (const [x, y] of [[20, 6], [20, 21], [56, 7], [56, 21]]) patch(a, x, y, ['  *  ', ' *|* ', '  |  '], 'snow');
  lettering(a, 26, 5, '*  *  *  *', 'crystal');
  lettering(a, 26, 22, '*  *  *  *', 'crystal');
  lanterns(a, [[8, 14], [59, 14]]);
}

// Sylve des geants
function clairiereDesRires(a) {
  base(a, 'forestfloor');
  undergrowth(a, 10, 7, 10, 4); undergrowth(a, 52, 20, 11, 4);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'path');
  trail(a, [[30, 13], [30, 5], [30, 3]], 0, 'path');
  ring(a, 30, 15, 8, 3.5, 'moss');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'moss');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'wood');
  townLabels(a);
  roots(a, [[4, 20], [14, 18], [22, 21], [32, 20], [44, 21], [55, 19], [61, 21]], 'wood');
  for (const [x, y] of [[17, 6], [49, 7], [20, 23], [54, 23]]) patch(a, x, y, ['  ,  ', ' (o) ', '(oOo)', "  '  "], 'leaf');
  lanterns(a, [[10, 10], [40, 10], [31, 21]]);
}

function racinesSuspendues(a) {
  base(a, 'forestfloor');
  undergrowth(a, 12, 8, 12, 5); undergrowth(a, 52, 19, 13, 5);
  trail(a, [[1, 14], [14, 13], [27, 14], [40, 12], [53, 14], [63, 14]], 1, 'path');
  roots(a, [[3, 5], [18, 7], [30, 6], [47, 8], [60, 5]], 'wood');
  roots(a, [[3, 22], [15, 21], [29, 22], [45, 20], [61, 22]], 'wood');
  roots(a, [[26, 5], [27, 14], [30, 22]], 'leafshade');
  patch(a, 36, 18, [' .--. ', '+ :: +', '| .. |', '+----+'], 'stone');
  patch(a, 31, 9, ['+----+', '|:[]:|', '+----+'], 'moss');
  lanterns(a, [[9, 14], [54, 14]]);
}

function arbreDesNoms(a) {
  base(a, 'forestfloor');
  undergrowth(a, 12, 9, 12, 5); undergrowth(a, 52, 19, 12, 5);
  trail(a, [[1, 14], [14, 14], [27, 13], [41, 14], [63, 14]], 1, 'path');
  for (const [cx, cy, r] of [[32, 13, 10], [32, 13, 7], [32, 13, 4]]) ring(a, cx, cy, r, r * .52, r > 8 ? 'moss' : 'wood', .25);
  patch(a, 31, 12, ['*', '|', '*'], 'leaf');
  for (const [x, y] of [[20, 6], [44, 6], [19, 21], [45, 21]]) patch(a, x, y, ['  ,  ', ' (o) ', '(oOo)', "  '  "], 'leaf');
  lettering(a, 26, 5, 'N O M S', 'gold'); lettering(a, 26, 22, 'A M B R E', 'gold');
  lanterns(a, [[8, 14], [57, 14]]);
}

function sanctuaireDesEcorces(a) {
  base(a, 'forestfloor');
  undergrowth(a, 9, 7, 8, 4); undergrowth(a, 55, 20, 8, 4);
  trail(a, [[1, 14], [14, 14], [28, 13], [43, 14], [63, 14]], 1, 'path');
  rootArches(a);
  patch(a, 31, 13, ['  __  ', ' /::\\ ', '|::::|', ' +--+ '], 'moss');
  patch(a, 31, 20, ['+----+', '|:[]:|', '+----+'], 'wood');
  for (const [x, y] of [[22, 6], [40, 6], [24, 22], [48, 22]]) patch(a, x, y, ['  ,  ', ' (o) ', '(oOo)', "  '  "], 'leaf');
  lettering(a, 10, 5, 'ECORCES', 'gold'); lettering(a, 50, 5, 'RACINES', 'gold');
  lanterns(a, [[6, 14], [60, 14]]);
}
function rootArches(a) {
  for (const [x, y] of [[16, 8], [30, 6], [44, 8], [16, 20], [44, 20]]) {
    patch(a, x, y, [' /\\_/\\ ', '/  |  \\', '\\__|__/'], 'wood');
  }
}

function cerfSansMemoire(a) {
  base(a, 'forestfloor');
  undergrowth(a, 12, 7, 13, 4); undergrowth(a, 50, 21, 13, 4);
  trail(a, [[1, 14], [14, 13], [26, 14], [38, 12], [52, 14], [63, 14]], 1, 'path');
  ring(a, 38, 14, 14, 6, 'moss'); ring(a, 38, 14, 10, 4.2, 'forestfloor'); ring(a, 38, 14, 6, 2.5, 'gold', .35);
  patch(a, 37, 11, [' \\ / ', '--|--', ' /|\\ ', '  |  '], 'leafshade');
  for (const [x, y] of [[24, 6], [50, 6], [26, 22], [52, 22]]) patch(a, x, y, ['  ,  ', ' ({) ', '(;O;)', "  '  "], 'leaf');
  lettering(a, 30, 5, 'A M B R E', 'gold'); lettering(a, 30, 22, 'N O M', 'gold');
  lanterns(a, [[8, 14], [59, 14]]);
}

// Terres de scories
function braisevive(a) {
  base(a, 'ash');
  ashField(a, 9, 7, 8, 4); ashField(a, 54, 21, 9, 4);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  trail(a, [[30, 13], [30, 5], [30, 3]], 0, 'cobble');
  for (const x of [46, 47, 48]) for (let y = 4; y < 22; y++) ground(a, x, y, y % 4 === 0 ? '^' : '~', 'lava');
  ring(a, 30, 15, 7, 3, 'rockfloor');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'stone');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'copper');
  townLabels(a);
  patch(a, 13, 20, [' /^^\\ ', '/::::\\', "'----'"], 'lava');
  patch(a, 36, 8, ['+====+', '|::::|', '+====+'], 'copper');
  lanterns(a, [[19, 10], [41, 10], [30, 21]]);
}

function cheminDuBasalte(a) {
  base(a, 'ash');
  ashField(a, 14, 7, 12, 4); ashField(a, 50, 21, 14, 4);
  trail(a, [[1, 14], [14, 13], [28, 14], [42, 12], [63, 14]], 1, 'cobble');
  for (const [x, y] of [[10, 6], [22, 21], [34, 6], [47, 21], [57, 7]]) {
    patch(a, x, y, ['/^^\\', '|::|', '|::|', '\\__/'], 'stone');
  }
  for (const x of [19, 38, 54]) for (let y = 8; y < 22; y += 3) ground(a, x, y, '^', 'lava');
  patch(a, 30, 9, ['+======+', '|::  ::|', '+======+'], 'rockfloor');
  lanterns(a, [[5, 14], [60, 14]]);
}

function lacDeCendres(a) {
  base(a, 'ash');
  waves(a, 30, 15, 20, 7); ring(a, 30, 15, 21, 7.8, 'ash', .25);
  ashField(a, 9, 6, 7, 3); ashField(a, 54, 22, 7, 3);
  trail(a, [[1, 14], [12, 14], [22, 13], [38, 15], [52, 14], [63, 14]], 1, 'cobble');
  patch(a, 27, 13, ['  |  ', ' /|\\ ', '  |  ', "'---'"], 'wood');
  patch(a, 33, 16, ['  |  ', ' /|\\ ', '  |  ', "'---'"], 'wood');
  for (const [x, y] of [[18, 7], [43, 8], [20, 22], [45, 21]]) patch(a, x, y, ['^^^', ': :', " ' "], 'lava');
  lanterns(a, [[6, 14], [59, 14]]);
}

function forgesSansMaitres(a) {
  base(a, 'stonefloor');
  ashField(a, 8, 5, 5, 3); ashField(a, 56, 22, 5, 3);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  for (const x of [18, 32, 46]) for (let y = 6; y <= 21; y += 5) ground(a, x, y, '=', 'copper');
  for (const [x, y] of [[17, 8], [31, 8], [45, 8], [17, 20], [45, 20]]) patch(a, x, y, ['+====+', '|:[]:|', '+====+'], 'wood');
  for (const x of [24, 39, 54]) for (let y = 9; y < 21; y++) ground(a, x, y, y % 3 === 0 ? '^' : '~', 'lava');
  ring(a, 31, 14, 8, 4, 'rockfloor');
  lanterns(a, [[5, 14], [60, 14]]);
}

function creusetDesRois(a) {
  base(a, 'ash');
  ashField(a, 10, 6, 8, 3); ashField(a, 54, 21, 9, 4);
  trail(a, [[1, 14], [14, 14], [26, 13], [38, 13], [52, 14], [63, 14]], 1, 'cobble');
  ring(a, 40, 14, 14, 6, 'rockfloor'); ring(a, 40, 14, 10, 4, 'copper'); ring(a, 40, 14, 6, 2.5, 'lava', .5);
  patch(a, 37, 11, [' /^^\\ ', '/::::\\', '|::::|', "'----'"], 'copper');
  for (const [x, y] of [[24, 6], [24, 22], [55, 7], [55, 21]]) patch(a, x, y, ['/^^\\', '|::|', '\\__/'], 'stone');
  for (const x of [19, 31, 49]) for (let y = 6; y < 22; y += 4) ground(a, x, y, '^', 'lava');
  lanterns(a, [[8, 14], [60, 14]]);
}

// Hautes brumes
function belvedereDesEchos(a) {
  base(a, 'stonefloor');
  crystalField(a, 10, 6, 8, 4); crystalField(a, 54, 21, 9, 4);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  trail(a, [[30, 13], [30, 5], [30, 3]], 0, 'cobble');
  ring(a, 30, 15, 7, 3, 'slate');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'slate');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'crystal');
  townLabels(a);
  for (const [x, y] of [[18, 8], [42, 8], [18, 21], [49, 21]]) glassShards(a, [[x, y]]);
  ring(a, 55, 9, 4, 2, 'crystal', .4);
  lettering(a, 27, 20, '~ echo ~', 'magic');
  lanterns(a, [[13, 10], [47, 10], [31, 21]]);
}

function pontDesVoix(a) {
  base(a, 'stonefloor');
  crystalField(a, 12, 7, 12, 4); crystalField(a, 52, 21, 13, 4);
  for (let y = 4; y < 23; y++) for (let x = 18; x <= 46; x++) if (x >= 29 && x <= 35) ground(a, x, y, x % 2 ? '|' : '=', 'wood');
  for (let y = 4; y < 23; y++) { ground(a, 28, y, ':', 'crystal'); ground(a, 36, y, ':', 'crystal'); }
  trail(a, [[1, 14], [18, 14], [29, 14], [35, 14], [63, 14]], 1, 'cobble');
  for (const [x, y] of [[21, 6], [43, 6], [21, 22], [43, 22]]) glassShards(a, [[x, y]]);
  lettering(a, 24, 10, '~ ~ ~', 'magic'); lettering(a, 39, 18, '~ ~ ~', 'magic');
  lanterns(a, [[5, 14], [60, 14]]);
}

function bibliothequeSansToit(a) {
  base(a, 'stonefloor');
  crystalField(a, 8, 5, 5, 3); crystalField(a, 56, 22, 5, 3);
  trail(a, [[1, 14], [14, 14], [28, 13], [42, 14], [63, 14]], 1, 'cobble');
  for (const [x, y, w] of [[10, 6, 14], [41, 6, 14], [10, 19, 14], [41, 19, 14]]) shelves(a, x, y, w);
  ring(a, 32, 14, 8, 4, 'slate', .3);
  patch(a, 30, 12, [' .--. ', '/:..:\\', "'----'"], 'crystal');
  for (const [x, y] of [[24, 7], [39, 7], [24, 21], [39, 21]]) patch(a, x, y, [' . ', '/ \\', '\\ /'], 'magic');
  lanterns(a, [[6, 14], [57, 14]]);
}

function archivesDuDernierReve(a) {
  base(a, 'stonefloor');
  crystalField(a, 9, 6, 6, 3); crystalField(a, 55, 21, 7, 3);
  trail(a, [[1, 14], [14, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  for (const x of [13, 24, 40, 51]) {
    for (let y = 5; y <= 22; y += 4) lettering(a, x, y, '|==|', 'wood');
  }
  for (const [x, y] of [[18, 8], [36, 8], [18, 20], [46, 20]]) patch(a, x, y, ['+----+', '|:[]:|', '+----+'], 'crystal');
  ring(a, 31, 14, 9, 4, 'crystal', .3);
  patch(a, 31, 13, [' * ', '*|*', ' * '], 'magic');
  lanterns(a, [[6, 14], [59, 14]]);
}

function tourDesVoixVolees(a) {
  base(a, 'stonefloor');
  crystalField(a, 11, 7, 11, 4); crystalField(a, 52, 21, 12, 4);
  trail(a, [[1, 14], [15, 14], [28, 13], [42, 13], [55, 14], [63, 14]], 1, 'cobble');
  for (const [cx, cy, rx, ry] of [[36, 14, 14, 6], [36, 14, 11, 4.6], [36, 14, 8, 3.2], [36, 14, 5, 2]]) {
    ring(a, cx, cy, rx, ry, rx > 9 ? 'slate' : 'crystal', .2);
  }
  patch(a, 35, 12, [' /\\ ', '/::\\', '|::|', "'--'"], 'crystal');
  for (const [x, y] of [[21, 6], [51, 7], [20, 22], [52, 22]]) glassShards(a, [[x, y]]);
  lettering(a, 27, 5, 'V O I X', 'magic'); lettering(a, 27, 22, 'E C H O', 'magic');
  lanterns(a, [[8, 14], [59, 14]]);
}

// Crossroads and Citadel
function crossroads(a) {
  base(a, 'grass');
  field(a, 31, 14, 5.5, 3.2, (x, y) => [(x + y) % 2 ? '.' : ':', 'cobble']);
  ring(a, 31, 14, 9, 4.5, 'stone'); ring(a, 31, 14, 6, 3, 'gold', .25);
  for (const [x, y] of [[7, 5], [22, 5], [37, 5], [52, 5], [7, 20], [22, 20], [37, 20], [52, 20]]) {
    patch(a, x, y, [' * ', '/|\\', "'"], 'gold');
  }
  for (const y of [5, 20]) for (let x = 4; x <= 58; x++) ground(a, x, y, x % 5 === 0 ? '+' : '-', 'path');
  solidArt(a, 30, 10, [' .--. ', '/:..:\\', '|::::|', "'----'"], 'stone');
  lanterns(a, [[31, 18]]);
}
function citadel(a) {
  base(a, 'stonefloor');
  ring(a, 40, 14, 16, 7, 'slate', .18); ring(a, 40, 14, 12, 5.2, 'crystal', .22); ring(a, 40, 14, 7, 3, 'gold', .3);
  trail(a, [[1, 14], [14, 14], [27, 13], [39, 13], [54, 14], [63, 14]], 1, 'cobble');
  for (const [x, y] of [[12, 6], [27, 6], [47, 6], [56, 7], [12, 22], [27, 22], [47, 22], [56, 21]]) glassShards(a, [[x, y]]);
  patch(a, 39, 11, [' /\\ ', '/::\\', '|::|', '\\::/', ' \\/ '], 'crystal');
  for (const x of [20, 32, 48, 58]) boards(a, [[x, 7], [x, 21]], 0);
  lettering(a, 27, 5, 'LES HUIT FEUX', 'gold'); lettering(a, 30, 22, 'DERNIER ROI', 'gold');
  lanterns(a, [[6, 14], [60, 14]]);
}

export const FRONTIER_SCENERY = {
  'coast.town': portLanterne,
  'coast.wild': grevesDuRetour,
  'coast.shrine': phareAveugle,
  'coast.crypt': calesDuNaufrage,
  'coast.keep': vaisseauDesVeuves,
  'dunes.town': mirageSurSel,
  'dunes.wild': routeDesMiroirs,
  'dunes.shrine': observatoireEnsable,
  'dunes.crypt': citernesDuMidi,
  'dunes.keep': palaisDuFauxSoleil,
  'frost.town': aubegivre,
  'frost.wild': champsDuSilence,
  'frost.shrine': jardinSousLaGlace,
  'frost.crypt': tombeauDesSaisons,
  'frost.keep': troneDeLHiver,
  'wild.town': clairiereDesRires,
  'wild.wild': racinesSuspendues,
  'wild.shrine': arbreDesNoms,
  'wild.crypt': sanctuaireDesEcorces,
  'wild.keep': cerfSansMemoire,
  'ash.town': braisevive,
  'ash.wild': cheminDuBasalte,
  'ash.shrine': lacDeCendres,
  'ash.crypt': forgesSansMaitres,
  'ash.keep': creusetDesRois,
  'veil.town': belvedereDesEchos,
  'veil.wild': pontDesVoix,
  'veil.shrine': bibliothequeSansToit,
  'veil.crypt': archivesDuDernierReve,
  'veil.keep': tourDesVoixVolees,
  crossroads,
  citadel,
};
