// Une peur bleue: the thread of light played for real, the Fear outlasted or beaten, and who stands where.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, nearby, combatAction, stats, glide, trialHud, trialIn } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestFor, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { ORDEALS } from '../src/ordeals/index.mjs';
import { ENEMIES } from '../src/world.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';

const quest = TOWN_QUEST_BY_ID['spore.tale3'], rules = ORDEALS[quest.id], area = WORLD['spore.wild'], LIGHT = 165;
const place = id => area.entities.find(e => e.id === 'spore.' + id), CAPS = ['traversin', 'couette', 'oreiller', 'edredon', 'polochon'].map(name => 'tale-cap-' + name);
const reload = game => (closeDialog(game), decode(encode(game)).game);
const pick = (game, find) => { const at = game.ui.choices.findIndex(find); assert.ok(at >= 0, JSON.stringify(game.ui)); return choose(game, at); };
function meet(game, id) { const e = place(id); closeDialog(game); Object.assign(game, { area: area.id, x: e.x, y: e.y }); assert.ok(interact(game), id); assert.equal(game.ui.title, e.name); return game.ui; }
function ready(step = 3) {
  const game = createGame(); closeDialog(game); game.player.level = 45; game.visited.push('spore.town', area.id); game.area = area.id;
  game.townQuests.accepted.push('spore.bell', 'spore.moles', ...Array.from({ length: step }, (_, i) => 'spore.tale' + (i + 1))); game.townQuests.completed.push('spore.bell', 'spore.moles', ...Array.from({ length: step - 1 }, (_, i) => 'spore.tale' + (i + 1)));
  game.player.hp = stats(game).maxHp; return game;
}
function setOut(game = ready()) { meet(game, 'folk-prudence'); pick(game, one => one.mode === 'trial'); assert.deepEqual(game.ui.text, quest.trial.text); closeDialog(game); Object.assign(game, { x: 108, y: 26 }); return game; }
const standing = game => new Set(entities(game).filter(e => !['enemy', 'portal'].includes(e.type) && e.look !== 'spore-thread').map(e => e.x + ',' + e.y));

/** The shortest way, tile by tile, to one step from `goal`, around what stands and around `used`. */
function wayTo(from, goal, used, busy) {
  const line = [from], back = new Map([[from.join(), null]]);
  for (const [x, y] of line) {
    if (Math.hypot(x - goal.x, y - goal.y) <= 1.5) { const way = []; for (let k = [x, y]; k; k = back.get(k.join())) way.unshift(k); return way; }
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + i, y + j]; if (back.has(k.join()) || used.has(k.join()) || busy.has(k.join()) || !walkable(area.id, ...k)) continue; back.set(k.join(), [x, y]); line.push(k); }
  }
  return null;
}
function route(game, order) {
  const used = new Set(), busy = standing(game), whole = [[Math.round(game.x), Math.round(game.y)]]; used.add(whole[0].join());
  for (const id of order) { const way = wayTo(whole.at(-1), place(id), used, busy); if (!way) return null; for (const k of way.slice(1)) { used.add(k.join()); whole.push(k); } }
  return whole;
}
function follow(game, way) { for (const [x, y] of way) for (let i = 0; i < 60 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.08; i++) glide(game, x - game.x, y - game.y, Math.min(0.1, Math.hypot(x - game.x, y - game.y))); }
const orders = list => (list.length ? list.flatMap(one => orders(list.filter(other => other !== one)).map(rest => [one, ...rest])) : [[]]);
const best = game => orders(CAPS).map(order => route(game, [...order, 'tale-den'])).filter(Boolean).sort((a, b) => a.length - b.length);

