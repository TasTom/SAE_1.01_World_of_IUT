import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, interact, choose, combatAction, glide, entities, perks, equip, powerOf } from '../src/engine.mjs';
import { WORLD, ITEMS, ENEMIES, walkable } from '../src/world.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { SET_OF, wholeSet } from '../src/sets.mjs';
import { forgedPower, leftIn } from '../src/gear.mjs';
import { priceAt } from '../src/region-balance.mjs';
import { snapshot, validateState } from '../src/save.mjs';
import { TRADES, TRADE_MAX, TRADE_XP_MAX, COUNTRIES, COUNTRY_BY_ID, CROPS, PIECES, MASTERPIECES, COMMON_SPOTS, FINE_SPOTS, REGROWTH, ORDER_COST, WORTH, levelFor, tradeStep, lessonOf, topAt, tradeLevel, needAt, pickOf, madeFor, orderPay, newTrades } from '../src/trades.mjs';

const xpAt = level => { let sum = 0; for (let i = 1; i < level; i++) sum += tradeStep(i); return sum; };
const hero = (change = () => {}) => { const game = createGame(); closeDialog(game); change(game); return game; };
const learned = (game, id, level) => { game.trades.xp[id] = xpAt(level); };
const at = (area, find) => { const e = [...WORLD[area].entities, ...(WORLD[area].crew || [])].find(find); return [e, game => Object.assign(game, { area, x: e.x, y: e.y, ui: null })]; };
const bench = (region, change) => { const [, stand] = at(region + '.town', e => e.type === 'workshop'), game = hero(change); stand(game); interact(game); pick(game, c => c.action === 'trade-bench'); return game; };
const pick = (game, find) => { const index = game.ui.choices.findIndex(find); assert.ok(index >= 0, 'no such choice'); return choose(game, index); };

test('six trades, a hundred levels each, and one gesture teaches two at most', () => {
  assert.equal(TRADES.length, 6); assert.equal(TRADES.filter(t => t.gather).length, 2);
  assert.equal(levelFor(0), 1); assert.equal(levelFor(TRADE_XP_MAX), TRADE_MAX);
  for (let level = 1; level <= TRADE_MAX; level++) { assert.equal(levelFor(xpAt(level)), level); if (level > 1) assert.equal(levelFor(xpAt(level) - 1), level - 1); }
  assert.equal(levelFor(lessonOf(0, 1e6, 18)), 3); assert.equal(lessonOf(TRADE_XP_MAX, 50, 18), 0); assert.equal(topAt(18), TRADE_MAX);
  for (const rank of [0, 1, 9, 17]) { assert.equal(levelFor(xpAt(topAt(rank)) - 1 + lessonOf(xpAt(topAt(rank)) - 1, 1e6, rank)), topAt(rank)); assert.equal(lessonOf(xpAt(topAt(rank)), 1e6, rank), 0, 'Then further'); assert.ok(topAt(rank) >= needAt(rank + 1), 'Enough for the next country'); }
  assert.equal(levelFor(TRADE_XP_MAX - 1 + lessonOf(TRADE_XP_MAX - 1, 500, 18)), TRADE_MAX);
});

test('something of each kind grows in every country, on open ground one can walk to', () => {
  assert.equal(COUNTRIES.length, ALL_REGIONS.length + 1); assert.equal(Object.keys(CROPS).length, COUNTRIES.length * (COMMON_SPOTS + FINE_SPOTS));
  for (const land of COUNTRIES) {
    const own = Object.values(CROPS).filter(c => c.land === land.id), others = [...WORLD[land.wild].entities, ...WORLD[land.wild].crew.filter(e => e.type !== 'crop')];
    assert.notEqual(land.trade, land.fine.trade, 'Both hands learn everywhere'); assert.equal(land.need, needAt(land.rank));
    assert.equal(new Set([ITEMS[land.material].name, ITEMS[land.fine.id].name, land.grows, land.fine.grows]).size, 4);
    for (const c of own) {
      assert.ok(walkable(land.wild, c.x, c.y), c.id); assert.ok(others.every(e => Math.abs(e.x - c.x) >= 4 || Math.abs(e.y - c.y) >= 4), c.id);
      assert.ok(own.every(o => o === c || Math.hypot(o.x - c.x, o.y - c.y) > 6), c.id); assert.match(c.name, /^[ -~À-ÿŒœ]+$/);
    }
  }
});

test('walking over a plant gathers it, and it is back after a long walk', () => {
  const [crop, stand] = at('forest', e => e.type === 'crop' && !e.fine), game = hero(); stand(game); game.x -= 1;
  for (let i = 0; i < 12 && !game.bag.moonleaf; i++) glide(game, 1, 0, 0.1);
  assert.equal(game.bag.moonleaf, pickOf(1, false)); assert.equal(game.trades.xp.cueillette, WORTH.common(0)); assert.equal(game.ui, null);
  assert.ok(!entities(game).some(e => e.id === crop.id)); assert.ok(!game.looted.includes(crop.id));
  game.steps += REGROWTH; assert.ok(entities(game).some(e => e.id === crop.id));
});

