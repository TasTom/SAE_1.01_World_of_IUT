import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, interact, choose, equip, combatAction, combatEnemy, stats, perks, powerOf, healingOf, isWorn, foePlan, techniqueCost, techniqueRest, sparkCost } from '../src/engine.mjs';
import { PIECES } from '../src/trades.mjs';
import { TRINKETS, TRAITS, DEPTHS, RINGS_MAX, TEMPER_COST, traitLines, forgedPower, soldIn, leftIn, inChest } from '../src/gear.mjs';
import { TOWN_QUEST_BY_ID } from '../src/town-quests.mjs';
import { TECHNIQUE_BY_ID } from '../src/techniques.mjs';
import { WORLD, ITEMS, ENEMIES, ALL_ENTITIES, ALL_REGIONS, areaFor as expeditionOf } from '../src/world.mjs';
import { encode, decode } from '../src/save.mjs';

const ids = Object.keys(TRINKETS), prizes = Object.keys(ITEMS).filter(id => /\.lair2?\.prize$/.test(id));
const load = text => { const read = decode(text); return read.state || read.game || read; };
function hero(worn = [], change = () => {}) {
  const game = createGame(); closeDialog(game);
  Object.assign(game.player, { level: 40, skills: { blade: 100, ember: 100, guard: 50 } });
  for (const id of worn) { game.bag[id] = 1; equip(game, id); }
  change(game);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  return game;
}
// The same traveller before a keeper that is about to do `plan`.
function facing(plan, worn = [], change = () => {}) {
  const enemyId = Object.keys(ENEMIES).find(id => ENEMIES[id].boss && !ENEMIES[id].rage && ENEMIES[id].pattern?.includes(plan) && ENEMIES[id].hp > 700);
  assert.ok(enemyId, plan);
  const game = hero(worn);
  game.ui = { kind: 'combat', entityId: 'veil.keep.foe', enemyId, affix: null, hp: Math.floor(ENEMIES[enemyId].hp * 0.9), turn: ENEMIES[enemyId].pattern.indexOf(plan) + 1, title: 'Essai', art: 'sentinel', scale: 0, rest: {},
    burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: perks(game).wall || 0, might: 0, aim: 0, sight: 0, struck: false, poised: false, spared: false, text: [] };
  change(game);
  assert.equal(foePlan(game), plan);
  return game;
}
const beside = (area, id, change = () => {}) => {
  const e = WORLD[area].entities.find(x => x.id === id), game = createGame(); closeDialog(game);
  Object.assign(game, { area, x: e.x, y: e.y }); change(game); return game;
};

test('every find is well formed, told in full, and can really be found', () => {
  assert.equal(new Set(ids.map(id => TRINKETS[id].name)).size, ids.length);
  for (const t of Object.values(TRINKETS)) {
    assert.ok(['ring', 'charm'].includes(t.kind), t.id);
    assert.match(t.name + t.text + traitLines(t.trait).join(), /^[ -~À-ÿŒœ]+$/, t.id);
    assert.ok(Object.keys(t.trait).length && Object.keys(t.trait).every(key => TRAITS[key]), t.id);
    const { chest, market, depths, delve, craft, errand } = t.from;
    if (chest) assert.equal(ALL_ENTITIES.find(e => e.id === chest)?.loot[t.id], 1, t.id);
    else if (market) assert.ok(ITEMS[t.id].price > 0 && soldIn(market) === t);
    else if (delve) assert.equal(leftIn(delve), t);
    else if (errand) assert.ok(TOWN_QUEST_BY_ID[errand].options.every(option => option.reward.item === t.id), t.id);
    else if (craft) assert.equal(PIECES[t.id].region, craft);
    else assert.ok(depths && DEPTHS.includes(t.id));
  }
  assert.equal(Object.keys(inChest).length + ALL_REGIONS.filter(r => soldIn(r.id)).length + ALL_REGIONS.filter(r => leftIn(r.id)).length + DEPTHS.length + ids.filter(id => TRINKETS[id].from.craft || TRINKETS[id].from.errand).length, ids.length);
});

test('every dungeon prize has a trait of its own', () => {
  assert.equal(prizes.length, ALL_REGIONS.length + 18, 'Eighteen regions have two dungeons');
  for (const id of prizes) assert.ok(Object.keys(ITEMS[id].trait).length && Object.keys(ITEMS[id].trait).every(key => TRAITS[key]), id);
});

test('two rings and one charm; a third ring replaces the first, asking again takes it off', () => {
  const game = hero(['ronce', 'mineur', 'oeuf', 'jumeau']);
  assert.equal(game.worn.rings.length, RINGS_MAX);
  assert.deepEqual(game.worn, { rings: ['mineur', 'jumeau'], charm: 'oeuf' });
  equip(game, 'grelot'); assert.equal(game.worn.charm, 'oeuf', 'Not owned');
  equip(game, 'jumeau'); assert.deepEqual(game.worn.rings, ['mineur']);
  equip(game, 'oeuf'); assert.equal(game.worn.charm, null);
});

