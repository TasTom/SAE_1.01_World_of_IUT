// Authored regions, people, mysteries and consequences. Names are working titles.
import { regionBand, sizeFoe, keeperCasts, xpShare, tierOf, isGreat, foeLevel, bossLevel } from './region-balance.mjs';
import { FAR_REGIONS as FAR_FILES } from './regions/index.mjs';
import { layTown } from './town-plan.mjs';
import MARCHES from './regions/fen.mjs';
import PEAKS from './regions/peaks.mjs';
import COAST from './regions/coast.mjs';
import DUNES from './regions/dunes.mjs';
import FROST from './regions/frost.mjs';
import SYLVE from './regions/wild.mjs';
import ASH from './regions/ash.mjs';
import VEIL from './regions/veil.mjs';
import MOOR from './regions/moor.mjs';
import { de } from './words.mjs';
export const REGIONS = [
  MARCHES.story,
  PEAKS.story,
  COAST.story,
  DUNES.story,
  FROST.story,
  SYLVE.story,
  ASH.story,
  VEIL.story,
];

// The ninth route opens after the eight fires are rekindled. It is authored like
// the others but stays outside the main arc: the Citadel keeps its eight-fire
// gate, so existing saves and their campaign progress remain valid.
export const EPILOGUE_REGIONS = [
  MOOR.story,
];

// Beyond Ventepierre: each of these lives whole in its own file.
export const FAR_REGIONS = FAR_FILES.filter(region => region.land !== 'third').map(region => region.story);
// Beyond the first beach, on the land without a name: neither the road, nor the count, nor
// the ending of the Confins wait for them.
export const THIRD_REGIONS = FAR_FILES.filter(region => region.land === 'third').map(region => region.story);

export const ALL_REGIONS = [...REGIONS, ...EPILOGUE_REGIONS, ...FAR_REGIONS, ...THIRD_REGIONS];
export const REGION_BY_ID = Object.fromEntries(ALL_REGIONS.map(r => [r.id, r]));

// Hand-authored colored prototypes for the later regions. Generated art keeps
// its own ids and provenance; these ids are merged by art.mjs at display time.
const REGION_ART = {
  coast: ['coast-keeper', 'coast-boss'],
  dunes: ['dunes-keeper', 'dunes-boss'],
  frost: ['frost-keeper', 'frost-boss'],
  wild: ['wild-keeper', 'wild-boss'],
  ash: ['ash-keeper', 'ash-boss'],
  veil: ['veil-keeper', 'veil-boss'],
};
for (const region of ALL_REGIONS) {
  const art = REGION_ART[region.id];
  if (art) { region.keeperArt = art[0]; region.bossArt = art[1]; }
}
export const QUESTS = Object.fromEntries(ALL_REGIONS.flatMap(r => [
  { id: r.id + '.main', region: r.id, kind: 'main', name: r.main, xp: xpShare(r.rank, 'main'), gold: 45 + r.rank * 20 },
  { id: r.id + '.supplies', region: r.id, kind: 'supplies', name: 'Des ressources pour ' + r.town, xp: xpShare(r.rank, 'supplies'), gold: 20 + r.rank * 12 },
  { id: r.id + '.memory', region: r.id, kind: 'memory', name: 'Les deux mémoires / ' + r.name, xp: xpShare(r.rank, 'memory'), gold: 20 + r.rank * 10 },
]).map(q => [q.id, q]));
export const DISCOVERIES = new Set(ALL_REGIONS.flatMap(r => [r.id + '.lore1', r.id + '.lore2', r.id + '.puzzle']));
export const RECIPES = Object.fromEntries(ALL_REGIONS.flatMap(r => [
  { id: r.id + '.weapon', output: r.id + '.weapon', region: r.id, count: 1, cost: 4, gold: 40 + r.rank * 30 },
  { id: r.id + '.armor', output: r.id + '.armor', region: r.id, count: 1, cost: 3, gold: 30 + r.rank * 25 },
  { id: r.id + '.elixir', output: 'elixir', region: r.id, count: 1, cost: 1, gold: 8 + r.rank * 6 },
]).map(recipe => [recipe.id, recipe]));

