// The ghost tide, played for real: a plan with room to spare, haste that never gets there, wet boots,
// a save in the middle. And the Fish, and who stands where.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, combatAction, stats, trialHud, glide } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { LOW, HIGH, TIDES, ROUND, POOLS, drowned, tide } from '../src/ordeals/reef.mjs';
import look, { SHEET_DEEP } from '../src/gfx/tales/reef.mjs';

const ZONE = WORLD['reef.wild'], QUEST = TOWN_QUEST_BY_ID['reef.tale4'], at = id => ZONE.entities.find(e => e.id === id), LIMIT = TIDES * ROUND;
const PRINTS = [1, 2, 3].map(i => 'reef.tale-print' + i), SHELLS = [1, 2, 3].map(i => 'reef.tale-shell' + i), ALL = [...PRINTS, ...SHELLS], STEP = 'reef.tale-step';
const start = () => { const game = createGame(); closeDialog(game); game.player.level = 50; game.area = 'reef.wild'; game.visited.push('reef.wild'); return game; };
const ready = () => { const game = start(); for (const i of [1, 2, 3]) game.townQuests.completed.push('reef.tale' + i); game.townQuests.accepted.push(...[1, 2, 3, 4].map(i => 'reef.tale' + i)); return game; };
const reload = game => (closeDialog(game), decode(encode(game)).game);
const pick = (game, find) => { const n = game.ui.choices.findIndex(find); assert.ok(n >= 0, JSON.stringify(game.ui)); return choose(game, n); };
const goTo = (game, id) => { closeDialog(game); const e = at(id); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game)); assert.equal(game.ui.title, e.name); return game.ui.text; };
const HOME = [14, 35];
/** Malo whistles, and the traveller stands beside him, the tide just beginning. */
function whistle(game) {
  closeDialog(game); [game.x, game.y] = HOME; assert.ok(interact(game)); assert.equal(game.ui.title, at('reef.folk-malo').name);
  pick(game, one => one.mode === 'trial'); assert.deepEqual(game.ui.text, QUEST.trial.text); closeDialog(game); return game;
}
const run = game => game.townQuests.trial, phase = game => tide(run(game).state, game.steps);

// --- Walking, one tile at a time, as slowly as anyone could: never in diagonal.
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]], things = new Set(entities(ready()).filter(e => e.type !== 'enemy').map(e => e.x + ',' + e.y));
const open = (x, y) => ZONE.blocked[y]?.[x] === false && !things.has(x + ',' + y);
const beside = id => { const e = at(id); return (x, y) => Math.abs(x - e.x) + Math.abs(y - e.y) === 1; };
function wayTo(from, goal) {
  const seen = new Map([[from.join(), null]]), line = [from];
  for (const [x, y] of line) {
    if (goal(x, y)) { const way = []; for (let k = [x, y]; k; k = seen.get(k.join())) way.unshift(k); return way.slice(1); }
    for (const [i, j] of NEXT) { const k = [x + i, y + j]; if (open(...k) && !seen.has(k.join())) { seen.set(k.join(), [x, y]); line.push(k); } }
  }
  return assert.fail('There is a way');
}
const cell = game => [Math.round(game.x), Math.round(game.y)];
/** One tile, through the engine. False when something was said on the way. */
function tread(game, [x, y]) {
  for (let i = 0; i < 40 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.02; i++) glide(game, x - game.x, y - game.y, Math.min(0.1, Math.hypot(x - game.x, y - game.y)));
  return !game.ui;
}
const press = (game, id) => { closeDialog(game); assert.ok(interact(game), id); assert.equal(game.ui.title, at(id).name, id); const text = game.ui.text; closeDialog(game); return text; };

