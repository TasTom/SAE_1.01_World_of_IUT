// A traveller who plays the whole game with its real rules: walks every step, reads
// everything, takes every quest, fights as best it can, from level 1 to the ending.
// node tools/playtest/play-through.mjs [wise|plain|novice] [until-unit]      LOG=1 for every fight, WAY=id for a class
import { WORLD, ITEMS, ENEMIES } from '../../src/world.mjs';
import * as E from '../../src/engine.mjs';
import { ALL_REGIONS, REGION_BY_ID, QUESTS, RECIPES } from '../../src/campaign-content.mjs';
import { regionBand } from '../../src/region-balance.mjs';
import { ALL_ERRANDS, TOWN_QUEST_BY_ID, townQuestStatus, questOpen, dealOf, heldFor } from '../../src/town-quests.mjs';
import { questStatus } from '../../src/campaign.mjs';
import { knownTechniques, knownSpells, TECHNIQUE_BY_ID } from '../../src/techniques.mjs';
import { PATH_BY_ID } from '../../src/paths.mjs';
import { validateState, snapshot } from '../../src/save.mjs';
import { WALK_SPEED } from '../../src/movement.mjs';
import { GUEST_OF, fireReady } from '../../src/table.mjs';
import { STRAY_OF } from '../../src/strays.mjs';
import { STORIES } from '../../src/fete.mjs';
import { wise, plain, novice } from './duel-ai.mjs';
import { COUNTRIES, MASTERPIECES, REGROWTH, COUNTRY_BY_ID, PIECES, TRADES, madeAt, lacking, needAt, topAt, tradeLevel } from '../../src/trades.mjs';
import { canPick } from '../../src/trades-play.mjs';
import { SETS, SET_OF, setsWorn, heldOf } from '../../src/sets.mjs';
import { leftIn } from '../../src/gear.mjs';

const { interact, choose, closeDialog, entities, nearby, stats, combatEnemy, equip, areaFor } = { ...E, areaFor: g => areaOf(g) };
// GESTE=miss, ok, good or perfect: how the hard spells are always done, with the luck of the blows (always the same draw).
let draw = 7; const luck = () => (draw = draw * 48271 % 2147483647) / 2147483647, grade = process.env.GESTE;
const combatAction = (g, choice) => E.combatAction(g, choice, grade ? { grade, roll: luck() } : undefined);
import { areaFor as areaOf } from '../../src/world.mjs';
const HOW = ['plain', 'novice'].includes(process.argv[2]) ? process.argv[2] : 'wise', UNTIL = process.argv[3], LOG = process.env.LOG;
const game = E.createGame(), clock = { walk: 0, turns: 0, fights: 0, talks: 0 }, troubles = [], told = new Set(), losses = {};
const say = text => console.log(text), trouble = text => { if (!told.has(text)) { told.add(text); troubles.push(`niv ${game.player.level} ${game.area}: ${text}`); if (LOG) say('   ! ' + text); } };
const minutes = () => (clock.walk / WALK_SPEED + clock.turns * 4 + clock.fights * 4 + clock.talks * 7) / 60;

// --- Walking --------------------------------------------------------------------
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * 1000 + x;
function flood(g = game) {
  const area = areaFor(g), solid = new Set(entities(g).filter(e => e.type !== 'door').map(e => key(e.x, e.y))), x0 = Math.round(g.x), y0 = Math.round(g.y);
  const far = new Map([[key(x0, y0), 0]]), queue = [[x0, y0]];
  for (let i = 0; i < queue.length; i++) { const [x, y] = queue[i], d = far.get(key(x, y));
    for (const [dx, dy] of STEPS) { const a = x + dx, b = y + dy, k = key(a, b); if (far.has(k) || area.blocked[b]?.[a] !== false || solid.has(k)) continue; far.set(k, d + 1); queue.push([a, b]); } }
  return far;
}
function stand(e, far, g = game) {
  let best = null;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = e.x + dx, y = e.y + dy, d = far.get(key(x, y));
    if (d === undefined || (best && best.d <= d)) continue; if (nearby({ ...g, x, y })[0]?.id === e.id) best = { x, y, d }; }
  return best;
}
const settle = () => { closeAll(); };
function closeAll() { for (let i = 0; i < 9 && game.ui && game.ui.kind !== 'combat'; i++) closeDialog(game); }
function use(e, far = flood()) {
  const spot = stand(e, far); if (!spot) return false;
  // The steps are the clock of what grows back.
  clock.walk += spot.d; game.steps += Math.round(spot.d); game.x = spot.x; game.y = spot.y; interact(game);
  if (game.ui && game.ui.kind !== 'combat') clock.talks++;
  return true;
}

// --- Fighting -------------------------------------------------------------------
// WAY=braisier|passeur|carrier|courlis|ronceur|horloger, or nothing for a traveller without one.
if (process.env.WAY) E.choosePath(game, process.env.WAY);
// STORY=1: follows the story and nothing else (the keeper's main quest, the chapters of the great countries and what
// opens the way to the end): opens no chest, reads only what is asked, fights only what is asked or stands in the way.
// STORY=2 goes to the same places, but takes the keeper's two other quests and fights and opens what is there. Stuck, the traveller first fights and opens what is around
// (depth 1), and only then takes the side quests of the country (depth 2).
const STORY = Number(process.env.STORY) || 0, STORY_IDS = new Set(), forced = new Set(), record = [], stuck = [];
let exploring = 0, current = 'valombre';
const telling = () => !!STORY && exploring < 2, straight = () => !!STORY && !exploring, narrow = () => STORY === 1 && !exploring && !/\.lair\d?$/.test(game.area);
const tell = id => { const quest = TOWN_QUEST_BY_ID[id]; if (!quest || STORY_IDS.has(id)) return; STORY_IDS.add(id); (quest.requires || []).forEach(tell); };
for (const quest of ALL_ERRANDS) if (quest.chapter) tell(quest.id);
tell('large.tale10'); tell('fete.tale17');
for (const quest of ALL_ERRANDS) if (quest.reward?.item === quest.town + '.ember') tell(quest.id);
const inStory = quest => !telling() || STORY_IDS.has(quest.id);
// What the story asks for right now: things to touch by name, and objects to find.
function asked(g = game) {
  const ids = new Set(['kovak', 'last-king', 'world-ending', ...forced]), items = new Set();
  if (!g.flags.ending) ids.add('sentinel');
  for (const quest of ALL_ERRANDS) { if (!STORY_IDS.has(quest.id) || !g.townQuests.accepted.includes(quest.id) || g.townQuests.completed.includes(quest.id)) continue;
    for (const need of quest.needs) { const event = String(need.event || '');
      if (need.kind === 'defeated' || need.kind === 'discovery') ids.add(need.id); else if (need.kind === 'slain') need.ids.forEach(id => ids.add(id)); else if (need.kind === 'looted') (need.ids || [need.id]).forEach(id => ids.add(id)); else if (need.kind === 'item') items.add(need.item);
      else if (event.startsWith('read:')) ids.add(event.slice(5)); else if (event.startsWith('hear:')) ids.add(event.split(':')[2]); else if (event.startsWith('deliver:')) ids.add(quest.deliverTo); else if (event.startsWith('swap:')) Object.keys(quest.swap.deals).forEach(id => ids.add(id)); } }
  for (const region of ALL_REGIONS) { const id = region.id;
    if (g.campaign.accepted.includes(id + '.main') && !g.campaign.completed.includes(id + '.main')) { ids.add(id + '.relic-cache'); ids.add(id + '.keep.foe'); }
    if (g.campaign.accepted.includes(id + '.memory') && !g.campaign.completed.includes(id + '.memory')) { ids.add(id + '.lore1'); ids.add(id + '.lore2'); }
    if (g.campaign.accepted.includes(id + '.supplies') && !g.campaign.completed.includes(id + '.supplies') && (g.bag[id + '.material'] || 0) < 3) items.add(id + '.material'); }
  return { ids, items };
}
// Levers, mirrors, mysteries and gates belong to the road; everything else only if the story asks for it.
function called(e, g) {
  if (['gate', 'device', 'lever', 'brazier', 'runes', 'puzzle', 'worldending'].includes(e.type)) return true;
  const { ids, items } = asked(g);
  return ids.has(e.id) || (e.type === 'chest' && Object.keys(e.loot || {}).some(item => items.has(item))) || (['resource', 'herb'].includes(e.type) && items.has(e.item || 'moonleaf'));
}
// Someone worth a word: who sells flasks, who keeps the road, and who the story sends one to.
const spoken = e => !telling() || ['market', 'elder', 'questgiver', 'healer'].includes(e.type) || asked().ids.has(e.id)
  || ALL_ERRANDS.some(q => STORY_IDS.has(q.id) && !game.townQuests.completed.includes(q.id) && questOpen(game, q) && [q.giver, q.ends, q.deliverTo].includes(e.id));
