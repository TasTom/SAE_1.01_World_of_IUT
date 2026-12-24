// Authored plans for the first two regions, independent of the save-compatible geometry.
import { ground, base, field, trail, lettering, solidArt } from './scenery-paint.mjs';
import { FRONTIER_SCENERY } from './frontier-scenery.mjs';

function patch(a, x, y, rows, color) {
  rows.forEach((row, dy) => lettering(a, x, y + dy, row, color));
}
function wet(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => [(x + 2 * y) % 5 === 0 ? '`' : ',', 'wetground']);
}
function reeds(a, points) {
  for (const [x, y] of points) patch(a, x, y, ['" ; "', " ' ' "], 'shore');
}
function boards(a, points, radius = 0) {
  trail(a, points, radius, 'wood');
  // Board seams follow the authored route; this is a walkable timber surface.
  for (let y = 1; y < 26; y++) for (let x = 1; x < 64; x++) {
    if (!a.blocked[y][x] && a.colors[y][x] === 'wood') a.tiles[y][x] = x % 4 === 0 ? '|' : '=';
  }
}
function masonry(a, color = 'stonefloor') {
  base(a, color);
  for (let y = 2; y < 25; y++) for (let x = 2; x < 63; x++) {
    if (y % 5 === 0) ground(a, x, y, x % 8 === 0 ? '+' : '-', color);
    else if ((x + Math.floor(y / 5) * 4) % 8 === 0) ground(a, x, y, '|', color);
  }
}
function ring(a, cx, cy, rx, ry, color, thickness = .25) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d >= 1 - thickness && d <= 1.15) ground(a, x, y, Math.abs(y - cy) < ry * .55 ? ':' : '-', color);
  }
}
function roof(a, x, rows, color) { solidArt(a, x, 6, rows, color); }
function townLabels(a) {
  lettering(a, 8, 5, 'ATELIER'); lettering(a, 45, 5, 'AUBERGE');
}
function gatePiers(a, color) {
  for (const x of [9, 24, 40, 55]) solidArt(a, x, 8, ['+===+', '|:O:|', '|:O:|', '+===+'], color);
}
function stoneOutcrops(a) {
  // Replace the frontal mountain glyphs with contours of their existing solid mask.
  for (let y = 1; y < 26; y++) for (let x = 1; x < 64; x++) {
    if (!a.blocked[y][x]) continue;
    const north = !a.blocked[y - 1][x], south = !a.blocked[y + 1][x];
    const west = !a.blocked[y][x - 1], east = !a.blocked[y][x + 1];
    a.tiles[y][x] = (north || south) && (west || east) ? '+' : north || south ? '-' : west || east ? '|' : ':';
    a.colors[y][x] = (x + y) % 7 === 0 ? 'copper' : 'stone';
  }
}

function pontSaule(a) {
  base(a, 'marshfloor');
  wet(a, 16, 19, 14, 5); wet(a, 48, 11, 13, 5); wet(a, 33, 4, 10, 3);
  boards(a, [[1, 14], [13, 14], [23, 16], [34, 16], [45, 14], [63, 14]], 1);
  boards(a, [[15, 9], [15, 11], [15, 14]]);
  boards(a, [[49, 9], [49, 14]]);
  boards(a, [[31, 5], [32, 8], [32, 16], [31, 19]], 1);
  roof(a, 8, ['+------+', '|======|', '+--[]--+'], 'wood');
  roof(a, 45, ['+------+', '|//////|', '+--[]--+'], 'moss');
  // The old southern furniture footprint becomes paired sluice winches.
  solidArt(a, 42, 20, ['.---.   .---.', '| O |===| O |', "'---'   '---'"], 'wood');
  townLabels(a);
  reeds(a, [[3, 19], [17, 23], [24, 7], [38, 9], [55, 18], [57, 5]]);
  patch(a, 6, 17, ['_.._', "'--'"], 'shore');
  patch(a, 36, 22, ['_.._', "'--'"], 'shore');
}

