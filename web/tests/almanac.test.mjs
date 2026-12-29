import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, choose, interact, nearby, stats } from '../src/engine.mjs';
import { WORLD, ITEMS } from '../src/world.mjs';
import { snapshot, validateState } from '../src/save.mjs';
import { DAYS, GIFTS, YEAR, MONTHS, dayAt, stamp, season, today, given } from '../src/almanac/calendar.mjs';
import { FEASTS, FEAST_ARMS, placeId } from '../src/almanac/feasts.mjs';
import { dawn, honour, honoured, lateDay, wanted, almanacTraits, almanacMark, MILESTONES, LATE_COUNT } from '../src/almanac/rules.mjs';
import { almanacInteract, almanacChoose, almanacOptions } from '../src/almanac/play.mjs';
import { feasting } from '../src/almanac/calendar.mjs';
import { pieceOf } from '../src/music.mjs';
import { PIECES } from '../src/music-files.mjs';

const on = (month, day, year = 2027) => new Date(year, month - 1, day, 12);
const add = (game, id, n = 1) => { game.bag[id] = (game.bag[id] || 0) + n; };
const log = (game, text) => game.log.push(text);
const open = (game, kind, title, text, art, choices = []) => { game.ui = { kind, title, text: [...text], art, choices }; };
const gainXp = () => {};
const api = { open, log, add, gainXp };
const fresh = (month = 5, day = 6) => { const game = createGame(); game.area = 'village'; dawn(game, on(month, day)); return game; };
// Gives the traveller all that a day may want.
const supply = (game, late = false) => { const want = wanted(game, late); if (want.gold) game.player.gold += want.count; else if (want.item) add(game, want.item, want.count); else { game.steps += 5000; game.almanac.fights += 50; game.almanac.picks += 50; } };

test('The year has 366 days, each with its own name, gift and wish, in words the game can draw', () => {
  assert.equal(DAYS.length, 366); assert.equal(YEAR, 366);
  assert.equal(new Set(DAYS.map(day => day.name)).size, 366); assert.equal(new Set(DAYS.map(day => day.text)).size, 366);
  const long = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  MONTHS.forEach((_, i) => assert.equal(DAYS.filter(day => day.month === i).length, long[i]));
  for (const day of DAYS) { assert.match(day.name + day.text, /^[ -~À-ÿŒœ]+$/); assert.ok(day.gift && day.wish, day.name); assert.ok(day.text.length > 30 && day.text.length <= 200, day.name); }
  // No gift is given two days running so often that it becomes the season's; all of them come round.
  for (const gift of Object.values(GIFTS)) assert.ok(DAYS.filter(day => day.gift === gift).length >= 15, gift.name);
});

test('Without a date nothing changes; with one, the day begins once', () => {
  const game = createGame();
  assert.equal(today(game), null); assert.equal(season(game), null); assert.deepEqual(almanacTraits(game), []); assert.deepEqual(almanacOptions(game), []); assert.equal(given(game, 'learn'), 0);
  const { day } = dawn(game, on(2, 14)); assert.equal(day.index, 44); assert.equal(dawn(game, on(2, 14)), null); assert.ok(dawn(game, on(2, 15)));
  assert.equal(dayAt(stamp(on(12, 31))).index, 365); assert.equal(dayAt(stamp(on(3, 1))).index, 60);
});

test('A day is kept once, whatever it asks, and gives something back', () => {
  for (let month = 1; month <= 12; month++) for (const date of [2, 9, 17, 26]) {
    const game = fresh(month, date); game.bag = {}; game.player.gold = 0;
    assert.equal(honour(game, false, api), null, 'nothing is given for nothing');
    supply(game);
    const { day, first, pay } = honour(game, false, api);
    assert.ok(first && honoured(game) && game.almanac.pages.includes(day.index)); assert.ok(pay.xp > 0 && game.bag.elixir > 0);
    supply(game); assert.equal(honour(game, false, api), null, 'once a day');
    for (const [id, n] of Object.entries(game.bag)) assert.ok(n >= 0, id);
  }
});