function retrace(past, key, t) {
  const way = [];
  for (; t > 0; t--) { const before = past[t].get(key), [spot, mask] = key.split('|'), gained = mask ^ before.split('|')[1]; way.unshift({ to: spot.split(',').map(Number), touch: gained ? ALL[Math.log2(gained)] : null }); key = before; }
  return way;
}
/** The shortest plan there is, found by looking at everything: one tile after the other, and what is touched there. */
function bestPlan() {
  const spots = new Map(); for (const [k, id] of ALL.entries()) for (const [i, j] of NEXT) { const e = at(id), key = (e.x + i) + ',' + (e.y + j); if (open(e.x + i, e.y + j)) spots.set(key, k); }
  let layer = new Map([[HOME.join() + '|0', null]]); const past = [layer];
  for (let t = 1; t <= LIMIT; t++) {
    const high = t % ROUND >= LOW, next = new Map();
    for (const key of layer.keys()) {
      const [spot, had] = key.split('|'), [x, y] = spot.split(',').map(Number);
      for (const [i, j] of NEXT) {
        const u = x + i, v = y + j; if (u < 10 || u > 60 || v < 28 || v > 62 || !open(u, v) || high && drowned(u, v)) continue;
        const k = spots.get(u + ',' + v), mask = k !== undefined && (k > 2) === high ? had | 1 << k : +had, to = `${u},${v}|${mask}`;
        if (next.has(to)) continue; next.set(to, key);
        if (mask === 63) { past.push(next); return retrace(past, to, t); }
      }
    }
    past.push(layer = next);
  }
  return null;
}
let plan;
const planned = () => (plan ??= bestPlan());

test('the water keeps to the sand: the way, the wreck and the quay are dry', () => {
  const wet = []; for (let y = 28; y < 62; y++) for (let x = 8; x < 62; x++) if (!ZONE.blocked[y][x] && drowned(x, y)) wet.push([x, y]);
  assert.ok(wet.length > 250); for (const [x, y] of wet) assert.ok(!['path', 'wood'].includes(ZONE.colors[y][x]), `${x},${y} looks dry`);
  for (const id of PRINTS) assert.ok(drowned(at(id).x, at(id).y), id);
  for (const id of [STEP, 'reef.folk-malo', 'reef.folk-tally']) assert.ok(!drowned(at(id).x, at(id).y), id);
  // Each shell is opened from dry ground, on at least one side, with room to stand.
  for (const id of SHELLS) assert.ok(NEXT.some(([i, j]) => [-0.2, 0, 0.2].every(d => !drowned(at(id).x + i + (j ? d : 0), at(id).y + j + (i ? d : 0))) && open(at(id).x + i, at(id).y + j)), id);
});

test('a plan exists, with room to spare, and it is played to the end', () => {
  const way = planned(); assert.ok(way, 'There is a plan'); assert.ok(way.length <= LIMIT * 0.75, `${way.length} pas sur ${LIMIT}`); assert.ok(way.length > ROUND * 2, 'One tide is not enough');
  let game = whistle(ready()), heard = 0, last = null; const from = game.steps;
  for (const { to, touch } of way) {
    assert.ok(tread(game, to), JSON.stringify(game.ui)); if (!touch) continue;
    last = press(game, touch); heard++; assert.equal(run(game)?.state.got.length ?? 6, heard, touch);
    // The save keeps the pieces, the tide, and the place.
    if (heard === 3) { const before = JSON.stringify(run(game)); game = reload(game); assert.equal(JSON.stringify(run(game)), before); assert.equal(trialHud(game).lit, 3); }
  }
  assert.equal(game.steps - from, way.length); assert.equal(heard, 6); assert.match(last[2], /Rapportez le tout à Malo/); assert.equal(run(game), undefined);
  assert.ok(game.townQuests.events.includes('trial:reef.tale4')); assert.ok(!entities(game).some(e => [...ALL, 'reef.tale-pole1'].includes(e.id)));
  goTo(game, 'reef.folk-tally'); closeDialog(game); assert.ok(townQuestStatus(game, QUEST).ready);
  goTo(game, 'reef.folk-malo'); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes('reef.tale4'));
});

/** Straight to the nearest thing left, whatever the water does. `waits`: stays there until it opens. */
function hasty(waits) {
  const game = whistle(ready()); let falls = 0, tried = new Set();
  const walk = goal => { for (const step of wayTo(cell(game), goal)) if (!tread(game, step)) { const over = !run(game); closeDialog(game); return over ? 'over' : 'wet'; } return 'there'; };
  while (run(game)) {
    if (run(game).state.wet) { falls++; const step = at(STEP); if (walk((x, y) => Math.hypot(x - step.x, y - step.y) <= 1.5) === 'over') break; assert.equal(run(game).state.wet, false, 'Emptied at the last step'); continue; }
    const left = ALL.filter(id => !run(game).state.got.includes(id)), choice = left.filter(id => !tried.has(id)), id = (choice.length ? choice : left).map(one => [wayTo(cell(game), beside(one)).length, one]).sort((a, b) => a[0] - b[0])[0][1];
    const went = walk(beside(id)); if (went === 'over') break; if (went === 'wet') continue;
    const had = run(game).state.got.length; press(game, id); if (!run(game)) return { won: true };
    if (run(game).state.got.length > had) { tried = new Set(); continue; }
    if (!waits) { tried.add(id); if (tried.size >= left.length) { tried = new Set([id]); } }
    const here = cell(game), aside = NEXT.map(([i, j]) => [here[0] + i, here[1] + j]).find(spot => open(...spot)); if (!tread(game, aside)) { const over = !run(game); closeDialog(game); if (over) break; }
  }
  return { won: false, falls, game };
}
test('going straight ahead does not work, whether one waits in front of each thing or not', () => {
  for (const waits of [true, false]) { const end = hasty(waits); assert.equal(end.won, false); assert.ok(end.falls >= 1, 'With wet boots'); assert.ok(!end.game.townQuests.events.includes('trial:reef.tale4')); }
});