// Whether the story has anything to do in a place.
function waits(id) {
  if (!straight()) return true;
  if (ALL_ERRANDS.some(q => STORY_IDS.has(q.id) && game.townQuests.accepted.includes(q.id) && !game.townQuests.completed.includes(q.id) && q.needs.some(n => n.kind === 'visited' && n.area === id && !game.visited.includes(id) || n.event === 'camp:' + id && !game.townQuests.events.includes(n.event)))) return true;
  const area = WORLD[id]; if (!area) return false;
  const all = [...area.entities, ...(area.crew || []), ...(area.folk || [])];
  if (all.some(e => FOLK.has(e.type) && e.type !== 'market' && e.type !== 'healer' && e.type !== 'elder' && e.type !== 'questgiver' && spoken(e))) return true;
  return all.some(e => !['gate', 'device', 'lever', 'brazier'].includes(e.type) && called(e, game) && wanted(e));
}
// What stands between the traveller and a thing they were sent to. A foe is fought; a closed bridge says whom to go and beat.
function blocker(target, through = ['enemy']) {
  const area = areaFor(game), there = entities(game), inTheWay = new Map(there.filter(e => through.includes(e.type)).map(e => [key(e.x, e.y), e]));
  const solid = new Set(there.filter(e => !['door', ...through].includes(e.type)).map(e => key(e.x, e.y)));
  const x0 = Math.round(game.x), y0 = Math.round(game.y), from = new Map([[key(x0, y0), null]]), queue = [[x0, y0]];
  for (let i = 0; i < queue.length; i++) { const [x, y] = queue[i];
    if (Math.abs(x - target.x) <= 1 && Math.abs(y - target.y) <= 1) { let first = null; for (let k = key(x, y); k !== null; k = from.get(k)) first = inTheWay.get(k) || first;
      if (first?.type === 'gate') { (first.when?.slain || []).forEach(id => forced.add(id)); if (first.needs) forced.add(first.needs); return null; }
      return first && (!losses[first.id] || losses[first.id].at !== game.player.level || losses[first.id].times < 3) ? first : null; }
    for (const [dx, dy] of STEPS) { const a = x + dx, b = y + dy, k = key(a, b); if (from.has(k) || area.blocked[b]?.[a] !== false || solid.has(k)) continue; from.set(k, key(x, y)); queue.push([a, b]); } }
  // No way round the gates: see which one is first.
  return through.includes('gate') ? null : blocker(target, ['enemy', 'gate']);
}
// MODE=conte or epreuve: the same journey with softer or harder foes.
if (process.env.MODE) E.setDifficulty(game, process.env.MODE);
// SETS=1: a collector, who goes down for the missing piece and wears a whole set as soon as it is not much weaker.
const COLLECTS = !!process.env.SETS, TRADING = !process.env.NOTRADES, PIECES_AT = region => madeAt(region).filter(piece => !piece.master);
function dressing() {
  const top = kind => Math.max(...Object.keys(game.bag).filter(id => game.bag[id] > 0 && ITEMS[id]?.kind === kind).map(id => E.powerOf(game, id)));
  const force = set => { const arm = set.pieces.find(id => ITEMS[id].kind === 'weapon'), coat = set.pieces.find(id => ITEMS[id].kind === 'armor'); return arm ? Math.min(E.powerOf(game, arm) / top('weapon'), E.powerOf(game, coat) / top('armor')) : 0; };
  return SETS.filter(set => heldOf(set, game.bag).length === set.pieces.length && force(set) >= 0.8).sort((a, b) => force(b) - force(a))[0] || null;
}
function outfit() {
  E.spendForMe(game);
  const best = COLLECTS && dressing(); if (best) { if (!setsWorn(E.wornItems(game)).some(one => one.set === best && one.whole)) { E.wearSet(game, best.id); if (LOG) say(`     panoplie : ${best.name} (niv ${game.player.level})`); } return; }
  for (const kind of ['weapon', 'armor']) { const best = Object.keys(game.bag).filter(id => game.bag[id] > 0 && ITEMS[id]?.kind === kind).sort((a, b) => E.powerOf(game, b) - E.powerOf(game, a) || !!ITEMS[b].trait - !!ITEMS[a].trait)[0];
    if (best && E.powerOf(game, best) > E.powerOf(game, game.player[kind])) equip(game, best); }
}
function ready() {
  if (!E.canPrepare(game)) return;
  const order = ['ardente', 'entaille', 'parade', 'soufflet'], known = knownTechniques(game).map(t => t.id), want = [...order.filter(id => known.includes(id)), ...known.filter(id => !order.includes(id))].slice(0, 4);
  // On a way: its six best spells, and the two techniques that heal and shield it.
  if (game.path) want.splice(0, 9, ...knownSpells(game).sort((a, b) => (game.path.ranks[b.id] + (b.blade || b.ember ? 1 : 0)) - (game.path.ranks[a.id] + (a.blade || a.ember ? 1 : 0))).slice(0, 6).map(t => t.id), ...['sangclair', 'souffle', ...order].filter(id => known.includes(id)).slice(0, 2));
  for (const id of [...game.techniques.ready]) if (!want.includes(id)) E.prepareTechnique(game, id);
  for (const id of want) if (!game.techniques.ready.includes(id)) E.prepareTechnique(game, id);
}
function battle() {
  const foe = combatEnemy(game), id = game.ui.entityId, level = game.player.level, before = game.player.xp, s = stats(game); let n = 0; clock.fights++;
  const strong = foe.boss || !game.ui.minor, met = entities(game).find(e => e.id === id), foeLevel = met ? levelOf(met) : foe.tier;
  let held = game.player.hp;
  while (game.ui?.kind === 'combat' && n++ < 200) { if (LOG && (n > 30 && n < 37 || process.env.TRACE && new RegExp(process.env.TRACE).test(id))) say('     tour ' + n + ' : ' + game.ui.text.join(' // ') + ' ' + JSON.stringify([game.player.hp, game.player.mana, E.foesOf(game).map(f => [f.hp, f.role])])); combatAction(game, HOW === 'wise' && strong ? wise(game, id, 2) || 'attack' : (HOW === 'novice' ? novice : plain)(game)); if (game.ui?.kind === 'combat') held = game.player.hp; }
  clock.turns += n; const won = game.defeated.includes(id) || game.strays.home.includes(id) || game.campaign.expedition.defeated.includes(id) || id.startsWith('bounty.');
  if (strong) record.push({ unit: current, id, name: foe.name, turns: n, left: won ? Math.round(held / s.maxHp * 100) : 0, level, foe: foeLevel, won, depth: exploring });
  if (game.ui?.kind === 'combat') { trouble('combat sans fin : ' + foe.name); combatAction(game, 'flee'); }
  if (!won) { losses[id] ||= 1; say(`   X perdu contre ${foe.name} (niv ${level}, ${n} tours, ${id} dans ${game.area})`); } else if (LOG && strong) say(`     ${foe.name} : ${n} tours, ${Math.round(held / s.maxHp * 100)} % (niv ${level})`);
  closeAll(); return won;
}
const hurt = () => game.player.hp < stats(game).maxHp * 0.6;
function heal() { while (hurt() && E.potionInfo(game).count > 2 && E.usePotion(game)) { /* one more */ } }

