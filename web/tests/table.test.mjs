import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { HALLS } from '../src/court.mjs';
import { createGame, entities, nearby, interact, choose, closeDialog, stats } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { GUESTS, ROAD_FIRES, TABLE_GIFTS, seatAt } from '../src/table.mjs';
import { xpToNext } from '../src/progression.mjs';

const at = (g, e) => { for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { Object.assign(g, { x: e.x + dx, y: e.y + dy }); if (nearby(g)[0]?.id === e.id) return true; } return false; };
const playing = area => { const g = createGame(); g.ui = null; g.area = area; g.player.level = 150; if (!g.visited.includes(area)) g.visited.push(area); return g; };
const flood = (area, start, solid) => { const seen = new Set([start.join()]), queue = [start]; for (const [x, y] of queue) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cell = [x + dx, y + dy], key = cell.join(); if (area.blocked[cell[1]]?.[cell[0]] === false && !solid.has(key) && !seen.has(key)) { seen.add(key); queue.push(cell); } } return seen; };

test('one person by hall, one right word each, and nothing too long to read', () => {
  assert.equal(GUESTS.length, HALLS.length); assert.equal(new Set(GUESTS.map(one => one.name)).size, GUESTS.length); assert.equal(new Set(GUESTS.map((_, i) => seatAt(i).join())).size, GUESTS.length);
  for (const one of GUESTS) {
    assert.equal(one.say.length, 3, one.id); assert.equal(one.say.filter(([, answer]) => !answer).length, 1, one.id);
    const lines = [...one.sits, ...one.then, ...one.up, one.seat, one.card, ...one.say.flat()];
    for (const line of lines) assert.ok(line.length < 330 && /^[ -~À-ÿŒœ]+$/.test(line), one.id + ' : ' + line);
    assert.ok(one.xp < xpToNext(75 + one.hall * 5) * 1.2, one.id);
  }
  // The right word is not always at the same place.
  assert.deepEqual([...new Set(GUESTS.map(one => one.right))].sort(), [0, 1, 2]);
  assert.deepEqual(ROAD_FIRES.filter(fire => fire.text?.length !== 2), []); assert.equal(ROAD_FIRES.length, ALL_REGIONS.length);
});

test('everything laid at the Crossroads can be walked to, and closes no road', () => {
  for (const [id, start] of [['crossroads', [31, 14]], ['outlands', [31, 14]]]) {
    const area = WORLD[id], all = [...area.entities, ...(area.doors || []), ...(area.crew || [])];
    assert.equal(new Set(all.map(e => e.x + ',' + e.y)).size, all.length, 'deux choses à la même place : ' + id);
    const reached = flood(area, start, new Set(all.map(e => e.x + ',' + e.y)));
    for (const e of all) if (e.type !== 'solid') assert.ok([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => reached.has([e.x + dx, e.y + dy].join())), id + ' ' + e.id);
  }
  const fires = [...WORLD.crossroads.crew, ...WORLD.outlands.crew].filter(e => e.type === 'roadfire').map(e => e.region);
  assert.deepEqual(fires.toSorted(), ALL_REGIONS.map(region => region.id).toSorted());
});

test('a visitor stands up for the right word only, once the case is open, and sits at the table', () => {
  for (const one of GUESTS) {
    const g = playing(one.area), seat = () => entities(g).find(e => e.type === 'sitter');
    assert.ok(at(g, seat()), one.id); assert.equal(interact(g), true); assert.equal(g.ui.title, one.name); assert.deepEqual(g.ui.choices, []);
    closeDialog(g); g.defeated.push(one.area + '.boss'); interact(g); assert.equal(g.ui.choices.length, 3);
    const wrong = g.ui.choices.findIndex(choice => choice.say !== one.right); choose(g, wrong);
    assert.equal(g.ui.choices.length, 2); assert.equal(g.table.guests.length, 0);
    const before = g.player.xp; choose(g, g.ui.choices.findIndex(choice => choice.say === one.right));
    assert.deepEqual(g.table.guests, [one.id]); assert.equal(seat(), undefined); assert.ok(g.player.xp > before || g.player.level > 150);
    closeDialog(g); g.area = 'crossroads'; assert.ok(at(g, entities(g).find(e => e.guest === one.id)), one.id); interact(g); assert.equal(g.ui.text[0], one.seat);
  }
});

test('a brazier waits for its country, burns once for good, and gives once', () => {
  const g = playing('crossroads'), fire = entities(g).find(e => e.id === 'feu.fen'); assert.ok(at(g, fire));
  interact(g); assert.deepEqual(g.table.fires, []); closeDialog(g);
  g.campaign.accepted.push('fen.main'); g.campaign.completed.push('fen.main'); interact(g); closeDialog(g); assert.deepEqual(g.table.fires, ['fen']);
  const { xp, level } = g.player, elixirs = g.bag.elixir; interact(g); assert.deepEqual([g.player.xp, g.player.level, g.bag.elixir, g.table.fires.length], [xp, level, elixirs, 1]);
});

test('the table is saved, old saves come without it, and a false one is refused', () => {
  const g = playing('village'); g.defeated.push('court.h1.boss'); g.table.guests.push('convive.evrard'); g.player.level = 1; g.x = 30; g.y = 19;
  assert.deepEqual(decode(encode(g)).game.table, { fires: [], guests: ['convive.evrard'] });
  const { table, ...old } = g; assert.deepEqual(decode(encode(old)).game.table, { fires: [], guests: [] });
  for (const bad of [{ fires: ['fen'], guests: [] }, { fires: [], guests: ['convive.berthille'] }, { fires: [], guests: ['personne'] }, null]) assert.throws(() => decode(encode({ ...g, table: bad })));
});

test('a fuller table helps a little more', () => {
  const g = playing('village'), bare = stats(g).maxHp; g.table.guests = GUESTS.map(one => one.id); const full = stats(g).maxHp;
  assert.ok(full > bare && full < bare * 1.05); assert.deepEqual(TABLE_GIFTS.map(gift => gift.at), [6, 12, 18, 24]);
});
