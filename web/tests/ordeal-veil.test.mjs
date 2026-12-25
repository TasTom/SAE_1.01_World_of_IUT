// The trial of the plates and the tale of the Veil, played through the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, glide, combatAction, stats, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { noticeLook } from '../src/gfx/notice-looks.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { SPECIES } from '../src/gfx/species.mjs';
import ORDEAL from '../src/ordeals/veil.mjs';
import { TRINKETS } from '../src/gear.mjs';

const AREA = WORLD['veil.wild'], QUEST = TOWN_QUEST_BY_ID['veil.tale3'], at = id => AREA.entities.find(e => e.id === 'veil.' + id), PLATES = ['bonne', 'nuit', 'nora', 'cest', 'moi'];
const start = () => { const game = createGame(); closeDialog(game); game.player.level = 32; game.area = 'veil.wild'; game.visited.push('veil.wild'); return game; };
const reload = game => (closeDialog(game), decode(encode(game)).game);
const said = game => game.ui?.text.join(' ') || '';
function meet(game, id) { closeDialog(game); const e = at(id); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game), id); assert.equal(game.ui.title, e.name); }
const pick = (game, mode) => { const i = game.ui.choices.findIndex(one => one.mode === mode); assert.ok(i >= 0, mode); choose(game, i); };
function begun(steps = 0) {
  const game = start(); game.steps = steps; game.townQuests.completed.push('veil.tale1', 'veil.tale2'); game.townQuests.accepted.push('veil.tale1', 'veil.tale2');
  meet(game, 'folk-fulbert'); pick(game, 'accept'); meet(game, 'folk-fulbert'); pick(game, 'trial'); assert.deepEqual(game.ui.text, QUEST.trial.text); closeDialog(game); return game;
}
/** Walks, really, from one cell to the next, around whoever stands there. */
function walkTo(game, goal, near = 1, watch = () => false) {
  const busy = new Set(entities(game).filter(e => e.type !== 'solid').map(e => e.x + ',' + e.y)), first = [Math.round(game.x), Math.round(game.y)], from = new Map([[first.join(), null]]), line = [first];
  for (const [x, y] of line) for (const [i, j] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const k = [x + i, y + j]; if (from.has(k.join()) || AREA.blocked[k[1]]?.[k[0]] !== false || busy.has(k.join())) continue; from.set(k.join(), [x, y]); line.push(k); }
  const end = line.find(([x, y]) => Math.abs(x - goal.x) + Math.abs(y - goal.y) <= near), way = []; assert.ok(end, 'There is a way'); for (let k = end; k; k = from.get(k.join())) way.unshift(k);
  for (const [x, y] of way) for (let n = 0; n < 60 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.1; n++) { glide(game, x - game.x, y - game.y, Math.min(0.1, Math.hypot(x - game.x, y - game.y))); if (watch()) return; }
}
/** Paces the hall until the plates fall silent, and writes down what was lit, as a player sees it. */
function listenTo(game) {
  const heard = [], { state } = game.townQuests.trial, look = () => {
    const lit = PLATES.filter(key => noticeLook(at('tale-plate-' + key), game).light); assert.ok(lit.length < 2, 'One voice at a time');
    if (lit.length && lit[0] !== heard.at(-1)) { heard.push(lit[0]); assert.match(trialHud(game).text, new RegExp(at('tale-plate-' + lit[0]).name.split(' ').at(-1))); }
    return state.turn !== 'listen';
  };
  for (let turns = 0; state.turn === 'listen'; turns++) { assert.ok(turns < 20, 'They do fall silent'); walkTo(game, { x: 78, y: turns % 2 ? 24 : 28 }, 0, look); }
  return heard;
}
const touch = (game, key) => { walkTo(game, at('tale-plate-' + key)); assert.ok(interact(game)); };
const order = (heard, round) => (round === 2 ? heard.toReversed() : heard);