// --- Talking --------------------------------------------------------------------
const STOCK = 4;
function useful(c) {
  const g = game, q = c.quest && (QUESTS[c.quest] || null);
  if (telling()) {
    if (c.action === 'town-quest' && !STORY_IDS.has(c.quest)) return false;
    if (['quest-accept', 'quest-claim'].includes(c.action) && STORY < 2 && q.kind !== 'main') return false;
    if (['story-choice', 'rise', 'temper', 'learn', 'craft', 'bounty', 'bounty-supply', 'board', 'trade-bench', 'trade-batch', 'trade-piece', 'trade-order', 'herbquest'].includes(c.action)) return false;
    // Whoever skips the chests shops for arms.
    if (c.action === 'buy' && ['weapon', 'armor'].includes(ITEMS[c.item].kind)) return !g.bag[c.item] && ITEMS[c.item].power > E.powerOf(g, g.player[ITEMS[c.item].kind]);
  }
  switch (c.action) {
    case 'quest-accept': return true; case 'quest-claim': { const s = questStatus(g, q); return s.ready && !s.completed; }
    case 'town-quest': if (c.mode === 'swap') return dealOf(g, TOWN_QUEST_BY_ID[c.quest], c.person)?.wants === heldFor(g, TOWN_QUEST_BY_ID[c.quest]); if (c.mode === 'brew') return !TOWN_QUEST_BY_ID[c.quest].brew[c.picks.length - 1].options.find(o => o.value === c.picks.at(-1)).wrong; return !TOWN_QUEST_BY_ID[c.quest].options?.find(o => o.value === c.value)?.wrong; case 'herbquest': return true; case 'story-choice': return c.answer === 0; case 'region-puzzle': return c.answer === REGION_BY_ID[c.region].answer;
    case 'world-ending': return c.answer === 0; case 'ending': return c.ending === 'give'; case 'face-kovak': return true; case 'keeper': return true;
    case 'rune': return c.rune === ['root', 'moon', 'flame'][g.flags.runeStep]; case 'saga': return c.answer !== 1;
    case 'device': { const e = areaFor(g).entities.find(x => x.id === c.device); return c.answer === e.answer; }
    case 'craft': { const r = RECIPES[c.recipe], item = ITEMS[r.output]; if (item.kind === 'consumable') return false; return !g.bag[r.output] && (COLLECTS && SET_OF[r.output] || item.power > E.powerOf(g, g.player[item.kind]) || g.townQuests.accepted.some(id => !g.townQuests.completed.includes(id) && JSON.stringify(ALL_ERRANDS.find(q => q.id === id).needs).includes(r.output))) && (g.bag[r.region + '.material'] || 0) >= r.cost && g.player.gold >= r.gold; }
    case 'rise': return c.say === GUEST_OF[c.guest].right; case 'temper': return true; case 'learn': return true;
    case 'buy': { const item = ITEMS[c.item]; if (c.item === 'elixir' || (c.item === 'tonic' && g.player.level < 14)) return (g.bag[c.item] || 0) < STOCK + (c.item === 'tonic' ? 2 : 0) && g.player.gold > item.price * 2; if (g.bag[c.item]) return false; return ['weapon', 'armor'].includes(item.kind) && g.player.level < 10 && item.power > E.powerOf(g, g.player[item.kind]); }
    // The trades: what was gathered goes to the piece of the country first, then to the orders.
    case 'trade-bench': return COLLECTS && TRADING; case 'trade-batch': return (g.bag.elixir || 0) < STOCK;
    case 'trade-piece': return tradeLevel(g, PIECES[c.item].trade) >= PIECES[c.item].need && !lacking(g, PIECES[c.item]).length;
    case 'trade-order': { const land = COUNTRY_BY_ID[c.land], keep = c.item === 'moonleaf' ? 3 : land.rank && c.item === land.material ? 9 : 0, own = PIECES_AT(c.land).some(p => !g.bag[p.item]), makers = g.ui.choices.filter(o => o.action === 'trade-order');
      // The jeweller first while a jewel waits, then whichever is behind.
      const first = own ? makers.find(o => o.trade === 'bijou') : null, next = first && tradeLevel(g, 'bijou') < needAt(land.rank) ? first : [...makers].sort((a, b) => tradeLevel(g, a.trade) - tradeLevel(g, b.trade))[0];
      return (g.bag[c.item] || 0) >= keep + 3 && c.trade === next.trade; }
    case 'bounty': return true; case 'bounty-supply': return true; case 'board': return g.ui.title !== 'Le tableau des contrats'; default: return false;
  }
}
function talk() {
  const spent = new Set();
  for (let i = 0; i < 40 && game.ui && game.ui.kind !== 'combat'; i++) {
    const at = (game.ui.choices || []).findIndex(c => !spent.has(JSON.stringify(c)) && useful(c)); if (at < 0) break;
    const c = game.ui.choices[at], mark = JSON.stringify(c); if (choose(game, at) === false || !['rune', 'buy', 'trade-order', 'trade-batch'].includes(c.action)) spent.add(mark);
    if (c.mode === 'accept' && TOWN_QUEST_BY_ID[c.quest].row) { closeAll(); for (const id of TOWN_QUEST_BY_ID[c.quest].row.order) { use(entities(game).find(e => e.id === id)); closeAll(); } use(entities(game).find(e => e.id === TOWN_QUEST_BY_ID[c.quest].giver)); }
    if (c.mode === 'race') { closeAll(); const { race: run, ends, giver: from } = TOWN_QUEST_BY_ID[c.quest]; for (const id of run.stops || [entities(game).find(e => e.race === c.quest).id]) { use(entities(game).find(e => e.id === id)); closeAll(); } const giver = entities(game).find(e => e.id === (ends || from)); if (!townQuestStatus(game, TOWN_QUEST_BY_ID[c.quest]).ready) { trouble('trop tard : ' + c.quest); return; } use(giver); }
  }
  if (game.ui?.kind === 'combat') battle();
  closeAll(); outfit();
}
// --- The rhythm: when something new happens ------------------------------------------
// RHYTHM=1 prints, hour by hour, how many new things came, and the longest waits.
const beats = [], pulseWas = {};
function pulse() {
  const now = { niveau: game.player.level, lieu: game.visited.filter(id => !/^rift/.test(id)).length, equipement: Object.keys(game.bag).filter(id => game.bag[id] > 0 && ['weapon', 'armor', 'ring', 'charm'].includes(ITEMS[id]?.kind)).length,
    technique: knownTechniques(game).length, quete: game.townQuests.completed.length + game.campaign.completed.length, gardien: game.defeated.filter(id => ENEMIES[E.foeOf?.(id) || id]?.boss || /boss|warden|sentinel/.test(id)).length,
    merveille: game.wonders.length, convive: game.table.guests.length, brasero: game.table.fires.length, bete: game.strays.home.length, exploit: game.deeds.length, scene: game.saga.seen.length, objet: game.reserve.found.length };
  for (const [kind, count] of Object.entries(now)) { if (count > (pulseWas[kind] ?? count)) beats.push({ t: minutes(), c: { ...clock }, kind, area: game.area, level: game.player.level }); pulseWas[kind] = count; }
}
function after() { pulse(); const news = E.takeStock(game); void news; for (let i = 0; i < 3 && !game.ui && E.listen(game); i++) { clock.talks++; talk(); } }

