import { ZONE_REGIONS } from './regions/index.mjs';
import { TRINKETS, inChest, forgedPower } from './gear.mjs';
import { ITEM_ART } from './item-art.mjs';
import { FEAST_ARMS, layFeasts } from './almanac/feasts.mjs';
import { ORDER_ARMS } from './orders/orders.mjs';
import { buildYard, buildRooms, layOrders, orderEnemies } from './orders/places.mjs';
import { layMates, mateEnemies } from './mates/mates.mjs';
import { FINE_ITEMS, MASTER_ARMS, MASTER_RANK, MASTER_GOLD, sowCrops } from './trades.mjs';
import { buildZone } from './zone-builder.mjs';
import { buildLair, lairEnemies, lairItems, lairsOf } from './lair-builder.mjs';
import { buildHamlet } from './hamlet-builder.mjs';
import { buildAbbeyDungeon } from './abbey-dungeon.mjs';
import { ISLES_PLAYED } from './isles/index.mjs';
import { buildIsle, isleEnemies } from './isle-builder.mjs';
import { buildCourt, courtEnemies, COURT_ARMS, HALLS } from './court.mjs';
import { buildCampaignContent, REGIONS, EPILOGUE_REGIONS, FAR_REGIONS, THIRD_REGIONS, ALL_REGIONS, REGION_BY_ID } from './campaign-content.mjs';
import { generateFloor } from './dungeons.mjs';
import { composeValombre } from './valombre-scenery.mjs';
import { composeRegion } from './regional-scenery.mjs';
import { WONDERS, raiseWonders } from './wonders.mjs';
import { looseStrays, strayEnemies } from './strays.mjs';
import { buildEvenings, hangGlasses } from './evenings.mjs';
import { ACT_ENEMIES, buildRoad, layAct } from './act.mjs';
import { PRELUDE_ENEMIES, buildPrelude } from './prelude.mjs';
import { buildMeadow, layNoce, noceEnemies } from './noces.mjs';
import { buildShore, largeEnemies, layLarge } from './large.mjs';
import { buildParty, feteEnemies, layFete } from './fete.mjs';
import { buildStage, confinsEnemies, layConfins } from './confins.mjs';
import { layTable, seatVisitors } from './table.mjs';
import { buildHome, HOME, HOME_DOOR, HOME_ENTRY } from './home.mjs';
import { buildInteriors } from './interiors.mjs';
import { addTownsfolk } from './townsfolk.mjs';
import { buildValombre, FROM_VILLAGE, FROM_ABBEY } from './valombre-zone.mjs';
export { REGIONS, EPILOGUE_REGIONS, FAR_REGIONS, THIRD_REGIONS, ALL_REGIONS, REGION_BY_ID };
// Playable plans use ASCII tiles; detailed illustrations have their own production pipeline.
import { extendClairval, marketFolk } from './clairval-districts.mjs';
export const WIDTH = 65;
export const HEIGHT = 27;

