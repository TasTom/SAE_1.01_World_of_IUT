import { ATLAS } from './regions/index.mjs';
import { WORLD, ITEMS, ENEMIES, REGIONS, walkable, areaFor } from './world.mjs';
import { MAX_LEVEL, xpToNext, teachesAt } from './progression.mjs';
import { newCampaign, REGION_BY_ID } from './campaign-content.mjs';
import { xpShare, priceAt, regionBand } from './region-balance.mjs';
import { hallLevels } from './court.mjs';
import { troubledBy } from './evenings.mjs';
import { eveningInteract } from './evenings-play.mjs';
import { campaignInteract, campaignChoose, campaignObjective, completedRegions } from './campaign.mjs';
import { pageGiven } from './registry.mjs';
import { ALL_ERRANDS, LAIR_ADVICE, questOpen, TOWN_QUEST_BY_ID, newTownQuests, townQuestFor, townQuestStatus, recordTownEvent, taleLine, echoOf, afterOf, raceLeft, rowLit, dealOf, heldFor } from './town-quests.mjs';
import { calledAway } from './clerk.mjs';
import { actObjective } from './act.mjs';
import { PRELUDE_ID, preludeObjective, preludeInteract } from './prelude.mjs';
import { ORDEALS } from './ordeals/index.mjs';
import { beginLead, leadStep, seekerNear } from './lead.mjs';
import { rumorFor } from './rumors.mjs';
import { BESTIARY, pageOf } from './bestiary.mjs';
import { holds, present, heatOf, touch, lairStep, wayOf as passageWay, creaky, carried, backward, recede } from './lair-builder.mjs';
import { NEW_WORN, RINGS_MAX, TRINKETS, DEPTHS, TEMPER_COST, leftIn, traitLines, forgedPower } from './gear.mjs';
import { SET_OF, SET_BY_ID, setTraits, heldOf as piecesHeld } from './sets.mjs';
import { DIFFICULTIES, DEFAULT_DIFFICULTY, harden } from './difficulty.mjs';
import { PATH_BY_ID, NODE_BY_ID, newPath, pathOf, pathTraits, raiseNode, raiseAffinity, advise, forgetPrice, heldBy } from './paths.mjs';
import { ELEMENTS, RING, ARM_OF, GARB, familyOf, garbOf, natureOf, againstElement, elementOfTechnique } from './elements.mjs';
import { strikeName } from './attacks.mjs';
import { ARTS, isSpell, growthOf, readyMax, newTechniques, knownTechniques, lessonAt, rankOf, restOf, costOf, toggleReady } from './techniques.mjs';
import { CRIT, GRADE_NAMES, TRIALS, worthOf } from './trials.mjs';
import { newSaga, pactGifts, DEBT } from './saga.mjs';
import { sagaInteract, sagaChoose, sagaObjective, kovakWay, boardOptions, whisper } from './saga-play.mjs';
import { newBounties, bountyEntities, bountySlain, settleBounties } from './bounties.mjs';
import { claimDeeds, titleTraits } from './deeds.mjs';
import { newReserve, reserveGifts } from './reserve.mjs';
import { reserveInteract, reserveChoose } from './reserve-play.mjs';
import { WONDERS, WONDER_BY_ID } from './wonders.mjs';
import { HOME, newHome, homeTraits, inHouse } from './home.mjs';
import { homeInteract, homeChoose, arriveHome } from './home-play.mjs';
import { newTable, tableTraits, backHome, hallStep } from './table.mjs';
import { tableInteract, tableChoose } from './table-play.mjs';
import { newStrays, strayTraits, strayPresent, isStray, friendOf, SHY } from './strays.mjs';
import { BEAST_MOVES } from './strays-moves.mjs';
import { packOf, packed, calledBy, COVER, TEND, PAY, PACK_WOUND, LEADING } from './packs.mjs';
import { newTrades, isResting, COUNTRY_BY_ID, MASTER_FINE, ORDER_COST, madeFor, orderPay, tradeLevel, tradeOfKind } from './trades.mjs';
import { benchChoice, practice, tradeInteract, tradeChoose, canPick, canOrder } from './trades-play.mjs';
import { strayInteract, strayChoose, calmStray, befriend } from './strays-play.mjs';
import { newAlmanac, almanacTraits, tally } from './almanac/rules.mjs';
import { given } from './almanac/calendar.mjs';
import { almanacInteract, almanacChoose, almanacOptions } from './almanac/play.mjs';
import { newOrders, tallyOrder, settleOrders, questPay, earn, ESTEEM } from './orders/rules.mjs';
import { orderInteract, orderChoose, orderOptions, orderTalk, orderTraits } from './orders/play.mjs';
import { atMeasure, bannersOf } from './orders/places.mjs';
import { newMates, mateOf, mateTraits, moveOf as mateMove, remark, wonTogether, warm, WARMTH } from './mates/rules.mjs';
import { bodyOf } from './mates/mates.mjs';
import { mateInteract, mateChoose, mateOptions, mateTalk, mateWords, walkWith } from './mates/play.mjs';
import { DEFAULT_TRAVELER_APPEARANCE, TRAVELER_APPEARANCE_IDS, travelerAppearance } from './traveler-appearance.mjs';
import { de } from './words.mjs';
export { questStatus, completedRegions, fastTravel } from './campaign.mjs';

export function createGame() {
  return {
    area: 'village', x: 30, y: 19, steps: 0,
    atlas: ATLAS, // the shape of the map this position is written for
    player: { level: 1, xp: 0, hp: 36, mana: 8, gold: 12,
      weapon: 'rustblade', armor: 'coat', skills: { blade: 0, ember: 0, guard: 0 } },
    bag: { rustblade: 1, coat: 1, tonic: 3 },
    flags: { metMira: false, herbsAccepted: false, herbsReturned: false, runeStep: 0, ending: false },
    bonus: { attack: 0, armor: 0, hp: 0, mana: 0 },
    services: [],
    techniques: newTechniques(), path: null,
    worn: NEW_WORN(), tempers: {}, difficulty: DEFAULT_DIFFICULTY,
    townQuests: newTownQuests(),
    defeated: [], looted: [], visited: ['village'], ui: null,
    appearance: DEFAULT_TRAVELER_APPEARANCE,
    campaign: newCampaign(),
    saga: newSaga(), deeds: [], bounties: newBounties(), reserve: newReserve(), home: newHome(), table: newTable(), strays: newStrays(), trades: newTrades(), almanac: newAlmanac(), orders: newOrders(), mates: newMates(), wonders: [], hints: [],
    log: ['Vous arrivez à Clairval. Le feu crépite encore.', 'Mira vous attend près du puits.'],
  };
}

// Past Valombre the arm grows with the traveller, so the blade stays a choice
// beside the spark. Below level 10 nothing changes.
function seasonedArm(level) { return Math.floor(1.5 * Math.max(0, level - 10)); }
// Everything worn, and the sum of its traits.
export const wornItems = game => [game.player.weapon, game.player.armor, ...game.worn.rings, game.worn.charm].filter(Boolean);
export function perks(game) {
  const sum = {};
  if (!game.worn) return sum;
  const worn = wornItems(game);
  // What is worn and what it makes together, what was signed, and what people call the traveller.
  for (const trait of [...worn.map(id => ITEMS[id].trait || {}), ...setTraits(worn), ...pactGifts(game), ...titleTraits(game), ...reserveGifts(game), ...homeTraits(game), ...tableTraits(game), ...strayTraits(game), ...pathTraits(game), ...almanacTraits(game), ...orderTraits(game), ...mateTraits(game)]) for (const [key, value] of Object.entries(trait)) sum[key] = (sum[key] || 0) + value;
  return sum;
}
// A rare arm keeps the best strength a workshop gave it.
export const powerOf = (game, id) => Math.max(ITEMS[id].power, game.tempers?.[id] ? forgedPower(ITEMS[id].kind, game.tempers[id]) : 0);
export function stats(game) {
  const p = game.player, bonus = game.bonus || {}, worn = perks(game);
  const share = (base, key) => (worn[key] ? Math.max(1, Math.round(base * (1 + worn[key]))) : base);
  // What a gesture costs follows the traveller, not the jewels: `ember` is bare.
  const ember = 8 + (p.level - 1) * 2 + (bonus.mana || 0);
  return { maxHp: share(36 + (p.level - 1) * 6 + (bonus.hp || 0), 'hp'), maxMana: share(ember, 'mana'), ember,
    attack: share(5 + powerOf(game, p.weapon) + Math.min(50, Math.floor(p.skills.blade / 4)) + seasonedArm(p.level) + (bonus.attack || 0), 'attack'),
    magic: share(12 + (p.level - 1) * 2 + Math.min(50, Math.floor(p.skills.ember / 4)), 'magic'),
    armor: share(powerOf(game, p.armor) + (bonus.armor || 0), 'armor'), nextXp: xpToNext(p.level) };
}

export function log(game, message) { game.log.push(message.slice(0, 300)); game.log = game.log.slice(-12); }
export function entities(game) {
  const area = areaFor(game);
  const state = area.generated ? game.campaign.expedition : game;
  // Interior doors and street residents live beside the historical entity list,
  // so the recorded positions, quests and rewards of existing saves stay identical.
  const hunted = [...(area.region ? bountyEntities(game, area.id) : []), ...bannersOf(area.id)];
  const all = area.doors?.length || area.folk?.length || area.crew || hunted.length
    ? [...area.entities, ...(area.doors || []), ...(area.folk || []), ...(area.crew || []).filter(e => !e.opens || game.campaign[e.opens]), ...hunted]
    : area.entities;
  const led = ledIn(game);
  // A pulled lever and a lit brazier stay standing; an opened grille is gone.
  const there = all.filter(e => e.type === 'lever' || e.type === 'brazier' || e.type === 'device'
    || ((!area.home || e.type === 'door' || inHouse(e, game)) && present(e, game) && !calledAway(e, game) && !(e.type === 'crop' && isResting(game, e.id)) && !(e.stray && !strayPresent(e, game)) && !(e.mate && e.type === 'townsfolk' && game.mates.with === e.mate) && !(e.type === 'sitter' && backHome(game, e.guest)) && !(e.type === 'laststool' && !game.saga.ending) && !state.defeated.includes(e.id) && !state.looted.includes(e.id)));
  const trial = trialIn(game);
  if (trial?.rules.entities) return trial.rules.entities(trial.state, there, trialContext(game));
  const known = there.some(e => e.measured) ? there.map(e => (e.measured ? atMeasure(e, game) : e)) : there;
  return led ? known.map(e => (e.id === led.quest.lead.who ? { ...e, x: led.lead.x, y: led.lead.y, walks: true } : e)) : known;
}
export function nearby(game) {
  const distance = e => Math.abs(e.x - game.x) + Math.abs(e.y - game.y);
  return entities(game).filter(e => e.type !== 'solid' && !e.passing && Math.max(Math.abs(e.x - game.x), Math.abs(e.y - game.y)) <= REACH)
    .sort((a, b) => distance(a) - distance(b) || (a.type === 'portal') - (b.type === 'portal'));
}
// Somebody who follows as long as nobody looks (lead.mjs): the request, and where they are.
function ledIn(game) {
  const lead = game.townQuests?.lead, quest = lead && TOWN_QUEST_BY_ID[lead.quest];
  return quest && areaFor(game).entities.some(e => e.id === quest.lead.who) ? { lead, quest } : null;
}
/** For the interface: how many looks are left, and what is heard behind. */
export function leading(game) {
  const led = ledIn(game); if (!led) return null;
  const { lead, quest: { lead: told } } = led, seeker = seekerNear(entities(game).filter(e => e.sight), game, 3), n = Math.floor((game.steps - lead.from) / 9);
  return { left: told.looks - lead.looks, of: told.looks, alert: !!seeker, text: seeker ? told.near.replace('#', seeker.name.split(',')[0]) : n ? told.whispers[(n - 1) % told.whispers.length] : told.first };
}
// What people remember: { when, text }, every one that holds now (`holds` in lair-builder.mjs).
const recalled = (game, list) => (list || []).filter(({ when }) => holds(when, game)).flatMap(({ text }) => text);
// The trial of a tale (ordeals/): the request, its rules, and its state, all of it saved.
const trialContext = game => ({ hero: { x: game.x, y: game.y }, steps: game.steps, chose: game.townQuests.choices, place: id => areaFor(game).entities.find(e => e.id === id), free: (x, y) => walkable(game.area, x, y) });
export function trialIn(game) {
  const trial = game.townQuests?.trial, rules = trial && ORDEALS[trial.quest];
  return rules && areaFor(game).id === rules.area ? { rules, state: trial.state, quest: TOWN_QUEST_BY_ID[trial.quest] } : null;
}
const trialWon = (game, quest) => game.townQuests.events.includes('trial:' + quest.id);
/** For the interface: a gauge and a few words, or nothing. */
export const trialHud = game => { const trial = trialIn(game); return trial?.rules.hud?.(trial.state, trialContext(game)) || null; };
// What the rules answer: { text, choices: [{ label, pick }], log, done, over }.
function trialSays(game, { quest }, said, name, entity) {
  if (!said) return false;
  if (said.log) log(game, said.log);
  if (said.done) { delete game.townQuests.trial; recordTownEvent(game, 'trial:' + quest.id); log(game, quest.name + ' : réussi.'); }
  else if (said.over) { delete game.townQuests.trial; log(game, quest.name + ' : tout est à refaire.'); }
  if (said.text) open(game, 'dialog', name, said.text, 'fire', said.done || said.over ? [] : (said.choices || []).map(({ label, pick }) => ({ label, action: 'town-quest', mode: 'try', quest: quest.id, entity, pick })));
  return !!said.text;
}
function walkAhead(game, heading) {
  const led = ledIn(game); if (!led) return false;
  const { lead, quest } = led, told = quest.lead, at = id => areaFor(game).entities.find(e => e.id === id), happened = leadStep(lead, game, heading, entities(game).filter(e => e.sight), at(told.to));
  if (!happened) return false;
  if (happened === 'home') {
    delete game.townQuests.lead; recordTownEvent(game, 'lead:' + quest.id); log(game, `${quest.name} : arrivés.`); open(game, 'dialog', at(told.to).name, told.done, 'fire'); return true;
  }
  if (happened === 'lost' || lead.looks >= told.looks) {
    delete game.townQuests.lead; log(game, `${quest.name} : tout est à refaire.`); open(game, 'dialog', at(told.who).name, told.lost[happened], 'elder'); return true;
  }
  const left = told.looks - lead.looks; log(game, `${told.caught[happened]} Encore ${left === 1 ? 'une fois' : left + ' fois'}, et c'est perdu.`);
  return false;
}
// Something warm under the snow: cold, warm, hot, as children play it. How near the nearest one is.
const HEAT = [[3, 'Brûlant'], [7, 'Très chaud'], [13, 'Chaud'], [21, 'Tiède'], [32, 'Froid'], [Infinity, 'Glacé']];
export function warmth(game) {
  const { accepted = [], events = [] } = game.townQuests || {}; let far = null;
  const here = areaFor(game);
  for (const e of [...here.entities, ...(here.crew || [])]) if (e.buried && accepted.includes(e.buried) && !events.includes('read:' + e.id)) far = Math.min(far ?? Infinity, Math.hypot(e.x - game.x, e.y - game.y));
  if (far === null) return null;
  const step = HEAT.findIndex(([reach]) => far <= reach); return { level: HEAT.length - 1 - step, word: HEAT[step][1] };
}
function openGates(game, group) {
  for (const gate of areaFor(game).entities) if (gate.type === 'gate' && gate.group === group && !game.looted.includes(gate.id)) game.looted.push(gate.id);
}
function add(game, item, amount = 1) {
  game.bag[item] = Math.min(1000000, (game.bag[item] || 0) + amount);
  // A find goes on at once if a place is free and it takes nothing away.
  if (TRINKETS[item] && !isWorn(game, item) && Object.values(ITEMS[item].trait).every(value => value > 0)
    && (ITEMS[item].kind === 'charm' ? !game.worn.charm : game.worn.rings.length < RINGS_MAX)) wear(game, item);
}
export const isWorn = (game, id) => wornItems(game).includes(id);
// "A piece of a set, two out of four": said whenever one is found.
function setLine(game, id) {
  const set = SET_OF[id]; if (!set) return [];
  const held = piecesHeld(set, game.bag).length;
  return [`Panoplie : ${set.name}, ${held} sur ${set.pieces.length}.${held === set.pieces.length ? ' Elle est complète : tout se porte d\'un geste depuis le sac [I].' : ''}`];
}
// How a find is told, wherever it comes from.
function findLines(game, id) {
  const item = ITEMS[id];
  return [item.kind === 'ring' ? 'Un anneau. ' + item.text : 'Un talisman. ' + item.text, traitLines(item.trait).join('. ') + '.',
    ...setLine(game, id), isWorn(game, id) ? 'Vous le portez aussitôt.' : 'À porter depuis votre sac [I].'];
}
function wear(game, id) {
  if (ITEMS[id].kind === 'charm') game.worn.charm = id;
  // Both fingers taken: the ring worn the longest gives way.
  else game.worn.rings = [...game.worn.rings, id].slice(-RINGS_MAX);
  settle(game);
}
// Life and ember never exceed what the new outfit allows.
function settle(game) {
  const s = stats(game);
  game.player.hp = Math.min(game.player.hp, s.maxHp); game.player.mana = Math.min(game.player.mana, s.maxMana);
}
function open(game, kind, title, text, art, choices = []) { game.ui = { kind, title, text, art, choices }; }
function travel(game, area, x, y) {
  if (!walkable(area, x, y, game.campaign.expedition)) return false;
  const fromPrelude = game.area === PRELUDE_ID && area === 'village';
  game.ui = null; game.area = area; game.x = x; game.y = y; game.steps++;
  if (!game.visited.includes(area)) game.visited.push(area);
  if (fromPrelude) {
    const s = stats(game);
    game.player.hp = s.maxHp; game.player.mana = s.maxMana;
    game.campaign.checkpoint = { area: 'village', x: 30, y: 19 };
  }
  arriveHome(game);
  log(game, 'Vous entrez dans ' + areaFor(game).name + '.');
  if (!areaFor(game).safe && !areaFor(game).interior && lessonShare(game) < 1) log(game, 'Ces terres ne vous apprennent plus grand-chose : expérience réduite à ' + Math.round(lessonShare(game) * 100) + ' %.');
  return true;
}
const campaignApi = { open, fight: (game, foe) => beginCombat(game, foe), shy: (game, line) => { game.ui.hp = Math.round(game.ui.hp * (1 - SHY)); game.ui.text = [line]; }, log, add, gainXp, travel, temperings: (...of) => temperings(...of), depthsFind: game => depthsFind(game),
  rest: game => { const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana; game.campaign.checkpoint = { area: game.area, x: Math.round(game.x), y: Math.round(game.y) }; } };

// A word in one's hands, boards underfoot: what the dungeon is doing to the traveller now.
function handful(area, game) {
  const word = carried(area, game), noise = area.creaks && game.creak?.area === area.id ? game.creak.steps : 0;
  const brief = area.entities.filter(e => e.fades && game.fading?.[e.id]).map(e => `${e.brief || e.name} : ${game.fading[e.id]} pas`);
  return (word ? ` Vous portez ${word.holds}.` : '') + (brief.length ? ` Se défait bientôt : ${brief.join(', ')}.` : '') + (turnedBack(game, area) ? ' Ici, vous allez où vous tournez le dos.' : '') + (noise ? ` Plancher : ${noise} craquement${noise > 1 ? 's' : ''} sur ${area.creaks.limit}.` : '');
}
const turnedBack = (game, area) => !!area.backward && backward(area, game, Math.round(game.x), Math.round(game.y));
// One step on the boards. Too many in a row, and somebody says hush: back to the last rug.
function tread(game) {
  const area = areaFor(game), undone = area.lair && recede(area, game);
  if (undone) { open(game, 'dialog', undone.name, undone.undone, 'fire'); return true; }
  if (!area.creaks) return false;
  const x = Math.round(game.x), y = Math.round(game.y);
  if (!creaky(area, game, x, y)) { game.creak = { area: area.id, steps: 0, x: game.x, y: game.y }; return false; }
  if (game.creak?.area !== area.id) game.creak = { area: area.id, steps: 0, x: area.entry[0], y: area.entry[1] };
  if (++game.creak.steps <= area.creaks.limit) return false;
  Object.assign(game, { x: game.creak.x, y: game.creak.y }); game.creak.steps = 0;
  const says = area.creaks.says; open(game, 'dialog', 'Chut !', [says[game.steps % says.length], 'Vous revenez au dernier tapis, sur la pointe des pieds.'], 'fire'); return true;
}

export function objective(game) {
  const here = areaFor(game), told = sagaObjective(game, here);
  if (here.id === PRELUDE_ID) return preludeObjective(game);
  if (here.deep) {
    const left = here.entities.filter(e => e.type === 'enemy' && !game.campaign.expedition.defeated.includes(e.id)).length;
    return { chapter: 'LA RÉSERVE / ÉTAGE ' + here.floor + ' SUR 3', title: here.subtitle, text: left ? `Vaincre ce qui a été oublié ici : encore ${left}.` : here.floor < 3 ? 'La descente est ouverte, dans la dernière salle.' : 'Le monte-charge est libre. Rien ne garde plus la sortie.' };
  }
  if (told) return { text: here.court ? hallStep(here, game) || lairStep(here, game) : '', ...told };
  // Once the maps are full, the sea is what is left.
  if (game.campaign.finale && here.safe && !here.region && game.campaign.completed.includes('moor.main') && game.player.level >= 70 && !game.saga.ending) return { chapter: 'CELUI QUI GARDE', title: 'Un feu sous l\'orage', text: kovakWay(game) };
  // The act of the Registry, wherever one rests or once it is under way.
  const act = (here.safe || here.act || here.id === 'crossroads' || game.townQuests.accepted.some(id => id.startsWith('act.'))) && !here.evening && !here.lair && actObjective(game);
  if (act) return act;
  if (here.act) return { chapter: here.chapter, title: here.name, text: 'La route est entière. Au nord, elle mène à la rue ; au sud, au puits.' };
  if (here.evening) return { chapter: here.chapter, title: here.name, text: lairStep(here, game) };
  if (here.lair) return { chapter: 'DONJON / ' + REGION_BY_ID[here.region].name.toUpperCase(), title: here.name, text: lairStep(here, game) + handful(here, game) };
  if (game.flags.ending || areaFor(game).region || game.area === 'crossroads' || game.area === 'outlands' || game.area === 'citadel') return campaignObjective(game);
  // Inside the abbey the objective follows the next closed way.
  if (game.area === 'abbey' && !game.bag.ember) {
    const step = !game.looted.includes('abbey-gate-choir-1')
      ? `Abaisser les deux leviers (${['north', 'south'].filter(n => game.looted.includes('abbey-lever-' + n)).length}/2) : scriptorium et crypte.`
      : !game.looted.includes('abbey-gate-sanctum-1')
        ? (game.bag.abbeykey ? 'Ouvrir la porte du sanctuaire, à l\'est du cloître.' : 'Prendre la clé au réfectoire, au nord du cloître.')
        : 'Vaincre le Gardien de Cendre.';
    return { chapter: 'CHAPITRE I / LES CENDRES', title: 'L\'abbaye', text: step };
  }
  if (!game.flags.metMira) return { chapter: 'CHAPITRE I / LA VEILLEUSE', title: 'Une voix près du puits', text: 'Parler à Mira, au nord du feu.' };
  if (game.bag.ember) return { chapter: 'CHAPITRE I / LE RETOUR', title: 'Rallumer le feu', text: 'Rapporter la Braise de l\'Aube à Mira, à Clairval.' };
  if (game.bag.key) return { chapter: 'CHAPITRE I / LES CENDRES', title: 'La dernière braise', text: 'Entrer dans l\'abbaye à l\'est des bois. Vaincre son gardien.' };
  return { chapter: 'CHAPITRE I / LES RACINES', title: 'Le chemin oublié', text: 'Dans Roncenoire, examiner le sanctuaire des racines. La route part à l\'est de Clairval.' };
}

