// The road under the well: two banks, one walks, the other does the same the other way round.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, entities, glide, interact, choose, trialHud } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { ACT_AFTER, STAGES, LEFT, RIGHT, WIDE, HIGH, GATE, slab } from '../src/act.mjs';
import rules, { dry } from '../src/ordeals/act.mjs';

const near = ([x, y], left, top, rows) => { const [sx, sy] = slab(rows); return Math.max(Math.abs(x - left - sx), Math.abs(y - top - sy)) <= 1; };
/** The shortest way for two, by trying them all; `alone`: as if nothing ever stopped him. */
function solve(n) {
  const { top, mine, his, him } = STAGES[n], first = [GATE, top + HIGH - 1, RIGHT + him, top + HIGH - 1], from = new Map([[first.join(), null]]), line = [first];
  for (const at of line) {
    const [x, y, u, v] = at;
    if (near([x, y], LEFT, top, mine) && near([u, v], RIGHT, top, his)) { const way = []; for (let k = at; k; k = from.get(k.join())) way.unshift(k); return { way, stops: way.slice(1).filter((k, i) => k[2] === way[i][2] && k[3] === way[i][3]).length }; }
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j; if (mine[Y - top]?.[X - LEFT] === undefined || mine[Y - top][X - LEFT] === '#') continue;
      const to = [X, Y, ...(dry(n, u - i, v + j) ? [u - i, v + j] : [u, v])]; if (!from.has(to.join())) { from.set(to.join(), at); line.push(to); } }
  }
  return null;
}
function begin() {
  const game = createGame(); closeDialog(game); game.defeated.push('sentinel', 'kovak'); game.saga.ending = 'give'; game.flags.ending = game.flags.metMira = true; game.bag.ember = 1;
  game.townQuests.accepted.push(...ACT_AFTER, 'act.tale1', 'act.tale2', 'act.tale3', 'act.tale4'); game.townQuests.completed.push(...ACT_AFTER, 'act.tale1', 'act.tale2', 'act.tale3');
  Object.assign(game, { area: 'crossroads', x: 34, y: 22 }); game.visited.push('crossroads'); assert.ok(interact(game)); choose(game, game.ui.choices.findIndex(one => one.mode === 'trial')); closeDialog(game);
  game.visited.push('act.road'); Object.assign(game, { area: 'act.road', x: GATE, y: 42 }); return game;
}
const reload = game => (closeDialog(game), decode(encode(game)).game);
const walk = (game, x, y) => { for (let i = 0; i < 60 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.05; i++) { const far = Math.hypot(x - game.x, y - game.y); glide(game, (x - game.x) / far, (y - game.y) / far, Math.min(0.2, far)); } };
const alban = game => { const { x, y } = entities(game).find(e => e.id === 'act.tale-alban'); return [x, y]; };

test('every stretch has a way through, longer than the last, and none without a puddle to help', () => {
  const found = STAGES.map((_, n) => solve(n)); assert.ok(found.every(Boolean)); const long = found.map(one => one.way.length - 1);
  assert.ok(long[0] < long[1] && long[1] < long[2], long.join()); assert.ok(long[2] <= 34); assert.ok(found.every(one => one.stops >= 2));
});

test('the bank of the traveller is walkable where it is drawn, and he starts dry', () => {
  for (const [n, { top, mine, his, him }] of STAGES.entries()) {
    for (const rows of [mine, his]) { assert.equal(rows.length, HIGH); assert.ok(rows.every(row => row.length === WIDE)); }
    mine.forEach((row, y) => [...row].forEach((char, x) => assert.equal(walkable('act.road', LEFT + x, top + y), char !== '#')));
    his.forEach((row, y) => [...row].forEach((char, x) => assert.equal(walkable('act.road', RIGHT + x, top + y), char !== '#' && char !== '~')));
    assert.ok(dry(n, RIGHT + him, top + HIGH - 1));
  }
  // Without the trial the road stays broken; once it is walked, it leads to the street.
  const area = WORLD['act.road'], reach = open => { const seen = new Set([area.entry.join()]), line = [area.entry]; for (const [x, y] of line) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + i, y + j]; if (seen.has(k.join()) || !walkable('act.road', ...k) || !open && area.entities.some(e => e.type === 'gate' && e.x === k[0] && e.y === k[1])) continue; seen.add(k.join()); line.push(k); } return seen; };
  assert.ok(!reach(false).has('32,12') && reach(true).has('32,12') && !reach(false).has(`${RIGHT},${STAGES[0].top}`), 'Nobody crosses to the other bank before the end');
});

test('played for real: he does the same the other way round, stops at the water, and both arrive', () => {
  let game = begin(); const passed = n => !entities(game).some(e => e.id === 'act.grille-' + (n + 1));
  for (const n of STAGES.keys()) {
    const { top } = STAGES[n], { way } = solve(n); assert.ok(!passed(n)); assert.equal(trialHud(game).lit, n);
    walk(game, GATE, top + HIGH); walk(game, GATE, top + HIGH - 1); assert.deepEqual(alban(game), way[0].slice(2));
    for (const [i, [x, y, u, v]] of way.slice(1).entries()) {
      walk(game, x, y); if (i === way.length - 2) break; assert.ok(!game.ui, JSON.stringify(game.ui)); assert.deepEqual(alban(game), [u, v], `passage ${n + 1}, pas ${i + 1}`);
      if (i === 4) { game = reload(game); assert.deepEqual(alban(game), [u, v]); }
    }
    assert.ok(game.ui, 'Something is said at the end of the stretch'); assert.ok(passed(n)); closeDialog(game);
    if (n < 2) { game = reload(game); walk(game, GATE, game.y); walk(game, GATE, top - 1); }
  }
  assert.ok(game.townQuests.events.includes('trial:act.tale4') && !game.townQuests.trial); assert.ok(!entities(game).some(e => e.type === 'gate' || e.id === 'act.tale-alban'));
});

test('coming back to the narrow step starts the stretch again; a bent save is refused', () => {
  const game = begin(), { top, him } = STAGES[0]; walk(game, GATE, top + HIGH - 1); walk(game, GATE + 2, top + HIGH - 1); assert.notDeepEqual(alban(game), [RIGHT + him, top + HIGH - 1]);
  walk(game, GATE, top + HIGH - 1); walk(game, GATE, top + HIGH); assert.deepEqual(alban(game), [RIGHT + him, top + HIGH - 1]);
  const state = rules.begin(); assert.ok(rules.valid(state)); for (const bent of [{ stage: 3 }, { him: [0, 0] }, { was: [40, 35] }, { more: 1 }]) assert.ok(!rules.valid({ ...state, ...bent }));
});
