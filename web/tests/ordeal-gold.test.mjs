// "Une nuit de congé": six piglets walked into a pen, for real, through the engine. Then the mule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, glide, combatAction, stats, trialIn, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import rules from '../src/ordeals/gold.mjs';

const AREA = 'gold.wild', QUEST = 'gold.tale3', quest = TOWN_QUEST_BY_ID[QUEST], { trial: told } = quest;
const spot = id => WORLD[AREA].entities.find(e => e.id === id), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pick = (game, mode) => { const at = game.ui.choices.findIndex(one => one.mode === mode); assert.ok(at >= 0, JSON.stringify(game.ui)); choose(game, at); };
const meet = (game, id) => { closeDialog(game); const e = entities(game).find(one => one.id === id); assert.ok(e, id); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game)); assert.equal(game.ui.title, e.name); };
const reload = game => { closeDialog(game); return decode(encode(game)).game; };
function ready() {
  const game = createGame(); closeDialog(game); game.player.level = 37; game.area = AREA; game.visited.push(AREA);
  for (const id of ['gold.tally', 'gold.tale1', 'gold.tale2']) { game.townQuests.accepted.push(id); game.townQuests.completed.push(id); }
  meet(game, quest.giver); pick(game, 'accept'); return game;
}
function set(game) { meet(game, quest.giver); pick(game, 'trial'); assert.deepEqual(game.ui.text, told.text); closeDialog(game); Object.assign(game, { x: 63, y: 57 }); return game; }
const pigs = game => trialIn(game).state.pigs, home = game => pigs(game).filter(pig => pig[2] === 1).length;
/** One small stride, on eight directions like the keys, along whatever is in the way. */
function stride(game, [x, y]) {
  const turn = Math.round(Math.atan2(y - game.y, x - game.x) / (Math.PI / 4)) * Math.PI / 4;
  return glide(game, Math.cos(turn), Math.sin(turn), 0.1);
}
/** The simple way: take the farthest from the gate, go round by the edge of the field, walk it home. */
function shepherd(game) {
  const me = [game.x, game.y], loose = pigs(game).filter(pig => pig[2] === 0); if (!loose.length) return [game.x + 1, game.y];
  // North of the pen is a blind alley: whoever hides there is brought back out first.
  const stray = pig => pig[0] < 63 && pig[1] < 61.6, goal = pig => (stray(pig) ? [68, 60] : [61, 63.5]);
  const pig = loose.reduce((best, one) => (far(one, goal(one)) + (stray(one) ? 50 : 0) > far(best, goal(best)) + (stray(best) ? 50 : 0) ? one : best));
  const to = goal(pig), d = far(pig, to) || 1, side = pig[0] < to[0] ? -1 : 1, behind = [pig[0] + (pig[0] - to[0]) / d * 2.1, pig[1] + (pig[1] - to[1]) / d * 2.1];
  if ((me[0] - pig[0]) * side > 0.6 || far(me, behind) < 1.2) return behind;
  // North of the scarecrow, or south of the field once past the two trees.
  const edge = side < 0 || me[1] < 61.5 || me[0] < 69.5 ? 54.6 : 67.3;
  return Math.abs(me[1] - edge) > 0.3 ? [me[0], edge] : [pig[0] + side * 4, edge];
}
const nearest = game => pigs(game).filter(pig => pig[2] !== 1).reduce((a, b) => (far(b, [game.x, game.y]) < far(a, [game.x, game.y]) ? b : a));
function walk(game, way, most, until = () => false) { let n = 0; while (n < most && !game.ui && trialIn(game) && !until(game)) { stride(game, way(game)); n++; } return n; }

test('the field is open, the pen is shut on three sides, and nothing hostile stands in the way', () => {
  for (let y = 57; y <= 65; y++) for (let x = 63; x <= 86; x++) assert.ok(walkable(AREA, x, y), x + ',' + y);
  for (let y = 62; y <= 65; y++) { assert.ok(!walkable(AREA, 56, y)); for (let x = 57; x <= 62; x++) assert.ok(walkable(AREA, x, y), x + ',' + y); }
  for (let x = 56; x <= 62; x++) for (const y of [61, 66]) assert.ok(!walkable(AREA, x, y), x + ',' + y);
  const game = set(ready()); assert.deepEqual(entities(game).filter(e => e.type === 'enemy' && e.x > 52 && e.x < 90 && e.y > 53 && e.y < 69).map(e => e.id), []);
  rules.begin().pigs.forEach(([x, y], i) => { const e = spot('gold.tale-pig-' + (i + 1)); assert.deepEqual([e.x, e.y], [x, y], 'They start where they are seen'); assert.ok(walkable(AREA, x, y)); });
});

