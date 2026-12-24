import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, interact, entities, glide, combatAction, combatEnemy } from '../src/engine.mjs';
import { validateState, snapshot, encode, decode } from '../src/save.mjs';
import { ABBEY_ENTRY } from '../src/valombre-zone.mjs';

const abbey = WORLD.abbey;
const by = id => abbey.entities.find(entity => entity.id === id);

function start() {
  const game = createGame();
  closeDialog(game);
  Object.assign(game, { area: 'abbey', x: ABBEY_ENTRY.x, y: ABBEY_ENTRY.y });
  game.visited.push('abbey');
  return game;
}
function use(game, id) {
  const target = by(id);
  Object.assign(game, { x: target.x - 1, y: target.y, ui: null });
  interact(game);
  return game.ui;
}
// Tiles reachable on foot while the grilles still listed as closed stay shut.
function reach(closed) {
  const wall = new Set(abbey.entities.filter(e => closed.includes(e.group) && e.type === 'gate').map(e => e.x + ',' + e.y));
  const seen = new Set([ABBEY_ENTRY.x + ',' + ABBEY_ENTRY.y]), queue = [[ABBEY_ENTRY.x, ABBEY_ENTRY.y]];
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = nx + ',' + ny;
      if (!seen.has(key) && !wall.has(key) && walkable('abbey', nx, ny)) { seen.add(key); queue.push([nx, ny]); }
    }
  }
  return id => { const e = by(id); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${e.x + dx},${e.y + dy}`)); };
}

test('each grille keeps back exactly what it should', () => {
  const shut = reach(['choir', 'sanctum']), half = reach(['sanctum']), all = reach([]);
  for (const id of ['abbey-lever-north', 'abbey-lever-south', 'abbey-chest', 'abbey-camp-door']) assert.ok(shut(id), id);
  for (const id of ['abbey-chantre', 'abbey-chest-chantre', 'abbey-brazier-1', 'sentinel', 'abbey-camp']) assert.equal(shut(id), false, id);
  assert.ok(half('abbey-chest-chantre') && half('abbey-brazier-2'));
  assert.equal(half('sentinel'), false);
  for (const entity of abbey.entities) assert.ok(all(entity.id), entity.id);
});

test('both levers are needed, and the choir grille stops a walker until then', () => {
  const game = start();
  Object.assign(game, { x: 47, y: 34 });
  for (let i = 0; i < 40; i++) { glide(game, 1, 0, 0.1); game.ui = null; }
  assert.ok(game.x < 48.5, 'The grille holds: ' + game.x);
  use(game, 'abbey-lever-north');
  assert.ok(entities(game).some(e => e.id === 'abbey-gate-choir-2'), 'One lever is not enough');
  use(game, 'abbey-lever-south');
  assert.equal(entities(game).some(e => e.group === 'choir' && e.type === 'gate'), false);
  assert.ok(entities(game).some(e => e.id === 'abbey-lever-north'), 'A pulled lever stays in place');
  Object.assign(game, { x: 47, y: 34, ui: null });
  for (let i = 0; i < 40; i++) glide(game, 1, 0, 0.1);
  assert.ok(game.x > 50, 'The way is open: ' + game.x);
});

test('the sanctuary door answers to the key only, and the save remembers it', () => {
  const game = start();
  use(game, 'abbey-gate-sanctum-2');
  assert.equal(game.ui.title, 'La porte du sanctuaire');
  assert.ok(entities(game).some(e => e.id === 'abbey-gate-sanctum-2'));
  game.bag.abbeykey = 1;
  use(game, 'abbey-gate-sanctum-2');
  game.ui = null;
  const loaded = decode(encode(game)).game;
  assert.equal(entities(loaded).some(e => e.group === 'sanctum' && e.type === 'gate'), false);
});

test('braziers weaken the guardian, who changes rhythm at half life', () => {
  const look = braziers => {
    const game = start();
    for (let n = 1; n <= braziers; n++) use(game, 'abbey-brazier-' + n);
    use(game, 'sentinel');
    return { game, foe: combatEnemy(game) };
  };
  const full = look(0), weak = look(2);
  assert.ok(weak.foe.hp < full.foe.hp && weak.foe.attack < full.foe.attack);
  assert.equal(weak.game.ui.hp, weak.foe.hp);
  full.game.ui.hp = Math.floor(full.foe.hp / 2);
  combatAction(full.game, 'guard');
  assert.equal(full.game.ui.enraged, true);
  assert.match(full.game.ui.text[0], /s'embrase/);
});

test('a traveller saved in the old one-screen abbey comes back at its door', () => {
  const old = { ...snapshot(createGame()), area: 'abbey', x: 53, y: 14, visited: ['village', 'abbey'] };
  old.atlas = 2;
  const loaded = validateState(old);
  assert.deepEqual([loaded.x, loaded.y], [ABBEY_ENTRY.x, ABBEY_ENTRY.y]);
});