test('what is too fine for the hand is walked past, and told when asked', () => {
  const [crop, stand] = at('gold.wild', e => e.type === 'crop' && e.fine), game = hero(); stand(game); game.x -= 1;
  for (let i = 0; i < 12; i++) assert.equal(glide(game, 1, 0, 0.1).contact, null);
  stand(game); interact(game); assert.match(game.log.at(-1), new RegExp(`Mine ${crop.need}. Vous en êtes à 1`)); assert.ok(!game.bag['gold.fine']);
  learned(game, 'mine', crop.need); interact(game); assert.equal(game.bag['gold.fine'], pickOf(crop.need, true)); assert.equal(tradeLevel(game, 'mine') >= crop.need, true);
});

test('an order teaches its trade and never pays what its materials cost', () => {
  for (const land of COUNTRIES) for (const level of [1, 12, 40, 90, 200]) assert.ok(orderPay({ player: { level } }, land) < priceAt(12, level) * ORDER_COST, land.id + level);
  const game = bench('fen', g => { g.bag['fen.material'] = 4; }), gold = game.player.gold;
  assert.ok(pick(game, c => c.trade === 'couture')); assert.equal(game.bag['fen.material'], 1); assert.equal(game.player.gold, gold + orderPay(game, COUNTRY_BY_ID.fen)); assert.ok(tradeLevel(game, 'couture') > 1);
  assert.equal(pick(game, c => c.trade === 'forge'), false); assert.equal(game.trades.xp.forge, 0); assert.equal(game.bag['fen.material'], 1);
  const wise = bench('fen', g => { learned(g, 'couture', topAt(1)); }); assert.ok(!wise.ui.choices.some(c => c.trade === 'couture')); assert.match(wise.ui.text.join(' '), /plus rien à vous apprendre ici : Couture/);
});

test('every country lets its own jewel be made, once, by who knows how', () => {
  for (const { id, rank } of ALL_REGIONS) {
    const own = Object.values(PIECES).filter(p => p.region === id && !p.master); assert.equal(own.length, 1, id);
    const [piece] = own; assert.equal(SET_OF[piece.item].region, id); assert.equal(piece.need, needAt(rank)); if (leftIn(id)) assert.equal(leftIn(id).id, piece.item, 'The one that is hardest to find');
    const game = bench(id, g => { Object.assign(g.bag, piece.cost); g.player.gold = 5000; }), choice = c => c.item === piece.item;
    if (piece.need > 1) assert.equal(pick(game, choice), false);
    learned(game, 'bijou', piece.need); assert.ok(pick(game, choice), id); assert.equal(game.bag[piece.item], 1); assert.equal(game.player.gold, 5000 - madeFor(piece.gold, piece.need));
    assert.ok(Object.keys(piece.cost).every(item => !game.bag[item])); assert.ok(!game.ui.choices.some(choice), 'Made once'); assert.ok(game.ui.text.every(line => /^[ -~À-ÿŒœ]*$/.test(line)));
  }
});

test('the old recipes teach too, cost less to a practised hand, and an alchemist wastes nothing', () => {
  const [, stand] = at('peaks.town', e => e.type === 'workshop'), game = hero(g => { g.bag['peaks.material'] = 20; g.player.gold = 1000; learned(g, 'forge', 20); learned(g, 'alchimie', 70); });
  stand(game); interact(game); const label = game.ui.choices[0].label; assert.match(label, new RegExp(`/ ${madeFor(100, 20)} or`));
  assert.ok(choose(game, 0)); assert.equal(game.player.gold, 1000 - 90); assert.ok(game.trades.xp.forge > xpAt(20));
  pick(game, c => c.recipe === 'peaks.elixir'); assert.equal(game.bag.elixir, 3); assert.equal(game.trades.xp.alchimie, xpAt(70), 'Nothing more to learn here');
});