test('a simple shepherd wins from several places, in a reasonable walk, saved and read on the way', () => {
  for (const from of [[63, 57], [64, 67], [75, 56], [88, 62], [66, 60], [78, 67]]) {
    let game = set(ready()); Object.assign(game, { x: from[0], y: from[1] }); assert.equal(trialHud(game).lit, 0);
    let n = walk(game, shepherd, 6000, one => home(one) >= 2); assert.ok(home(game) >= 2, JSON.stringify(trialIn(game)?.state));
    const before = structuredClone(trialIn(game).state); game = reload(game); assert.deepEqual(trialIn(game).state, before); assert.equal(trialHud(game).lit, home(game));
    n += walk(game, shepherd, 6000);
    assert.deepEqual(game.ui?.title, quest.name, `${from} : ${JSON.stringify(trialIn(game)?.state)}`); assert.match(game.ui.text[0], /Le dernier porcelet/); assert.equal(trialIn(game), null);
    assert.ok(n > 700 && n < 4000, `${from} : ${n / 10} cases`); assert.ok(townQuestStatus(game, quest).ready);
    const there = entities(game).map(e => e.id); assert.ok(there.includes('gold.tale-litter') && !there.some(id => id.startsWith('gold.tale-pig-')));
    game = reload(game); meet(game, quest.giver); pick(game, 'claim'); assert.ok(game.townQuests.completed.includes(QUEST));
  }
});

test('running after them loses, costs nothing, and can be begun again', () => {
  const game = set(ready()), gold = game.player.gold, hp = game.player.hp; let warned = false;
  walk(game, nearest, 4000, one => { warned ||= trialHud(one).alert; return false; });
  assert.ok(warned, 'The screen says so before they cry'); assert.match(game.ui.text[0], /Ysée sursaute/); assert.match(game.ui.text.at(-1), /autre départ/); assert.equal(trialIn(game), null);
  assert.ok(!townQuestStatus(game, quest).ready); assert.deepEqual([game.player.gold, game.player.hp], [gold, hp]);
  set(game); assert.equal(trialIn(game).state.cries, 0); assert.equal(home(game), 0);
});

test('nobody is stuck for good: whatever is done to them first, they can still be brought home', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const game = set(ready()); let n = seed * 7919, goal = [70, 60];
    // Somebody who walks at random among them, for a long time.
    for (let i = 0; i < 2500 && !game.ui; i++) {
      if (i % 25 === 0) { n = (n * 48271) % 2147483647; goal = [54 + n % 34, 55 + Math.floor(n / 97) % 13]; }
      stride(game, goal); const state = trialIn(game)?.state; if (state && state.cries > 2) state.cries = 0;
      if (state) { assert.ok(rules.valid(state), JSON.stringify(state)); for (const [x, y, mood] of state.pigs) if (mood === 0) assert.ok(walkable(AREA, Math.round(x), Math.round(y)), `${seed} : ${x},${y}`); }
    }
    if (game.ui) { assert.match(game.ui.text[0], /Le dernier porcelet/); continue; }
    walk(game, one => { const state = trialIn(one).state; if (state.cries > 2) state.cries = 0; return shepherd(one); }, 9000);
    assert.match(game.ui?.text[0] || JSON.stringify([game.x, game.y, trialIn(game)?.state]), /Le dernier porcelet/, 'seed ' + seed);
  }
});

test('they run from whoever is near, stop when left alone, and a corner sends one back to the others', () => {
  const still = { hero: { x: 40, y: 60 }, steps: 0, free: (x, y) => walkable(AREA, x, y) }, at = (x, y) => ({ ...still, hero: { x, y } });
  let state = rules.begin(); const before = structuredClone(state); for (let i = 0; i < 50; i++) assert.equal(rules.step(state, still, [1, 0]), null); assert.deepEqual(state, before);
  const first = state.pigs[0]; for (let i = 0; i < 12; i++) rules.step(state, at(75.5, 64.5), [-1, 0]); assert.ok(first[0] < 72.6, 'West of where it was, away from the traveller');
  // Alone in the south-east corner, held close: one cry, then the way back.
  state = rules.begin(); const pig = state.pigs[3]; pig[0] = 86; pig[1] = 65.4; const said = rules.step(state, at(85.4, 64.9), [1, 1]); assert.match(said.log, /^Jeudi crie/); assert.equal(state.cries, 1);
  for (let i = 0; i < 40; i++) rules.step(state, at(85.4, 64.9), [1, 1]); assert.equal(pig[2], 0); assert.ok(pig[0] < 85 || pig[1] < 64, JSON.stringify(pig)); assert.equal(state.cries, 1);
});