test('No day is lost for good: the 29th of February can be caught up in an ordinary year', () => {
  const game = fresh(3, 1); assert.equal(lateDay(game).name, DAYS[59].name);
  supply(game, true); assert.equal(wanted(game, true).count, LATE_COUNT);
  assert.equal(honour(game, true, api).day.index, 59); assert.equal(lateDay(game), null, 'one a day');
  // A whole year from the late pages alone.
  for (let n = 1; game.almanac.pages.length < YEAR; n++) { assert.ok(n <= YEAR); dawn(game, new Date(2027, 2, 1 + n, 12)); supply(game); honour(game, false, api); if (lateDay(game)) { supply(game, true); honour(game, true, api); } }
  assert.equal(new Set(game.almanac.pages).size, YEAR);
  assert.equal(almanacTraits(game).length, MILESTONES.length + (today(game).gift.trait ? 1 : 0));
  assert.deepEqual(validateState(snapshot(game)).almanac, game.almanac);
});

test('A gift of the day never touches life or aura, so a save is as good tomorrow', () => {
  for (const gift of Object.values(GIFTS)) assert.ok(!gift.trait || !['hp', 'mana', 'maxHp', 'maxMana'].some(key => key in gift.trait));
  for (const one of MILESTONES) assert.ok(!['hp', 'mana'].some(key => key in one.trait));
  const game = fresh(), before = stats(game).maxHp; dawn(game, on(5, 7)); assert.equal(stats(game).maxHp, before);
});

test('The four feasts are held on the square, each in its season and nowhere else in the year', () => {
  for (const [id, month, day] of [['hiver', 12, 28], ['hiver', 1, 2], ['printemps', 3, 25], ['ete', 6, 21], ['automne', 9, 30], [null, 5, 5], [null, 11, 1]]) { const game = fresh(month, day); assert.equal(season(game), id); assert.equal(feasting(game, 'any'), !!id); }
  const ids = WORLD.village.crew.map(e => e.id); assert.equal(new Set(ids).size, ids.length);
  for (const feast of FEASTS) for (const one of [...feast.people, ...feast.things]) { const e = WORLD.village.crew.find(who => who.id === placeId(feast, one.key)); assert.ok(e && !WORLD.village.blocked[e.y][e.x], one.key); }
  // All of them can be walked to from the fire of the square.
  const { blocked } = WORLD.village, walked = new Set(['30,24']), road = [[30, 24]];
  for (const [x, y] of road) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = `${x + dx},${y + dy}`; if (blocked[y + dy]?.[x + dx] === false && !walked.has(key)) { walked.add(key); road.push([x + dx, y + dy]); } }
  for (const e of WORLD.village.crew.filter(one => one.almanac)) assert.ok(walked.has(`${e.x},${e.y}`), e.id);
  const towns = Object.values(WORLD).filter(area => (area.crew || []).some(e => e.type === 'festoon')); assert.ok(towns.length > 30);
  for (const area of towns) for (const e of area.crew.filter(one => one.type === 'festoon')) assert.ok(e.passing && !area.entities.some(one => one.x === e.x && one.y === e.y), e.id);
});

