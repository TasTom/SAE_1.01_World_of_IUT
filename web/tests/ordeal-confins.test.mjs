// "Sifflez le traître": two carts that take turns on the road, and three painted boxes to push in the dark.
// Runs whether or not the quest is wired; what needs the engine to know it is skipped until it is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, walkable } from '../src/world.mjs';
import { createGame, closeDialog, entities, glide, interact, choose, trialHud } from '../src/engine.mjs';
import { TALES } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { present } from '../src/lair-builder.mjs';
import { TALE_LOOKS } from '../src/gfx/tales/index.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { ACTS, CARTS, CONFINS_BESTIARY, CONFINS_QUESTS, CRATES, STAGE, buildStage, confinsEnemies, confinsNext, layConfins, onStage } from '../src/confins.mjs';
import rules, { WAYS, leant, placed, push } from '../src/ordeals/confins.mjs';
import piece from '../src/tales/confins.mjs';
import looks from '../src/gfx/tales/confins.mjs';

const wired = !!TALES.confins, SCENE = 'confins.scene';
if (!WORLD[SCENE]) { WORLD[SCENE] = Object.assign(buildStage(), { overseas: true }); layConfins(WORLD); Object.assign(ENEMIES, confinsEnemies(ENEMIES)); }
const SET = [...WORLD[SCENE].entities, ...WORLD[SCENE].crew], added = {}; layConfins(new Proxy(added, { get: (all, id) => (all[id] ??= { entities: [] }) }));
const laid = Object.entries(added).flatMap(([area, { crew, entities: foes }]) => [...foes, ...crew].map(e => [area, e]));
const mine = [...laid, ...SET.map(e => [SCENE, e])];
const ids = n => CONFINS_QUESTS.slice(0, n).map(quest => quest.id), last = CONFINS_QUESTS.at(-1), KEEPERS = ['gold', 'bone', 'spore', 'rust', 'reef', 'hour'].map(key => key + '.tale5');
/** The traveller after `n` steps, `taken` more accepted. */
function at(n, taken = 0, choices = {}) {
  const game = createGame(); closeDialog(game); game.townQuests.completed.push(...ids(n)); game.townQuests.accepted.push(...ids(n + taken));
  for (const quest of CONFINS_QUESTS.slice(0, n)) if (quest.options) game.townQuests.choices[quest.id] = quest.options.find(one => !one.wrong).value;
  if (n > 9) game.townQuests.events.push('trial:confins.tale10'); if (n > 8) game.townQuests.events.push('lead:confins.tale9');
  Object.assign(game.townQuests.choices, choices); return game;
}
const reload = game => (closeDialog(game), decode(encode(game)).game);

test('everything is written with the letters of the game, and the small drawing holds in its frame', () => {
  const texts = []; const walk = value => { if (typeof value === 'string') texts.push(value); else if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === 'object') Object.values(value).forEach(walk); };
  walk(CONFINS_QUESTS); walk(CONFINS_BESTIARY); walk({ ...piece, drawing: null }); for (const [, e] of mine) { walk(e.name); walk(e.text); walk(e.recall); walk(e.says); walk(e.dawn); walk(e.wait); walk(e.won); }
  // The rules speak too: their words are in the source.
  assert.ok(texts.length > 300); for (const text of texts) assert.match(text, /^[ -~À-ÿŒœ]+$/);
  const lines = piece.drawing.raw.replace(/^\n/, '').replace(/\n$/, '').split('\n'); assert.ok(lines.length <= 6 && lines.every(line => line.length <= 12));
  assert.deepEqual(Object.keys(piece.item.trait).sort(), ['brace', 'opener']);
});