export const ART = {
  title: [
    '                             .          *                  ',
    '          *                . : .                 .         ',
    '                         .   |   .                         ',
    '            .                |                .            ',
    '                         /\\  |  /\\                         ',
    '               /\\       /::\\ | /::\\       /\\               ',
    '              /::\\      |[]|/|\\|[]|      /::\\              ',
    '         /\\   |[]|______|  /::: \\ |______|[]|   /\\         ',
    '        /::\\__|  |[][][] | /::::: \\| [][][]|  |__/::\\        ',
    '        |[]|  |  |______|/_______\\|______|  |  |[]|        ',
    '        |  |__| /\\  /\\  |  ___  |  /\\  /\\ |__|  |        ',
    '     ___|  |___/::\\/::\\_| /   \\ |_/::\\/::\\___|  |___     ',
    '    /:::|[]|:::|[]||[]| | | . | | |[]||[]|:::|[]|:::\\    ',
    '   /____|__|___|__||__|_|_|___|_|_|__||__|___|__|____\\   ',
    '         /   /         /  / \\  \\         \\   \\           ',
    '    ^   /___/    ^    /__/   \\__\\    ^    \\___\\    ^     ',
    '   /|\\       ^  /|\\       .       /|\\  ^       /|\\    ',
    '  //|\\\\     /|\\//|\\\\    . : .    //|\\\\/|\\     //|\\\\   ',
    '    |      //|\\\\ |        :        | //|\\\\      |      ',
    ' ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ ',
  ],
  hero: [
    '       .--.       ',
    '      /_.._\\      ',
    '      |o  o|   /| ',
    '      /\\__/\\  / | ',
    '   __/ /\\/ \\/ /  ',
    '  /  /|  |\\  /   ',
    ' /__/ |==| \\/    ',
    '   / /|  |\\ \\    ',
    '  /_/ |  | \\_\\   ',
    '      /  \\       ',
    '     /_/\\_\\      ',
  ],
  elder: [
    '      __/\\__      ',
    '     /  **  \\     ',
    '     | o  o |  /| ',
    '     /  /\\  \\ / | ',
    '    / /||||\\ \\  | ',
    '   /_/ |||| \\_\\ | ',
    '      /||||\\    | ',
    '     /______\\   | ',
  ],
  healer: [
    '      .-~~-.     ',
    '     / .--. \\    ',
    '    (  o  o  )   ',
    '     \\  __  /    ',
    '   .--`----`--.  ',
    '  /  /\\  /\\   \\ ',
    ' /__/  \\/  \\___\\',
    '    |  **  |     ',
  ],
  smith: [
    '     .------.    ',
    '     | .--. |    ',
    '     | o  o |    ',
    '     /\\_==_/\\    ',
    '   _/  ||||  \\_  ',
    '  / |========| \\ ',
    ' /__|  /\\    |__\\',
    '    |_/__\\___|   ',
  ],
  wolf: [
    '      /\\              /\\     ',
    '     /  \\____________/  \\    ',
    '    /   /            \\   \\   ',
    '   /___/  /\\    /\\    \\___\\  ',
    '   |     <@@>  <@@>       |  ',
    '   |        /\\/\\         |  ',
    '    \\      /____\\       /   ',
    '     \\    /\\____/\\     /    ',
    '      \\  /  vvvv  \\   /     ',
    '       \\/__________\\_/      ',
  ],
  shade: [
    '          .-~~~~-.          ',
    '        .~  .--.  ~.        ',
    '       /   (o  o)   \\       ',
    '      /  /  /__\\  \\  \\      ',
    '     /  /|  ____  |\\  \\     ',
    '    /__/ | /    \\ | \\__\\    ',
    '     //  |/ /\\/\\ \\|  \\\\     ',
    '         / /    \\ \\         ',
    '        /_/  /\\  \\_\\        ',
    '        ~   /  \\   ~        ',
  ],
  sentinel: [
    '         _/\\___/\\_          ',
    '       /|  _____  |\\        ',
    '      / | /  |  \\ | \\       ',
    '     /__| |@ | @| |__\\      ',
    '        | |__|__| |    /\\   ',
    '    ____|_\\_===_/_|___/::\\  ',
    '   /  /::::\\___/::::\\ \\::|  ',
    '  /__/|:::::| |:::::|\\_\\:|  ',
    '   || |=====| |=====| ||:|  ',
    '   || /:::::| |:::::\\ ||:|  ',
    '   \\/ |_____|_|_____| \\/:|  ',
    '      /____/   \\____\\  \\|  ',
  ],
  fire: [
    '          (          ',
    '       (  ) )        ',
    '      ( )( (  )      ',
    '       \\ \\/ )/       ',
    '      ( \\  / )       ',
    '       \\ \\/ /        ',
    '     ___\\__/___      ',
    '    /____||____\\     ',
  ],
};