test('the thread of light: five sleepers, then the hollow, with light to spare, saved on the way', () => {
  let game = setOut(); const ways = best(game), way = ways[0];
  assert.ok(way.length < LIGHT * 0.8, `${way.length} pas au mieux, pour ${LIGHT}`); assert.ok(ways.filter(one => one.length < LIGHT * 0.95).length >= 6, 'Several good orders');
  assert.match(trialHud(game).word, /165 pas/); assert.equal(trialHud(game).lit, 11);
  const foes = () => entities(game).filter(e => e.type === 'enemy' && Math.hypot(e.x - 108, e.y - 25) < 20).length; assert.equal(foes(), 0, 'What prowls keeps away');
  const half = Math.floor(way.length / 2); follow(game, way.slice(0, half)); assert.equal(game.ui, null);
  const before = structuredClone(game.townQuests.trial), hud = trialHud(game); assert.ok(before.state.woken.length >= 1 && before.state.trail.length / 4 >= half - 2);
  assert.ok(JSON.stringify(before.state).length < 900); game = reload(game); assert.deepEqual(game.townQuests.trial, before); assert.deepEqual(trialHud(game), hud);
  // What is woken shines, and the thread is seen but never touched.
  const there = entities(game), thread = there.find(e => e.look === 'spore-thread'), library = new ModelLibrary();
  assert.equal(there.filter(e => e.lit).length, before.state.woken.length); assert.ok(Math.hypot(thread.x - game.x, thread.y - game.y) > 4 && !nearby(game).includes(thread));
  for (const e of [thread, ...there.filter(one => one.look === 'spore-cap')]) { const { parts, tall } = entityLook(library, e, { game }); assert.ok(parts.length > 5 && tall > 0); for (const part of parts) assert.ok([part.dx, part.y, part.dz, ...part.scale, ...part.tint].every(Number.isFinite)); }
  follow(game, way.slice(half - 1)); assert.equal(game.townQuests.trial, undefined, JSON.stringify(game.ui)); assert.match(game.ui.text[0], /nouez le fil/);
  assert.ok(townQuestStatus(game, quest).ready); assert.equal(entities(game).some(e => e.look === 'spore-thread'), false);
  game = reload(game); meet(game, 'folk-prudence'); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes(quest.id)); assert.ok(foes() > 0, 'And comes back');
});

test('always the nearest first, as Prudence would, does not work', () => {
  const game = setOut(); let left = [...CAPS], at = { x: game.x, y: game.y }; const order = [];
  while (left.length) { left.sort((a, b) => Math.hypot(place(a).x - at.x, place(a).y - at.y) - Math.hypot(place(b).x - at.x, place(b).y - at.y)); at = place(left[0]); order.push(left.shift()); }
  const way = route(game, [...order, 'tale-den']); assert.ok(!way || way.length > LIGHT, String(way?.length));
});

test('crossing the thread puts it out, the last steps are forgiven, and one begins again', () => {
  const game = setOut(), walk = (x, y, n = 1) => { for (let i = 0; i < n * 10 && !game.ui; i++) glide(game, x, y, 0.1); };
  Object.assign(game, { x: 108, y: 19 }); walk(1, 0, 6); const laid = game.townQuests.trial.state.trail.length; assert.ok(laid >= 24);
  walk(-1, 0, 2); assert.equal(game.ui, null, 'Hesitating is not crossing'); assert.equal(game.townQuests.trial.state.trail.length, laid); walk(1, 0, 2); assert.equal(game.ui, null);
  walk(0, -1, 2); walk(-1, 0, 3); assert.equal(game.ui, null); assert.ok(!trialHud(game).alert); walk(0, 1, 1); assert.equal(game.ui, null); assert.ok(trialHud(game).alert, 'The thread is near'); walk(0, 1, 2);
  assert.match(game.ui.text[0], /propre lumière/); assert.match(game.ui.text.at(-1), /Prudence/); assert.equal(game.townQuests.trial, undefined); assert.ok(!townQuestStatus(game, quest).ready);
  setOut(game); assert.deepEqual(game.townQuests.trial.state, { trail: '', at: '', woken: '' });
});

test('no light left, a broken thread, and a hollow visited too early', () => {
  const game = setOut(), context = (x, y) => ({ hero: { x, y }, steps: 0, place: id => area.entities.find(e => e.id === id), free: () => true });
  assert.ok(meet(game, 'tale-den').text[1].includes('cinq')); assert.ok(game.townQuests.trial, 'Nothing is lost'); closeDialog(game);
  const state = rules.begin(); let said = null, steps = 0; for (let y = 60; !said && y < 80; y += 2) for (let x = 0; x < 40 && !said; x++) { said = rules.step(state, context(y % 4 ? 39 - x : x, y), [1, 0]); steps++; }
  assert.equal(steps, LIGHT); assert.ok(said.over && /semelles/.test(said.text[0]) && /cinq/.test(said.text[1]));
  const torn = rules.begin(); rules.step(torn, context(100, 20), [1, 0]); assert.ok(rules.step(torn, context(120, 20), [1, 0]).over);
  // Between two tiles of the thread, corner to corner.
  const slip = rules.begin(); for (const [x, y] of [[10, 10], [11, 10], [11, 11], [12, 11], [13, 11], [13, 9], [12, 9], [12, 10]]) assert.equal(rules.step(slip, context(x, y), [1, 0]), null, x + ',' + y); assert.ok(rules.step(slip, context(11, 11), [1, 0]).over);
  const cross = rules.begin(); for (const [x, y] of [[10, 10], [10, 11], [11, 11], [12, 11], [12, 12], [11, 12], [10, 12], [9, 12], [9, 11]]) assert.equal(rules.step(cross, context(x, y), [1, 0]), null); assert.equal(rules.step(cross, context(9, 10), [1, 0]), null); assert.ok(rules.step(cross, context(10, 10), [1, 0]).over);
});

