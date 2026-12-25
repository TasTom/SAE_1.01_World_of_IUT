// The question in the barrel: ten leaves to sort in the wind, a shy creature, and people who are in one place at a time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, nearby, combatAction, stats, glide, trialHud } from '../src/engine.mjs';
import { TOWN_QUEST_BY_ID, townQuestStatus } from '../src/town-quests.mjs';
import { ORDEALS } from '../src/ordeals/index.mjs';
import { noticeLook } from '../src/gfx/notice-looks.mjs';
import { encode, decode } from '../src/save.mjs';

const area = WORLD['rust.wild'], PLACE = new Map(area.entities.map(e => [e.id, e])), rules = ORDEALS['rust.tale3'], GUST = 40;
const HEAPS = area.entities.filter(e => e.look === 'rust-heap').map(e => e.id);
const HOME = { lampes: 'evariste', heure: 'evariste', nom: 'toinette', elle: 'toinette', pots: 'ursule', pommes: 'ursule', tarte: 'firmin', coccinelle: 'firmin', echelle: 'leopold', crochet: 'leopold' }, home = leaf => 'rust.tale-basket-' + HOME[leaf];
const state = game => game.townQuests.trial?.state, reload = game => (closeDialog(game), decode(encode(game)).game);
const pick = (game, find) => { const at = game.ui.choices.findIndex(one => (typeof find === 'function' ? find(one) : one.pick === find)); assert.ok(at >= 0, find + ' ' + JSON.stringify(game.ui)); return choose(game, at); };

function begin() {
  const game = createGame(); closeDialog(game); game.player.level = 48; game.townQuests.accepted.push('rust.boars', 'rust.rake', 'rust.tale1', 'rust.tale2'); game.townQuests.completed.push('rust.boars', 'rust.rake', 'rust.tale1', 'rust.tale2');
  const giver = PLACE.get('rust.folk-leopold'); Object.assign(game, { area: area.id, x: giver.x, y: giver.y + 1 }); game.visited.push(area.id);
  assert.ok(interact(game)); pick(game, one => one.mode === 'accept'); closeDialog(game); assert.ok(interact(game)); pick(game, one => one.mode === 'trial'); closeDialog(game); assert.ok(state(game)); return game;
}
/** Walks, for real, until something is within reach. A dialog of the wind is read and closed. Returns false when the trial is over. */
function walkTo(game, id) {
  const goal = PLACE.get(id), first = [Math.round(game.x), Math.round(game.y)], busy = new Set(entities(game).filter(e => !e.walks).map(e => e.x + ',' + e.y)), from = new Map([[first.join(), null]]), line = [first];
  for (const [x, y] of line) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + i, y + j]; if (from.has(k.join()) || !walkable(area.id, ...k) || busy.has(k.join()) || Math.hypot(k[0] - 27, k[1] - 60) < 2) continue; from.set(k.join(), [x, y]); line.push(k); }
  const end = line.find(([x, y]) => Math.abs(x - goal.x) + Math.abs(y - goal.y) === 1), way = []; assert.ok(end, id); for (let k = end; k; k = from.get(k.join())) way.unshift(k);
  for (const [x, y] of way) for (let i = 0; i < 40 && Math.hypot(x - game.x, y - game.y) > 0.12; i++) {
    glide(game, x - game.x, y - game.y, Math.min(0.2, Math.hypot(x - game.x, y - game.y)));
    if (game.ui) { if (!state(game)) return false; closeDialog(game); }
  }
  assert.equal(nearby(game)[0].id, id, 'What is in hand is never in the way'); return true;
}
const open = (game, id) => { if (!walkTo(game, id)) return false; assert.ok(interact(game)); assert.equal(game.ui.title, PLACE.get(id).name); return true; };
/** Takes one leaf where it is and lays it in a basket. `how`: lay, or hold with a stone. */
function carry(game, leaf, basket, how = 'lay') {
  if (!open(game, state(game).at[leaf])) return false;
  for (let i = 0; i < 10 && !game.ui.choices.some(one => one.pick === 'take:' + leaf); i++) pick(game, one => one.pick.startsWith('look:'));
  pick(game, 'take:' + leaf); assert.equal(game.ui, null, 'Taking a leaf closes the talk'); assert.equal(state(game).hand, leaf);
  if (!open(game, basket)) return false;
  pick(game, how); return true;
}
/** The way one plays it: read, carry, and use a stone when the wind is near. */
function sort(game, wrong = {}) {
  let turns = 0; const trust = { ...wrong };
  while (state(game) && turns++ < 80) {
    const s = state(game), leaf = Object.keys(HOME).filter(id => !s.order.includes(id)).sort((a, b) => Math.hypot(PLACE.get(s.at[a]).x - game.x, PLACE.get(s.at[a]).y - game.y) - Math.hypot(PLACE.get(s.at[b]).x - game.x, PLACE.get(s.at[b]).y - game.y))[0];
    const to = trust[leaf] || home(leaf); delete trust[leaf];
    if (!open(game, s.at[leaf])) break; for (let i = 0; i < 10 && !game.ui.choices.some(one => one.pick === 'take:' + leaf); i++) pick(game, one => one.pick.startsWith('look:')); pick(game, 'take:' + leaf);
    if (!open(game, to)) break; const now = state(game); pick(game, now.left && now.next - game.steps < 14 ? 'hold' : 'lay'); if (state(game)) closeDialog(game);
  }
  return turns;
}