for (const from of [0, 1, 3, 6]) test(`three, four, five words: heard, then walked back (from step ${from})`, () => {
  let game = begun(from); const before = game.steps; let walked = 0;
  for (const [round, size] of [3, 4, 5].entries()) {
    const heard = listenTo(game); assert.equal(heard.length, size); game = reload(game);
    assert.equal(trialHud(game).word, 'À vous.'); if (round === 2) assert.match(trialHud(game).text, /dernier mot entendu/);
    for (const [i, key] of order(heard, round).entries()) {
      touch(game, key);
      if (i < size - 1) {
        assert.ok(!game.ui); assert.equal(trialHud(game).lit, i + 1); assert.ok(noticeLook(at('tale-plate-' + key), game).light, 'It stays lit');
        interact(game); assert.ok(!game.ui && game.townQuests.trial.state.left === 3, 'Touching it twice costs nothing'); game = reload(game);
      }
    }
    assert.ok(game.ui && !said(game).includes('undefined')); if (round === 1) assert.match(said(game), /le dernier en premier/);
    if (round < 2) closeDialog(game);
  }
  walked = game.steps - before; assert.ok(walked > 80 && walked < 700, `${walked} pas`);
  assert.ok(!game.townQuests.trial && game.townQuests.events.includes('trial:veil.tale3')); assert.match(said(game), /grosse voix/);
  meet(game, 'folk-tally'); assert.match(said(game), /4 124/); assert.ok(townQuestStatus(game, QUEST).ready); meet(game, 'folk-fulbert'); pick(game, 'claim'); assert.match(said(game), /'Ça suf\.\.\.' Quatre fois/);
  game = reload(game); assert.ok(game.townQuests.completed.includes('veil.tale3')); meet(game, 'tale-plate-moi'); assert.match(said(game), /insistez pas/);
});

test('two mistakes are forgiven, the third is not, and it can be begun again', () => {
  let game = begun(); const wrong = () => { const line = listenTo(game); touch(game, line[1]); };
  touch(game, 'nora'); assert.ok(!game.ui && game.townQuests.trial.state.left === 3, 'Too early costs nothing'); assert.match(game.log.at(-1), /pas fini/);
  wrong(); assert.match(said(game), /ne commence pas/); assert.match(said(game), /reste une erreur/); game = reload(game); assert.equal(game.townQuests.trial.state.left, 2); wrong(); assert.match(said(game), /de trop/); closeDialog(game); assert.ok(trialHud(game).alert);
  wrong(); assert.match(said(game), /boudent/); assert.equal(game.townQuests.trial, undefined); assert.ok(!game.townQuests.events.includes('trial:veil.tale3')); game = reload(game);
  meet(game, 'folk-fulbert'); pick(game, 'trial'); closeDialog(game); assert.deepEqual([game.townQuests.trial.state.left, game.townQuests.trial.state.round], [3, 0]); assert.equal(listenTo(game).length, 3);
});

test('in the mist, starting with the first word heard is explained', () => {
  const game = begun(); for (const round of [0, 1]) { for (const key of listenTo(game)) touch(game, key); closeDialog(game); assert.equal(game.townQuests.trial.state.round, round + 1); }
  touch(game, listenTo(game)[0]); assert.match(said(game), /commencer par l'autre bout/);
});

test('whoever waits too long hears it again, and nothing moves while standing still', () => {
  const game = begun(), first = listenTo(game), { state } = game.townQuests.trial; touch(game, first[0]); assert.equal(state.lit.length, 1);
  for (let n = 0; n < 4000 && state.turn === 'answer'; n++) { const to = Math.floor(n / 24) % 2 ? 24 : 27; glide(game, 78 - game.x, to - game.y, 0.1); }
  assert.equal(state.turn, 'listen'); assert.equal(state.left, 3); assert.match(game.log.at(-1), /politesse/); assert.deepEqual(listenTo(game), first);
});

test('a broken state is refused', () => {
  const game = begun(); listenTo(game); const kept = game.townQuests.trial.state; assert.ok(ORDEAL.valid(kept));
  for (const change of [{ round: 3 }, { round: 0.5 }, { pick: 8 }, { left: 0 }, { left: 4 }, { from: -1 }, { from: 'x' }, { lit: [0] }, { lit: null }, { lit: [3, 4, 2, 0] }, { turn: 'nap' }, { more: 1 }, { turn: 'listen', lit: [7] }]) {
    assert.ok(!ORDEAL.valid({ ...kept, ...change }), JSON.stringify(change));
    assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, trial: { quest: QUEST.id, state: { ...kept, ...change } } } })));
  }
});