test('eleven steps, one country after the other, and every one of them pays in gold', () => {
  assert.deepEqual([...new Set(CONFINS_QUESTS.map(quest => quest.town.split('.')[0]))], ['gold', 'bone', 'spore', 'rust', 'reef', 'hour', 'confins']);
  for (const [i, quest] of CONFINS_QUESTS.entries()) {
    assert.deepEqual(quest.requires, i ? ['confins.tale' + i] : []); assert.ok(quest.where && quest.recall !== '' && quest.share === 'road');
    for (const reward of quest.reward ? [quest.reward] : quest.options.filter(one => !one.wrong).map(one => one.reward)) { assert.ok(reward.gold >= 100); assert.equal(reward.xp || 0, i < 10 ? 20 : 0); }
    const giver = mine.find(([area, e]) => e.id === quest.giver && area === quest.town); assert.ok(giver, quest.giver); assert.equal(giver[1].type, 'townsfolk');
    assert.ok(mine.some(([area, e]) => area === quest.town && e.id === quest.giver && present(e, at(i))), 'the giver is there at step ' + quest.tale); if (quest.ends) assert.ok(mine.some(([, e]) => e.id === quest.ends && present(e, at(i, 1))));
  }
  assert.equal(confinsNext(at(0)), null); assert.match(confinsNext(at(1)).where, /Blanche-Halte/); assert.equal(confinsNext(at(1, 1)), null); assert.match(confinsNext(at(9)).where, /Relais des Confins/); assert.equal(confinsNext(at(11)), null);
});

test('each cart is in one place at a time, and Hilarion is never in two', () => {
  const seen = (who, game) => laid.filter(([, e]) => e.name === who && present(e, game)).map(([area]) => area);
  for (let n = 0; n <= 11; n++) for (const taken of n < 11 ? [0, 1] : [0]) {
    const game = at(n, taken), [acting, building] = ['Cunégonde, directrice de troupe', 'Placide, machiniste'].map(who => seen(who, game));
    assert.ok(acting.length <= 1 && building.length <= 1, `${n}: ${acting} ${building}`); assert.ok(seen('Hilarion, traître de métier', game).length <= 1, `${n}`); assert.ok(seen('Fanchon, guichetière', game).length <= 1);
    assert.equal(acting.length + building.length > 0, n < 9, String(n));
  }
  assert.equal(CARTS.ACTORS.length + CARTS.SCENERY.length, 8);
});

test('every place is free, reachable on foot from the gate, and apart from its neighbours', () => {
  const wide = e => Math.max(0, (e.wide || 0) - 0.5), apart = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - wide(a) - wide(b)), a.y - b.y);
  for (const [id, e] of laid) {
    const area = WORLD[id]; for (let dx = -Math.round(wide(e)); dx <= Math.round(wide(e)); dx++) assert.ok(walkable(id, e.x + dx, e.y), e.id);
    for (const one of [...area.entities, ...(area.folk || []), ...(area.doors || []), ...area.crew]) if (!/^confins\./.test(one.id) && one.id !== e.id) assert.ok(apart(e, one) >= 2, `${e.id} ${one.id} ${apart(e, one)}`);
  }
  const reach = id => { const area = WORLD[id], start = [...area.entities.filter(e => e.type === 'portal' && !/^confins|^outlands\.theatre/.test(e.id)).map(e => [e.x, e.y]), area.entry].find(([x, y]) => walkable(id, x, y)) || area.entry, been = new Set([start.join()]), line = [start]; for (const [x, y] of line) for (const [i, j] of WAYS) { const to = [x + i, y + j]; if (!been.has(to.join()) && walkable(id, ...to)) { been.add(to.join()); line.push(to); } } return been; };
  for (const id of Object.keys(added)) { const been = reach(id); for (const [area, e] of laid) if (area === id) assert.ok(WAYS.some(([i, j]) => been.has(`${e.x + i},${e.y + j}`)), e.id); }
});

