import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, expeditionFloor, areaFor } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, stats, combatAction, combatEnemy, lessonShare, topOf, perks, potionInfo } from '../src/engine.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { RULES, LOST_THINGS, GIFTS, SHELVES, shelved, shelfLevel, nextDescent, ruleOf, deepest, findLost } from '../src/reserve.mjs';
import { encode, decode, validateState } from '../src/save.mjs';
import { teachesAt } from '../src/progression.mjs';

function atWell(level = 60, gold = 100000) {
  const game = createGame(); closeDialog(game);
  // The end of the eight fires, as far as the well can tell.
  game.campaign.finale = true; Object.assign(game.player, { level, gold });
  game.visited.push(...ALL_REGIONS.slice(0, 6).map(r => r.id + '.wild'));
  Object.assign(game, { x: 26, y: 18 }); game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
  return game;
}
// The save checks the whole story behind `finale`, which this traveller never lived.
const kept = game => decode(encode({ ...game, campaign: { ...game.campaign, finale: false } })).game;
const pick = (game, test) => { const at = game.ui.choices.findIndex(test); assert.ok(at >= 0, 'choix absent'); return choose(game, at); };
function descend(game, porter = false) {
  Object.assign(game, { x: 26, y: 18 }); interact(game);
  pick(game, c => c.mode === 'look'); pick(game, c => c.mode === 'go' && !!c.porter === porter);
}

test('Tine waits for the end of the eight fires', () => {
  const game = atWell(); const there = g => entities(g).some(e => e.type === 'lostkeeper');
  assert.ok(there(game)); game.campaign.finale = false; assert.ok(!there(game));
});

test('a descent empties three floors, brings a lost thing home and opens the next shelf', () => {
  const game = atWell(); descend(game, true);
  const { deep, porter } = game.campaign.expedition, purse = game.player.gold;
  assert.equal(deep, 7); assert.equal(porter, true); assert.ok(purse < 100000);
  assert.equal(areaFor(game).deep, 60); assert.equal(lessonShare(game), 1);
  game.ui = null; const back = kept(game).campaign.expedition; assert.equal(back.deep, 7); assert.equal(back.porter, true);
  for (let depth = 1; depth <= 3; depth++) {
    const floor = expeditionFloor(game.campaign.expedition, depth), stairs = floor.entities.find(e => e.type === 'rift-stairs');
    assert.equal(game.area, 'rift-' + depth);
    Object.assign(game, { x: stairs.x, y: stairs.y });
    game.campaign.expedition.defeated.push(...floor.entities.filter(e => e.type === 'enemy').map(e => e.id));
    interact(game);
  }
  assert.equal(game.area, 'village'); assert.equal(game.reserve.best, 7); assert.equal(game.reserve.found.length, 2);
  assert.ok(game.player.gold > purse && game.ui.text.some(line => line.startsWith('Rapporté')));
  closeDialog(game); assert.equal(deepest(game), 8);
  assert.deepEqual(kept(game).reserve, game.reserve);
});

test('no gold, no Gaspard; no shelf beyond the open ones', () => {
  const game = atWell(60, 3); interact(game); pick(game, c => c.mode === 'look');
  assert.equal(pick(game, c => c.porter), false); assert.equal(game.area, 'village'); assert.equal(game.player.gold, 3);
  game.ui.choices = [{ label: 'x', action: 'reserve', mode: 'go', shelf: 20 }]; assert.equal(choose(game, 0), false);
});

test('every shelf is dressed for its level, whatever its rule', () => {
  const game = atWell(); const rules = new Set();
  for (let shelf = 1; shelf <= SHELVES; shelf++) for (let run = 0; run < 4; run++) {
    game.campaign.expedition.run = run * 13 + shelf;
    const descent = nextDescent(game, shelf), rule = ruleOf(descent); rules.add(rule.id);
    for (let depth = 1; depth <= 3; depth++) {
      const floor = expeditionFloor(descent, depth), foes = floor.entities.filter(e => e.type === 'enemy'); assert.equal(foes.length, 5);
      // The scene needs to know which cells a piece covers.
      assert.ok(floor.flora.length > 3 && floor.flora.every(piece => piece.cells.length && piece.cells.every(([x, y]) => floor.blocked[y][x])));
      for (const foe of foes) {
        assert.ok(foe.minor.level >= shelfLevel(shelf) && foe.minor.level <= shelfLevel(shelf) + 3);
        for (const key of ['hp', 'attack', 'armor']) assert.ok(foe.minor.sized[key] > 0 && Number.isInteger(foe.minor.sized[key]), key);
      }
    }
  }
  assert.equal(rules.size, RULES.length, 'chaque regle doit sortir');
});

