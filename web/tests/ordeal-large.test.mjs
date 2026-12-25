// "La rue qui flotte": a village of doors at sea, from isle to isle, and a street to put down on a beach.
// Works on the files of the quest alone: a small world is made of copies of the places it goes through.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { holds, present } from '../src/lair-builder.mjs';
import { DOORS, LARGE_BESTIARY, LARGE_QUESTS, LEVELS, PLOTS, RACK, ROUTE, SETTLED, between, buildShore, happy, largeEnemies, largeNext, layLarge, wayOf } from '../src/large.mjs';
import { ISLES_PLAYED } from '../src/isles/index.mjs';
import rules, { content } from '../src/ordeals/large.mjs';
import tale from '../src/tales/large.mjs';
import looks from '../src/gfx/tales/large.mjs';

const world = Object.fromEntries(ROUTE.map(({ area }) => { const { entities, crew = [], ...rest } = WORLD[area], theirs = e => !e.id.startsWith('large.') && e.id !== 'isle.cursed.radeau'; return [area, { ...rest, entities: entities.filter(theirs), crew: crew.filter(theirs) }]; }));
const before = Object.fromEntries(Object.entries(world).map(([id, a]) => [id, [...a.entities, ...a.crew, ...(a.folk || []), ...(a.doors || [])]])); layLarge(world); world['large.greve'] = buildShore();
const mine = Object.entries(world).flatMap(([id, a]) => [...a.entities, ...a.crew].filter(e => !before[id]?.includes(e)).map(e => [id, e]));
const id = n => 'large.tale' + n, free = (area, x, y) => world[area].blocked[y]?.[x] === false;
/** A save as the conditions read it: `n` steps done, `taken` more accepted. */
const at = (n, taken = 0, choices = {}, events = []) => ({ looted: [], defeated: [], bag: {}, x: 0, y: 0, townQuests: { completed: LARGE_QUESTS.slice(0, n).map(q => q.id), accepted: LARGE_QUESTS.slice(0, n + taken).map(q => q.id), events, choices: { ...Object.fromEntries(LARGE_QUESTS.slice(0, n).filter(q => q.options).map(q => [q.id, q.options.find(o => !o.wrong).value])), ...Object.fromEntries(Object.entries(choices).filter(([quest]) => Number(quest.slice(10)) <= n)) } } });
const there = (area, game) => [...world[area].entities, ...world[area].crew].filter(e => present({ ...e, buried: null }, game));
const WAYS = ['sea', 'boat'].flatMap(a => ['together', 'stay'].flatMap(b => ['enough', 'keep'].map(c => ({ [id(4)]: a, [id(6)]: b, [id(8)]: c }))));
/** Everywhere one can walk to from there, in steps, corners included. */
function walkFrom(area, x, y) {
  const far = new Map([[x + ',' + y, 0]]), line = [[x, y]];
  for (const [a, b] of line) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((i || j) && free(area, a + i, b + j) && free(area, a + i, b) && free(area, a, b + j) && !far.has((a + i) + ',' + (b + j))) { far.set((a + i) + ',' + (b + j), far.get(a + ',' + b) + 1); line.push([a + i, b + j]); }
  return far;
}

test('ten steps in the order of the levels, each with somebody to give it and a way to end it', () => {
  assert.equal(LARGE_QUESTS.length, 10);
  LARGE_QUESTS.forEach((quest, i) => {
    assert.equal(quest.id, id(i + 1)); assert.deepEqual(quest.requires, i ? [id(i)] : []);
    const giver = there(quest.town, at(i, 0, WAYS[0], i === 9 ? ['trial:' + id(9)] : [])).filter(e => e.id === quest.giver); assert.equal(giver.length, 1, quest.giver); assert.ok(quest.offer.length && quest.reminder && quest.where);
    for (const need of quest.needs) { const [kind, ...rest] = (need.event || '').split(':'), what = rest.at(-1); if (need.kind === 'defeated') assert.ok(mine.some(([, e]) => e.id === need.id && e.enemy)); else if (kind === 'hear') assert.ok(quest.hears[what] && (before[quest.town] || []).concat(world[quest.town].crew).some(e => e.id === what), need.event); else if (kind === 'read') assert.ok(there(quest.town, at(i, 1)).some(e => e.id === what), need.event); else assert.ok({ race: quest.race, row: quest.row, trial: quest.trial }[kind], need.event); }
    if (quest.options) { const good = quest.options.filter(o => !o.wrong); assert.ok(good.length >= 2 && good.every(o => o.reward.gold && o.line.length && o.after)); assert.equal(quest.options.length - good.length, i === 9 ? 0 : 1); } else assert.ok(quest.complete && quest.reward && quest.after);
    for (const step of quest.brew || []) assert.equal(step.options.filter(o => !o.wrong).length, 1);
  });
  // The level of each isle, never lower than the one before.
  for (const { area, step } of ROUTE.slice(1)) { const { level } = ISLES_PLAYED.find(isle => 'isle.' + isle.id === area); assert.ok(LEVELS[step] >= level && LEVELS[step] <= level + 3, area); assert.ok(LEVELS[step] > (LEVELS[step - 1] || 0)); }
  assert.equal(LARGE_QUESTS[9].options.length, 3); assert.equal(largeNext(at(0)), null); assert.match(largeNext(at(1)).where, /Tortue/); assert.equal(largeNext(at(1, 1)), null); assert.equal(largeNext(at(10)), null);
});

