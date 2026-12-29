// "Onze bougies de retard": the great quest of the land that had no name, played through the engine from the
// first invitation to the last chair, then its places, its trial and its drawings on their own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, entities, interact, choose } from '../src/engine.mjs';
import { WORLD, ENEMIES, ITEMS } from '../src/world.mjs';
import { TALES, TOWN_QUEST_BY_ID, ALL_ERRANDS } from '../src/town-quests.mjs';
import { FETE_BESTIARY, FETE_QUESTS, GUESTS, ORDER, SEATS, STORIES, buildParty, feteNext } from '../src/fete.mjs';
import rules from '../src/ordeals/fete.mjs';
import tale from '../src/tales/fete.mjs';
import looks from '../src/gfx/tales/fete.mjs';

const id = n => 'fete.tale' + n;
const listOf = area => [...area.entities, ...(area.crew || []), ...(area.folk || [])];
const areaOf = entity => Object.keys(WORLD).find(key => listOf(WORLD[key]).some(one => one.id === entity));
/** Stand on somebody and speak to them. */
function talk(game, entity, where = areaOf(entity)) {
  assert.ok(where, entity);
  // Stand there first: what is buried only shows from close by.
  const spot = listOf(WORLD[where]).find(one => one.id === entity);
  game.area = where; game.ui = null; Object.assign(game, { x: spot.x ?? spot.at[0], y: spot.y ?? spot.at[1] });
  const there = entities(game).find(one => one.id === entity);
  assert.ok(there, `${entity} absent de ${where}`);
  Object.assign(game, { x: there.x, y: there.y });
  assert.ok(interact(game), entity);
  return game.ui;
}
const pick = (game, find) => { const i = game.ui.choices.findIndex(find); assert.ok(i >= 0, JSON.stringify(game.ui.choices.map(c => c.label))); choose(game, i); };
const ready = () => { const game = createGame(); game.townQuests.completed.push(...STORIES); game.townQuests.choices['appel.turn'] = 'violet'; return game; };

test('seventeen steps, the first one only once every country has its story told', () => {
  assert.equal(FETE_QUESTS.length, 17); assert.equal(TALES.fete.steps.length, 17); assert.ok(TALES.fete.road);
  assert.equal(STORIES.length, 15); assert.ok(STORIES.every(quest => TOWN_QUEST_BY_ID[quest]), STORIES.filter(q => !TOWN_QUEST_BY_ID[q]).join());
  FETE_QUESTS.forEach((quest, i) => { assert.equal(quest.id, id(i + 1)); assert.deepEqual(quest.requires, i ? [id(i)] : STORIES); assert.ok(quest.offer.length && quest.reminder && quest.where && quest.name); });
  assert.equal(new Set(ALL_ERRANDS.map(quest => quest.name)).size, ALL_ERRANDS.length, 'deux quêtes ont le même nom');
  const game = ready(); assert.equal(feteNext(game), null);
  game.townQuests.completed.push(id(1)); assert.equal(feteNext(game).step, 2);
  // Without the last story, nobody asks.
  const early = createGame(); early.townQuests.completed.push(...STORIES.slice(0, -1));
  assert.ok(!talk(early, 'appel.town.folk1').choices.some(c => c.quest === id(1)));
});

test('the quest is played to its end, wrong answers leaving the question open', () => {
  const game = ready(), done = quest => game.townQuests.completed.includes(quest);
  for (const quest of FETE_QUESTS) {
    talk(game, quest.giver); pick(game, c => c.mode === 'accept' && c.quest === quest.id);
    assert.ok(game.ui.text.every(line => typeof line === 'string'), quest.id);
    if (quest.swap) {
      const chain = Object.entries(quest.swap.deals);
      for (const [person, deal] of chain) { talk(game, person); pick(game, c => c.mode === 'swap' && c.quest === quest.id); assert.equal(game.ui.text[0], deal.line); }
    }
    for (const need of quest.needs) {
      const [kind, ...rest] = (need.event || '').split(':');
      if (need.kind === 'defeated') game.defeated.push(need.id);
      else if (kind === 'hear') talk(game, rest.at(-1));
      else if (kind === 'read') talk(game, rest.at(-1));
    }
    if (quest.trial) {
      talk(game, quest.giver); pick(game, c => c.mode === 'trial'); assert.equal(game.townQuests.trial.quest, quest.id);
      // Somebody else first: nothing is lost.
      talk(game, 'fete.pre.invite-' + GUESTS[ORDER[1]].key); assert.equal(game.townQuests.trial.state.got, 0);
      for (const at of ORDER) talk(game, 'fete.pre.invite-' + GUESTS[at].key);
      assert.ok(game.townQuests.events.includes('trial:' + quest.id));
    }
    if (quest.brew) {
      for (const [n, stage] of quest.brew.entries()) {
        for (const wrong of stage.options.filter(o => o.wrong)) {
          const trial = structuredClone(game); talk(trial, quest.giver);
          const rights = quest.brew.map(s => s.options.find(o => !o.wrong).value); rights[n] = wrong.value;
          for (const value of rights) pick(trial, c => c.mode === 'brew' && c.picks.at(-1) === value);
          assert.ok(!trial.townQuests.completed.includes(quest.id), wrong.value);
        }
      }
      talk(game, quest.giver);
      for (const stage of quest.brew) pick(game, c => c.mode === 'brew' && c.picks.at(-1) === stage.options.find(o => !o.wrong).value);
    } else if (quest.options) {
      for (const wrong of quest.options.filter(o => o.wrong)) { talk(game, quest.giver); pick(game, c => c.mode === 'decide' && c.value === wrong.value); assert.ok(!done(quest.id), wrong.value); }
      talk(game, quest.giver); pick(game, c => c.mode === 'decide' && c.value === quest.options.find(o => !o.wrong).value);
    } else { talk(game, quest.giver); pick(game, c => c.mode === 'claim' && c.quest === quest.id); }
    assert.ok(done(quest.id), quest.id);
  }
  assert.equal(game.bag.douzieme, 1);
  // The black candle of the deeps keeps its name and its place.
  assert.equal(ITEMS.bougie.name, 'Bougie noire'); assert.equal(ITEMS.douzieme.name, tale.item.name); assert.equal(feteNext(game), null);
  // Whoever is asked afterwards remembers what was done with the card.
  assert.ok(talk(game, 'mimic.hamlet.folk1').text.some(line => line.includes('seizième chaise')));
});