export function move(game, dx, dy) {
  if (game.ui || !Number.isInteger(dx) || !Number.isInteger(dy) || Math.max(Math.abs(dx), Math.abs(dy)) !== 1) return false;
  if (turnedBack(game, areaFor(game))) { dx = -dx; dy = -dy; }
  const x = game.x + dx, y = game.y + dy;
  if (!walkable(game.area, x, y, game.campaign.expedition)) return false;
  if (dx && dy && (!walkable(game.area, game.x + dx, game.y, game.campaign.expedition) ||
    !walkable(game.area, game.x, game.y + dy, game.campaign.expedition))) return false;
  const target = entities(game).find(e => e.x === x && e.y === y);
  if (target?.type === 'portal') return activate(game, target);
  if (target?.type === 'enemy') { beginCombat(game, target); return true; }
  if (target && !['herb', 'chest', 'resource', 'crop', 'door'].includes(target.type)) return activate(game, target);
  game.x = x; game.y = y; game.steps++; if (tread(game)) return true;
  // A door is crossed on foot and opened with E, never by simply walking over it.
  if (target && (['herb', 'chest', 'resource'].includes(target.type) || target.type === 'crop' && canPick(game, target))) activate(game, target);
  return true;
}

// Free movement. Positions are continuous, a whole number being the centre of a
// tile; the hero is a small disc that slides along walls and round corners.
const BODY = 0.3, PERSON = 0.35, STRIDE = 0.1, REACH = 1.25;
const LOOT = ['herb', 'chest', 'resource', 'crop'], PASSAGE = ['portal', 'enemy', 'door', ...LOOT];

function pushOut(position, x, y, gap, fallback) {
  const dx = position.x - x, dy = position.y - y, d = Math.hypot(dx, dy);
  if (d >= gap) return;
  const [ux, uy] = d > 1e-6 ? [dx / d, dy / d] : fallback;
  position.x += ux * (gap - d); position.y += uy * (gap - d);
}
// Walls are squares: pushing from their nearest point rounds every corner.
function leaveWalls(game, position) {
  const column = Math.round(position.x), row = Math.round(position.y);
  for (let j = row - 1; j <= row + 1; j++) for (let i = column - 1; i <= column + 1; i++) {
    if (walkable(game.area, i, j, game.campaign.expedition)) continue;
    const nx = Math.max(i - 0.5, Math.min(i + 0.5, position.x)), ny = Math.max(j - 0.5, Math.min(j + 0.5, position.y));
    pushOut(position, nx, ny, BODY, [0, 1]);
  }
}

// Walks `distance` tiles towards (dx, dy). `contact` is what the hero ran into,
// `stop` asks the controls to let go (a fight, a talk, a sealed passage).
export function glide(game, dx, dy, distance) {
  const result = { moved: false, contact: null, stop: false };
  const length = Math.hypot(dx, dy);
  if (game.ui || !length || !(distance > 0)) return result;
  // On some tiles one goes the other way. Crossing their edge stops the traveller for a beat.
  const here = areaFor(game), turned = turnedBack(game, here), ux = (turned ? -dx : dx) / length, uy = (turned ? -dy : dy) / length;
  const pieces = Math.ceil(Math.min(distance, 1) / STRIDE), stride = Math.min(distance, 1) / pieces;
  for (let step = 0; step < pieces; step++) {
    const before = { x: game.x, y: game.y }, position = { x: game.x + ux * stride, y: game.y + uy * stride };
    const present = entities(game).filter(e => Math.abs(e.x - position.x) < 1.5 + (e.wide || 0) && Math.abs(e.y - position.y) < 1.5);
    for (const e of present) {
      // A grille is as square as a wall, a hut is wider; people and objects are round.
      const half = e.wide || 0.5;
      if (e.type === 'gate' || e.wide) pushOut(position, Math.max(e.x - half, Math.min(e.x + half, position.x)), Math.max(e.y - 0.5, Math.min(e.y + 0.5, position.y)), BODY, [-ux, -uy]);
      else if (!PASSAGE.includes(e.type)) pushOut(position, e.x, e.y, BODY + PERSON, [0, 1]);
    }
    leaveWalls(game, position);
    game.x = position.x; game.y = position.y;
    if (Math.round(before.x) !== Math.round(game.x) || Math.round(before.y) !== Math.round(game.y)) { game.steps++; if (tread(game)) { result.moved = result.stop = true; return result; } if (turnedBack(game, here) !== turned) { result.moved = result.stop = true; return result; } }
    if (Math.hypot(game.x - before.x, game.y - before.y) > 1e-4) result.moved = true;
    const trial = game.townQuests?.trial && trialIn(game), said = trial?.rules.step?.(trial.state, trialContext(game), [ux, uy]);
    if (said && trialSays(game, trial, said, trial.quest.name)) { result.stop = true; return result; }
    if (game.townQuests?.lead && walkAhead(game, [ux, uy])) { result.stop = true; return result; }

    for (const e of present) {
      if (e.type === 'solid' || e.passing) continue; // `passing`: busy walking, not to be talked to.
      const ex = e.x - game.x, ey = e.y - game.y, d = Math.hypot(ex, ey);
      const heading = d > 1e-6 ? (ex * ux + ey * uy) / d : 1;
      if (LOOT.includes(e.type)) {
        // What the hand does not know how to take yet is walked past.
        if (d > 0.6 || e.type === 'crop' && !canPick(game, e)) continue;
        activate(game, e); result.contact = e;
        result.stop = !!game.ui;
      } else if (e.type === 'portal') {
        if (d > 0.6 || heading <= 0) continue;
        result.contact = e; result.stop = true;
        // A sealed passage says why once and stays a wall until the next press.
        if (!activate(game, e)) { game.x = before.x; game.y = before.y; return result; }
        result.moved = true; result.stop = false;
        return result;
      } else if (e.type === 'enemy') {
        if (d > 0.75 || heading <= 0.3) continue;
        beginCombat(game, e); result.contact = e; result.stop = true;
      } else {
        if (e.type === 'door' || d > (e.type === 'gate' ? 0.92 : BODY + PERSON + 0.06) || heading < 0.6) continue;
        activate(game, e); result.contact = e; result.stop = true;
      }
      if (result.stop) return result;
    }
  }
  return result;
}

export function interact(game) {
  if (game.ui) return false;
  const e = nearby(game)[0];
  if (!e) { log(game, 'Rien à portée. Approchez un personnage ou un objet et appuyez sur E.'); return false; }
  return activate(game, e);
}

function activate(game, e) {
  const handled = preludeInteract(game, e, campaignApi) ?? almanacInteract(game, e, campaignApi) ?? orderInteract(game, e, campaignApi) ?? mateInteract(game, e, campaignApi) ?? tradeInteract(game, e, campaignApi) ?? strayInteract(game, e, campaignApi) ?? eveningInteract(game, e, campaignApi) ?? tableInteract(game, e, campaignApi) ?? homeInteract(game, e, campaignApi) ?? reserveInteract(game, e, campaignApi) ?? campaignInteract(game, e, campaignApi) ?? sagaInteract(game, e, campaignApi);
  if (handled !== null) return handled;
  switch (e.type) {
    case 'portal':
      if (e.needs && !game.bag[e.needs]) { log(game, 'Le passage est scellé. Le sanctuaire des racines détient la réponse.'); return false; }
      if (e.discovery && !game.campaign.discoveries.includes(e.discovery)) { log(game, 'Le mystère du sanctuaire maintient ce passage fermé.'); return false; }
      if (e.finalGate && (!game.flags.ending || completedRegions(game).length < 8)) { log(game, 'La Citadelle attend le feu de Clairval et les huit feux régionaux.'); return false; }
      // A crossing within the same place: no journey, only a step elsewhere.
      if (e.to === game.area) {
        const way = passageWay(e, game);
        if (!walkable(e.to, way.tx, way.ty)) return false;
        game.x = way.tx; game.y = way.ty; game.steps++;
        log(game, way.crossing || e.name + '.'); return true;
      }
      return travel(game, e.to, e.tx, e.ty);
    case 'enemy': beginCombat(game, e); return true;
    case 'elder':
      if (game.flags.ending) {
        open(game, 'dialog', 'Mira / La vallée respire', [
          '"Le feu tient bon. Grâce à vous, nous pouvons songer à demain."',
          'Des rires montent de l\'auberge. Pour un soir, les ombres attendront.',
          ...(game.visited.includes(HOME) ? [] : ['"Et la petite maison, à côté de chez Lys ? Je vous en ai donné la clé. Elle est au fond de votre poche, sous les miettes."']),
        ], 'mira');
      } else if (game.bag.ember) {
        game.flags.metMira = true; game.flags.ending = true; game.player.gold += 30;
        gainXp(game, 30, true);
        log(game, 'La Braise de l\'Aube rallume Clairval. Chapitre I accompli. +30 or.');
        open(game, 'dialog', 'Mira / Un feu dans la nuit', [
          'Mira recueille la braise entre ses mains. Le feu se redresse.',
          'Pour la première fois depuis des semaines, quelqu\'un rit sur la place.',
          '"Ce soir, la vallée nous appartient encore. Merci, aventurier."',
          'Elle vous tend une petite clé, polie par des années de poches. "La maison à côté de chez Lys. On la balayait à tour de rôle, pour quand quelqu\'un rentrerait. Rentrez."',
          'Au nord, le Carrefour des Veilleurs ouvre huit routes. Le voyage continue.',
        ], 'mira');
      } else {
        game.flags.metMira = true;
        open(game, 'dialog', 'Mira / Veilleuse de Clairval', [
          '"L\'abbaye gardait autrefois le feu de toute la vallée.',
          'Quelque chose s\'y est éveillé. Nos nuits s\'allongent."',
          '"À l\'est, le sanctuaire de Roncenoire ouvre le passage.',
          'Rapportez la Braise de l\'Aube. Nous aurons encore un printemps."',
          'Conseil : cherchez les coffres, préparez votre équipement et gardez des fioles.',
        ], 'mira');
      }
      return true;
    case 'smith':
      open(game, 'shop', 'Orren / La forge ouverte', ['"Tant que le feu tient, mon marteau aussi."', 'Acheter ne consomme pas de tour. Équipez ensuite votre achat dans [I].'], 'smith', [
        { label: 'Épée de fer / attaque +4 / 24 or', action: 'buy', item: 'ironblade' },
        { label: 'Cotte de mailles / défense +3 / 20 or', action: 'buy', item: 'mail' },
        benchChoice('valombre'),
      ]);
      return true;
    case 'healer':
      if (game.flags.herbsAccepted && !game.flags.herbsReturned && (game.bag.moonleaf || 0) >= 3) {
        game.bag.moonleaf -= 3; game.flags.herbsReturned = true;
        add(game, 'tonic', 3); game.player.gold += 12; gainXp(game, 15, true);
        log(game, 'Les remèdes de Lys : +3 fioles, +12 or, +15 expérience.');
      }
      open(game, 'shop', 'Lys / L\'herboristerie', [
        game.flags.herbsReturned ? '"Grâce à vous, les enfants dormiront sans fièvre."' : '"Trois feuilles de lune suffiraient pour mes remèdes. Elles poussent dans les prés, les bois et le marais."',
        'Les plantes se ramassent en marchant dessus ou avec E à proximité.',
      ], 'healer', [
        ...(!game.flags.herbsAccepted ? [{ label: 'Accepter : Les remèdes de Lys', action: 'herbquest' }] : []),
        { label: 'Fiole de soin / +' + healingOf(game, 'tonic') + ' PV / ' + priceAt(7, game.player.level) + ' or', action: 'buy', item: 'tonic' },
        ...(game.flags.herbsReturned && canOrder(game, COUNTRY_BY_ID.valombre, 'alchimie') ? [{ label: `Commande d'alchimie / ${ORDER_COST} ${ITEMS.moonleaf.name} contre ${orderPay(game, COUNTRY_BY_ID.valombre)} or`, action: 'trade-order', trade: 'alchimie', land: 'valombre', item: 'moonleaf', lys: true }] : []),
      ]);
      return true;
    case 'bard':
      open(game, 'dialog', 'Un air pour la route', [
        'Sous un auvent troué, un musicien accorde son luth.',
        '"Le monde tombe en morceaux, mais il reste assez de bois pour une chanson."',
        'Une mélodie légère traverse la place. Quelqu\'un se met à danser.',
      ], 'hero');
      return true;
    case 'lever': {
      if (game.looted.includes(e.id)) { log(game, 'Le levier est déjà abaissé.'); return false; }
      game.looted.push(e.id);
      const levers = areaFor(game).entities.filter(x => x.type === 'lever' && x.group === e.group);
      const down = levers.filter(x => game.looted.includes(x.id)).length;
      if (down === levers.length) openGates(game, e.group);
      open(game, 'dialog', e.name, down === levers.length
        ? (e.openText || ['Le levier cède. Au loin, des chaînes se tendent.', 'La grille du chœur se lève : le cloître est ouvert.'])
        : (e.downText || [`Le levier cède. Des chaînes bougent sous la pierre : ${down}/${levers.length}.`, 'Il en faut un autre, ailleurs dans l\'abbaye.']), 'fire');
      return true;
    }
    case 'brazier': {
      if (game.looted.includes(e.id)) { log(game, 'Ce brasero brûle déjà.'); return false; }
      game.looted.push(e.id);
      open(game, 'dialog', e.name, ['La flamme de l\'aube prend d\'un coup.', 'Quelque part au fond de l\'abbaye, le Gardien s\'affaiblit.'], 'fire');
      return true;
    }
    case 'device': return useDevice(game, e);
    case 'gate':
      if (e.needs && game.bag[e.needs]) { openGates(game, e.group); log(game, ITEMS[e.needs].name + ' : le passage s\'ouvre.'); return true; }
      if (e.discovery && game.campaign.discoveries.includes(e.discovery)) { openGates(game, e.group); log(game, e.name + ' se lève.'); return true; }
      open(game, 'dialog', e.name, e.text || (e.needs
        ? ['La porte n\'a ni poignée ni gond. Une serrure en forme de flamme l\'orne.', 'La clé du sanctuaire est gardée au réfectoire.']
        : ['La grille ne bouge pas d\'un pouce.', 'Deux leviers la commandent : au scriptorium, au nord, et dans la crypte, au sud.']), 'fire');
      return true;
    case 'camp':
      game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
      game.campaign.checkpoint = { area: game.area, x: Math.round(game.x), y: Math.round(game.y) };
      // Only a watch already promised to a resident counts; other camps stay ordinary rests.
      if (ALL_ERRANDS.some(quest => game.townQuests.accepted.includes(quest.id)
        && quest.needs.some(need => need.event === 'camp:' + game.area))) {
        recordTownEvent(game, 'camp:' + game.area);
      }
      log(game, 'Vous vous reposez au feu. Vie et aura restaurées.');
      open(game, 'dialog', 'Le feu ' + de(areaFor(game).name), ['Le pain est chaud. La soupe aussi.', e.rest || 'Vous oubliez un instant les voix qui montent de la forêt.', 'Vos PV et votre aura sont entièrement restaurés.'], 'fire', [...mateOptions(game), ...prepareChoices(game)]);
      return true;
    case 'chest':
      for (const [item, count] of Object.entries(e.loot)) add(game, item, count);
      game.player.gold += e.gold;
      if (e.keepsake) {
        game.looted.push(e.id);
        open(game, 'dialog', e.name, e.text, 'hero');
        log(game, `Vous emportez ${e.name[0].toLowerCase() + e.name.slice(1)}.`);
        return true;
      }
      (areaFor(game).generated ? game.campaign.expedition.looted : game.looted).push(e.id);
      open(game, 'dialog', e.name, [
        ...Object.entries(e.loot).map(([item, count]) => `+${count} ${ITEMS[item].name}`), `+${e.gold} or`,
        ...Object.keys(e.loot).filter(item => TRINKETS[item]).flatMap(item => findLines(game, item)),
        'Le contenu rejoint votre inventaire [I]. Équipez vos trouvailles avant de combattre.',
      ], 'hero');
      log(game, `Vous ouvrez ${e.name.toLowerCase()}.`);
      return true;
    case 'herb':
      add(game, 'moonleaf'); game.looted.push(e.id);
      log(game, `Feuille de lune cueillie (${game.bag.moonleaf} en poche).`); return true;
    case 'runes':
      if (game.bag.key) {
        open(game, 'dialog', 'Le sanctuaire des racines', ['Les trois runes brillent. Le sceau est déjà dans votre sac.', 'Le passage vers l\'abbaye se trouve au nord-est des bois.'], 'fire');
      } else {
        open(game, 'runes', 'Le sanctuaire des racines', [
          'La pierre murmure :', '"Sous la RACINE dort la LUNE. Dans son rêve naît la FLAMME."',
          'Touchez les runes dans l\'ordre du murmure.', `Runes éveillées : ${game.flags.runeStep}/3`,
        ], 'fire', [
          { label: 'La Lune', action: 'rune', rune: 'moon' },
          { label: 'La Racine', action: 'rune', rune: 'root' },
          { label: 'La Flamme', action: 'rune', rune: 'flame' },
        ]);
      }
      return true;
    case 'well':
      open(game, 'dialog', e.name, ['L\'eau est très basse, et très calme. On y voit la poulie, la corde, un bout de ciel.',
        game.saga.ending ? 'Et, depuis peu, un petit bonhomme dessine au charbon, sur la pierre, juste sous le bord.' : 'Vous cherchez votre visage un moment. Ce doit être l\'angle.'], 'elder');
      return true;
    case 'inscription':
      open(game, 'dialog', 'Sous la poussière', [
        '"Le gardien frappe deux fois, puis lève son arme pour briser la pierre.',
        'Quand il rassemble ses forces, que votre garde devienne un rempart."',
        'En combat : [3] Garde réduit les dégâts et rend 2 points d\'aura.',
        'Une fois embrasé, il change de rythme : lisez son intention avant d\'agir.',
      ], 'elder');
      return true;
    case 'delve-altar':
      open(game, 'dialog', e.name, [...e.text,
        'Une offrande de ' + priceAt(12, game.player.level) + ' or suffit. La pierre accepte aussi un simple contact.',
      ], 'fire', [
        { label: 'Déposer ' + priceAt(12, game.player.level) + ' or', action: 'delve', mode: 'offer', id: e.id },
        { label: 'Poser la main sur la pierre', action: 'delve', mode: 'touch', id: e.id },
      ]);
      return true;
    case 'delve-peddler':
      open(game, 'shop', e.name, [...e.text,
        'Les achats rejoignent votre sac dès la conversation terminée.',
      ], e.art || 'bard', [
        { label: ITEMS.elixir.name + ' / ' + priceAt(ITEMS.elixir.price, game.player.level) + ' or', action: 'buy', item: 'elixir' },
        { label: ITEMS.tonic.name + ' / ' + priceAt(ITEMS.tonic.price, game.player.level) + ' or', action: 'buy', item: 'tonic' },
        { label: ITEMS[e.material].name + ' / ' + priceAt(12, game.player.level) + ' or', action: 'buy-material', region: e.region },
      ]);
      return true;
    case 'delve-trap':
      open(game, 'dialog', e.name, [...e.text,
        'La dalle s\'enfonce à peine sous votre botte. Le mécanisme attend.',
      ], 'fire', [
        { label: 'Sauter par-dessus la dalle', action: 'delve', mode: 'jump', id: e.id, damage: e.damage },
        { label: 'Sonder avec l\'aura / 2', action: 'delve', mode: 'probe', id: e.id },
      ]);
      return true;
    case 'delve-echo': {
      const area = areaFor(game);
      if (area.generated && !game.campaign.expedition.looted.includes(e.id)) game.campaign.expedition.looted.push(e.id);
      gainXp(game, 10, true);
      log(game, 'Gravure lue dans les profondeurs : +10 expérience.');
      open(game, 'dialog', e.name, [...e.text,
        'Vous recopiez la gravure dans votre journal de route. +10 expérience.',
      ], 'elder');
      return true;
    }
    case 'delve-shrine':
      open(game, 'dialog', e.name, [...e.text,
        'Vous pouvez boire pour restaurer toute votre aura, ou offrir un peu de sang pour distiller une fiole de soin.',
      ], 'fire', [
        { label: 'Boire à la source (aura complète, +14 XP)', action: 'delve', mode: 'shrine-drink', id: e.id },
        { label: 'Offrir 20 % des PV (+1 fiole de soin, +22 XP)', action: 'delve', mode: 'shrine-blood', id: e.id },
      ]);
      return true;
    case 'delve-coffer':
      open(game, 'dialog', e.name, [...e.text,
        'Un sceau protège le loquet : le forcer blesse, tandis qu\'un peu d\'aura le dissipe sans risque.',
      ], 'chest', [
        { label: 'Forcer le sceau (or + matériau, subit un choc)', action: 'delve', mode: 'coffer-force', id: e.id, material: e.material },
        { label: 'Dissiper le sceau (3 aura · or + matériau, sûr)', action: 'delve', mode: 'coffer-unseal', id: e.id, material: e.material },
      ]);
      return true;
    case 'delve-brazier':
      open(game, 'dialog', e.name, [...e.text,
        'Les braises raniment vos forces gratuitement, ou offrent un répit complet et un tonique pour quelques pièces.',
      ], 'fire', [
        { label: 'Se réchauffer (+45 % PV, +10 XP)', action: 'delve', mode: 'brazier-warm', id: e.id },
        { label: 'Raviver pour ' + priceAt(8, game.player.level) + ' or (PV & aura complets + 1 tonique)', action: 'delve', mode: 'brazier-stoke', id: e.id },
      ]);
      return true;
    case 'delve-oracle':
      open(game, 'dialog', e.name, [...e.text,
        'La pierre répond volontiers à l\'attention, et récompense d\'un éclat rare ceux qui laissent une offrande.',
      ], 'elder', [
        { label: 'Étudier les repères (+35 % aura, +20 XP)', action: 'delve', mode: 'oracle-read', id: e.id },
        { label: 'Glisser ' + priceAt(6, game.player.level) + ' or (+1 matériau régional, +26 XP)', action: 'delve', mode: 'oracle-coin', id: e.id, material: e.material },
      ]);
      return true;
    case 'door':
      if (e.gate === 'eight-fires' && completedRegions(game).length < REGIONS.length) {
        log(game, 'La pierre reste froide. Les huit feux doivent brûler avant qu\'elle ne s\'ouvre.');
        return false;
      }
      if (e.gate === 'ninth-fire' && !game.campaign.completed.includes('moor.main')) {
        log(game, 'Le vent ferme la passe. Il attend que le neuvième feu ait retrouvé sa route.');
        return false;
      }
      return travel(game, e.to, e.tx, e.ty);
    case 'wonder': {
      const wonder = WONDER_BY_ID[e.id], fresh = !game.wonders.includes(e.id);
      let learned = 0;
      if (fresh) { game.wonders.push(e.id); learned = gainXp(game, wonder.xp); log(game, `Merveille : ${wonder.name}. +${learned} expérience.`); }
      open(game, 'dialog', wonder.name, [...wonder.text, ...(fresh ? [`Merveille ${game.wonders.length} sur ${WONDERS.length}, notée dans Renom. +${learned} expérience.`] : [])], 'elder');
      return true;
    }
    case 'notice':
      if (e.trial) {
        const trial = trialIn(game); if (trial?.quest.id === e.trial) { const said = trial.rules.touch(trial.state, e.id, trialContext(game)); if (said) return trialSays(game, trial, said, e.name, e.id) || true; }
      }
      if (e.row) return lightRow(game, e);
      if (e.stop) return reachStop(game, e);
      if (e.race && raceLeft(game, TOWN_QUEST_BY_ID[e.race]) && recordTownEvent(game, 'race:' + e.race)) {
        game.townQuests.race = null; log(game, TOWN_QUEST_BY_ID[e.race].name + ' : arrivé à temps.');
        open(game, 'dialog', e.name, e.won, 'fire'); return true;
      }
      if (e.race && game.townQuests.events.includes('race:' + e.race)) { open(game, 'dialog', e.name, e.won.slice(-1), 'elder'); return true; }
      recordTownEvent(game, 'read:' + e.id);
      open(game, 'dialog', e.name, e.text, 'elder');
      return true;
    case 'townsfolk': {
      // While a trial is played, a person can be one of its pieces.
      const played = e.trial ? trialIn(game) : null;
      if (played && played.quest.id === e.trial) { const said = played.rules.touch(played.state, e.id, trialContext(game)); if (said) return trialSays(game, played, said, e.name, e.id) || true; }
      const lines = [...(e.mate ? mateWords(game, e.mate) : e.text), ...recalled(game, e.recall)], choices = [];
      // A carrier quest can end with this resident: their answer is written,
      // recorded once, and the giver still has to be told.
      for (const quest of ALL_ERRANDS) {
        if (quest.deliverTo !== e.id || !game.townQuests.accepted.includes(quest.id)) continue;
        if (recordTownEvent(game, 'deliver:' + quest.id)) {
          lines.push(...quest.delivery);
          log(game, 'Lettre remise : ' + quest.name + '.');
        }
      }
      // A witness repeats what they saw as long as the question is open.
      for (const quest of ALL_ERRANDS) {
        if (!quest.hears?.[e.id] || !game.townQuests.accepted.includes(quest.id) || game.townQuests.completed.includes(quest.id)) continue;
        // Some words are for a companion: they are not said to whoever comes alone.
        if (quest.along && game.mates.with !== quest.mate.id) { lines.push(`Il faudrait revenir avec ${bodyOf(quest.mate.id).name.split(',')[0]}.`); continue; }
        lines.push(...quest.hears[e.id]);
        if (recordTownEvent(game, `hear:${quest.id}:${e.id}`)) log(game, quest.name + ' : témoignage ' + de(e.name.split(',')[0]) + '.');
      }
      // Somebody who wants one thing and has another.
      for (const quest of ALL_ERRANDS) {
        const deal = dealOf(game, quest, e.id); if (!deal) continue;
        lines.push(deal.ask); choices.push({ label: `Proposer ${quest.swap.things[heldFor(game, quest)]}`, action: 'town-quest', mode: 'swap', quest: quest.id, person: e.id });
      }
      lines.push(...echoOf(game, e.id));
      // A house of the inn: what its people make of the traveller.
      const house = orderTalk(game, e); lines.push(...house.lines); choices.push(...house.choices);
      const mate = mateTalk(game, e); lines.push(...mate.lines);
      const quest = townQuestFor(e.id, game);
      const rumor = e.mate ? null : rumorFor(game, game.area);
      if (rumor) lines.push(rumor);
      if (quest) {
        const status = townQuestStatus(game, quest);
        if (!status.completed && quest.tale) lines.push(taleLine(quest));
        if (status.completed) lines.push(...[afterOf(game, quest)].flat());
        else if (status.accepted && quest.brew && status.ready) {
          lines.push(...quest.brew[0].prompt); choices.push(...brewChoices(quest, []));
        } else if (!status.accepted) {
          lines.push(...recalled(game, quest.recall), ...quest.offer);
          choices.push({ label: 'Accepter : ' + quest.name, action: 'town-quest', mode: 'accept', quest: quest.id });
        } else if (quest.options && !status.chosen && status.ready) {
          lines.push(...[quest.prompt].flat());
          for (const option of quest.options) {
            choices.push({ label: option.label, action: 'town-quest', mode: 'decide', quest: quest.id, value: option.value });
          }
        } else {
          lines.push(quest.reminder);
          for (const [label, ok] of status.requirements) lines.push((ok ? '[x] ' : '[ ] ') + label);
          if (quest.trial && !status.ready && !trialWon(game, quest)) choices.push({ label: quest.trial.label, action: 'town-quest', mode: 'trial', quest: quest.id });
          if (quest.lead && !status.ready) choices.push({ label: quest.lead.label, action: 'town-quest', mode: 'lead', quest: quest.id });
          if (quest.race && !status.ready) choices.push({ label: quest.race.label, action: 'town-quest', mode: 'race', quest: quest.id });
          if (status.ready) choices.push({ label: 'Remettre : ' + quest.name, action: 'town-quest', mode: 'claim', quest: quest.id });
        }
      }
      choices.push(...mate.choices);
      open(game, 'dialog', e.name, lines, e.art || 'mira', choices);
      return true;
    }
    case 'innkeeper': {
      const s = stats(game);
      const rested = game.player.hp === s.maxHp && game.player.mana === s.maxMana;
      game.player.hp = s.maxHp; game.player.mana = s.maxMana;
      game.campaign.checkpoint = { area: game.area, x: Math.round(game.x), y: Math.round(game.y) };
      log(game, rested ? `${e.name} vous sert une assiette chaude.` : 'Un lit, un bol de soupe, un feu qui tient : vie et aura restaurées.');
      open(game, 'dialog', e.name, [
        ...e.text,
        'Vos PV et votre aura sont restaurés. Cette auberge est votre dernier feu de repos.',
        ...lessonLines(game),
      ], e.art || 'bard', [...mateOptions(game), ...orderOptions(game), ...almanacOptions(game), ...boardOptions(game), ...lessonChoices(game), ...prepareChoices(game)]);
      return true;
    }
    case 'keeper': {
      const service = e.service;
      const once = service && !['trade', 'heal'].includes(service.kind);
      const used = once && game.services.includes(game.area);
      const lines = [...e.text];
      if (service) lines.push(used ? (service.done || 'Ce service a déjà été rendu.') : service.hint);
      const choices = service && !used ? [{ label: service.label, action: 'keeper', service, hall: game.area }] : [];
      open(game, 'dialog', e.name, [...lines, ...lessonLines(game)], e.art || 'mira', [...choices, ...lessonChoices(game)]);
      return true;
    }
    default: return false;
  }
}

