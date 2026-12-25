// The tale of the moor, played for real: a wind through six stones, a kettle that whistles, a goodbye.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, combatAction, stats, glide, trialIn, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { noticeLook } from '../src/gfx/notice-looks.mjs';
import { TRINKETS } from '../src/gear.mjs';
import { strikeName, bodyOf } from '../src/attacks.mjs';
import rules, { STONES, GOAL, PULLS, BREATH, tangle, reachOf } from '../src/ordeals/moor.mjs';

const AREA = WORLD['moor.wild'], QUEST = 'moor.tale3', EVENT = 'trial:' + QUEST, CHOICES = ['say', 'keep', 'both'];
const PLACE = new Map(Object.values(WORLD).flatMap(area => [...area.entities, ...(area.folk || [])].map(e => [e.id, { area: area.id, e }])));
const at = id => PLACE.get(id).e;
function meet(game, id) { closeDialog(game); const { area, e } = PLACE.get(id); if (!game.visited.includes(area)) game.visited.push(area); Object.assign(game, { area, x: e.x, y: e.y }); assert.ok(interact(game), id); return game.ui; }
const pick = (game, find) => { const i = game.ui.choices.findIndex(find); assert.ok(i >= 0, JSON.stringify(game.ui)); return choose(game, i); };
const reload = game => (closeDialog(game), decode(encode(game)).game);
const there = (game, id) => entities(game).some(e => e.id === 'moor.' + id);
/** Ready to ask Goulven for the wind, with the first two steps behind. */
function ready(steps = 0) {
  const game = createGame(); closeDialog(game); game.player.level = 36; game.steps = steps;
  const before = ['moor.hearths', 'moor.hounds', 'moor.tale1', 'moor.tale2']; game.townQuests.accepted.push(...before); game.townQuests.completed.push(...before);
  Object.assign(game.townQuests.choices, { 'moor.tale1': 'going', 'moor.tale2': 'bye' });
  meet(game, 'moor.folk-goulven'); pick(game, one => one.mode === 'accept'); return game;
}
function begin(game) { meet(game, 'moor.folk-goulven'); pick(game, one => one.mode === 'trial'); assert.deepEqual(game.ui.text, TOWN_QUEST_BY_ID[QUEST].trial.text); closeDialog(game); return game; }
const state = game => trialIn(game).state;
/** Walks beside a stone, without touching any on the way, then presses E. */
function press(game, i) { closeDialog(game); const { x, y } = at(STONES[i]); game.area = 'moor.wild'; game.x = x; game.y = y + 1; assert.ok(interact(game)); }
const missing = (turns, i) => (GOAL[i] - turns[i] + 4) % 4;
/** What a reasonable player does: first the two that nobody pulls, then outwards. */
const ORDER = [2, 1, 0, 3, 4, 5];
function solve(game, { but = 0 } = {}) { let n = 0; for (const i of ORDER) while (missing(state(game).turns, i)) { if (but && state(game).turns.reduce((sum, _, k) => sum + missing(state(game).turns, k), 0) <= but) return n; press(game, i); n++; if (state(game).at !== null) return n; } return n; }
/** On foot, cell by cell, around whatever stands there. */
function walkTo(game, goal, near = 1.3) {
  const busy = new Set(entities(game).filter(e => e.id !== 'moor.tale-gust').map(e => e.x + ',' + e.y)), first = [Math.round(game.x), Math.round(game.y)], from = new Map([[first.join(), null]]), line = [first]; let end = null;
  for (const [x, y] of line) { if (Math.hypot(x - goal.x, y - goal.y) < near) { end = [x, y]; break; } for (const [i, j] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const k = [x + i, y + j]; if (from.has(k.join()) || AREA.blocked[k[1]]?.[k[0]] !== false || busy.has(k.join())) continue; from.set(k.join(), [x, y]); line.push(k); } }
  assert.ok(end, 'There is a way'); const way = []; for (let k = end; k; k = from.get(k.join())) way.unshift(k);
  for (const [x, y] of way) for (let i = 0; i < 40 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.12; i++) glide(game, x - game.x, y - game.y, Math.min(0.2, Math.hypot(x - game.x, y - game.y)));
}