// --- One place ------------------------------------------------------------------
const levelOf = e => e.minor?.level || e.level || ENEMIES[e.enemy]?.tier || 1;
const FOLK = new Set(['elder', 'smith', 'healer', 'townsfolk', 'questgiver', 'workshop', 'market', 'innkeeper', 'keeper', 'mirrorsmith', 'worldguide', 'farguide', 'bard']);
const ONCE = new Set(['chest', 'resource', 'herb', 'lore', 'puzzle', 'storychoice', 'runes', 'notice', 'lever', 'brazier', 'inscription', 'wonder', 'sitter', 'worldending', 'delve-altar', 'delve-echo', 'delve-trap']);
const seen = new Set();
const touched = e => (e.type === 'device' ? game.looted.includes(e.id) : seen.has(e.id));
function openGate(e) { return e.type === 'gate' && e.needs && game.bag[e.needs]; }
function wanted(e, g = game) {
  if (e.row || e.stop || narrow() && !called(e, g)) return false;
  if (e.type === 'device') return ['once', 'riddle'].includes(e.kind) && !g.looted.includes(e.id);
  if (e.type === 'leftthing') return true;
  if (e.type === 'portal' && /^court\.s/.test(e.to)) return !process.env.NOEVENINGS && !g.visited.includes(e.to);
  // Beaten once, one comes back at least once more, even without having grown.
  if (e.type === 'enemy') return !losses[e.id] || losses[e.id].at !== g.player.level || losses[e.id].times < 3;
  if (e.type === 'gate') return !!(e.needs && g.bag[e.needs]) || !!(e.discovery && g.campaign.discoveries.includes(e.discovery));
  if (e.type === 'sitter') return g.defeated.includes(GUEST_OF[e.guest].area + '.boss');
  if (e.type === 'stray') return !process.env.NOBEASTS && STRAY_OF[e.stray].level <= g.player.level + 1 && (!losses[e.id] || losses[e.id].at !== g.player.level);
  if (e.type === 'crop') { if (!COLLECTS || !TRADING || !canPick(g, e)) return false; const { rank, id } = COUNTRY_BY_ID[e.land], held = g.bag[e.item] || 0;
    return tradeLevel(g, e.trade) < topAt(rank) || held < (e.fine ? PIECES_AT(id).some(p => !g.bag[p.item]) ? 6 : 3 : 12); }
  if (e.type === 'roadfire') return fireReady(g, e.region);
  return ONCE.has(e.type) && !seen.has(e.id) || e.id === 'kovak';
}
// The nearest thing first, as one walks: a fight is put off a little, the strong ones for later.
const far4 = ({ e, spot }) => spot.d + (e.type === 'enemy' ? 10 + Math.max(0, levelOf(e) - game.player.level) * 25 : e.type === 'stray' ? 12 : 0) + (ENEMIES[e.enemy]?.boss ? 1e4 : 0);
// What only turning things round can open: tries levers and mirrors on copies.
function puzzle(open) {
  const here = areaFor(game), copy = g => structuredClone({ ...g, ui: null }), state = g => [...g.looted].sort().join() + '|' + Math.min(...flood(g).keys());
  const known = new Set([state(game)]), queue = [[copy(game), []]];
  for (let i = 0; i < queue.length && i < 1500; i++) { const [g, way] = queue[i], far = flood(g);
    for (const e of entities(g)) { if (!(e.type === 'device' && !['once', 'riddle'].includes(e.kind)) && !(e.type === 'portal' && e.to === here.id)) continue;
      const spot = stand(e, far, g); if (!spot) continue; const n = copy(g); n.x = spot.x; n.y = spot.y; interact(n); n.ui = null; if (n.area !== here.id) continue;
      const k = state(n); if (known.has(k)) continue; known.add(k); const path = [...way, e.id], reach = flood(n);
      if (entities(n).some(x => open(x, n) && stand(x, reach, n))) return path; queue.push([n, path]); } }
  return null;
}
function clear(limit) {
  for (let guard = 0; guard < 400; guard++) {
    after(); heal();
    const far = flood(), place = game.area, list = entities(game).filter(e => wanted(e) && !(e.type === 'enemy' && levelOf(e) > limit)).map(e => ({ e, spot: stand(e, far) }));
    const camp = entities(game).find(e => e.type === 'camp' && stand(e, far));
    let next = list.filter(o => o.spot).sort((a, b) => far4(a) - far4(b))[0];
    if (!next && narrow()) { const foe = list.map(o => blocker(o.e)).find(Boolean); if (foe) next = { e: foe, spot: stand(foe, far) }; if (next && !next.spot) next = undefined; }
    if (!next) { const way = list.length || areaFor(game).evening && !game.looted.includes(game.area + '.laisse') ? puzzle((x, g) => wanted(x, g) && !(x.type === 'enemy' && levelOf(x) > limit)) : null; if (!way) { list.forEach(({ e }) => { if (e.type !== 'gate') trouble('hors d atteinte : ' + e.id); }); return; }
      for (const id of way) { use(entities(game).find(e => e.id === id)); closeAll(); } continue; }
    if (next.e.type === 'enemy' && (ENEMIES[next.e.enemy]?.boss || game.player.hp < stats(game).maxHp * 0.7 || game.player.mana < stats(game).maxMana * 0.3) && camp) { use(camp, far); closeAll(); ready(); }
    const s = next.e; use(s); seen.add(s.id);
    if (s.type === 'portal') { closeAll(); clear(limit); use(entities(game).find(e => e.id.endsWith('.out'))); closeAll(); continue; }
    if (s.type === 'stray' && game.ui?.choices?.length) choose(game, STRAY_OF[s.stray].right);
    if (game.ui?.kind === 'combat') { const times = (losses[s.id]?.times || 0) + 1; if (!battle()) { losses[s.id] = Object.assign(new Number(1), { at: game.player.level, times }); if (game.area !== place) return 'fallen'; } } else talk();
    if (game.area !== place) return 'moved';
  }
  trouble('zone sans fin');
}
function service() { const done = new Set(); for (let i = 0; i < 60; i++) { const far = flood(), e = entities(game).filter(x => FOLK.has(x.type) && !done.has(x.id) && spoken(x)).map(x => ({ x, s: stand(x, far) })).filter(o => o.s).sort((a, b) => a.s.d - b.s.d)[0]; if (!e) break; done.add(e.x.id); use(e.x, far); talk(); after(); } }

