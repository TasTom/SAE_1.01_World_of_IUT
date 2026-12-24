import test from 'node:test';
import assert from 'node:assert/strict';
import { ATLAS } from '../src/regions/index.mjs';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame } from '../src/engine.mjs';
import { snapshot, validateState } from '../src/save.mjs';
import { FROM_VILLAGE, FROM_ABBEY, partAt } from '../src/valombre-zone.mjs';

const zone = WORLD.forest;
const SOLID = e => !['portal', 'enemy', 'herb', 'chest'].includes(e.type);

test('Valombre is one large zone, the same for everyone', () => {
  assert.equal(zone.width, 200);
  assert.equal(zone.height, 120);
  assert.equal(zone.large, true);
  assert.deepEqual([partAt(3, 60).id, partAt(100, 50).id, partAt(60, 10).id, partAt(60, 110).id, partAt(180, 30).id],
    ['meadows', 'woods', 'hills', 'marsh', 'parvis']);
});

test('every person, chest, foe and way of the zone can be reached on foot', () => {
  const solid = new Set(zone.entities.filter(SOLID).map(e => `${e.x},${e.y}`));
  const seen = new Set([`${FROM_VILLAGE.x},${FROM_VILLAGE.y}`]), queue = [[FROM_VILLAGE.x, FROM_VILLAGE.y]];
  for (let at = 0; at < queue.length; at++) {
    const [x, y] = queue[at];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (seen.has(key) || solid.has(key) || !walkable('forest', nx, ny)) continue;
      seen.add(key); queue.push([nx, ny]);
    }
  }
  for (const e of zone.entities) {
    const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${e.x + dx},${e.y + dy}`));
    assert.ok(near, `Reachable: ${e.id}`);
  }
  assert.ok(walkable('forest', FROM_ABBEY.x, FROM_ABBEY.y) && seen.has(`${FROM_ABBEY.x},${FROM_ABBEY.y}`));
});

test('a traveller saved in the old small forest is moved beside a way in', () => {
  for (const [x, expected] of [[14, FROM_VILLAGE], [55, FROM_ABBEY]]) {
    const old = { ...snapshot(createGame()), area: 'forest', x, y: 14, visited: ['village', 'forest'] };
    delete old.atlas;
    const loaded = validateState(old);
    assert.deepEqual([loaded.x, loaded.y], [expected.x, expected.y]);
    assert.equal(loaded.atlas, ATLAS);
  }
  const current = { ...snapshot(createGame()), area: 'forest', x: 90.4, y: 58, visited: ['village', 'forest'] };
  if (walkable('forest', 90, 58)) assert.equal(validateState(current).x, 90.4);
});
