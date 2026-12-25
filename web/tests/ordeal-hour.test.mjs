// Le rendez-vous de cinq heures: the timetable played for real, the Rabbit beaten or outlasted, and who stands where.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, nearby, combatAction, stats, glide, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { ORDEALS } from '../src/ordeals/index.mjs';

const quest = TOWN_QUEST_BY_ID['hour.tale4'], rules = ORDEALS[quest.id], area = WORLD['hour.wild'], place = id => area.entities.find(e => e.id === id);
const STATUE = 'hour.tale-statue', BASKET = 'hour.tale-basket', FIVE = ['kid', 'bread', 'sweep', 'nurse', 'dog'].map(who => 'hour.tale-' + who), WIN = 1;
const reload = game => (closeDialog(game), decode(encode(game)).game), state = game => game.townQuests.trial?.state;
const pick = (game, label) => { const at = game.ui.choices.findIndex(one => one.label.startsWith(label)); assert.ok(at >= 0, label + ' : ' + JSON.stringify(game.ui)); return choose(game, at); };

function blockedBy(game) {
  const cells = new Set(), solid = entities(game).filter(e => !['enemy', 'portal'].includes(e.type)); for (const e of solid) cells.add(Math.round(e.x) + ',' + Math.round(e.y));
  return (x, y) => area.blocked[y]?.[x] !== false || cells.has(x + ',' + y);
}
/** Walks there for real, tile by tile, and touches. Returns the length of the way. */
function reach(game, id) {
  closeDialog(game); const there = entities(game).filter(e => e.type !== 'solid'), goal = there.find(e => e.id === id), far = (e, x, y) => Math.abs(e.x - x) + Math.abs(e.y - y), shut = blockedBy(game), from = [Math.round(game.x), Math.round(game.y)], back = new Map([[from.join(), null]]), line = [from]; let way = null; assert.ok(goal, id + ' is there');
  for (const [x, y] of line) {
    if (Math.max(Math.abs(x - goal.x), Math.abs(y - goal.y)) <= 1 && there.every(e => e === goal || far(e, x, y) > far(goal, x, y))) { way = []; for (let k = [x, y]; k; k = back.get(k.join())) way.unshift(k); break; }
    for (const [i, j] of [[x, y + 1], [x + 1, y], [x - 1, y], [x, y - 1]]) if (!back.has(i + ',' + j) && !shut(i, j)) { back.set(i + ',' + j, [x, y]); line.push([i, j]); }
  }
  assert.ok(way, 'There is a way to ' + id);
  for (const [x, y] of way) for (let i = 0; i < 60 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.12; i++) glide(game, x - game.x, y - game.y, Math.min(0.2, Math.hypot(x - game.x, y - game.y)));
  assert.equal(game.ui, null, 'Nothing stops the walk to ' + id + ' ' + JSON.stringify(game.ui)); assert.equal(nearby(game)[0].id, id, 'The nearest thing is the one walked to'); assert.ok(interact(game)); assert.equal(game.ui.title, goal.name); return way.length;
}
function ready(step = 4) {
  const game = createGame(); closeDialog(game); game.player.level = 53; game.visited.push('hour.town', area.id); Object.assign(game, { area: area.id, x: 79, y: 67 });
  const done = ['hour.patrol', 'hour.trunk', 'hour.words', ...Array.from({ length: step - 1 }, (_, i) => 'hour.tale' + (i + 1))];
  game.townQuests.accepted.push(...done, 'hour.tale' + step); game.townQuests.completed.push(...done); if (step > 3) game.defeated.push('hour.tale-rabbit'); game.player.hp = stats(game).maxHp; return game;
}
function setOut(game = ready()) { reach(game, quest.giver); pick(game, quest.trial.label); assert.deepEqual(game.ui.text, quest.trial.text); closeDialog(game); return game; }
/** Turns the clock to a time, then walks back and pins the note. */
function send(game, time) {
  const way = reach(game, STATUE); while (state(game).time > time) pick(game, 'Reculer'); while (state(game).time < time) pick(game, 'Avancer');
  reach(game, BASKET); pick(game, 'Épingler'); return way;
}
const ride = game => { for (let i = 0; i < 6 && state(game)?.start !== null && state(game); i++) pick(game, 'Dix minutes'); return game; };