// The heart of the depths keeps finds that exist nowhere else.
// The piece a region left there comes first.
function depthsFind(game) {
  const own = leftIn(game.campaign.expedition.region)?.id, left = DEPTHS.filter(id => !game.bag[id]);
  if (!left.length && (!own || game.bag[own])) return null;
  const id = own && !game.bag[own] ? own : left[game.campaign.expedition.seed % left.length];
  add(game, id); log(game, 'Trouvaille des profondeurs : ' + ITEMS[id].name + '.');
  return [`Au cœur des profondeurs, quelque chose vous attendait : ${ITEMS[id].name}.`, ...findLines(game, id)];
}
// Rare arms a workshop could bring up to its own strength.
// A master's hand goes one step beyond what the workshop sells, with the finest of the country.
const temperOffer = (game, id, region, rank) => {
  const { kind } = ITEMS[id], trade = tradeOfKind(kind), level = tradeLevel(game, trade), land = COUNTRY_BY_ID[region], power = powerOf(game, id);
  if (!(ITEMS[id].trait || SET_OF[id])) return null;
  const master = power >= forgedPower(kind, rank);
  if (master && !(land && level >= land.need && power < forgedPower(kind, rank + 1))) return null;
  const to = rank + (master ? 1 : 0);
  return { to, master, trade, power: forgedPower(kind, to), gold: madeFor(temperGold(kind, to), level), cost: { [region + '.material']: TEMPER_COST, ...(master ? { [region + '.fine']: MASTER_FINE } : {}) } };
};
function temperings(game, region, rank) {
  return [...new Set([game.player.weapon, game.player.armor])].map(id => ({ id, offer: temperOffer(game, id, region, rank) })).filter(({ offer }) => offer).map(({ id, offer }) => ({
    label: `${offer.master ? 'Retrempe de maître' : 'Retremper'} : ${ITEMS[id].name}, ${powerOf(game, id)} > ${offer.power} / ${TEMPER_COST} ressources${offer.master ? `, ${MASTER_FINE} ${ITEMS[region + '.fine'].name}` : ''} / ${offer.gold} or`, action: 'temper', item: id, region, rank }));
}
// Far from home, the hand that knows how costs more than the metal.
export const temperGold = (kind, rank) => (kind === 'weapon' ? 40 + rank * 30 + rank * rank * 3 : 30 + rank * 25 + Math.round(rank * rank * 2.5));
function temper(game, { item, region, rank }) {
  const { kind, name } = ITEMS[item], offer = game.bag[item] ? temperOffer(game, item, region, rank) : null;
  if (!offer) return false;
  if (Object.entries(offer.cost).some(([id, count]) => (game.bag[id] || 0) < count) || game.player.gold < offer.gold) { game.ui.text = ['Matériaux ou or insuffisants. Explorez la région ou ses profondeurs.']; return false; }
  for (const [id, count] of Object.entries(offer.cost)) game.bag[id] -= count;
  game.player.gold -= offer.gold; game.tempers[item] = offer.to;
  const learned = practice(game, offer.trade, 'piece', COUNTRY_BY_ID[region]?.rank ?? 18, log);
  game.ui.text = [`${name} ressort du feu plus solide : ${kind === 'weapon' ? 'attaque' : 'défense'} +${powerOf(game, item)}.`, 'Le feu n\'a rien effacé : ' + (ITEMS[item].trait ? traitLines(ITEMS[item].trait).join('. ') : 'elle est toujours de la panoplie') + '.', ...(learned ? [learned] : [])];
  game.ui.choices = game.ui.choices.filter(choice => choice.action !== 'temper' || choice.item !== item);
  log(game, 'Retrempe : ' + name + '.');
  return true;
}

export function choose(game, index) {
  const option = game.ui?.choices?.[index];
  if (!option) return false;
  const handled = almanacChoose(game, option, campaignApi) ?? orderChoose(game, option, campaignApi) ?? mateChoose(game, option, campaignApi) ?? tradeChoose(game, option, campaignApi) ?? strayChoose(game, option, campaignApi) ?? tableChoose(game, option, campaignApi) ?? homeChoose(game, option, campaignApi) ?? reserveChoose(game, option, campaignApi) ?? campaignChoose(game, option, campaignApi) ?? sagaChoose(game, option, campaignApi);
  // A gift given back may leave more life than the traveller can hold.
  if (handled === 'settle') { settle(game); return true; }
  if (handled !== null) return handled;
  if (option.action === 'temper') return temper(game, option);
  if (option.action === 'buy') {
    const item = ITEMS[option.item];
    const price = item.kind === 'consumable' ? priceAt(item.price, game.player.level) : item.price;
    if (game.player.gold < price) { game.ui.text = ['Votre bourse est trop légère pour cet achat.']; return false; }
    if (item.kind !== 'consumable' && game.bag[option.item]) { game.ui.text = ['Vous possédez déjà cet équipement.']; return false; }
    game.player.gold -= price; add(game, option.item);
    game.ui.text = [`${item.name} rejoint votre sac. Bourse : ${game.player.gold} or.`, ...(TRINKETS[option.item] ? findLines(game, option.item) : setLine(game, option.item)), 'Ouvrir [I] après cette conversation pour équiper un achat.'];
    log(game, `Achat : ${item.name}.`); return true;
  }
  if (option.action === 'herbquest') {
    game.flags.herbsAccepted = true;
    game.ui.text = ['"Rapportez-moi trois feuilles de lune. Merci, aventurier."'];
    game.ui.choices = game.ui.choices.filter(c => c.action !== 'herbquest');
    log(game, 'Quête acceptée : Les remèdes de Lys.'); return true;
  }
  if (option.action === 'rune') {
    const order = ['root', 'moon', 'flame'];
    if (option.rune !== order[game.flags.runeStep]) {
      game.flags.runeStep = 0;
      game.ui.text = ['Les runes s\'éteignent. Recommencez depuis la racine.', '"Sous la RACINE dort la LUNE. Dans son rêve naît la FLAMME."'];
    } else {
      game.flags.runeStep++;
      game.ui.text = [`La rune s'éveille. ${game.flags.runeStep}/3.`, '"Sous la RACINE dort la LUNE. Dans son rêve naît la FLAMME."'];
      if (game.flags.runeStep === 3) {
        add(game, 'key'); gainXp(game, 15, true);
        game.ui.kind = 'dialog'; game.ui.choices = [];
        game.ui.text = ['La pierre s\'ouvre : vous obtenez le Sceau des racines.', 'Le passage vers l\'abbaye, au nord-est, répond maintenant à votre présence.'];
        log(game, 'Le Sceau des racines ouvre la route de l\'abbaye. +15 expérience.');
      }
    }
    return true;
  }
  if (option.action === 'device') {
    const device = areaFor(game).entities.find(e => e.id === option.device);
    if (!device || device.kind !== 'riddle') return false;
    const right = touch(game, device, areaFor(game).entities, option.answer) === 'done';
    game.ui.text = right ? device.done : device.wrong; game.ui.choices = [];
    log(game, device.name + (right ? ' : la bonne réponse.' : ' : rien ne bouge.'));
    return right;
  }
  if (option.action === 'keeper') return keeperService(game, option);
  if (option.action === 'learn') return learnFrom(game, option);
  if (option.action === 'town-quest') return townQuestChoose(game, option);
  if (option.action === 'delve') return delveChoose(game, option);
  return false;
}

// Floor events are one-time unless they trade for gold. The used id joins the
// expedition looted list, which the save already validates and the entity
// filter already hides.
function delveChoose(game, option) {
  const expedition = game.campaign.expedition;
  const mark = () => { if (!expedition.looted.includes(option.id)) expedition.looted.push(option.id); };
  const finish = (lines, message) => {
    game.ui.text = lines; game.ui.choices = []; mark(); log(game, message); return true;
  };
  if (option.mode === 'offer') {
    const tithe = priceAt(12, game.player.level);
    if (game.player.gold < tithe) { game.ui.text = ['Il vous manque de l\'or pour cette offrande.']; return false; }
    const s = stats(game);
    game.player.gold -= tithe; game.player.hp = s.maxHp; game.player.mana = s.maxMana; gainXp(game, 15, true);
    return finish(['Vous déposez ' + tithe + ' pièces dans les encoches.', 'La pierre boit la lumière et rend la vie et l\'aura. +15 expérience.'],
      'Autel des profondeurs : vie et aura restaurées.');
  }
  if (option.mode === 'touch') {
    gainXp(game, 8, true);
    return finish(['La pierre est tiède sous votre paume.', 'Un mot vous revient, que vous ne connaissiez pas encore. +8 expérience.'],
      'Autel des profondeurs touché.');
  }
  if (option.mode === 'jump') {
    const damage = Math.max(1, Math.min(option.damage || 6, game.player.hp - 1));
    game.player.hp -= damage; gainXp(game, 10, true);
    return finish(['Vous franchissez la dalle d\'un bond. ' + damage + ' PV perdus.', 'Le mécanisme claque dans le vide derrière vous. +10 expérience.'],
      'Dalle ancienne franchie de justesse.');
  }
  if (option.mode === 'probe') {
    if (game.player.mana < 2) { game.ui.text = ['Votre aura est trop basse pour sonder la dalle.']; return false; }
    game.player.mana -= 2; gainXp(game, 8, true);
    return finish(['L\'aura suit les rainures et trouve le ressort.', 'Le mécanisme cède sans bruit. +8 expérience.'],
      'Dalle ancienne neutralisée avec l\'aura.');
  }
  if (option.mode === 'shrine-drink') {
    const s = stats(game);
    game.player.mana = s.maxMana; gainXp(game, 14, true);
    return finish(['Une fraîcheur claire parcourt vos épaules : votre aura est entièrement restaurée.', '+14 expérience.'],
      'Sanctuaire d\'aura : aura restaurée.');
  }
  if (option.mode === 'shrine-blood') {
    const s = stats(game);
    const cost = Math.max(1, Math.min(Math.round(s.maxHp * 0.2), game.player.hp - 1));
    game.player.hp -= cost;
    game.bag.elixir = (game.bag.elixir || 0) + 1;
    gainXp(game, 22, true);
    return finish(['Vous payez ' + cost + ' PV à la vasque : une fiole de soin se condense aussitôt.', '+1 ' + ITEMS.elixir.name + ', +22 expérience.'],
      'Sanctuaire d\'aura : +1 fiole de soin.');
  }
  if (option.mode === 'coffer-force') {
    const s = stats(game);
    const shock = Math.max(1, Math.min(Math.round(s.maxHp * 0.15), game.player.hp - 1));
    const gold = 18 + game.player.level * 3;
    game.player.hp -= shock;
    game.player.gold += gold;
    if (option.material && ITEMS[option.material]) game.bag[option.material] = (game.bag[option.material] || 0) + 1;
    gainXp(game, 12, true);
    return finish(['Le sceau claque en vous coûtant ' + shock + ' PV, mais le couvercle saute !', '+' + gold + ' or' + (option.material && ITEMS[option.material] ? ', +1 ' + ITEMS[option.material].name : '') + ', +12 expérience.'],
      'Coffre scellé forcé : +' + gold + ' or.');
  }
  if (option.mode === 'coffer-unseal') {
    if (game.player.mana < 3) { game.ui.text = ['Il vous faut au moins 3 points d\'aura pour dissiper ce sceau.']; return false; }
    const gold = 18 + game.player.level * 3;
    game.player.mana -= 3;
    game.player.gold += gold;
    if (option.material && ITEMS[option.material]) game.bag[option.material] = (game.bag[option.material] || 0) + 1;
    gainXp(game, 14, true);
    return finish(['Votre aura dénoue le sceau sans une étincelle.', '+' + gold + ' or' + (option.material && ITEMS[option.material] ? ', +1 ' + ITEMS[option.material].name : '') + ', +14 expérience.'],
      'Coffre scellé ouvert proprement : +' + gold + ' or.');
  }
  if (option.mode === 'brazier-warm') {
    const s = stats(game);
    const heal = Math.max(1, Math.round(s.maxHp * 0.45));
    game.player.hp = Math.min(s.maxHp, game.player.hp + heal);
    gainXp(game, 10, true);
    return finish(['La chaleur du brasero dénoue la fatigue : +' + heal + ' PV.', '+10 expérience.'],
      'Brasero de fortune : +' + heal + ' PV.');
  }
  if (option.mode === 'brazier-stoke') {
    const price = priceAt(8, game.player.level);
    if (game.player.gold < price) { game.ui.text = ['Il vous manque de l\'or pour raviver ce brasero.']; return false; }
    const s = stats(game);
    game.player.gold -= price;
    game.player.hp = s.maxHp; game.player.mana = s.maxMana;
    game.bag.tonic = (game.bag.tonic || 0) + 1;
    gainXp(game, 18, true);
    return finish(['La flamme monte haut : vie et aura restaurées, et vous récupérez 1 ' + ITEMS.tonic.name + '.', '+18 expérience.'],
      'Brasero de fortune ravivé : PV, aura et 1 tonique.');
  }
  if (option.mode === 'oracle-read') {
    const s = stats(game);
    const restore = Math.max(1, Math.round(s.maxMana * 0.35));
    game.player.mana = Math.min(s.maxMana, game.player.mana + restore);
    gainXp(game, 20, true);
    return finish(['Les repères gravés éclaircissent la suite de l\'étage : +' + restore + ' aura.', '+20 expérience.'],
      'Stèle d\'oracle étudiée : +20 expérience.');
  }
  if (option.mode === 'oracle-coin') {
    const price = priceAt(6, game.player.level);
    if (game.player.gold < price) { game.ui.text = ['Il vous manque de l\'or pour cette offrande.']; return false; }
    game.player.gold -= price;
    if (option.material && ITEMS[option.material]) game.bag[option.material] = (game.bag[option.material] || 0) + 1;
    gainXp(game, 26, true);
    return finish(['La niche s\'ouvre sur un éclat précieux : +1 ' + (ITEMS[option.material]?.name || 'matériau') + '.', '+26 expérience.'],
      'Stèle d\'oracle : matériau rare obtenu.');
  }
  return false;
}

// One of several things to light in order. The wrong one puts them all out.
function lightRow(game, e) {
  const quest = TOWN_QUEST_BY_ID[e.row], { order, wrong, lit: already, done } = quest.row, lit = rowLit(game, quest), said = lines => open(game, 'dialog', e.name, lines, 'fire');
  if (order.slice(0, lit).includes(e.id)) said([already]);
  else if (order[lit] !== e.id) { delete game.townQuests.row; said([...e.text, ...wrong]); log(game, `${quest.name} : tout est à refaire.`); }
  else if (lit + 1 === order.length) { delete game.townQuests.row; recordTownEvent(game, 'row:' + quest.id); said([...e.text, ...done]); log(game, `${quest.name} : tout est allumé.`); }
  else { game.townQuests.row = { quest: quest.id, lit: lit + 1 }; said([...e.text, `${lit + 1} sur ${order.length}.`]); }
  return true;
}
// Shelters along a way that is walked with somebody. Too slow, one starts again from the last.
function reachStop(game, e) {
  const quest = TOWN_QUEST_BY_ID[e.stop], { stops, idle, again, late, steps } = quest.race, race = game.townQuests.race, i = stops.indexOf(e.id), said = lines => open(game, 'dialog', e.name, lines, 'fire');
  if (townQuestStatus(game, quest).ready || race?.quest !== quest.id) said([idle]);
  else if (i === race.at - 1) { race.from = game.steps; said([again, `Vous avez ${steps} pas.`]); }
  else if (i < race.at) said([idle]);
  else if (i > race.at || !raceLeft(game, quest)) said([late]);
  else if (i === stops.length - 1) { game.townQuests.race = null; recordTownEvent(game, 'race:' + quest.id); said(e.text); log(game, `${quest.name} : arrivé.`); }
  else { Object.assign(race, { at: i + 1, from: game.steps }); said([...e.text, `${i + 1} sur ${stops.length}. La suivante est à moins de ${steps} pas.`]); }
  return true;
}
// Something made in several gestures: each answer is kept in the next ones, and tasted at the end.
const brewChoices = (quest, picks) => quest.brew[picks.length].options.map(({ value, label }) => ({ label, action: 'town-quest', mode: 'brew', quest: quest.id, picks: [...picks, value] }));