test('caught by the water: full boots, nothing opens, and they are emptied at the last step', () => {
  const game = whistle(ready()), print = at(PRINTS[0]); Object.assign(game, { x: print.x, y: print.y + 1 });
  assert.match(press(game, PRINTS[0])[0], /Tu tiens/); assert.match(press(game, PRINTS[0])[0], /déjà posé/);
  // It says so before, and standing still costs nothing.
  game.steps = run(game).state.from + LOW - 3; assert.equal(trialHud(game).alert, true); assert.equal(trialHud(game).word, 'Marée basse,');
  assert.ok(!run(game).state.wet); game.steps += 3; glide(game, 0, 1, 0.1);
  assert.equal(run(game).state.wet, true); assert.match(game.ui.text[0], /bottes/); assert.match(game.ui.text[1], /dernière marche/); closeDialog(game); assert.equal(trialHud(game).word, 'Bottes pleines.');
  glide(game, 0, 1, 0.1); assert.equal(game.ui, null, 'Said once');
  const shell = at(SHELLS[0]); Object.assign(game, { x: shell.x - 1, y: shell.y }); assert.match(press(game, SHELLS[0])[0], /floc/); assert.equal(run(game).state.got.length, 1, 'What was found stays');
  const kept = reload(game); assert.equal(run(kept).state.wet, true);
  const step = at(STEP); Object.assign(game, { x: step.x - 2, y: step.y }); glide(game, 1, 0, 0.5); assert.equal(run(game).state.wet, false); assert.ok(game.log.some(line => /crevette/.test(line)));
  Object.assign(kept, { x: step.x, y: step.y + 1 }); assert.match(press(kept, STEP)[0], /videz vos bottes/); assert.equal(run(kept).state.wet, false); assert.match(press(kept, STEP)[1], /Il reste 2 empreintes/);
});

test('too early, too late, and what is said each time', () => {
  const game = whistle(ready()), shell = at(SHELLS[0]), print = at(PRINTS[0]); Object.assign(game, { x: shell.x - 1, y: shell.y });
  assert.match(press(game, SHELLS[0])[1], /marée haute, dans 26 pas/); game.steps += LOW; assert.equal(phase(game).high, true); assert.equal(phase(game).left, HIGH);
  assert.match(press(game, SHELLS[0])[0], /Je te tiens/); assert.match(press(game, SHELLS[0])[0], /déjà répondu/);
  Object.assign(game, { x: print.x - 1, y: print.y }); assert.match(press(game, PRINTS[0])[1], /se retire dans 18 pas/);
  const pole = at('reef.tale-pole2'); Object.assign(game, { x: pole.x + 1, y: pole.y }); assert.match(press(game, pole.id)[1], /première/);
  // After the fourth tide, all is to be done again; nothing else is lost, and Malo whistles as often as one likes.
  game.steps = run(game).state.from + LIMIT; const gold = game.player.gold, hp = game.player.hp; glide(game, 1, 0, 0.1); assert.equal(run(game), undefined); assert.match(game.ui.text[1], /Malo peut la siffler de nouveau/);
  assert.deepEqual([game.player.gold, game.player.hp], [gold, hp]); whistle(game); assert.deepEqual(run(game).state, { from: game.steps, got: [], wet: false, falls: 0 });
  for (const id of ALL) assert.deepEqual(goTo(ready(), id), at(id).text, 'Without the whistle, the thing itself');
});

test('a broken tide is refused by the save', () => {
  const game = whistle(ready()); closeDialog(game); assert.ok(decode(encode(game)));
  for (const wrong of [{ from: -1 }, { from: 1.5 }, { got: ['reef.tale-pole1'] }, { got: [PRINTS[0], PRINTS[0]] }, { got: ALL }, { got: 'x' }, { wet: 1 }, { falls: -1 }, { falls: 1000 }, { more: 1 }])
    assert.throws(() => decode(encode({ ...game, townQuests: { ...game.townQuests, trial: { quest: QUEST.id, state: { ...run(game).state, ...wrong } } } })), JSON.stringify(wrong));
});

