// The three houses of the inn: ranks, missions of the week, banners, changing sides.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, interact, choose, entities, stats, perks, combatAction, takeStock } from '../src/engine.mjs';
import { WORLD, ITEMS, ALL_ENTITIES } from '../src/world.mjs';
import { encode, decode } from '../src/save.mjs';
import { dawn } from '../src/almanac/rules.mjs';
import { traitLines } from '../src/gear.mjs';
import { HOUSES, HOUSE_IDS, HOUSE_BY_ID, RANKS, COLOURS, TALK, FELLOWS, DRESSED } from '../src/orders/orders.mjs';
import { JOBS, COUNTS, ESTEEM, TOWN_IDS, mondayOf, rankOf, waitingRank, earn, join, mayMove, turnWeek, tallyOrder, settleOrders, ownerOf, townsOf, leader, weekDone, jobOf, jobLine, finishJob, orderTraits, validateOrders, newOrders } from '../src/orders/rules.mjs';
import { orderOptions } from '../src/orders/play.mjs';
import { buildYard, buildRooms, bannersOf } from '../src/orders/places.mjs';

const on = (day, month = 12, year = 2026) => new Date(year, month - 1, day, 12);
const add = (game, id, n = 1) => { game.bag[id] = (game.bag[id] || 0) + n; };
const api = { log: (game, text) => game.log.push(text), add, gainXp: () => {} };
const fresh = house => { const game = createGame(); closeDialog(game); dawn(game, on(29)); if (house) join(game, house); return game; };
const reload = game => (closeDialog(game), game.visited.includes(game.area) || game.visited.push(game.area), decode(encode(game)).game);
const PLACE = new Map(Object.values(WORLD).flatMap(area => [...area.entities, ...(area.crew || []), ...(area.folk || [])].map(e => [e.id, { area: area.id, e }])));
function meet(game, id) { const { area, e } = PLACE.get(id); closeDialog(game); game.area = area; if (!game.visited.includes(area)) game.visited.push(area); Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game), id); assert.equal(game.ui.title, e.name); return game.ui; }
const pick = (game, action) => { const at = game.ui.choices.findIndex(one => one.action === action); assert.ok(at >= 0, action + JSON.stringify(game.ui)); return choose(game, at); };
const MASTER = { rendre: 'ordre.rendeurs.jacquemine', garder: 'ordre.gardeurs.philibert', souffle: 'ordre.souffleurs.violaine' };

test('Each house is whole: ten ranks, ten missions, five lasting gifts, one suit, and words the game can draw', () => {
  assert.equal(HOUSES.length, 3); assert.equal(RANKS.length, 10); assert.ok(RANKS.every((n, i) => !i || n > RANKS[i - 1]));
  const lines = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(lines) : []);
  for (const line of lines([HOUSES, TALK, FELLOWS, DRESSED])) assert.match(line, /^[ -~À-ÿŒœ]+$/);
  assert.equal(new Set(HOUSES.flatMap(house => house.ranks)).size, 30); assert.equal(new Set(HOUSES.flatMap(house => house.missions.map(one => one.text))).size, 30);
  for (const house of HOUSES) {
    assert.equal(house.ranks.length, 10); assert.equal(house.missions.length, 10); assert.deepEqual(Object.keys(house.traits).map(Number), [2, 4, 6, 8, 10]);
    for (const trait of [...Object.values(house.traits), house.suit.trait]) for (const line of traitLines(trait)) assert.doesNotMatch(line, /undefined|NaN/); assert.ok(traitLines(house.suit.trait).length);
    for (let rank = 2; rank <= 10; rank++) assert.ok(house.said[rank]); assert.ok(ITEMS[house.suit.id]);
    for (const kind of Object.keys(COUNTS)) assert.ok(house.missions.some(one => one.kind === kind), house.id + ' ' + kind);
    for (const one of house.missions) assert.ok(COUNTS[one.kind] && one.done);
  }
  for (const one of COLOURS) assert.ok(one.towns <= TOWN_IDS.length + 1 && traitLines(one.trait).length);
});