// --- From place to place ----------------------------------------------------------
const doorsOf = id => { const a = WORLD[id]; return a ? [...a.entities, ...(a.doors || []), ...(a.crew || [])].filter(e => (e.type === 'portal' || e.type === 'door') && e.to !== id) : []; };
function route(goal, start = game.area) { const from = new Map([[start, null]]), queue = [start]; for (const id of queue) { if (id === goal) break; for (const e of doorsOf(id)) if (WORLD[e.to] && !from.has(e.to) && !shut.has(e.id)) { from.set(e.to, [id, e.id]); queue.push(e.to); } }
  if (!from.has(goal)) return null; const way = []; for (let at = goal; from.get(at); at = from.get(at)[0]) way.unshift(from.get(at)[1]); return way; }
let shut = new Set();
// From the land without a name no door leads back: walk to a refuge, then travel from it, as one does with the atlas.
const refuge = id => WORLD[id]?.safe && !WORLD[id].interior;
let leaping = false;
function leap(goal) {
  if (!areaFor(game).safe) {
    // One walk to a refuge at a time: if that walk is itself stuck, it says so instead of starting another.
    const near = !leaping && Object.keys(WORLD).filter(refuge).map(id => [id, route(id)]).filter(([, way]) => way).sort((a, b) => a[1].length - b[1].length)[0];
    if (!near) return false; leaping = true; try { return go(near[0]); } finally { leaping = false; }
  }
  const from = game.visited.filter(id => refuge(id) && id !== game.area).map(id => [id, route(goal, id)]).filter(([, way]) => way).sort((a, b) => a[1].length - b[1].length)[0];
  return !!from && E.fastTravel(game, from[0]);
}
function go(goal) {
  shut = new Set();
  let leaps = 0;
  for (let guard = 0; guard < 60 && game.area !== goal; guard++) {
    closeAll();
    if (E.fastTravel(game, goal)) break;
    // The first beach is reached by the raft of the cursed isle, not by the ferry.
    if (goal === 'large.greve') { if (game.area !== 'isle.cursed' && !go('isle.cursed')) return false; const raft = entities(game).find(e => e.id === 'isle.cursed.radeau'); if (!raft || !use(raft)) return trouble('radeau hors d atteinte'); continue; }
    if (/^mimic\./.test(goal) && !/^(mimic\.|large\.greve$)/.test(game.area)) { if (!go('large.greve')) return false; continue; }
    // The night lies behind the land that learnt to say hello.
    if (/^lune\./.test(goal) && !/^(lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('mimic.town')) return false; continue; }
    if (/^cache\./.test(goal) && !/^(cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('lune.town')) return false; continue; }
    if (/^quai\./.test(goal) && !/^(quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('cache.town')) return false; continue; }
    if (/^murmure\./.test(goal) && !/^(murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('quai.town')) return false; continue; }
    if (/^rebours\./.test(goal) && !/^(rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('murmure.town')) return false; continue; }
    if (/^coque\./.test(goal) && !/^(coque\.|accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('accord.town')) return false; continue; }
    if (/^seuil\./.test(goal) && !/^(seuil\.|coque\.|accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('coque.town')) return false; continue; }
    if (/^craie\./.test(goal) && !/^(craie\.|seuil\.|coque\.|accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('seuil.town')) return false; continue; }
    if (/^franc\./.test(goal) && !/^(franc\.|craie\.|seuil\.|coque\.|accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('craie.town')) return false; continue; }
    if (/^appel\./.test(goal) && !/^(appel\.|franc\.|craie\.|seuil\.|coque\.|accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('franc.town')) return false; continue; }
    if (/^accord\./.test(goal) && !/^(accord\.|bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('bravo.town')) return false; continue; }
    if (/^bravo\./.test(goal) && !/^(bravo\.|savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('savoir.town')) return false; continue; }
    if (/^savoir\./.test(goal) && !/^(savoir\.|housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('housse.town')) return false; continue; }
    if (/^housse\./.test(goal) && !/^(housse\.|rebours\.|murmure\.|quai\.|cache\.|lune\.|mimic\.|large\.greve$)/.test(game.area)) { if (!go('rebours.town')) return false; continue; }
    const court = id => /^court\./.test(id);
    if (court(goal) && !court(game.area)) {
      if (game.area !== 'isle.cursed') { if (!go('isle.cursed')) return false; continue; }
      use(entities(game).find(e => e.id === 'isle.cursed.court')); const c = game.ui?.choices?.findIndex(o => o.action === 'frame') ?? -1; if (c >= 0) choose(game, c); closeAll(); continue; }
    if (!court(goal) && game.area === 'court.well' && use(entities(game).find(e => e.id === 'court.well.out'))) { closeAll(); if (game.area !== 'court.well') continue; }
    if (!court(goal) && court(game.area)) { const smith = entities(game).find(e => e.type === 'mirrorsmith'); if (smith && use(smith)) { choose(game, game.ui.choices.findIndex(o => o.action === 'frame' && o.to === 0)); closeAll(); continue; } }
    if (/^isle\./.test(goal) || /^isle\./.test(game.area)) { const boat = entities(game).find(e => e.type === 'ferry'); if (boat && use(boat)) { const c = game.ui.choices.findIndex(o => o.to === (/^isle\./.test(goal) ? goal : 'coast.town')); if (c >= 0) { choose(game, c); continue; } closeAll(); } if (game.area === 'coast.town') return trouble('pas de barque vers ' + goal); if (/^isle\./.test(goal) && !/^isle\./.test(game.area) && !/^court/.test(game.area)) { if (!go('coast.town')) return false; continue; } }
    const way = route(goal); if (!way) { if (leaps++ < 3 && leap(goal)) continue; trouble('aucune route vers ' + goal); return false; }
    const door = entities(game).find(e => e.id === way[0]), at = game.area;
    if (!door) { shut.add(way[0]); continue; }
    if (!use(door)) { // Something stands in the way: a foe, a mirror, a lever.
      const near = narrow() && blocker(door), foes = narrow() ? (near && stand(near, flood()) ? [near] : []) : entities(game).filter(e => e.type === 'enemy' && stand(e, flood())); const path = puzzle(x => x.id === door.id);
      if (path) { for (const id of path) { use(entities(game).find(e => e.id === id)); closeAll(); } continue; }
      if (foes.length) { use(foes[0]); if (game.ui?.kind === 'combat') battle(); continue; } shut.add(door.id); trouble('porte hors d atteinte : ' + door.id + ' depuis ' + game.x + ',' + game.y + ' cases ' + flood().size); continue; }
    closeAll(); if (game.area === at) { shut.add(door.id); }
  }
  if (game.area !== goal) trouble('jamais arrive à ' + goal); return game.area === goal;
}