// Accept, deliver or decide one street errand. Rewards are paid once, when the
// quest is completed, and the town remembers it in game.townQuests.
function townQuestChoose(game, option) {
  const quest = TOWN_QUEST_BY_ID[option.quest];
  if (!quest) return false;
  const status = townQuestStatus(game, quest);
  if (option.mode === 'accept') {
    if (status.completed || !questOpen(game, quest)) return false;
    if (!status.accepted) {
      game.townQuests.accepted.push(quest.id);
      log(game, 'Quête acceptée : ' + quest.name + '.');
    }
    game.ui.text = [quest.name, ...(quest.lair ? [LAIR_ADVICE[quest.lair]] : []), ...(quest.needs.length
      ? quest.needs.map(need => '[ ] ' + need.label)
      : [quest.prompt || []].flat()), quest.options && !quest.needs.length ? 'Reparlez-moi quand vous aurez choisi.' : 'Revenez me voir quand ce sera fait.'];
    game.ui.choices = [];
    return true;
  }
  if (!status.accepted || status.completed) return false;
  if (option.mode === 'race') {
    if (!quest.race || status.ready) return false;
    game.townQuests.race = { quest: quest.id, from: game.steps, ...(quest.race.stops ? { at: 0 } : {}) };
    game.ui.text = [...quest.race.text, `Vous avez ${quest.race.steps} pas.`]; game.ui.choices = [];
    log(game, `${quest.name} : ${quest.race.steps} pas, pas un de plus.`);
    return true;
  }
  if (option.mode === 'trial') {
    const rules = ORDEALS[quest.id]; if (!quest.trial || !rules || status.ready || trialWon(game, quest)) return false;
    game.townQuests.trial = { quest: quest.id, state: rules.begin(trialContext(game)) };
    game.ui.text = quest.trial.text; game.ui.choices = []; return true;
  }
  if (option.mode === 'try') {
    const trial = trialIn(game); if (trial?.quest.id !== quest.id) return false;
    const said = trial.rules.choose(trial.state, option.entity, option.pick, trialContext(game)), name = game.ui.title;
    if (!said?.text) { closeDialog(game); trialSays(game, trial, said, name); return true; }
    return trialSays(game, trial, said, name, option.entity);
  }
  if (option.mode === 'lead') {
    if (!quest.lead || status.ready) return false;
    game.townQuests.lead = beginLead(quest, areaFor(game).entities.find(e => e.id === quest.lead.who), game.steps);
    game.ui.text = quest.lead.text; game.ui.choices = []; log(game, `${quest.name} : ne vous retournez pas.`);
    return true;
  }
  if (option.mode === 'swap') {
    const deal = dealOf(game, quest, option.person); if (!deal) return false;
    const right = heldFor(game, quest) === deal.wants; game.ui.choices = []; game.ui.text = [right ? deal.line : quest.swap.no];
    if (!right) return true;
    if (deal.gives === quest.swap.end) { delete game.townQuests.swap; recordTownEvent(game, 'swap:' + quest.id); } else game.townQuests.swap = { quest: quest.id, held: deal.gives };
    game.ui.text.push(`Vous avez maintenant ${quest.swap.things[deal.gives]}.`); log(game, `${quest.name} : vous avez ${quest.swap.things[deal.gives]}.`);
    return true;
  }
  if (option.mode === 'brew') {
    if (!status.ready || !quest.brew) return false;
    const chosen = option.picks.map((value, i) => quest.brew[i]?.options.find(one => one.value === value)); if (chosen.some(one => !one)) return false;
    if (chosen.length < quest.brew.length) { game.ui.text = [chosen.at(-1).said, ...quest.brew[chosen.length].prompt]; game.ui.choices = brewChoices(quest, option.picks); return true; }
    const off = chosen.find(one => one.wrong);
    if (off) { game.ui.text = [quest.name, chosen.at(-1).said, off.wrong]; game.ui.choices = []; return true; }
    completeTownQuest(game, quest, quest.reward, [chosen.at(-1).said, ...quest.complete]);
    return true;
  }
  if (option.mode === 'decide') {
    if (!status.ready) return false;
    const choice = quest.options?.find(item => item.value === option.value);
    if (!choice) return false;
    // Not the right answer: it is said, and the question stays open.
    if (choice.wrong) { game.ui.text = [quest.name, choice.wrong]; game.ui.choices = []; return true; }
    game.townQuests.choices[quest.id] = choice.value;
    // Some decisions do a piece of work in the traveller's house.
    for (const piece of choice.opens || []) if (!game.home.done.includes(piece)) game.home.done.push(piece);
    completeTownQuest(game, quest, choice.reward, [...[choice.line].flat(), ...recalled(game, quest.then)]);
    return true;
  }
  if (option.mode === 'claim') {
    if (!status.ready) {
      game.ui.text = [quest.name, ...status.requirements.map(([label, ok]) => (ok ? '[x] ' : '[ ] ') + label)];
      return false;
    }
    for (const need of quest.needs) {
      if (need.kind === 'item' && need.take) game.bag[need.item] -= need.count;
    }
    completeTownQuest(game, quest, quest.reward, quest.complete);
    return true;
  }
  return false;
}

function completeTownQuest(game, quest, reward, lines) {
  game.townQuests.completed.push(quest.id);
  // The houses of the inn take anyone, at any level: they pay by what one is.
  const measure = quest.order && questPay(game, { reward }); if (measure) reward = { ...reward, gold: measure.gold };
  game.player.gold += reward.gold || 0;
  if (reward.item) add(game, reward.item, reward.count || 1);
  // An errand in a far town is worth a share of that region's levels.
  const region = REGION_BY_ID[WORLD[quest.town]?.region];
  const xp = measure ? measure.xp : reward.xp && region ? xpShare(region.rank, quest.share || 'errand') : reward.xp;
  const learned = xp ? gainXp(game, xp) : 0;
  const gains = [];
  if (reward.gold) gains.push('+' + reward.gold + ' or');
  if (learned) gains.push('+' + learned + ' expérience');
  if (reward.item) gains.push('+' + (reward.count || 1) + ' ' + ITEMS[reward.item].name);
  if (quest.order?.id) earn(game, ESTEEM.quest, log);
  if (quest.mate) warm(game, quest.mate.id, WARMTH.step, log);
  const page = pageGiven(quest);
  game.ui.kind = 'dialog';
  game.ui.text = ['Quête accomplie : ' + quest.name, ...lines, ...(gains.length ? [gains.join(' / ')] : []), ...(TRINKETS[reward.item] ? findLines(game, reward.item) : []), ...(page ? [...page.found, `Page du Registre : "${page.name}". Elle se lit avec [K], onglet Registre.`] : [])];
  if (page) log(game, `Page du Registre trouvée : ${page.name}.`);
  game.ui.choices = [];
  log(game, 'Quête accomplie : ' + quest.name + '.');
}

// Some keepers teach a technique, once, for gold.
function lessonHere(game) {
  const lesson = lessonAt(game.area);
  return lesson && !game.techniques.bought.includes(lesson.id) ? lesson : null;
}
function lessonLines(game) {
  const lesson = lessonHere(game);
  return lesson ? ['"Je peux aussi vous apprendre un tour. ' + lesson.name + ', ça s\'appelle."', lesson.text] : [];
}
function lessonChoices(game) {
  const lesson = lessonHere(game);
  return lesson ? [{ label: `Apprendre : ${lesson.name} / ${lesson.learn.master[1]} or`, action: 'learn', technique: lesson.id }] : [];
}
const prepareChoices = game => (knownTechniques(game).length && canPrepare(game) ? [{ label: 'Préparer vos techniques', action: 'prepare' }] : []);
function learnFrom(game, option) {
  const lesson = lessonHere(game);
  if (!lesson || lesson.id !== option.technique) return false;
  const [, gold] = lesson.learn.master;
  if (game.player.gold < gold) { game.ui.text = [`Il vous manque ${gold - game.player.gold} or pour cette leçon.`]; return false; }
  const before = knownTechniques(game);
  game.player.gold -= gold; game.techniques.bought.push(lesson.id);
  game.ui.text = [lesson.lesson, ...welcomeTechniques(game, before)];
  game.ui.choices = prepareChoices(game);
  return true;
}
// Whatever was just learned: said once, and carried at once if a place is free.
function welcomeTechniques(game, before) {
  return knownTechniques(game).filter(t => !before.includes(t)).map(t => {
    const carried = game.techniques.ready.length < readyMax(game) && toggleReady(game, t.id);
    log(game, 'Nouvelle technique : ' + t.name + '.');
    return `Nouvelle technique : ${t.name}. ${carried ? 'Vous l\'emportez aussitôt.' : 'À préparer près d\'un feu [T].'}`;
  });
}
// Techniques are chosen by a fire or at an inn, never on the road.
export function canPrepare(game) {
  if (game.ui && game.ui.kind === 'combat') return false;
  return areaFor(game).entities.some(e => ['camp', 'innkeeper'].includes(e.type) && Math.hypot(e.x - game.x, e.y - game.y) <= 4);
}
export function prepareTechnique(game, id) { return canPrepare(game) && toggleReady(game, id); }

// --- The way ----------------------------------------------------------------------
// The first way is free, wherever it is taken. Leaving one, or starting its tree again,
// is done by a fire, and paid.
export const canForget = game => canPrepare(game) && game.player.gold >= forgetPrice(game);
export function choosePath(game, id) {
  if (!PATH_BY_ID[id] || game.ui?.kind === 'combat') return false;
  const again = game.path;
  if (again) { if (!canForget(game)) return false; game.player.gold -= forgetPrice(game); }
  game.path = newPath(id);
  game.techniques.ready = game.techniques.ready.filter(known => !isSpell(ARTS[known]));
  // The first spell comes with the way.
  spendPoint(game, id + '.a1');
  settle(game);
  const { plural } = PATH_BY_ID[id];
  log(game, again?.id === id ? 'Vous reprenez votre voie depuis le début.' : `Vous suivez désormais la voie des ${plural}.`);
  return true;
}
// The first keys are for the spells of the way.
const spellsFirst = game => game.techniques.ready.sort((a, b) => isSpell(ARTS[b]) - isSpell(ARTS[a]));
/** One point of the tree. A spell just learned is carried at once if there is room. */
export function spendPoint(game, node) {
  if (game.ui?.kind === 'combat' || !raiseNode(game, node)) return false;
  if (NODE_BY_ID[node].spell && !game.techniques.ready.includes(node) && toggleReady(game, node)) spellsFirst(game);
  return true;
}
export const spendGift = (game, id, count) => game.ui?.kind !== 'combat' && raiseAffinity(game, id, count);
/** Spends everything that is left in a sensible order. */
export function spendForMe(game) {
  if (game.ui?.kind === 'combat') return 0;
  const spent = advise(game);
  for (const node of Object.keys(game.path?.ranks || {})) if (NODE_BY_ID[node].spell && !game.techniques.ready.includes(node)) toggleReady(game, node);
  spellsFirst(game);
  return spent;
}
// What the traveller gained by choosing, the far lands have too: their creatures are
// sturdier for someone who follows a way. Read from the place, never from the hero, so
// that a level gained is always a level gained.
const wayOf = game => { if (!game.path) return null; const at = Math.min(topOf(areaFor(game)), game.player.level + 10); return { hp: 1 + WAY_HP * Math.min(1, at / 60), attack: 1 + WAY_ATTACK * Math.min(1, at / 60) }; };
const WAY_HP = 0.35, WAY_ATTACK = 0.15;
const toughen = (enemy, way) => (enemy && way ? { ...enemy, hp: Math.round(enemy.hp * way.hp), attack: Math.max(1, Math.round(enemy.attack * way.attack)) } : enemy);

/** What a creature is made of now. Kovak borrows each element in turn. */
export const elementOfFoe = game => (game.ui.enemyId === 'kovak' ? RING[Math.floor((game.ui.turn - 1) / 2) % 4] : natureOf(game.ui.enemyId, ENEMIES[game.ui.enemyId]));
/** The element of one choice of the traveller: 'attack', 'magic' or 'tech:id'. */
export function elementOfChoice(game, choice) {
  if (choice === 'attack') return ARM_OF[game.player.weapon]?.element || null;
  if (choice === 'magic') return pathOf(game)?.elements[0] || 'feu';
  const t = choice?.startsWith('tech:') && ARTS[choice.slice(5)];
  return t ? elementOfTechnique(t, game.player.weapon) : null;
}
/** How the creature takes that element: 1.3, 0.75 or 1. Only a way teaches to use it. */
export const matchOf = (game, element) => (game.path && element ? againstElement(element, elementOfFoe(game)) : 1);
/** How far the rhythm of the way has gone, before `choice` is played. */
export function gaugeOf(game, choice) {
  const battle = game.ui, path = pathOf(game), held = battle?.gauge || 0;
  if (!path || battle?.kind !== 'combat') return 0;
  if (path.gauge.tide) return Math.floor((battle.turn - 1) / 3) % 2;
  if (path.gauge.thirst) return Math.min(5, Math.max(0, Math.ceil((1 - game.player.hp / stats(game).maxHp) * 6 - 0.5)));
  if (path.gauge.clock) return (battle.turn - 1) % 4 + 1;
  if (path.id === 'courlis' && choice) return choice === battle.lastAct ? 0 : Math.min(5, held + (battle.lastAct ? 1 : 0));
  return held;
}
export const noon = game => pathOf(game)?.id === 'horloger' && gaugeOf(game) === 4;
const healsMore = game => (1 + (perks(game).soin || 0)) * (pathOf(game)?.id === 'passeur' && !gaugeOf(game) ? 1.4 : 1);
// The share a blow gains from the way: affinity, weakness, rhythm.
function wayPower(game, choice) {
  const path = pathOf(game); if (!path) return 1;
  const element = elementOfChoice(game, choice), gauge = gaugeOf(game, choice), spend = choice?.startsWith('tech:') && ARTS[choice.slice(5)]?.spend || 0;
  const rhythm = path.id === 'braisier' ? (element === 'feu' ? (1 + 0.05 * gauge) * (gauge >= 5 && !spend ? 1.4 : 1) : 1)
    : path.id === 'passeur' ? (gauge ? 1.2 : 1) : path.id === 'courlis' ? 1 + 0.04 * gauge : path.id === 'ronceur' ? 1 + 0.06 * gauge : path.id === 'horloger' ? (gauge === 4 ? 1.25 : 1) : 1;
  return (1 + (element ? perks(game)[element] || 0 : 0)) * matchOf(game, element) * rhythm * (1 + spend * gauge);
}
// After the choice: what it fed, or spent.
function turnGauge(game, choice) {
  const battle = game.ui, path = pathOf(game); if (!path || !battle) return;
  const spend = choice.startsWith('tech:') && ARTS[choice.slice(5)]?.spend, before = gaugeOf(game, choice);
  if (path.id === 'braisier') battle.gauge = spend ? 0 : elementOfChoice(game, choice) === 'feu' && (choice === 'magic' || choice.startsWith('tech:')) ? before >= 5 ? 0 : before + 1 : before;
  else if (path.id === 'courlis') battle.gauge = spend ? 0 : before;
  else if (spend) battle.gauge = 0;
  battle.lastAct = choice;
}
// The share of a blow that affinity and a well-chosen armour take off.
export function heldOf(game, element = elementOfFoe(game)) {
  if (!game.path) return 0;
  return heldBy(game, element) + (garbOf(game.player.armor) === element ? GARB : 0) + (pathOf(game).id === 'carrier' ? 0.04 * (game.ui?.gauge || 0) : 0);
}
/** The name of the blow the creature is preparing, and its element. */
export function foeStrike(game) {
  if (game.ui?.kind !== 'combat') return null;
  const element = elementOfFoe(game);
  return { name: strikeName(game.ui.enemyId, ENEMIES[game.ui.enemyId], foePlan(game), element, game.ui.turn), element, plan: foePlan(game) };
}
/** How a choice looks: the clip of the figure, the effect, its element. */
export function gestureOf(game, choice) {
  const element = elementOfChoice(game, choice), swing = familyOf(game.player.weapon).clip;
  if (choice === 'attack') return { clip: swing, fx: 'slash', element, hits: 1 };
  if (choice === 'magic') return { clip: 'cast', fx: 'bolt', element, hits: 1 };
  if (choice === 'guard') return { clip: 'guard', fx: 'shield', element: null, hits: 0 };
  if (choice === 'potion') return { clip: 'drink', fx: 'heal', element: null, hits: 0 };
  const t = ARTS[choice?.slice(5)]; if (!t) return null;
  if (isSpell(t)) return { clip: t.clip === 'slash' || t.clip === 'smash' || t.clip === 'thrust' ? (ARM_OF[game.player.weapon]?.family === 'bow' && t.blade ? 'shoot' : t.clip) : t.clip, fx: t.fx, element, hits: t.hits || (t.blade || t.ember ? 1 : 0) };
  const fx = t.plant ? 'seed' : t.drinks ? 'drain' : t.veil ? 'smoke' : t.heal || t.balm || t.patch ? 'heal' : t.guard || t.wall || t.shield ? 'shield' : t.aim || t.might || t.refresh || t.free ? 'aura' : t.echo || t.all ? 'wave' : t.chill ? 'spikes' : t.ember ? 'bolt' : 'slash';
  return { clip: t.blade ? swing : t.guard || t.wall ? 'guard' : t.ember && !t.all ? 'cast' : 'call', fx, element, hits: t.id === 'averse' ? 4 : t.blade || t.ember ? 1 : 0 };
}

// One written service per craft keeper. Upgrades and lore are rendered once and
// remembered in game.services; trades and the herbalist poultice can be repeated.
function keeperService(game, option) {
  const service = option.service, hall = option.hall;
  if (!service || !WORLD[hall]?.interior) return false;
  const once = !['trade', 'heal'].includes(service.kind);
  if (once && game.services.includes(hall)) {
    game.ui.text = [service.done || 'Ce service a déjà été rendu.']; game.ui.choices = [];
    return false;
  }
  if (service.gold && game.player.gold < service.gold) {
    game.ui.text = ['Votre bourse est trop légère.']; return false;
  }
  if (service.item && (game.bag[service.item] || 0) < (service.count || 1)) {
    game.ui.text = ['Il vous manque : ' + ITEMS[service.item].name + '.']; return false;
  }
  if (service.give && (game.bag[service.give.item] || 0) < service.give.count) {
    game.ui.text = ['Il vous manque : ' + ITEMS[service.give.item].name + '.']; return false;
  }

  if (service.gold) game.player.gold -= service.gold;
  if (service.item) game.bag[service.item] -= service.count || 1;
  if (service.kind === 'upgrade') {
    game.bonus[service.stat] += service.amount;
    if (service.stat === 'hp') game.player.hp = Math.min(stats(game).maxHp, game.player.hp + service.amount);
    if (service.stat === 'mana') game.player.mana = Math.min(stats(game).maxMana, game.player.mana + service.amount);
    game.services.push(hall);
    log(game, 'Service rendu : ' + service.label.split(' / ')[0] + '.');
  } else if (service.kind === 'lore') {
    game.services.push(hall); gainXp(game, service.xp, true);
    log(game, 'Une page des archives reste en mémoire. +' + service.xp + ' expérience.');
  } else if (service.kind === 'trade') {
    game.bag[service.give.item] -= service.give.count;
    add(game, service.gain.item, service.gain.count);
    log(game, 'Échange conclu : +' + service.gain.count + ' ' + ITEMS[service.gain.item].name + '.');
  } else if (service.kind === 'heal') {
    game.player.hp = stats(game).maxHp;
    log(game, 'Cataplasme de l\'herboristerie : PV restaurés.');
  }
  game.ui.text = [service.result];
  game.ui.choices = service.kind === 'trade' || service.kind === 'heal' ? [option] : [];
  return true;
}

// Between two actions: what has just been reached is counted, paid and told.
export function takeStock(game) {
  if (game.ui?.kind === 'combat') return { paid: [], fresh: [], title: null };
  const paid = settleBounties(game, campaignApi), houses = settleOrders(game, campaignApi), { fresh, title } = claimDeeds(game);
  for (const deed of fresh) log(game, `Exploit : ${deed.name}. Renom +${deed.renown}.`);
  if (title) log(game, `On vous appelle désormais : ${title.name}.`);
  return { paid, houses, fresh, title, said: remark(game, log) };
}
// Lets the story speak if its moment has come. The interface calls it once a talk is over.
// A companion may be called or sent home at any time, except in the middle of a fight.
export const keepCompany = (game, id) => befriend(game, id, log);
/** The person who walks along: called, or left at home. What is said opens as a talk. */
export function takeAlong(game, id) {
  if (id && !game.mates.met.includes(id)) return false;
  const who = id || game.mates.with, said = walkWith(game, id, log); if (!said) return false;
  open(game, 'dialog', bodyOf(who).name, said, 'hero'); game.ui.mate = who; return true;
}
/** A word with whoever walks along, wherever one stands. */
export function talkAlong(game) {
  const one = mateOf(game); if (!one || game.ui) return false;
  activate(game, { ...bodyOf(one.id), x: game.x, y: game.y }); game.ui.mate = one.id; return true;
}
export const listen = game => whisper(game, open, !!areaFor(game).safe);

export function closeDialog(game) {
  if (game.ui?.kind === 'combat') return false;
  game.ui = null; return true;
}

export function equip(game, itemId) {
  if (game.ui?.kind === 'combat' || !game.bag[itemId]) return false;
  const item = ITEMS[itemId];
  if (!item) return false;
  if (['ring', 'charm'].includes(item.kind)) {
    // Asking again for something worn takes it off.
    if (!isWorn(game, itemId)) { wear(game, itemId); log(game, `Vous portez : ${item.name}.`); return true; }
    if (game.worn.charm === itemId) game.worn.charm = null; else game.worn.rings = game.worn.rings.filter(id => id !== itemId);
    settle(game); log(game, `Vous retirez : ${item.name}.`); return true;
  }
  if (!['weapon', 'armor'].includes(item.kind)) return false;
  game.player[item.kind] = itemId; settle(game); log(game, `Vous équipez : ${item.name}.`); return true;
}

/** Puts on every piece owned of a set; a ring that is not of it stays if a place is left. */
export function wearSet(game, id) {
  const set = SET_BY_ID[id], held = set ? piecesHeld(set, game.bag) : [];
  if (game.ui?.kind === 'combat' || !held.length) return false;
  const of = kind => held.filter(piece => ITEMS[piece].kind === kind);
  for (const kind of ['weapon', 'armor']) if (of(kind).length) game.player[kind] = of(kind)[0];
  if (of('charm').length) game.worn.charm = of('charm')[0];
  game.worn.rings = [...of('ring'), ...game.worn.rings.filter(ring => !held.includes(ring))].slice(0, RINGS_MAX);
  settle(game); log(game, `Vous portez : ${set.name}, ${held.length} sur ${set.pieces.length}.`); return true;
}

// May be changed at any time, except in the middle of a fight.
export function setDifficulty(game, id) {
  if (game.ui?.kind === 'combat' || !Object.hasOwn(DIFFICULTIES, id) || game.difficulty === id) return false;
  game.difficulty = id; log(game, `Difficulté : ${DIFFICULTIES[id].name}.`);
  return true;
}
export function setTravelerAppearance(game, appearance) {
  if (game.ui?.kind === 'combat' || !TRAVELER_APPEARANCE_IDS.has(appearance) || game.appearance === appearance) return false;
  game.appearance = appearance;
  log(game, `Nouvelle apparence : ${travelerAppearance(appearance).name}. Aucun effet sur les statistiques.`);
  return true;
}

// A flask gives back a share of a hardy traveller's life, never less than its
// written amount.
const HEAL_SHARE = { tonic: 0.2, elixir: 0.45 };
export function healingOf(game, id) { return Math.round(Math.max(ITEMS[id].healing, Math.round(stats(game).maxHp * HEAL_SHARE[id])) * (1 + (perks(game).flask || 0))); }
// A fight leaves no time for more: the rest is guard, craft, or a better day.
export const FLASKS_PER_FIGHT = 3;
export const flasksAllowed = game => FLASKS_PER_FIGHT + (perks(game).gourd || 0);
export function potionInfo(game) {
  const missing = stats(game).maxHp - game.player.hp;
  const id = game.bag.elixir && (missing > 18 || !game.bag.tonic) ? 'elixir' : 'tonic';
  const owned = (game.bag.tonic || 0) + (game.bag.elixir || 0);
  return { id, healing: healingOf(game, id), owned, count: game.ui?.kind === 'combat' ? Math.min(owned, flasksAllowed(game) - (game.ui.drunk || 0)) : owned };
}
export function usePotion(game, preferred) {
  const potion = preferred && ['tonic', 'elixir'].includes(preferred) ? { id: preferred, healing: healingOf(game, preferred), count: game.bag[preferred] || 0 } : potionInfo(game);
  if (!potion.count) { log(game, potion.owned ? `${flasksAllowed(game) > 3 ? 'Quatre' : 'Trois'} fioles dans un combat : votre estomac refuse la suite.` : 'Vous n\'avez plus de fiole.'); return false; }
  const max = stats(game).maxHp;
  if (game.player.hp === max) { log(game, 'Votre vie est déjà pleine.'); return false; }
  const healing = mend(game, potion.healing);
  game.bag[potion.id]--;
  log(game, `Une fiole vous rend ${healing} PV.`); return true;
}

