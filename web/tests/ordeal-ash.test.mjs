// L'homme qui disait oui: the weighing, played for real, and those who come and go around it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, combatAction, stats, glide, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { noticeLook } from '../src/gfx/notice-looks.mjs';
import rules from '../src/ordeals/ash.mjs';
import { encode, decode } from '../src/save.mjs';

const QUEST = TOWN_QUEST_BY_ID['ash.tale3'], PLACE = new Map(WORLD['ash.wild'].entities.map(e => [e.id, e])), LEFT = 'ash.tale-pan-left', RIGHT = 'ash.tale-pan-right', FOOT = 'ash.tale-scale', w = name => 'ash.tale-w-' + name;
const NAMES = ['ball', 'shoe', 'keys', 'feather', 'oath'];
const there = game => new Set(entities(game).map(e => e.id));
const reload = game => (closeDialog(game), decode(encode(game)).game);
/** Goes to something and presses E. Returns what is said, if anything is. */
function touch(game, id) { closeDialog(game); const e = PLACE.get(id); assert.ok(there(game).has(id), id + ' is there'); Object.assign(game, { area: 'ash.wild', x: e.x, y: e.y }); assert.ok(interact(game), id); return game.ui; }
const pick = (game, find) => { const at = game.ui.choices.findIndex(find); assert.ok(at >= 0, JSON.stringify(game.ui)); return choose(game, at); };
const take = (game, name, pan) => { touch(game, pan); pick(game, one => one.pick === name); };
const put = (game, name, pan) => { touch(game, w(name)); return touch(game, pan); };
const state = game => game.townQuests.trial?.state;
function ready() {
  const game = createGame(); closeDialog(game); game.player.level = 30; game.area = 'ash.wild'; game.visited.push('ash.wild');
  game.townQuests.completed.push('ash.irons', 'ash.marks', 'ash.tale1', 'ash.tale2'); game.townQuests.accepted.push('ash.irons', 'ash.marks', 'ash.tale1', 'ash.tale2');
  return game;
}
function set() { const game = ready(); touch(game, QUEST.giver); pick(game, one => one.mode === 'accept'); touch(game, QUEST.giver); pick(game, one => one.mode === 'trial'); assert.deepEqual(game.ui.text, QUEST.trial.text); closeDialog(game); return game; }
const lean = (left, right) => { const one = { held: null, left: [...left], right: [], lean: -2, notes: [] }; for (const name of right) { one.held = name; rules.touch(one, RIGHT); } return one.lean; };

test('the weighing: carried one at a time, seen leaning, saved in the middle, and won', () => {
  let game = set(); assert.equal(state(game).lean, -2); assert.match(trialHud(game).word, /à gauche, franchement/); assert.equal(trialHud(game).lit, 12);
  assert.equal(touch(game, w('shoe')), null, 'Taking says nothing: the line on screen does'); assert.ok(!there(game).has(w('shoe'))); assert.match(trialHud(game).text, /fer à cheval/);
  touch(game, w('feather')); assert.ok(there(game).has(w('shoe')) && !there(game).has(w('feather')), 'One thing at a time');
  touch(game, RIGHT); assert.equal(state(game).lean, 2); assert.equal(trialHud(game).lit, 11); assert.ok(!there(game).has(w('feather')), 'It lies on the pan');
  game = reload(game); assert.deepEqual(state(game).right, ['feather']);
  put(game, 'ball', LEFT); assert.equal(state(game).lean, 1); assert.match(trialHud(game).word, /à droite, à peine/);
  assert.ok(touch(game, FOOT).text.some(line => line.startsWith('2. Avec le non : le boulet. À droite : la plume.')), 'The clerk keeps the list');
  take(game, 'ball', LEFT); assert.equal(state(game).held, 'ball'); assert.equal(state(game).notes.length, 2, 'Taking back is free'); touch(game, FOOT); pick(game, one => one.pick === 'drop'); assert.equal(state(game).held, null);
  put(game, 'shoe', LEFT); game = reload(game); assert.equal(put(game, 'ball', RIGHT).text.length, 3);
  assert.equal(state(game), undefined); assert.ok(game.townQuests.events.includes('trial:ash.tale3')); assert.ok(townQuestStatus(game, QUEST).ready);
  game = reload(game); assert.ok(there(game).has('ash.tale-scale-flat')); assert.ok(![FOOT, LEFT, RIGHT, ...NAMES.map(w)].some(id => there(game).has(id)));
  touch(game, QUEST.giver); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes('ash.tale3'));
});