// --- The great journey -------------------------------------------------------------
const inside = town => (WORLD[town].doors || []).map(d => d.to).filter(id => WORLD[id]?.interior);
// A town is walked again only if something happened since, its halls only for the first visits and once the region is put right.
const tours = {};
// The trials of the tales have their own tests (tests/ordeal-*.test.mjs, tests/tales.test.mjs): here they are granted,
// for two minutes each, so that the traveller sees how every tale ends and meets its creature.
const granted = [];
function grant() {
  for (const quest of ALL_ERRANDS) if (quest.tale && game.townQuests.accepted.includes(quest.id) && !game.townQuests.completed.includes(quest.id))
    for (const { event } of quest.needs) if (event && !game.townQuests.events.includes(event) && (/^(trial|lead):/.test(event) || ['frost.tale3', 'noce.tale3', 'large.tale3', 'confins.tale4'].includes(quest.id))) { delete game.townQuests.trial; delete game.townQuests.lead; game.townQuests.events.push(event); clock.walk += 120 * WALK_SPEED; granted.push(event); }
}
// What an errand asks to be read or lifted in a refuge, where nobody searches everything.
function read() {
  const asked = new Set(ALL_ERRANDS.filter(q => game.townQuests.accepted.includes(q.id) && !game.townQuests.completed.includes(q.id)).flatMap(q => q.needs.map(n => String(n.event || '')).filter(event => event.startsWith('read:') && !game.townQuests.events.includes(event)).map(event => event.slice(5))));
  // A buried thing only shows under one's feet: the traveller follows warm and cold to the spot, then digs.
  for (const e of [...areaFor(game).entities, ...(areaFor(game).crew || [])].filter(e => e.buried && asked.has(e.id))) { const d = flood().get(key(e.x, e.y)); if (d === undefined) continue; clock.walk += d * 2; game.steps += d * 2; game.x = e.x; game.y = e.y; interact(game); clock.talks++; closeAll(); }
  for (const e of entities(game).filter(e => asked.has(e.id))) { use(e); closeAll(); }
}
function towns(list) { for (const town of list) {
  grant();
  const tour = tours[town] ??= { count: 0, was: '', done: -1 }, now = [game.defeated.length, game.looted.length, game.townQuests.completed.length, game.townQuests.accepted.length, game.campaign.completed.length, game.townQuests.events?.length, game.player.level > 30 ? 0 : game.player.gold].join();
  const due = ALL_ERRANDS.some(q => {
    if (game.townQuests.completed.includes(q.id) || !inStory(q)) return false;
    const taken = game.townQuests.accepted.includes(q.id), ready = taken && townQuestStatus(game, q).ready;
    return q.town === town ? ready || !taken && questOpen(game, q) : taken && !ready && !!q.deliverTo?.startsWith(town + '.');
  });
  if (tour.was === now && !due) continue;
  const halls = tour.count < 2 || tour.done !== game.campaign.completed.length; tour.count++; tour.done = game.campaign.completed.length;
  if (!go(town)) continue; clear(-1); service(); read(); service(); const camp = entities(game).find(e => e.type === 'camp'); if (camp && use(camp)) closeAll(); ready(); if (halls) for (const hall of inside(town)) { if (waits(hall) && go(hall)) { clear(-1); service(); ready(); } } go(town);
  tour.was = [game.defeated.length, game.looted.length, game.townQuests.completed.length, game.townQuests.accepted.length, game.campaign.completed.length, game.townQuests.events?.length, game.player.level > 30 ? 0 : game.player.gold].join(); } }