// The level a place is made for: past it, everything done there teaches less.
export function topOf(area) {
  if (area.deep) return area.deep + 3;
  if (area.region) return regionBand(REGION_BY_ID[area.region].rank).to;
  if (area.court || area.evening) return hallLevels(area.court || area.evening).to;
  if (area.isle) return Number(String(area.levels).split(' à ')[1]);
  return area.province === 'Valombre' ? 10 : MAX_LEVEL;
}
export const lessonShare = game => teachesAt(game.player.level, topOf(areaFor(game)));
const lesson = (game, amount) => Math.round(amount * lessonShare(game));
// `whole`: the amount is already what the traveller really learns. Returns what was gained.
function gainXp(game, amount, whole = false) {
  if (!whole) amount = lesson(game, amount);
  if (game.player.level >= MAX_LEVEL) return amount;
  game.player.xp += amount;
  while (game.player.xp >= stats(game).nextXp && game.player.level < MAX_LEVEL) {
    game.player.xp -= stats(game).nextXp; game.player.level++;
    game.player.hp = stats(game).maxHp;
    game.player.mana = stats(game).maxMana;
    log(game, `Niveau ${game.player.level}. Vie et aura restaurées. +6 PV max, +2 aura max.${game.path ? ' Des points de voie attendent [X].' : ''}`);
  }
  if (game.player.level === MAX_LEVEL) game.player.xp = 0;
  return amount;
}

export function combatEnemy(game) {
  const battle = game.ui;
  if (battle?.kind !== 'combat') return null;
  return harden(toughen(packed(indebted(enemyFor(battle.enemyId, battle.scale || 0, battle.affix || null, battle.level || 1, battle.weak || 0, battle.minor || null), battle.debt || 0), battle.part, battle.role, battle.minor?.level || battle.level, battle.soft), battle.way), game.difficulty, foeLevelOf(battle.enemyId, battle.level, battle.minor));
}

// The level a foe stands at, whether it carries its own or only that of its kind.
const foeLevelOf = (id, level, minor) => minor?.level || (level > 1 ? level : ENEMIES[id]?.tier || 1);

// --- Several at once ---------------------------------------------------------------
// The one being aimed at lives in the fight itself, exactly as when it is alone; the
// others wait in `foes`. Looking at another one is swapping the two.
const EACH = ['enemyId', 'scale', 'affix', 'level', 'weak', 'debt', 'minor', 'part', 'role', 'soft', 'beat', 'called', 'hp', 'enraged', 'burn', 'bleed', 'spores', 'weaken', 'chill', 'due', 'taunt', 'cracks', 'stars', 'leap', 'draped', 'guess', 'fold', 'matched', 'ajar', 'grudge'];
function focus(battle, index) {
  if (!battle.foes || index === battle.target) return;
  const from = battle.foes[battle.target], to = battle.foes[index];
  for (const key of EACH) { from[key] = battle[key]; battle[key] = to[key]; }
  battle.target = index;
}
// Does something as if that one were aimed at.
function facing(game, index, does) {
  const battle = game.ui, at = battle.target; focus(battle, index);
  const result = does(); if (at !== undefined) focus(battle, at);
  return result;
}
const hpAt = (battle, index) => (!battle.foes || index === battle.target ? battle.hp : battle.foes[index].hp);
const seats = battle => (battle.foes ? battle.foes.map((_, index) => index) : [0]);
const standing = battle => seats(battle).filter(index => hpAt(battle, index) > 0);
const neighbours = battle => standing(battle).filter(index => battle.foes && index !== battle.target);
const callOf = enemy => enemy.said || enemy.name;
/** Aims at another of them. Costs nothing. */
export function aimAt(game, index) {
  const battle = game.ui;
  if (battle?.kind !== 'combat' || !battle.foes?.[index] || index === battle.target || !(hpAt(battle, index) > 0)) return false;
  focus(battle, index); return true;
}
/** The next one still standing, on that side. */
export function aimNext(game, step = 1) {
  const battle = game.ui; if (battle?.kind !== 'combat' || !battle.foes) return false;
  const many = battle.foes.length;
  for (let n = 1; n < many; n++) { const index = (battle.target + step * n + many * n) % many; if (hpAt(battle, index) > 0) return aimAt(game, index); }
  return false;
}
// Who stands in front of the one being aimed at; -1 when nobody does.
const guardian = battle => (battle.foes && battle.role !== 'guard' ? neighbours(battle).find(index => battle.foes[index].role === 'guard') ?? -1 : -1);
export const isCovered = game => guardian(game.ui) >= 0;
const coverOf = (game, t = {}) => (t.wide || t.past || !isCovered(game) || perks(game).slip ? 1 : COVER);
/** The share of a wide blow that reaches the neighbours. */
export const wideOf = (game, t) => Math.min(1, t.wide * (1 + (perks(game).far || 0)));
/** Everything the interface shows of each of them. */
export function foesOf(game) {
  const battle = game.ui; if (battle?.kind !== 'combat') return [];
  return seats(battle).map(index => facing(game, index, () => {
    const plan = foePlan(game), falls = battle.hp > 0 ? starsOf(game) : 0, still = QUIET.includes(plan) || plan === 'agree', hit = still ? 0 : blowTaken(game, plan).damage, blow = still && !falls || battle.hp <= 0 ? null : { bare: hit - putOff(game, hit) + falls };
    return { index, enemy: combatEnemy(game), enemyId: battle.enemyId, hp: Math.max(0, battle.hp), role: battle.role || null, affix: battle.affix || null, plan, blow, element: elementOfFoe(game), strike: foeStrike(game),
      burn: battle.burn, bleed: battle.bleed, spores: battle.spores, weaken: battle.weaken, chill: battle.chill, due: battle.due || [], stars: battle.stars || [], enraged: battle.enraged, draped: !!battle.draped, ajar: !!battle.ajar, grudge: battle.grudge || 0, glass: battle.hp > 0 ? glassOf(game) : null };
  })).map(foe => ({ ...foe, target: foe.index === (battle.target || 0), covered: !!battle.foes && foe.role !== 'guard' && standing(battle).some(i => i !== foe.index && (i === battle.target ? battle.role : battle.foes[i].role) === 'guard') }));
}
// Newcomers take their place beside the others.
function joinFight(game, company) {
  const battle = game.ui;
  battle.foes ||= [{}]; battle.target ??= 0;
  for (const one of company) {
    battle.foes.push({ weak: 0, debt: 0, enraged: false, burn: 0, bleed: 0, spores: 0, weaken: 0, chill: 0, ...one, hp: 1 });
    const index = battle.foes.length - 1; battle.foes[index].hp = facing(game, index, () => combatEnemy(game).hp);
  }
}
// What was signed is paid at the well: Kovak keeps a share of the traveller's strength.
const indebted = (enemy, debts) => (enemy && debts ? { ...enemy, hp: Math.round(enemy.hp * (1 + DEBT * debts)), attack: Math.round(enemy.attack * (1 + DEBT / 2 * debts)) } : enemy);

const ELITE_AFFIXES = {
  cuirasse: { label: 'cuirasse', hp: 14, armor: 2, xp: 1.3, gold: 1.2 },
  ardent: { label: 'ardent', hp: 8, attack: 2, xp: 1.4, gold: 1.2, pattern: ['attack', 'venom', 'heavy'] },
  vorace: { label: 'vorace', hp: 8, xp: 1.4, gold: 1.5, pattern: ['attack', 'drain', 'heavy', 'drain'] },
  ancien: { label: 'ancien', hp: 16, attack: 1, xp: 1.6, gold: 1.3 },
  spectral: { label: 'spectral', hp: 8, ward: 3, xp: 1.4, gold: 1.2, pattern: ['attack', 'drain', 'mend'] },
};

function enemyFor(enemyId, scale = 0, affixId = null, level = 1, weak = 0, minor = null) {
  const base = ENEMIES[enemyId], affix = affixId ? ELITE_AFFIXES[affixId] : null;
  if (!base) return null;
  // A foe of the large zone grows with its level; everything else is level 1.
  const above = level - 1;
  // A creature roaming a zone is slighter than the story's own, and worth little.
  if (minor) {
    // In the Reserve a creature is only a shape: its strength is that of the shelf.
    if (minor.sized) return { ...base, rage: undefined, soften: undefined, fall: undefined, spoils: undefined, ...minor.sized, name: `${minor.name} niv. ${minor.level}`, xp: minor.xp, gold: minor.gold, elite: null };
    // Brought far below its own country, it keeps the body of its level: never none at all.
    const rise = minor.level - base.tier;
    return { ...base, name: `${minor.name || base.name} niv. ${minor.level}`, hp: Math.round(Math.max(Math.round(base.hp * 0.7) + rise * 8, 6 + minor.level * 4) * (minor.brute ? 1.7 : 1)),
      attack: base.attack - 1 + rise + (minor.brute ? 1 + Math.round(minor.level / 12) : 0), xp: minor.xp, gold: minor.gold, elite: null };
  }
  return { ...base,
    name: (affix ? `${base.name} ${affix.label}` : base.name) + (level > 1 ? ` niv. ${level}` : base.tier ? ` niv. ${base.tier}` : ''),
    hp: base.hp + scale * 5 + above * 14 + (affix?.hp || 0) - weak * (base.soften?.hp || 40),
    attack: base.attack + scale + Math.round(above * (base.grow || 2)) + (affix?.attack || 0) - weak * (base.soften?.attack || 2),
    armor: (base.armor || 0) + Math.floor(scale / 3) + (affix?.armor || 0),
    ward: (base.ward || 0) + (affix?.ward || 0),
    xp: Math.round((base.xp || 0) * (1 + above * 0.1) * (affix?.xp || 1)),
    gold: Math.round((base.gold || 0) * (1 + above * 0.25) * (affix?.gold || 1)),
    pattern: affix?.pattern || base.pattern,
    elite: affix?.label || null,
  };
}

// Skill/DOT effects (Ansenjeo "Poison and bleed added", "DOT", "support
// gems"): each effect is readable by colour, shape and motion, not just a
// number. Burn = orange flicker, bleed = red drip, poison = green bubble,
// sunder = grey crack. The renderer reads these fields; the engine only
// stores the counters.
export const EFFECT_STYLES = Object.freeze({
  burn: { glyph: '*', colour: 'orange', motion: 'flicker' },
  bleed: { glyph: ':', colour: 'red', motion: 'drip' },
  poison: { glyph: 'o', colour: 'green', motion: 'bubble' },
  sunder: { glyph: '#', colour: 'grey', motion: 'crack' },
  spores: { glyph: '%', colour: 'violet', motion: 'bubble' },
  weaken: { glyph: '-', colour: 'blue', motion: 'crack' },
  chill: { glyph: '+', colour: 'ice', motion: 'crack' },
  wall: { glyph: '=', colour: 'blue', motion: 'crack' },
  might: { glyph: '^', colour: 'gold', motion: 'flicker' },
  aim: { glyph: '>', colour: 'gold', motion: 'flicker' },
  echo: { glyph: '~', colour: 'blue', motion: 'drip' },
  seed: { glyph: '.', colour: 'orange', motion: 'flicker' },
  glass: { glyph: '#', colour: 'ice', motion: 'crack' },
  glint: { glyph: '/', colour: 'gold', motion: 'flicker' },
  shield: { glyph: '0', colour: 'ice', motion: 'crack' },
  star: { glyph: '*', colour: 'gold', motion: 'flicker' },
  balm: { glyph: '+', colour: 'green', motion: 'bubble' },
  free: { glyph: '"', colour: 'gold', motion: 'flicker' },
});
export function effectStyleFor(kind) { return EFFECT_STYLES[kind] || null; }

// A bell, a sluice wheel, a hearth: what it does is in lair-builder.mjs, what it
// says is in the lair file.
function useDevice(game, e) {
  const all = areaFor(game).entities;
  if (e.kind === 'riddle' && !game.looted.includes(e.id)) {
    open(game, 'dialog', e.name, e.text, 'fire', e.options.map((label, answer) => ({ label, action: 'device', device: e.id, answer })));
    return true;
  }
  const result = touch(game, e, all);
  if (e.fades && result === 'done') game.fading = { ...game.fading, [e.id]: e.fades };
  if (result === 'already') { open(game, 'dialog', e.name, e.already || ['C\'est déjà fait. Rien de plus à en tirer.'], 'fire'); return true; }
  if (e.kind === 'seek' && result === 'wrong') {
    open(game, 'dialog', e.name, [e.wrong[Number(e.id.split('-').at(-1)) % e.wrong.length], `"${heatOf(e, all)}" souffle quelqu'un, on ne sait pas d'où.`], 'fire'); return true;
  }
  // Nothing in one's hands, or the wrong word: it is said which.
  if (e.kind === 'pour' && result === 'wrong') { const word = carried(areaFor(game), game); open(game, 'dialog', e.name, word ? [`Vous tendez ${word.holds}.`, ...e.wrong] : e.empty, 'fire'); return true; }
  const lines = result === 'wrong' ? e.wrong : result === 'off' ? e.off || e.text : e.text;
  // Several of a kind: say how many are left, and when the last one is done.
  const family = all.filter(x => x.type === 'device' && x.group && x.group === e.group && x.kind === 'once');
  const count = family.filter(x => game.looted.includes(x.id)).length;
  const last = family.length > 1 && count === family.length;
  open(game, 'dialog', e.name, [...lines, ...(last && e.done ? e.done : family.length > 1 ? [`${count}/${family.length}.`] : [])], 'fire');
  return true;
}

function beginCombat(game, entity) {
  const troubled = troubledBy(game, entity.id);
  // Each lit brazier weakens the keeper of the abbey.
  const weak = entity.id === 'sentinel' ? ['abbey-brazier-1', 'abbey-brazier-2'].filter(id => game.looted.includes(id)).length
    // In a lair, whatever its file says troubles the keeper.
    : ENEMIES[entity.enemy].soften ? areaFor(game).entities.filter(e => e.weakens && game.looted.includes(e.id)).length + (troubled ? 1 : 0) : 0;
  const way = wayOf(game);
  const enemy = harden(toughen(indebted(enemyFor(entity.enemy, entity.scale || 0, entity.elite || null, entity.level || 1, weak, entity.minor || null), entity.id === 'kovak' ? game.saga.pacts.length : 0), way), game.difficulty, foeLevelOf(entity.enemy, entity.level, entity.minor));
  game.ui = { kind: 'combat', entityId: entity.id, enemyId: entity.enemy, affix: entity.elite || null, hp: enemy.hp, turn: 1, began: game.player.hp / stats(game).maxHp, rest: {},
    title: enemy.name, art: enemy.art, scale: entity.scale || 0, level: entity.level || 1, weak, debt: entity.id === 'kovak' ? game.saga.pacts.length : 0, minor: entity.minor || null, enraged: false, burn: 0, bleed: 0, poison: 0, sunder: 0,
    ...(way ? { way, gauge: 0, lastAct: null } : {}), spores: 0, weaken: 0, chill: 0, wall: perks(game).wall || 0, struck: false, poised: false, spared: false, might: 0, aim: 0, sight: 0,
    ...(entity.hold ? { hold: entity.hold } : {}),
    text: [troubled ? troubled.cry : entity.hold ? `${entity.wait?.[0] || 'Le jour se lève'} dans ${entity.hold} tours. Il suffit d'être encore debout.` : enemy.elite ? 'Une variante d\'élite garde ce passage.' : 'Le combat commence. Chaque action valide consomme un tour.'] };
  const [own, ...company] = packOf(entity), { gift, bulwark, frozen } = perks(game);
  // What a whole set brings to the first turn.
  if (gift) { game.ui.free = 1; game.ui.from = { free: 'Première phrase' }; }
  if (bulwark) { game.ui.shield = Math.round(stats(game).maxHp * bulwark); game.ui.from = { ...game.ui.from, shield: 'L\'édredon du roi' }; }
  if (own) {
    Object.assign(game.ui, own); game.ui.hp = combatEnemy(game).hp; joinFight(game, company);
    game.ui.text = [troubled ? troubled.cry : `Ils sont ${NUMBER[company.length + 1]}. Vous choisissez qui frapper ; changer de cible ne prend pas de tour.`];
  }
  if (frozen) for (const index of seats(game.ui)) facing(game, index, () => { game.ui.chill = frozen; });
  log(game, company.length ? `${enemy.name} vous barre le chemin, en compagnie.` : `${enemy.name} vous barre le chemin.`);
}
const NUMBER = ['', 'un', 'deux', 'trois', 'quatre'];

// What a foe of the À-Peu-Près saw the traveller do last turn, and does in turn.
const COPIED = { plain: 'attack', art: 'heavy', calm: 'mend' };
// What sort of move a blow is, for a foe that guesses it; nothing for what the traveller did not choose.
const MOVES = { plain: 'un coup simple', art: 'une technique', calm: 'une pause' }, KNOWN = 0.5, CAUGHT = 1.5;
const moveOf = choice => (String(choice || '').startsWith('tech:') ? 'art' : ['attack', 'magic'].includes(choice) ? 'plain' : null);
const rhythmOf = (game, ahead = 0) => {
  const battle = game.ui, enemy = combatEnemy(game), pattern = (battle.enraged && enemy.rage?.pattern) || enemy.pattern || ['attack', 'attack', 'heavy'];
  return battle.taunt === battle.turn + ahead ? 'heavy' : pattern[(battle.turn - 1 + ahead + (battle.beat || 0)) % pattern.length];
};
// What the foe does this turn, or `ahead` turns from now if its rhythm holds.
export function foePlan(game, ahead = 0) {
  const battle = game.ui, seen = rhythmOf(game, ahead), next = seen === 'copy' && !ahead ? COPIED[battle.mine] || 'attack' : seen;
  return ['heavy', 'crush'].includes(next) && battle.chill > ahead ? 'attack' : next;
}
// What one turn must deal to break a crushing blow before it falls.
export function crushLimit(game) {
  const enemy = combatEnemy(game);
  return Math.max(2, Math.round(1.5 * (1 - (perks(game).topple || 0)) * coverOf(game) * Math.max(1, blowBase(game, enemy, 'blade', 'attack'), blowBase(game, enemy, 'ember', 'magic'))));
}
// The technique a sewing blow aims at: the first one ready to be played.
const sewable = game => (perks(game).loose ? null : game.techniques.ready.find(id => !(game.ui.rest?.[id] > 0)) || null);
export function intent(game) {
  if (game.ui?.kind !== 'combat') return '';
  const next = foePlan(game), sewn = next === 'bind' && sewable(game);
  const copied = rhythmOf(game) === 'copy' ? { plain: 'COPIE de votre coup. ', art: 'COPIE de votre technique. ', calm: 'COPIE de votre pause. ' }[game.ui.mine] || 'COPIE, mais vous n\'avez encore rien fait. ' : '';
  const falling = starsOf(game) ? ' UNE ÉTOILE TOMBE ce tour-ci : en garde, vous la lui renvoyez.' : '';
  const leap = leapOf(game.ui), sprung = leap === 1 || QUIET.includes(next) ? '' : leap > 1 ? 'IL SURGIT de sa cachette, une fois et demie plus fort. ' : 'TROUVÉ : il frappera deux fois moins fort. ';
  const watching = rhythmOf(game, 1) === 'copy' ? ' Il vous regarde : au tour suivant, il fera ce que vous allez faire.' : '';
  const carried = game.ui.cases ? ` Vous portez ${game.ui.cases > 1 ? game.ui.cases + ' bagages' : 'un bagage'} : vos coups perdent ${Math.round(game.ui.cases * WEIGHT * 100)} %. En garde, vous rendez tout.` : '';
  const taken = next === 'rewind' ? undone(game) : null;
  const flying = game.ui.thrown?.turn === game.ui.turn ? ` Votre lancer revient ce tour-ci : sans technique, vous le rattrapez (${game.ui.thrown.damage} dégâts).` : '';
  const sheeted = (game.ui.draped ? ' IL EST SOUS SA HOUSSE : votre prochain coup ne fera que la tirer.' : '') + (game.ui.muddled === game.ui.turn ? ' LE NOM VOUS ÉCHAPPE : aucune technique ce tour-ci.' : '');
  const awaited = game.ui.guess?.turn === game.ui.turn ? game.ui.guess.move : null;
  const guessed = !awaited ? '' : awaited === 'calm' ? ' IL ATTEND que vous souffliez : n\'importe quel coup le surprendra, une fois et demie.' : ` IL ATTEND ${MOVES[awaited]} : la lui servir ne fera que moitié mal. Surprenez-le : une fois et demie.`;
  const yielding = game.ui.fold?.turn === game.ui.turn ? ` IL BAISSE LA GARDE : vos coups portent une fois et demie, puis il vous en rendra le tiers, ${Math.round(stats(game).maxHp * REPAID)} PV au plus. En garde, la moitié.` : '';
  const open = game.ui.ajar ? ' UNE PORTE BAT derrière lui : il reprend des forces chaque tour. En garde, vous la claquez.' : '';
  const brooding = game.ui.grudge ? ` IL N'A PAS OUBLIÉ : son prochain coup porte ${game.ui.grudge} dégâts de plus, la moitié en garde.` : '';
  const matched = game.ui.matched === game.ui.turn ? ' IL SE GARDE, comme vous : vos coups ne portent qu\'à moitié.' : '';
  const drowsy = game.ui.sleep ? ` Vous avez sommeil : les coups reçus font ${Math.round(game.ui.sleep * NOD * 100)} % de plus. Une technique vous réveille.` : '';
  return copied + sprung + ({ heavy: 'COUP LOURD : sa prochaine attaque inflige le double.', attack: 'ATTAQUE : votre adversaire prépare un coup direct.',
    drain: 'DRAIN : une attaque qui absorbe aussi un peu d\'aura.', mend: 'RÉGÉNÉRATION : l\'adversaire va se soigner au lieu d\'attaquer.', tend: 'SOIN : il ne frappe pas, il soigne le plus blessé des siens.',
    venom: 'VENIN : la prochaine attaque empoisonne plusieurs tours.', sunder: 'BRISE-GARDE : votre armure comptera à moitié.',
    bind: sewn ? `COUTURE : son coup va coudre ${ARTS[sewn].name} pendant deux tours. Jouez-la avant.` : 'COUTURE : un coup direct, et un fil qui ne trouve rien à coudre.',
    erase: 'RATURE : un coup qui efface d\'abord vos protections et vos élans.',
    hang: 'ÉTOILE : il ne frappe pas, il accroche une étoile au-dessus de vous. Elle tombera dans deux tours.',
    hide: 'CACHETTE : il ne frappe pas, il se cache. En garde, vous le trouvez ; sinon, il surgira au tour suivant, une fois et demie plus fort.',
    load: 'BAGAGE : il ne frappe pas, il vous confie une valise. Elle pèsera sur vos coups. En garde, vous la refusez.',
    rewind: taken && (taken.foe || taken.you) ? `REBOURS : il ne frappe pas, il reprend le tour d'avant. Il retrouvera ${taken.foe} PV${taken.you ? `, vous ${taken.you}` : ''}. En garde, rien n'est repris.` : 'REBOURS : il ne frappe pas, il reprend le tour d\'avant. Il ne s\'y est rien passé qui vaille.',
    lull: 'BERCEUSE : il ne frappe pas, il chante. Jouez une technique, assez bruyante pour vous garder éveillé ; sinon, le sommeil vous gagne.',
    concede: 'BON PERDANT : il ne frappe pas, il vous laisse gagner. Au tour suivant, vos coups portent une fois et demie, puis il vous en rend le tiers.',
    harden: 'IL DURCIT : un coup simple rebondit (un quart passe, il vous en revient un peu). Une technique passe entière.',
    ajar: 'IL OUVRE UNE PORTE : il ne frappe pas. Tant qu\'elle bat derrière lui, il reprend des forces à chaque tour. En garde, vous la lui claquez au nez.',
    brood: 'IL RESSASSE : il ne frappe pas. Il n\'a rien oublié de votre coup : son prochain en rendra une partie. En garde, vous vous excusez, et il ne sait plus quoi dire.',
    agree: 'D\'ACCORD : il fera comme vous. Frappez, il en rend une part ; gardez, il se garde ; soufflez, il souffle et se soigne.',
    drape: 'HOUSSE : il ne frappe pas, il se glisse sous un drap. Votre prochain coup ne fera que le tirer : prenez un petit coup.',
    guess: 'DEVINETTE : il ne frappe pas, il devine. Au tour suivant, il attendra le même genre de geste que celui que vous faites maintenant : moitié mal si vous le refaites, une fois et demie si vous le surprenez.',
    tip: 'BOUT DE LA LANGUE : il ne frappe pas. Au tour suivant, aucune technique ne vous viendra. En garde, vous retenez vos mots.',
    gather: 'ÉLAN : il ne frappe pas, il se ramasse. Le coup suivant sera terrible.',
    candid: next === 'candid' ? `VÉRITÉ : il va dire de quoi vous avez l\'air. Plus vous allez mal, plus elle fait mal : ${blowTaken(game, 'candid').damage} dégâts en l\'état.` : '',
    crush: `ÉCRASEMENT : le triple, en un seul coup. Infligez ${crushLimit(game)} dégâts ce tour-ci pour le briser.` }[next] || 'ATTAQUE : votre adversaire prépare un coup direct.') + sheeted + open + brooding + guessed + yielding + matched + carried + drowsy + falling + watching + flying;
}

