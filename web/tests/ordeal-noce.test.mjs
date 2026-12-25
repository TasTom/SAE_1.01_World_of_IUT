// "Les deux noces": people who travel and remember, and a meadow where two processions have to meet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, entities, glide, interact, choose, trialHud, warmth } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { present } from '../src/lair-builder.mjs';
import { NOCE_QUESTS, ROUTES, SIGNS, TURN, layNoce, noceNext, onRoad } from '../src/noces.mjs';
import rules, { advance, ahead } from '../src/ordeals/noce.mjs';

const ids = n => NOCE_QUESTS.slice(0, n).map(quest => quest.id);
/** The traveller after `n` steps, `taken` more accepted. */
function at(n, taken = 0, choices = {}) {
  const game = createGame(); closeDialog(game); game.townQuests.completed.push(...ids(n)); game.townQuests.accepted.push(...ids(n + taken));
  for (const quest of NOCE_QUESTS.slice(0, n)) if (quest.options) game.townQuests.choices[quest.id] = quest.options.find(one => !one.wrong).value;
  Object.assign(game.townQuests.choices, choices); return game;
}
const reload = game => (closeDialog(game), decode(encode(game)).game);
const added = {}; layNoce(new Proxy(added, { get: (all, id) => (all[id] ??= { entities: [] }) }));
const mine = Object.entries(added).flatMap(([area, { crew, entities: foes }]) => [...foes, ...crew].map(e => [area, e]));
const stand = (game, area, x, y) => { if (!game.visited.includes(area)) game.visited.push(area); Object.assign(game, { area, x, y }); };
function talk(game, id) { const [area, e] = mine.find(([, one]) => one.id === id); closeDialog(game); stand(game, area, e.x, e.y); assert.ok(interact(game)); assert.equal(game.ui.title, e.name); return game.ui.text; }

test('each half is in one town at a time, wherever one is in the story, and never in the same one', () => {
  const who = (half, person, game) => half.filter(([place]) => mine.some(([, e]) => e.id === `noce.${place}.${person}` && present(e, game))).map(([place]) => place);
  for (let n = 0; n < 9; n++) for (const taken of [0, 1]) {
    const game = at(n, taken), bride = who(ROUTES.BRIDE, 'blandine', game), groom = who(ROUTES.GROOM, 'aurelien', game);
    assert.equal(bride.length, 1, `${n}: ${bride}`); assert.equal(groom.length, 1, `${n}: ${groom}`); assert.notEqual(bride[0], groom[0]);
    assert.ok(NOCE_QUESTS[n].giver.startsWith(`noce.${n % 2 && n !== 9 ? groom[0] : bride[0]}.`), NOCE_QUESTS[n].giver);
  }
});

test('every place is free, reachable from the gate, and apart from what was already there', () => {
  for (const [id, e] of mine) {
    const area = WORLD[id]; assert.ok(walkable(id, e.x, e.y), e.id);
    const others = [...area.entities, ...(area.folk || []), ...(area.doors || []), ...area.crew].filter(one => !one.id.startsWith('noce.') && one.id !== e.id); assert.ok(others.every(one => Math.hypot(one.x - e.x, one.y - e.y) >= 2), e.id);
    const beside = mine.filter(([where, one]) => where === id && one !== e); assert.ok(beside.every(([, one]) => Math.hypot(one.x - e.x, one.y - e.y) >= 2), e.id);
  }
  // In the meadow, whoever is there at the same moment leaves room for the others.
  for (const ending of ['marry', 'walk', 'lend', null]) {
    const game = ending ? at(11, 0, { 'noce.tale11': ending }) : at(10, 1); game.townQuests.events.push('trial:noce.tale10'); game.townQuests.completed.push('peaks.tale5', 'coast.tale5', 'dunes.tale5', 'frost.tale5', 'wild.tale5'); game.area = 'noce.pre';
    const there = entities(game); assert.equal(new Set(there.map(e => e.id)).size, there.length); for (const e of there) { assert.ok(walkable('noce.pre', e.x, e.y), e.id); for (const one of there) if (one !== e) assert.ok(Math.hypot(one.x - e.x, one.y - e.y) >= 1.9, `${e.id} ${one.id}`); }
    assert.equal(there.filter(e => /^(Blandine|Aurélien|Capucine|Joachim|Séraphin|Amédée|Eustache)(,|$)/.test(e.name)).length, 7, String(ending));
  }
});