const errandsLeft = place => ALL_ERRANDS.filter(q => (/^(act|noce|confins|large|fete)\./.test(q.id) ? q.id : q.town).startsWith(place)).filter(q => !q.order && !game.townQuests.completed.includes(q.id) && inStory(q)); // The robot belongs to no house of the inn.
function delve(region) {
  const town = region + '.town'; if (!go(town)) return false; const rift = entities(game).find(e => e.type === 'rift'); if (!rift || !use(rift)) return trouble('faille hors d atteinte ' + region);
  choose(game, 0);
  for (let depth = 1; depth <= 3 && areaFor(game).generated; depth++) { const at = game.area; const how = clear(999); if (how) return false; const stairs = entities(game).find(e => e.type === 'rift-stairs'); if (!stairs || !use(stairs)) return trouble('escalier hors d atteinte'); closeAll(); if (game.area === at) return trouble('escalier ferme'); }
  after(); return true;
}
function descend() { // The Reserve, at the shelf made for this level.
  const past = game.reserve.best; if (!go('village')) return false; const tine = entities(game).find(e => e.type === 'lostkeeper'); if (!tine || !use(tine)) { trouble('Tine hors d atteinte'); return false; }
  const pick = f => { const at = game.ui.choices.findIndex(f); return at >= 0 && choose(game, at) !== false; };
  const shelves = game.ui.choices.filter(c => c.mode === 'look' && 30 + (c.shelf - 1) * 5 <= game.player.level), shelf = shelves[0]?.shelf; if (!shelf) return false;
  pick(c => c.mode === 'look' && c.shelf === shelf); const porter = game.player.gold > 6000; pick(c => c.mode === 'go' && !!c.porter === porter);
  for (let depth = 1; depth <= 3 && areaFor(game).generated; depth++) { seen.forEach(id => /^rift-/.test(id) && seen.delete(id)); const at = game.area; if (clear(999)) return false; const stairs = entities(game).find(e => e.type === 'rift-stairs'); if (!stairs || !use(stairs)) { trouble('monte-charge hors d atteinte'); return false; } closeAll(); if (game.area === at) { trouble('étage bloque'); return false; } ready(); }
  after(); descents++; return true;
}
let descents = 0;
// Once all six trades are known: round the countries again for what is missing, then to the four benches.
function masterpieces() {
  const want = {}, since = minutes(); for (const one of MASTERPIECES) for (const [item, count] of Object.entries(one.cost)) want[item] = (want[item] || 0) + count;
  for (const [item, count] of Object.entries(want)) for (let pass = 0; pass < 4 && (game.bag[item] || 0) < count; pass++) { const { wild } = COUNTRIES.find(land => land.fine.id === item); if (!go(wild)) break;
    for (const crop of entities(game).filter(e => e.type === 'crop' && e.item === item && canPick(game, e))) { const spot = stand(crop, flood()); if (spot) use(crop); if (game.ui) talk(); if ((game.bag[item] || 0) >= count) break; } if ((game.bag[item] || 0) < count) game.steps += REGROWTH; }
  for (const one of MASTERPIECES) if (go(one.region + '.town')) service();
  say(`   chefs-d'oeuvre : ${MASTERPIECES.filter(one => game.bag[one.item]).length} sur 4, en ${Math.round(minutes() - since)} min`);
}
// The land behind the first beach opens once the beach itself is told. The floors of the Court then take turns
// with its countries, level for level, as a traveller who takes everything would.
const ORDER = { mimic: 82.5 };
const NAMELESS = STORIES.map(quest => quest.split('.')[0]);
const units = [
  { id: 'valombre', from: 1, to: 10, towns: ['village'], wilds: ['forest', 'abbey'] },
  ...ALL_REGIONS.map(r => ({ id: r.id, ...regionBand(r.rank), region: r, towns: [r.id + '.town', ...(WORLD[r.id + '.hamlet'] ? [r.id + '.hamlet'] : [])], wilds: [r.id + '.wild', r.id + '.lair', ...(WORLD[r.id + '.lair2'] ? [r.id + '.lair2'] : [])], rift: r.id })),
  ...Object.keys(WORLD).filter(id => /^isle\./.test(id)).map(id => { const [from, to] = WORLD[id].levels.split(' à ').map(Number); return { id, from, to, towns: [], wilds: [id] }; }),
  ...Array.from({ length: 24 }, (_, i) => ({ id: 'court.h' + (i + 1), from: 79 + i * 5, to: 84 + i * 5, towns: [], wilds: ['court.h' + (i + 1)] })),
  // The two weddings: their road goes through the towns; the meadow comes last, by the Crossroads.
  { id: 'noce', from: 36, to: 37, towns: ['crossroads'], wilds: ['noce.pre'] },
  { id: 'large', from: 82, to: 83, towns: [], wilds: ['turtle', 'atoll', 'ice', 'wrecks', 'tree', 'furnace', 'cursed'].map(id => 'isle.' + id).concat('large.greve') },
  { id: 'confins', from: 54, to: 55, towns: ['outlands'], wilds: ['confins.scene'] },
  { id: 'court.well', from: 199, to: 200, towns: [], wilds: ['court.well'] },
  // "Onze bougies de retard": something from each of the fifteen countries, a creature in a hamlet, then the meadow.
  { id: 'fete', from: 199, to: 200, towns: NAMELESS.flatMap(id => [id + '.town', id + '.hamlet']), wilds: ['seuil.hamlet', 'fete.pre'] },
  // The act of the Registry: the well, the three who saw him pass, the Crossroads, the road below, the small bed.
  { id: 'act', from: 200, to: 201, towns: ['village', 'moor.town', 'reef.town', 'hour.town', 'crossroads'], wilds: ['in-village-maison', 'act.road'] },
].sort((a, b) => (ORDER[a.id] || a.from) - (ORDER[b.id] || b.from));
const unfinished = unit => unit.id === 'valombre' ? !game.flags.ending : (unit.region && !game.campaign.completed.includes(unit.id + '.main')) || errandsLeft(unit.id + '.').some(q => !STORY || STORY_IDS.has(q.id));
// What is still asked, to say why the story alone stopped there.
const unmet = unit => [
  ...(unit.region && !game.campaign.completed.includes(unit.id + '.main') ? questStatus(game, QUESTS[unit.id + '.main']).requirements.filter(r => !r[1]).map(r => r[0]) : []),
  ...(unit.id === 'valombre' && !game.flags.ending ? ['le feu de Mira'] : []),
  ...ALL_ERRANDS.filter(q => STORY_IDS.has(q.id) && (/^(large|fete)\./.test(q.id) ? q.id : q.town).startsWith(unit.id + '.') && !game.townQuests.completed.includes(q.id)).map(q => q.id + (game.townQuests.accepted.includes(q.id) ? ' [' + townQuestStatus(game, q).requirements.filter(r => !r[1]).map(r => r[0]).join(' ; ') + ']' : questOpen(game, q) ? ' (jamais prise)' : ' (fermee)'))
].slice(0, 3).join(' / ');
function passes(unit) {
  for (let pass = 0, was = ''; pass < 20; pass++) {
    const now = JSON.stringify([game.defeated.length, game.looted.length, game.townQuests.completed.length, game.campaign.completed.length, game.townQuests.accepted.length, game.townQuests.events?.length, forced.size, game.campaign.discoveries.length]); if (now === was) break; was = now;
    towns(unit.towns); if (pass === 1 && unit.rift && errandsLeft(unit.id + '.').some(q => q.needs.some(n => String(n.event).startsWith('rift')))) delve(unit.rift);
    if (COLLECTS && pass === 1 && unit.rift && leftIn(unit.id) && !game.bag[leftIn(unit.id).id]) delve(unit.rift);
    for (const wild of unit.wilds) for (let again = 0; again < 3; again++) { if (!waits(wild) || !go(wild)) break; if (/^(act|isle|large|fete)/.test(unit.id)) { if (unit.id !== 'act') { service(); grant(); } read(); } const how = clear(unit.to + 3); if (game.area === wild) service(); if (!how) break; }
    if (unit.towns.length) towns(unit.towns);
    if (unit.id === 'veil' && !game.defeated.includes('last-king')) { go('citadel'); current = 'citadel'; clear(99); seen.delete('world-ending'); clear(99); current = unit.id; if (!game.campaign.finale) trouble('épilogue non joue'); }
  }
}
// SAVE=file writes the state before a unit; LOAD=file starts from it.
import { readFileSync, writeFileSync } from 'node:fs';
import { encode, decode } from '../../src/save.mjs';
if (process.env.LOAD) { closeAll(); const kept = JSON.parse(readFileSync(process.env.LOAD, 'utf8')); Object.assign(game, decode(kept.save).game); Object.assign(clock, kept.clock); kept.seen.forEach(id => seen.add(id)); units.splice(0, units.findIndex(u => u.id === kept.next)); }
let mark = minutes();
closeAll();
for (const unit of units) {
  // The story never goes down to the Court, nor to the three great quests that open nothing.
  if (STORY && /^(court\.|isle\.|noce|confins|act)/.test(unit.id)) continue;
  current = unit.id;
  // Several places, separated by commas: one file each, named after the place.
  const spots = (process.env.AT || 'isle.cursed').split(',');
  if (process.env.SAVE && spots.includes(unit.id)) { closeAll(); writeFileSync(spots.length > 1 ? process.env.SAVE.replace(/\.json$/, `-${unit.id}.json`) : process.env.SAVE, JSON.stringify({ save: encode(game), clock, seen: [...seen], next: unit.id })); say('état garde avant ' + unit.id); if (unit.id === spots.at(-1)) break; }
  const enter = game.player.level, gold = game.player.gold;
  // Level too low for what comes: the depths of the best known region.
  let runs = 0; const rifts = units.filter(u => u.rift && u.to <= game.player.level + 3 && game.visited.includes(u.rift + '.town'));
  while (!STORY && game.campaign.finale && game.player.level < unit.from && game.player.level >= 40 && runs < 14) { runs++; if (!descend()) runs++; }
  while (!STORY && !game.campaign.finale && game.player.level < unit.from - 1 && rifts.length && runs < 30) { runs++; if (!delve(rifts.at(-1).rift)) runs += 2; }
  passes(unit);
  // Stuck on the story: does what a beaten player does, a little first, then more.
  if (STORY && unfinished(unit)) {
    const had = game.player.level, why = unmet(unit);
    for (exploring = 1; exploring <= 2 && unfinished(unit); exploring++) { passes(unit); for (let more = 0; exploring === 2 && more < 6 && unit.rift && unfinished(unit) && game.player.level < unit.to; more++) { delve(unit.rift); passes(unit); } }
    const depth = exploring - 1, lost = record.filter(f => f.unit === unit.id && !f.won).map(f => f.name); exploring = 0;
    stuck.push(`${unit.id} : niveau ${had} -> ${game.player.level}, ${depth === 1 ? 'combats et coffres alentour' : 'quêtes secondaires'}${lost.length ? ', battu par ' + [...new Set(lost)].join(', ') : ', sans défaite'}${unfinished(unit) ? ' (toujours pas fini)' : ''} -- manquait : ${why}`);
  }
  if (COLLECTS && TRADING && unit.id === 'rebours') masterpieces();
  // The braziers of the Crossroads and of the Relay, for what has just been put right.
  for (const hub of STORY ? [] : ['crossroads', 'outlands']) if (game.visited.includes(hub) && (WORLD[hub].crew || []).some(e => e.type === 'roadfire' && fireReady(game, e.region)) && go(hub)) clear(-1);
  const left = errandsLeft(unit.id === 'valombre' ? 'village' : unit.id + '.').map(q => q.id + (game.townQuests.accepted.includes(q.id) ? ' [' + townQuestStatus(game, q).requirements.filter(r => !r[1]).map(r => r[0]).join(' ; ') + ']' : questOpen(game, q) ? ' (jamais prise)' : ' (fermee)'));
  const main = unit.region && !game.campaign.completed.includes(unit.id + '.main') ? ' HISTOIRE NON FINIE ' + questStatus(game, QUESTS[unit.id + '.main']).requirements.filter(r => !r[1]).map(r => r[0]).join(' ; ') : '';
  const t = minutes(); say(`${unit.id.padEnd(12)} conseil ${unit.from}-${unit.to}  joue ${enter}${runs ? ' (+' + runs + ' exp.)' : ''} -> ${game.player.level}  ${Math.round(t - mark)} min (total ${(t / 60).toFixed(1)} h)  or ${gold} -> ${game.player.gold}${COLLECTS ? '  metiers ' + TRADES.map(t => tradeLevel(game, t.id)).join('/') : ''}${main}${left.length ? '\n     quêtes restantes : ' + left.join(', ') : ''}`); mark = t;
  try { validateState(snapshot(game)); } catch (error) { say('   SAUVEGARDE REFUSEE : ' + error.message + ' (' + game.area + ' ' + game.x + ',' + game.y + ')'); process.exit(1); }
  if (UNTIL === unit.id) break;
}
after();
// A last round for what was left half done (a letter delivered far away, to be told to whoever sent it), then the count.
if (!UNTIL && !process.env.SAVE) {
  const open = () => ALL_ERRANDS.filter(q => !game.townQuests.completed.includes(q.id) && inStory(q));
  for (let pass = 0, was = -1; pass < 4 && was !== open().length; pass++) { was = open().length; towns([...new Set(open().filter(q => game.townQuests.accepted.includes(q.id)).map(q => q.town))]); }
  const all = ALL_ERRANDS.filter(inStory).length;
  say(`quêtes finies : ${all - open().length} sur ${all}` + open().map(q => '\n   ' + q.id + (game.townQuests.accepted.includes(q.id) ? ' [' + townQuestStatus(game, q).requirements.filter(r => !r[1]).map(r => r[0]).join(' ; ') + ']' : questOpen(game, q) ? ' (jamais prise)' : ' (fermee)')).join(''));
}
// Country by country: the level one arrives with against the advised one, and how the hard fights went.
const half = list => list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : '-';
say('\nCombats forts (pays : conseil, niveau en arrivant, combats, vie restante médiane et la plus basse, tours médians, défaites)');
for (const id of [...new Set(record.map(f => f.unit))]) { const own = record.filter(f => f.unit === id), unit = units.find(u => u.id === id), won = own.filter(f => f.won);
  say(`  ${id.padEnd(12)} ${unit ? String(unit.from).padStart(3) : '  -'} ${String(own[0].level).padStart(4)} ${String(own.length).padStart(3)} ${String(half(won.map(f => f.left))).padStart(4)} % ${String(won.length ? Math.min(...won.map(f => f.left)) : '-').padStart(3)} % ${String(half(own.map(f => f.turns))).padStart(3)} ${String(own.length - won.length).padStart(2)}`); }