test('A week begins on a Monday, across months and years', () => {
  assert.equal(mondayOf(20261228), 20261228); assert.equal(mondayOf(20270103), 20261228); assert.equal(mondayOf(20270104), 20270104); assert.equal(mondayOf(0), 0); assert.equal(mondayOf(20280301), 20280228);
});

test('Joining, being told a rank, and wearing what the house gives', () => {
  for (const id of HOUSE_IDS) {
    let game = fresh(); assert.ok(meet(game, MASTER[id]).text.includes(TALK[id].new)); assert.deepEqual(orderTraits(game), []);
    pick(game, 'order-join'); assert.equal(game.orders.id, id); assert.equal(rankOf(game), 1); assert.equal(game.orders.jobs.length, JOBS);
    game = reload(game); earn(game, RANKS.at(-1), api.log); assert.equal(rankOf(game), 10); assert.deepEqual(orderTraits(game), [], 'Nothing is given before it is told');
    const before = perks(game); meet(game, MASTER[id]);
    for (let rank = 2; rank <= 10; rank++) { assert.equal(waitingRank(game), rank); pick(game, 'order-rank'); assert.ok(game.ui.text.includes(HOUSE_BY_ID[id].said[rank])); }
    assert.equal(waitingRank(game), 0); assert.equal(orderTraits(game).length, 5); assert.notDeepEqual(perks(game), before); assert.equal(game.bag[HOUSE_BY_ID[id].suit.id], 1); assert.ok(game.tempers[HOUSE_BY_ID[id].suit.id] >= 1);
    game = reload(game); assert.equal(rankOf(game), 10); assert.equal(orderTraits(game).length, 5);
  }
});

test('The five missions of a week, each in its own way, and a new board on Monday', () => {
  for (const id of HOUSE_IDS) for (let week = 0; week < 8; week++) {
    let game = fresh(); dawn(game, on(29 + week * 7)); join(game, id); game = reload(game);
    assert.equal(new Set(game.orders.jobs.map(job => job.id)).size, JOBS);
    for (const { id: job } of [...game.orders.jobs]) {
      const now = game.orders.jobs.find(one => one.id === job), { kind } = jobOf(id, job); assert.doesNotMatch(jobLine(game, now), /undefined/);
      if (kind === 'fight') { game.area = now.region + '.wild'; for (let i = 0; i < COUNTS.fight; i++) tallyOrder(game, 'fight'); }
      else if (kind === 'pick') for (let i = 0; i < COUNTS.pick; i++) tallyOrder(game, 'pick');
      else { game.area = now.region + '.town'; if (kind === 'bring') { assert.equal(choose({ ...game, ui: { kind: 'dialog', title: '', text: [], choices: orderOptions(game).filter(one => one.job === job) } }, 0), false); add(game, now.region + '.material', COUNTS.bring); } game.ui = { kind: 'dialog', title: 'x', text: [], choices: orderOptions(game).filter(one => one.job === job) }; assert.equal(game.ui.choices.length, 1); choose(game, 0); closeDialog(game); }
      settleOrders(game, api); const done = game.orders.jobs.find(one => one.id === job); assert.ok(done.done, kind); assert.equal(ownerOf(game, done.region), id);
    }
    assert.ok(weekDone(game)); assert.equal(game.orders.kept, JOBS); assert.equal(game.orders.esteem[id], JOBS * ESTEEM.job + ESTEEM.week); assert.equal(game.orders.weeks, 1);
    game = reload(game); const old = game.orders.week; assert.equal(turnWeek(game), null, 'The same week changes nothing');
    const held = townsOf(game, id), { week: news } = dawn(game, on(29 + week * 7 + 7)); assert.ok(news.lost && news.by !== id); assert.equal(ownerOf(game, news.lost), news.by); assert.ok(townsOf(game, id) <= held);
    assert.notEqual(game.orders.week, old); assert.ok(game.orders.jobs.length === JOBS && !weekDone(game)); reload(game);
  }
});