test('every place is free, reachable on foot, and apart from what was already there', () => {
  for (const area of Object.keys(world)) {
    const list = mine.filter(([where]) => where === area).map(([, e]) => e), start = area === 'large.greve' ? [30, 31] : area === 'coast.town' ? [3, 15] : world[area].entry, far = walkFrom(area, ...start);
    for (const e of list) {
      assert.ok(free(area, e.x, e.y) && far.has(e.x + ',' + e.y), e.id); for (const one of before[area] || []) assert.ok(Math.hypot(one.x - e.x, one.y - e.y) >= (one.type === 'enemy' ? 4 : 2), `${e.id} ${one.id}`);
    }
  }
  // Whoever is there at the same moment leaves room for the others, and nobody is there twice.
  for (const chosen of WAYS) for (let n = 0; n <= 10; n++) for (const taken of [0, 1]) for (const events of n > 8 ? [['trial:' + id(9)]] : n === 8 && taken ? [[], ['trial:' + id(9)]] : [[]]) for (const ending of n > 9 ? ['marches', 'ici', 'craie'] : [null]) {
    const now = at(n, taken, { ...chosen, ...(ending ? { [id(10)]: ending } : {}) }, events);
    for (const area of Object.keys(world)) { const list = there(area, now).filter(e => !before[area]?.includes(e)); assert.equal(new Set(list.map(e => e.id)).size, list.length, area + n); list.forEach((e, i) => list.slice(i + 1).forEach(one => assert.ok(Math.hypot(one.x - e.x, one.y - e.y) >= 2, `${e.id} ${one.id}`))); }
  }
});

test('the door that slides on the ice can be caught, if one hurries', () => {
  const start = world['isle.ice'].crew.find(e => e.id === 'large.ice.colline'), goal = world['isle.ice'].crew.find(e => e.race), steps = walkFrom('isle.ice', start.x, start.y).get(goal.x + ',' + goal.y), { race } = LARGE_QUESTS[3];
  assert.ok(steps > 25 && race.steps >= steps * 1.4 && race.steps <= steps * 2.2, `${steps} ${race.steps}`);
});

const fresh = (chose = WAYS[0]) => rules.begin({ chose });
const every = []; (function go(list) { if (list.length === 6) return every.push(list); for (let p = 0; p < 9; p++) if (!list.includes(p)) go([...list, p]); })([]);
test('whatever was decided at sea, the street can be put down, and never by chance', () => {
  assert.equal(every.length, 60480);
  for (const chose of WAYS) {
    const way = wayOf(chose), good = every.filter(list => DOORS.every(who => happy(who, list, way))); assert.ok(good.length >= 1 && good.length <= 60, `${JSON.stringify(chose)} ${good.length}`);
    // Every wish counts: without it there would be more answers.
    for (const who of DOORS) assert.ok(every.filter(list => DOORS.every(one => one === who || happy(one, list, way))).length > good.length, who);
    // What one finds in the morning is one of the answers.
    const homes = DOORS.map(who => SETTLED.filter(([one, , when]) => one === who && holds({ chose: when }, at(9, 0, chose)))); assert.ok(homes.every(list => list.length === 1)); assert.ok(good.some(list => list.join() === homes.map(([one]) => one[1]).join()), JSON.stringify(chose));
  }
  assert.equal(between(0, 8), 4); assert.equal(between(0, 4), 2);
});

const touch = (state, key) => { const said = rules.touch(state, 'large.greve.' + key, {}); assert.ok(rules.valid(state), key); return said; };
test('a door is carried, put down, swapped, and the last lantern ends it', () => {
  for (const chose of WAYS) {
    const state = fresh(chose), way = wayOf(chose), good = every.find(list => DOORS.every(who => happy(who, list, way))); let said; assert.equal(rules.hud(state).lit, 0); assert.ok(rules.valid(state));
    DOORS.forEach((who, i) => { said = touch(state, 'porte-' + who); assert.ok(said.text[0].length > 20); assert.match(rules.hud(state).text, who === 'albertine' ? /(Albertine|paillasson)/ : new RegExp({ pelagie: 'Pélagie', honore: 'Honoré', philemon: 'Philémon', josse: 'Josse', colline: 'Colline' }[who])); said = touch(state, 'place-' + good[i]); assert.equal(!!said.done, i === 5); });
    assert.ok(content(state).every(Boolean)); assert.equal(rules.hud(state).lit, 6);
  }
  const state = fresh(); touch(state, 'porte-josse'); assert.match(touch(state, 'porte-honore').text[0], /Honoré/); assert.equal(state.held, 1); touch(state, 'place-0'); touch(state, 'porte-josse'); touch(state, 'place-0'); assert.equal(state.held, 1); assert.equal(state.plots[0], 4);
  assert.match(touch(state, 'place-8').log, /éteinte/); assert.match(touch(state, 'place-7').log, /libre/); assert.equal(touch(state, 'porte-josse'), null); assert.equal(touch(state, 'pancarte'), null); assert.equal(touch(state, 'place-9'), null);
});