test('ten leaves, five baskets: sorted on foot, before night, and told to Léopold', () => {
  const game = begin(), from = game.steps; sort(game);
  assert.ok(!game.townQuests.trial); assert.ok(game.townQuests.events.includes('trial:rust.tale3')); assert.match(game.ui.text[0], /Dix feuilles, cinq paniers/);
  const walked = game.steps - from; assert.ok(walked > 100 && walked < GUST * 10, walked + ' steps'); assert.ok(townQuestStatus(game, TOWN_QUEST_BY_ID['rust.tale3']).ready);
  closeDialog(game); const giver = PLACE.get('rust.folk-leopold'); Object.assign(game, { x: giver.x, y: giver.y + 1 }); assert.ok(interact(game)); pick(game, one => one.mode === 'claim'); assert.ok(game.townQuests.completed.includes('rust.tale3'));
  assert.ok(!entities(game).some(e => e.look === 'rust-basket' || e.look === 'rust-heap' || e.look === 'rust-leaf'), 'The place is tidy again');
});

test('two mistakes are told, with why, and can still be mended in time', () => {
  const game = begin(); sort(game, { tarte: home('pommes'), pommes: home('nom') }); assert.ok(game.townQuests.events.includes('trial:rust.tale3'));
  const one = begin(), s = state(one); for (const leaf of Object.keys(HOME)) if (leaf !== 'crochet') { s.at[leaf] = home(leaf); s.order.push(leaf); } s.at.tarte = home('pommes'); s.stones = ['tarte']; s.left = 2; s.next = one.steps + 1000;
  carry(one, 'crochet', home('crochet')); assert.match(one.ui.text[0], /Une seule se retourne/); assert.match(one.ui.text[1], /de quel côté tombent les lettres/);
  assert.ok(HEAPS.includes(s.at.tarte)); assert.equal(s.order.length, 9); assert.deepEqual(s.stones, []); assert.equal(s.left, 2, 'The stone is lost'); closeDialog(one); carry(one, 'tarte', home('tarte')); assert.ok(one.townQuests.events.includes('trial:rust.tale3'));
});

test('the wind takes the last leaf laid down, never the one in hand, and never under a stone', () => {
  const game = begin(); carry(game, 'nom', home('nom'), 'hold'); carry(game, 'pots', home('pots')); const s = state(game); assert.deepEqual([s.order, s.stones, s.left], [['nom', 'pots'], ['nom'], 2]);
  s.next = game.steps + 1; glide(game, 0, 1, 1); if (!game.ui) glide(game, 0, 1, 1); assert.match(game.ui.text[0], /reprend la feuille des neuf pots/); assert.ok(HEAPS.includes(s.at.pots)); closeDialog(game); assert.match(trialHud(game).text, /remis la feuille des neuf pots dans le tas/);
  s.next = game.steps; glide(game, 0, 1, 0.1); assert.equal(game.ui, null); assert.match(game.log.at(-1), /La pierre tient/); assert.deepEqual(s.order, ['nom']);
  open(game, home('nom')); pick(game, 'back:nom'); assert.equal(s.hand, 'nom'); assert.deepEqual([s.order, s.stones, s.left], [[], [], 2]);
  s.next = game.steps; glide(game, 0, 1, 0.1); assert.equal(s.hand, 'nom', 'What is held is safe'); assert.match(game.log.at(-1), /rien à prendre/);
  open(game, HEAPS[0]); assert.match(game.ui.text[0], /Une seule à la fois/); pick(game, 'drop'); assert.equal(s.at.nom, HEAPS[0]); assert.equal(s.hand, null);
});

test('at the twelfth gust everything flies away, and it can be begun again', () => {
  const game = begin(); let i = 0; while (state(game) && i++ < 5000) { glide(game, i % 40 < 20 ? 1 : -1, 0, 0.2); if (game.ui && state(game)) closeDialog(game); }
  assert.match(game.ui.text[0], /douzième coup de vent/); assert.ok(!game.townQuests.events.includes('trial:rust.tale3')); closeDialog(game);
  const giver = PLACE.get('rust.folk-leopold'); Object.assign(game, { x: giver.x, y: giver.y + 1 }); assert.ok(interact(game)); pick(game, one => one.mode === 'trial'); assert.equal(state(game).gusts, 0);
});