test('six stones: played for real, saved in the middle, then the sound is followed on foot', () => {
  let game = begin(ready(12)); assert.equal(reachOf(state(game).turns), 0); assert.equal(trialHud(game).lit, 0);
  press(game, 2); assert.equal(game.ui, null, 'A turn opens no window'); assert.match(game.log.at(-1), /Sa corde tire celle à deux cailloux/);
  const kept = structuredClone(state(game)); game = reload(game); assert.deepEqual(state(game), kept); assert.equal(kept.left, BREATH - 1);
  solve(game); assert.equal(state(game).at, 0); assert.match(game.ui.text[1], /suivez le tourbillon/); assert.ok(!game.townQuests.events.includes(EVENT), 'It still has to be walked');
  game = reload(game);
  for (const [i, id] of STONES.entries()) {
    walkTo(game, at(id)); assert.equal(state(game).at, i + 1, id); assert.equal(game.ui, null);
    if (i === 2) { game = reload(game); assert.equal(state(game).at, 3); press(game, 2); assert.deepEqual(state(game).turns, GOAL, 'A stone in line stays in line'); }
  }
  assert.match(game.log.join('|'), /On te garde ta place/);
  walkTo(game, at('moor.tale-end')); assert.match(game.ui.text[1], /Il ne fait pas demi-tour/); assert.ok(game.townQuests.events.includes(EVENT)); assert.equal(game.townQuests.trial, undefined);
  game = reload(game); assert.ok(there(game, 'folk-azenor') && !there(game, 'tale-gust')); assert.match(meet(game, STONES[0]).text[1], /Couvre-toi/);
  meet(game, 'moor.folk-azenor'); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes(QUEST));
});

test('from any of the 4096 states the wind can be led, in 18 quarters at most, and always begins far enough', () => {
  let worst = 0;
  for (let n = 0; n < 4 ** 6; n++) {
    const turns = STONES.map((_, i) => Math.floor(n / 4 ** i) % 4); let count = 0;
    for (const i of ORDER) while (turns[i] !== GOAL[i]) { for (const one of [i, PULLS[i]]) if (one !== null) turns[one] = (turns[one] + 1) % 4; count++; }
    assert.deepEqual(turns, GOAL); worst = Math.max(worst, count);
  }
  assert.equal(worst, 18); assert.ok(worst < BREATH, 'The wind lasts longer than the worst tangle');
  const seen = new Set();
  for (let steps = 0; steps < 3000; steps++) { const turns = tangle(steps); seen.add(turns.join()); assert.equal(reachOf(turns), 0); assert.ok(turns.filter((dir, i) => dir !== GOAL[i]).length >= 4); assert.ok(rules.valid({ turns, left: BREATH, at: null })); }
  assert.ok(seen.size > 100, `${seen.size} beginnings`);
});

test('turning at random loses the wind, costs nothing, and Goulven calls it back', () => {
  let game = begin(ready(40)); const gold = game.player.gold;
  for (let n = 0; n < BREATH; n++) { assert.ok(trialIn(game)); press(game, 0); if (state0(game)) break; }
  assert.equal(trialIn(game), null); assert.match(game.ui.text[1], /les deux pierres du milieu/); assert.equal(game.player.gold, gold); assert.ok(!game.townQuests.events.includes(EVENT));
  game = begin(reload(game)); assert.equal(state(game).left, BREATH); solve(game); assert.equal(state(game).at, 0);
  // Asked again halfway: everything starts from zero.
  game = begin(ready(41)); press(game, 3); begin(game); assert.equal(state(game).left, BREATH);
});
const state0 = game => !game.townQuests.trial;

test('one sees where the wind is lost: the whirl, the gauge, the stones and their light', () => {
  const game = begin(ready(12)); game.area = 'moor.wild'; const gust = () => entities(game).find(e => e.id === 'moor.tale-gust'), WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const [i, id] of STONES.entries()) for (let dir = 0; dir < 4; dir++) if (dir !== GOAL[i]) {
    // The first stones are right, this one is not: the whirl stands two tiles out of its beak, on free ground.
    state(game).turns = GOAL.map((right, k) => (k < i ? right : k === i ? dir : (right + 1) % 4)); const { x, y } = at(id), [a, b] = WAY[dir], here = gust();
    assert.deepEqual([here.x, here.y], [x + a * 2, y + b * 2], id + ' ' + dir); assert.equal(AREA.blocked[here.y][here.x], false); assert.ok(here.walks);
    assert.ok(!entities(game).some(e => e.id !== here.id && Math.hypot(e.x - here.x, e.y - here.y) < 1), 'Nobody stands there');
    assert.equal(trialHud(game).lit, i); assert.ok(noticeLook(at(id), game).light === undefined && (!i || noticeLook(at(STONES[i - 1]), game).light));
    closeDialog(game); game.x = here.x; game.y = here.y; interact(game); assert.match(game.ui.text[1], /est (au|à) /);
  }
  assert.equal(at('moor.tale-gust').x, 6, 'The place itself never moves');
  // The beak of each stone shows its way.
  for (let dir = 0; dir < 4; dir++) { closeDialog(game); state(game).turns = Array(6).fill(dir); const beak = noticeLook(at(STONES[4]), game).parts[5], [a, b] = WAY[dir]; assert.deepEqual([Math.sign(Math.round(beak.dx * 10)), Math.sign(Math.round(beak.dz * 10))], [a, b]); }
});

test('the stones stand in line, as far apart as they are drawn', () => {
  const way = [...STONES, 'moor.tale-end'].map(at), WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]], LEG = [6, 6, 7, 6, 6, 6];
  for (let i = 0; i < 6; i++) assert.deepEqual([way[i + 1].x - way[i].x, way[i + 1].y - way[i].y], WAY[GOAL[i]].map(v => v * LEG[i]));
  for (const [i, pulled] of PULLS.entries()) if (pulled !== null) assert.equal(Math.abs(pulled - i), 1);
});