test('people remember what was decided, two regions later', () => {
  const said = (n, choices, id, taken = 0) => talk(at(n, taken, choices), id).join(' ');
  assert.match(said(2, { 'noce.tale2': 'open' }, 'noce.coast.blandine'), /mis du coton/); assert.match(said(2, { 'noce.tale2': 'string' }, 'noce.coast.blandine'), /perdait déjà ses clés/);
  assert.match(said(3, { 'noce.tale2': 'string' }, 'noce.dunes.aurelien'), /touche sa chemise/); assert.match(said(6, { 'noce.tale5': 'rest' }, 'noce.ash.capucine'), /montre ses souliers/); assert.match(said(6, { 'noce.tale5': 'hold' }, 'noce.ash.capucine'), /C'est vous \?/);
  assert.match(said(7, { 'noce.tale4': 'sit' }, 'noce.veil.aurelien'), /jambes croisées/); assert.match(said(8, { 'noce.tale7': 'keep' }, 'noce.moor.seraphin'), /entre voleurs/); assert.match(said(8, { 'noce.tale7': 'tell' }, 'noce.moor.seraphin'), /tient toujours le bras/);
  // At the feast, everything that was decided on the road comes back.
  const feast = choices => { const last = NOCE_QUESTS.at(-1), game = at(10, 1, choices); return last.then.filter(({ when }) => present({ after: when }, game)).map(({ text }) => text).join(' '); };
  const kept = feast({ 'noce.tale3': 'keep', 'noce.tale4': 'carry', 'noce.tale7': 'keep', 'noce.tale11': 'marry', 'noce.tale2': 'open' }); assert.match(kept, /Maman/); assert.match(kept, /plus grand qu'on ne croyait/); assert.match(kept, /Depuis le troisième tour/); assert.match(kept, /petit trait rouge/);
  assert.doesNotMatch(feast({ 'noce.tale11': 'walk' }), /anneau/);
});

test('between two steps one is told where to go, and the bottles in the sand are warm', () => {
  assert.equal(noceNext(at(0)), null); assert.match(noceNext(at(1)).where, /Forgehaute/); assert.equal(noceNext(at(1, 1)), null); assert.match(noceNext(at(9)).where, /échalier/); assert.equal(noceNext(at(11)), null);
  const game = at(2, 1); stand(game, 'coast.wild', 26, 14); assert.equal(warmth(game).word, 'Brûlant'); stand(game, 'coast.wild', 140, 80); assert.equal(warmth(game).word, 'Glacé');
  const there = id => entities(at0).some(e => e.id === id), at0 = at(8); at0.area = 'crossroads'; assert.ok(!there('crossroads.echalier')); at0.townQuests.completed.push('noce.tale9'); assert.ok(there('crossroads.echalier'));
});

const fresh = () => rules.begin({ steps: 0 });
test('left alone they never meet, whatever the signs say, as long as it is the same thing to both', () => {
  assert.equal(ahead(fresh(), 3000), 0);
  const all = SIGNS.reduce((lists, { ways }) => lists.flatMap(list => ways.map(way => [...list, way])), [[]]); assert.equal(all.length, 81);
  // Four strides are not enough to reach the first sign from the stile.
  for (const signs of all) { const state = fresh(); for (let i = 0; i < 4; i++) advance(state); state.signs = signs; assert.equal(ahead(state, 400), 0, signs.join()); }
});

function begin(choices) {
  let game = at(9, 1, choices); stand(game, 'noce.pre', 25, 28); assert.ok(interact(game)); choose(game, game.ui.choices.findIndex(one => one.mode === 'trial')); closeDialog(game); return reload(game);
}
const walk = (game, x, y) => { for (let i = 0; i < 200 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.05; i++) { const far = Math.hypot(x - game.x, y - game.y); glide(game, (x - game.x) / far, (y - game.y) / far, Math.min(0.2, far)); } };
/** Back and forth, until `ready`. */
function wait(game, ready) { for (let i = 0; i < 400 && !game.ui && !ready(game.townQuests.trial.state); i++) walk(game, game.x > 28.5 ? 28 : 29, 12); assert.ok(game.ui || ready(game.townQuests.trial.state)); }
function turn(game, n, way) { const { stand: [x, y] } = SIGNS[n]; walk(game, x + (x < 28 ? 1 : -1), y); for (let i = 0; i < 3 && game.townQuests.trial.state.signs[n] !== way; i++) assert.ok(interact(game)); assert.equal(game.townQuests.trial.state.signs[n], way); assert.equal(game.ui, null); }

function solve(game) {
  // She is sent down the second road that cuts across; the sign is put back before he gets there.
  walk(game, 28, 16); turn(game, 2, 1); turn(game, 1, 2);
  wait(game, ({ her }) => her.at[0] === 32 && her.at[1] > 9 && her.at[1] < 14); assert.equal(trialHud(game).lit, 0); game = reload(game);
  turn(game, 1, 1); assert.equal(trialHud(game).lit, 1); game = reload(game); wait(game, () => false); return game;
}
test('played for real, on foot: one goes by, the sign turns, and they stand face to face', () => {
  let game = begin({}); assert.equal(trialHud(game).lit, 0); assert.equal(entities(game).filter(e => e.walks).length, 6);
  // `wait` ends on the words that are said when they meet.
  game = solve(game); assert.ok(game.ui.text.some(line => line.includes('"Bonjour", dit Blandine')));
  assert.ok(game.townQuests.events.includes('trial:noce.tale10')); assert.equal(game.townQuests.trial, undefined); game = reload(game);
  const there = entities(game).map(e => e.id); assert.ok(there.includes('noce.pre.arche') && there.includes('noce.pre.blandine') && !there.some(id => id.includes('panneau')));
});

test('a secret kept has its price: once, Séraphin takes the other way', () => {
  const kept = begin({ 'noce.tale7': 'keep' }), told = begin({ 'noce.tale7': 'tell' }); assert.ok(kept.townQuests.trial.state.quirk && !told.townQuests.trial.state.quirk);
  const state = { ...fresh(), quirk: true, turned: 1 }; let strays = 0; for (let i = 0; i < 200; i++) if (advance(state) === 'stray') strays++; assert.equal(strays, 1);
});

test('they stay on the road, nobody turns back, and a damaged state is refused', () => {
  const state = fresh(); let seed = 5; const random = n => (seed = seed * 48271 % 2147483647) % n;
  for (let i = 0; i < 4000; i++) {
    if (random(9) === 0) rules.touch(state, SIGNS[random(4)].id); const before = structuredClone(state), happened = advance(state); if (happened === 'met') { Object.assign(state, fresh()); continue; }
    for (const key of ['her', 'him']) { assert.ok(onRoad(...state[key].at)); const [dx, dy] = [0, 1].map(j => state[key].at[j] - before[key].at[j]); if (dx || dy) assert.deepEqual([dx, dy], TURN[state[key].way]); assert.ok(!dx && !dy || state[key].way !== (before[key].way + 2) % 4); }
    assert.ok(rules.valid(state)); assert.ok(JSON.stringify(state).length < 2000);
  }
  for (const broken of [{ signs: [0, 1, 3, 3] }, { last: -1 }, { quirk: 1 }, { her: { at: [28, 16], way: 0, tail: [] } }, { more: 1 }]) assert.ok(!rules.valid({ ...fresh(), ...broken }));
});