test('the note leaves at half past three, and reaches her', () => {
  const game = setOut(); assert.ok(send(game, WIN) > 8, 'The clock is a walk away'); assert.match(game.ui.text[1], /porteuse de pain/); ride(game);
  assert.match(game.ui.text[0], /nourrice/); assert.equal(state(game), undefined); assert.ok(townQuestStatus(game, quest).ready); const after = reload(game);
  reach(after, quest.ends); pick(after, 'Remettre'); assert.ok(after.townQuests.completed.includes(quest.id));
});

test('no other minute will do: each says why, and the note has to be fetched', () => {
  const ends = { 0: 'kid', 2: 'bread', 3: 'dog', 4: 'sweep' }, told = new Set();
  for (const [time, who] of Object.entries(ends)) {
    let game = setOut(); send(game, +time); ride(game); assert.equal(state(game).held, who); assert.ok(!townQuestStatus(game, quest).ready); told.add(game.ui.text.at(-2)); assert.equal(game.ui.text.length, 4); assert.ok(game.ui.text.every(Boolean));
    game = reload(game); reach(game, STATUE); assert.equal(game.ui.choices.length, 0, 'The clock waits for the note'); reach(game, BASKET); assert.equal(game.ui.choices.length, 0);
    reach(game, 'hour.tale-' + who); assert.equal(state(game).held, 'you'); send(game, WIN); ride(game); assert.ok(townQuestStatus(game, quest).ready, 'It can always be tried again');
  }
  assert.equal(told.size, 4, 'Each failure has its own reason');
  const game = setOut(); reach(game, BASKET); assert.equal(game.ui.choices.length, 0, 'At ten past four nobody moves any more');
});

test('it is all on the square: whoever reads the captions can tell the minute', () => {
  // Who stands with whom at each time, seen on the square alone.
  const game = setOut(), side = {}, seen = []; for (const [name, id] of [['west', 'hour.folk-isidore'], ['east', 'hour.folk-rosalie']]) side[name] = place(id);
  const captions = new Set();
  for (let time = 0; time < 6; time++) {
    state(game).time = time; const there = entities(game), five = FIVE.map(id => there.find(e => e.id === id)); assert.ok(five.every(Boolean));
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 1.6; seen.push(five.map(e => ({ who: e.id, west: near(e, side.west), east: near(e, side.east), with: five.filter(o => o !== e && near(o, e)).map(o => o.id) })));
    assert.equal(seen[time].filter(e => e.west).length, 1); assert.ok(seen[time].filter(e => e.east).length <= 1);
    for (const id of FIVE) { const text = rules.touch({ time, held: 'you', start: null }, id).text[0]; assert.match(text, /^\d h \d\d\. /); captions.add(text.slice(8)); }
  }
  assert.equal(captions.size, 30, 'Thirty captions, all different');
  const good = [0, 1, 2, 3, 4].filter(start => { let who = seen[start].find(e => e.west).who; if (who.endsWith('dog')) return false; for (let time = start + 1; time < 6; time++) who = seen[time].find(e => e.who === who).with[0] || who; return seen[5].find(e => e.who === who).east; });
  assert.deepEqual(good, [WIN], 'One minute, and one only');
  for (const [i, id] of FIVE.entries()) assert.ok(new Set(Array.from({ length: 6 }, (_, time) => { state(game).time = time; const e = entities(game).find(one => one.id === id); return e.x + ',' + e.y; })).size >= 4, i + ' moves about');
});

test('saved in the middle, walked away from, and taken up again', () => {
  let game = setOut(); reach(game, STATUE); pick(game, 'Reculer'); game = reload(game); assert.equal(state(game).time, 4); send(game, WIN); pick(game, 'Dix minutes');
  const before = structuredClone(state(game)); assert.deepEqual(before, { time: 2, held: 'you', start: 1 }); game = reload(game); assert.deepEqual(state(game), before);
  glide(game, 1, 0, 0.2); assert.equal(game.ui?.title, quest.name, 'Whoever walks away is told the rest'); ride(game); assert.ok(townQuestStatus(game, quest).ready);
  const again = setOut(); send(again, 3); ride(again); closeDialog(again); reach(again, quest.giver); pick(again, quest.trial.label); assert.deepEqual(state(again), { time: 5, held: 'you', start: null }, 'Asking again starts afresh');
});