export const ITEMS = {
  rustblade: { name: 'Lame de voyage', kind: 'weapon', power: 1, art: ['   /|', '  / |', ' / /', '===', ' |'], description: 'Une vieille lame. Elle connaît déjà la route.' },
  ironblade: { name: 'Épée de fer', kind: 'weapon', power: 4, price: 24, art: ['   /\\', '   ||', '   ||', ' ==++==', '   ||'], description: 'Acier de Clairval. Attaque +4.' },
  coat: { name: 'Manteau usé', kind: 'armor', power: 1, art: [' /\\_/\\', '/     \\', '| / \\ |', '|_| |_|'], description: 'Un peu de laine contre la nuit. Défense +1.' },
  mail: { name: 'Cotte de mailles', kind: 'armor', power: 3, price: 20, art: [' /\\_/\\', '/#:#:#\\', '|#:#:#|', '|#####|'], description: 'Des anneaux de fer assemblés à la main. Défense +3.' },
  tonic: { name: 'Fiole de soin', kind: 'consumable', price: 7, art: ['  __', '  ||', ' /  \\', '| ++ |', ' \\__/'], description: 'Rend 18 PV, ou un cinquième de la vie si c\'est davantage. En combat, consomme un tour.' },
  cinderblade: { name: 'Lame de Cendre', kind: 'weapon', power: 9, art: ['   /\\', '   |*|', '   |*|', ' ==+*+==', '   ||'], description: 'La lame du Gardien, encore chaude. Attaque +9.' },
  abbeykey: { name: 'Clé du sanctuaire', kind: 'quest', art: [' .--.', '( () )===++', ' `--`'], description: 'Ouvre la porte du sanctuaire, au fond de l\'abbaye.' },
  moonleaf: { name: 'Feuille de lune', kind: 'quest', art: ['   /\\', '  / /', ' /_/','  |'], description: 'Une plante claire qui pousse dans les terres corrompues.' },
  key: { name: 'Sceau des racines', kind: 'quest', art: [' .--.', '( () )====+', ' `--`'], description: 'Ouvre le passage vers l\'abbaye de Cendre.' },
  ember: { name: 'Braise de l\'Aube', kind: 'quest', art: ['  ( )', ' ( * )', '  \\_/'], description: 'La dernière chaleur de l\'abbaye. Mira saura quoi en faire.' },
};

export const ENEMIES = {
  wolf: { name: 'Loup des ronces', hp: 18, attack: 5, xp: 12, gold: 7, art: 'wolf', label: 'w' },
  shade: { name: 'Ombre affamée', hp: 24, attack: 6, grow: 1.6, xp: 18, gold: 9, art: 'shade', label: 's' },
  watcher: { name: 'Veilleur desséché', hp: 22, attack: 6, armor: 2, xp: 18, gold: 10, art: 'sentinel', label: 'v', pattern: ['attack', 'sunder', 'heavy'] },
  // The keeper of the abbey: below half its life it changes rhythm and hits harder.
  sentinel: { name: 'Gardien de Cendre', hp: 300, attack: 16, armor: 3, ward: 4, xp: 220, gold: 120, art: 'cinder-guardian', label: 'G', boss: true,
    rage: { attack: 3, pattern: ['attack', 'heavy', 'drain', 'heavy'] } },
};

function map(id, name, subtitle, ground, color) {
  const tiles = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(ground));
  const colors = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(color));
  const blocked = Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => x === 0 || y === 0 || x === WIDTH - 1 || y === HEIGHT - 1));
  const result = { id, name, subtitle, tiles, colors, blocked, entities: [] };
  stamp(result, 0, 0, ['+'.concat('-'.repeat(WIDTH - 2), '+')], 'stone');
  stamp(result, 0, HEIGHT - 1, ['+'.concat('-'.repeat(WIDTH - 2), '+')], 'stone');
  for (let y = 1; y < HEIGHT - 1; y++) {
    stamp(result, 0, y, ['|'], 'stone'); stamp(result, WIDTH - 1, y, ['|'], 'stone');
  }
  return result;
}

