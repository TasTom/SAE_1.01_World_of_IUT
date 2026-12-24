import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, glide, nearby, entities } from '../src/engine.mjs';
import { saveSlot, loadSlot } from '../src/save.mjs';

const at = (x, y, area = 'village') => Object.assign(createGame(), { area, x, y });
const memory = () => {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
};
const walk = (game, dx, dy, tiles) => {
  let last = null;
  for (let i = 0; i < Math.round(tiles / 0.08); i++) {
    const result = glide(game, dx, dy, 0.08);
    if (result.contact) last = result.contact;
    if (result.stop) return { ...result, contact: last };
  }
  return { contact: last };
};
// The hero's disc never enters a blocked tile.
const clear = game => {
  for (let j = Math.floor(game.y) - 1; j <= Math.ceil(game.y) + 1; j++) for (let i = Math.floor(game.x) - 1; i <= Math.ceil(game.x) + 1; i++) {
    if (walkable(game.area, i, j)) continue;
    const nx = Math.max(i - 0.5, Math.min(i + 0.5, game.x)), ny = Math.max(j - 0.5, Math.min(j + 0.5, game.y));
    assert.ok(Math.hypot(game.x - nx, game.y - ny) >= 0.29, `inside wall ${i},${j} at ${game.x},${game.y}`);
  }
};

test('movement is continuous and as fast diagonally as straight', () => {
  const straight = at(30, 19), diagonal = at(30, 19);
  glide(straight, 1, 0, 0.25); glide(diagonal, 1, -1, 0.25);
  assert.ok(Math.abs(straight.x - 30.25) < 1e-9 && straight.y === 19);
  assert.ok(Math.abs(Math.hypot(diagonal.x - 30, diagonal.y - 19) - 0.25) < 1e-9);
});

test('a long walk in every direction never enters a wall', () => {
  for (const area of ['village', 'forest', 'abbey']) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const start = WORLD[area], game = at(30, 14, area);
      outer: for (let y = 10; y < 20; y++) for (let x = 10; x < 55; x++) if (walkable(area, x, y) && !entities(at(x, y, area)).some(e => Math.abs(e.x - x) + Math.abs(e.y - y) < 3)) { game.x = x; game.y = y; break outer; }
      assert.ok(start);
      for (let i = 0; i < 400; i++) {
        const result = glide(game, dx, dy, 0.08);
        if (result.stop || game.area !== area) break;
        clear(game);
      }
    }
  }
});

test('walking into a resident talks to them without crossing them', () => {
  const game = at(30, 19);
  const mira = entities(game).find(e => e.type === 'elder');
  game.x = mira.x; game.y = mira.y + 1.4;
  const result = walk(game, 0, -1, 2);
  assert.equal(result.contact.id, mira.id);
  assert.equal(result.stop, true);
  assert.ok(game.ui, 'The conversation opens');
  assert.ok(game.y > mira.y + 0.6, 'The hero stays in front of them');
});

test('walking into a passage travels, and arriving does not send you back', () => {
  const game = at(61, 14);
  walk(game, 1, 0, 2.2);
  assert.equal(game.area, 'forest');
  assert.ok(game.x >= 3 && game.x < 5, 'Arrived beside the way back and walked on, x=' + game.x);
});

test('a saved position between tiles is restored as it was', () => {
  const game = at(30, 19);
  glide(game, 1, 0, 0.37);
  const storage = memory();
  assert.equal(saveSlot(storage, 'auto', game).ok, true);
  assert.deepEqual([loadSlot(storage, 'auto').game.x, loadSlot(storage, 'auto').game.y], [game.x, game.y]);
  assert.ok(nearby(game));
});