test('a broken state is refused', () => {
  const good = { time: 5, held: 'you', start: null }; assert.ok(rules.valid(good) && rules.valid({ time: 3, held: 'you', start: 2 }) && rules.valid({ time: 5, held: 'dog', start: null }));
  for (const bad of [null, {}, [], { ...good, time: 6 }, { ...good, time: -1 }, { ...good, time: 1.5 }, { ...good, held: 'nurse' }, { ...good, held: 'toString' }, { ...good, time: 3, held: 'kid' }, { ...good, start: 5 }, { time: 1, held: 'you', start: 2 }, { time: 5, held: 'you', start: 2 }, { ...good, more: 1 }]) assert.equal(rules.valid(bad), false, JSON.stringify(bad));
  const game = setOut(); state(game).time = 9; assert.throws(() => decode(encode(game)));
  const { word, text, lit, of } = trialHud(setOut()); assert.deepEqual([word, lit, of], ['4 h 10', 6, 6]); assert.match(text, /poche/);
});

test('the Rabbit runs out of excuses, or of strength', () => {
  const fight = act => {
    const game = ready(3), e = place('hour.tale-rabbit'); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game)); assert.equal(game.ui.hold, 7); let turns = 0;
    while (game.ui?.kind === 'combat' && turns < 40) { act(game); turns++; } assert.ok(game.defeated.includes(e.id), 'turns ' + turns); return { game, turns, e };
  };
  const held = fight(game => { game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); }); assert.equal(held.turns, 7); assert.deepEqual(held.game.ui.text, [held.e.dawn]);
  const beaten = fight(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < 7);
  assert.equal(held.e.says.length, held.e.hold - 1); assert.ok(ENEMIES['hour.lapin']); closeDialog(held.game); assert.ok(entities(held.game).some(e => e.id === 'hour.folk-lapin'));
  // Guarding alone, without a potion or a technique, at the level of the region.
  const game = ready(3), e = held.e; Object.assign(game, { x: e.x, y: e.y }); interact(game); for (let i = 0; i < 7 && game.ui?.kind === 'combat'; i++) combatAction(game, 'guard'); assert.ok(game.defeated.includes(e.id) && game.player.hp > 0, 'It can be outlasted by guarding');
});

test('nobody is in two places, and nobody stands on somebody else', () => {
  const names = ['isidore', 'rosalie', 'lapin', 'philomene', 'tally'], stages = [];
  for (const step of [1, 2, 3, 4, 5]) stages.push(ready(step));
  for (const value of ['five', 'early', 'now']) { const game = ready(5); game.townQuests.completed.push('hour.tale5'); game.townQuests.choices['hour.tale5'] = value; stages.push(game); }
  for (const [i, game] of stages.entries()) {
    const there = entities(game), at = there.map(e => e.x + ',' + e.y); assert.equal(new Set(at).size, at.length);
    for (const name of names) assert.ok(there.filter(e => e.id.startsWith('hour.folk-' + name)).length <= 1, name + ' ' + i);
    for (const [still, name] of [['knitter', 'isidore'], ['cones', 'rosalie']]) assert.equal(there.filter(e => e.id === 'hour.folk-' + still || e.id.startsWith('hour.folk-' + name)).length, 1, name + ' ' + i);
  }
  const game = setOut(); for (let time = 0; time < 6; time++) { state(game).time = time; const at = entities(game).map(e => e.x + ',' + e.y); assert.equal(new Set(at).size, at.length, 'time ' + time); for (const id of FIVE) { const e = entities(game).find(one => one.id === id); assert.equal(area.blocked[e.y][e.x], false, id + ' ' + time); } }
});

test('forty steps apart, on foot', () => {
  const game = ready(2); Object.assign(game, { x: 80, y: 66 }); const way = reach(game, 'hour.folk-rosalie'); assert.ok(way >= 34 && way <= 44, way + ' pas');
});