test('no two things share a name, and what grows keeps its room', () => {
  for (const id of [...Object.keys(added), SCENE]) { const all = [...WORLD[id].entities, ...(WORLD[id].crew || [])].map(e => e.id); assert.equal(new Set(all).size, all.length, id); }
  for (const [id, e] of laid) for (const crop of (WORLD[id].crew || []).filter(one => one.type === 'crop')) assert.ok(Math.abs(e.x - crop.x) >= 4 || Math.abs(e.y - crop.y) >= 4, `${e.id} ${crop.id} ${crop.x},${crop.y}`);
});

test('whoever is there at the same moment has a name of their own and room to stand', () => {
  for (const [n, taken, choices] of [[9, 0], [9, 1], [10, 0], [10, 1], ...['queen', 'sister', 'curtain'].map(value => [11, 0, { 'confins.tale11': value }])]) {
    const game = at(n, taken, choices); game.townQuests.completed.push(...KEEPERS); game.area = SCENE; const there = SET.filter(e => present(e, game));
    assert.equal(new Set(there.map(e => e.id)).size, there.length); for (const e of there) assert.ok(walkable(SCENE, e.x, e.y), e.id);
    const folk = there.filter(e => e.type === 'townsfolk'); for (const e of folk) for (const one of there) if (one !== e) { const dx = Math.max(0, Math.abs(one.x - e.x) - (one.wide || 0.3)), dy = Math.max(0, Math.abs(one.y - e.y) - 0.5); assert.ok(Math.hypot(dx, dy) >= 0.45, `${n} ${choices?.['confins.tale11']}: ${e.id} ${one.id}`); }
    for (const who of ['Hilarion', 'Olympe', 'Placide', 'Cunégonde', 'Fanchon']) assert.equal(folk.filter(e => e.name.startsWith(who)).length, n === 11 && choices['confins.tale11'] === 'curtain' && who === 'Hilarion' ? 0 : 1, `${n} ${who}`);
    assert.equal(there.filter(e => /^confins\.scene\.trou/.test(e.id)).length, 1);
  }
});

test('people remember, and the last evening brings back what was decided', () => {
  const recalled = (id, n, choices) => { const game = at(n, 1, choices); return laid.find(([, e]) => e.id === id)[1].recall.filter(one => present({ after: one.when }, game)).map(one => one.text).join(' '); };
  assert.match(recalled('confins.rust.hilarion', 4, { 'confins.tale3': 'table' }), /cuillère/); assert.match(recalled('confins.rust.hilarion', 4, { 'confins.tale3': 'coat' }), /Monsieur Lundi/); assert.match(recalled('confins.reef.olympe', 6, { 'confins.tale4': 'him' }), /facture/);
  const evening = choices => { const game = at(10, 1, choices); return last.then.filter(({ when }) => present({ after: when }, game)).map(({ text }) => text); };
  const one = evening({ 'confins.tale1': 'egg', 'confins.tale3': 'table', 'confins.tale4': 'boss', 'confins.tale7': 'box', 'confins.tale8': 'door' }), other = evening({ 'confins.tale1': 'straw', 'confins.tale3': 'coat', 'confins.tale4': 'him', 'confins.tale7': 'sea', 'confins.tale8': 'keep' });
  assert.equal(one.length, 5); assert.equal(other.length, 5); assert.equal(new Set([...one, ...other]).size, 10);
});

test('everything has a body, before, during and after', () => {
  const library = new ModelLibrary(), game = at(9, 1); if (!TALE_LOOKS.includes(looks)) { for (const [, e] of mine) if (e.look) assert.ok(looks.looks[e.look], e.look); }
  for (const state of [at(0), at(9, 1), at(11)]) for (const e of [...mine.map(([, one]) => one), ...rules.entities(rules.begin(), [], { hero: { x: 0, y: 0 } })]) {
    const look = e.look ? looks.looks[e.look](e, state) : wired ? entityLook(library, e, { game: state, enemy: ENEMIES[e.enemy] }) : null; if (!look) continue;
    const parts = look.live ? look.live({ t: 1 }) : look.parts; assert.ok(parts.length && look.tall > 0, e.id);
    for (const part of parts) { assert.ok([part.dx || 0, part.y || 0, part.dz || 0, ...[part.scale].flat(), ...(part.tint || [])].every(Number.isFinite), e.id); if (e.look) assert.ok(library.get(part.model), part.model); }
  }
  for (const [, e] of mine) if (e.type === 'townsfolk' && !e.like.includes('.folk-')) assert.ok(looks.people[e.like], e.like); assert.ok(game);
});

