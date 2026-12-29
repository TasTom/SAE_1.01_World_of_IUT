// The companions of the road: one at a time, a trust that grows, words said once, a hand in a fight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, walkable } from '../src/world.mjs';
import { createGame, closeDialog, choose, interact, entities, stats, takeStock, takeAlong, talkAlong, combatAction, mateState, perks } from '../src/engine.mjs';
import { TRAITS } from '../src/gear.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { BESTIARY } from '../src/bestiary.mjs';
import { TALES } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { GUESTS } from '../src/home.mjs';
import { MATES, MATE_IDS, MATE_QUESTS, bodyOf } from '../src/mates/mates.mjs';
import { PAIRS, pairKey } from '../src/mates/pairs.mjs';
import { TRUST, landOf, mateStep, moveOf, newMates, validateMates, rankWith, remark, waitingTalk, warm } from '../src/mates/rules.mjs';

const log = () => {};
const start = (level = 20) => { const game = createGame(); closeDialog(game); game.player.level = level; game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana; return game; };
const pick = (game, action) => { const at = game.ui.choices.findIndex(one => one.action === action); assert.ok(at >= 0, action + JSON.stringify(game.ui)); return choose(game, at); };
const meet = (game, id) => { const one = MATES.find(mate => mate.id === id); Object.assign(game, { area: one.area, x: one.at[0], y: one.at[1] }); if (!game.visited.includes(one.area)) game.visited.push(one.area); assert.ok(interact(game), id); return one; };
const join = (game, id) => { if (!game.mates.met.includes(id)) { game.mates.met.push(id); game.mates.trust[id] = 0; game.mates.talks[id] = 0; } game.mates.with = id; };
const reload = game => decode(encode(game)).game;

test('six voices, each complete: every land has its words, every talk its two answers', () => {
  assert.equal(MATES.length, 6);
  const wanted = ['valombre', 'isle', 'court', ...ALL_REGIONS.map(region => region.id)], words = /^[ -~À-ÿŒœ]+$/;
  const read = (value, where) => { if (typeof value === 'string') assert.match(value, words, where); else if (value && typeof value === 'object') for (const [key, more] of Object.entries(value)) read(more, where + '.' + key); };
  for (const one of MATES) {
    read(one, one.id); read(MATE_QUESTS[one.id], one.id);
    for (const land of wanted) assert.ok(one.lands[land], `${one.id} ${land}`);
    assert.equal(Object.keys(one.lands).length, new Set(wanted).size, one.id);
    assert.equal(one.talks.length, TRUST.length); for (const talk of one.talks) { assert.equal(talk.ask.length, 2); for (const { warm: n } of talk.ask) assert.ok(n >= 1 && n <= 5); }
    assert.equal(one.recalls.length, 8); assert.equal(new Set(one.recalls.map(({ key }) => key)).size, 8); assert.equal(one.idle.length, 8);
    for (const { when } of one.recalls) if (when.tale) assert.ok(TALES[when.tale], when.tale);
    assert.equal(one.move.texts.length, 3); assert.equal(one.boss.length, 3); assert.equal(one.fall.length, 2);
    for (const key of [...Object.keys(one.trait), ...Object.keys(one.close)]) assert.ok(TRAITS[key], key);
    assert.equal(MATE_QUESTS[one.id].length, 4); assert.ok(GUESTS.some(guest => guest.id === 'mate-' + one.id));
  }
  const pairs = MATE_IDS.flatMap((a, i) => MATE_IDS.slice(i + 1).map(b => pairKey(a, b))); assert.deepEqual(pairs.sort(), Object.keys(PAIRS).sort()); read(PAIRS, 'pairs');
});

test('everybody and everything of the road stands where one can come, and in nobody\'s way', () => {
  let seen = 0;
  for (const area of Object.values(WORLD)) {
    const all = [...area.entities, ...(area.folk || []), ...(area.crew || [])];
    for (const e of all.filter(one => /^route\./.test(one.id) || MATE_IDS.includes(one.id.split('.')[0]) && one.enemy)) {
      seen++; assert.ok(walkable(area.id, e.x, e.y), `${area.id} ${e.id}`);
      for (const other of all) if (other !== e && !(other.area && other.area !== area.id)) assert.ok(Math.hypot(other.x - e.x, other.y - e.y) >= 1.5, `${area.id} ${e.id} ${other.id}`);
    }
  }
  assert.ok(seen >= 42, String(seen));
  for (const id of ['hugues.releve', 'lancelin.depareille', 'godefroy.trac', 'penombre.midi']) { assert.ok(ENEMIES[id], id); assert.ok(BESTIARY[id], id); }
});

test('a companion is asked, comes along, leaves the place empty and goes back to it', () => {
  let game = start(); const one = meet(game, 'hugues'); assert.equal(game.ui.title, one.title);
  assert.ok(pick(game, 'mate-join')); assert.equal(game.mates.with, 'hugues'); assert.match(game.ui.text.at(-1), /à vos côtés/); closeDialog(game);
  assert.ok(!entities(game).some(e => e.id === 'route.hugues')); assert.equal(perks(game).calm, one.trait.calm);
  game = reload(game); assert.equal(game.mates.with, 'hugues');
  assert.ok(talkAlong(game)); assert.equal(game.ui.mate, 'hugues'); pick(game, 'mate-leave'); assert.equal(game.mates.with, null); closeDialog(game);
  assert.ok(entities(game).some(e => e.id === 'route.hugues')); assert.ok(!talkAlong(game)); assert.ok(!takeAlong(game, 'balbine'), 'never met');
});

