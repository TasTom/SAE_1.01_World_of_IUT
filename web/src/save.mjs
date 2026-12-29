import { createGame, stats } from './engine.mjs';
import { WORLD, ITEMS, ALL_ENTITIES, walkable } from './world.mjs';
import { besideFixture } from './clairval-districts.mjs';
import { MAX_LEVEL, xpToNext } from './progression.mjs';
import { FROM_VILLAGE, FROM_ABBEY, ABBEY_ENTRY } from './valombre-zone.mjs';
import { newCampaign, REGIONS, ALL_REGIONS, REGION_BY_ID, QUESTS, DISCOVERIES } from './campaign-content.mjs';
import { DEFAULT_TRAVELER_APPEARANCE, TRAVELER_APPEARANCE_IDS } from './traveler-appearance.mjs';
import { ALL_ERRANDS, TOWN_EVENTS, TOWN_CHOICES } from './town-quests.mjs';
const stopsOf = race => ALL_ERRANDS.find(quest => quest.id === race.quest)?.race.stops;
import { TECHNIQUES, ARTS, READY_MAX, readyMax, isKnown, knownTechniques, newTechniques } from './techniques.mjs';
import { PATH_BY_ID, NODE_BY_ID, AFFINITIES, AFFINITY_MAX, treePoints, giftPoints, newPath } from './paths.mjs';
import { NEW_WORN, RINGS_MAX, TRINKETS, inChest } from './gear.mjs';
import { SET_OF } from './sets.mjs';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from './difficulty.mjs';
import { DELVE_ONE_TIME_IDS } from './dungeons.mjs';
import { ZONE_REGIONS } from './regions/index.mjs';
import { newSaga, SCENE_BY_ID, PACT_GIFTS, ENDINGS } from './saga.mjs';
import { validateBounties } from './bounties.mjs';
import { validateReserve, SHELVES } from './reserve.mjs';
import { validateHome, HOME, HOME_ENTRY } from './home.mjs';
import { validateTable } from './table.mjs';
import { DEED_IDS } from './deeds.mjs';
import { WONDER_IDS } from './wonders.mjs';
import { ORDEALS } from './ordeals/index.mjs';
import { validateStrays } from './strays.mjs';
import { validateTrades } from './trades.mjs';
import { validateAlmanac } from './almanac/rules.mjs';
import { validateOrders } from './orders/rules.mjs';
import { validateMates } from './mates/rules.mjs';
import { PAIRS } from './mates/pairs.mjs';
import { HINT_IDS } from './hints.mjs';
import { COURT_RANK_MAX } from './court.mjs';