function reedCauseway(a) {
  base(a, 'marshfloor');
  wet(a, 20, 7, 14, 4); wet(a, 42, 20, 15, 4); wet(a, 59, 9, 4, 3);
  trail(a, [[1, 14], [12, 13], [23, 14], [30, 12], [40, 13], [53, 15], [63, 14]], 1, 'shore');
  boards(a, [[36, 13], [43, 14], [49, 15]], 1);
  trail(a, [[12, 13], [12, 18]], 0, 'moss');
  boards(a, [[49, 15], [49, 20]]);
  reeds(a, [[7, 9], [12, 21], [23, 4], [30, 21], [44, 9], [54, 23], [57, 16]]);
  patch(a, 20, 18, ["' '  .  '", '  , , ,'], 'shore');
}

function drownedGarden(a) {
  base(a, 'marshfloor');
  wet(a, 31, 20, 12, 4); wet(a, 53, 12, 10, 3);
  // Raised beds, their old axes still visible through the mud.
  for (const [x, y, w] of [[8, 9, 15], [7, 11, 17], [39, 10, 16], [41, 12, 15]]) {
    lettering(a, x, y, ':'.repeat(w), 'moss');
    lettering(a, x + 1, y + 1, '" . '.repeat(Math.ceil(w / 4)).slice(0, w - 2), 'shore');
  }
  trail(a, [[1, 14], [15, 14], [25, 12], [34, 12], [45, 14], [63, 14]], 1, 'shore');
  trail(a, [[30, 8], [30, 12], [33, 16], [33, 19]], 0, 'cobble');
  ring(a, 33, 19, 7, 2.5, 'moss');
  boards(a, [[42, 14], [47, 16], [49, 18]]);
  reeds(a, [[9, 17], [24, 22], [39, 23], [55, 17]]);
}

function oldSluices(a) {
  masonry(a);
  // Two silted channels cross the machine hall; the middle gangway joins the gates.
  for (const x of [19, 20, 21, 47, 48, 49]) for (let y = 3; y <= 24; y++) ground(a, x, y, ',', 'wetground');
  boards(a, [[1, 14], [63, 14]], 1);
  trail(a, [[12, 18], [12, 14], [32, 14], [32, 6]], 0, 'cobble');
  trail(a, [[12, 18], [12, 23]], 0, 'shore');
  gatePiers(a, 'wood');
  solidArt(a, 35, 20, ['+========+', '|:OO::OO:|', '+========+'], 'wood');
  patch(a, 29, 4, ['--( )--'], 'slate');
  reeds(a, [[16, 23], [45, 5], [51, 22]]);
}

function drownedPalace(a) {
  masonry(a);
  wet(a, 18, 6, 13, 3); wet(a, 51, 21, 11, 3); wet(a, 7, 19, 4, 4);
  // A broken processional route opens onto the royal dais, rather than another cross.
  trail(a, [[1, 14], [17, 14], [27, 16], [37, 16], [44, 14]], 1, 'cobble');
  ring(a, 44, 14, 9, 3.7, 'moss'); ring(a, 44, 14, 6, 2.4, 'slate');
  trail(a, [[44, 14], [54, 14], [58, 11]], 0, 'shore');
  gatePiers(a, 'slate');
  solidArt(a, 35, 20, ['+--------+', '|:~~::~~:|', '+--------+'], 'moss');
  patch(a, 25, 23, ['. : . : .'], 'magic');
  reeds(a, [[7, 22], [16, 4], [54, 23]]);
}

function contour(a, points) {
  trail(a, points, 0, 'rockfloor');
  for (let y = 1; y < 26; y++) for (let x = 1; x < 64; x++) {
    if (!a.blocked[y][x] && a.colors[y][x] === 'rockfloor') a.tiles[y][x] = (x + y) % 5 === 0 ? '`' : '-';
  }
}
function forgehaute(a) {
  base(a, 'ash');
  contour(a, [[2, 4], [20, 4], [27, 7], [38, 7], [43, 3], [61, 3]]);
  contour(a, [[2, 21], [20, 21], [25, 23], [37, 23], [40, 18], [61, 18]]);
  trail(a, [[1, 14], [11, 15], [22, 17], [32, 17], [44, 14], [63, 14]], 1, 'cobble');
  trail(a, [[15, 9], [15, 11], [22, 17]], 0, 'path');
  trail(a, [[49, 9], [49, 11], [44, 14]], 0, 'path');
  trail(a, [[31, 5], [32, 11], [32, 17], [31, 19]], 1, 'cobble');
  for (let y = 9; y <= 10; y++) lettering(a, 29, y, '=====', 'stone');
  for (let y = 20; y <= 21; y++) lettering(a, 29, y, '=====', 'stone');
  roof(a, 8, ['+-##---+', '|//////|', '+--[]--+'], 'copper');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'slate');
  solidArt(a, 42, 20, ['.---.   .---.', '|:::|===|:::|', "'---'   '---'"], 'copper');
  townLabels(a);
  patch(a, 5, 18, ['. : .', ' : : '], 'copper');
  patch(a, 56, 8, ['.::.', ' :: '], 'rockfloor');
}