export function newCampaign() {
  return { accepted: [], completed: [], discoveries: [], choices: {}, checkpoint: { area: 'village', x: 30, y: 19 },
    finale: false, expedition: { region: 'fen', seed: 1, run: 0, completed: 0, rewarded: false, defeated: [], looted: [] } };
}

export function buildCampaignContent(api, baseItems) {
  const { map, stamp, rect, tree, house, entity } = api;
  const areas = [], items = {}, enemies = {};
  items.elixir = { ...baseItems.tonic, name: 'Élixir de soin', healing: 55, price: 18, description: 'Rend 55 PV, ou près de la moitié de la vie si c\'est davantage.' };
  baseItems.tonic.healing = 18;

  function road(a) { rect(a, 1, 13, 63, 3, ':', 'path'); rect(a, 30, 2, 3, 23, ':', 'path'); }
  function portal(a, id, x, y, to, tx, ty, name, extra = {}) { entity(a, id, x, y, 'portal', '>', name, { to, tx, ty, ...extra }); }
  function decorate(a, r, index) {
    const spots = [
      [[4, 3], [15, 5], [36, 3], [51, 5], [5, 19], [38, 20], [53, 19]],
      [[5, 5], [18, 3], [39, 5], [54, 3], [4, 20], [21, 19], [53, 20]],
      [[6, 4], [19, 6], [38, 3], [51, 6], [5, 19], [35, 21], [52, 19]],
      [[3, 3], [16, 6], [37, 5], [53, 3], [3, 20], [22, 20], [45, 21]],
    ][index % 4];
    for (const [x, y] of spots) {
      if (['forest', 'marsh'].includes(r.theme)) tree(a, x, y);
      else if (r.theme === 'mountain') stamp(a, x, y, ['   /|   ', '  /:|   ', ' /::|_  ', '/_____| '], 'stone', true);
      else if (r.theme === 'desert') stamp(a, x, y, [' .-..-. ', '(::::::)', ' `----` '], 'sand', true);
      else if (r.theme === 'snow') stamp(a, x, y, ['  /|   ', ' /::|  ', '/____| ', '  ||   '], 'snow', true);
      else if (r.theme === 'coast') stamp(a, x, y, [' ~~..~~ ', '~..~~..~', ' ~~..~~ '], 'water', true);
      else if (r.theme === 'volcanic') stamp(a, x, y, [' /^^| ', '/:~~:|', '|____|'], 'lava', true);
      else if (r.theme === 'moor') stamp(a, x, y, [' .|. ', ' | | ', '  "  '], 'moss', true);
      else stamp(a, x, y, ['  /|  ', ' /:|  ', '<::|> ', ' |_|  '], 'crystal', true);
    }
  }
  for (const r of ALL_REGIONS) {
    const rank = r.rank, n = tierOf(rank), mat = r.id + '.material', file = FAR_FILES.find(region => region.story === r);
    items[mat] = { name: r.material, kind: 'material', art: [' .--.', '< ** >', ' `--`'], description: 'Ressource régionale. Artisanat, remèdes et reconstruction.' };
    items[r.id + '.relic'] = { name: r.relic, kind: 'quest', art: ['  _*_ ', ' /   |', '| [*]|', ' |___/'], description: 'Un vestige ' + de(r.name) + '. Conservez-le pour ' + r.keeper + '.' };
    items[r.id + '.weapon'] = { ...baseItems.ironblade, name: r.weapon, power: 7 + n * 3, price: 140 + n * 50, description: 'Arme régionale. Attaque +' + (7 + n * 3) + '. Fabriquable à l\'atelier.' };
    items[r.id + '.armor'] = { ...baseItems.mail, name: r.armor, power: 2 + n * 2, price: 110 + n * 40, description: 'Protection régionale. Défense +' + (2 + n * 2) + '. Fabriquable à l\'atelier.' };
    for (let i = 0; i < r.foes.length; i++) enemies[r.id + '.foe' + i] = {
      name: r.foes[i], // In the great regions a fight lasts long enough to show its trick, and bites less.
      ...sizeFoe(foeLevel(rank, i), n, (isGreat(rank) ? 6.4 : 3) + (i % 2) * 0.6, (isGreat(rank) ? 0.11 : 0.17) + (i % 2) * 0.01, i % 2 ? 0 : Math.floor(n / 2)),
      xp: xpShare(rank, 'foe'), gold: 7 + n * 4,
      art: i % 2 ? 'shade' : 'wolf', label: i % 2 ? 's' : 'w', armor: i % 2 ? n : 0, ward: i % 2 ? 0 : Math.floor(n / 2),
      pattern: file?.habits?.foes[i] || [
        ['attack', 'venom', 'heavy'],
        ['attack', 'drain', 'heavy'],
        ['attack', 'sunder', 'heavy'],
        ['attack', 'drain', 'sunder'],
      ][(n + i) % 4],
      material: mat,
    };
    enemies[r.id + '.boss'] = { name: r.boss, ...sizeFoe(bossLevel(rank), n, keeperCasts(n, 9), 0.17, n + 2), xp: xpShare(rank, 'boss'), gold: 25 + n * 10, art: r.bossArt || 'sentinel', label: 'G', boss: true, armor: n + 2, ward: n + 2,
      pattern: file?.habits?.boss || (n % 2 ? ['attack', 'drain', 'heavy', 'venom', 'mend'] : ['attack', 'sunder', 'heavy', 'drain', 'mend']), material: mat };
    for (let floor = 1; floor <= 3; floor++) enemies[r.id + '.delve' + floor] = {
      ...enemies[r.id + '.foe' + (floor % 2)], name: ['Guetteur', 'Errant', 'Geôlier'][floor - 1] + ' des profondeurs / ' + r.town,
      ...sizeFoe(regionBand(rank).from + (isGreat(rank) ? floor * 2 : floor - 1), n, 1.8 + floor * 0.25, 0.06 + floor * 0.01, Math.floor(n / 2)), xp: xpShare(rank, 'delveFoe'), gold: 2 + n,
    };

    const ground = r.theme === 'desert' ? ':' : r.theme === 'snow' ? '*' : r.theme === 'volcanic' ? ',' : '.';
    const color = file?.town.ground || ({ desert: 'sand', snow: 'snowground', volcanic: 'ash', crystal: 'stonefloor' })[r.theme] || 'grass';
    const levels = regionBand(rank).from + ' à ' + regionBand(rank).to;
    const town = map(r.id + '.town', r.town, r.relief, ground, color);
    Object.assign(town, { safe: true, region: r.id, levels }); road(town);
    house(town, 6, 3, 'ATELIER'); house(town, 43, 3, 'AUBERGE');
    if (!file) {
      stamp(town, 10, 21, ['* . * . * . * . *'], 'flower');
      stamp(town, 42, 20, ['.---.   .---.', '| o |---| o |', '`---`   `---`'], 'wood', true);
    }
    entity(town, r.id + '.keeper', 32, 11, 'questgiver', 'Q', r.keeper, { region: r.id });
    entity(town, r.id + '.workshop', 15, 11, 'workshop', 'F', 'Atelier ' + de(r.town), { region: r.id });
    entity(town, r.id + '.market', 49, 11, 'market', 'L', 'Marché ' + de(r.town), { region: r.id });
    entity(town, r.id + '.camp', 31, 19, 'camp', '*', 'Le feu ' + de(r.town), { region: r.id });
    entity(town, r.id + '.rift', 31, 5, 'rift', '&', 'Entrée des profondeurs', { region: r.id });
    // On the land without a name each region is reached from the one before.
    const before = FAR_FILES.find(region => region.zone.onward?.to === r.id);
    if (before) portal(town, r.id + '.home', 1, 14, before.story.id + '.wild', ...before.zone.onward.land, before.story.name);
    else if (file?.land === 'third') portal(town, r.id + '.home', 1, 14, 'large.greve', 30, 9, 'La Première plage');
    else portal(town, r.id + '.home', 1, 14, file ? 'outlands' : 'crossroads', 31, 22, file ? 'Relais des Confins' : 'Carrefour des Veilleurs');
    portal(town, r.id + '.out', 63, 14, r.id + '.wild', 2, 14, r.places[0]);
    areas.push(town);
    // Never had the four screens of the older regions: world.mjs adds the zone.
    if (file) { layTown(town, file); continue; }

    const stages = ['wild', 'shrine', 'crypt', 'keep'];
    stages.forEach((stage, i) => {
      const a = map(r.id + '.' + stage, r.places[i], r.name + ' / niveaux ' + levels, ground, i >= 2 ? 'stonefloor' : color);
      Object.assign(a, { region: r.id, safe: false, levels }); road(a); decorate(a, r, i);
      if (i >= 2) {
        for (const x of [9, 24, 40, 55]) stamp(a, x, 8, ['.---.', '|:::|', '|:::|', '`---`'], 'stone', true);
        stamp(a, 35, 20, ['+--------+', '| []  [] |', '+--------+'], 'stone', true);
      }
      portal(a, r.id + '.' + stage + '.back', 1, 14, i ? r.id + '.' + stages[i - 1] : town.id, 62, 14, i ? r.places[i - 1] : r.town);
      if (i < 3) portal(a, r.id + '.' + stage + '.next', 63, 14, r.id + '.' + stages[i + 1], 2, 14, r.places[i + 1], i === 2 ? { discovery: r.id + '.puzzle' } : {});
      if (i !== 1) entity(a, r.id + '.' + stage + '.foe', 23 + i * 7, 14, 'enemy', i === 3 ? 'G' : 's', i === 3 ? r.boss : r.foes[i % 2], { enemy: r.id + (i === 3 ? '.boss' : '.foe' + (i % 2)) });
      if (i === 0) entity(a, r.id + '.relic-cache', 49, 20, 'chest', '$', r.relic, { loot: { [r.id + '.relic']: 1, elixir: 1 }, gold: 15 + n * 3 });
      if (i < 3) entity(a, r.id + '.resource' + i, i % 2 ? 49 : 12, 18, 'resource', '!', r.material, { item: mat, amount: 3 });
      if (i === 1) {
        entity(a, r.id + '.lore1', 30, 8, 'lore', '?', 'Première mémoire / ' + r.name, { region: r.id, page: 0 });
        entity(a, r.id + '.puzzle', 33, 19, 'puzzle', '&', r.places[1], { region: r.id });
        entity(a, r.id + '.stranger', 15, 14, 'storychoice', 'B', r.stranger, { region: r.id });
      }
      if (i === 2) {
        entity(a, r.id + '.lore2', 32, 6, 'lore', '?', 'Seconde mémoire / ' + r.name, { region: r.id, page: 1 });
        entity(a, r.id + '.supply-cache', 12, 23, 'chest', '$', 'Une cache oubliée', { loot: { elixir: 1, [mat]: 2 }, gold: 20 + n * 4 });
      }
      areas.push(a);
    });
  }
  const hub = map('crossroads', 'Carrefour des Veilleurs', 'Huit routes, huit feux, et une pierre qui attend', '.', 'grass');
  hub.safe = true; road(hub);
  REGIONS.forEach((r, i) => {
    const x = 7 + (i % 4) * 15, y = i < 4 ? 5 : 20;
    rect(hub, x - 1, i < 4 ? 5 : 14, 3, i < 4 ? 10 : 7, ':', 'path');
    portal(hub, 'road.' + r.id, x, y, r.id + '.town', 2, 14, r.name);
    stamp(hub, x - 3, i < 4 ? 3 : 23, [r.town.slice(0, 12)], 'gold');
  });
  portal(hub, 'road.clairval', 31, 25, 'village', 30, 2, 'Clairval');
  portal(hub, 'road.citadel', 31, 1, 'citadel', 2, 14, 'La Citadelle du dernier roi', { finalGate: true });
  // The ninth road lives in the door side-channel: the historical crossroads
  // entity list stays byte-for-byte identical, and the stone opens only once
  // the eight regional fires are rekindled.
  (hub.doors ??= []).push({
    id: 'road.moor', x: 31, y: 17, type: 'door', glyph: 'P',
    name: 'La pierre des Hautes-Landes', to: 'moor.town', tx: 2, ty: 14, gate: 'eight-fires',
  });
  entity(hub, 'world-guide', 47, 14, 'worldguide', 'Q', 'Le conseil des routes');
  areas.push(hub);
  // The inn at the end of the known roads, beyond Ventepierre.
  const relay = map('outlands', 'Le Relais des Confins', 'Au-delà de Ventepierre, les cartes sont blanches', '.', 'grass');
  relay.safe = true; road(relay);
  // Four roads to the north, four to the south, and the ninth goes on where the others stop.
  FAR_REGIONS.forEach((r, i) => {
    if (i === 8) { portal(relay, 'road.' + r.id, 62, 14, r.id + '.town', 2, 14, r.name); return; }
    if (i > 8) throw new Error('Le Relais des Confins n\'a plus de place pour ' + r.name);
    const x = 7 + (i % 4) * 15, y = i < 4 ? 5 : 20;
    rect(relay, x - 1, i < 4 ? 5 : 14, 3, i < 4 ? 10 : 7, ':', 'path');
    portal(relay, 'road.' + r.id, x, y, r.id + '.town', 2, 14, r.name);
  });
  portal(relay, 'outlands.back', 31, 25, 'moor.town', 31, 22, 'Ventepierre');
  entity(relay, 'outlands.camp', 31, 19, 'camp', '*', 'Le feu du Relais');
  entity(relay, 'outlands-guide', 47, 17, 'farguide', 'T', 'Tiphaine, tenancière du Relais');
  const wood = [[10, 3], [12, 8], [15, 4], [25, 3], [24, 8], [40, 3], [43, 8], [55, 3], [59, 7], [1, 19], [12, 22], [14, 18], [26, 22], [41, 19], [44, 22], [57, 22], [59, 18]];
  for (const [x, y] of wood) tree(relay, x, y);
  areas.push(relay);
  const ventepierre = areas.find(a => a.id === 'moor.town');
  (ventepierre.doors ??= []).push({ id: 'road.outlands', x: 31, y: 24, type: 'door', glyph: '^',
    name: 'La passe des Confins', to: 'outlands', tx: 31, ty: 24, gate: 'ninth-fire' });
  const citadel = map('citadel', 'La Citadelle du dernier roi', 'Les histoires se rencontrent ici', '.', 'stonefloor'); road(citadel);
  for (const x of [8, 20, 36, 49]) stamp(citadel, x, 5, ['+----+', '|/||/|', '|/||/|', '+----+'], 'crystal', true);
  portal(citadel, 'citadel.back', 1, 14, 'crossroads', 31, 2, 'Carrefour des Veilleurs');
  entity(citadel, 'last-king', 51, 14, 'enemy', 'G', 'Le Dernier Roi', { enemy: 'last-king' });
  entity(citadel, 'world-ending', 58, 14, 'worldending', '&', 'Le foyer des histoires');
  // The king waits behind the eight fires.
  enemies['last-king'] = { name: 'Le Dernier Roi', ...sizeFoe(regionBand(8).to + 1, 8, 12, 0.18, 12), armor: 12, ward: 12, xp: xpShare(9, 'boss'), gold: 250, art: 'sentinel', label: 'G', boss: true, pattern: ['attack', 'drain', 'heavy', 'mend'] };
  areas.push(citadel);
  // Specific encounters only: the already-created expedition foes retain their art.
  enemies['fen.foe0'].art = 'leech';
  enemies['peaks.boss'].art = 'colossus';
  return { areas, items, enemies };
}
