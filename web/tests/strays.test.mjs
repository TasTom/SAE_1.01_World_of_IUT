import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { createGame, entities, nearby, interact, choose, closeDialog, combatAction, keepCompany, perks, combatEnemy } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { STRAYS, SHY } from '../src/strays.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { isGreat } from '../src/region-balance.mjs';
import { TRAITS } from '../src/gear.mjs';
import { reachableCells } from '../src/zone-builder.mjs';
import { BUILT } from '../src/gfx/beasts.mjs';
import { PETS } from '../src/gfx/pets.mjs';

const at = (g, e) => { for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { Object.assign(g, { x: e.x + dx, y: e.y + dy }); if (nearby(g)[0]?.id === e.id) return true; } return false; };
const playing = (area, level = 150) => { const g = createGame(); g.ui = null; g.area = area; g.player.level = level; if (!g.visited.includes(area)) g.visited.push(area); return g; };
const beaten = g => { g.ui.hp = 1; g.player.hp = 900; for (let i = 0; i < 4 && g.ui?.kind === 'combat'; i++) combatAction(g, 'attack'); };

test('one lost beast for each country, three for the great ones, all told in full', () => {
  assert.equal(new Set(STRAYS.map(one => one.id)).size, STRAYS.length); assert.equal(new Set(STRAYS.map(one => one.name)).size, STRAYS.length);
  for (const region of ALL_REGIONS) assert.equal(STRAYS.filter(one => one.area === region.id + '.wild').length, isGreat(region.rank) ? 3 : 1, region.id);
  for (const one of STRAYS) {
    assert.deepEqual([one.lost.length, one.meet.length, one.ways.length, one.calm.length, one.home.length], [2, 2, 3, 2, 2], one.id);
    for (const line of [...one.lost, ...one.meet, ...one.ways, one.yes, ...one.calm, ...one.home, one.name, one.before]) assert.ok(line.length < 330 && /^[ -~À-ÿŒœ]+$/.test(line), one.id + ' : ' + line);
    // The notice is written by somebody who has forgotten the name.
    for (const line of one.lost) assert.ok(!line.includes(one.name), one.id);
    assert.ok(one.calm.join(' ').toLowerCase().includes(one.name.split(' ').at(-1).toLowerCase()), one.id + ' ne dit pas son nom');
    for (const key of Object.keys(one.trait)) assert.ok(TRAITS[key], key);
    assert.ok(!one.look.body || BUILT.includes(one.look.body), one.look.body);
  }
  assert.deepEqual([...new Set(STRAYS.map(one => one.right))].sort(), [0, 1, 2]);
  assert.deepEqual(Object.keys(PETS).filter(body => !STRAYS.some(one => one.look.body === body)), []);
});

test('each beast, each notice and each basket can be walked to', () => {
  for (const one of STRAYS) for (const id of [one.area, one.town]) {
    const area = WORLD[id], start = area.entry || area.arrive || (id === 'forest' ? [3, 60] : id.endsWith('.wild') ? [3, 50] : [31, 21]);
    const met = reachableCells({ ...area, width: area.blocked[0].length, height: area.blocked.length }, start, { closed: false });
    for (const e of area.crew.filter(e => e.stray === one.id)) assert.ok([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => met.has((e.x + dx) + ',' + (e.y + dy))), id + ' ' + e.id);
  }
});

test('met as the notice says it hesitates, and beaten it goes home instead of falling', () => {
  for (const one of STRAYS) {
    const g = playing(one.area), beast = entities(g).find(e => e.type === 'stray' && e.stray === one.id);
    assert.ok(at(g, beast), one.id); interact(g); assert.equal(g.ui.title, one.before); assert.equal(g.ui.choices.length, 3);
    choose(g, (one.right + 1) % 3); assert.equal(g.ui.hp, combatEnemy(g).hp); g.ui = null;
    interact(g); choose(g, one.right); assert.equal(g.ui.hp, Math.round(ENEMIES[one.id].hp * (1 - SHY))); assert.equal(g.ui.text[0], one.yes);
    beaten(g); assert.deepEqual(g.strays, { home: [one.id], friend: null }); assert.equal(g.ui.title, one.name); assert.ok(!g.defeated.includes(one.id));
    closeDialog(g); assert.ok(!entities(g).some(e => e.stray === one.id));
    g.area = one.town; const left = entities(g).filter(e => e.stray === one.id); assert.deepEqual(left.map(e => e.type), ['straypet']);
    assert.ok(at(g, left[0])); interact(g); assert.equal(g.ui.text[0], one.home[0]); choose(g, 0); assert.equal(g.strays.friend, one.id); closeDialog(g); assert.ok(!entities(g).some(e => e.stray === one.id));
  }
});

test('one companion at a time, and it helps while it is there', () => {
  const g = playing('village'); g.strays.home = ['bete.amirale', 'bete.calin'];
  assert.equal(keepCompany(g, 'bete.biscotte'), false); assert.equal(perks(g).thorns || 0, 0);
  assert.equal(keepCompany(g, 'bete.amirale'), true); assert.equal(perks(g).thorns, 0.12);
  assert.equal(keepCompany(g, 'bete.calin'), true); assert.equal(perks(g).thorns, 0.15); assert.equal(g.strays.friend, 'bete.calin');
  keepCompany(g, null); assert.equal(g.strays.friend, null); assert.equal(perks(g).thorns || 0, 0);
});

test('the beasts are saved, old saves come without them, and false ones are refused', () => {
  const g = playing('village', 1); g.x = 30; g.y = 19; g.strays = { home: ['bete.biscotte'], friend: 'bete.biscotte' };
  assert.deepEqual(decode(encode(g)).game.strays, g.strays);
  const { strays, ...old } = g; assert.deepEqual(decode(encode(old)).game.strays, { home: [], friend: null });
  for (const bad of [{ home: [], friend: 'bete.biscotte' }, { home: ['wolf'], friend: null }, { home: ['bete.calin', 'bete.calin'], friend: null }, null]) assert.throws(() => decode(encode({ ...g, strays: bad })));
});
