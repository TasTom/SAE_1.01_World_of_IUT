import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, walkable } from '../src/world.mjs';
import { createGame, entities, interact, move, objective, stats, combatAction } from '../src/engine.mjs';
import { PRELUDE_ID, PRELUDE_ENTRY, preludeStart } from '../src/prelude.mjs';
import { packOf, packSize } from '../src/packs.mjs';
import { encode, decode } from '../src/save.mjs';
import { BESTIARY } from '../src/bestiary.mjs';
import { hintFor } from '../src/hints.mjs';
import { taleOf } from '../src/tales.mjs';
import { entityLook } from '../src/gfx/actors.mjs';

function reachable(areaId, from, blockedIds = new Set()) {
  const area = WORLD[areaId];
  const walls = new Set(area.entities.filter(e => e.type === 'gate' && !blockedIds.has(e.id)).map(e => `${e.x},${e.y}`));
  const seen = new Set([`${from.x},${from.y}`]), queue = [[from.x, from.y]];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (seen.has(k) || walls.has(k) || !walkable(areaId, nx, ny)) continue;
      seen.add(k); queue.push([nx, ny]);
    }
  }
  return seen;
}

test('prelude map: valid walkable layout, closed gate blocks balcony until both levers pulled', () => {
  const area = WORLD[PRELUDE_ID];
  assert.ok(area);
  assert.equal(area.province, 'Valombre');
  assert.equal(area.theme, 'meadow');
  assert.ok(walkable(PRELUDE_ID, PRELUDE_ENTRY.x, PRELUDE_ENTRY.y));

  // Before opening the fortin gate, the western side reaches Arnaud, herbs, camp, both levers,
  // skip portal and chests — but NOT the eastern balcony or warden.
  const before = reachable(PRELUDE_ID, PRELUDE_ENTRY);
  for (const id of ['prelude-skip', 'prelude-arnaud', 'prelude-bag', 'prelude-herb-1', 'prelude-herb-2', 'prelude-wolf-1', 'prelude-camp', 'prelude-pack-1', 'prelude-lever-n', 'prelude-lever-s', 'prelude-fort-chest']) {
    const e = area.entities.find(o => o.id === id);
    assert.ok(e, id + ' missing');
    assert.ok(before.has(`${e.x},${e.y}`), id + ' unreachable before gate');
  }
  const warden = area.entities.find(o => o.id === 'prelude-warden');
  assert.ok(!before.has(`${warden.x},${warden.y}`), 'warden should be sealed behind the gate');

  // After opening the gate, the entire balcony and descent portal are reachable.
  const opened = new Set(['prelude-gate-1', 'prelude-gate-2', 'prelude-gate-3']);
  const after = reachable(PRELUDE_ID, PRELUDE_ENTRY, opened);
  for (const id of ['prelude-warden', 'prelude-farewell', 'prelude-to-village']) {
    const e = area.entities.find(o => o.id === id);
    assert.ok(after.has(`${e.x},${e.y}`), id + ' unreachable after gate');
  }
});

test('prelude keeps createGame defaulting to village and starts cleanly via preludeStart', () => {
  assert.equal(createGame().area, 'village');
  const g = preludeStart(createGame());
  assert.equal(g.area, PRELUDE_ID);
  assert.deepEqual({ x: g.x, y: g.y }, PRELUDE_ENTRY);
  assert.deepEqual(g.visited, [PRELUDE_ID]);
  assert.ok(objective(g).chapter.includes('SENTIER DE L\'AUBE'));
  assert.ok(taleOf('prelude', g)?.length === 2);
  // Hints in prelude should not tell the player to find Mira yet.
  g.steps = 10;
  assert.notEqual(hintFor(g)?.id, 'talk');
  // Bestiary entries exist and stay under Valombre.
  for (const id of ['prelude.wolf', 'prelude.warden']) {
    assert.ok(ENEMIES[id], id);
    assert.equal(BESTIARY[id]?.region, 'Valombre');
  }
  // Every entity in prelude builds a valid 3D look without throwing.
  const lib = { models: new Map(), get(n) { return this.models.get(n); }, size: () => [1, 1, 1] };
  for (const e of WORLD[PRELUDE_ID].entities) {
    assert.ok(entityLook(lib, e, { enemy: ENEMIES[e.enemy], game: g }), e.id + ' look missing');
  }
});

test('prelude levers use custom texts, open the gate, and roundtrip cleanly in save', () => {
  const g = preludeStart(createGame());
  const area = WORLD[PRELUDE_ID];
  const leverN = area.entities.find(e => e.id === 'prelude-lever-n');
  const leverS = area.entities.find(e => e.id === 'prelude-lever-s');

  g.x = leverN.x; g.y = leverN.y + 1;
  interact(g);
  assert.ok(g.ui.text.join(' ').includes('1/2'));
  assert.ok(!g.ui.text.join(' ').toLowerCase().includes('abbaye'));
  assert.ok(!g.looted.includes('prelude-gate-1'));
  g.ui = null;

  // Save/load mid-prelude preserves position and first lever.
  const loaded = decode(encode(g)).game;
  assert.equal(loaded.area, PRELUDE_ID);
  assert.ok(loaded.looted.includes('prelude-lever-n'));

  loaded.x = leverS.x; loaded.y = leverS.y - 1;
  interact(loaded);
  assert.ok(loaded.ui.text.join(' ').toLowerCase().includes('fortin'));
  assert.ok(loaded.looted.includes('prelude-gate-1'));
  assert.ok(!entities(loaded).some(e => e.type === 'gate'));
});

test('prelude pack combat uses deterministic 2-wolf pack with guard, and exit resets Clairval checkpoint', () => {
  const g = preludeStart(createGame());
  const pack = WORLD[PRELUDE_ID].entities.find(e => e.id === 'prelude-pack-1');
  assert.equal(packSize(pack), 2);
  assert.equal(packOf(pack).length, 2);
  assert.equal(packOf(pack)[1].role, 'guard');

  // Entering the pack opens a real 2-foe battle.
  g.x = pack.x - 1; g.y = pack.y;
  move(g, 1, 0);
  assert.equal(g.ui?.kind, 'combat');
  assert.equal(g.ui.foes.length, 2);
  // Fleeing returns cleanly.
  combatAction(g, 'flee');
  assert.equal(g.ui, null);

  // Taking the skip portal from spawn lands in Clairval, restores HP/Mana, and sets Clairval checkpoint.
  g.player.hp = 1;
  const skip = WORLD[PRELUDE_ID].entities.find(e => e.id === 'prelude-skip');
  g.x = skip.x; g.y = skip.y + 1;
  move(g, 0, -1);
  assert.equal(g.area, 'village');
  assert.equal(g.campaign.checkpoint.area, 'village');
  assert.equal(g.player.hp, stats(g).maxHp);
  assert.ok(g.visited.includes('village'));
});