test('Every feast can be lived from the first word to the last, whichever way it ends', () => {
  const start = { hiver: [12, 28], printemps: [3, 25], ete: [6, 21], automne: [9, 30] };
  for (const feast of FEASTS) for (const end of feast.steps.at(-1).ends.keys()) {
    const game = fresh(...start[feast.id]); game.player.level = 60;
    feast.steps.forEach((step, n) => {
      const e = WORLD.village.crew.find(who => who.id === placeId(feast, step.at)); assert.ok(e, step.at); assert.equal(almanacMark(e, game), '!');
      almanacInteract(game, e, api); assert.ok(game.ui.text.length);
      const answers = step.choices || step.ends;
      if (step.choices) {
        const wrong = step.choices.findIndex(choice => !choice.right), right = step.choices.findIndex(choice => choice.right); assert.ok(right >= 0, step.at);
        if (wrong >= 0) { almanacChoose(game, game.ui.choices[wrong], api); assert.equal(game.almanac.feasts[feast.id] || 0, n, 'a wrong answer can be taken back'); assert.ok(game.ui.choices.some(choice => choice.pick === right)); }
        almanacChoose(game, { action: 'feast', feast: feast.id, step: n, pick: right }, api);
      } else if (answers) almanacChoose(game, game.ui.choices[end], api);
      assert.equal(game.almanac.feasts[feast.id], n + 1);
    });
    assert.equal(game.almanac.ends[feast.id], end);
    const suit = 'feste.' + feast.gift; assert.equal(game.bag[suit], 1); assert.ok(game.tempers[suit] > 1); assert.equal(ITEMS[suit].kind, 'armor');
    for (const one of feast.people) { almanacInteract(game, WORLD.village.crew.find(who => who.id === placeId(feast, one.key)), api); assert.ok(game.ui.text[0].length > 10); }
    game.ui = null; assert.deepEqual(validateState(snapshot(game)).almanac, game.almanac);
  }
  assert.equal(FEAST_ARMS.length, 4);
});

test('A save from before the almanac opens, and a forged one does not', () => {
  const game = fresh(12, 28), save = JSON.parse(JSON.stringify(snapshot(game))); delete save.almanac;
  assert.deepEqual(validateState(save).almanac.pages, []);
  for (const bad of [{ date: 20270231 }, { pages: [4, 4] }, { pages: [366] }, { feasts: { hiver: 8 } }, { feasts: { hiver: 7 } }, { ends: { hiver: 1 } }, { land: 'nulle-part' }, { fights: -1 }]) { const forged = JSON.parse(JSON.stringify(snapshot(game))); Object.assign(forged.almanac, bad); assert.throws(() => validateState(forged), undefined, JSON.stringify(bad)); }
});

test('In the game itself: Madame Quantième at her desk, then the inn, then the square', () => {
  const game = fresh(12, 28); supply(game);
  const stand = (id, place = 'village') => { const land = WORLD[place], e = [...(land.crew || []), ...land.entities].find(one => one.id === id); game.area = place; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { game.x = e.x + dx; game.y = e.y + dy; if (!land.blocked[game.y][game.x] && nearby(game)[0]?.id === e.id) break; } assert.equal(nearby(game)[0]?.id, e.id); interact(game); return e; };
  const pick = label => { const n = game.ui.choices.findIndex(choice => label.test(choice.label)); assert.ok(n >= 0, label + ' : ' + game.ui.choices.map(choice => choice.label)); assert.ok(choose(game, n)); };
  stand('village.quantieme'); pick(/page du jour/); const level = game.player.level, xp = game.player.xp; pick(/^Fêter ce jour/); assert.ok(honoured(game) && (game.player.level > level || game.player.xp > xp));
  game.ui = null; stand('in-village-auberge-keeper', 'in-village-auberge'); pick(/almanach/); assert.match(game.ui.title, /28 décembre/i);
  game.ui = null; stand('feste.hiver.ovide'); assert.ok(game.ui.text.length);
});

test('Every innkeeper keeps a copy, and each feast has its own music on the square', () => {
  const game = fresh(12, 28); assert.match(almanacOptions(game)[0].label, /almanach/i);
  assert.equal(almanacChoose(game, { action: 'market' }, api), null);
  const heard = FEASTS.map(feast => pieceOf({ biome: 'meadow', safe: true, feast: feast.id })); assert.equal(new Set(heard).size, 4);
  for (const name of heard) assert.ok(PIECES[name], name);
  assert.equal(pieceOf({ biome: 'meadow', safe: true, feast: null }), 'village'); assert.equal(pieceOf({ biome: 'meadow', fight: true, feast: 'hiver' }), 'battle');
});
