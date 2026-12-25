// The tale of the Ossuary: a skeleton put together on a sheet, a grief heard to the end, and where everybody stands.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, combatAction, stats, glide, trialHud } from '../src/engine.mjs';
import { TALES, TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import rules from '../src/ordeals/bone.mjs';

const AREA = 'bone.wild', QUEST = TOWN_QUEST_BY_ID['bone.tale3'], WON = 'trial:bone.tale3', SHEET = 'bone.tale-cadre';
const PLACES = ['tete', 'dos', 'poitrine', 'avant', 'arriere', 'queue'], RIGHT = { tete: 'crane', dos: 'echine', poitrine: 'cotes', avant: 'avant', arriere: 'arriere', queue: 'queue' }, STRANGERS = ['chat', 'brechet', 'ailes', 'lievre'];
const at = id => WORLD[AREA].entities.find(e => e.id === id), there = (game, id) => entities(game).some(e => e.id === id);
const start = () => { const game = createGame(); closeDialog(game); game.player.level = 42; game.area = AREA; game.visited.push(AREA); game.townQuests.accepted.push('bone.names', 'bone.diggers', 'bone.tale1', 'bone.tale2'); game.townQuests.completed.push('bone.names', 'bone.diggers', 'bone.tale1', 'bone.tale2'); return game; };
const pick = (game, find) => { const i = game.ui.choices.findIndex(typeof find === 'string' ? one => one.pick === find : find); assert.ok(i >= 0, JSON.stringify([find, game.ui])); return choose(game, i); };
/** Walks there for real, round everything that stands in the way, then looks. */
function walk(game, id) {
  closeDialog(game); const goal = entities(game).find(e => e.id === id); assert.ok(goal, id + ' is there');
  const area = WORLD[AREA], busy = new Set(entities(game).flatMap(e => Array.from({ length: e.wide ? 5 : 1 }, (_, i) => `${e.x + (e.wide ? i - 2 : 0)},${e.y}`))), first = [Math.round(game.x), Math.round(game.y)], from = new Map([[first.join(), null]]), line = [first];
  let end; for (const [x, y] of line) { if (Math.max(Math.abs(x - goal.x), Math.abs(y - goal.y)) <= 1) { end = [x, y]; break; } for (const [i, j] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const k = [x + i, y + j]; if (from.has(k.join()) || area.blocked[k[1]]?.[k[0]] !== false || busy.has(k.join())) continue; from.set(k.join(), [x, y]); line.push(k); } }
  assert.ok(end, 'a way to ' + id); const way = []; for (let k = end; k; k = from.get(k.join())) way.unshift(k);
  for (const [x, y] of way) for (let i = 0; i < 40 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.12; i++) glide(game, x - game.x, y - game.y, Math.min(0.2, Math.hypot(x - game.x, y - game.y)));
  assert.equal(game.ui, null, 'nothing stops the walk'); assert.ok(interact(game)); assert.equal(game.ui.title, goal.name, id); return way.length;
}
const begin = () => { let game = start(); const giver = at(QUEST.giver); Object.assign(game, { x: giver.x, y: giver.y + 1 }); assert.ok(interact(game)); pick(game, one => one.mode === 'accept'); closeDialog(game); assert.ok(interact(game)); pick(game, one => one.mode === 'trial'); assert.deepEqual(game.ui.text, QUEST.trial.text); closeDialog(game); return game; };
const state = game => game.townQuests.trial?.state, reload = game => { closeDialog(game); return decode(encode(game)).game; };
const take = (game, bone) => { const far = walk(game, 'bone.tale-os-' + bone); pick(game, 'take'); assert.equal(game.ui, null); assert.ok(!there(game, 'bone.tale-os-' + bone), 'It is in the hand'); return far; };
const hang = (game, bone, place) => { pick(game, 'hang:' + bone); pick(game, `hang:${bone}:${place}`); };
const call = (game, word) => { pick(game, 'call'); pick(game, 'call:' + word); };
/** Everything on the sheet, two bones at a time. */
function assemble(game, on) { let far = 0; const pairs = Object.entries(on); while (pairs.length) { const two = pairs.splice(0, 2); for (const [, bone] of two) far += take(game, bone); far += walk(game, SHEET); for (const [place, bone] of two) hang(game, bone, place); } return far; }

test('the skeleton is put together, called by the right word, and gets up', () => {
  let game = begin(), far = 0; assert.match(trialHud(game).text, /dans l'herbe/); assert.equal(trialHud(game).of, 6);
  far += take(game, 'crane') + take(game, 'avant'); assert.match(trialHud(game).text, /le crâne long et les pattes torses/);
  game = reload(game); assert.deepEqual(state(game), { on: {}, held: ['crane', 'avant'], falls: 0 }); assert.ok(!there(game, 'bone.tale-os-crane'));
  far += walk(game, SHEET); hang(game, 'crane', 'tete'); hang(game, 'avant', 'avant'); assert.equal(trialHud(game).lit, 2); assert.ok(!game.ui.choices.some(one => one.pick === 'call'), 'Not before it is whole');
  far += assemble(game, { dos: 'echine', poitrine: 'cotes' }); far += assemble(game, { arriere: 'arriere', queue: 'queue' });
  assert.ok(far > 40 && far < 260, `${far} pas`); assert.match(trialHud(game).text, /appelez/);
  call(game, 'pied'); assert.match(game.ui.text[0], /têtu/); call(game, 'minou'); assert.match(game.ui.text[0], /soupir/); assert.equal(state(game).falls, 0, 'A wrong word costs nothing');
  call(game, 'promener'); assert.match(game.ui.text[0], /basset/); assert.equal(game.ui.choices.length, 0);
  assert.ok(game.townQuests.events.includes(WON) && !game.townQuests.trial); assert.ok(townQuestStatus(game, QUEST).ready); closeDialog(game);
  assert.ok(there(game, 'bone.tale-tibia') && !there(game, SHEET) && !entities(game).some(e => e.look === 'bone-os'));
  walk(game, QUEST.giver); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes('bone.tale3'));
});

test('a stranger among the bones is not refused: it shows when it gets up, or when it hears its own word', () => {
  const game = begin(); assemble(game, { ...RIGHT, tete: 'chat' });
  call(game, 'minou'); assert.match(game.ui.text[0], /crâne rond/); call(game, 'promener');
  assert.match(game.ui.text[1], /crâne rond/); assert.match(game.ui.text[2], /Un seul ne va pas.*Encore trois chutes/); assert.deepEqual(state(game).on, { ...RIGHT, tete: 'chat' }); assert.equal(state(game).falls, 1);
  // The right one takes its place, and the other comes back to the hand.
  take(game, 'crane'); walk(game, SHEET); hang(game, 'crane', 'tete'); assert.deepEqual(state(game).held, ['chat']); call(game, 'promener'); assert.ok(game.townQuests.events.includes(WON));
});

test('two hands, no more: a third bone is exchanged, and the one left goes back where it was', () => {
  const game = begin(); take(game, 'lievre'); take(game, 'chat'); walk(game, 'bone.tale-os-crane'); assert.ok(!game.ui.choices.some(one => one.pick === 'take')); pick(game, 'swap:lievre');
  assert.deepEqual(state(game).held, ['chat', 'crane']); assert.ok(there(game, 'bone.tale-os-lievre'));
  walk(game, SHEET); hang(game, 'chat', 'queue'); pick(game, 'unhook'); pick(game, 'unhook:queue'); assert.deepEqual(state(game).on, {}); assert.deepEqual(state(game).held, ['crane', 'chat']);
  walk(game, 'bone.tale-os-lievre'); pick(game, 'leave'); assert.equal(game.ui, null); assert.deepEqual(state(game).held, ['crane', 'chat']);
});

test('the fourth fall is one too many: Gaetan helps, and everything begins again', () => {
  const game = begin(); assemble(game, { ...RIGHT, avant: 'arriere', arriere: 'avant' });
  for (let i = 1; i < 4; i++) { call(game, 'promener'); assert.equal(state(game).falls, i); assert.match(game.ui.text[3], /deux qui ne vont pas/); assert.ok(reload(structuredClone(game)).townQuests.trial.state.falls === i); }
  call(game, 'promener'); assert.match(game.ui.text.at(-2), /quatrième chute/); assert.ok(!game.townQuests.trial && !game.townQuests.events.includes(WON)); closeDialog(game);
  assert.equal(entities(game).filter(e => e.look === 'bone-os').length, 10, 'All back in the grass'); walk(game, 'bone.tale-os-crane'); assert.match(game.ui.text[0], /Gaétan/);
  walk(game, QUEST.giver); pick(game, one => one.mode === 'trial'); assert.deepEqual(state(game), { on: {}, held: [], falls: 0 });
});

test('every bone in every place says something of its own, and every line can be drawn', () => {
  const bones = [...Object.values(RIGHT), ...STRANGERS], said = new Set(), ink = lines => { for (const line of lines) { assert.match(line, /^[ -~À-ÿŒœ]+$/); assert.ok(!line.includes('#') && !line.includes('undefined'), line); } };
  const ruled = rules.begin(); for (const bone of bones) { const told = rules.touch(ruled, 'bone.tale-os-' + bone); ink([...told.text, ...told.choices.map(one => one.label)]); }
  for (const place of PLACES) for (const bone of bones.filter(one => one !== RIGHT[place])) {
    // The bone whose place is taken goes where the other one was.
    const on = { ...RIGHT, [place]: bone }, from = PLACES.find(one => one !== place && RIGHT[one] === bone); if (from) on[from] = 'chat'; const one = { on, held: [], falls: 0 };
    const told = rules.choose(one, SHEET, 'call:promener'); assert.ok(!told.done, `${place} ${bone}`); ink([...told.text, ...told.choices.map(c => c.label)]); said.add(told.text.slice(1, 3).find(line => line !== told.text[0]) + place + bone);
    for (const word of ['minou', 'grain', 'pied', 'mains']) ink(rules.choose(one, SHEET, 'call:' + word).text);
  }
  assert.ok(rules.choose({ on: { ...RIGHT }, held: [], falls: 3 }, SHEET, 'call:promener').done, 'The right one always gets up');
  assert.equal(said.size, PLACES.length * (bones.length - 1)); ink([rules.hud(ruled).word, rules.hud(ruled).text]);
});

test('a broken skeleton is refused by the save', () => {
  const game = begin(); take(game, 'crane'); closeDialog(game); assert.ok(decode(encode(game)).game);
  const good = state(game), bad = change => assert.throws(() => decode(encode({ ...game, townQuests: { ...game.townQuests, trial: { quest: QUEST.id, state: { ...good, ...change } } } })), JSON.stringify(change));
  for (const change of [{ held: ['crane', 'chat', 'ailes'] }, { held: ['femur'] }, { held: 'crane' }, { on: { tete: 'crane' } }, { on: { nez: 'chat' } }, { on: { tete: 'chat', dos: 'chat' } }, { on: ['chat'] }, { on: null }, { falls: 4 }, { falls: -1 }, { falls: 0.5 }, { extra: 1 }, { on: { constructor: 'chat' } }]) bad(change);
  assert.equal(rules.choose(rules.begin(), SHEET, 'hang:crane:tete'), null, 'Nothing is hung that is not held'); assert.equal(rules.choose(rules.begin(), SHEET, 'call:promener'), null);
});

test('the skeleton grows on the sheet, bone by bone', () => {
  const library = new ModelLibrary(), game = begin(), drawn = () => entityLook(library, at(SHEET), { game }).parts.length, sizes = [drawn()];
  for (const place of PLACES) { state(game).on[place] = RIGHT[place]; sizes.push(drawn()); } for (let i = 1; i < sizes.length; i++) assert.ok(sizes[i] > sizes[i - 1], sizes.join());
  const shapes = [...Object.values(RIGHT), ...STRANGERS].map(bone => JSON.stringify(entityLook(library, at('bone.tale-os-' + bone), { game }).parts)); assert.equal(new Set(shapes).size, 10, 'Ten different bones');
});

const facing = () => { const game = start(); game.townQuests.accepted.push('bone.tale3', 'bone.tale4'); game.townQuests.completed.push('bone.tale3'); game.townQuests.events.push(WON); const e = at('bone.tale-chagrin'); Object.assign(game, { x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); return { game, e }; };
test('the Grief can be heard to the end, or beaten', () => {
  const { game, e } = facing(), heard = []; assert.equal(game.ui.enemyId, 'bone.chagrin'); assert.match(game.ui.text[0], /tout dit dans 6 tours/);
  let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); if (game.ui.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
  assert.equal(turns, 6); assert.deepEqual(heard, e.says); assert.deepEqual(game.ui.text, [e.dawn]); assert.ok(game.defeated.includes(e.id));
  const strong = facing(); strong.game.ui.hp = 1; combatAction(strong.game, 'attack'); assert.ok(strong.game.defeated.includes(e.id));
});
test('six turns can be held by a traveller of that level, on guard, without help', () => {
  const { game } = facing(); let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { combatAction(game, 'guard'); turns++; }
  assert.equal(turns, 6); assert.ok(game.player.hp > 0 && game.defeated.includes('bone.tale-chagrin'), `${game.player.hp} PV`);
});

test('one dog, one grave, one board, one trail: never two at a time', () => {
  const game = start(), seen = prefix => entities(game).filter(e => e.id.startsWith('bone.' + prefix)).map(e => e.id.slice(5)), check = (dog, others) => { assert.deepEqual(seen('tale-tibia'), dog); assert.equal(new Set(entities(game).map(e => e.x + ',' + e.y)).size, entities(game).length); if (others) for (const [prefix, id] of others) assert.deepEqual(seen(prefix), id); };
  check([], [['tale-tombe', ['tale-tombe']], ['tale-pas', ['tale-pas']], ['tale-panneau', ['tale-panneau']], ['folk-tally', []], ['tale-chagrin', []], ['tale-os', []]]);
  game.townQuests.accepted.push('bone.tale3'); assert.equal(seen('tale-os').length, 10);
  game.townQuests.events.push(WON); check(['tale-tibia'], [['tale-os', []], ['tale-cadre', []]]);
  game.townQuests.accepted.push('bone.tale4'); check(['tale-tibia-bassin'], [['folk-tally', ['folk-tally']], ['tale-chagrin', ['tale-chagrin']]]);
  game.defeated.push('bone.tale-chagrin'); check(['tale-tibia-eloi'], [['folk-tally', ['folk-tally']]]);
  for (const [value, dog, grave] of [['whole', [], ['tale-tombe-whole']], ['walk', ['tale-tibia-walk'], ['tale-tombe-walk']], ['share', ['tale-tibia-share'], []]]) {
    game.townQuests.choices['bone.tale5'] = value; check(dog, [['tale-tombe', grave], ['tale-pas', ['tale-pas-' + value]], ['tale-panneau', ['tale-panneau-' + value]], ['folk-tally', []]]);
  }
  assert.equal(TALES.bone.steps.length, 5); assert.equal(ITEMS.laisse.from.errand, 'bone.tale5');
});
