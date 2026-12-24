import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { createGame, interact, entities, objective, combatAction, combatEnemy } from '../src/engine.mjs';
import { snapshot, validateState } from '../src/save.mjs';
import { EVENINGS, eveningDone, eveningsBack, troubledBy } from '../src/evenings.mjs';
import { HALLS, hallLevels } from '../src/court.mjs';
import { EXHIBIT_IDS } from '../src/gfx/world-scene.mjs';
import { OWN } from '../src/gfx/home-looks.mjs';

const at = (area, x, y) => { const g = createGame(); Object.assign(g, { area, x, y, ui: null }); g.player.level = 100; g.visited.push(area); return g; };
// Stand beside a thing and use it.
function use(g, id) {
  const e = entities(g).find(one => one.id === id); assert.ok(e, id + ' est absent');
  const spot = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([i, j]) => [e.x + i, e.y + j]).find(([x, y]) => WORLD[g.area].blocked[y][x] === false && !entities(g).some(o => o.x === x && o.y === y));
  assert.ok(spot, id + ' : personne ne peut s\'en approcher'); [g.x, g.y] = spot; g.ui = null; interact(g); return g.ui?.text || [];
}
const gesture = (one, i) => `${one.id}.geste-${i + 1}`;
function perform(g, one) {
  const { kind, list, right, want } = one.gestures;
  list.forEach((_, i) => { if (kind === 'find' ? i === right : kind === 'set' ? want[i] : true) use(g, gesture(one, i)); });
}

test('each hall of the Court has its evening before, told in full', () => {
  assert.equal(EVENINGS.length, HALLS.length);
  assert.equal(new Set(EVENINGS.map(one => one.name)).size, 24); assert.equal(new Set(EVENINGS.map(one => one.kept[0])).size, 24);
  for (const one of EVENINGS) {
    const { list, kind } = one.gestures, area = WORLD[one.id];
    assert.ok(['all', 'order', 'find', 'set'].includes(kind) && list.length >= 3, one.name);
    if (kind === 'order' || kind === 'find') assert.ok(kind === 'find' || one.gestures.wrong, one.name);
    if (kind === 'set') assert.ok(list.every(entry => entry.off) && one.gestures.want.includes(false), one.name);
    for (const text of [one.intro, ...one.say, ...one.after, ...one.kept[2], one.cry, ...list.map(entry => entry.text[0])]) assert.ok(text.length > 12 && text.length < 260, `${one.name} : ${text}`);
    for (const entry of [...list.map(entry => entry.look[0]), one.kept[1]]) assert.ok(entry[0] === '@' || EXHIBIT_IDS.includes(entry) || OWN[entry] || ['wheel', 'bell', 'hearth', 'book'].includes(entry), entry);
    // Every piece of scenery written is there: none fell in the water.
    for (const group of one.place.set) assert.equal(area.flora.filter(plant => plant.model === group.model && plant.paint === group.paint).length, one.place.set.filter(o => o.model === group.model && o.paint === group.paint).reduce((n, o) => n + o.at.length, 0), `${one.name} : ${group.model}`);
    assert.ok(!area.entities.some(e => e.type === 'enemy'), one.name + ' : personne ne se bat ici');
  }
});

test('the glass shows once the second pane is broken, and leads there and back', () => {
  for (const one of EVENINGS) {
    const g = at(one.hall, ...WORLD[one.hall].entry), glass = one.hall + '.glace';
    assert.ok(!entities(g).some(e => e.id === glass)); g.looted.push(one.hall + '.eclat-2');
    use(g, glass); assert.equal(g.area, one.id); assert.match(objective(g).text, /gestes/);
    use(g, one.id + '.out'); assert.equal(g.area, one.hall); assert.equal(WORLD[one.hall].blocked[g.y][g.x], false);
  }
});

test('the gestures of each evening give what Kovak left, once', () => {
  for (const one of EVENINGS) {
    const g = at(one.id, 32, 21); g.player.level = WORLD[one.id].levels?.from ?? hallLevels(one.number).from; g.player.xp = 0;
    assert.ok(!entities(g).some(e => e.id === one.keep)); assert.deepEqual(use(g, one.id + '.donneur'), one.say);
    perform(g, one); assert.ok(eveningDone(g, one), one.name); assert.deepEqual(use(g, one.id + '.donneur'), one.after);
    use(g, one.keep); assert.ok(g.player.xp > 0, one.name);
    assert.ok(!entities(g).some(e => e.id === one.keep)); assert.equal(eveningsBack(g).length, 1); assert.ok(eveningDone(g, one));
    g.ui = null; assert.deepEqual(validateState(snapshot(g)).looted, g.looted);
  }
});

test('gestures in the wrong order start again, and a wrong find changes nothing', () => {
  const guard = EVENINGS[0], g = at(guard.id, 32, 21);
  use(g, gesture(guard, 0)); assert.deepEqual(use(g, gesture(guard, 2)), [guard.gestures.wrong]); assert.ok(!g.looted.length);
  const sea = EVENINGS[3], h = at(sea.id, 32, 21);
  assert.deepEqual(use(h, gesture(sea, 0)), sea.gestures.list[0].text); assert.ok(!eveningDone(h, sea));
  use(h, gesture(sea, 2)); assert.ok(eveningDone(h, sea)); use(h, gesture(sea, 4)); assert.ok(eveningDone(h, sea));
  const lamps = EVENINGS[13], k = at(lamps.id, 32, 21); perform(k, lamps); assert.ok(eveningDone(k, lamps));
  use(k, gesture(lamps, 2)); assert.ok(!eveningDone(k, lamps)); use(k, gesture(lamps, 2)); assert.ok(eveningDone(k, lamps));
});

test('what is brought back troubles its own reflection, and no other', () => {
  const one = EVENINGS[4], fight = found => { const boss = WORLD[one.hall].entities.find(e => e.id === one.foe), g = at(one.hall, boss.x, boss.y + 1); g.looted.push(...found); interact(g); return g; };
  const plain = fight([]), troubled = fight([one.keep]), other = fight([EVENINGS[5].keep]);
  assert.deepEqual(troubled.ui.text, [one.cry]); assert.notDeepEqual(plain.ui.text, [one.cry]);
  assert.equal(combatEnemy(plain).hp - combatEnemy(troubled).hp, ENEMIES[one.foe].soften.hp); assert.ok(combatEnemy(troubled).attack < combatEnemy(plain).attack);
  assert.equal(combatEnemy(other).hp, combatEnemy(plain).hp); assert.equal(troubledBy(plain, one.foe), null);
  combatAction(troubled, 'attack'); assert.doesNotThrow(() => validateState(snapshot(troubled)));
});