test('one at a time, and the two exchange a word the first time only', () => {
  const game = start(); join(game, 'hugues'); join(game, 'balbine'); game.mates.with = 'hugues';
  takeAlong(game, 'balbine'); assert.ok(game.ui.text.includes(PAIRS['hugues+balbine'][0])); closeDialog(game);
  takeAlong(game, 'hugues'); assert.ok(!game.ui.text.includes(PAIRS['hugues+balbine'][0])); assert.equal(game.mates.with, 'hugues');
});

test('trust opens talks and steps, one after the other', () => {
  const game = start(); join(game, 'domitille'); assert.equal(rankWith(game, 'domitille'), 1);
  const [first, second] = MATE_QUESTS.domitille; assert.equal(mateStep(game, 'domitille').quest, first); assert.equal(mateStep(game, 'domitille').shut, 0);
  game.townQuests.accepted.push(first.id); game.townQuests.completed.push(first.id); assert.equal(mateStep(game, 'domitille').shut, second.mate.rank);
  Object.assign(game, { area: 'village' }); const camp = WORLD.village.entities.find(e => e.type === 'camp') || Object.values(WORLD).flatMap(area => area.entities.filter(e => e.type === 'camp').map(e => ({ ...e, area: area.id })))[0];
  Object.assign(game, { area: camp.area || 'village', x: camp.x, y: camp.y }); assert.ok(interact(game)); assert.ok(pick(game, 'mate-talk')); assert.ok(pick(game, 'mate-reply'));
  assert.equal(game.mates.talks.domitille, 1); assert.equal(waitingTalk(game), null, 'one talk for each step of trust'); closeDialog(game);
  warm(game, 'domitille', TRUST[1], log); assert.equal(rankWith(game, 'domitille'), 2); assert.ok(waitingTalk(game)); assert.equal(mateStep(game, 'domitille').shut, 0);
  warm(game, 'domitille', 5000, log); assert.equal(rankWith(game, 'domitille'), 5); assert.ok(perks(game)[Object.keys(MATES[2].close)[0]] > 0); reload(game);
});

test('a new land gets a word, once, and the road is not a chatter', () => {
  const game = start(); join(game, 'penombre'); game.area = 'peaks.town';
  const said = takeStock(game).said; assert.equal(said.text, MATES[5].lands.peaks); assert.equal(game.mates.trust.penombre, 3);
  assert.equal(takeStock(game).said, null); game.steps += 100; assert.equal(remark(game, log), null); game.steps += 5000;
  assert.ok(MATES[5].idle.includes(takeStock(game).said.text)); game.area = 'peaks.wild'; assert.equal(takeStock(game).said, null);
  for (const [area, land] of [['forest', 'valombre'], ['in-peaks-inn', 'peaks'], ['isle.givre', 'isle'], ['court.h3', 'court'], ['murmure.lair', 'murmure']]) assert.equal(landOf(area), land, area);
  for (const area of Object.keys(WORLD)) assert.doesNotThrow(() => landOf(area), area);
});

test('something to look at together says nothing to whoever comes alone', () => {
  const game = start(); game.townQuests.accepted.push('hugues.tale1'); const post = WORLD.forest.crew.find(e => e.id === 'route.hugues.poste-bois');
  Object.assign(game, { area: 'forest', x: post.x, y: post.y }); interact(game); assert.match(game.ui.text[0], /Hugues/); assert.ok(!game.townQuests.events.includes('read:' + post.id)); closeDialog(game);
  join(game, 'hugues'); interact(game); assert.ok(game.townQuests.events.includes('read:' + post.id)); assert.deepEqual(game.ui.text, post.text);
});

test('in a fight a companion acts without costing a turn, then catches its breath; a win brings closer', () => {
  for (const { id } of MATES) {
    const game = start(30); join(game, id); game.area = 'forest'; const foe = WORLD.forest.entities.find(e => e.type === 'enemy'); Object.assign(game, { x: foe.x, y: foe.y }); assert.ok(interact(game));
    const before = { turn: game.ui.turn, hp: game.player.hp }, state = mateState(game); assert.equal(state.wait, 0, id);
    assert.ok(combatAction(game, 'mate'), id);
    if (game.ui?.kind === 'combat') { assert.equal(game.ui.turn, before.turn, id); assert.equal(game.player.hp, before.hp, id); assert.ok(mateState(game).wait > 0); assert.ok(!combatAction(game, 'mate')); }
    for (let n = 0; n < 40 && game.ui?.kind === 'combat'; n++) combatAction(game, 'attack');
    assert.ok(game.mates.trust[id] >= 1, id);
  }
  const game = start(); join(game, 'penombre'); const weak = moveOf(game, 'penombre').hit; warm(game, 'penombre', 200, log); assert.ok(moveOf(game, 'penombre').hit > weak * 1.35 && moveOf(game, 'penombre').hit < weak * 1.45);
});

test('an old save knows nobody, and a false one is refused', () => {
  const refuse = (ok, text) => assert.ok(ok, text); assert.deepEqual(validateMates(undefined, refuse), newMates());
  const other = start(); Object.assign(other.mates, { with: 'personne' }); assert.throws(() => reload(other));
  const chatty = start(); join(chatty, 'lancelin'); chatty.mates.talks.lancelin = 4; assert.throws(() => reload(chatty), 'talks nobody was close enough to have');
});
test('the companions as they are met look like the road says', () => { for (const { id } of MATES) { const body = bodyOf(id); assert.equal(body.mate, id); assert.ok(body.like); } });