test('a master tempers one step beyond the country, and only a master', () => {
  const [, stand] = at('gold.town', e => e.type === 'workshop'), arm = 'peaks.lair.prize';
  const game = hero(g => { g.bag[arm] = 1; g.bag['gold.material'] = 8; g.bag['gold.fine'] = 2; g.player.gold = 5000; }); equip(game, arm); stand(game); interact(game);
  assert.ok(pick(game, c => c.action === 'temper' && c.item === arm)); assert.equal(powerOf(game, arm), forgedPower('weapon', 10));
  game.ui = null; interact(game); assert.ok(!game.ui.choices.some(c => c.action === 'temper'), 'Not for a beginner');
  learned(game, 'forge', needAt(10)); game.ui = null; interact(game); assert.match(game.ui.choices.find(c => c.action === 'temper').label, /Retrempe de maître/);
  assert.ok(pick(game, c => c.action === 'temper')); assert.equal(powerOf(game, arm), forgedPower('weapon', 11)); assert.equal(game.bag['gold.fine'], 0); assert.equal(game.bag['gold.material'], 0);
  game.ui = null; interact(game); assert.ok(!game.ui.choices.some(c => c.action === 'temper'), 'One step, not two'); game.ui = null; game.visited.push('gold.town'); assert.doesNotThrow(() => validateState(snapshot(game)));
});

test('four masterpieces ask something of each country, make a set, and a flask then costs no turn', () => {
  assert.equal(MASTERPIECES.length, 4); assert.deepEqual([...new Set(MASTERPIECES.flatMap(m => Object.keys(m.cost)))].sort(), COUNTRIES.map(c => c.fine.id).sort());
  const game = hero();
  for (const one of MASTERPIECES) {
    const [, stand] = at(one.region + '.town', e => e.type === 'workshop'); Object.assign(game.bag, one.cost); game.player.gold = one.gold; learned(game, one.trade, one.need);
    stand(game); interact(game); pick(game, c => c.action === 'trade-bench'); assert.ok(pick(game, c => c.item === one.item), one.item); assert.equal(game.player.gold, 0, 'Paid in full'); equip(game, one.item);
  }
  for (const one of MASTERPIECES) if (![game.player.weapon, game.player.armor, ...game.worn.rings, game.worn.charm].includes(one.item)) equip(game, one.item);
  assert.equal(wholeSet([game.player.weapon, game.player.armor, ...game.worn.rings, game.worn.charm]).id, 'oeuvre'); assert.equal(perks(game).brew, 1);
  const foe = WORLD['fen.wild'].entities.find(e => e.type === 'enemy' && !ENEMIES[e.enemy].boss); Object.assign(game, { area: 'fen.wild', x: foe.x, y: foe.y, ui: null }); interact(game); assert.equal(game.ui.kind, 'combat');
  game.bag.elixir = 5; game.player.hp = 1; const { turn } = game.ui, foes = game.ui.hp; assert.ok(combatAction(game, 'potion')); assert.equal(game.ui.turn, turn); assert.equal(game.ui.hp, foes); assert.ok(game.player.hp > 1); assert.equal(game.bag.elixir, 4);
  game.player.hp = 1; combatAction(game, 'potion'); game.player.hp = 1; combatAction(game, 'potion'); game.player.hp = 1; assert.equal(combatAction(game, 'potion'), false, 'Still three a fight');
});

test('Orren has a bench of his own, and Lys an order once her remedies are done', () => {
  const game = hero(g => { g.bag['valombre.fine'] = 3; g.bag.moonleaf = 3; }), [, smith] = at('village', e => e.type === 'smith'), [, lys] = at('village', e => e.type === 'healer');
  smith(game); interact(game); pick(game, c => c.action === 'trade-bench'); assert.deepEqual(game.ui.choices.map(c => c.trade), ['forge', 'couture', 'bijou']); pick(game, c => c.trade === 'bijou'); assert.equal(tradeLevel(game, 'bijou') > 1, true);
  lys(game); interact(game); assert.ok(!game.ui.choices.some(c => c.lys), 'Not before: the leaves are for the children');
  game.flags.herbsReturned = true; game.ui = null; interact(game); assert.ok(pick(game, c => c.lys)); assert.equal(game.bag.moonleaf, 0); assert.ok(tradeLevel(game, 'alchimie') > 1);
});

test('the trades survive a save, an old one starts from nothing, a forged one is refused', () => {
  const crop = Object.keys(CROPS)[0], game = hero(g => { learned(g, 'mine', 33); g.steps = 4000; g.trades.picked = { [crop]: 3900, [Object.keys(CROPS)[1]]: 10 }; });
  const back = validateState(snapshot(game)); assert.equal(tradeLevel(back, 'mine'), 33); assert.deepEqual(back.trades.picked, { [crop]: 3900 }, 'What has grown back is forgotten');
  const old = structuredClone(snapshot(game)); delete old.trades; assert.deepEqual(validateState(old).trades, newTrades());
  for (const change of [t => { t.xp.mine = -1; }, t => { t.xp.mine = TRADE_XP_MAX + 1; }, t => { t.xp.peche = 1; }, t => { delete t.xp.forge; }, t => { t.picked.nothing = 1; }, t => { t.picked[crop] = 4001; }, t => { t.picked = null; }]) {
    const raw = structuredClone(snapshot(game)); change(raw.trades); assert.throws(() => validateState(raw), /Métiers invalides/);
  }
});