test('twelve weighings, not one more; then it starts again from nothing', () => {
  let game = set();
  touch(game, w('oath'));
  for (let i = 0; i < 12; i++) { touch(game, RIGHT); if (i < 11) { assert.equal(state(game).notes.length, i + 1); game = reload(game); take(game, 'oath', RIGHT); } }
  assert.match(game.ui.text[2], /de quel côté/); assert.equal(state(game), undefined); assert.ok(!game.townQuests.events.includes('trial:ash.tale3'));
  game = reload(game); assert.equal(touch(game, LEFT).text[1], PLACE.get(LEFT).text[1], 'It says who gives the start');
  touch(game, QUEST.giver); pick(game, one => one.mode === 'trial'); assert.deepEqual(state(game), rules.begin());
});

test('one way out only, on both pans; the tempting one misses by a grain, on each side', () => {
  const ways = [];
  for (let n = 0; n < 243; n++) { const at = NAMES.map((_, i) => Math.floor(n / 3 ** i) % 3), left = NAMES.filter((_, i) => at[i] === 1), right = NAMES.filter((_, i) => at[i] === 2); if (right.length && lean(left, right) === 0) ways.push([left, right]); }
  assert.deepEqual(ways, [[['shoe'], ['ball', 'feather']]]);
  assert.equal(lean([], ['shoe']), -1); assert.equal(lean([], ['shoe', 'ball']), 1); assert.equal(lean([], ['keys']), 1);
  // Reasoning is enough: these seven weighings say everything, and five are left to use it.
  assert.deepEqual([[[], ['shoe']], [[], ['shoe', 'ball']], [[], ['keys']], [[], ['feather']], [['ball'], ['feather']], [['shoe'], ['feather']], [['shoe'], ['feather', 'ball']]].map(one => lean(...one)), [-1, 1, 1, 2, 1, -2, 0]);
});