test('everything it puts down is free, reachable and apart from what was there', () => {
  const meadow = buildParty(), free = (area, x, y) => area.blocked[y]?.[x] === false;
  const walk = (area, x, y) => { const far = new Set([x + ',' + y]), line = [[x, y]];
    for (const [a, b] of line) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(area, a + i, b + j) && !far.has((a + i) + ',' + (b + j))) { far.add((a + i) + ',' + (b + j)); line.push([a + i, b + j]); }
    return far; };
  const mine = e => e.id.startsWith('fete.');
  for (const [key, area] of Object.entries(WORLD)) {
    const list = [...area.entities, ...(area.crew || [])].filter(mine); if (!list.length) continue;
    const whole = key === 'fete.pre' ? meadow : area, far = walk(whole, ...(whole.entry || whole.arrive || [30, 19]));
    const others = [...whole.entities, ...(whole.crew || []), ...(whole.folk || []).map(f => ({ ...f, x: f.x ?? f.at[0], y: f.y ?? f.at[1] })), ...(whole.doors || [])].filter(e => !mine(e));
    for (const e of list) {
      assert.ok(free(whole, e.x, e.y) && far.has(e.x + ',' + e.y), e.id);
      for (const one of others) assert.ok(Math.hypot(one.x - e.x, one.y - e.y) >= (one.type === 'enemy' ? 4 : 2), `${e.id} ${one.id}`);
    }
  }
  // At the cloth, at any moment, no two share a spot.
  const at = n => ({ looted: [], defeated: [], bag: {}, x: 0, y: 0, townQuests: { completed: [...STORIES, ...FETE_QUESTS.slice(0, n).map(q => q.id)], accepted: [], events: [], choices: {} } });
  for (const n of [15, 16, 17]) { const game = createGame(); Object.assign(game.townQuests, at(n).townQuests); game.area = 'fete.pre';
    const there = entities(game); assert.equal(new Set(there.map(e => e.id)).size, there.length, String(n));
    there.forEach((e, i) => there.slice(i + 1).forEach(one => assert.ok(Math.hypot(one.x - e.x, one.y - e.y) >= 2, `${e.id} ${one.id}`))); }
  assert.equal(SEATS.length, GUESTS.length); assert.equal(new Set(ORDER).size, GUESTS.length);
});

test('the trial refuses a damaged state and names the present it looks at', () => {
  const state = rules.begin({ chose: {} });
  assert.ok(rules.valid(state)); assert.match(rules.hud(state).text, new RegExp(GUESTS[ORDER[0]].present.slice(0, 8)));
  assert.equal(rules.touch(state, 'fete.pre.nappe'), null);
  for (const broken of [{ got: -1 }, { got: 14 }, { got: 1.5 }, { got: 0, more: 1 }]) assert.ok(!rules.valid(broken), JSON.stringify(broken));
  for (const at of ORDER.slice(0, -1)) { rules.touch(state, 'fete.pre.invite-' + GUESTS[at].key); assert.ok(rules.valid(state)); }
  assert.equal(rules.touch(state, 'fete.pre.invite-' + GUESTS[ORDER.at(-1)].key).done, true);
});

test('everything can be drawn, the creatures are built, and the words keep to the letters of the game', () => {
  const meadow = buildParty(), drawable = parts => parts.length && parts.every(p => [p.dx, p.y, p.dz, ...p.scale, ...p.tint].every(Number.isFinite));
  const placed = [...Object.values(WORLD).flatMap(a => [...a.entities, ...(a.crew || [])]).filter(e => e.id.startsWith('fete.')), ...meadow.entities, ...meadow.crew];
  const after = createGame(); after.townQuests.completed.push(...FETE_QUESTS.map(q => q.id)); after.townQuests.events.push('trial:fete.tale17', 'read:fete.coque.noix1');
  for (const e of placed) if (e.look?.startsWith('fete-')) for (const game of [undefined, createGame(), after]) assert.ok(drawable(looks.looks[e.look](e, game).parts), e.look);
  for (const creature of ['fete.contretemps', 'fete.empechement']) { assert.ok(looks.species[creature]); assert.ok(ENEMIES[creature].hp > 0); assert.ok(FETE_BESTIARY.some(page => page.id === creature)); }
  assert.ok(tale.foe.blows.length === 4 && tale.item.id === 'douzieme');
  const lines = tale.drawing.raw.replace(/^\n|\n$/g, '').split('\n'); assert.ok(lines.length <= 7 && lines.every(line => line.length <= 12));
  assert.ok(Object.keys(tale.drawing.tint).every(char => tale.drawing.raw.includes(char)));
  const words = []; (function read(value) { if (typeof value === 'string') words.push(value); else if (value && typeof value === 'object') Object.values(value).forEach(read); })([FETE_QUESTS, FETE_BESTIARY, tale.item, tale.rumor, tale.foe, GUESTS, placed.map(e => [e.name, e.text, e.says])]);
  for (const line of words) assert.match(line, /^[ -~À-ÿŒœ\n]+$/, line);
});