// Each suitcase handed over weighs on every blow, three at most; a guard gives them all back,
// in the face of whoever is being looked at.
const WEIGHT = 0.12, ARMFUL = 3, THROWN = 0.5;
// A lullaby makes one drowsy, three times at most, and a drowsy traveller feels every blow
// more. Any technique is loud enough: it wakes one up for good.
const NOD = 0.18, ASLEEP = 3;
// How many turns have gone by, just now, without a single technique.
const quiet = battle => battle.turn - 1 - (battle.loud || 0);
const HELD_BREATH = 5;
// A country that takes back: what each side lost at the turn before, ready to be given again.
const undone = game => {
  const battle = game.ui, last = battle.undo?.turn === battle.turn - 1 ? battle.undo : null, enemy = combatEnemy(game);
  return { foe: Math.min(last?.foes[battle.target ?? 0] || 0, Math.max(0, enemy.hp - battle.hp)), you: Math.min(last?.you || 0, Math.max(0, stats(game).maxHp - game.player.hp)) };
};
// A set of the platform: part of each blow comes one turn late, and a guard sends it away.
const putOff = (game, damage) => Math.floor(damage * (perks(game).late || 0));
const lateNow = game => (game.ui.late || []).filter(one => one.turn === game.ui.turn).reduce((all, one) => all + one.damage, 0);
// Hidden, a foe leaps out at the next turn; found by a guard, its heart is not in it any more.
const LEAP = 1.5, FOUND = 0.5;
// After you: what a good loser lets through, what it takes back of it, and the most it can take.
const GIFT = 1.5, BACK = 1 / 3, REPAID = 0.3;
// The country that agrees: how much of a blow it gives back, the most it can take, and what a blow is
// worth against somebody who is doing exactly the same as you.
const ECHO = 0.3, ECHOED = 0.2, MATCHED = 0.5;
// The country where nothing breaks: what gets through a hardened shell, how much of the rest comes
// back into the arm, and the most it can cost.
const THROUGH = 0.25, JAR = 1, JARRED = 0.12;
// The country wide open: what a foe takes back each turn its door stands open, and what the door costs
// it when a guard slams it.
const DRAUGHT = 0.04, SLAMMED = 0.08;
// The country where nothing is rubbed out: the share of your blow a foe keeps on its mind, and the
// most it can hold, as a share of your life. And the times a guard can be learnt.
const GRUDGE = 0.3, SORE = 0.18, LESSONS = 4;
// The country where nobody lies: a foe that says how you look. Weak on somebody in good health, it
// lands up to twice as hard on somebody in a bad way.
const CANDID = 0.5, FRANKNESS = 1.5;
const leapOf = battle => (battle.leap?.turn === battle.turn ? battle.leap.force : 1);
// The first turn, or every fifth one: nobody knows where the traveller is.
const unseen = (battle, worn) => !!(worn.mist && battle.turn <= worn.mist || worn.den && battle.turn % worn.den === 0);
// The blow being prepared, once it goes through the armour and `guarding`.
function blowTaken(game, action, guarding = 0) {
  const battle = game.ui, enemy = combatEnemy(game), s = stats(game), worn = perks(game);
  const mighty = action === 'heavy' ? 2 : action === 'crush' ? 3 : 0;
  const force = (enemy.attack + (battle.enraged ? enemy.rage?.attack || 0 : 0)) * (action === 'star' ? STAR : action === 'candid' ? CANDID + FRANKNESS * Math.max(0, 1 - game.player.hp / s.maxHp) : mighty ? mighty * (1 - (worn.calm || 0)) * (mighty > 2 ? 1 - (worn.brace || 0) : 1) : 1) * (action === 'star' ? 1 : leapOf(battle));
  const raw = battle.weaken > 0 ? force * 0.67 : force;
  // A plain guard softens with practice; a technique says its own measure.
  const practised = 0.3 - Math.min(0.15, Math.floor(game.player.skills.guard / 4) * 0.03);
  const softened = (guarding === 1 ? practised : guarding || 1) * (battle.wall > 0 ? 0.5 : 1) * (1 + NOD * (battle.sleep || 0)) * (worn.hush && quiet(battle) > 0 ? 1 - worn.hush : 1) * (worn.learnt ? 1 - worn.learnt * (battle.learnt || 0) : 1);
  const armor = battle.sunder > 0 || (action === 'sunder' && !worn.firm) ? Math.floor(s.armor * .5) : s.armor;
  return { mighty, raw, damage: unseen(battle, worn) ? 0 : Math.max(1, Math.floor((raw - armor) * softened * (1 - heldOf(game)) * (enemy.force || 1))) };
}
// A star hung over the traveller falls two turns later, whatever else happens. Behind a guard
// it goes back where it came from; it goes out with whoever hung it.
const STAR = 1.4, STAR_BACK = 1.3;
const starsOf = game => (game.ui.stars || []).filter(turn => turn === game.ui.turn).length * blowTaken(game, 'star').damage;
// What the announced blows cost together, bare and behind a guard; null when none is coming.
export function foeBlow(game) {
  if (game.ui?.kind !== 'combat') return null;
  const held = game.ui.shield || 0;
  const all = standing(game.ui), plans = all.map(index => [index, facing(game, index, () => foePlan(game))]).filter(([, plan]) => !QUIET.includes(plan) && plan !== 'agree'), falls = all.reduce((n, index) => n + facing(game, index, () => starsOf(game)), 0);
  if (!plans.length && !falls && !lateNow(game)) return null;
  const sum = guarding => plans.reduce((all, [index, plan]) => all + facing(game, index, () => { const { damage } = blowTaken(game, plan, guarding); return guarding ? damage : damage - putOff(game, damage); }), 0);
  // A guard practised by one more use, as it will be when it is raised.
  const { guard } = game.player.skills; game.player.skills.guard = guard + 1;
  const behind = sum(1); game.player.skills.guard = guard;
  return { bare: Math.max(0, sum(0) + falls + lateNow(game) - held), guarded: Math.max(0, behind - held) };
}

function finishVictory(game, enemy, battle) {
  const defeated = areaFor(game).generated ? game.campaign.expedition.defeated : game.defeated;
  const worn = perks(game), others = battle.foes && !battle.foes.some(foe => foe.called) ? battle.foes.length - 1 : 0, more = 1 + PAY * others, gold = Math.round(enemy.gold * more * (1 + (worn.gold || 0)));
  // A creature of a contract belongs to the board, not to the map.
  if (battle.entityId.startsWith('bounty.')) bountySlain(game, battle.entityId); else if (!isStray(battle.entityId)) defeated.push(battle.entityId);
  game.player.gold += gold;
  tally(game, 'fights'); tallyOrder(game, 'fight'); wonTogether(game, enemy.boss, log);
  // Both fell on the same turn: the traveller is the one who gets up.
  if (game.player.hp <= 0) { game.player.hp = 1; log(game, 'Vous tenez debout, de justesse.'); }
  if (enemy.material) add(game, enemy.material, (enemy.boss ? 3 : enemy.elite || others > 1 ? 2 : 1) + (worn.gather || 0));
  if (worn.after) game.player.hp = Math.min(stats(game).maxHp, game.player.hp + Math.round(stats(game).maxHp * worn.after));
  game.ui = null;
  // A creature of a contract is sized to the traveller: it always teaches.
  const earned = Math.round(enemy.xp * more * (1 + given(game, 'learn'))), xp = battle.entityId.startsWith('bounty.') ? earned : lesson(game, earned);
  if (!isStray(battle.entityId)) log(game, `${enemy.name}${others ? ` et ${others === 1 ? 'un autre vaincus' : `${NUMBER[others]} autres vaincus`}` : ' vaincu'}. +${xp} expérience, +${gold} or.`);
  const page = BESTIARY[pageOf(battle.enemyId)];
  if (page) log(game, `Bestiaire : ${page.name} consigné.`);
  gainXp(game, xp, true);
  for (const quest of ALL_ERRANDS) {
    if (!game.townQuests.accepted.includes(quest.id) || game.townQuests.completed.includes(quest.id)) continue;
    const need = quest.needs.find(n => n.kind === 'slain' && n.ids.includes(battle.entityId));
    if (need) log(game, `${quest.name} : ${Math.min(need.count || need.ids.length, need.ids.filter(id => game.defeated.includes(id)).length)}/${need.count || need.ids.length}.`);
  }
  if (isStray(battle.entityId)) calmStray(game, battle.entityId, xp, campaignApi);
  if (enemy.fall) { add(game, 'elixir'); open(game, 'dialog', enemy.name.replace(/ niv\. \d+$/, ''), [...enemy.fall, '+1 ' + ITEMS.elixir.name + '.'], 'fire'); }
  if (enemy.spoils) {
    add(game, enemy.spoils.item); add(game, 'elixir');
    open(game, 'dialog', enemy.name.replace(/ niv\. \d+$/, ''), [...enemy.spoils.fall,
      '+1 ' + ITEMS[enemy.spoils.item].name + '. +1 ' + ITEMS.elixir.name + '. Ouvrir [I] pour s\'en équiper.',
      traitLines(ITEMS[enemy.spoils.item].trait).join('. ') + '.', ...setLine(game, enemy.spoils.item),
      'Un passage vers le dehors vient de s\'ouvrir.'], 'fire');
  }
  if (battle.enemyId === 'sentinel') {
    add(game, 'ember'); add(game, 'tonic', 2); add(game, 'cinderblade');
    open(game, 'dialog', 'La Braise de l\'Aube', [
      'L\'armure vide s\'effondre. Au creux des pierres, une braise palpite.',
      'Vous la recueillez. Il est temps de rentrer à Clairval.',
      '+1 Braise de l\'Aube. +1 Lame de Cendre. +2 fioles de soin.',
    ], 'fire');
  }
}

// A wound or a flame: practice feeds it, and past Valombre the level does too.
function woundOf(game, skill) { return 2 + Math.floor(game.player.skills[skill] / 8) + Math.floor(Math.max(0, game.player.level - 10) / 4); }
const sporesOf = game => Math.max(2, Math.round(stats(game).magic * 0.2));
export const sparkCost = game => (perks(game).spark ? 0 : Math.max(2, Math.round(stats(game).ember * 0.04)));
export const techniqueCost = (game, t) => costOf(game, t, stats(game).ember, perks(game).thrift);
export const techniqueRest = (game, t) => restOf(game, t, perks(game).brisk);
export const guardGain = game => Math.max(2, Math.round(stats(game).maxMana * 0.05));

// What the one being looked at owes to what was done to it before.
function foeWounds(game) {
  const battle = game.ui, notes = [], worn = perks(game), share = battle.foes && battle.foes.length > 1 && !battle.foes.some(foe => foe.called) ? PACK_WOUND : 1;
  for (const [kind, label, damage] of [['burn', 'Brûlure', Math.round(woundOf(game, 'ember') * share * (1 + (worn.burn || 0)))], ['bleed', 'Saignement', Math.round(woundOf(game, 'blade') * share * (1 + (worn.bleed || 0)))], ['spores', 'Spores', Math.round(sporesOf(game) * share)]]) {
    if (!(battle[kind] > 0)) continue;
    battle.hp -= damage; battle[kind]--; notes.push(`${label} : ${damage} dégâts.`);
    if (battle.hp <= 0) return notes;
  }
  // What was sent earlier arrives now.
  for (const { turn, damage, kind } of battle.due || []) if (turn === battle.turn) {
    battle.hp -= damage; notes.push(`${kind === 'seed' ? 'La braise plantée éclate' : kind === 'glint' ? 'Reflet' : 'Ressac'} : ${damage} dégâts.`);
  }
  if (battle.due?.length) battle.due = battle.due.filter(d => d.turn > battle.turn);
  return notes;
}
function applyEnemyStatus(game, enemy, battle) {
  const notes = [], worn = perks(game);
  for (const index of standing(battle)) facing(game, index, () => {
    const felt = foeWounds(game); if (!felt.length) return;
    notes.push(battle.foes ? `${callOf(combatEnemy(game))}, ${felt.join(' ').replace(/^./, c => c.toLowerCase())}` : felt.join(' '));
  });
  if (over(battle)) return notes;
  if (battle.poison > 0) {
    const damage = battle.venom || 1 + Math.floor(enemy.attack / 12);
    game.player.hp -= damage; battle.poison--; notes.push(`Poison : ${damage} PV perdus.`);
  }
  const p = game.player, s = stats(game);
  // The seed keeps one lethal blow from being the last.
  if (p.hp <= 0 && worn.mercy && !battle.spared) { p.hp = 1; battle.spared = true; notes.push('La graine tient bon : il vous reste 1 PV.'); }
  if (p.hp > 0) for (const [trait, key, max, label] of [['regen', 'hp', s.maxHp, 'PV'], ['kindle', 'mana', s.maxMana, 'aura']]) {
    const gain = worn[trait] ? Math.min(max - p[key], Math.max(1, Math.round(max * worn[trait]))) : 0;
    if (gain > 0) { p[key] += gain; notes.push(`+${gain} ${label}.`); }
  }
  if (p.hp > 0 && battle.balm > 0 && p.hp < s.maxHp) {
    const gain = Math.min(s.maxHp - p.hp, Math.round(s.maxHp * 0.06 * healsMore(game))); p.hp += gain; notes.push(`${battle.from?.balm || 'Sieste'} : +${gain} PV.`);
  }
  for (const kind of ['sunder', 'wall', 'might', 'sight', 'balm']) if (battle[kind] > 0) battle[kind]--;
  for (const index of standing(battle)) facing(game, index, () => { for (const kind of ['weaken', 'chill']) if (battle[kind] > 0) battle[kind]--; });
  for (const id of Object.keys(battle.rest)) if (--battle.rest[id] <= 0) delete battle.rest[id];
  return notes;
}

// Learning to fight costs nothing: before this level, a fall takes no gold.
export const GENTLE_UNTIL = 10;
/** What would have helped most, in one line. Read while the lost fight is still there. */
export function defeatLesson(game) {
  const battle = game.ui, enemy = combatEnemy(game), p = game.player, level = Number(/niv\. (\d+)/.exec(battle.title)?.[1]) || 0;
  // The turn has already moved on: the blow that felled is the one before.
  battle.turn--; const crushed = standing(battle).some(index => facing(game, index, () => ['heavy', 'crush'].includes(foePlan(game)))); battle.turn++;
  const better = ['weapon', 'armor'].find(kind => Object.keys(game.bag).some(id => game.bag[id] > 0 && ITEMS[id]?.kind === kind && powerOf(game, id) > powerOf(game, p[kind])));
  if (better) return `Votre sac contient une meilleure ${better === 'weapon' ? 'arme' : 'armure'} que celle que vous portez.`;
  if (level > p.level + 1) return `Un adversaire de niveau ${level}, et vous de niveau ${p.level} : gagnez un niveau ou deux ailleurs, ce combat vous attendra.`;
  if (battle.began < 0.5) return 'Vous étiez déjà à moitié à terre en commençant. Un feu de camp, ou une fiole, avant d\'engager.';
  if (!potionInfo(game).owned) return 'Vous n\'aviez plus de fiole. Emportez-en trois avant d\'y retourner.';
  if (crushed) return 'C\'est un coup lourd qui vous a mis à terre. Il est toujours annoncé : levez votre garde ce tour-là.';
  if (battle.foes) return 'Ils étaient plusieurs. Achevez-en un avant de toucher à l\'autre : chacun qui tombe, c\'est un coup de moins par tour.';
  return enemy.boss ? 'Un gardien se fatigue moins vite que vous. Gardez une fiole et votre aura pour la fin.' : 'Buvez plus tôt : une fiole vaut mieux à mi-vie qu\'au dernier souffle.';
}
function playerDefeat(game) {
  const p = game.player, lesson = defeatLesson(game);
  const lost = p.level < GENTLE_UNTIL ? 0 : Math.floor(p.gold * 0.2); p.gold -= lost;
  p.hp = stats(game).maxHp; p.mana = stats(game).maxMana;
  Object.assign(game, game.campaign.checkpoint);
  open(game, 'dialog', 'Encore une aube', [
    'Un voyageur vous ramène à votre dernier feu de repos.', lost ? `Vous perdez ${lost} or, mais conservez votre équipement et vos quêtes.` : 'Vous n\'avez rien perdu : ni or, ni équipement, ni quête.',
    `${lesson} Votre adversaire, lui, a retrouvé ses forces.`, ...(mateOf(game) ? [mateOf(game).fall[game.steps % mateOf(game).fall.length]] : []),
    ...(game.difficulty === 'conte' ? [] : ['Si un combat vous résiste trop, l\'Aide permet de choisir une difficulté plus douce.']),
  ], 'fire');
  log(game, `Vous vous relevez à ${areaFor(game).name}.${lost ? ` -${lost} or.` : ''}`);
}

// What a plain blow of that kind is worth on this creature, way included.
const blowBase = (game, enemy, kind, choice) => { const s = stats(game); return Math.round(Math.max(1, kind === 'blade' ? s.attack - (enemy.armor || 0) : s.magic - (enemy.ward || 0)) * wayPower(game, choice)); };
/** The damage written on the two plain blows. */
// `refrain`: a plain blow right after a technique takes up a part of it.
const plainOf = (game, choice) => blowOf(game, combatEnemy(game), choice === 'attack' ? 'blade' : 'ember', 1, choice) + (game.ui.mine === 'art' ? Math.round((game.ui.given || 0) * (perks(game).refrain || 0)) : 0);
export const plainBlow = (game, choice) => reaching(game, plainOf(game, choice));
// What is left of a blow behind a bodyguard, then behind glass.
const covered = (game, damage, t) => (coverOf(game, t) < 1 ? Math.max(1, Math.round(damage * coverOf(game, t))) : damage);
const reaching = (game, damage, t) => (game.ui?.draped ? 0 : Math.min(covered(game, damage, t), glassOf(game)?.most ?? Infinity));
/** The keepers of the Court stand under glass: one blow cannot take more than `most`, and
 *  each one that was worth more cracks it. Wounds, echoes and thorns pass beneath. */
export function glassOf(game) {
  const { glass, hp } = combatEnemy(game), left = glass ? glass.panes - (game.ui.cracks || 0) : 0;
  return left > 0 ? { left, of: glass.panes, most: Math.max(Math.round(hp * glass.share), crushLimit(game)) } : null;
}
// A blow of that strength on the one being looked at: what goes through, and what it does to the glass.
function strike(game, damage, broken) {
  const battle = game.ui;
  // Under a dust sheet, the first blow only pulls the sheet off. Wounds pass beneath.
  if (battle.draped && damage > 0) { battle.draped = false; battle.unveiled = true; return 0; }
  const glass = glassOf(game), through = Math.min(damage, glass?.most ?? Infinity);
  battle.hp -= through;
  if (through < damage) { battle.cracks = (battle.cracks || 0) + 1; broken?.push(glass.left > 1 ? 'Le verre arrête le reste, et se fend.' : 'Le verre éclate : plus rien ne le protège.'); }
  return through;
}
// Strength of one blow. `battle.hand` is the gesture and the luck of this very move: see playTurn.
function blowOf(game, enemy, kind, strength = 1, choice = null) {
  const battle = game.ui, s = stats(game), worn = perks(game), made = moveOf(choice);
  // A foe that guessed: half for what it was waiting for, half as much again for anything else.
  const surprise = made && battle.guess?.turn === battle.turn ? (made === battle.guess.move ? KNOWN : CAUGHT) : 1;
  const helped = 1 + (battle.struck ? 0 : worn.opener || 0) + (battle.hp < enemy.hp * 0.3 ? worn.finish || 0 : 0) + (battle.poised ? worn.patience || 0 : 0) + (worn.brim && game.player.mana >= stats(game).maxMana * 0.75 ? worn.brim : 0) + (worn.woe ? worn.woe * woes(battle) : 0) + (worn.lead && game.player.hp / s.maxHp > battle.hp / enemy.hp ? worn.lead : 0) + (battle.touched ? 0 : worn.mint || 0) + (worn.varied && made && battle.mine && battle.mine !== made ? worn.varied : 0) + (worn.forewarned && ['heavy', 'gather', 'crush'].includes(foePlan(game)) ? worn.forewarned : 0) + (worn.insist && made && battle.mine === made ? worn.insist : 0)
    // A crowd, the fifth turn, the turns gone by, the life gone by.
    + (worn.crowd && battle.foes ? worn.crowd * (standing(battle).length - 1) : 0) + (battle.turn % 5 ? 0 : worn.fifth || 0) + (worn.ramp || 0) * Math.min(5, battle.turn - 1) + (worn.spite || 0) * Math.max(0, 1 - game.player.hp / s.maxHp);
  const base = Math.max(1, kind === 'blade' ? s.attack - (enemy.armor || 0) : s.magic - (enemy.ward || 0));
  return Math.max(1, Math.round(base * strength * (battle.might > 0 ? 1.5 : 1) * (battle.aim || 1) * helped * (1 - WEIGHT * (battle.cases || 0)) * wayPower(game, choice) * (battle.hand || 1) * surprise * (battle.fold?.turn === battle.turn ? GIFT : 1) * (battle.matched === battle.turn ? MATCHED : 1) * (made === 'plain' && foePlan(game) === 'harden' ? THROUGH : 1)));
}
// How many of the other techniques are resting, sitting on their suitcase.
const waiting = (game, t) => game.techniques.ready.filter(id => id !== t.id && game.ui.rest?.[id] > 0).length;
// One, two, three: how many times in a row it has just been played.
const stepOf = (battle, t) => (battle.counted?.turn === battle.turn - 1 ? battle.counted.n : 0) % t.counts.length;
const woes = battle => ['burn', 'bleed', 'spores', 'weaken', 'chill'].filter(kind => battle[kind] > 0).length;
function strengthOf(game, t) {
  const battle = game.ui, share = game.player.hp / stats(game).maxHp;
  return ((t.blade || t.ember || 0) + (t.spends ? t.spends * battle[t.needs] : 0) + (t.perWoe ? t.perWoe * woes(battle) : 0) + (t.despair ? t.despair * (1 - share) : 0) + (t.all ? t.all * game.player.mana / stats(game).maxMana : 0))
    * growthOf(game, t)
    * (t.wax ? 1 + t.wax * Math.min(t.full, battle.turn - (battle.tide || 1)) : 1)
    * (t.counts ? t.counts[stepOf(battle, t)] : 1)
    * (t.aboard ? 1 + t.aboard * waiting(game, t) : 1)
    * (t.kept ? 1 + t.kept * Math.max(0, flasksAllowed(game) - (battle.drunk || 0)) : 1)
    * (t.heard ? 1 + t.heard * Math.min(4, Object.keys(battle.played || {}).filter(id => id !== t.id).length) : 1)
    * (t.fresh && !battle.played?.[t.id] ? 1 + t.fresh : 1) * (t.redo ? 1 + t.redo * Math.min(2, Number(battle.played?.[t.id]) || 0) : 1)
    * (t.pent ? 1 + t.pent * Math.min(HELD_BREATH, quiet(battle)) : 1)
    * (t.season ? t.season[(battle.turn - 1) % t.season.length] : 1)
    * (t.closes && battle.hp < combatEnemy(game).hp * 0.3 ? t.closes : 1)
    * (t.ifBurn && battle.burn > 0 ? t.ifBurn : 1) * (t.opens && battle.hp > combatEnemy(game).hp * 0.8 ? t.opens : 1) * (t.slam && battle.poised ? t.slam : 1) * (t.quiet && QUIET.includes(foePlan(game)) ? t.quiet : 1) * (t.contrary && foePlan(game) !== 'attack' ? t.contrary : 1) * (t.breaks && ['mend', 'tend'].includes(foePlan(game)) ? t.breaks : 1);
}
const kindOf = t => (t.blade ? 'blade' : t.ember ? 'ember' : null);
const damageOf = (game, t) => blowOf(game, combatEnemy(game), kindOf(t), strengthOf(game, t), 'tech:' + (t.told?.id || t.id)) + Math.round(((game.ui.owed || 0) * (t.bill || 0) + game.ui.hp * (t.bite || 0) + (game.ui.given || 0) * (t.again || 0) + (game.ui.undo?.turn === game.ui.turn - 1 ? game.ui.undo.you : 0) * (t.revenge || 0)) * (game.ui.hand || 1));
// A second sound is the last technique again, under its own name, cost and rest.
function meant(game, t) {
  const last = t.replay && ARTS[game.ui.last];
  return last ? { ...last, id: t.id, name: `${t.name}, ${last.name}`, share: t.share, rest: t.rest, school: t.school, told: last } : t;
}
// Everything the interface needs to draw a technique in a fight.
export function techniqueState(game, id) {
  const battle = game.ui, t = meant(game, ARTS[id]), cost = battle.free || noon(game) && isSpell(t) ? 0 : techniqueCost(game, t);
  const wait = battle.rest[id] || 0;
  const blocked = battle.muddled === battle.turn ? 'le nom ne vous revient pas' : wait > 20 ? 'une fois par combat' : wait && battle.sewn === id ? `cousue, ${wait} tour${wait > 1 ? 's' : ''}` : wait ? `prête dans ${wait} tour${wait > 1 ? 's' : ''}` : game.player.mana < cost ? 'pas assez d\'aura'
    : t.replay ? 'rien à répéter' : t.needs && !(battle[t.needs] > 0) ? 'il faut une plaie ouverte' : '';
  return { t, cost, wait, blocked, damage: kindOf(t) && !((t.needs || t.replay) && blocked) ? reaching(game, damageOf(game, t), t) : 0 };
}