test('what is seen follows what is carried, and a damaged state is refused', () => {
  const game = at(8, 1, WAYS[2]), list = there('large.greve', game), state = fresh(WAYS[2]), ctx = { hero: { x: 12.4, y: 20 } }, show = () => rules.entities(state, list, ctx);
  assert.equal(list.filter(e => e.trial).length, PLOTS.length + RACK.length); assert.deepEqual(show(), list); touch(state, 'porte-albertine'); assert.ok(!show().some(e => e.id === 'large.greve.porte-albertine')); assert.equal(show().at(-1).x, 12.4); assert.ok(show().at(-1).passing);
  touch(state, 'place-5'); assert.equal(show().find(e => e.id === 'large.greve.place-5').name, `Le paillasson d'Albertine`); assert.equal(show().length, list.length - 1); assert.ok(JSON.stringify(state).length < 200);
  for (const broken of [{ held: 6 }, { held: 2 }, { plots: [1] }, { plots: [0, 0, -1, -1, -1, -1, -1, -1, -1] }, { way: 8 }, { met: -1 }, { met: 0 }, { more: 1 }]) assert.ok(!rules.valid({ ...state, ...broken }), JSON.stringify(broken));
  // Played at random for long, it never breaks.
  let seed = 7; const random = n => (seed = seed * 48271 % 2147483647) % n, keys = [...DOORS.map(who => 'porte-' + who), ...PLOTS.map((_, n) => 'place-' + n)], played = fresh(WAYS[5]); for (let i = 0; i < 3000; i++) if (touch(played, keys[random(keys.length)])?.done) Object.assign(played, fresh(WAYS[5]));
});

test('people remember, everything can be drawn, and the words keep to the letters of the game', () => {
  const last = LARGE_QUESTS[9]; for (const chose of WAYS) assert.equal(last.then.filter(({ when }) => holds(when, at(9, 1, { ...chose, [id(1)]: 'boat', [id(5)]: 'bell' }))).length, 4);
  for (const [, e] of mine) for (const { when } of e.recall || []) for (const [quest, values] of Object.entries(when.chose || {})) for (const value of values) assert.ok(LARGE_QUESTS.find(one => one.id === quest).options.some(o => o.value === value && !o.wrong), e.id);
  const drawable = parts => parts.length && parts.every(p => [p.dx, p.y, p.dz, ...p.scale, ...p.tint].every(Number.isFinite)), games = [undefined, at(8, 1, WAYS[3]), at(10, 0, { ...WAYS[4], [id(1)]: 'boat', [id(10)]: 'craie' }, ['race:' + id(4), 'row:' + id(7)])];
  games[1].townQuests.trial = { quest: id(9), state: { ...fresh(WAYS[3]), plots: [4, -1, 1, 0, 2, 5, -1, -1, -1], held: 3, met: 63 } };
  for (const e of [...mine.map(([, one]) => one), { id: 'large.greve.portee', look: 'large-portee' }]) { if (e.look) for (const game of games) { const { parts, tall } = looks.looks[e.look](e, game); assert.ok(drawable(parts) && tall > 0, e.id); } if (e.like) assert.ok(looks.people[e.like], e.like); }
  assert.ok(looks.species['large.rapporteuse']); const { 'large.rapporteuse': wave } = largeEnemies(ENEMIES); assert.ok(wave.hp > 0 && wave.name === tale.foe.name && LARGE_BESTIARY[0].id === 'large.rapporteuse'); assert.equal(tale.errand, id(10)); assert.equal(tale.item.id, looks.charm.id);
  const lines = tale.drawing.raw.replace(/^\n|\n$/g, '').split('\n'); assert.ok(lines.length <= 7 && lines.every(line => line.length <= 12)); assert.ok(Object.keys(tale.drawing.tint).every(char => tale.drawing.raw.includes(char)));
  const words = []; (function read(value) { if (typeof value === 'string') words.push(value); else if (value && typeof value === 'object') Object.values(value).forEach(read); })([LARGE_QUESTS, mine.map(([, e]) => [e.name, e.text, e.won, e.says, e.wait, e.dawn, e.recall]), LARGE_BESTIARY, tale.item, tale.rumor, tale.foe]); for (const line of words) assert.match(line, /^[ -~À-ÿŒœ]+$/, line);
});