// --- The change of scenery --------------------------------------------------------------------------
const same = (a, b) => a.join() === b.join(), inside = ([x, y]) => x >= 0 && y >= 0 && x < STAGE.w && y < STAGE.h;
/** The shortest list of pushes from `at` to `goal`, the hero starting in the wings; the wings are one place. */
function solve(from, goal) {
  const cell = ([x, y]) => (y * 13) + x + 1, crates = new Set(CRATES.map(cell)); // Columns -1 and 11 stand for the wings.
  const flood = (boxes, start) => { const seen = new Set([start]), line = [start], shut = new Set(boxes.map(cell)); const put = c => { if (!seen.has(c) && !shut.has(c) && !crates.has(c)) { seen.add(c); line.push(c); } };
    for (const c of line) { const x = c % 13, y = (c - x) / 13; if (x === 0 || x === 12) for (let j = 0; j < STAGE.h; j++) { put(j * 13); put(j * 13 + 12); } if (x > 0) put(c - 1); if (x < 12) put(c + 1); if (y > 0) put(c - 13); if (y < STAGE.h - 1) put(c + 13); } return seen; };
  const been = new Set(), key = (boxes, seen) => boxes.join('|') + '/' + Math.min(...seen); let line = [{ boxes: from, seen: flood(from, 0), way: [] }];
  while (line.length) { const next = []; for (const { boxes, seen, way } of line) for (let n = 0; n < 3; n++) for (let k = 0; k < 4; k++) {
    const [i, j] = WAYS[k], [x, y] = boxes[n], to = [x + i, y + j], back = [x - i, y - j]; if (!inside(to) || CRATES.some(one => same(one, to)) || boxes.some(one => same(one, to)) || back[1] < 0 || back[1] >= STAGE.h || !seen.has(cell(back))) continue;
    const moved = boxes.with(n, to), reach = flood(moved, cell([x, y])), id = key(moved, reach); if (been.has(id)) continue; been.add(id); const all = [...way, [n, k]]; if (moved.every((one, m) => same(one, goal[m]))) return all; next.push({ boxes: moved, seen: reach, way: all }); } line = next; }
  return null;
}
const WAY = [1, 2, 3].map(act => solve(ACTS[act - 1].at, ACTS[act].at));
const behind = (cell, way, far = 0.81) => { const [x, y] = onStage(cell); return { x: x - WAYS[way][0] * far, y: y - WAYS[way][1] * far }; };
/** Leans on box `n` until something happens. */
function lean(state, n, way, most = 30) { for (let i = 0; i < most; i++) { const said = rules.step(state, { hero: behind(state.at[n], way) }, WAYS[way]); if (said) return said; if (!state.on && !state.lean) return null; } return null; }

test('each change of scenery can be done, and is a little longer than the one before', () => {
  assert.deepEqual(WAY.map(way => way.length), [6, 9, 12]); const state = rules.begin();
  for (const [i, way] of WAY.entries()) for (const [step, [n, k]] of way.entries()) {
    const said = lean(state, n, k), end = step === way.length - 1; assert.ok(rules.valid(state)); assert.ok(JSON.stringify(state).length < 300);
    if (!end) { assert.equal(said, null); assert.equal(state.act, i + 1); } else if (i < 2) { assert.ok(said.text.length && !said.done); assert.equal(state.act, i + 2); assert.equal(placed(state) < 3, true); } else assert.ok(said.done && said.text.some(line => line.includes('Le rideau reste ouvert')));
  }
  assert.equal(state.pushes, 27);
});