function stamp(area, x, y, lines, color, solid = false) {
  lines.forEach((line, dy) => [...line].forEach((char, dx) => {
    if (x + dx < 0 || x + dx >= area.tiles[0].length || y + dy < 0 || y + dy >= area.tiles.length) throw new Error('ASCII art outside map');
    area.tiles[y + dy][x + dx] = char;
    area.colors[y + dy][x + dx] = color;
    if (solid && char !== ' ') area.blocked[y + dy][x + dx] = true;
  }));
}

function rect(area, x, y, w, h, char, color, solid = false) {
  stamp(area, x, y, Array(h).fill(char.repeat(w)), color);
  for (let row = y; row < y + h; row++) for (let col = x; col < x + w; col++) area.blocked[row][col] = solid;
}

const treeCrowns = [
  ['  .  ', ' (o) ', '(oOo)', "  '  "],
  ['  ,  ', ' {;} ', '{;O;}', '  .  '],
  ['  .  ', ' (O) ', '(O;o)', '  ,  '],
];
function tree(area, x, y) {
  const crown = treeCrowns[(x + y) % treeCrowns.length];
  stamp(area, x, y, crown, 'leaf', true);
  crown.forEach((row, dy) => [...row].forEach((char, dx) => {
    if (char !== ' ') area.colors[y + dy][x + dx] = dy === 3 || dx === 4 ? 'leafshade' : char === 'O' ? 'leaflight' : 'leaf';
  }));
}
function house(area, x, y, label) {
  // Keep the historical footprint: every old save position remains walkable.
  rect(area, x + 2, y + 3, 8, 3, '#', 'wood', true);
  stamp(area, x + 2, y + 3, ['+------+', '|//////|', '+--[]--+'], 'roof');
  stamp(area, x + 2, y + 2, [label], 'gold');
  // The facade planner needs the authored name to choose a matching prefab
  // (FORGE, HERBES) instead of alternating generic house models.
  (area.houseLabels ??= []).push({ x: x + 2, y: y + 3, label });
}

function entity(area, id, x, y, type, glyph, name, extra = {}) {
  area.entities.push({ id, x, y, type, glyph, name, ...extra });
}

function buildVillage() {
  const a = map('village', 'Clairval', 'Un dernier feu dans la vallée', '.', 'grass');
  rect(a, 2, 13, 62, 3, ':', 'path');
  rect(a, 28, 2, 5, 23, ':', 'path');
  rect(a, 11, 17, 40, 3, ':', 'path');
  rect(a, 54, 1, 4, 25, '~', 'water', true);
  rect(a, 52, 13, 8, 3, '=', 'wood');
  stamp(a, 53, 12, ['|------|'], 'wood', true);
  stamp(a, 53, 16, ['|------|'], 'wood', true);
  house(a, 8, 3, 'AUBERGE');
  house(a, 38, 3, 'ARCHIVES');
  house(a, 7, 19, 'FORGE');
  house(a, 39, 19, 'HERBES');
  for (const [x, y] of [[2, 2], [20, 3], [2, 8], [45, 10], [34, 20], [21, 21], [59, 2], [59, 19]]) tree(a, x, y);
  stamp(a, 23, 7, [' .---. ', '(  +  )', ' `---` '], 'stone', true);
  stamp(a, 35, 10, ['  .  ', '.(*) .', '  :  '], 'flower');
  stamp(a, 19, 16, ['--[ ]--'], 'wood', true);
  stamp(a, 34, 22, ['* . * . *'], 'flower');
  entity(a, 'mira', 30, 14, 'elder', 'M', 'Mira, veilleuse du feu');
  entity(a, 'orren', 13, 18, 'smith', 'F', 'Orren, forgeron');
  entity(a, 'lys', 46, 18, 'healer', 'L', 'Lys, herboriste');
  entity(a, 'bard', 43, 10, 'bard', 'B', 'Un musicien de passage');
  entity(a, 'camp', 31, 19, 'camp', '*', 'Le feu de Clairval');
  entity(a, 'village-chest', 20, 10, 'chest', '$', 'Une caisse de voyage', { loot: { tonic: 1 }, gold: 5 });
  entity(a, 'to-forest', 63, 14, 'portal', '>', 'Les terres de Valombre', { to: 'forest', tx: FROM_VILLAGE.x, ty: FROM_VILLAGE.y });
  entity(a, 'to-crossroads', 30, 1, 'portal', '^', 'Carrefour des Veilleurs', { to: 'crossroads', tx: 31, ty: 24 });
  a.safe = true;
  return a;
}