test('the plates stand apart, all in one hall, away from what else is there', () => {
  const plates = PLATES.map(key => at('tale-plate-' + key)); assert.equal(new Set(plates.map(e => e.tint.join())).size, 5); assert.equal(new Set(plates.map(e => e.name)).size, 5);
  for (const e of plates) { assert.ok(e.x > 66 && e.x < 88 && e.y > 17 && e.y < 37); for (const other of AREA.entities) if (other !== e) assert.ok(Math.hypot(other.x - e.x, other.y - e.y) >= 3, e.id + ' ' + other.id + ' ' + [other.x, other.y]); }
});

test('the Secret: seven turns without asking anything, or beaten, and then it can be heard', () => {
  const fight = act => {
    const game = start(); game.townQuests.accepted.push('veil.tale4'); const e = at('tale-secret-big'); assert.ok(!entities(game).some(one => one.id === 'veil.tale-secret'));
    Object.assign(game, { x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'veil.secret'); assert.match(game.ui.text[0], /n'y tiendra plus dans 7 tours/); const heard = []; let turns = 0;
    while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; act(game); if (game.ui?.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
    assert.ok(game.defeated.includes(e.id)); return { game, turns, heard, e };
  };
  const held = fight(game => combatAction(game, 'guard')); assert.equal(held.turns, 7); assert.deepEqual(held.heard, held.e.says); assert.deepEqual(held.game.ui.text, [held.e.dawn]);
  const beaten = fight(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < 7);
  for (const { game } of [held, beaten]) { closeDialog(game); meet(game, 'tale-secret'); assert.ok(townQuestStatus(game, TOWN_QUEST_BY_ID['veil.tale4']).ready); }
});

test('the first pattern of the Secret can be survived for seven turns by guarding, without help', () => {
  const game = start(); game.townQuests.accepted.push('veil.tale4'); const e = at('tale-secret-big'); Object.assign(game, { x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; interact(game);
  while (game.ui?.kind === 'combat') combatAction(game, 'guard'); assert.ok(game.defeated.includes(e.id), 'Even in rags'); assert.ok(game.player.hp > 0);
});

test('nobody stands in two places, and the foot of the bridge follows the choice', () => {
  const game = start(), there = id => entities(game).some(e => e.id === 'veil.' + id); assert.ok(there('folk-elric') && there('folk-fulbert') && !there('folk-tally') && there('tale-seat') && there('tale-funnel'));
  game.townQuests.accepted.push('veil.tale3'); assert.ok(there('folk-tally')); game.townQuests.accepted.push('veil.tale4'); assert.ok(there('tale-secret-big')); game.defeated.push('veil.tale-secret-big'); assert.ok(!there('tale-secret-big') && there('tale-secret'));
  const after = { elric: ['tale-nook', 'tale-secret-kept'], nora: ['tale-bench'], all: ['tale-rota', 'tale-secret-shared'] }, every = Object.values(after).flat(); assert.ok(!every.some(there));
  for (const [value, ids] of Object.entries(after)) { game.townQuests.choices['veil.tale5'] = value; assert.deepEqual(every.filter(there), ids); assert.ok(!['tale-secret', 'tale-seat', 'tale-funnel'].some(there)); }
});

test('what is drawn exists, in every state, and the charm is like no other', () => {
  const library = new ModelLibrary(), game = begun(), looks = AREA.entities.filter(e => e.look?.startsWith('veil-')); assert.equal(new Set(looks.map(e => e.look)).size, 11);
  for (let n = 0; n < 60; n++) { for (const e of looks) { const look = entityLook(library, e, { game }); assert.ok(look.parts.length >= 5 && look.parts.length <= 22, e.id + ' ' + look.parts.length); for (const part of look.parts) assert.ok(library.get(part.model) && part.scale.flat().every(v => v > 0 && v < 3) && part.tint.every(v => v >= 0), e.id + ' ' + part.model); } glide(game, 0, n % 30 < 15 ? -1 : 1, 0.3); }
  assert.equal(SPECIES['veil.secret'].body, 'blot');
  const pair = t => Object.keys(t.trait).sort().join(); assert.ok(!Object.values(TRINKETS).some(t => t.kind === 'charm' && t.id !== 'entonnoir' && pair(t) === pair(TRINKETS.entonnoir)));
});
