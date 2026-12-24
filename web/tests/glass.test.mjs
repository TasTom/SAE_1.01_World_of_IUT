import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { HALLS, hallRank } from '../src/court.mjs';
import { createGame, closeDialog, interact, choose, choosePath, combatAction, combatEnemy, stats, glassOf, plainBlow, crushLimit, techniqueState, foesOf, spendForMe } from '../src/engine.mjs';
import { glassLook } from '../src/gfx/actors.mjs';
import { HINTS } from '../src/hints.mjs';

function facing(area, id, level, { rank = 10, way = null } = {}) {
  const game = createGame(); closeDialog(game); game.player.level = level; if (way) { choosePath(game, way); spendForMe(game); }
  Object.assign(game.player, { weapon: 'court.blade', armor: 'court.coat' }); Object.assign(game.bag, { 'court.blade': 1, 'court.coat': 1 }); game.tempers = { 'court.blade': rank, 'court.coat': rank };
  const e = WORLD[area].entities.find(x => x.enemy === id); Object.assign(game, { area, x: e.x, y: e.y }); game.visited.push(area); game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
  interact(game); if (game.ui?.kind !== 'combat') choose(game, 0); assert.equal(game.ui?.kind, 'combat', id); return game;
}
const steady = game => { game.player.hp = 1e6; game.ui.rest = {}; };
// A gap found in the guard: the next blow is worth nine.
const great = game => { steady(game); game.ui.aim = 9; };

test('every keeper of the Court is under glass, and nobody else in the world', () => {
  const cased = Object.entries(ENEMIES).filter(([, e]) => e.glass).map(([id]) => id);
  assert.equal(cased.length, HALLS.length * 2 + 1); assert.ok(cased.every(id => id === 'kovak' || /^court\.h\d+\.(warden|boss)$/.test(id)));
  for (const id of cased) { const { share, panes } = ENEMIES[id].glass; assert.ok(share > 0.05 && share < 0.2 && panes >= 2, id); }
});

test('a small blow does not feel the glass, a great one is stopped, tells it, and cracks it', () => {
  const game = facing('court.h12', 'court.h12.boss', 145), glass = glassOf(game), { hp } = game.ui;
  assert.deepEqual([glass.left, glass.of], [3, 3]); assert.ok(glass.most >= crushLimit(game));
  const small = plainBlow(game, 'attack'); assert.ok(small < glass.most); steady(game); game.ui.might = 0; combatAction(game, 'attack'); assert.equal(game.ui.film.main[0], small); assert.equal(glassOf(game).left, 3);
  const strong = facing('court.h12', 'court.h12.boss', 145), full = strong.ui.hp; great(strong); assert.equal(plainBlow(strong, 'attack'), glassOf(strong).most, 'The button tells what will happen');
  const most = glassOf(strong).most; combatAction(strong, 'attack'); assert.equal(strong.ui.film.main[0], most); assert.match(strong.ui.text[0], new RegExp(`${most} dégâts.*Le verre arrête le reste, et se fend`));
  assert.equal(glassOf(strong).left, 2); assert.ok(full > hp * 0.5);
});

test('enough great blows break it, and it is put back once, half way', () => {
  const game = facing('court.h12', 'court.h12.warden', 145); game.ui.foes = undefined; const most = glassOf(game).most;
  great(game); combatAction(game, 'attack'); great(game); combatAction(game, 'attack'); assert.match(game.ui.text[0], /Le verre éclate/); assert.equal(glassOf(game), null); game.ui.aim = 9; assert.ok(plainBlow(game, 'attack') > most, 'Nothing stops the next one');
  const boss = facing('court.h12', 'court.h12.boss', 145); boss.ui.cracks = 2; boss.ui.hp = Math.round(combatEnemy(boss).hp / 2) + 1; great(boss); combatAction(boss, 'attack');
  assert.ok(boss.ui.enraged); assert.match(boss.ui.text.join(' '), /verre neuf/); assert.equal(glassOf(boss).left, 3);
  boss.ui.cracks = 3; steady(boss); boss.ui.target = 0; assert.equal(glassOf(boss), null);
});

test('wounds pass beneath, those it calls have none, and each keeps its own', () => {
  const game = facing('court.h12', 'court.h12.boss', 145); game.ui.burn = 5; const before = game.ui.hp, most = glassOf(game).most; great(game); combatAction(game, 'attack');
  assert.ok(before - game.ui.hp > most, 'The burn is not stopped');
  steady(game); game.ui.hp = Math.round(combatEnemy(game).hp / 2); combatAction(game, 'guard'); const foes = foesOf(game); assert.ok(foes.length > 1); assert.ok(foes[0].glass && foes.slice(1).every(foe => !foe.glass));
});

test('each way still beats a keeper by its spells, and what the buttons say is what is dealt', () => {
  for (const way of ['braisier', 'passeur', 'carrier', 'courlis', 'ronceur', 'horloger']) {
    const game = facing('court.h12', 'court.h12.boss', 145, { way, rank: hallRank(12) });
    for (const id of game.techniques.ready) { if (game.ui?.kind !== 'combat' || game.ui.foes) break; steady(game); game.player.mana = stats(game).maxMana; game.ui.cracks = 0; const { damage, blocked, t } = techniqueState(game, id); if (blocked || !damage || t.spends) continue; combatAction(game, 'tech:' + id); if (game.ui?.kind === 'combat') { assert.equal(game.ui.film.main[0], damage, id); } }
  }
});

test('the showcase is drawn around the keeper, with a crack for each great blow', () => {
  const look = { parts: [{ model: 'x', scale: 1 }], tall: 2 }, bars = left => glassLook({}, look, { left, of: 3 }).parts.length;
  assert.ok(bars(3) > 1 && bars(2) > bars(3) && bars(1) > bars(2)); assert.equal(look.parts.length, 1);
  assert.ok(HINTS.find(h => h.id === 'pane').when(facing('court.h12', 'court.h12.boss', 145)));
});