test('a broken state is refused, and one that was reached is not', () => {
  const game = ready(12); begin(game); closeDialog(game); const good = state(game), load = one => decode(encode({ ...game, townQuests: { ...game.townQuests, trial: { quest: QUEST, state: one } } }));
  load(good); load({ turns: GOAL, left: 3, at: 4 }); load({ turns: GOAL, left: 0, at: 0 });
  for (const bad of [{}, { ...good, left: 0 }, { ...good, left: 25 }, { ...good, left: 1.5 }, { ...good, at: 0 }, { ...good, more: 1 }, { ...good, turns: [0, 1, 2] }, { ...good, turns: [0, 1, 2, 3, 0, 4] }, { ...good, turns: 'abcdef' }, { turns: GOAL, left: 5, at: null }, { turns: GOAL, left: 5, at: 7 }, { turns: GOAL, left: BREATH, at: 0 }])
    assert.throws(() => load(bad), JSON.stringify(bad));
});

const facing = act => {
  const game = createGame(); closeDialog(game); game.player.level = 36; game.townQuests.accepted.push('moor.tale4'); game.townQuests.events.push(EVENT); const e = at('moor.tale-bouilloire');
  Object.assign(game, { area: 'moor.wild', x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'moor.bouilloire'); assert.equal(game.ui.hold, 6);
  let turns = 0; const heard = []; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; act(game); if (game.ui?.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
  return { game, turns, heard, e };
};
test('the Kettle whistles if one stays, gives in if one insists, and calls Enora', () => {
  const stayed = facing(game => combatAction(game, 'guard')); assert.equal(stayed.turns, 6); assert.deepEqual(stayed.heard, stayed.e.says); assert.deepEqual(stayed.game.ui.text, [stayed.e.dawn]);
  const beaten = facing(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < 6);
  for (const { game, e } of [stayed, beaten]) { assert.ok(game.defeated.includes(e.id)); closeDialog(game); assert.ok(!there(game, 'folk-enora') && there(game, 'folk-enora-near') && there(game, 'tale-bowl') && !there(game, 'tale-end')); }
  assert.match(bodyOf('moor.bouilloire', 'La Bouilloire qui se retient'), /^conte-/); assert.equal(strikeName('moor.bouilloire', { name: 'La Bouilloire qui se retient' }, 'crush', 'feu'), 'Vingt ans de vapeur');
});

test('nobody is in two places, and each ending leaves its own', () => {
  const game = createGame(); closeDialog(game); game.area = 'moor.wild'; const list = names => names.filter(name => there(game, name)), enoras = ['folk-enora', 'folk-enora-near', 'folk-enora-say', 'folk-enora-keep'], azenors = ['folk-azenor', 'folk-azenor-keep'], things = ['tale-kettle', 'tale-bag', 'tale-gust', 'tale-end', 'tale-bowl', 'tale-days', 'tale-unpacked', 'tale-slate'];
  const now = () => [list(enoras), list(azenors), list(things), there(game, 'folk-tally')].flat();
  assert.deepEqual(now(), ['folk-enora', 'tale-kettle', 'tale-bag', 'tale-end', false]);
  game.townQuests.accepted.push('moor.tale1', 'moor.tale2'); assert.deepEqual(now(), ['folk-enora', 'tale-end', false]);
  game.townQuests.accepted.push(QUEST); assert.deepEqual(now(), ['folk-enora', 'tale-gust', 'tale-end', false]);
  game.townQuests.events.push(EVENT); assert.deepEqual(now(), ['folk-enora', 'folk-azenor', 'tale-end', false]);
  game.townQuests.accepted.push('moor.tale4'); assert.deepEqual(now(), ['folk-enora', 'folk-azenor', 'tale-end', true]); assert.ok(there(game, 'tale-bouilloire'));
  game.defeated.push('moor.tale-bouilloire'); assert.deepEqual(now(), ['folk-enora-near', 'folk-azenor', 'tale-bowl', true]);
  const left = { say: ['folk-enora-say', 'tale-days', true], keep: ['folk-enora-keep', 'folk-azenor-keep', 'tale-unpacked', true], both: ['tale-slate', true] };
  for (const value of CHOICES) { game.townQuests.choices['moor.tale5'] = value; assert.deepEqual(now(), left[value]); }
});

test('the kettle at the hip is like no other, and the page fits its line', () => {
  const pair = item => Object.keys(item.trait).sort().join(); assert.equal(Object.values(TRINKETS).filter(one => one.kind === 'charm' && pair(one) === pair(ITEMS.bouilloire)).length, 1);
  assert.ok(!townQuestStatus(ready(), TOWN_QUEST_BY_ID[QUEST]).ready);
});
