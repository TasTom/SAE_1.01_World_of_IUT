import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { createGame } from '../src/engine.mjs';
import { BOARD, KINDS, askOf, bountyEntities, bountyLines, countOf, refreshBoard } from '../src/bounties.mjs';

const walked = (level = 30) => { const game = createGame(); game.player.level = level; game.visited.push(...ALL_REGIONS.map(r => r.id + '.wild').filter(id => WORLD[id])); return game; };

test('a board offers three different jobs, with three different pleas', () => {
  const game = walked();
  for (let board = 1; board <= 60; board++) {
    refreshBoard(game);
    const { offers } = game.bounties;
    assert.equal(offers.length, BOARD);
    assert.equal(new Set(offers.map(o => o.kind)).size, BOARD);
    assert.equal(new Set(offers.map((_, slot) => askOf(game.bounties.board, slot))).size, BOARD);
    offers.forEach((_, slot) => { const { title, text, pay } = bountyLines(game, slot); assert.ok(title && !/undefined|NaN/.test(title + text + pay)); });
  }
});

test('every creature of a contract stands somewhere of its own, on free ground', () => {
  const game = walked(), short = [];
  for (const region of ALL_REGIONS.filter(r => WORLD[r.id + '.wild'])) for (let board = 1; board <= 12; board++) for (let slot = 0; slot < BOARD; slot++) for (const kind of KINDS.slice(0, 2)) {
    const area = WORLD[region.id + '.wild'];
    game.bounties = { board, total: 0, offers: Array.from({ length: BOARD }, (_, i) => ({ kind, region: region.id, level: 30, state: i === slot ? 'taken' : 'open', slain: [], from: 0 })) };
    const beasts = bountyEntities(game, area.id);
    if (beasts.length !== countOf(kind)) short.push(`${area.id} ${kind} ${board}/${slot}: ${beasts.length}`);
    for (const { x, y } of beasts) assert.ok(!area.blocked[y][x], area.id);
  }
  assert.deepEqual(short.slice(0, 10), []);
});