function buildForest() {
  const a = map('forest', 'Roncenoire', 'Les arbres ont oublié le soleil', ',', 'grass');
  rect(a, 1, 13, 63, 3, ':', 'path');
  rect(a, 28, 5, 4, 19, ':', 'path');
  rect(a, 30, 6, 33, 3, ':', 'path');
  rect(a, 8, 19, 45, 3, ':', 'path');
  rect(a, 10, 15, 3, 7, ':', 'path');
  for (const [x, y] of [[3, 2], [9, 3], [16, 2], [22, 6], [3, 8], [13, 8], [34, 2], [43, 2], [53, 2], [58, 9], [36, 10], [45, 11], [3, 20], [16, 21], [22, 21], [35, 22], [55, 20], [58, 16]]) tree(a, x, y);
  stamp(a, 35, 18, [' .--. ', '/ .. \\', '| /\\ |', '|____|'], 'stone', true);
  stamp(a, 48, 5, ['  /\\  ', ' /()\\ ', ' |<>| ', ' |__| '], 'magic', true);
  stamp(a, 5, 17, ['...~...'], 'water');
  entity(a, 'to-village', 1, 14, 'portal', '<', 'Clairval', { to: 'village', tx: 62, ty: 14 });
  entity(a, 'wolf-1', 19, 14, 'enemy', 'w', 'Loup des ronces', { enemy: 'wolf' });
  entity(a, 'wolf-2', 30, 19, 'enemy', 'w', 'Loup des ronces', { enemy: 'wolf' });
  entity(a, 'shade-1', 43, 7, 'enemy', 's', 'Ombre affamée', { enemy: 'shade' });
  entity(a, 'herb-1', 11, 18, 'herb', '!', 'Feuille de lune');
  entity(a, 'herb-2', 32, 11, 'herb', '!', 'Feuille de lune');
  entity(a, 'herb-3', 52, 20, 'herb', '!', 'Feuille de lune');
  entity(a, 'forest-chest', 42, 21, 'chest', '$', 'Le coffre d\'un éclaireur', { loot: { ironblade: 1, tonic: 2 }, gold: 9 });
  entity(a, 'runes', 50, 9, 'runes', '&', 'Le sanctuaire des racines');
  entity(a, 'to-abbey', 63, 7, 'portal', '>', 'Abbaye de Cendre', { to: 'abbey', tx: 2, ty: 14, needs: 'key' });
  return a;
}

function buildAbbey() {
  const a = map('abbey', 'Abbaye de Cendre', 'Ce qui veille sous la pierre', '.', 'stonefloor');
  for (const [x, y, w, h] of [[5, 3, 55, 1], [5, 23, 55, 1], [5, 3, 1, 10], [5, 16, 1, 8], [59, 3, 1, 21]]) rect(a, x, y, w, h, '#', 'stone', true);
  for (const x of [15, 27, 39, 51]) {
    stamp(a, x, 7, ['.---.', '|:::|', '|:::|', '`---`'], 'stone', true);
    stamp(a, x, 17, ['.---.', '|:::|', '|:::|', '`---`'], 'stone', true);
  }
  rect(a, 1, 13, 57, 3, ':', 'path');
  stamp(a, 50, 11, [' /\\___/\\ ', ' |  *  | ', ' |_____| '], 'gold', true);
  stamp(a, 10, 5, ['+--+'], 'wood', true);
  stamp(a, 31, 21, ['...:...:...'], 'magic');
  stamp(a, 20, 4, ['.  +  .'], 'magic');
  entity(a, 'to-forest-abbey', 1, 14, 'portal', '<', 'Le Parvis de Cendre', { to: 'forest', tx: FROM_ABBEY.x, ty: FROM_ABBEY.y });
  entity(a, 'shade-2', 22, 14, 'enemy', 's', 'Ombre affamée', { enemy: 'shade' });
  entity(a, 'shade-3', 38, 14, 'enemy', 's', 'Ombre affamée', { enemy: 'shade' });
  entity(a, 'sentinel', 54, 14, 'enemy', 'G', 'Gardien de Cendre', { enemy: 'sentinel' });
  entity(a, 'abbey-chest', 11, 20, 'chest', '$', 'Une cache sous les dalles', { loot: { mail: 1, tonic: 2 }, gold: 12 });
  entity(a, 'inscription', 32, 6, 'inscription', '?', 'Les mots du dernier veilleur');
  return a;
}