test('empty pans, full hands, and walking into things', () => {
  const game = set(); assert.equal(touch(game, RIGHT).choices.length, 0); assert.match(touch(game, LEFT).text[0], /Il ne veut pas/); assert.match(touch(game, FOOT).text[0], /Rien pour l'instant/);
  const shoe = PLACE.get(w('shoe')); closeDialog(game); Object.assign(game, { x: shoe.x - 1.4, y: shoe.y }); let hit = null; for (let i = 0; i < 12 && !hit; i++) hit = glide(game, 1, 0, 0.1).contact; assert.equal(hit?.id, w('shoe')); assert.equal(state(game).held, 'shoe');
  touch(game, RIGHT); put(game, 'keys', LEFT); touch(game, RIGHT); pick(game, one => one.pick === 'stay'); assert.deepEqual(state(game).right, ['shoe']);
  touch(game, FOOT); pick(game, one => one.pick === 'clear'); assert.deepEqual([state(game).left, state(game).right, state(game).lean, state(game).notes.length], [[], [], -2, 2]);
  // Lifting the thing too many may be what makes it level.
  put(game, 'shoe', LEFT); put(game, 'ball', RIGHT); put(game, 'keys', RIGHT); put(game, 'feather', RIGHT); take(game, 'keys', RIGHT); assert.ok(game.townQuests.events.includes('trial:ash.tale3'));
});

test('a broken state is refused', () => {
  const good = { held: 'ball', left: ['shoe'], right: ['feather'], lean: -2, notes: ['shoe|feather'] }; assert.equal(rules.valid(good), true); assert.equal(rules.valid(rules.begin()), true);
  for (const bad of [{ held: 'anvil' }, { held: 'shoe' }, { left: ['shoe', 'shoe'] }, { left: 'shoe' }, { lean: 0 }, { lean: 1 }, { notes: Array(12).fill('shoe|feather') }, { notes: ['shoe'] }, { notes: ['|'] }, { notes: ['shoe|toString'] }, { notes: ['shoe|ball+feather'] }, { more: 1 }, { right: ['constructor'] }, { held: undefined }]) assert.equal(rules.valid({ ...good, ...bad }), false, JSON.stringify(bad));
  const game = set(); game.townQuests.trial.state.lean = 1; assert.throws(() => decode(encode(game)));
});

test('the beam is seen leaning, and what is weighed is seen on the pans', () => {
  const game = set(), look = id => noticeLook(PLACE.get(id), game), height = id => look(id).parts.find(part => part.model === 'tube').y;
  const low = height(LEFT); assert.ok(low < height(RIGHT) - 1); const bare = look(RIGHT).parts.length;
  put(game, 'shoe', RIGHT); const near = height(RIGHT) - height(LEFT); assert.ok(near > 0.3 && near < 1, 'A single grain leans less'); assert.ok(look(RIGHT).parts.length > bare);
  put(game, 'ball', RIGHT); assert.ok(height(RIGHT) < height(LEFT));
});

test('the Good Will: she has offered everything after six turns, or she is taken apart', () => {
  const { id, hold, says, dawn } = PLACE.get('ash.tale-goodwill');
  const meet = () => { const game = ready(); assert.ok(!there(game).has(id)); game.townQuests.completed.push('ash.tale3'); game.townQuests.accepted.push('ash.tale3', 'ash.tale4'); Object.assign(game, { x: PLACE.get(id).x, y: PLACE.get(id).y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'ash.volonte'); assert.match(game.ui.text[0], /tout proposé dans 6 tours/); return game; };
  const held = meet(), heard = []; let turns = 0;
  while (held.ui?.kind === 'combat' && turns < 20) { held.player.hp = stats(held).maxHp; combatAction(held, 'guard'); if (held.ui.kind === 'combat') heard.push(held.ui.text.find(line => says.includes(line))); turns++; }
  assert.equal(turns, hold); assert.deepEqual(heard, says); assert.deepEqual(held.ui.text, [dawn]); closeDialog(held); assert.ok(there(held).has('ash.folk-goodwill') && !there(held).has(id)); assert.ok(ENEMIES['ash.volonte']);
  const beaten = meet(); beaten.ui.hp = 1; combatAction(beaten, 'attack'); assert.ok(beaten.defeated.includes(id)); reload(beaten);
});

test('nobody stands in two places, and the forge has one door at a time', () => {
  const game = ready(), both = () => [there(game).has('ash.folk-maud'), there(game).has('ash.folk-maud-forge')], doors = ['', '-him', '-door', '-maud'].map(end => 'ash.tale-forge' + end);
  assert.deepEqual(both(), [true, false]); assert.ok(!there(game).has('ash.folk-tally')); game.townQuests.accepted.push('ash.tale3'); assert.deepEqual(both(), [false, true]); assert.ok(there(game).has('ash.folk-tally')); assert.ok(!there(game).has('ash.tale-ball') && there(game).has(w('ball')), 'The irons came in the barrow');
  assert.deepEqual(doors.map(id => there(game).has(id)), [true, false, false, false]);
  for (const [i, value] of ['him', 'door', 'maud'].entries()) { game.townQuests.choices['ash.tale5'] = value; assert.deepEqual(doors.map(id => there(game).has(id)), doors.map((_, j) => j === i + 1)); assert.deepEqual(both(), [false, true]); }
});

test('what has to be reached can be, during the weighing as before and after it', () => {
  const area = WORLD['ash.wild'];
  for (const events of [[], ['trial:ash.tale3']]) {
    const game = ready(); game.townQuests.accepted.push('ash.tale3', 'ash.tale4'); game.townQuests.events.push(...events);
    const solid = entities(game).filter(e => !['portal', 'enemy', 'herb', 'chest', 'resource', 'crop'].includes(e.type)), shut = new Set(solid.flatMap(e => { const wide = Math.floor(e.wide || 0); return Array.from({ length: wide * 2 + 1 }, (_, i) => `${e.x - wide + i},${e.y}`); }));
    const seen = new Set(['2,32']), line = [[2, 32]]; for (const [x, y] of line) for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = i + ',' + j; if (area.blocked[j]?.[i] === false && !shut.has(k) && !seen.has(k)) { seen.add(k); line.push([i, j]); } }
    for (const e of entities(game).filter(e => /tale-|folk-/.test(e.id) && !e.id.includes('town'))) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => seen.has(`${e.x + i},${e.y + j}`)), e.id);
  }
});