/** The gesture a choice asks for before it can be played, if it does. */
export function trialFor(game, choice) {
  if (game.ui?.kind !== 'combat' || !choice?.startsWith('tech:')) return null;
  const { t, blocked } = techniqueState(game, choice.slice(5)); return blocked ? null : TRIALS[t.told?.id || t.id] || null;
}

// A direct blow lands: what was gathered for it is spent.
// A bodyguard takes his share of it, unless it goes over him or round him.
function land(game, damage, t = {}, beside = []) {
  const battle = game.ui, { leech } = perks(game), s = stats(game), before = guardian(battle), part = covered(game, damage, t), told = battle.told = [], hidden = battle.draped && part > 0, through = strike(game, part, told);
  if (part < damage) battle.foes[before].hp -= damage - part;
  for (const [index, side] of beside) facing(game, index, () => strike(game, side, told));
  battle.aim = 0; battle.struck = true;
  if (leech && !hidden) game.player.hp = Math.min(s.maxHp, game.player.hp + Math.max(1, Math.round(damage * leech)));
}

// Gives life back; returns what was really given. A good seam keeps the rest as a shelter.
function mend(game, amount) {
  const p = game.player, { maxHp } = stats(game), given = Math.max(0, Math.min(maxHp - p.hp, amount)), { hem } = perks(game), battle = game.ui;
  p.hp += given;
  if (hem && battle?.kind === 'combat' && amount > given) {
    if (!battle.shield) battle.from = { ...battle.from, shield: 'La reprise' };
    battle.shield = Math.max(battle.shield || 0, Math.min(Math.round(maxHp * hem), (battle.shield || 0) + amount - given));
  }
  return given;
}
// What a whole set adds to a move, once it is played: the seat of each blow is known.
function afterMove(game, lives, had) {
  const battle = game.ui, worn = perks(game), said = [];
  if (worn.spread && battle.foes) {
    const caught = ['burn', 'bleed', 'spores'].filter(kind => (battle[kind] || 0) > (had[kind] || 0));
    for (const index of neighbours(battle)) for (const kind of caught) battle.foes[index][kind] = Math.max(battle.foes[index][kind] || 0, battle[kind]);
  }
  if (worn.flow && battle.foes && battle.hp < 0) {
    let rest = Math.round(-battle.hp * worn.flow), given = 0;
    for (const index of neighbours(battle)) { if (rest <= 0) break; const { hp } = battle.foes[index]; battle.foes[index].hp -= rest; given += Math.min(rest, hp); rest -= hp; }
    if (given) said.push(`Le coup va au bout du rang : encore ${given} dégâts.`);
  }
  // The fourth turn, a star of one's own.
  if (worn.wish && battle.turn % 4 === 0 && battle.hp > 0) { const blow = blowOf(game, combatEnemy(game), plainOf(game, 'magic') > plainOf(game, 'attack') ? 'ember' : 'blade', worn.wish); strike(game, blow); said.push(`Votre étoile tombe, en face : ${blow} dégâts.`); }
  if (worn.reap) for (const index of standing(battle)) if (hpAt(battle, index) < lives[index]) facing(game, index, () => {
    const one = combatEnemy(game); if (battle.hp < one.hp * worn.reap) { battle.hp = 0; said.push(`Minuit sonne pour ${callOf(one).replace(/^(Le|La) /, m => m.toLowerCase())}.`); }
  });
  return said.length ? ' ' + said.join(' ') : '';
}
// Each one that falls feeds the traveller, once.
function relish(game) {
  const battle = game.ui, worn = perks(game), p = game.player; if (!worn.relish || p.hp <= 0) return '';
  const down = seats(battle).filter(index => hpAt(battle, index) <= 0).length, fresh = down - (battle.fed || 0); if (fresh <= 0) return '';
  battle.fed = down; const s = stats(game), given = mend(game, Math.round(s.maxHp * worn.relish * fresh));
  p.mana = Math.min(s.maxMana, p.mana + Math.round(s.maxMana * worn.relish * fresh));
  return given ? ` Vous vous servez : +${given} PV.` : '';
}

function playTechnique(game, enemy, t, cost) {
  const battle = game.ui, p = game.player, s = stats(game), said = [];
  const kind = kindOf(t);
  let dealt = 0, own = 0, promotion = '';
  // Everyone a wide one reaches, besides the one aimed at.
  const around = t.wide ? neighbours(battle) : [], sides = {}, touched = t.wide ? [battle.target ?? 0, ...around] : [battle.target ?? 0];
  const planted = t.plant ? touched.map(index => facing(game, index, () => blowOf(game, combatEnemy(game), 'ember', t.plant * growthOf(game, t), 'tech:' + t.id))) : [];
  if (kind) {
    dealt = damageOf(game, t);
    const beside = around.map(index => [index, facing(game, index, () => Math.max(1, Math.round(damageOf(game, t) * wideOf(game, t))))]), through = reaching(game, dealt, t), rest = dealt - covered(game, dealt, t), sideTold = beside.map(([index, side]) => facing(game, index, () => Math.min(side, glassOf(game)?.most ?? Infinity)));
    if (t.bill) battle.owed = 0;
    land(game, dealt, t, beside); beside.forEach(([index], n) => { sides[index] = sideTold[n]; });
    said.push(`${t.name} : ${through} dégâts${savour(game, elementOfTechnique(t, p.weapon))}${t.hits ? ` en ${t.hits} coups` : ''}${rest ? `, et ${rest} pour le garde du corps` : ''}${beside.length ? `, et ${sideTold.join(', ')} autour` : ''}`);
    dealt = through + sideTold.reduce((all, side) => all + side, 0); own = through;
  } else said.push(t.name);
  if (t.spends) battle[t.needs] = 0;
  const due = (index, damage, turns, sort) => facing(game, index, () => { battle.due = [...(battle.due || []), { damage, turn: battle.turn + turns, kind: sort }]; });
  if (t.echo) { for (const index of touched) due(index, Math.round((index === (battle.target ?? 0) ? own : sides[index]) * t.echo), 1, 'echo'); said.push(elementOfTechnique(t) === 'feu' ? 'et la flamme reviendra' : 'et la vague reviendra'); }
  if (t.plant) { touched.forEach((index, n) => due(index, n ? Math.round(planted[n] * wideOf(game, t)) : planted[n], t.delay, 'seed')); battle.aim = 0; battle.struck = true; said.push(`elle éclatera dans ${t.delay} tours`); }
  if (t.catch) { battle.thrown = { turn: battle.turn + 1, damage: Math.max(1, Math.round(own * t.catch)) }; said.push('il reviendra, si vos mains sont libres'); }
  if (t.taunt) { battle.taunt = battle.turn + 1; said.push('il ne pense plus qu\'à vous écraser'); }
  if (t.shield) { battle.shield = Math.max(battle.shield || 0, Math.round(s.maxHp * t.shield * growthOf(game, t))); said.push(`${battle.shield} dégâts seront encaissés`); }
  if (t.balm) said.push('votre souffle ralentit');
  // Whose doing it is, for the signs on the screen and what is told later.
  if (isSpell(t)) { battle.from = { ...battle.from }; for (const kind of ['wall', 'might', 'balm', 'aim', 'free', 'shield']) if (t[kind]) battle.from[kind] = t.name; }
  p.mana = t.all ? 0 : p.mana - cost;
  if (t.pays) p.hp = Math.max(1, p.hp - Math.round(s.maxHp * t.pays));
  // One turn more than announced where the turn being played would eat one.
  for (const index of touched) facing(game, index, () => {
    for (const effect of ['burn', 'bleed', 'spores']) if (t[effect]) battle[effect] = Math.max(battle[effect] || 0, t[effect]);
    for (const effect of ['weaken', 'chill']) if (t[effect]) battle[effect] = t[effect];
  });
  for (const effect of ['wall', 'might', 'sight', 'balm']) if (t[effect]) battle[effect] = t[effect];
  if (t.bleed) said.push('la plaie s\'ouvre');
  if (t.burn) said.push(around.length ? 'tous brûlent' : 'la cible brûle');
  if (t.aim) { battle.aim = t.aim; said.push('vous voyez où frapper'); }
  if (t.might) said.push('vos dégâts montent de moitié');
  if (t.weaken) said.push(around.length ? 'leurs coups faiblissent' : 'ses coups faiblissent');
  if (t.wall) said.push('les coups seront réduits de moitié');
  if (t.chill) said.push(around.length ? 'leurs coups lourds sont gelés' : 'ses coups lourds sont gelés');
  if (t.free) said.push('la prochaine technique ne coûtera rien et reviendra aussitôt');
  if (t.cleanse) { battle.poison = 0; battle.sunder = 0; }
  if (t.refresh) { battle.rest = {}; said.push('tout est de nouveau prêt'); }
  const shelter = battle.shield || 0, healed = mend(game, Math.round(((t.heal || 0) * s.maxHp * growthOf(game, t) + (t.drinks || 0) * dealt + (t.patch || 0) * (battle.lastHit || 0)) * healsMore(game)));
  if (healed > 0) said.push(`+${healed} PV`);
  if ((battle.shield || 0) > shelter) said.push(`${battle.shield - shelter} de trop, repris en abri`);
  if (t.mana) { const gain = Math.min(s.maxMana - p.mana, Math.round(s.maxMana * t.mana)); p.mana += gain; said.push(`+${gain} aura`); }
  const gift = battle.free; battle.free = t.free ? 1 : 0;
  if (!gift || t.free || t.rest > 20) battle.rest[t.id] = techniqueRest(game, t) + 1;
  if (battle.sewn === t.id) battle.sewn = null;
  if (!t.told && !t.stun) battle.last = t.id;
  if (t.wax) battle.tide = battle.turn;
  // Counting: ready again at once, until the last number is said.
  if (t.counts) {
    const said = stepOf(battle, t) + 1, more = said < t.counts.length;
    battle.counted = { turn: more ? battle.turn : 0, n: more ? said : 0 };
    if (more && !t.told) battle.rest[t.id] = 1;
  }
  p.skills[t.school] = Math.min(1000000, p.skills[t.school] + 1);
  // A spell grows in the tree, not by being played.
  if (isSpell(t)) return tell(kind, said);
  const rank = rankOf(game, t.id);
  game.techniques.uses[t.id] = Math.min(1000000, (game.techniques.uses[t.id] || 0) + 1);
  if (rankOf(game, t.id) > rank) { const line = `${ARTS[t.id].name} passe au rang ${rank + 1} : ${rank === 1 ? 'elle coûte moins d\'aura' : 'elle revient un tour plus tôt'}.`; log(game, line); promotion = ' ' + line; }
  return tell(kind, said) + promotion;
}
// "Viser la faille : vous voyez où frapper." but "Entaille : 90 dégâts, la plaie s'ouvre."
const tell = (kind, [first, ...rest]) => (kind || !rest.length ? [first, ...rest].join(', ') : `${first} : ${rest.join(', ')}`) + '.';
// "de feu, faible contre lui": the element of a blow, and how it was taken.
function savour(game, element) {
  if (!game.path || !element) return '';
  const match = matchOf(game, element); return ' ' + ELEMENTS[element].of + (match > 1 ? ', son point faible' : match < 1 ? ', il y résiste' : '');
}

// One turn. Learning happens here too: by practice, or by beating a keeper.
// `grade`: how well the gesture was done (trials.mjs). `roll`, from 0 to 1, is the luck of the
// move: without it nothing is ever critical, so that tests and simulations always agree.
export function combatAction(game, action, { grade = 'ok', roll = 1 } = {}) {
  if (game.ui?.kind !== 'combat') return false;
  if (action === 'beast' || action === 'mate') return sendHelper(game, action);
  if (action === 'potion' && perks(game).brew) return sip(game);
  const before = knownTechniques(game), battle = game.ui, played = playTurn(game, action, grade, roll);
  battle.hand = 0;
  if (played) {
    const news = welcomeTechniques(game, before);
    if (news.length && game.ui) game.ui.text = [...game.ui.text, ...news];
  }
  return played;
}

// The fight is won: nobody stands, or the keeper fell and those it called went home.
const over = battle => !standing(battle).length || !!battle.foes?.some(foe => foe.called) && hpAt(battle, 0) <= 0;
function win(game) {
  const battle = game.ui; relish(game); focus(battle, 0);
  finishVictory(game, combatEnemy(game), battle); return true;
}
// Those who fell since `lives` was written, said aloud; then the aim moves on.
function fallen(game, lives) {
  const battle = game.ui; if (!battle.foes) return '';
  const down = seats(battle).filter(index => lives[index] > 0 && hpAt(battle, index) <= 0).map(index => facing(game, index, () => callOf(combatEnemy(game))));
  if (battle.hp <= 0) for (let n = 1; n < battle.foes.length; n++) { const index = (battle.target + n) % battle.foes.length; if (hpAt(battle, index) > 0) { focus(battle, index); break; } }
  return down.length ? ` ${down.join(' et ')} ${down.length > 1 ? 'tombent' : 'tombe'}.${relish(game)}` : '';
}
const livesOf = battle => seats(battle).map(index => hpAt(battle, index));

// --- The companion --------------------------------------------------------------------
/** The move of the beast that walks along, and how long before it can be sent. */
export function beastState(game) {
  const battle = game.ui, friend = friendOf(game), move = friend && BEAST_MOVES[friend.id];
  if (!move || battle?.kind !== 'combat') return null;
  const enemy = combatEnemy(game), s = stats(game), plain = Math.max(1, s.attack - (enemy.armor || 0), s.magic - (enemy.ward || 0));
  return { friend, move, wait: Math.max(0, (battle.beast || 0) - battle.turn), damage: move.hit ? Math.max(1, Math.round(plain * move.hit * (1 + (perks(game).bond || 0)))) : 0, rest: Math.max(1, move.rest - (perks(game).kennel || 0)) };
}
/** The same, for the person who walks along. */
export function mateState(game) {
  const battle = game.ui, friend = mateOf(game); if (!friend || battle?.kind !== 'combat') return null;
  const move = mateMove(game, friend.id), enemy = combatEnemy(game), s = stats(game), plain = Math.max(1, s.attack - (enemy.armor || 0), s.magic - (enemy.ward || 0));
  return { friend, move: { ...move, text: move.texts[battle.turn % move.texts.length] }, wait: Math.max(0, (battle.mate || 0) - battle.turn), damage: move.hit ? Math.max(1, Math.round(plain * move.hit)) : 0, rest: move.rest };
}
// The Hands of the country: a flask is drunk between two gestures.
function sip(game) {
  const battle = game.ui;
  if (!usePotion(game)) { battle.text = [game.log.at(-1)]; return false; }
  battle.drunk = (battle.drunk || 0) + 1;
  battle.text = [game.log.at(-1) + (battle.poison ? ' Le poison se dissipe.' : '') + ' À vous de jouer.']; battle.poison = 0;
  return true;
}
function sendHelper(game, who) {
  const battle = game.ui, state = who === 'mate' ? mateState(game) : beastState(game); if (!state) return false;
  const { friend, move, wait, damage } = state, p = game.player, s = stats(game), said = [], told = [];
  if (wait) { battle.text = [`${friend.name} reprend son souffle : encore ${wait} tour${wait > 1 ? 's' : ''}.`]; return false; }
  const lives = livesOf(battle), touched = [battle.target ?? 0, ...(move.wide ? neighbours(battle) : [])], before = glassOf(game)?.most ?? Infinity;
  touched.forEach((index, n) => facing(game, index, () => {
    if (damage) strike(game, n ? Math.max(1, Math.round(damage * wideOf(game, move))) : damage, told);
    for (const kind of ['burn', 'bleed', 'weaken', 'chill']) if (move[kind]) battle[kind] = Math.max(battle[kind] || 0, move[kind]);
  }));
  if (damage) said.push(`${Math.min(damage, before)} dégâts${touched.length > 1 ? ', et autour aussi' : ''}`);
  if (move.shield) { battle.shield = Math.max(battle.shield || 0, Math.round(s.maxHp * move.shield)); battle.from = { ...battle.from, shield: friend.name }; said.push(`${battle.shield} dégâts seront encaissés`); }
  if (move.heal) said.push(`+${mend(game, Math.round(s.maxHp * move.heal))} PV`);
  if (move.mana) { const gain = Math.min(s.maxMana - p.mana, Math.round(s.maxMana * move.mana)); p.mana += gain; said.push(`+${gain} aura`); }
  if (move.weaken) said.push(touched.length > 1 ? 'leurs coups faiblissent' : 'ses coups faiblissent');
  if (move.chill) said.push('les coups lourds sont gelés');
  if (move.hurry) for (const id of Object.keys(battle.rest ||= {})) if (battle.rest[id] < 20 && --battle.rest[id] <= 0) delete battle.rest[id];
  battle[who] = battle.turn + state.rest;
  const down = fallen(game, lives), text = `${move.text}${said.length ? ` ${said.join(', ').replace(/^./, c => c.toUpperCase())}.` : ''}${told.length ? ' ' + told.join(' ') : ''}`;
  battle.film = { [who]: true, main: livesOf(battle).map((hp, index) => lives[index] - hp), aimed: lives.length > 1 ? touched[0] : 0, cracked: told.length };
  battle.text = [text + down]; log(game, text + down);
  if (over(battle)) return win(game);
  return true;
}