const builders = { map, stamp, rect, tree, house, entity };
const expansion = buildCampaignContent(builders, ITEMS);
expansion.areas.forEach(composeRegion);
// A region written as one file (src/regions) replaces its four screens. The old
// screens are kept aside: saves are moved off them, old painters tested on them.
export const LEGACY_SCREENS = {};
for (const region of ZONE_REGIONS) {
  const zone = buildZone(region), id = region.story.id;
  if (region.town) expansion.areas.splice(expansion.areas.findIndex(a => a.id === id + '.town') + 1, 0, zone);
  else for (const stage of ['wild', 'shrine', 'crypt', 'keep']) {
    const at = expansion.areas.findIndex(a => a.id === id + '.' + stage);
    LEGACY_SCREENS[id + '.' + stage] = expansion.areas.splice(at, 1, ...(stage === 'wild' ? [zone] : []))[0];
  }
  const way = expansion.areas.find(a => a.id === id + '.town').entities.find(e => e.id === id + '.out');
  Object.assign(way, { tx: zone.entry[0], ty: zone.entry[1] });
  // The dungeons of the region open from its zone, and so does its second refuge.
  expansion.areas.splice(expansion.areas.indexOf(zone) + 1, 0, ...lairsOf(region).map(buildLair), ...(region.hamlet ? [buildHamlet(region)] : []));
  for (const part of lairsOf(region)) { Object.assign(ENEMIES, lairEnemies(part)); Object.assign(ITEMS, lairItems(part, { weapon: ITEMS.ironblade, armor: ITEMS.mail })); }
}
Object.assign(ITEMS, expansion.items);
// The isles beyond Port-Lanterne, and the house of Kovak under its storm.
for (const isle of ISLES_PLAYED) {
  Object.assign(ENEMIES, isleEnemies(isle));
  if (isle.ember) ITEMS['isle.' + isle.id + '.ember'] = { name: isle.ember.name, kind: 'quest', art: [], description: isle.ember.text };
}
ITEMS['court.material'] = { name: 'Éclat de miroir', kind: 'material', art: [], description: 'Il garde un instant votre visage, puis se ravise. Le Miroitier de la Cour en fait des armes.' };
for (const [id, item] of Object.entries(FINE_ITEMS)) ITEMS[id] = item;
// Sewn at the end of a feast, to the measure of whoever wears it (`tempers`).
for (const suit of [...FEAST_ARMS, ...ORDER_ARMS]) ITEMS[suit.id] = { name: suit.name, kind: 'armor', power: forgedPower('armor', 1), price: 400, trait: suit.trait, art: [], label: '#', description: suit.text + ' Défense +' + forgedPower('armor', 1) + ', ou davantage : elle est coupée à vos mesures.' };
for (const arm of MASTER_ARMS) ITEMS[arm.id] = { name: arm.name, kind: arm.kind, power: forgedPower(arm.kind, MASTER_RANK), price: MASTER_GOLD, trait: arm.trait, art: [], label: arm.kind === 'weapon' ? '/' : '#',
  description: arm.text + (arm.kind === 'weapon' ? ' Attaque +' : ' Défense +') + forgedPower(arm.kind, MASTER_RANK) + '.' };