const won = record.filter(f => f.won);
say(`Total : ${record.length} combats forts, ${record.length - won.length} défaites, vie restante médiane ${half(won.map(f => f.left))} %, sous 35 % : ${won.filter(f => f.left < 35).length}, niveau au-dessus de l'adversaire (médiane) ${half(record.map(f => f.level - f.foe))}`);
if (STORY) say('Bloqué par la seule histoire (' + stuck.length + ') :\n  ' + (stuck.join('\n  ') || 'jamais'));
if (process.env.RECORD) writeFileSync(process.env.RECORD, JSON.stringify({ record, stuck, level: game.player.level, hours: minutes() / 60 }));
// KEEP=file.json : the game as it stands at the end, ready for whatever is written next.
if (process.env.KEEP) { closeAll(); writeFileSync(process.env.KEEP, JSON.stringify({ save: encode(game), clock, seen: [...seen], next: null })); }
say(`${process.env.WAY ? PATH_BY_ID[process.env.WAY].name + ' ' : ''}fin : niveau ${game.player.level}, ${(minutes() / 60).toFixed(1)} h estimees, ${clock.fights} combats, ${clock.turns} tours, exploits ${game.deeds.length}, metiers ${TRADES.map(t => tradeLevel(game, t.id)).join('/')}, ${game.steps} pas, soirs d'avant ${game.looted.filter(id => /^court\.s\d+\.laisse$/.test(id)).length}, fin "${game.saga.ending}", ${descents} descentes, rayon ${game.reserve.best}, objets ${game.reserve.found.length}`);
say('Ennuis (' + troubles.length + ') :\n' + troubles.filter(t => !/hors d atteinte : /.test(t) || process.env.ALL).slice(0, 60).join('\n'));
if (process.env.RHYTHM) {
  const hours = Math.ceil(minutes() / 60), kinds = [...new Set(beats.map(b => b.kind))];
  say('\nheure  ' + kinds.map(k => k.slice(0, 9).padStart(10)).join('') + '     total');
  for (let hour = 0; hour < hours; hour++) { const own = beats.filter(b => b.t >= hour * 60 && b.t < (hour + 1) * 60); say(String(hour + 1).padStart(5) + '  ' + kinds.map(k => String(own.filter(b => b.kind === k).length).padStart(10)).join('') + String(own.length).padStart(10)); }
  for (const [title, list] of [['toutes nouveautes', beats], ['hors niveaux et objets rendus', beats.filter(b => !['niveau', 'objet'].includes(b.kind))]]) {
    const gaps = list.slice(1).map((b, i) => ({ wait: b.t - list[i].t, from: list[i], to: b })).sort((a, b) => b.wait - a.wait);
    say(`\nAttentes, ${title} : moyenne ${(gaps.reduce((s, g) => s + g.wait, 0) / gaps.length).toFixed(1)} min, au-dessus de 6 min : ${gaps.filter(g => g.wait > 6).length}`);
    for (const g of gaps.slice(0, 14)) say(`  ${g.wait.toFixed(1)} min avant ${g.to.kind} (niv ${g.to.level}, ${g.from.area} -> ${g.to.area}, heure ${(g.to.t / 60).toFixed(1)}) : marche ${Math.round((g.to.c.walk - g.from.c.walk) / WALK_SPEED / 60)} min, combats ${g.to.c.fights - g.from.c.fights}, dialogues ${g.to.c.talks - g.from.c.talks}`);
  }
}
