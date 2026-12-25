// "La rue qui flotte", played from one end to the other by the engine itself. Needs the quest to be wired.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, walkable } from '../src/world.mjs';
import { createGame, closeDialog, entities, interact, choose, trialHud, warmth } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { whereabouts } from '../src/atlas.mjs';
import { DOORS, LARGE_QUESTS, SETTLED, largeNext } from '../src/large.mjs';
import { holds } from '../src/lair-builder.mjs';

const library = new ModelLibrary(), reload = game => (closeDialog(game), decode(encode(game)).game);
/** Stands beside something, on the first free cell, and uses it. */
function use(game, id) {
  closeDialog(game); const under = WORLD[game.area].crew.find(one => one.id === id && one.buried); if (under) Object.assign(game, { x: under.x, y: under.y }); const e = entities(game).find(one => one.id === id); assert.ok(e, id);
  const [x, y] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [e.x + i, e.y + j]).find(([a, b]) => walkable(game.area, a, b)); Object.assign(game, { x, y }); assert.ok(interact(game), id); return game.ui?.text?.join(' ') || '';
}
const pick = (game, test) => { const n = game.ui.choices.findIndex(test); assert.ok(n >= 0, JSON.stringify(game.ui.choices)); choose(game, n); return game.ui?.text?.join(' ') || ''; };
const go = (game, area) => { if (!game.visited.includes(area)) game.visited.push(area); Object.assign(game, { area, x: WORLD[area].entry?.[0] ?? 3, y: WORLD[area].entry?.[1] ?? 15 }); };
function drawn(game) { for (const e of entities(game).filter(one => one.id.startsWith('large.') || one.id === 'isle.cursed.radeau')) { const look = entityLook(library, e, { game, enemy: ENEMIES[e.enemy] }); assert.ok((look.live ? look.live({ t: 1 }) : look.parts).length && look.tall > 0, e.id); } }

/** The whole of it. `ways`: the value chosen at each step that asks. */
function play(ways, words = []) {
  let game = createGame(); closeDialog(game); const say = text => words.push(text);
  for (const quest of LARGE_QUESTS) {
    go(game, quest.town); if (quest.tale > 1) assert.equal(largeNext(game).step, quest.tale); drawn(game); say(use(game, quest.giver)); pick(game, one => one.mode === 'accept'); assert.equal(largeNext(game), null); game = reload(game);
    if (quest.brew) { use(game, quest.giver); for (const step of quest.brew) pick(game, one => one.label === step.options.find(o => !o.wrong).label); assert.ok(game.townQuests.completed.includes(quest.id)); continue; }
    if (quest.race) { use(game, quest.giver); pick(game, one => one.mode === 'race'); closeDialog(game); drawn(game); say(use(game, 'large.ice.porte')); }
    if (quest.row) { use(game, quest.row.order[2]); say(use(game, 'large.furnace.carnet')); for (const id of quest.row.order) { say(use(game, id)); game = reload(game); } }
    if (quest.trial) { use(game, quest.giver); pick(game, one => one.mode === 'trial'); game = street(reload(game)); }
    for (const need of quest.needs) { const [kind, ...rest] = (need.event || '').split(':'); if (need.kind === 'defeated') { assert.ok(entities(game).some(e => e.id === need.id)); game.defeated.push(need.id); } else if (kind === 'read') say(use(game, rest[0])); else if (kind === 'hear') say(use(game, rest[1])); }
    game = reload(game); drawn(game); say(use(game, quest.giver)); const level = game.player.level, xp = game.player.xp;
    if (quest.options) { const wrong = quest.options.find(o => o.wrong); if (wrong) { pick(game, one => one.value === wrong.value); assert.ok(!game.townQuests.completed.includes(quest.id)); use(game, quest.giver); } say(pick(game, one => one.value === ways[quest.tale])); } else say(pick(game, one => one.mode === 'claim'));
    assert.ok(game.townQuests.completed.includes(quest.id), quest.id); if (quest.tale < 10) assert.ok(game.player.level > level || game.player.xp > xp, quest.id); game = reload(game); say(use(game, quest.giver)); drawn(game);
  }
  return { game, words: words.join('\n') };
}
function street(game) {
  const chose = game.townQuests.choices; assert.equal(trialHud(game).lit, 0);
  DOORS.forEach((who, i) => { use(game, 'large.greve.porte-' + who); assert.ok(entities(game).some(e => e.id === 'large.greve.portee')); drawn(game); const [, plot] = SETTLED.find(([one, , when]) => one === who && holds({ chose: when }, game)); use(game, 'large.greve.place-' + plot); if (i < 5) { game = reload(game); assert.ok(trialHud(game).of === 6); } });
  assert.ok(game.townQuests.events.includes('trial:large.tale9'), JSON.stringify(chose)); assert.equal(game.townQuests.trial, undefined); return game;
}

test('played from Port-Lanterne to the sign on the beach, each way the story can go', () => {
  const all = [];
  for (let n = 0; n < 8; n++) for (const end of ['marches', 'ici', 'craie']) { const ways = { 1: n % 2 ? 'boat' : 'street', 3: n % 2 ? 'leave' : 'give', 4: n & 1 ? 'boat' : 'sea', 5: n & 2 ? 'bell' : 'all', 6: n & 2 ? 'stay' : 'together', 8: n & 4 ? 'keep' : 'enough', 10: end }, { game, words } = play(ways); assert.ok(game.bag.gond); assert.equal(largeNext(game), null); if (end === 'ici') all.push(words); }
  assert.match(all[0], /RUE FLOTTANTE est clouée au premier piquet/); assert.match(all[0], /phrase pliée/); assert.match(all[0], /C'est dimanche/); assert.match(all[0], /une part de trop/); assert.match(all[1], /petite barque violette/); assert.match(all[1], /ment avec les pieds/); assert.match(all[2], /une cloche, au ras de l'eau/); assert.match(all[2], /s'essuie les pieds/); assert.match(all[4], /rentrée pour le dîner/);
});

test('others heard of it, the sand is warm above the words, and the raft goes both ways', () => {
  const { game } = play({ 1: 'boat', 3: 'give', 4: 'sea', 5: 'all', 6: 'stay', 8: 'keep', 10: 'ici' }); go(game, 'coast.town'); assert.match(use(game, 'coast.town.folk0'), /lettre d'Ici/); go(game, 'large.greve'); assert.match(use(game, 'large.greve.josse'), /Je suis d'Ici/); assert.ok(whereabouts(game).at);
  use(game, 'large.greve.out'); assert.equal(game.area, 'isle.cursed'); closeDialog(game); use(game, 'isle.cursed.radeau'); assert.equal(game.area, 'large.greve');
  const early = createGame(); closeDialog(early); early.townQuests.completed.push(...LARGE_QUESTS.slice(0, 2).map(q => q.id)); early.townQuests.accepted.push(...LARGE_QUESTS.slice(0, 3).map(q => q.id)); go(early, 'isle.atoll'); Object.assign(early, { x: 18, y: 31 }); assert.equal(warmth(early).word, 'Brûlant'); go(early, 'isle.cursed'); assert.ok(!entities(early).some(e => e.id === 'isle.cursed.radeau'));
});
