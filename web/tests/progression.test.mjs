import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LEVEL, xpToNext } from '../src/progression.mjs';
import { createGame, stats } from '../src/engine.mjs';
import { saveSlot, loadSlot } from '../src/save.mjs';

const memory = () => {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
};
const at = (level, xp) => {
  const game = createGame();
  game.player.level = level; game.player.xp = xp;
  return game;
};

test('the level cap is 200 and each level costs clearly more than the last', () => {
  assert.equal(MAX_LEVEL, 200);
  assert.equal(xpToNext(1), 25);
  for (let level = 2; level < MAX_LEVEL; level++) assert.ok(xpToNext(level) >= xpToNext(level - 1) * 1.05 - 1, `level ${level}`);
  assert.ok(xpToNext(199) > xpToNext(100) * 100, 'The last levels are far longer than the middle ones');
  assert.equal(stats(at(10, 0)).nextXp, xpToNext(10));
});

test('saves accept the whole range and refuse impossible experience', () => {
  for (const [level, xp] of [[1, 24], [100, 0], [150, xpToNext(150) - 1], [200, 0]]) {
    const storage = memory();
    assert.equal(saveSlot(storage, 'auto', at(level, xp)).ok, true, `level ${level}`);
    assert.equal(loadSlot(storage, 'auto').game.player.level, level);
  }
  for (const [level, xp] of [[201, 0], [200, 1], [10, xpToNext(10)]]) {
    assert.equal(saveSlot(memory(), 'auto', at(level, xp)).ok, false, `level ${level}, xp ${xp}`);
  }
});