test('A fight won in the right land counts, through the real rules', () => {
  const game = fresh('rendre'); game.orders.jobs = game.orders.jobs.map((job, i) => (i ? job : { ...job, id: HOUSE_BY_ID.rendre.missions.find(one => one.kind === 'fight').id, region: 'fen', have: COUNTS.fight }));
  const news = takeStock(game); assert.equal(news.houses.length, 1); assert.ok(news.houses[0].pay.xp > 0); assert.equal(ownerOf(game, 'fen'), 'rendre');
});

test('One changes sides once a week, and people remember', () => {
  let game = fresh('rendre'); earn(game, 80, api.log); assert.ok(!mayMove(game));
  assert.ok(!meet(game, MASTER.garder).choices.some(one => one.action === 'order-join')); assert.ok(game.ui.text.includes(TALK.garder.rival.rendre));
  closeDialog(game); dawn(game, on(4, 1, 2027)); assert.ok(mayMove(game));
  meet(game, MASTER.garder); pick(game, 'order-join'); assert.deepEqual(game.ui.text.slice(0, TALK.garder.moved.rendre.length), TALK.garder.moved.rendre);
  assert.equal(game.orders.id, 'garder'); assert.equal(rankOf(game), 1); assert.equal(game.orders.esteem.rendre, 80, 'What was earned is not lost'); assert.equal(game.orders.moves, 1);
  game = reload(game); assert.ok(meet(game, MASTER.rendre).text.includes(TALK.rendre.ex)); assert.ok(meet(game, 'ordre.rendeurs.romuald').text.includes(FELLOWS.rendre.ex));
  closeDialog(game); dawn(game, on(11, 1, 2027)); meet(game, MASTER.rendre); pick(game, 'order-join'); assert.deepEqual(game.ui.text.slice(0, TALK.rendre.back.length), TALK.rendre.back); assert.equal(rankOf(game), 4);
  assert.ok(meet(game, MASTER.souffle).text.includes(TALK.souffle.often));
  game.player.armor = HOUSE_BY_ID.garder.suit.id; assert.ok(meet(game, MASTER.rendre).text.includes(DRESSED.garder), 'Coming in the clothes of the others');
});

test('Every village has its two banners, on ground one can walk around, and Clairval follows the many', () => {
  const game = fresh('souffle');
  for (const id of [...TOWN_IDS, 'village']) {
    const area = WORLD[id === 'village' ? id : id + '.town'], both = bannersOf(area.id); assert.equal(both.length, 2);
    for (const e of both) { assert.equal(area.blocked[e.y][e.x], false, e.id); assert.ok(!area.entities.some(one => one.x === e.x && one.y === e.y)); }
    game.area = area.id; assert.equal(entities(game).filter(e => e.banner).length, 2);
  }
  assert.equal(HOUSE_IDS.reduce((sum, id) => sum + townsOf(game, id), 0), TOWN_IDS.length + 1);
  for (const id of TOWN_IDS.slice(0, 20)) game.orders.towns[id] = 'souffle'; assert.equal(leader(game), 'souffle'); assert.equal(ownerOf(game, 'village'), 'souffle'); assert.ok(orderTraits(game).length >= 1);
});

test('In the yard and in the rooms, everyone and everything can be reached from the way in', () => {
  for (const [area, [sx, sy]] of [[buildYard(), [28, 28]], ...buildRooms().map(one => [one, [16, 15]])]) {
    const all = [...area.entities, ...area.crew, ...area.doors], solid = e => ['townsfolk', 'enemy'].includes(e.type);
    const seen = new Set([sx + ',' + sy]), line = [[sx, sy]]; assert.equal(area.blocked[sy][sx], false, area.id);
    for (const [x, y] of line) for (const [i, j] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const k = [x + i, y + j]; if (seen.has(k.join()) || area.blocked[k[1]]?.[k[0]] !== false || all.some(e => solid(e) && e.x === k[0] && e.y === k[1])) continue; seen.add(k.join()); line.push(k); }
    for (const e of all.filter(one => !one.look?.includes('facade'))) assert.ok(line.some(([x, y]) => Math.max(Math.abs(x - e.x), Math.abs(y - e.y)) <= 1), e.id);
  }
  assert.equal(new Set(ALL_ENTITIES.map(e => e.id)).size, ALL_ENTITIES.length);
});