function anvilPass(a) {
  base(a, 'ash'); stoneOutcrops(a);
  contour(a, [[2, 10], [13, 10], [26, 6], [42, 6], [50, 8], [62, 8]]);
  contour(a, [[2, 20], [16, 23], [28, 22], [34, 18], [45, 18], [55, 22], [62, 22]]);
  trail(a, [[1, 14], [11, 16], [23, 14], [30, 10], [40, 9], [52, 12], [63, 14]], 1, 'path');
  trail(a, [[11, 16], [12, 18]], 0, 'copper');
  trail(a, [[52, 12], [51, 16], [49, 20]], 0, 'path');
  patch(a, 8, 19, ['.::.', '. : '], 'copper');
  patch(a, 44, 21, ['--[=]--'], 'wood');
}

function crackedBell(a) {
  base(a, 'ash'); stoneOutcrops(a);
  contour(a, [[3, 10], [12, 9], [25, 4], [36, 4], [47, 7], [61, 10]]);
  trail(a, [[1, 14], [15, 14], [28, 14], [38, 12], [51, 12], [63, 14]], 1, 'cobble');
  trail(a, [[30, 8], [30, 14], [33, 19]], 0, 'path');
  ring(a, 33, 19, 9, 3.8, 'slate'); ring(a, 33, 19, 5, 2, 'copper', .5);
  // The bronze sounding floor is engraved, and remains traversable.
  lettering(a, 31, 18, '. / .', 'copper');
  trail(a, [[49, 18], [49, 14]], 0, 'path');
  patch(a, 23, 6, ['- : - : -'], 'stone');
  patch(a, 48, 22, ['. : .'], 'copper');
}

function copperGalleries(a) {
  base(a, 'stonefloor'); stoneOutcrops(a);
  contour(a, [[2, 4], [21, 4], [29, 6], [43, 4], [62, 5]]);
  contour(a, [[2, 21], [8, 21], [19, 24], [29, 24], [33, 19], [50, 19], [62, 23]]);
  trail(a, [[1, 14], [18, 14], [31, 16], [45, 16], [63, 14]], 1, 'path');
  // A haulage track and two switches, seen from above.
  boards(a, [[2, 14], [18, 14], [31, 16], [45, 16], [62, 14]]);
  boards(a, [[31, 16], [32, 12], [32, 6]]);
  trail(a, [[12, 14], [12, 23]], 0, 'path');
  for (const [x, y] of [[4, 6], [18, 7], [47, 5], [54, 20], [17, 22]]) patch(a, x, y, ['.::.', ' : .'], 'copper');
  solidArt(a, 35, 20, ['+--------+', '|:[]::[]:|', '+--------+'], 'wood');
  patch(a, 7, 16, ['[::]'], 'copper');
}

function mountainHeart(a) {
  base(a, 'stonefloor'); stoneOutcrops(a);
  contour(a, [[2, 4], [19, 4], [25, 7], [36, 6], [48, 3], [62, 5]]);
  contour(a, [[2, 23], [17, 23], [24, 20], [31, 24], [50, 24], [62, 21]]);
  trail(a, [[1, 14], [15, 14], [24, 16], [33, 16], [44, 14]], 1, 'cobble');
  ring(a, 44, 14, 15, 7, 'rockfloor');
  ring(a, 44, 14, 11, 5, 'slate'); ring(a, 44, 14, 6, 2.8, 'copper', .35);
  trail(a, [[44, 14], [55, 14]], 0, 'copper');
  solidArt(a, 35, 20, ['+========+', '|:OO::OO:|', '+========+'], 'copper');
  patch(a, 19, 9, ['. : . :'], 'copper');
}