export const SAVE_VERSION = 2;
// The regions written as one file replaced four screens each. A save made before
// that comes back in the zone, at the part that took the screen's place.
function leaveScreens(raw, discoveries) {
  for (const { story, zone } of ZONE_REGIONS) {
    if (raw.atlas >= zone.since || !zone.parts.at(-1).was) continue;
    const area = story.id + '.wild';
    const gone = new Map(zone.parts.map(part => [story.id + '.' + part.was, part.arrive]));
    const arrive = gone.get(raw.area);
    if (arrive) raw = { ...raw, area, x: arrive[0], y: arrive[1] };
    // An errand that asked for a visit to a screen now asks for something in the zone.
    for (const [screen, event] of Object.entries(zone.visits || {})) {
      if (!Array.isArray(raw.visited) || !raw.visited.includes(story.id + '.' + screen) || !Array.isArray(raw.townQuests?.events)) continue;
      raw = { ...raw, townQuests: { ...raw.townQuests, events: [...new Set([...raw.townQuests.events, event])] } };
    }
    if (Array.isArray(raw.visited)) raw = { ...raw, visited: [...new Set(raw.visited.map(id => (gone.has(id) ? area : id)))] };
    // A mystery already solved leaves its sluice up.
    if (discoveries.includes(story.id + '.puzzle') && Array.isArray(raw.looted)) {
      const gates = WORLD[area].entities.filter(e => e.type === 'gate').map(e => e.id);
      raw = { ...raw, looted: [...new Set([...raw.looted, ...gates])] };
    }
  }
  return raw;
}
// Keep the original storage namespace so existing users find their old slots.
const PREFIX = 'valombre.v1.';
const enemyIds = new Set(ALL_ENTITIES.filter(e => e.type === 'enemy' && !e.id.startsWith('rift-')).map(e => e.id));
const lootIds = new Set(ALL_ENTITIES.filter(e => ['chest', 'herb', 'resource', 'lever', 'brazier', 'gate', 'device', 'leftthing'].includes(e.type) && !e.id.startsWith('rift-')).map(e => e.id));
function besideDoor({ area, x, y }) {
  const door = WORLD[area]?.entities.find(e => e.id === area + '.lair');
  return door && !walkable(area, Math.round(x), Math.round(y)) && Math.abs(x - door.x) < 4 && Math.abs(y - door.y) < 5 ? { x: door.x, y: door.y + 2 } : { x, y };
}
const delveEnemyIds = new Set(ALL_ENTITIES.filter(e => e.type === 'enemy' && e.id.startsWith('rift-')).map(e => e.id));
const delveLootIds = new Set([
  ...ALL_ENTITIES.filter(e => e.type === 'chest' && e.id.startsWith('rift-')).map(e => e.id),
  ...DELVE_ONE_TIME_IDS,
]);
function requireValue(condition, message) { if (!condition) throw new Error(message); }
function integer(value, min = 0, max = 1000000) { return Number.isSafeInteger(value) && value >= min && value <= max; }
function record(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function idList(value, known) { return Array.isArray(value) && value.length <= known.size && new Set(value).size === value.length && value.every(id => known.has(id)); }

function validateCampaign(raw) {
  requireValue(record(raw), 'Campagne absente ou invalide.');
  const questIds = new Set(Object.keys(QUESTS));
  requireValue(idList(raw.accepted, questIds) && idList(raw.completed, questIds) && raw.completed.every(id => raw.accepted.includes(id)), 'Quêtes de campagne invalides.');
  requireValue(idList(raw.discoveries, DISCOVERIES) && record(raw.choices), 'Découvertes invalides.');
  const choices = {};
  for (const [key, value] of Object.entries(raw.choices)) {
    requireValue((Object.hasOwn(REGION_BY_ID, key) || key === 'finale') && integer(value, 0, 1), 'Décision narrative invalide.');
    choices[key] = value;
  }
  const cp = record(raw.checkpoint) ? besideFixture(WORLD[raw.checkpoint.area],raw.checkpoint) : raw.checkpoint;
  // A large zone or the prelude ridge holds fires of its own far from any town.
  requireValue(record(cp) && Object.hasOwn(WORLD, cp.area) && (WORLD[cp.area].safe || WORLD[cp.area].large || cp.area === 'prelude') && walkable(cp.area, cp.x, cp.y), 'Point de repos invalide.');
  const e = raw.expedition;
  requireValue(record(e) && Object.hasOwn(REGION_BY_ID, e.region) && integer(e.seed, 0, 4294967295) && integer(e.run) && integer(e.completed, 0, e.run) && typeof e.rewarded === 'boolean', 'Expédition invalide.');
  requireValue((e.deep === undefined || integer(e.deep, 1, SHELVES)) && (e.porter === undefined || (e.porter === true && e.deep > 0)), 'Descente invalide.');
  requireValue(idList(e.defeated, delveEnemyIds) && idList(e.looted, delveLootIds), 'État du donjon invalide.');
  requireValue(!e.rewarded || (e.completed > 0 && e.defeated.length === 15), 'Récompense de donjon incohérente.');
  requireValue(typeof raw.finale === 'boolean', 'Conclusion invalide.');
  return { accepted: [...raw.accepted], completed: [...raw.completed], discoveries: [...raw.discoveries], choices,
    checkpoint: { area: cp.area, x: cp.x, y: cp.y }, finale: raw.finale,
    expedition: { region: e.region, seed: e.seed, run: e.run, completed: e.completed, rewarded: e.rewarded, defeated: [...e.defeated], looted: [...e.looted], ...(e.deep ? { deep: e.deep } : {}), ...(e.porter ? { porter: true } : {}) } };
}

// A way, its tree and its affinities: nothing that the level has not paid for.
// A save from before the ways has none, and may choose one at a fire.
function validatePath(raw, level) {
  if (raw === undefined || raw === null) return null;
  requireValue(record(raw) && Object.hasOwn(PATH_BY_ID, raw.id) && record(raw.ranks) && record(raw.points), 'Voie invalide.');
  const sum = table => Object.values(table).reduce((a, b) => a + b, 0), ranks = Object.entries(raw.ranks);
  requireValue(ranks.every(([id, rank]) => { const node = Object.hasOwn(NODE_BY_ID, id) && NODE_BY_ID[id]; return node && node.path === raw.id && integer(rank, 1, node.ranks) && node.level <= level && (!node.step || raw.ranks[id.slice(0, -1) + node.step] > 0); }) && sum(raw.ranks) <= treePoints(level), 'Arbre de la voie invalide.');
  requireValue(Object.keys(raw.points).length === AFFINITIES.length && AFFINITIES.every(id => integer(raw.points[id], 0, AFFINITY_MAX)) && sum(raw.points) <= giftPoints(level), 'Affinités invalides.');
  return { ...newPath(raw.id), ranks: { ...raw.ranks }, points: { ...raw.points } };
}

// What practice and keepers teach is worked out again, never trusted from the
// file. A save from before the techniques starts with the first ones it earned.
function validateTechniques(raw, game) {
  if (raw === undefined) { game.techniques = newTechniques(); return { ...newTechniques(), ready: knownTechniques(game).slice(0, READY_MAX).map(t => t.id) }; }
  const all = new Set(TECHNIQUES.map(t => t.id));
  requireValue(record(raw) && idList(raw.bought, new Set(TECHNIQUES.filter(t => t.learn.master).map(t => t.id))) && idList(raw.ready, new Set(Object.keys(ARTS))) && raw.ready.length <= readyMax(game), 'Techniques invalides.');
  requireValue(record(raw.uses) && Object.entries(raw.uses).every(([id, count]) => all.has(id) && integer(count)), 'Pratique des techniques invalide.');
  game.techniques = { bought: [...raw.bought], ready: [...raw.ready], uses: { ...raw.uses } };
  requireValue(TECHNIQUES.every(t => isKnown(game, t) || !raw.uses[t.id]) && raw.ready.every(id => isKnown(game, ARTS[id])), 'Technique inconnue du voyageur.');
  return game.techniques;
}

// Rings, charm and reforged arms. A save from before them receives what waited
// in the chests it had already opened, and wears nothing yet.
function validateGear(raw, game) {
  if (raw.worn === undefined) {
    for (const id of game.looted) if (inChest[id]) game.bag[inChest[id]] = 1;
    return { worn: NEW_WORN(), tempers: {} };
  }
  const { worn, tempers = {} } = raw, owned = (id, kind) => TRINKETS[id]?.kind === kind && game.bag[id] > 0;
  requireValue(record(worn) && Array.isArray(worn.rings) && worn.rings.length <= RINGS_MAX && new Set(worn.rings).size === worn.rings.length
    && worn.rings.every(id => owned(id, 'ring')) && (worn.charm === null || owned(worn.charm, 'charm')), 'Anneaux ou talisman invalides.');
  requireValue(record(tempers) && Object.entries(tempers).every(([id, rank]) => ['weapon', 'armor'].includes(ITEMS[id]?.kind) && (ITEMS[id].trait || SET_OF[id]) && game.bag[id] > 0 && integer(rank, 1, Math.max(ALL_REGIONS.length, COURT_RANK_MAX))), 'Retrempe invalide.');
  return { worn: { rings: [...worn.rings], charm: worn.charm }, tempers: { ...tempers } };
}

// The great story, the deeds and the contracts: a save from before them starts afresh.
function validateSaga(raw = newSaga(), game) {
  requireValue(record(raw) && idList(raw.seen, new Set(Object.keys(SCENE_BY_ID))) && idList(raw.pacts, new Set(Object.keys(PACT_GIFTS))), 'Histoire de Kovak invalide.');
  requireValue(raw.ending === null || (ENDINGS.some(ending => ending.id === raw.ending) && game.defeated.includes('kovak')), 'Fin de l\'histoire invalide.');
  return { seen: [...raw.seen], pacts: [...raw.pacts], ending: raw.ending };
}

// Only copy explicitly supported plain data, never runtime UI or arbitrary keys.
export function validateState(raw) {
  requireValue(record(raw) && record(raw.player) && record(raw.flags) && record(raw.bag), 'Structure de sauvegarde invalide.');
  const appearance = raw.appearance ?? DEFAULT_TRAVELER_APPEARANCE;
  requireValue(TRAVELER_APPEARANCE_IDS.has(appearance), 'Apparence du voyageur invalide.');
  const campaign = validateCampaign(raw.campaign);
  // Roncenoire was one small screen before the large zone: a traveller saved
  // there comes back beside the way they would have used.
  if (raw.area === 'forest' && !(raw.atlas >= 2)) raw = { ...raw, ...(raw.x > 32 ? FROM_ABBEY : FROM_VILLAGE) };
  // The abbey was one screen too: the traveller comes back at its door.
  if (raw.area === 'abbey' && !(raw.atlas >= 3)) raw = { ...raw, ...ABBEY_ENTRY };
  raw = leaveScreens(raw, campaign.discoveries);
  raw = besideFixture(WORLD[raw.area],raw);
  // A dungeon door may now stand where the traveller stopped: step beside it.
  if (!(raw.atlas >= 8) && /\.wild$/.test(raw.area) && Number.isFinite(raw.x) && Number.isFinite(raw.y)) raw = { ...raw, ...besideDoor(raw) };
  // The little house gains a shelf now and then: whoever stood there is back at the door.
  if (raw.area === HOME && Number.isFinite(raw.x) && Number.isFinite(raw.y) && !walkable(HOME, Math.round(raw.x), Math.round(raw.y))) raw = { ...raw, ...HOME_ENTRY };
  // Positions are continuous: the tile under the hero must be open ground.
  requireValue(Number.isFinite(raw.x) && Number.isFinite(raw.y) && walkable(raw.area, Math.round(raw.x), Math.round(raw.y), campaign.expedition), 'Position de sauvegarde invalide.');
  requireValue(!String(raw.area).startsWith('rift-') || campaign.expedition.run > 0, 'Aucune expédition active.');
  requireValue(integer(raw.steps, 0, 2147483647), 'Compteur de déplacements invalide.');
  const p = raw.player;
  requireValue(integer(p.level, 1, MAX_LEVEL) && integer(p.xp, 0, p.level === MAX_LEVEL ? 0 : xpToNext(p.level) - 1) && integer(p.gold, 0, 2147483647), 'Progression invalide.');
  requireValue(record(p.skills) && ['blade', 'ember', 'guard'].every(key => integer(p.skills[key])), 'Compétences invalides.');
  requireValue(ITEMS[p.weapon]?.kind === 'weapon' && ITEMS[p.armor]?.kind === 'armor', 'Équipement invalide.');
  // Keepers add small permanent bonuses; saves written before this rule load with none.
  const bonus = raw.bonus ?? { attack: 0, armor: 0, hp: 0, mana: 0 };
  requireValue(record(bonus) && ['attack', 'armor', 'hp', 'mana'].every(key => integer(bonus[key], 0, 100)), 'Bonus de gardien invalide.');
  const services = raw.services ?? [];
  requireValue(Array.isArray(services) && services.length <= 64 && new Set(services).size === services.length
    && services.every(id => typeof id === 'string' && Object.hasOwn(WORLD, id) && WORLD[id].interior), 'Services de gardien invalides.');
  // Street errands are additive: saves written before them load with none taken.
  const townQuests = raw.townQuests ?? { accepted: [], completed: [], events: [], choices: {} };
  const townQuestIds = new Set(ALL_ERRANDS.map(quest => quest.id));
  requireValue(record(townQuests) && idList(townQuests.accepted, townQuestIds) && idList(townQuests.completed, townQuestIds)
    && townQuests.completed.every(id => townQuests.accepted.includes(id)), 'Quêtes de rue invalides.');
  requireValue(Array.isArray(townQuests.events) && townQuests.events.length <= TOWN_EVENTS.size
    && new Set(townQuests.events).size === townQuests.events.length
    && townQuests.events.every(event => TOWN_EVENTS.has(event)), 'Événements de rue invalides.');
  const townChoices = townQuests.choices ?? {};
  requireValue(record(townChoices)
    && Object.entries(townChoices).every(([id, value]) => TOWN_CHOICES[id]?.has(value)), 'Choix de rue invalides.');
  const race = townQuests.race ?? null;
  requireValue(race === null || (record(race) && townQuests.accepted.includes(race.quest) && ALL_ERRANDS.some(quest => quest.id === race.quest && quest.race) && integer(race.from, 0, 2147483647)
    && (stopsOf(race)?.length ? integer(race.at, 0, stopsOf(race).length - 1) : race.at === undefined)), 'Course invalide.');
  const swap = townQuests.swap ?? null;
  requireValue(swap === null || (record(swap) && townQuests.accepted.includes(swap.quest) && ALL_ERRANDS.some(quest => quest.id === swap.quest && quest.swap && Object.hasOwn(quest.swap.things, swap.held))), 'Échange invalide.');
  const row = townQuests.row ?? null;
  requireValue(row === null || (record(row) && townQuests.accepted.includes(row.quest) && ALL_ERRANDS.some(quest => quest.id === row.quest && quest.row && integer(row.lit, 1, quest.row.order.length - 1))), 'Suite de feux invalide.');
  const lead = townQuests.lead ?? null, led = lead && ALL_ERRANDS.find(quest => quest.id === lead.quest)?.lead;
  requireValue(lead === null || (record(lead) && led && townQuests.accepted.includes(lead.quest) && !townQuests.events.includes('lead:' + lead.quest) && integer(lead.looks, 0, led.looks - 1) && integer(lead.from, 0, 2147483647)
    && [lead.x, lead.y].every(v => Number.isFinite(v) && v >= 0 && v < 1000)), 'Marche invalide.');
  const trial = townQuests.trial ?? null;
  requireValue(trial === null || (record(trial) && Object.hasOwn(ORDEALS, trial.quest) && townQuests.accepted.includes(trial.quest) && !townQuests.events.includes('trial:' + trial.quest) && record(trial.state)
    && JSON.stringify(trial.state).length < 2000 && ORDEALS[trial.quest].valid(trial.state) === true), 'Épreuve invalide.');
  const bag = {};
  for (const [key, count] of Object.entries(raw.bag)) {
    requireValue(Object.hasOwn(ITEMS, key) && integer(count, 0, 1000000), 'Objet ou quantité invalide.');
    bag[key] = count;
  }
  requireValue(bag[p.weapon] > 0 && bag[p.armor] > 0, 'Équipement absent de l\'inventaire.');
  const booleans = ['metMira', 'herbsAccepted', 'herbsReturned', 'ending'];
  requireValue(booleans.every(key => typeof raw.flags[key] === 'boolean') && integer(raw.flags.runeStep, 0, 3), 'État des quêtes invalide.');
  requireValue(idList(raw.defeated, enemyIds) && idList(raw.looted, lootIds), 'État du monde invalide.');
  requireValue(idList(raw.visited, new Set(Object.keys(WORLD))) && raw.visited.includes(raw.area), 'Régions visitées invalides.');
  requireValue(raw.fading === undefined || (record(raw.fading) && Object.entries(raw.fading).every(([id, left]) => raw.looted.includes(id) && integer(left, 1, 1000))), 'Ce qui se défait est invalide.');
  requireValue(!raw.flags.herbsReturned || raw.flags.herbsAccepted, 'Quête secondaire incohérente.');
  requireValue(!bag.key || raw.flags.runeStep === 3, 'État des runes incohérent.');
  requireValue(!bag.ember || raw.defeated.includes('sentinel'), 'État de la braise incohérent.');
  requireValue(!raw.flags.ending || (bag.ember > 0 && raw.flags.metMira), 'Fin de chapitre incohérente.');
  requireValue(!campaign.finale || (raw.flags.ending && raw.defeated.includes('last-king') && REGIONS.every(r => campaign.completed.includes(r.id + '.main'))), 'Conclusion de campagne incohérente.');
  for (const r of ALL_REGIONS) if (campaign.completed.includes(r.id + '.main')) requireValue(bag[r.id + '.relic'] > 0 && campaign.discoveries.includes(r.id + '.puzzle') && raw.defeated.includes(r.id + '.keep.foe'), 'Feu régional incohérent.');
  const game = createGame();
  Object.assign(game, { area: raw.area, x: raw.x, y: raw.y, steps: raw.steps, bag, appearance,
    bonus: { ...bonus }, services: [...services],
    townQuests: { accepted: [...townQuests.accepted], completed: [...townQuests.completed],
      events: [...townQuests.events], choices: { ...townChoices }, ...(race ? { race: { quest: race.quest, from: race.from, ...(race.at === undefined ? {} : { at: race.at }) } } : {}), ...(swap ? { swap: { quest: swap.quest, held: swap.held } } : {}), ...(row ? { row: { quest: row.quest, lit: row.lit } } : {}),
      ...(lead ? { lead: { quest: lead.quest, x: lead.x, y: lead.y, looks: lead.looks, from: lead.from } } : {}), ...(trial ? { trial: { quest: trial.quest, state: structuredClone(trial.state) } } : {}) },
    defeated: [...raw.defeated], looted: [...raw.looted], visited: [...raw.visited], campaign, ...(raw.fading && Object.keys(raw.fading).length ? { fading: { ...raw.fading } } : {}) });
  game.player = { level: p.level, xp: p.xp, gold: p.gold, hp: p.hp, mana: p.mana,
    weapon: p.weapon, armor: p.armor, skills: { blade: p.skills.blade, ember: p.skills.ember, guard: p.skills.guard } };
  game.path = validatePath(raw.path, p.level);
  game.techniques = validateTechniques(raw.techniques, game);
  Object.assign(game, validateGear(raw, game));
  game.saga = validateSaga(raw.saga, game);
  requireValue(raw.deeds === undefined || idList(raw.deeds, DEED_IDS), 'Exploits invalides.');
  game.deeds = [...(raw.deeds || [])];
  game.bounties = validateBounties(raw.bounties, requireValue);
  game.reserve = validateReserve(raw.reserve, requireValue);
  game.home = validateHome(raw.home, requireValue, raw.flags.ending);
  game.table = validateTable(raw.table, game, requireValue);
  game.strays = validateStrays(raw.strays, requireValue);
  game.trades = validateTrades(raw.trades, raw.steps, requireValue);
  game.almanac = validateAlmanac(raw.almanac, raw.steps, requireValue);
  game.orders = validateOrders(raw.orders, requireValue);
  game.mates = validateMates(raw.mates, requireValue, raw.steps, Object.keys(PAIRS));
  // Someone already on the road does not need the first lessons.
  requireValue(raw.wonders === undefined || idList(raw.wonders, WONDER_IDS), 'Merveilles invalides.');
  game.wonders = [...(raw.wonders || [])];
  requireValue(raw.hints === undefined || idList(raw.hints, HINT_IDS), 'Conseils invalides.');
  game.hints = raw.hints ? [...raw.hints] : raw.flags.metMira ? [...HINT_IDS] : [];
  game.difficulty = raw.difficulty ?? DEFAULT_DIFFICULTY;
  requireValue(Object.hasOwn(DIFFICULTIES, game.difficulty), 'Difficulté inconnue.');
  const maximum = stats(game);
  requireValue(integer(p.hp, 1, maximum.maxHp) && integer(p.mana, 0, maximum.maxMana), 'Vie ou aura invalide.');
  for (const key of booleans) game.flags[key] = raw.flags[key];
  game.flags.runeStep = raw.flags.runeStep;
  requireValue(Array.isArray(raw.log) && raw.log.length <= 12 && raw.log.every(s => typeof s === 'string' && s.length <= 300 && /^[ -~À-ÿŒœ]*$/.test(s)), 'Journal invalide.');
  game.log = [...raw.log];
  return game;
}

export function snapshot(game) {
  requireValue(game.ui?.kind !== 'combat', 'Terminez le combat avant de sauvegarder.');
  const { ui: _ui, ...data } = game;
  const clean = validateState(data);
  const { ui: _runtime, ...state } = clean;
  return state;
}

// Corruption detection, not a security or anti-cheat mechanism.
function checksum(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function encode(game, now = new Date()) {
  const payload = { format: 'valombre-ascii', version: SAVE_VERSION, savedAt: now.toISOString(), state: snapshot(game) };
  return JSON.stringify({ ...payload, checksum: checksum(JSON.stringify(payload)) });
}

// A journey through every land runs past a hundred thousand characters.
export const SAVE_LIMIT = 1000000;

export function decode(text) {
  requireValue(typeof text === 'string' && text.length <= SAVE_LIMIT, 'Fichier de sauvegarde trop volumineux.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('Fichier JSON illisible ou incomplet.'); }
  requireValue(record(data) && data.format === 'valombre-ascii', 'Ce fichier n\'est pas une sauvegarde de Kavok World.');
  requireValue(data.version === 1 || data.version === SAVE_VERSION, 'Version de sauvegarde non prise en charge.');
  requireValue(typeof data.savedAt === 'string' && data.savedAt.length <= 40 && Number.isFinite(Date.parse(data.savedAt)), 'Date de sauvegarde invalide.');
  const payload = { format: data.format, version: data.version, savedAt: data.savedAt, state: data.state };
  requireValue(data.checksum === checksum(JSON.stringify(payload)), 'Sauvegarde endommagée : empreinte incorrecte.');
  const state = data.version === 1 ? { ...data.state, campaign: newCampaign() } : data.state;
  return { game: validateState(state), savedAt: data.savedAt, migrated: data.version !== SAVE_VERSION };
}

function slotKey(slot) {
  requireValue(['manual', 'auto'].includes(slot), 'Emplacement de sauvegarde inconnu.');
  return PREFIX + slot;
}

export function saveSlot(storage, slot, game) {
  try {
    const key = slotKey(slot), text = encode(game);
    storage.setItem(key + '.tmp', text);
    decode(storage.getItem(key + '.tmp'));
    const old = storage.getItem(key);
    if (old) {
      let validOld = false;
      try { decode(old); validOld = true; } catch { /* Preserve any existing good backup. */ }
      if (validOld) storage.setItem(key + '.bak', old);
    }
    // A setItem replaces one key as a single operation. Backup comes first.
    storage.setItem(key, text);
    try { storage.removeItem(key + '.tmp'); } catch { /* The completed save is already durable. */ }
    return { ok: true };
  } catch (error) { return { ok: false, error: error.message || 'Stockage indisponible. Exportez votre sauvegarde.' }; }
}

export function loadSlot(storage, slot) {
  let firstError = '';
  for (const suffix of ['', '.bak']) {
    try {
      const text = storage.getItem(slotKey(slot) + suffix);
      if (!text) continue;
      return { ok: true, ...decode(text), slot, recovered: suffix === '.bak' };
    } catch (error) { firstError ||= error.message; }
  }
  return { ok: false, error: firstError || 'Aucune sauvegarde dans cet emplacement.' };
}

export function loadLatest(storage) {
  const slots = ['manual', 'auto'].map(slot => loadSlot(storage, slot));
  return slots.filter(s => s.ok).sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))[0]
    || { ok: false, error: slots.find(s => !s.error.startsWith('Aucune'))?.error || 'Aucune sauvegarde.' };
}