test('at arm\'s length, a piglet only stares, and a broken state is refused', () => {
  const game = set(ready()); const [x, y] = pigs(game)[2]; Object.assign(game, { x: x - 1, y }); assert.ok(interact(game)); assert.equal(game.ui, null); assert.match(game.log.at(-1), /Mercredi vous regarde/);
  const good = trialIn(game).state, broken = change => { const state = structuredClone(good); change(state); assert.equal(!!rules.valid(state), false); assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, trial: { quest: QUEST, state } } }))); };
  assert.equal(rules.valid(good), true);
  broken(s => { s.pigs.pop(); }); broken(s => { s.pigs[0][0] = 300; }); broken(s => { s.pigs[1][1] = 'x'; }); broken(s => { s.pigs[2][2] = 1.5; }); broken(s => { s.pigs[2] = null; }); broken(s => { s.cries = 4; }); broken(s => { s.cries = -1; }); broken(s => { s.more = 1; }); broken(s => { delete s.pigs; }); broken(s => { for (const pig of s.pigs) pig[2] = 1; });
});

test('before the start, the piglets say who they are', () => {
  const game = ready(); closeDialog(game); for (const [i, name] of ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'].entries()) { meet(game, 'gold.tale-pig-' + (i + 1)); assert.match(game.ui.title, new RegExp('^' + name)); }
});

test('Brave thanks everybody, one a turn: hearing him out is enough, beating him too', () => {
  const fight = act => {
    const game = createGame(); closeDialog(game); game.player.level = 38; game.area = AREA; game.townQuests.accepted.push('gold.tale4'); const e = spot('gold.tale-mule'); Object.assign(game, { x: e.x, y: e.y });
    game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'gold.brave'); assert.match(game.ui.text[0], /fini de remercier dans 7 tours/);
    const heard = []; let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; act(game); if (game.ui?.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
    return { game, heard, turns, e };
  };
  const held = fight(game => combatAction(game, 'guard')); assert.equal(held.turns, 7); assert.deepEqual(held.heard, held.e.says); assert.deepEqual(held.game.ui.text, [held.e.dawn]);
  const beaten = fight(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < 7);
  for (const { game } of [held, beaten]) { assert.ok(game.defeated.includes('gold.tale-mule')); closeDialog(game); const there = entities(game).map(e => e.id); assert.ok(there.includes('gold.folk-brave') && !there.includes('gold.tale-mule')); }
});

test('nobody is in two places, and the terraces change with the decision', () => {
  const game = createGame(); closeDialog(game); game.area = AREA; const there = id => entities(game).some(e => e.id === 'gold.' + id), all = ids => ids.map(there).join();
  const ysee = ['folk-ysee', 'folk-ysee-asleep'], left = ['tale-fence', 'tale-sheaf', 'tale-soup'], after = ['tale-chair', 'tale-fence-whole', 'tale-jar', 'tale-hammers'];
  assert.equal(all(ysee), 'true,false'); assert.equal(all(left), 'true,true,true'); assert.ok(!after.some(there) && !there('folk-tally') && !there('folk-brave') && !there('tale-mule'));
  game.townQuests.accepted.push(QUEST); assert.equal(all(ysee), 'false,true'); game.townQuests.events.push('trial:' + QUEST); assert.ok(there('tale-litter'));
  game.townQuests.completed.push(QUEST); assert.equal(all(ysee), 'true,false');
  game.townQuests.accepted.push('gold.tale4'); assert.ok(there('folk-tally') && there('tale-mule')); game.defeated.push('gold.tale-mule'); assert.ok(there('folk-brave'));
  for (const [value, seen] of [['whole', 'true,true,false,false'], ['change', 'false,false,true,false'], ['field', 'false,false,false,true']]) {
    game.townQuests.choices['gold.tale5'] = value; assert.equal(all(after), seen); assert.equal(all(left), 'false,false,false'); assert.ok(!there('folk-tally') && !there('tale-litter') && there('tale-litter-after'));
  }
});