const savourOf = (game, element) => (game.path && element ? ' ' + ELEMENTS[element].of : '');
const QUIET = ['mend', 'gather', 'tend', 'hang', 'hide', 'load', 'lull', 'rewind', 'drape', 'guess', 'concede', 'harden', 'ajar', 'brood', 'tip'];
// What each of them had announced, read before the traveller moves.
function announced(game) {
  const battle = game.ui, plan = foePlan(game), strike = foeStrike(game);
  return { plan, sewing: plan === 'bind' ? sewable(game) : null, limit: plan === 'crush' ? crushLimit(game) : 0, life: battle.hp, strike, tasted: savourOf(game, strike.element) };
}
// The turn of the one being looked at. `struck`: the technique played reached it.
function foeAct(game, { plan, sewing, limit, life, strike, tasted }, technique, guarding, action, struck) {
  const battle = game.ui, enemy = combatEnemy(game), p = game.player, worn = perks(game), who = callOf(enemy);
  let text = '';
  // The announced blow is the one that falls: a rage woken now changes the next turn.
  const lost = technique?.veil || unseen(battle, worn);
  const coming = ['heavy', 'crush'].includes(plan) && battle.chill > 0 ? 'attack' : plan === 'crush' && life - battle.hp >= limit ? 'reel' : plan;
  const enemyAction = struck && technique?.stun ? 'lost' : struck && technique?.breaks && ['mend', 'tend'].includes(plan) ? 'broken' : lost && !QUIET.includes(plan) ? 'missed' : coming;
  let damage = 0, hit = false, returned = 0;
  // Counted before it moves: what you took from it while it was letting you.
  const politeness = battle.fold?.turn === battle.turn && !lost && enemyAction !== 'lost' ? Math.min(Math.round(Math.max(0, battle.fold.hp - battle.hp) * BACK), Math.round(stats(game).maxHp * REPAID)) : 0;
  // A door left open feeds whoever stands in front of it, until a guard slams it.
  const slam = () => { const hurt = Math.max(0, Math.min(battle.hp - 1, Math.round(enemy.hp * SLAMMED))); battle.ajar = false; battle.hp -= hurt; return hurt; };
  if (battle.ajar && battle.hp > 0) {
    if (guarding) text += ` Vous claquez la porte derrière ${who} : ${slam()} dégâts.`;
    else { const back = Math.min(enemy.hp - battle.hp, Math.round(enemy.hp * DRAUGHT)); if (back > 0) { battle.hp += back; text += ` L'air de la porte ouverte lui fait du bien : +${back} PV.`; } }
  }
  if (enemyAction === 'lost') text += ` ${who} perd son tour.`;
  else if (enemyAction === 'broken') text += ` ${who} ne peut pas ${plan === 'tend' ? 'soigner' : 'se soigner'}.`;
  else if (enemyAction === 'missed') text += battle.foes ? ` ${who} frappe à côté.` : ` Le coup de ${enemy.name} passe à côté.`;
  else if (enemyAction === 'reel') text += ` ${who} chancelle : son élan est brisé.`;
  else if (enemyAction === 'hang') { battle.stars = [...(battle.stars || []), battle.turn + 2]; text += ` ${who} accroche une étoile au-dessus de vous.`; }
  else if (enemyAction === 'hide') { battle.leap = { turn: battle.turn + 1, force: guarding ? FOUND : LEAP }; text += guarding ? ` ${who} se cache. Vous n'avez pas bougé, vous regardez l'endroit exact : trouvé.` : ` ${who} se cache. De son point de vue, c'est très réussi.`; }
  else if (enemyAction === 'concede') { battle.fold = { turn: battle.turn + 1, hp: battle.hp }; text += ` ${who} s'écarte : "Après vous. Si, si, gagnez."`; }
  else if (enemyAction === 'harden') {
    // The shell holds: what was struck by hand comes back up the arm.
    const dealt = Math.max(0, life - battle.hp);
    if (!guarding && battle.mine === 'plain' && dealt > 0) {
      const jar = Math.max(1, Math.min(Math.round(dealt * JAR), Math.round(stats(game).maxHp * JARRED)));
      p.hp -= jar; battle.owed = (battle.owed || 0) + jar; damage += jar; hit = true; text += ` ${who} a durci : le coup vous revient dans le bras, ${jar} dégâts.`;
    } else text += battle.mine === 'art' ? ` ${who} a durci, mais une technique sait où passer.` : ` ${who} durcit, et attend.`;
  }
  else if (enemyAction === 'ajar') {
    if (guarding) text += ` ${who} ouvre une porte : votre garde la referme avant qu'elle batte.`;
    else { battle.ajar = true; text += ` ${who} ouvre une porte derrière lui, et respire.`; }
  }
  else if (enemyAction === 'brood') {
    // It goes over what was just done to it, unless somebody says sorry first.
    const dealt = Math.max(0, life - battle.hp), most = Math.round(stats(game).maxHp * SORE), due = Math.min(Math.round(dealt * GRUDGE), most);
    if (guarding) text += ` Vous vous excusez. ${who} en reste tout bête.`;
    else if (due > 0) { battle.grudge = Math.min(most, (battle.grudge || 0) + due); text += ` ${who} ressasse votre coup. Son prochain vous en rendra ${battle.grudge}.`; }
    else text += ` ${who} cherche ce que vous lui avez fait, ne trouve rien, et boude.`;
  }
  else if (enemyAction === 'agree') {
    // It does whatever the traveller has just done.
    const dealt = Math.max(0, life - battle.hp);
    if (guarding) { battle.matched = battle.turn + 1; text += ` ${who} est d'accord : il se garde, comme vous.`; }
    else if (dealt > 0) {
      const echo = Math.min(Math.round(dealt * ECHO), Math.round(stats(game).maxHp * ECHOED));
      p.hp -= echo; battle.owed = (battle.owed || 0) + echo; damage += echo; hit = true; text += ` ${who} est d'accord : il en fait autant, ${echo} dégâts.`;
    } else {
      const healing = Math.min(Math.ceil(enemy.hp * .1), enemy.hp - battle.hp);
      battle.hp += healing; text += healing > 0 ? ` ${who} est d'accord : il souffle, comme vous, et récupère ${healing} PV.` : ` ${who} est d'accord. Sur quoi, on ne sait pas.`;
    }
  }
  else if (enemyAction === 'drape') { battle.draped = true; text += ` ${who} se glisse sous une housse. On ne voit plus qu'un drap bien tiré.`; }
  else if (enemyAction === 'guess') { battle.guess = { turn: battle.turn + 1, move: battle.mine }; text += ` ${who} plisse les yeux : "Je sais. Vous allez refaire ${MOVES[battle.mine]}."`; }
  else if (enemyAction === 'load') {
    if (guarding) text += ` ${who} vous tend une valise. Vous avez les bras croisés. Il la garde.`;
    else if ((battle.cases || 0) >= ARMFUL) text += ` ${who} vous tend une valise de plus. Vous n'avez plus de bras.`;
    else { battle.cases = (battle.cases || 0) + 1; text += ` ${who} vous met une valise dans les bras : "Cinq minutes."`; }
  }
  else if (enemyAction === 'lull') {
    if (technique) text += ` ${who} chante. Vous faites beaucoup trop de bruit pour l'entendre.`;
    else { battle.nod = true; text += ` ${who} chante, tout bas. ${(battle.sleep || 0) >= ASLEEP ? 'Vous dormez déjà debout.' : 'Vos paupières pèsent.'}`; }
  }
  else if (enemyAction === 'rewind') {
    if (guarding) text += ` ${who} veut reprendre le tour d'avant. Vous ne bougez pas : ce qui est fait reste fait.`;
    else {
      const { foe, you: hurt } = undone(game), you = battle.restored?.you || p.hp <= 0 ? 0 : hurt;
      battle.hp += foe; p.hp += you; battle.restored ||= {}; battle.restored[battle.target ?? 0] = foe; if (you) battle.restored.you = true;
      text += foe || you ? ` ${who} reprend le tour d'avant :${foe ? ` il retrouve ${foe} PV` : ''}${foe && you ? ', et' : ''}${you ? ` vous retrouvez ${you} PV` : ''}.` : ` ${who} reprend le tour d'avant. Il n'y avait rien à reprendre.`;
    }
  }
  else if (enemyAction === 'tip') {
    // A word left on the tip of the tongue: next turn, no technique comes when called.
    if (guarding) text += ` ${who} vous brouille un mot. Vous aviez la garde haute, vous le retenez.`;
    else if (worn.aloud) text += ` ${who} vous brouille un mot. Les vôtres tiennent bon.`;
    else { battle.muddled = battle.turn + 1; text += ` ${who} vous laisse un mot sur le bout de la langue.`; }
  }
  else if (enemyAction === 'gather') text += ` ${who} se ramasse et prend son élan.`;
  else if (enemyAction === 'mend') {
    const healing = Math.min(Math.ceil(enemy.hp * .08), enemy.hp - battle.hp);
    battle.hp += healing; text += ` ${who} récupère ${healing} PV.`;
  } else if (enemyAction === 'tend') {
    // The one who lost the most, as a share of what it had.
    const [worst] = standing(battle).map(index => ({ index, ...facing(game, index, () => { const one = combatEnemy(game); return { max: one.hp, hp: battle.hp, name: callOf(one) }; }) })).sort((a, b) => a.hp / a.max - b.hp / b.max);
    const healing = Math.min(worst.max - worst.hp, Math.ceil(enemy.hp * TEND));
    if (healing > 0) facing(game, worst.index, () => { battle.hp += healing; });
    text += healing > 0 ? ` ${strike.name} : ${worst.index === (battle.target ?? 0) ? `${who.replace(/^./, c => c.toLowerCase())} se rend` : `${worst.name} reprend`} ${healing} PV.` : ` ${who} ne trouve personne à soigner.`;
  } else {
    if (!battle.foes && leapOf(battle) > 1) text += ` ${who} surgit de sa cachette !`;
    if (enemyAction === 'drain') p.mana = Math.max(0, p.mana - Math.max(2, Math.round(stats(game).ember * 0.04)));
    if (enemyAction === 'venom' && !worn.pure) { battle.poison = Math.max(battle.poison || 0, 3); battle.venom = 1 + Math.floor(enemy.attack * (enemy.force || 1) / 12); }
    if (enemyAction === 'sunder' && !worn.firm) battle.sunder = 2;
    if (enemyAction === 'erase' && !worn.dry) {
      const wiped = [['wall', 'le rempart'], ['shield', 'la peau d\'os'], ['might', 'le serment'], ['balm', 'la sieste'], ['aim', 'la faille repérée'], ['sight', 'ce que vous aviez lu'], ['free', 'le post-scriptum']].filter(([kind]) => battle[kind] > 0);
      for (const [kind] of wiped) battle[kind] = 0;
      if (wiped.length) text += ` D'un trait, il efface ${wiped.map(([, label]) => label).join(', ')}.`;
    }
    const { mighty, raw: full, damage: blow } = blowTaken(game, enemyAction, guarding), raw = full * (enemy.force || 1);
    // What it had on its mind comes with the blow, half of it behind a guard.
    const sore = battle.grudge ? Math.max(1, Math.round(battle.grudge * (guarding ? 0.5 : 1))) : 0;
    if (sore) battle.grudge = 0;
    damage = blow + sore; hit = true;
    if (worn.late && !guarding) { const later = putOff(game, damage); if (later) { damage -= later; battle.late = [...(battle.late || []), { turn: battle.turn + 1, damage: later }]; } }
    if (battle.shield > 0) {
      const held = Math.min(battle.shield, damage);
      battle.shield -= held; damage -= held; text += ` ${battle.from?.shield || 'Votre peau d\'os'} encaisse ${held}.`;
    }
    p.hp -= damage; battle.owed = (battle.owed || 0) + damage;
    // Alone, its blow is told in full; several are summed up in one line.
    if (!battle.foes) text += ` ${enemyAction === plan ? strike.name + ' ! ' : ''}${who} vous inflige ${damage} dégâts${tasted}${guarding ? ' (garde)' : ''}${enemyAction === 'venom' && !worn.pure ? ' et vous empoisonne' : ''}.`;
    else if (enemyAction === 'venom' && !worn.pure) text += ` ${who} vous empoisonne.`;
    if (sore) text += battle.foes ? ` ${who} n'avait rien oublié : ${sore} de plus.` : ` Dont ${sore} gardés sur le cœur.`;
    const back = technique?.riposte ? Math.max(1, Math.round(blowOf(game, enemy, 'blade', (mighty ? technique.riposte : 0.4) * growthOf(game, technique), action) * (enemy.force || 1))) : technique?.mirror ? Math.round(raw * technique.mirror) : 0;
    if (worn.thorns) { const pricks = Math.max(1, Math.round(raw * worn.thorns)); battle.hp -= pricks; if (battle.foes) returned += pricks; else text += ` ${pricks} dégâts lui reviennent.`; }
    if (back) { battle.hp -= back; if (technique.riposte) battle.spent = true; if (battle.foes) returned += back; else text += ` Vous lui rendez ${back} dégâts.`; }
  }
  if (enemyAction === 'bind') {
    // Played in time, or already resting: there is nothing left to sew.
    if (sewing && !(battle.rest[sewing] > 0)) { battle.rest[sewing] = 3; battle.sewn = sewing; text += ` Un fil passe : ${ARTS[sewing].name} est cousue.`; }
    else if (!battle.foes) text += ' Le fil ne trouve rien à coudre.';
  }
  if (battle.stars?.length) {
    const star = lost ? 0 : starsOf(game);
    if (battle.stars.includes(battle.turn)) {
      if (lost) text += ' Son étoile tombe à côté.';
      else if (guarding) { const back = blowOf(game, enemy, plainOf(game, 'magic') > plainOf(game, 'attack') ? 'ember' : 'blade', STAR_BACK); battle.hp -= back; if (battle.foes) returned += back; else text += ` L'étoile rebondit sur votre garde et lui revient : ${back} dégâts.`; }
      else {
        const held = Math.min(battle.shield || 0, star), through = star - held; if (held) battle.shield -= held;
        p.hp -= through; battle.owed = (battle.owed || 0) + through; damage += through; hit = true; text += ` L'étoile tombe : ${through} dégâts.`;
      }
    }
    battle.stars = battle.stars.filter(turn => turn > battle.turn);
  }
  if (politeness > 0) {
    const due = guarding ? Math.ceil(politeness / 2) : politeness;
    p.hp -= due; battle.owed = (battle.owed || 0) + due; damage += due; hit = true; text += ` ${who} vous rend la politesse : ${due} dégâts${guarding ? ' (garde)' : ''}.`;
  }
  if (battle.fold?.turn <= battle.turn) battle.fold = null;
  if (battle.matched <= battle.turn) battle.matched = null;
  return { text, damage, hit, returned, who, act: enemyAction };
}

function playTurn(game, action, grade, roll) {
  const battle = game.ui;
  battle.rest ||= {};
  const enemy = combatEnemy(game);
  const p = game.player;
  const technique = action.startsWith('tech:') && game.techniques.ready.includes(action.slice(5)) ? meant(game, ARTS[action.slice(5)]) : null;
  const thrown = battle.thrown?.turn === battle.turn ? battle.thrown : null; battle.restored = null;
  const lives = livesOf(battle), aimed = battle.target ?? 0, plans = standing(battle).map(index => ({ index, ...facing(game, index, () => announced(game)) }));
  const reached = new Set(technique?.wide ? plans.map(one => one.index) : [aimed]);
  const cost = damage => { const rest = damage - covered(game, damage); return rest ? `, et ${rest} pour le garde du corps` : ''; };
  const worn = perks(game), had = { burn: battle.burn, bleed: battle.bleed, spores: battle.spores };
  // A plain blow seen twice: once now, once in the mirror of the next turn.
  const glint = damage => { if (worn.ripple && damage > 0) battle.due = [...(battle.due || []), { damage: Math.max(1, Math.round(damage * worn.ripple)), turn: battle.turn + 1, kind: 'glint' }]; };
  const strikes = technique ? kindOf(technique) || technique.plant : ['attack', 'magic'].includes(action), trial = technique && TRIALS[technique.told?.id || technique.id];
  const { factor, chance } = worthOf(trial, grade), critical = !!strikes && roll < chance + (worn.luck || 0);
  let guarding = 0;
  let text;
  if (technique) {
    const { cost: price, blocked } = techniqueState(game, technique.id);
    if (blocked) { battle.text = [`${technique.name} : ${blocked}.`]; return false; }
    if (technique.guard) guarding = technique.guard;
    battle.hand = factor * (critical ? CRIT.force : 1);
    text = playTechnique(game, enemy, technique, price);
  } else if (action === 'attack') {
    battle.hand = critical ? CRIT.force : 1;
    let damage = plainOf(game, 'attack');
    const skill = p.skills.blade;
    if (skill >= 16) { damage += 1; battle.bleed = Math.max(battle.bleed || 0, 4); }
    else if (skill >= 8) battle.bleed = Math.max(battle.bleed || 0, 3);
    const taste = savour(game, elementOfChoice(game, 'attack')), told = reaching(game, damage) + ' dégâts' + taste + cost(damage);
    const around = worn.sweep ? neighbours(battle).map(index => [index, facing(game, index, () => Math.max(1, Math.round(plainOf(game, 'attack') * worn.sweep)))]) : [];
    const sent = reaching(game, damage); land(game, damage, {}, around); glint(sent); p.skills.blade = Math.min(1000000, p.skills.blade + 1);
    text = `${familyOf(p.weapon).told} : ${told}${around.length ? `, et ${around.map(([, side]) => side).join(', ')} autour` : ''}${battle.bleed ? ', et la plaie saigne' : ''}.`;
  } else if (action === 'magic') {
    const price = sparkCost(game);
    if (p.mana < price) { battle.text = ['Pas assez d\'aura. Utilisez Garde pour en régénérer.']; return false; }
    battle.hand = critical ? CRIT.force : 1;
    let damage = plainOf(game, 'magic');
    const skill = p.skills.ember;
    if (skill >= 16) { damage += 1; battle.burn = Math.max(battle.burn || 0, 4); }
    else if (skill >= 8) battle.burn = Math.max(battle.burn || 0, 3);
    const told = reaching(game, damage) + ' dégâts' + (savour(game, elementOfChoice(game, 'magic')) || ' de feu') + cost(damage);
    const sent = reaching(game, damage); land(game, damage); glint(sent); p.mana -= price; p.skills.ember = Math.min(1000000, p.skills.ember + 1);
    text = `${pathOf(game)?.spark.text || 'Votre étincelle part'} : ${told}${battle.burn ? ', et la cible brûle' : ''}.`;
  } else if (action === 'guard') {
    const gain = guardGain(game);
    guarding = 1; p.skills.guard = Math.min(1000000, p.skills.guard + 1);
    if (worn.learnt) battle.learnt = Math.min(LESSONS, (battle.learnt || 0) + 1); p.mana = Math.min(stats(game).maxMana, p.mana + gain);
    const reflected = p.skills.guard >= 16 ? 4 : p.skills.guard >= 8 ? 2 : 0;
    if (reflected) battle.hp -= reflected;
    text = `Vous levez votre garde et retrouvez ${gain} points d'aura${reflected ? ` ; votre garde renvoie ${reflected} dégâts` : ''}.`;
    if (worn.wind) for (const id of Object.keys(battle.rest)) if (battle.rest[id] < 20 && (battle.rest[id] -= worn.wind) <= 0) delete battle.rest[id];
    if (worn.respite) { const given = mend(game, Math.round(stats(game).maxHp * worn.respite)); if (given) text += ` +${given} PV.`; }
  } else if (action === 'potion') {
    if (!usePotion(game)) { battle.text = [game.log.at(-1)]; return false; }
    battle.drunk = (battle.drunk || 0) + 1;
    text = game.log.at(-1);
    if (battle.poison) { battle.poison = 0; text += ' Le poison se dissipe.'; }
  } else if (action === 'flee') {
    if (facing(game, 0, () => combatEnemy(game).boss)) { battle.text = ['Le gardien ferme toute retraite.']; return false; }
    game.ui = null;
    log(game, battle.foes ? 'Vous rompez le combat. Vos adversaires demeurent sur place.' : 'Vous rompez le combat. L\'adversaire demeure sur place.'); return true;
  } else return false;
  // Only the move itself: what is given back later owes nothing to the hand.
  battle.hand = 0;
  // A throw from the turn before comes home, if nothing keeps the hand busy.
  if (thrown) {
    if (battle.thrown === thrown) battle.thrown = null;
    if (technique) text += ' Vous aviez les mains prises : votre lancer passe par-dessus, et se perd.';
    else { battle.hp -= thrown.damage; text += ` Votre lancer revient se poser dans votre main, en passant : ${thrown.damage} dégâts.`; }
  }
  // What the turn before had cost, a set gives back in part, to whoever stays put.
  if (guarding && worn.retake && battle.undo?.turn === battle.turn - 1 && battle.undo.you) { const given = mend(game, Math.round(battle.undo.you * worn.retake)); if (given) text += ` Vous reprenez ${given} PV au tour d'avant.`; }
  if (technique) { if (battle.sleep) text += ' Vous voilà bien réveillé.'; battle.sleep = 0; battle.loud = battle.turn; }
  if (guarding && battle.cases) {
    const count = battle.cases; battle.cases = 0;
    const back = count * blowOf(game, enemy, plainOf(game, 'magic') > plainOf(game, 'attack') ? 'ember' : 'blade', THROWN);
    battle.hp -= back; text += ` Vous rendez ${count > 1 ? `les ${count} bagages, d'un coup` : 'le bagage'} : ${back} dégâts.`;
  }
  text = `${trial && grade !== 'ok' ? GRADE_NAMES[grade] + '. ' : ''}${critical ? 'COUP CRITIQUE ! ' : ''}${text}`;
  turnGauge(game, action);
  const cracked = battle.told?.length || 0; if (cracked) text += ' ' + battle.told.join(' ');
  battle.told = null;
  if (battle.unveiled) { battle.unveiled = false; text += ' Votre coup tire le drap : dessous, il était là, intact. Il est à découvert.'; }
  text += afterMove(game, lives, had);
  // What was just done, for whoever copies it; what it was worth, for whoever does it again.
  battle.mine = technique ? 'art' : strikes ? 'plain' : 'calm';
  if (technique) battle.played = { ...battle.played, [technique.id]: (Number(battle.played?.[technique.id]) || 0) + 1 };
  const given = lives[aimed] - livesOf(battle)[aimed]; if (given > 0 && battle.mine !== 'calm') battle.given = given;
  // A crack that runs: a blow that lands costs the foe a part of what it has left.
  if (worn.crack && strikes) for (const index of reached) {
    const lost = lives[index] - livesOf(battle)[index]; if (lost <= 0 || hpAt(battle, index) <= 0) continue;
    facing(game, index, () => { const more = Math.min(hpAt(battle, index) - 1, Math.round(battle.hp * worn.crack)); if (more > 0) { battle.hp -= more; text += ` La fêlure court : ${more} de plus.`; } });
  }
  const film = battle.film = { aimed, main: livesOf(battle).map((hp, index) => lives[index] - hp), acts: [], cracked, critical };

  if (over(battle)) return win(game);
  const middle = livesOf(battle), lines = [];
  text += fallen(game, lives);
  const woken = [];
  for (const { index } of plans) if (hpAt(battle, index) > 0) facing(game, index, () => {
    const one = combatEnemy(game);
    if (one.rage && !battle.enraged && battle.hp <= one.hp / 2) { woken.push(index); text += ` ${one.name} s'embrase : ses coups changent de rythme !`; }
  });
  let damage = 0, hit = false, returned = 0; const blows = [];
  for (const { index, ...plan } of plans) if (hpAt(battle, index) > 0) {
    const told = facing(game, index, () => foeAct(game, plan, technique, guarding, action, reached.has(index)));
    damage += told.damage; hit ||= told.hit; film.acts.push({ index, plan: plan.plan, act: told.act, name: plan.strike.name, element: plan.strike.element, damage: told.damage });
    if (!battle.foes) { text += told.text; continue; }
    if (told.hit) blows.push(`${(blows.length ? told.who.replace(/^(Le|La) (?=ga|gr)/, m => m.toLowerCase()) : told.who)} (${told.damage})`);
    if (told.text) lines.push(told.text.trim()); returned += told.returned;
  }
  // However many are singing, one nods once a turn, and only when the turn is over.
  if (battle.nod) { battle.nod = false; battle.sleep = Math.min(ASLEEP, (battle.sleep || 0) + 1); }
  if (battle.late?.length) {
    const due = lateNow(game); battle.late = battle.late.filter(one => one.turn > battle.turn);
    if (due && guarding) text += ' Le reste du coup arrive enfin. Vous gardez : il est reparti sans vous.';
    else if (due) { p.hp -= due; battle.owed = (battle.owed || 0) + due; damage += due; text += ` Le reste du coup arrive, avec un tour de retard : ${due} dégâts.`; }
  }
  if (hit) battle.lastHit = damage;
  if (blows.length) lines.unshift(`${blows.join(', ')} : ${damage} dégât${damage > 1 ? 's' : ''}${blows.length > 1 ? ' en tout' : ''}${guarding ? ' (garde)' : ''}.${returned ? ` Vous en rendez ${returned}.` : ''}`);
  if (battle.spent) { battle.aim = 0; battle.spent = false; }
  const hurtNow = damage;
  let renewed = false;
  for (const index of woken) facing(game, index, () => { battle.enraged = true; if (battle.cracks) { battle.cracks = 0; renewed = true; } });
  battle.poised = guarding > 0;
  if (damage > 0) battle.touched = true;
  if (pathOf(game)?.id === 'carrier' && (damage || guarding)) battle.gauge = Math.min(5, (battle.gauge || 0) + 1);
  const notes = applyEnemyStatus(game, enemy, battle);
  film.after = livesOf(battle).map((hp, index) => middle[index] - hp);
  // What this turn cost each side, for whoever would like to take it back.
  battle.undo = { turn: battle.turn, foes: livesOf(battle).map((hp, index) => Math.max(0, lives[index] - hp + (battle.restored?.[index] || 0))), you: hurtNow };
  battle.restored = null;
  const gone = over(battle) ? '' : fallen(game, middle).trim(); if (gone) notes.push(gone);
  if (renewed && battle.hp > 0) notes.push('Il repasse sous un verre neuf.');
  // Half beaten, a keeper of the depths raises its voice.
  if (woken.length && !battle.foes && battle.hp > 0) {
    const company = calledBy(battle.entityId, battle.enemyId);
    if (company.length) { battle.part = LEADING; joinFight(game, company);
      // What it lends to those it calls is taken from its own life.
      battle.hp = Math.max(1, battle.hp - battle.foes.reduce((all, foe) => all + (foe.called ? foe.hp : 0), 0)); notes.push(`${enemy.name} appelle, et y laisse de sa vie : ${company.length > 1 ? 'deux des siens arrivent' : 'l\'un des siens arrive'}. S'il tombe, ils rentrent chez eux.`); }
  }
  battle.text = [text, ...(lines.length ? [lines.join(' ')] : []), ...(notes.length ? [notes.join(' ')] : [])];
  log(game, [text, ...lines].join(' ') + (notes.length ? ' ' + notes.join(' ') : '') + (damage ? ` Vous perdez ${damage} PV.` : ''));
  battle.turn++;
  if (over(battle)) return win(game);
  if (p.hp <= 0) { playerDefeat(game); return true; }
  if (battle.hold) {
    const left = battle.hold + 1 - battle.turn, { name, dawn, wait, says } = areaFor(game).entities.find(e => e.id === battle.entityId);
    if (left <= 0) { win(game); if (!game.ui) open(game, 'dialog', name, [dawn], 'fire'); return true; }
    const said = says?.[battle.turn - 2]; if (said) battle.text.push(said);
    battle.text.push(left === 1 ? (wait?.[2] || 'Le ciel est déjà gris.') + ' Encore un tour.' : `${wait?.[1] || 'Le jour'} dans ${left} tours.`);
  }
  return true;
}