test('the last guardian fights with the strength of the shelf, not of its story', () => {
  const game = atWell(60); descend(game);
  const keeper = shelved(game.campaign.expedition, 3, 5), floor = expeditionFloor(game.campaign.expedition, 3), foe = floor.entities.find(e => e.id === 'rift-3.enemy5');
  Object.assign(game, { area: 'rift-3', x: foe.x, y: foe.y }); interact(game);
  assert.equal(game.ui.kind, 'combat');
  const enemy = combatEnemy(game); assert.ok(enemy.boss && enemy.hp === keeper.minor.sized.hp && !enemy.spoils && !enemy.fall);
  game.ui.hp = 1; combatAction(game, 'attack'); assert.equal(game.ui, null);
  assert.ok(game.log.some(line => line.includes(`+${keeper.minor.xp} expérience`)));
});

test('forty lost things, each found once, and gifts on the way', () => {
  const game = atWell(); const seen = new Set();
  for (let i = 0; i < 60; i++) for (const thing of findLost(game, i * 991, 1)) { assert.ok(!seen.has(thing.id)); seen.add(thing.id); }
  assert.equal(seen.size, LOST_THINGS.length); assert.equal(LOST_THINGS.length, GIFTS.at(-1).at);
  assert.ok(perks(game).regen > 0 && perks(game).hp > 0);
  assert.ok(LOST_THINGS.every(t => /^[ -~À-ÿŒœ]+$/.test(t.name + t.owner + t.home)));
  game.campaign.finale = false; const raw = JSON.parse(encode(game)).state;
  assert.doesNotThrow(() => validateState(raw));
  for (const reserve of [{ best: -1, found: [] }, { best: 1, found: ['perdu-99'] }, { best: 1, found: ['perdu-1', 'perdu-1'] }, null]) assert.throws(() => validateState({ ...raw, reserve }), /Réserve/);
  const { reserve: _old, ...before } = raw; assert.deepEqual(validateState(before).reserve, { best: 0, found: [] });
});

test('three flasks in a fight, not one more, and the next fight starts afresh', () => {
  const game = atWell(60); descend(game); game.bag.elixir = 50; const foe = areaFor(game).entities.find(e => e.id === 'rift-1.enemy1');
  Object.assign(game, { x: foe.x, y: foe.y }); interact(game); assert.equal(game.ui.kind, 'combat');
  for (let i = 0; i < 3; i++) { game.player.hp = Math.round(stats(game).maxHp / 2); assert.equal(combatAction(game, 'potion'), true); }
  game.player.hp = Math.round(stats(game).maxHp / 2);
  assert.equal(combatAction(game, 'potion'), false); assert.equal(game.bag.elixir, 47); assert.match(game.ui.text[0], /Trois fioles/);
  while (game.ui?.kind === 'combat') { game.ui.hp = 1; game.player.hp = 900; combatAction(game, 'attack'); } assert.equal(potionInfo(game).count, potionInfo(game).owned);
});

test('a place teaches in full to those it is made for, then less and less', () => {
  assert.equal(teachesAt(10, 13), 1); assert.equal(teachesAt(14, 13), 1);
  assert.ok(Math.abs(teachesAt(16, 13) - 0.6) < 1e-9); assert.equal(teachesAt(200, 13), 0.2);
  assert.equal(topOf(WORLD['fen.wild']), 13); assert.equal(topOf(WORLD['isle.ice']), 35); assert.equal(topOf(WORLD['court.h1']), 84); assert.equal(topOf(WORLD.forest), 10);
});
