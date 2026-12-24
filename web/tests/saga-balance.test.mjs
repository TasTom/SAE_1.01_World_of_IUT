import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, ITEMS } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, combatAction, stats } from '../src/engine.mjs';
import { HALLS, hallRank } from '../src/court.mjs';
import { encode, decode } from '../src/save.mjs';
import { DEEDS, TITLES, claimDeeds, deedProgress, nextTitle, renown, titleOf } from '../src/deeds.mjs';

function facing(area, id, level, rank) {
  const game = createGame(); closeDialog(game);
  Object.assign(game.player, { level, weapon: 'court.blade', armor: 'court.coat' });
  Object.assign(game.bag, { 'court.blade': 1, 'court.coat': 1 }); game.tempers = { 'court.blade': rank, 'court.coat': rank };
  const e = WORLD[area].entities.find(x => x.id === id);
  Object.assign(game, { area, x: e.x, y: e.y + 1 }); game.visited.push(area);
  game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
  interact(game); if (game.ui?.kind !== 'combat') choose(game, 0);
  assert.equal(game.ui?.kind, 'combat');
  return game;
}

test('falling together with a foe leaves the traveller alive, and the save valid', () => {
  const game = facing('court.well', 'kovak', 200, hallRank(24));
  game.ui.hp = 1; game.ui.burn = 4; game.player.hp = 1; game.player.skills.guard = 0;
  combatAction(game, 'guard');
  assert.ok(game.defeated.includes('kovak'));
  assert.ok(game.player.hp >= 1);
  assert.doesNotThrow(() => decode(encode(game)));
});

test('the keepers of the Court last a fair number of blows and never kill in two', () => {
  HALLS.forEach((_, i) => {
    const n = i + 1, foe = ENEMIES[`court.h${n}.boss`], game = facing('court.well', 'kovak', 79 + i * 5 + 3, hallRank(n)), s = stats(game);
    const blows = foe.hp / Math.max(1, Math.max(s.attack - foe.armor, s.magic - foe.ward)), hits = s.maxHp / Math.max(1, foe.attack - s.armor);
    assert.ok(blows > 6 && blows < 24, `salle ${n} : ${blows.toFixed(1)} coups`);
    assert.ok(hits > 3, `salle ${n} : ${hits.toFixed(1)} coups encaisses`);
  });
});

test('deeds are kept once reached, and renown only climbs through the titles', () => {
  const game = createGame();
  assert.equal(new Set(DEEDS.map(d => d.id)).size, DEEDS.length);
  assert.equal(titleOf(game), TITLES[0]);
  game.player.level = 50; game.player.gold = 10000;
  const { fresh } = claimDeeds(game);
  assert.ok(fresh.length >= 4);
  const known = renown(game); game.player.gold = 0;
  assert.deepEqual(claimDeeds(game).fresh, []);
  assert.equal(renown(game), known);
  assert.ok(nextTitle(game).at > known);
  assert.ok(DEEDS.every(d => deedProgress(game, d) <= d.goal));
  assert.ok(TITLES.at(-1).at <= DEEDS.reduce((n, d) => n + d.renown, 0), 'le dernier titre doit etre atteignable');
});