test('a broken trial is refused by the save', () => {
  const game = setOut(); follow(game, [[107, 26], [106, 26], [105, 26]]); closeDialog(game); const good = game.townQuests.trial.state; assert.ok(rules.valid(good));
  for (const bad of [{ ...good, woken: '00' }, { ...good, woken: '7' }, { ...good, trail: good.trail + good.trail }, { ...good, trail: 'zzzz' }, { ...good, trail: good.trail.slice(1) }, { ...good, at: 3 }, { ...good, more: 1 }, { ...good, at: '' }, { trail: '', at: '' }, { ...good, trail: 'x'.repeat(LIGHT * 4 + 4) }])
    assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, trial: { quest: quest.id, state: bad } } })), JSON.stringify(bad).slice(0, 80));
  assert.ok(trialIn(decode(encode(game)).game));
});

const fight = (act, heal = true) => {
  const game = ready(4), e = place('tale-fear'); game.townQuests.events.push('trial:spore.tale3', 'hear:spore.tale4:spore.folk-tally'); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'spore.peur');
  const first = game.ui.text[0], heard = []; let turns = 0; while (game.ui?.kind === 'combat' && turns < 40) { if (heal) game.player.hp = stats(game).maxHp; act(game); if (game.ui?.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
  return { game, turns, e, first, heard };
};
test('the Fear is not beaten, she is reassured: seven turns beside her', () => {
  const { game, turns, e, first, heard } = fight(one => combatAction(one, 'guard')); assert.match(first, /sera calmée dans 7 tours/); assert.equal(turns, 7); assert.deepEqual(heard, e.says); assert.deepEqual(game.ui.text, [e.dawn]);
  // Without any help, behind a guard, somebody of the country gets through.
  const bare = fight(one => combatAction(one, 'guard'), false); assert.ok(bare.game.defeated.includes(e.id) && bare.game.player.hp > 0, String(bare.game.player.hp));
});
test('she can be beaten too, and either way somebody small is there afterwards', () => {
  const { game, turns, e } = fight(one => { one.ui.hp = 1; combatAction(one, 'attack'); }); assert.ok(turns < 7 && game.defeated.includes(e.id));
  closeDialog(game); assert.equal(townQuestFor('spore.folk-fear', game)?.id, 'spore.tale4'); meet(game, 'folk-fear'); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes('spore.tale4'));
  assert.ok(ENEMIES['spore.peur'].element === 'eau');
});

test('one Fear at a time, one hole at a time, and the clerk comes with the Fear', () => {
  const game = ready(3), there = id => entities(game).some(e => e.id === 'spore.' + id), fears = ['tale-fear', 'folk-fear', 'folk-fear-near', 'folk-fear-hand'], holes = ['tale-hole', 'tale-hole-back', 'tale-hole-hand', 'tale-hole-crumbs'];
  const one = (list, id) => assert.deepEqual(list.filter(there), id ? [id] : [], id); one(fears, null); assert.ok(!there('folk-tally')); one(holes, 'tale-hole');
  game.townQuests.completed.push('spore.tale3'); game.townQuests.accepted.push('spore.tale4'); one(fears, 'tale-fear'); assert.ok(there('folk-tally'));
  game.defeated.push('spore.tale-fear'); one(fears, 'folk-fear'); game.townQuests.completed.push('spore.tale4'); one(fears, 'folk-fear');
  game.townQuests.accepted.push('spore.tale5'); one(fears, 'folk-fear-near'); game.townQuests.completed.push('spore.tale5');
  for (const value of ['back', 'hand', 'crumbs']) { game.townQuests.choices['spore.tale5'] = value; one(fears, value === 'hand' ? 'folk-fear-hand' : null); one(holes, 'tale-hole-' + value); }
});