ITEMS['court.dawn'] = { name: 'Le premier matin', kind: 'quest', art: [], description: 'Tiède, et très léger. Il est à vous. Vous pouvez le donner.' };
for (const arm of COURT_ARMS) ITEMS[arm.id] = { name: arm.name, kind: arm.kind, power: forgedPower(arm.kind, arm.rank), price: 900 + arm.rank * 120, trait: arm.trait, art: [], label: arm.kind === 'weapon' ? '/' : '#',
  description: arm.text + (arm.kind === 'weapon' ? ' Attaque +' : ' Défense +') + forgedPower(arm.kind, arm.rank) + '.' };
const casting = { valombre: ['Loup des ronces', 'Ombre affamée'], citadel: ['Garde du trône', 'Courtisan fané'] };
const cast = like => casting[like] || REGION_BY_ID[like].foes.slice(0, 2);
Object.assign(ENEMIES, courtEnemies(cast));
// `overseas`: apart from the historical places, which the tests count and freeze.
const voyage = [...ISLES_PLAYED.map(buildIsle), ...buildCourt(cast, like => REGION_BY_ID[like]?.theme || like), ...buildEvenings(like => REGION_BY_ID[like]?.theme || like), buildRoad(), buildMeadow(), buildShore(), buildStage(), buildParty(), buildYard()].map(area => Object.assign(area, { overseas: true }));
// Rings and charms: known to the bag like any object, some waiting in a chest.
for (const [id, trinket] of Object.entries(TRINKETS)) {
  if (ITEMS[id]) throw new Error('Objet en double : ' + id);
  ITEMS[id] = trinket;
  if (trinket.from.market) trinket.price = 60 + 45 * REGION_BY_ID[trinket.from.market].rank;
}
for (const [id, item] of Object.entries(ITEMS)) if (ITEM_ART[id]) Object.assign(item, { art: ITEM_ART[id].lines, paint: ITEM_ART[id] });
ITEMS.cinderblade.trait = { burn: 0.25 };
Object.assign(ENEMIES, expansion.enemies);
// What a tale brings with a body, a rhythm and words of its own (`own` in its duel).
for (const { story, zone } of ZONE_REGIONS) for (const { foe, name, own } of zone.duels || []) if (own) ENEMIES[`${story.id}.${own.key}`] = { ...ENEMIES[`${story.id}.foe${foe}`], name, pattern: own.pattern, element: own.element };
Object.assign(ENEMIES, strayEnemies(), PRELUDE_ENEMIES, ACT_ENEMIES, noceEnemies(ENEMIES), largeEnemies(ENEMIES), confinsEnemies(ENEMIES), feteEnemies(ENEMIES), orderEnemies(ENEMIES), mateEnemies(ENEMIES));
const initialExpedition = { region: 'fen', seed: 1, run: 0 };
// The house opens on its first hall; a ferryman waits at the port of Port-Lanterne.
voyage.find(area => area.id === 'isle.cursed').entities.find(e => e.to === 'court.h1').tx = voyage.find(area => area.id === 'court.h1').entry[0];
voyage.find(area => area.id === 'isle.cursed').entities.find(e => e.to === 'court.h1').ty = voyage.find(area => area.id === 'court.h1').entry[1];
const floors = [1, 2, 3].map(depth => generateFloor(builders, initialExpedition, depth, REGIONS[0]));
// The small Roncenoire screen the large zone replaced. Not part of the world:
// the retired 2D painters are still tested against it.
export const LEGACY_FOREST = composeValombre(buildForest());
// Likewise the one-screen abbey the dungeon replaced.
export const LEGACY_ABBEY = composeValombre(buildAbbey());
const startingAreas = [composeValombre(buildVillage()), buildValombre(), buildAbbeyDungeon()]
  .map(area => ({ ...area, province: 'Valombre' }));
