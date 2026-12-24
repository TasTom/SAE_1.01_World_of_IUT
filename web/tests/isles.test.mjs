import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { lairFaults } from '../src/lair-builder.mjs';
import { createGame, interact, choose, closeDialog, entities, objective, listen, takeStock, combatEnemy } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { EMBERS } from '../src/saga.mjs';

const pick = (game, action, match = () => true) => { const i = game.ui.choices.findIndex(c => c.action === action && match(c)); assert.ok(i >= 0, action); return choose(game, i); };

test('every hall of the Court can be finished, and leads to the next', () => {
  for (let n = 1; n <= 24; n++) {
    const hall = WORLD['court.h' + n], next = hall.entities.find(e => e.id === hall.id + '.exit');
    assert.deepEqual(lairFaults(hall), [], hall.id);
    assert.equal(next.to, n < 24 ? 'court.h' + (n + 1) : 'court.well');
    assert.equal(WORLD[next.to].blocked[next.ty][next.tx], false, hall.id);
    const back = hall.entities.find(e => e.id === hall.id + '.out');
    assert.equal(WORLD[back.to].blocked[back.ty][back.tx], false, hall.id);
  }
});

test('the ferryman sails to the isles, and to the cursed one with six brands', () => {
  const game = createGame();
  Object.assign(game, { area: 'coast.town', x: 21, y: 20 }); game.visited.push('coast.town');
  assert.ok(entities(game).some(e => e.type === 'ferry'));
  interact(game); assert.ok(!game.ui.choices.some(c => c.to === 'isle.cursed'));
  pick(game, 'sail', c => c.to === 'isle.turtle');
  assert.equal(game.area, 'isle.turtle'); assert.ok(objective(game).title); decode(encode(game));
  Object.assign(game, { area: 'coast.town', x: 21, y: 20 }); for (const id of EMBERS) game.bag[id] = 1;
  interact(game); pick(game, 'sail', c => c.to === 'isle.cursed'); assert.equal(game.area, 'isle.cursed');
  assert.ok(objective(game).text); decode(encode(game));
});

test('Kovak is weaker by the braziers, stronger by the debts, and the story ends once', () => {
  const life = (lit, pacts) => {
    const game = createGame(); Object.assign(game, { area: 'court.well', x: 34, y: 30 }); game.visited.push('court.well'); game.saga.pacts = pacts;
    game.looted.push(...WORLD['court.well'].entities.filter(e => e.weakens).slice(0, lit).map(e => e.id));
    interact(game); pick(game, 'face-kovak'); return combatEnemy(game).hp;
  };
  assert.ok(life(7, []) < life(0, []) && life(0, ['life']) > life(0, []));
  const game = createGame(); game.defeated.push('kovak'); game.saga.seen = [];
  assert.ok(listen(game)); pick(game, 'ending', c => c.ending === 'give'); closeDialog(game);
  assert.equal(game.saga.ending, 'give'); assert.equal(game.bag['court.dawn'], 1);
  takeStock(game); assert.ok(game.deeds.length > 0); assert.equal(decode(encode(game)).game.saga.ending, 'give');
});

test('no two halls of the Court are hung alike', () => {
  const halls = Array.from({ length: 24 }, (_, i) => WORLD['court.h' + (i + 1)]);
  assert.equal(new Set(halls.map(hall => JSON.stringify([hall.tone, hall.lightPoints[0].color]))).size, 24);
  assert.equal(new Set(halls.map(hall => [...new Set(hall.flora.map(f => f.model + (f.paint || '')))].sort().join())).size, 24);
});