test('saved in the middle, with a leaf in hand; a state that cannot be is refused', () => {
  let game = begin(); state(game).next = game.steps + 1000; carry(game, 'nom', home('nom'), 'hold'); carry(game, 'tarte', home('pommes')); open(game, state(game).at.crochet); while (!game.ui.choices.some(one => one.pick === 'take:crochet')) pick(game, one => one.pick.startsWith('look:')); pick(game, 'take:crochet');
  const kept = structuredClone(state(game)); game = reload(game); assert.deepEqual(state(game), kept); assert.equal(trialHud(game).lit, 2);
  const broken = change => { const copy = structuredClone(kept); change(copy); return copy; };
  const bad = [broken(s => { s.hand = 'nom'; }), broken(s => { s.left = 3; }), broken(s => { s.order = ['nom', 'nom']; }), broken(s => { s.stones = ['pots']; }), broken(s => { s.at.pots = 'ailleurs'; }), broken(s => { delete s.at.pots; }), broken(s => { s.at.autre = HEAPS[0]; }), broken(s => { s.gusts = 12; }), broken(s => { s.next = 1.5; }), broken(s => { s.more = 1; }), broken(s => { s.hand = 'toString'; }), broken(s => { s.at = null; }), broken(s => { s.order = 'nom'; }), null, []];
  for (const one of bad) assert.equal(rules.valid(one), false, JSON.stringify(one)); assert.equal(rules.valid(kept), true);
  assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, trial: { quest: 'rust.tale3', state: bad[0] } } })));
  assert.ok(JSON.stringify(kept).length < 2000);
});

test('what is carried and laid down is seen: the leaf above the traveller, the basket fuller, the heap lower', () => {
  const game = begin(), look = id => noticeLook(PLACE.get(id), game), seen = () => entities(game).find(e => e.id === 'rust.tale-leaf');
  const basket = look(home('nom')).parts.length, heap = look(HEAPS[0]).parts.length; assert.equal(seen(), undefined);
  open(game, state(game).at.nom); while (!game.ui.choices.some(one => one.pick === 'take:nom')) pick(game, one => one.pick.startsWith('look:')); pick(game, 'take:nom');
  assert.ok(seen().walks); assert.ok(Math.hypot(seen().x - game.x, seen().y - game.y) < 1.5); assert.ok(!nearby(game).some(e => e.id === 'rust.tale-leaf')); assert.ok(look(HEAPS[0]).parts.length < heap); assert.notDeepEqual(PLACE.get('rust.tale-leaf').y, seen().y);
  open(game, home('nom')); pick(game, 'hold'); assert.equal(look(home('nom')).parts.length, basket + 5, 'A leaf and its stone'); assert.equal(seen(), undefined);
});

test('the Question can be waited for, one hesitation a turn, or beaten', () => {
  const { e } = { e: PLACE.get('rust.tale-question') };
  const fight = act => { const game = createGame(); closeDialog(game); game.player.level = 48; game.townQuests.accepted.push('rust.tale4'); Object.assign(game, { area: area.id, x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'rust.question'); assert.match(game.ui.text[0], /osera dans 7 tours/);
    const heard = []; let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; act(game); if (game.ui?.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; } return { game, turns, heard }; };
  const held = fight(game => combatAction(game, 'guard')); assert.equal(held.turns, 7); assert.deepEqual(held.heard, e.says); assert.deepEqual(held.game.ui.text, [e.dawn]); assert.ok(held.game.defeated.includes(e.id));
  const beaten = fight(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < 7 && beaten.game.defeated.includes(e.id));
});

test('Léopold is in one place at a time, never asks anything, and the orchard keeps what was chosen', () => {
  const game = createGame(), there = id => entities(game).some(e => e.id === 'rust.' + id), men = ['folk-leopold', 'folk-leopold-tree', 'folk-leopold-ask', 'folk-leopold-turn', 'folk-leopold-keep'], things = ['tale-bench', 'tale-board', 'tale-bloom']; game.area = area.id;
  assert.deepEqual(men.map(there), [true, false, false, false, false]); assert.ok(!there('folk-tally')); game.townQuests.accepted.push('rust.tale4'); assert.ok(there('folk-tally'));
  game.townQuests.accepted.push('rust.tale5'); assert.ok(!there('folk-tally')); assert.deepEqual(men.map(there), [false, true, false, false, false]); assert.ok(there('tale-low')); game.townQuests.completed.push('rust.tale5');
  for (const [i, value] of ['ask', 'turn', 'keep'].entries()) { game.townQuests.choices['rust.tale5'] = value; assert.deepEqual(men.map(there), men.map((_, j) => j === i + 2)); assert.deepEqual(things.map(there), things.map((_, j) => j === i)); assert.ok(!there('tale-low')); }
  const { tale2, tale3 } = Object.fromEntries([2, 3].map(n => ['tale' + n, TOWN_QUEST_BY_ID['rust.tale' + n]]));
  for (const line of [...tale2.hears['rust.folk-leopold'], ...tale3.offer, ...tale3.complete, tale3.reminder, tale3.after]) assert.ok(!line.includes('?'), line);
  assert.ok(tale2.hears['rust.town.folk0'].every(line => line.includes('?'))); assert.ok(tale2.offer.filter(line => line.includes('?')).length >= 2, 'The two others ask all the time');
});