test('a box goes one step at a time, never into anything, and the whistle puts the act back', () => {
  const state = rules.begin(); assert.equal(rules.step(state, { hero: { x: 3, y: 3 } }, [1, 0]), null); assert.equal(rules.step(state, { hero: { x: 3, y: 3 } }, null), null);
  // Leaning a moment is not enough, and leaning elsewhere starts again.
  for (let i = 0; i < 7; i++) assert.equal(rules.step(state, { hero: behind(state.at[2], 1) }, [1, 0]), null); assert.deepEqual(state.at, ACTS[0].at); rules.step(state, { hero: behind(state.at[2], 1) }, [0, 1]); assert.equal(state.lean, 0);
  assert.equal(lean(state, 2, 1), null); assert.deepEqual(state.at[2], [7, 4]); assert.equal(state.pushes, 1);
  // Against a wall it is said once.
  const wall = { ...rules.begin(), at: [[6, 1], [0, 0], [6, 4]] }; assert.match(lean(wall, 1, 0).log, /quelque chose derrière/); for (let i = 0; i < 40; i++) assert.equal(rules.step(wall, { hero: behind([0, 0], 0) }, WAYS[0]), null);
  for (const [cell, way] of [[[7, 4], 0], [[8, 3], 3], [[2, 3], 2], [[4, 6], 0]]) assert.equal(push({ at: [cell, [0, 0], [10, 6]], pushes: 0 }, 0, way), false, cell.join()); assert.equal(push({ at: [[4, 0], [5, 0], [6, 0]], pushes: 0 }, 0, 1), false);
  // From the side, or with a box on one's feet, nothing is pushed.
  const [x, y] = onStage(state.at[2]); assert.equal(leant(state, { x: x - 0.81, y: y + 0.6 }, [1, 0]), null); assert.equal(leant(state, { x, y }, [1, 0]), null);
  assert.match(rules.touch(state, 'confins.scene.sifflet').log, /coup de sifflet/); assert.deepEqual(state.at, ACTS[0].at); assert.equal(state.whistles, 1); push(state, 0, 1); const said = rules.touch(state, 'confins.scene.boite-0'); assert.equal(said.choices[0].pick, 'whistle'); assert.ok(rules.choose(state, 'confins.scene.boite-0', 'whistle').log); assert.deepEqual(state.at, ACTS[0].at);
  assert.equal(rules.touch(state, 'confins.scene.trou'), null); assert.equal(rules.choose(state, 'x', 'y'), null);
  // A box put back where one stands waits for one to step aside.
  const hero = { x: onStage(state.at[0])[0], y: onStage(state.at[0])[1] }; assert.equal(rules.entities(state, [], { hero }).filter(e => e.box !== undefined).length, 2); assert.equal(rules.entities(state, [], { hero: { x: 3, y: 3 } }).filter(e => e.box !== undefined).length, 3);
  for (const n of [0, 1, 2]) for (const act of [1, 2, 3]) for (const line of rules.touch({ ...rules.begin(), act }, 'confins.scene.boite-' + n).text) assert.match(line, /^[ -~À-ÿŒœ]+$/);
});

test('a damaged state is refused', () => {
  assert.ok(rules.valid(rules.begin())); for (const broken of [{ act: 0 }, { act: 4 }, { act: 1.5 }, { at: [[6, 1], [0, 1]] }, { at: [[6, 1], [6, 1], [6, 4]] }, { at: [[7, 3], [0, 1], [6, 4]] }, { at: [[11, 1], [0, 1], [6, 4]] }, { at: 'x' }, { on: '3,0' }, { lean: -1 }, { pushes: NaN }, { more: 1 }]) assert.ok(!rules.valid({ ...rules.begin(), ...broken }), JSON.stringify(broken));
});