// Hautes-Landes : herbe couchée, tourbières et pierres qui changent de place.
function heath(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => {
    const n = (x * 7 + y * 11 + x * y) % 17;
    if (n < 3) return ['"', 'moss'];
    if (n < 8) return [';', 'grass'];
    if (n < 12) return [',', 'grass'];
    return ["'", 'moss'];
  });
}
function peatBog(a, cx, cy, rx, ry) {
  field(a, cx, cy, rx, ry, (x, y) => {
    const n = (x * 3 + y * 5 + x * y) % 13;
    if (n === 0) return ['~', 'wetground'];
    if (n < 4) return ['`', 'wetground'];
    return [',', 'marshfloor'];
  });
}
function standingStones(a, points, color = 'stone') {
  for (const [x, y] of points) patch(a, x, y, [' | ', '/|\\', "'"], color);
}
function stoneRing(a, cx, cy, rx, ry, count = 14, color = 'stone') {
  for (let n = 0; n < count; n++) {
    const angle = Math.PI * 2 * n / count;
    patch(a, Math.round(cx + Math.cos(angle) * rx), Math.round(cy + Math.sin(angle) * ry), ['|', '|'], color);
  }
}
function windLines(a, points, color = 'moss') {
  for (const [x, y, len] of points) lettering(a, x, y, '~'.repeat(len), color);
}
function braziers(a, points) {
  for (const [x, y] of points) patch(a, x, y, [' * ', '/|\\', "'"], 'gold');
}

function ventepierre(a) {
  base(a, 'grass');
  heath(a, 10, 6, 9, 4); heath(a, 53, 21, 10, 4); peatBog(a, 30, 22, 8, 2);
  trail(a, [[1, 14], [15, 14], [30, 13], [45, 14], [63, 14]], 1, 'cobble');
  trail(a, [[30, 13], [30, 5], [30, 3]], 0, 'cobble');
  trail(a, [[31, 14], [32, 19], [31, 24]], 1, 'path'); // To the pass of the far lands.
  ring(a, 30, 15, 7, 3, 'moss');
  roof(a, 8, ['+------+', '|//////|', '+--[]--+'], 'moss');
  roof(a, 45, ['+------+', '|======|', '+--[]--+'], 'wood');
  townLabels(a);
  standingStones(a, [[17, 8], [42, 8], [18, 21], [49, 21], [56, 8]]);
  patch(a, 5, 18, ['.---.', '|:O:|', "'---'"], 'wood');
  patch(a, 26, 9, [' .|. ', ' | | ', "  '  "], 'moss');
  windLines(a, [[4, 5, 4], [24, 6, 5], [38, 22, 4], [56, 16, 5]], 'moss');
  lettering(a, 30, 20, '~  ~  ~', 'shore');
  braziers(a, [[13, 10], [47, 10], [31, 21]]);
}

function cheminDesPierres(a) {
  base(a, 'grass');
  heath(a, 14, 7, 13, 4); heath(a, 50, 21, 15, 4); peatBog(a, 31, 16, 11, 2.5);
  trail(a, [[1, 14], [17, 12], [31, 14], [46, 13], [63, 14]], 1, 'path');
  for (const [x, y] of [[8, 6], [21, 22], [29, 7], [41, 21], [53, 7], [58, 22]]) standingStones(a, [[x, y]]);
  windLines(a, [[4, 5, 5], [22, 5, 4], [38, 22, 6], [52, 18, 4]], 'moss');
  patch(a, 24, 18, ['.---.', '|:O:|', "'---'"], 'wood');
  patch(a, 43, 9, ['+----+', '|::[]|', '+----+'], 'moss');
  lettering(a, 12, 4, 'pierres levees', 'gold');
  braziers(a, [[5, 14], [60, 14]]);
}