test('The middle room opens with the three keys, then fills up', () => {
  const game = fresh('rendre'), there = (area, id) => { game.area = area; return entities(game).some(e => e.id === id); }, shut = () => WORLD['ordre.cour'].doors.find(one => one.to === 'ordre.milieu');
  assert.ok(shut().after); assert.ok(there('ordre.cour', 'ordre.cour.serrures')); assert.ok(there('ordre.rendeurs', MASTER.rendre));
  game.townQuests.completed.push('quatre.tale1'); assert.ok(!there('ordre.cour', 'ordre.cour.serrures')); assert.ok(!there('ordre.rendeurs', MASTER.rendre)); assert.ok(there('ordre.milieu', 'ordre.milieu.violaine')); assert.ok(!there('ordre.milieu', 'ordre.milieu.sylvestre'));
  game.townQuests.completed.push('quatre.tale2'); assert.ok(there('ordre.milieu', 'ordre.milieu.sylvestre')); assert.ok(!there('ordre.cour', 'ordre.cour.sel'));
  game.townQuests.completed.push('quatre.tale3'); assert.ok(there('ordre.rendeurs', MASTER.rendre)); assert.ok(!there('ordre.milieu', 'ordre.milieu.violaine'));
});

test('The save refuses what cannot be, and an old one begins without a house', () => {
  const check = (ok, text) => { if (!ok) throw new Error(text); }, good = fresh('rendre').orders;
  assert.deepEqual(validateOrders(undefined, check), newOrders()); assert.deepEqual(validateOrders(good, check), good);
  for (const bad of [{ id: 'moi' }, { esteem: { ...good.esteem, rendre: -1 } }, { told: { ...good.told, rendre: 5 } }, { been: [] }, { week: 20261229 }, { towns: { nulle: 'rendre' } }, { jobs: good.jobs.slice(1) }, { jobs: [good.jobs[0], good.jobs[0], ...good.jobs.slice(2)] }, { esteem: { ...good.esteem, garder: 10 } }]) assert.throws(() => validateOrders({ ...good, ...bad }, check), JSON.stringify(bad));
});

test('The creatures of the long quests are always at the measure of whoever comes', () => {
  for (const [area, id, quest] of [['fen.wild', 'rendre.reclamation', 'rendre.tale4'], ['peaks.wild', 'garder.capharnaum', 'garder.tale4'], ['coast.wild', 'souffle.veilleuse', 'souffle.tale4']]) for (const level of [3, 60, 200]) {
    const game = fresh(id.split('.')[0]); game.player.level = level; game.area = area; assert.ok(!entities(game).some(e => e.id === id));
    game.townQuests.accepted.push(quest); const e = entities(game).find(one => one.id === id); assert.equal(e.minor.level, Math.max(12, level)); assert.match(e.name, new RegExp(`niv. ${Math.max(12, level)}$`));
    Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game)); assert.equal(game.ui.kind, 'combat'); combatAction(game, 'guard'); assert.ok(stats(game).maxHp > 0);
  }
});

test('each house has its tune, and the yard plays the one of your house', async () => {
  const { houseTune } = await import('../src/orders/next.mjs'), { moodOf } = await import('../src/music.mjs');
  const game = createGame(), heard = (area, set = () => {}) => { set(); game.area = area; return moodOf({ safe: true, house: houseTune(game) }).piece; };
  assert.deepEqual(['ordre.rendeurs', 'ordre.gardeurs', 'ordre.souffleurs', 'ordre.milieu'].map(id => heard(id)), ['house-give', 'house-keep', 'house-rest', 'house-four']);
  assert.equal(houseTune({ ...game, area: 'village' }), null);
  assert.ok(!heard('ordre.cour').startsWith('house-'), 'Sans maison, la musique des refuges');
  assert.equal(heard('ordre.cour', () => { game.orders.id = 'garder'; }), 'house-keep');
  assert.equal(heard('ordre.cour', () => { game.townQuests.completed.push('quatre.tale3'); }), 'house-four', 'Ils mangent ensemble');
  assert.notEqual(moodOf({ safe: true, house: 'rendre' }).key, moodOf({ safe: true, house: 'garder' }).key);
});