// Paint the historical square first: its base coat clears all outdoor roads.
extendClairval(startingAreas[0],{rect,tree,house});
// Street residents stay out of `area.entities`, so the historical maps keep their
// quest ids and the geometry fixture stays byte-for-byte identical.
for (const area of [...startingAreas, ...expansion.areas]) addTownsfolk(area);
marketFolk(startingAreas[0]);
const port = expansion.areas.find(area => area.id === 'coast.town');
port.crew = [{ id: 'coast.town.marin', x: 22, y: 20, type: 'ferry', glyph: 'V', name: 'Marin, passeur', art: 'orren', boat: 4 }];
// Once the eight fires burn, somebody opens a counter beside the well of Clairval.
startingAreas[0].crew = [{ id: 'village.puits', x: 28, y: 16, type: 'well', glyph: 'O', name: 'Le puits de Clairval' }, { id: 'village.tine', x: 26, y: 17, type: 'lostkeeper', glyph: 'O', name: 'Tine, objets perdus', art: 'bard', opens: 'finale' }];
// One interior hall per authored town facade. Built after the towns so the doors
// can read `houseLabels`, and kept out of the 45 historical fixed places.
const interiors = buildInteriors(builders, {
  WIDTH, HEIGHT,
  towns: [...startingAreas, ...expansion.areas],
  themeOf: town => (town.region ? REGION_BY_ID[town.region].theme : 'valombre'),
  provinceOf: town => town.province || (town.region ? REGION_BY_ID[town.region].name : null),
});
// The cottage beside the herbalist is a house of its own: its door leaves the hall of Lys.
Object.assign(startingAreas[0].doors.find(door => door.x === HOME_DOOR.x && door.y === HOME_DOOR.y), { id: 'door-home', name: 'Porte de la petite maison', to: HOME, tx: HOME_ENTRY.x, ty: HOME_ENTRY.y, gate: 'home' });
export const WORLD = Object.fromEntries([...startingAreas, buildPrelude(builders), ...expansion.areas, ...interiors, buildHome(), ...buildRooms(), ...voyage, ...floors].map(area => [area.id, area]));
// Last of all, once every place stands: the large things worth a detour.
for (const id of new Set(WONDERS.map(wonder => wonder.area))) raiseWonders(WORLD[id]);
layTable(WORLD.crossroads, WORLD.outlands);
hangGlasses(WORLD);
seatVisitors(voyage);
looseStrays(WORLD);
sowCrops(WORLD);
layAct(WORLD); layNoce(WORLD); layLarge(WORLD); layConfins(WORLD); layFete(WORLD); layFeasts(WORLD); layOrders(WORLD); layMates(WORLD);
export const ALL_ENTITIES = Object.values(WORLD).flatMap(area => area.entities);
for (const e of ALL_ENTITIES) if (e.type === 'chest' && inChest[e.id]) e.loot = { ...e.loot, [inChest[e.id]]: 1 };
for (const arm of COURT_ARMS) { const chest = ALL_ENTITIES.find(e => e.id === arm.chest); chest.loot = { ...chest.loot, [arm.id]: 1 }; }
export const ENTITY_IDS = new Set(ALL_ENTITIES.map(e => e.id));
const floorCache = new Map();
export function expeditionFloor(expedition, depth) {
  const key = [expedition.region, expedition.seed, expedition.run, expedition.deep || 0, depth].join(':');
  if (!floorCache.has(key)) {
    if (floorCache.size >= 32) floorCache.delete(floorCache.keys().next().value);
    floorCache.set(key, generateFloor(builders, expedition, depth, REGION_BY_ID[expedition.region]));
  }
  return floorCache.get(key);
}
export function areaFor(game) {
  return /^rift-[1-3]$/.test(game.area) ? expeditionFloor(game.campaign.expedition, Number(game.area.at(-1))) : WORLD[game.area];
}
export function walkable(areaId, x, y, expedition) {
  const area = expedition && /^rift-[1-3]$/.test(areaId) ? expeditionFloor(expedition, Number(areaId.at(-1))) : Object.hasOwn(WORLD, areaId) ? WORLD[areaId] : null;
  return !!area && Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && y < area.blocked.length && x < area.blocked[0].length && !area.blocked[y][x];
}