// --- With the whole game ----------------------------------------------------------------------------
const walk = (game, x, y) => { for (let i = 0; i < 260 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.04; i++) { const far = Math.hypot(x - game.x, y - game.y); glide(game, (x - game.x) / far, (y - game.y) / far, Math.min(0.12, far)); } };
/** From where one is to `goal`, cell by cell, round the boxes. */
function go(game, goal) {
  const state = game.townQuests.trial.state, shut = new Set([...CRATES, ...state.at].map(onStage).map(String)), from = [Math.round(game.x), Math.round(game.y)], been = new Map([[String(from), null]]), line = [from], open = ([x, y]) => x > 18 && x < 39 && walkable(SCENE, x, y) && !shut.has(`${x},${y}`) && !((y === 8 || y === 16) && x > 22 && x < 34);
  for (const c of line) for (const [i, j] of WAYS) { const to = [c[0] + i, c[1] + j]; if (!been.has(String(to)) && open(to) && to[1] > 6 && to[1] < 19) { been.set(String(to), c); line.push(to); } }
  const way = []; assert.ok(been.has(String(goal)), 'no way to ' + goal); for (let c = goal; c; c = been.get(String(c))) way.unshift(c); for (const c of way) walk(game, ...c); assert.ok(Math.hypot(game.x - goal[0], game.y - goal[1]) < 0.06, `${goal}: ${game.x},${game.y}`);
}
test('played for real, on foot: port, forest, kitchen, and nobody whistles', { skip: !wired }, () => {
  let game = at(9, 1); game.visited.push(SCENE); const placide = SET.find(e => e.id === 'confins.scene.placide' && present(e, game)); Object.assign(game, { area: SCENE, x: placide.x - 1, y: placide.y });
  assert.ok(interact(game)); assert.equal(game.ui.title, placide.name); choose(game, game.ui.choices.findIndex(one => one.mode === 'trial')); closeDialog(game); game = reload(game); assert.equal(trialHud(game).lit, 0);
  assert.equal(entities(game).filter(e => e.walks).length, 3); assert.ok(!entities(game).some(e => e.id.includes('.palais-')));
  for (const [act, way] of WAY.entries()) {
    for (const [i, [n, k]] of way.entries()) {
      const state = game.townQuests.trial.state, [x, y] = onStage(state.at[n]); go(game, [x - WAYS[k][0], y - WAYS[k][1]]); const before = state.pushes;
      for (let j = 0; j < 60 && !game.ui && game.townQuests.trial?.state.pushes === before; j++) glide(game, ...WAYS[k], 0.1);
      if (i < way.length - 1) { assert.equal(game.ui, null); assert.equal(game.townQuests.trial.state.pushes, before + 1); } else { assert.ok(game.ui, `act ${act}`); closeDialog(game); }
      if (i === 2) game = reload(game);
    }
  }
  assert.ok(game.townQuests.events.includes('trial:confins.tale10')); assert.equal(game.townQuests.trial, undefined); game = reload(game);
  const there = entities(game).map(e => e.id); assert.ok(there.includes('confins.scene.cuisine-0') && !there.some(id => /boite|palais|marques/.test(id)));
});

test('the whistle hangs within reach during the trial, and nobody is locked in', { skip: !wired }, () => {
  const game = at(9, 1); game.visited.push(SCENE); Object.assign(game, { area: SCENE, x: 38, y: 12 }); interact(game); choose(game, game.ui.choices.findIndex(one => one.mode === 'trial')); closeDialog(game);
  push(game.townQuests.trial.state, 2, 1); Object.assign(game, { x: 19, y: 11 }); assert.ok(interact(game)); assert.equal(game.ui, null); assert.deepEqual(game.townQuests.trial.state.at, ACTS[0].at); assert.equal(game.townQuests.trial.state.whistles, 1);
});