test('taking off what gives life never leaves more life than allowed', () => {
  const game = hero(['oeuf']);
  assert.ok(stats(game).maxHp > stats(hero()).maxHp);
  equip(game, 'oeuf');
  assert.equal(game.player.hp, stats(game).maxHp);
});

test('a find in a chest is told and worn at once, unless it takes something away', () => {
  for (const [chest, id] of Object.entries(inChest)) {
    const area = Object.values(WORLD).find(a => a.entities.some(e => e.id === chest));
    const game = beside(area.id, chest);
    assert.equal(interact(game), true, chest);
    assert.equal(game.bag[id], 1);
    assert.ok(game.ui.text.join(' ').includes(traitLines(ITEMS[id].trait)[0]), chest);
    assert.equal(isWorn(game, id), Object.values(ITEMS[id].trait).every(v => v > 0), chest);
  }
});

test('a market sells its find once', () => {
  for (const region of ALL_REGIONS.filter(r => soldIn(r.id))) {
    const { id } = soldIn(region.id), market = WORLD[region.id + '.town'].entities.find(e => e.type === 'market');
    const game = beside(region.id + '.town', market.id, g => { g.player.gold = ITEMS[id].price; });
    interact(game);
    const at = () => game.ui.choices.findIndex(c => c.item === id);
    assert.equal(choose(game, at()), true, id);
    assert.ok(game.bag[id] === 1 && game.player.gold === 0);
    closeDialog(game); interact(game);
    assert.equal(at(), -1);
  }
});

test('the end of each expedition gives a find not owned yet, until none is left', () => {
  const game = createGame(); closeDialog(game);
  for (let run = 1; run <= DEPTHS.length + 1; run++) {
    game.campaign.expedition = { region: 'fen', seed: run * 7919, run, completed: run - 1, rewarded: false, defeated: [1, 2, 3].flatMap(d => [1, 2, 3, 4, 5].map(i => `rift-${d}.enemy${i}`)), looted: [] };
    game.area = 'rift-3'; game.ui = null;
    const { entities } = expeditionOf(game), stairs = entities.find(e => e.type === 'rift-stairs');
    Object.assign(game, { x: stairs.x, y: stairs.y });
    interact(game);
    assert.equal(DEPTHS.filter(id => game.bag[id]).length, Math.min(run, DEPTHS.length));
    assert.equal(game.area, 'fen.town');
  }
});

test('a workshop brings a rare arm up to its own strength, and the trait stays', () => {
  const workshop = WORLD['gold.town'].entities.find(e => e.type === 'workshop');
  const game = beside('gold.town', workshop.id, g => { g.bag['peaks.lair.prize'] = 1; equip(g, 'peaks.lair.prize'); });
  const before = powerOf(game, 'peaks.lair.prize'), rank = ALL_REGIONS.find(r => r.id === 'gold').rank;
  interact(game);
  const at = () => game.ui.choices.findIndex(c => c.action === 'temper');
  assert.equal(choose(game, at()), false, 'Too poor'); assert.equal(powerOf(game, 'peaks.lair.prize'), before);
  game.player.gold = 1000; game.bag['gold.material'] = TEMPER_COST;
  assert.equal(choose(game, at()), true);
  assert.equal(powerOf(game, 'peaks.lair.prize'), forgedPower('weapon', rank));
  assert.equal(game.bag['gold.material'], 0); assert.equal(at(), -1);
  assert.ok(perks(game).finish > 0);
  assert.equal(forgedPower('weapon', rank), ITEMS['gold.weapon'].power); assert.equal(forgedPower('armor', rank), ITEMS['gold.armor'].power);
});