test('the tide is seen from everywhere, exactly where it is, and the crabs step aside', () => {
  const game = whistle(ready()), poles = [1, 2, 3, 4].map(i => at('reef.tale-pole' + i)), bands = () => poles.flatMap(e => look.looks['reef-pole'](e, game).parts.filter(p => p.model === 'block' && p.scale[2] === SHEET_DEEP).map(p => ({ x: e.x + p.dx, y: e.y + p.dz, half: p.scale[0] / 2, tint: p.tint })));
  assert.equal(bands().length, 0); const drawn = () => poles.reduce((sum, e) => sum + look.looks['reef-pole'](e, game).parts.length, 0), dry = drawn(); game.steps += LOW - 8; const warning = drawn(); assert.ok(warning > dry + 5); assert.equal(bands().length, 0, 'Only wavelets before it comes'); game.steps += 8; const full = bands(); assert.ok(drawn() > warning && full.length > 20 && full.length < 120);
  for (const { x, y, half } of full) for (const spot of [x - half + 0.1, x, x + half - 0.35]) assert.ok(drowned(spot, y), `${spot},${y}`);
  let area = 0; for (const [l, t, r, b] of POOLS.slice(0, 1)) for (let y = t; y <= b; y++) for (let x = l; x < r; x++) if (drowned(x, y)) { area++; assert.ok(full.some(band => band.y === y && Math.abs(band.x - x) <= band.half + 0.3), `No water drawn in ${x},${y}`); } assert.ok(area > 150);
  const shell = () => look.looks['reef-shell'](at(SHELLS[0]), game), print = () => look.looks['reef-print'](at(PRINTS[0]), game);
  assert.equal(shell().mark, '?'); assert.equal(print().mark, null); game.steps += HIGH; assert.equal(shell().mark, null); assert.equal(print().mark, '?');
  const foes = () => entities(game).filter(e => e.type === 'enemy' && e.x < 56 && e.y < 60 && e.x > 15 && e.y > 30).length; assert.equal(foes(), 0); delete game.townQuests.trial; assert.ok(foes() > 0);
});

test('the Fish learns its size in seven turns, or is beaten', () => {
  const meet = () => { const game = start(); game.townQuests.accepted.push('reef.tale3'); const e = at('reef.tale-fish'); Object.assign(game, { x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); return { game, e }; };
  const { game, e } = meet(), heard = []; assert.equal(game.ui.enemyId, 'reef.poisson'); assert.match(game.ui.text[0], /sa taille dans 7 tours/);
  let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); if (game.ui.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
  assert.equal(turns, 7); assert.deepEqual(heard, e.says); assert.deepEqual(game.ui.text, [e.dawn]); assert.ok(game.defeated.includes(e.id));
  const other = meet().game; other.ui.hp = 1; combatAction(other, 'attack'); assert.ok(other.defeated.includes(e.id));
});

test('Katell is in one place at a time, and the quay changes with what was decided', () => {
  const game = start(), there = id => entities(game).some(e => e.id === 'reef.' + id), katells = ['folk-katell', 'folk-katell-far', 'folk-katell-teach', 'folk-katell-line'];
  assert.deepEqual(katells.map(there), [true, false, false, false]); assert.ok(!there('folk-tally') && !there('tale-fish') && !there('tale-print1')); assert.ok(there('tale-belt') && there('tale-anchor') && !there('tale-anchor-free'));
  game.townQuests.accepted.push('reef.tale4'); assert.ok(there('folk-tally') && there('tale-print1'));
  for (const [i, [value, mark, lost]] of [['thread', 'tale-gap', null], ['truth', 'tale-sum', 'tale-board'], ['hold', 'tale-reel-full', 'tale-reel']].entries()) {
    game.townQuests.choices['reef.tale5'] = value; assert.deepEqual(katells.map(there), katells.map((_, j) => j === i + 1));
    assert.deepEqual(['tale-gap', 'tale-sum', 'tale-reel-full'].filter(there), [mark]); assert.deepEqual(['tale-board', 'tale-reel'].filter(id => !there(id)), lost ? [lost] : []); assert.ok(!there('tale-belt') && !there('tale-anchor') && there('tale-anchor-free'));
  }
});