function cercleDesVents(a) {
  base(a, 'grass');
  heath(a, 10, 8, 8, 4); heath(a, 54, 19, 9, 4);
  peatBog(a, 30, 23, 9, 2);
  trail(a, [[1, 14], [14, 14], [24, 15], [33, 19], [44, 14], [63, 14]], 1, 'path');
  stoneRing(a, 33, 19, 8, 3.2, 16);
  stoneRing(a, 33, 19, 5, 2, 10, 'slate');
  patch(a, 33, 20, ['+'], 'gold');
  for (const [x, y] of [[20, 7], [46, 7], [21, 22], [48, 22]]) standingStones(a, [[x, y]]);
  windLines(a, [[27, 6, 6], [38, 22, 6], [8, 15, 4], [57, 12, 5]], 'moss');
  patch(a, 27, 12, [' .--. ', '/:..:\\', "'----'"], 'moss');
  lettering(a, 22, 4, 'cercle des vents', 'gold');
  braziers(a, [[5, 14], [60, 14]]);
}

function fossesDeTourbe(a) {
  base(a, 'stonefloor');
  peatBog(a, 16, 8, 8, 3.5); peatBog(a, 50, 20, 9, 3.5); peatBog(a, 30, 23, 13, 2);
  trail(a, [[1, 14], [16, 14], [30, 15], [46, 14], [63, 14]], 1, 'cobble');
  boards(a, [[23, 5], [23, 14], [31, 14], [31, 22]], 0);
  boards(a, [[44, 14], [44, 21], [52, 21]], 0);
  for (const [x, y] of [[12, 20], [26, 6], [38, 6], [55, 10]]) standingStones(a, [[x, y]], 'slate');
  lettering(a, 20, 20, 'tourbiere', 'gold');
  patternBogCuts(a);
  braziers(a, [[5, 14], [60, 14]]);
}
function patternBogCuts(a) {
  // Straight cutting lines in the peat, still walkable, read from above.
  for (const [x, y, w] of [[30, 9, 11], [34, 11, 9], [28, 21, 13]]) {
    lettering(a, x, y, '~'.repeat(w), 'wetground');
    lettering(a, x + 1, y + 1, ':'.repeat(Math.max(4, w - 2)), 'marshfloor');
  }
}

function feuQuiMarche(a) {
  base(a, 'stonefloor');
  heath(a, 10, 6, 9, 4); heath(a, 54, 21, 10, 4);
  trail(a, [[1, 14], [15, 14], [27, 13], [39, 13], [51, 14], [63, 14]], 1, 'cobble');
  ring(a, 40, 14, 13, 6, 'moss'); ring(a, 40, 14, 9, 4, 'stone', .3); ring(a, 40, 14, 5, 2.3, 'gold', .4);
  patch(a, 39, 12, [' /\\ ', '/::\\', '|::|', "'--'"], 'gold');
  for (const [x, y] of [[24, 6], [24, 22], [55, 7], [55, 21]]) standingStones(a, [[x, y]]);
  windLines(a, [[15, 5, 6], [45, 5, 6], [15, 22, 6], [45, 22, 6]], 'shore');
  lettering(a, 33, 4, 'QUATRE VENTS', 'gold');
  braziers(a, [[8, 14], [60, 14]]);
}

export const REGIONAL_SCENERY = {
  'moor.town': ventepierre,
  'moor.wild': cheminDesPierres,
  'moor.shrine': cercleDesVents,
  'moor.crypt': fossesDeTourbe,
  'moor.keep': feuQuiMarche,
  'fen.town': pontSaule,
  'fen.wild': reedCauseway,
  'fen.shrine': drownedGarden,
  'fen.crypt': oldSluices,
  'fen.keep': drownedPalace,
  'peaks.town': forgehaute,
  'peaks.wild': anvilPass,
  'peaks.shrine': crackedBell,
  'peaks.crypt': copperGalleries,
  'peaks.keep': mountainHeart,
  ...FRONTIER_SCENERY,
};
export function composeRegion(area) {
  const compose = REGIONAL_SCENERY[area.id];
  if (!compose) return area;
  compose(area);
  // Old stamps sometimes erased solid pixels at overlaps. Give those pixels a face.
  for (let y = 1; y < 26; y++) for (let x = 1; x < 64; x++) {
    if (area.blocked[y][x] && area.tiles[y][x] === ' ') {
      area.tiles[y][x] = ':'; area.colors[y][x] = 'stone';
    }
  }
  return area;
}