test('jewels change the blows they speak of', () => {
  const hit = (worn, action = 'attack', plan = 'attack', change) => { const g = facing(plan, worn, change), hp = g.ui.hp; combatAction(g, action); return { g, dealt: hp - g.ui.hp }; };
  const bare = hit([]);
  assert.ok(hit(['cachet']).dealt > bare.dealt * 1.3, 'opener');
  const second = worn => { const g = facing('attack', worn, x => { x.ui.struck = true; }), hp = g.ui.hp; combatAction(g, 'attack'); return hp - g.ui.hp; };
  assert.equal(second(['cachet']), second([]), 'The opener serves once');
  assert.ok(hit(['boucle'], 'attack', 'attack', g => { g.ui.hp = Math.floor(combatEnemy(g).hp * 0.25); }).dealt > bare.dealt, 'finish');
  assert.ok(hit(['chaine'], 'attack', 'attack', g => { g.ui.poised = true; }).dealt > bare.dealt, 'patience');
  assert.ok(hit(['mousse'], 'attack', 'attack', g => { g.ui.spores = 3; g.ui.weaken = 3; }).dealt > hit([], 'attack', 'attack', g => { g.ui.spores = 3; g.ui.weaken = 3; }).dealt, 'woe');
  assert.ok(hit(['ronce']).dealt > bare.dealt, 'thorns');
  assert.ok(hit(['medaille']).g.player.hp > bare.g.player.hp, 'wall');
  assert.ok(hit(['grelot'], 'attack', 'heavy').g.player.hp > hit([], 'attack', 'heavy').g.player.hp, 'calm');
  assert.ok(hit(['miel']).g.player.hp > bare.g.player.hp, 'regen');
  assert.ok(hit(['fondeur'], 'magic').dealt > hit([], 'magic').dealt, 'burn');
  assert.ok(!(hit(['filtre'], 'attack', 'venom').g.ui.poison > 0) && hit([], 'attack', 'venom').g.ui.poison > 0, 'pure');
  assert.ok(!(hit(['mitaine'], 'attack', 'sunder').g.ui.sunder > 0) && hit([], 'attack', 'sunder').g.ui.sunder > 0, 'firm');
});

test('the seed saves a life once per fight', () => {
  const game = facing('attack', ['graine'], g => { g.player.hp = 1; });
  combatAction(game, 'guard');
  assert.ok(game.ui?.kind === 'combat' && game.player.hp === 1);
  combatAction(game, 'guard');
  assert.notEqual(game.ui?.kind, 'combat', 'Not twice');
});

test('flasks, techniques, gold and materials follow what is worn', () => {
  const bare = hero();
  assert.ok(healingOf(hero(['etain']), 'tonic') > healingOf(bare, 'tonic'));
  const t = TECHNIQUE_BY_ID.reflet;
  assert.ok(techniqueCost(hero(['pecheur']), t) < techniqueCost(bare, t));
  assert.equal(techniqueRest(hero(['montre']), t), techniqueRest(bare, t) - 1);
  assert.equal(sparkCost(hero(['vide'])), sparkCost(bare), 'A jewel never changes the price of a spark');
  const spoils = worn => { const g = facing('attack', worn, x => { x.ui.hp = 1; x.ui.enemyId = 'veil.boss'; x.ui.turn = ENEMIES['veil.boss'].pattern.indexOf('attack') + 1; }), gold = g.player.gold; combatAction(g, 'attack'); return [g.player.gold - gold, g.bag['veil.material']]; };
  const [gold, material] = spoils([]);
  assert.ok(spoils(['usurier'])[0] > gold); assert.equal(spoils(['mineur'])[1], material + 1);
});

test('what is worn survives a save; an old save gets what waited in its opened chests', () => {
  const game = hero(['ronce', 'oeuf'], g => { g.bag['peaks.lair.prize'] = 1; equip(g, 'peaks.lair.prize'); g.tempers = { 'peaks.lair.prize': 9 }; });
  const back = load(encode(game));
  assert.deepEqual([back.worn, back.tempers], [game.worn, game.tempers]);
  assert.equal(stats(back).maxHp, stats(game).maxHp);

  const old = structuredClone(createGame()); old.ui = null; delete old.worn; delete old.tempers; old.looted = ['fen.lair.coffre-oeufs'];
  const kept = load(encode(old));
  assert.equal(kept.bag.oeuf, 1); assert.deepEqual(kept.worn, { rings: [], charm: null });

  for (const change of [g => { g.worn.rings = ['ronce', 'ronce']; }, g => { g.worn.charm = 'ronce'; }, g => { g.worn.charm = 'grelot'; }, g => { g.tempers = { rustblade: 4 }; }, g => { g.tempers = { 'peaks.lair.prize': 99 }; }, g => { g.worn = null; }]) {
    const forged = structuredClone(game); change(forged);
    assert.throws(() => decode(encode(forged)), String(change));
  }
});

test('every trinket still to be found can say where it waits: the bag lists them all', async () => {
  const { TALES } = await import('../src/town-quests.mjs'), { REGION_BY_ID } = await import('../src/world.mjs'), { PIECES } = await import('../src/trades.mjs');
  for (const { id, from } of Object.values(TRINKETS)) {
    const place = from.errand || (typeof from.delve === 'string' ? from.delve : null); if (!place) continue;
    const at = place.split('.')[0]; assert.ok(REGION_BY_ID[at]?.name || from.errand && TALES[at]?.name, id + ' : ' + place);
    if (from.errand) assert.ok(TALES[at].steps.some(step => step.id === from.errand), id + ' : ' + from.errand);
  }
  for (const [id, piece] of Object.entries(PIECES)) assert.ok(REGION_BY_ID[piece.region]?.town, id);
});
