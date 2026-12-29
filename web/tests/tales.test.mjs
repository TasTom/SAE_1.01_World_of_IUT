// The tale of a region: witnesses, wrong answers, a race, a choice that stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, entities, isWorn, combatAction, stats, warmth, leading, glide } from '../src/engine.mjs';
import { ALL_ERRANDS, TALES, TOWN_QUEST_BY_ID, townQuestFor, townQuestStatus, raceLeft } from '../src/town-quests.mjs';
import { PAGES, NOTES, pagesFound, marginOf, notesKnown } from '../src/registry.mjs';
import { rumorFor } from '../src/rumors.mjs';
import { encode, decode } from '../src/save.mjs';
import { SCENES } from '../src/saga.mjs';
import { ACT_AFTER, ACT_QUESTS, actOpen, actObjective } from '../src/act.mjs';
import { HOUSE_BY_ID, RANKS } from '../src/orders/orders.mjs';
import { join } from '../src/orders/rules.mjs';
import { MATE_BY_ID } from '../src/mates/mates.mjs';
import { TRUST } from '../src/mates/rules.mjs';
import { talkAlong } from '../src/engine.mjs';

const everywhere = Object.values(WORLD).flatMap(area => [...area.entities, ...(area.folk || []), ...(area.crew || [])].map(e => [e.id, { area: area.id, e }]));
const PLACE = new Map(everywhere);
function meet(game, id) {
  // Somebody may stand elsewhere in the same place, once things have changed.
  const { area, e: known } = PLACE.get(id); closeDialog(game); if (known.mate && known.type === 'townsfolk' && game.mates.with === known.mate) { assert.ok(talkAlong(game), id); return game.ui; } game.area = area; if (!game.visited.includes(area)) game.visited.push(area); const e = entities(game).find(one => one.id === id) || known;
  Object.assign(game, { x: e.x, y: e.y }); assert.ok(interact(game), id); assert.equal(game.ui.title, e.name, id); return game.ui;
}
const reload = game => (closeDialog(game), decode(encode(game)).game);
const pick = (game, find) => { const at = game.ui.choices.findIndex(find); assert.ok(at >= 0, JSON.stringify(game.ui)); return choose(game, at); };
const start = () => { const game = createGame(); closeDialog(game); game.player.level = 15; return game; };
const right = quest => quest.options.find(option => !option.wrong);

/** The shortest way between two spots, out of every light when `dark`. */
function wayTo(game, goal, dark = true) {
  const area = WORLD[game.area], there = entities(game).filter(e => !e.walks), eyes = there.filter(e => e.sight), busy = new Set(there.map(e => e.x + ',' + e.y));
  const first = [Math.round(game.x), Math.round(game.y)], from = new Map([[first.join(), null]]), line = [first];
  for (const [x, y] of line) for (const [i, j] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const k = [x + i, y + j]; if (from.has(k.join()) || area.blocked[k[1]]?.[k[0]] !== false || busy.has(k.join()) || dark && eyes.some(e => Math.hypot(e.x - k[0], e.y - k[1]) <= e.sight)) continue; from.set(k.join(), [x, y]); line.push(k); }
  const end = line.filter(([x, y]) => Math.hypot(x - goal.x, y - goal.y) < 1.5).sort((a, b) => Math.hypot(a[0] - goal.x, a[1] - goal.y) - Math.hypot(b[0] - goal.x, b[1] - goal.y))[0]; assert.ok(end, 'There is a way');
  const way = []; for (let k = end; k; k = from.get(k.join())) way.unshift(k); return way;
}
function follow(game, way) { for (const [x, y] of way) for (let i = 0; i < 40 && !game.ui && Math.hypot(x - game.x, y - game.y) > 0.12; i++) glide(game, x - game.x, y - game.y, Math.min(0.2, Math.hypot(x - game.x, y - game.y))); }
const setOut = (game, quest) => { meet(game, quest.giver); pick(game, one => one.mode === 'lead'); closeDialog(game); };

/** Plays one step, saving at every stage. `value`: the last decision. */
function play(game, quest, value) {
  assert.equal(townQuestFor(quest.giver, game)?.id, quest.id);
  assert.ok(meet(game, quest.giver).text.some(line => line.includes(`${quest.tale} sur `)));
  pick(game, one => one.mode === 'accept'); game = reload(game);
  for (const need of quest.needs) {
    const [kind, ...rest] = need.event?.split(':') || [];
    if (kind === 'read') meet(game, rest[0]);
    else if (kind === 'hear') { const said = meet(game, rest[1]).text; for (const line of quest.hears[rest[1]]) assert.ok(said.includes(line)); }
    else if (kind === 'swap') {
      const { deals, start: first, end, things } = quest.swap; let held = first;
      for (const person of Object.keys(deals)) if (deals[person].wants !== first) { meet(game, person); pick(game, one => one.mode === 'swap'); assert.deepEqual(game.ui.text, [quest.swap.no]); }
      while (held !== end) {
        const [person, deal] = Object.entries(deals).find(([, one]) => one.wants === held); assert.ok(meet(game, person).text.includes(deal.ask));
        pick(game, one => one.mode === 'swap' && one.label.endsWith(things[held])); assert.ok(game.ui.text.includes(deal.line)); held = deal.gives; game = reload(game);
      }
    } else if (kind === 'race' && quest.race.stops) {
      meet(game, quest.giver); pick(game, one => one.mode === 'race'); const { stops, steps, late, again } = quest.race;
      for (const [i, id] of stops.entries()) {
        game = reload(game);
        if (i + 1 < stops.length) assert.ok(meet(game, stops[i + 1]).text.includes(late), 'No stop is skipped');
        game.steps += steps; assert.ok(meet(game, id).text.includes(late)); if (i) assert.ok(meet(game, stops[i - 1]).text.includes(again)); else { meet(game, quest.giver); pick(game, one => one.mode === 'race'); }
        game.steps += steps - 1; assert.ok(meet(game, id).text.includes(PLACE.get(id).e.text[0])); assert.equal(game.townQuests.race?.at, i + 1 < stops.length ? i + 1 : undefined);
      }
    } else if (kind === 'trial') {
      // Its rules are played for real in tests/ordeal-<region>.test.mjs.
      meet(game, quest.giver); pick(game, one => one.mode === 'trial'); game = reload(game); assert.equal(game.townQuests.trial.quest, quest.id); game.townQuests.events.push(need.event); delete game.townQuests.trial;
    } else if (kind === 'lead') {
      setOut(game, quest); const way = wayTo(game, PLACE.get(quest.lead.to).e); follow(game, way.slice(0, 30)); assert.equal(leading(game).left, quest.lead.looks); game = reload(game);
      follow(game, way.slice(30)); assert.deepEqual(game.ui.text, quest.lead.done);
    } else if (kind === 'race') { meet(game, quest.giver); pick(game, one => one.mode === 'race'); game = reload(game); game.steps += quest.race.steps - 1; meet(game, [...PLACE.values()].find(({ e }) => e.race === quest.id).e.id); }
    else if (kind === 'row') for (const id of quest.row.order) { meet(game, id); game = reload(game); }
    else if (need.kind === 'defeated') { assert.ok(PLACE.get(need.id)); game.defeated.push(need.id); }
    else assert.fail(JSON.stringify(need));
    game = reload(game);
  }
  assert.ok(townQuestStatus(game, quest).ready, quest.id);
  if (quest.brew) {
    const good = quest.brew.map(part => part.options.find(one => !one.wrong).value), serve = picks => { meet(game, quest.giver); for (const value of picks) pick(game, one => one.mode === 'brew' && one.picks.at(-1) === value); };
    for (const [i, part] of quest.brew.entries()) for (const bad of part.options.filter(one => one.wrong)) {
      serve(good.with(i, bad.value)); assert.ok(game.ui.text.includes(bad.wrong)); assert.ok(!game.townQuests.completed.includes(quest.id));
    }
    serve(good); assert.ok(game.townQuests.completed.includes(quest.id)); return reload(game);
  }
  if (!quest.options) { meet(game, quest.ends || quest.giver); pick(game, one => one.mode === 'claim'); return reload(game); }
  for (const option of quest.options.filter(one => one.wrong)) {
    meet(game, quest.giver); pick(game, one => one.value === option.value);
    assert.ok(game.ui.text.includes(option.wrong)); assert.ok(!game.townQuests.completed.includes(quest.id), 'A wrong answer leaves the question open');
  }
  meet(game, quest.giver); pick(game, one => one.value === (value || right(quest).value));
  return reload(game);
}

for (const [id, { name, steps, road }] of Object.entries(TALES)) {
  test(`${name}: told in order, saved at every step, and each ending is remembered`, () => {
    assert.deepEqual(steps.map(quest => quest.tale), steps.map((_, i) => i + 1)); assert.ok(steps.length >= (steps[0].oneOf ? 3 : 4)); // What follows another tale may be shorter.
    let game = start();
    // The act of the Registry waits for the end of the great story.
    if (steps[0].over) { assert.equal(townQuestFor(steps[0].giver, game), null); game.defeated.push('sentinel', 'kovak'); game.saga.ending = 'give'; game.saga.seen.push(...SCENES.map(scene => scene.id)); game.flags.ending = game.flags.metMira = true; game.bag.ember = 1; }
    // A house of the inn tells its own to those who belong to it, rank after rank; the last tale waits for any of the three.
    if (HOUSE_BY_ID[id]) { game.almanac.date = 20261230; join(game, id); game.orders.esteem[id] = RANKS.at(-1); }
    if (MATE_BY_ID[id]) Object.assign(game.mates, { met: [id], with: id, trust: { [id]: TRUST.at(-1) } });
    if (steps[0].oneOf) for (const one of TALES[steps[0].oneOf[0].split('.')[0]].steps) { game.townQuests.accepted.push(one.id); game.townQuests.completed.push(one.id); if (one.options) game.townQuests.choices[one.id] = right(one).value; }
    // What the first step waits for outside the tale: a favour that earns the confidence.
    for (const id of steps[0].requires || []) { game.townQuests.accepted.push(id); game.townQuests.completed.push(id); }
    for (const [i, quest] of steps.slice(0, -1).entries()) {
      for (const later of steps.slice(i + 1)) assert.notEqual(townQuestFor(later.giver, game)?.id, later.id, later.id + ' comes too soon');
      game = play(game, quest); assert.ok(game.townQuests.completed.includes(quest.id));
    }
    const last = steps.at(-1), before = encode(game), told = new Set();
    for (const option of last.options) {
      const end = play(decode(before).game, last, option.value);
      assert.equal(end.townQuests.choices[last.id], option.value);
      assert.ok(meet(end, last.giver).text.includes(option.after)); told.add(option.after);
      for (const [person, lines] of Object.entries(last.echo || {})) for (const line of lines[option.value]) { assert.ok(meet(end, person).text.includes(line), person); told.add(line); }
      // The great quest of a continent gave nothing to the Registry: it has no page.
      const page = PAGES.find(one => one.region === id); assert.equal(!page, !!road); if (page) assert.ok(pagesFound(end).includes(page) && page.margin[option.value] && marginOf(end, page) === page.margin[option.value]);
      assert.equal(end.bag[option.reward.item], 1); assert.ok(isWorn(end, option.reward.item) && ITEMS[option.reward.item].from.errand === last.id);
    }
    assert.equal(told.size, last.options.length * (1 + Object.keys(last.echo || {}).length), 'Nobody says the same thing after another choice');
  });
  test(`${name}: every line can be drawn`, () => {
    const lines = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(lines) : []);
    for (const line of lines(steps)) assert.match(line, /^[ -~À-ÿŒœ]+$/);
  });
}

test('what a tale brings is there only once it is asked for', () => {
  const game = start(), there = id => entities(game).some(e => e.id === id); game.area = 'peaks.wild';
  assert.ok(!there('peaks.tale-echo') && !there('peaks.tale-wall'));
  game.townQuests.accepted.push('peaks.tale4'); assert.ok(there('peaks.tale-echo') && !there('peaks.tale-wall'));
  game.defeated.push('peaks.tale-echo'); assert.ok(!there('peaks.tale-echo') && there('peaks.tale-wall'));
});

test('bronze waits for nobody: too late is too late, and the crucible can be filled again', () => {
  const quest = TOWN_QUEST_BY_ID['peaks.tale3'], game = start(); game.townQuests.accepted.push(...['peaks.tale1', 'peaks.tale2', 'peaks.tale3']); game.townQuests.completed.push('peaks.tale1', 'peaks.tale2');
  assert.ok(meet(game, 'peaks.tale-mould').text[1].startsWith('Il est vide'));
  meet(game, quest.giver); pick(game, one => one.mode === 'race'); assert.equal(raceLeft(game, quest), quest.race.steps);
  game.steps += 10; assert.match(townQuestStatus(game, quest).requirements[0][0], new RegExp(`encore ${quest.race.steps - 10} pas`));
  game.steps += quest.race.steps; meet(game, 'peaks.tale-mould'); assert.ok(!townQuestStatus(game, quest).ready, 'Too late');
  meet(game, quest.giver); pick(game, one => one.mode === 'race'); game.steps += quest.race.steps - 1; meet(game, 'peaks.tale-mould');
  assert.ok(townQuestStatus(game, quest).ready); assert.equal(game.townQuests.race, null);
  assert.equal(meet(game, 'peaks.tale-mould').text.length, 1, 'The bell stays where it was cast');
  assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, race: { quest: 'peaks.webs', from: 0 } } })));
});

test('the way to the mould is short enough, even in steps, and leaves little room', () => {
  const area = WORLD['peaks.wild'], from = PLACE.get('peaks.folk-lazare').e, to = PLACE.get('peaks.tale-mould').e, { steps } = TOWN_QUEST_BY_ID['peaks.tale3'].race;
  const far = new Map([[from.x + ',' + (from.y + 1), 0]]), line = [[from.x, from.y + 1]];
  for (const [x, y] of line) for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (area.blocked[j]?.[i] === false && !far.has(i + ',' + j)) { far.set(i + ',' + j, far.get(x + ',' + y) + 1); line.push([i, j]); }
  const way = far.get(to.x + ',' + (to.y + 1)); assert.ok(way < steps * 0.9 && way > steps * 0.6, `${way} pas pour ${steps}`);
});

test('each tale has its page of the Registry, and pages speak together', () => {
  assert.deepEqual(PAGES.map(page => page.region).sort(), Object.keys(TALES).filter(id => !TALES[id].road).sort());
  const lines = value => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(lines) : []);
  for (const line of lines([PAGES, NOTES])) assert.match(line, /^[ -~À-ÿŒœ]+$/);
  const game = start(); assert.equal(pagesFound(game).length + notesKnown(game).length, 0);
  for (const [i, page] of PAGES.entries()) { const last = TALES[page.region].steps.at(-1); assert.deepEqual(Object.keys(page.margin).sort(), last.options.map(one => one.value).sort());
    game.townQuests.completed.push(last.id); game.townQuests.choices[last.id] = last.options[0].value; assert.equal(pagesFound(game).length, i + 1); assert.equal(notesKnown(game).length, NOTES.filter(note => note.at <= i + 1 && !note.done && (note.of || []).every(region => pagesFound(game).some(page => page.region === region))).length); }
});

test('from one parasol to the next: every leg can be walked in time, and leaves little room', () => {
  const area = WORLD['dunes.wild'], { stops, steps } = TOWN_QUEST_BY_ID['dunes.tale4'].race, busy = new Set(area.entities.map(e => e.x + ',' + e.y)), way = ['dunes.folk-selim', ...stops].map(id => PLACE.get(id).e);
  for (const [i, to] of way.slice(1).entries()) { const from = way[i], far = new Map([[from.x + ',' + from.y, 0]]), line = [[from.x, from.y]];
    for (const [x, y] of line) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = a + ',' + b; if (area.blocked[b]?.[a] !== false || far.has(k) || busy.has(k) && k !== to.x + ',' + to.y) continue; far.set(k, far.get(x + ',' + y) + 1); line.push([a, b]); }
    const legs = far.get(to.x + ',' + to.y); assert.ok(legs < steps * 0.85 && legs > steps * 0.55, `${to.id} : ${legs}`); }
});

test('Selim is in one place at a time, and the clerk comes with the trial', () => {
  const game = start(), there = id => entities(game).some(e => e.id === id); game.area = 'dunes.wild';
  assert.ok(there('dunes.folk-selim') && !there('dunes.folk-selim-dusk') && !there('dunes.folk-tally'));
  game.townQuests.accepted.push('dunes.tale3', 'dunes.tale4'); assert.ok(there('dunes.folk-tally'));
  game.townQuests.events.push('race:dunes.tale4'); assert.ok(!there('dunes.folk-selim') && there('dunes.folk-selim-dusk'));
});

test('the town talks about it', () => {
  const game = start(); game.townQuests.completed.push('peaks.tale5'); assert.match(rumorFor(game, 'peaks.town'), /petite cloche neuve/);
});

test('the prints on the strand are found one from the other', () => {
  const game = start(), there = () => entities(game).filter(e => e.look === 'steps' || e.look === 'boots').map(e => e.id); game.area = 'coast.wild';
  assert.deepEqual(there(), []); game.townQuests.accepted.push('coast.tale1'); assert.deepEqual(there(), ['coast.tale-step1']);
  meet(game, 'coast.tale-step1'); closeDialog(game); assert.ok(there().includes('coast.tale-step2') && !there().includes('coast.tale-step3'));
});

test('four lanterns: the wrong one puts them all out, and the save keeps those that burn', () => {
  const quest = TOWN_QUEST_BY_ID['coast.tale3'], [a, b, c, d] = quest.row.order; let game = start(); game.townQuests.accepted.push(quest.id);
  meet(game, a); meet(game, b); game = reload(game); assert.deepEqual(game.townQuests.row, { quest: quest.id, lit: 2 });
  assert.match(townQuestStatus(game, quest).requirements[0][0], /\(2\/4\)/);
  assert.ok(meet(game, a).text.includes(quest.row.lit)); assert.equal(game.townQuests.row.lit, 2, 'One already lit changes nothing');
  assert.ok(meet(game, d).text.includes(quest.row.wrong[0])); assert.equal(game.townQuests.row, undefined);
  for (const id of [a, b, c, d]) meet(game, id);
  assert.ok(townQuestStatus(game, quest).ready); assert.ok(meet(game, d).text.includes(quest.row.lit));
  assert.throws(() => decode(encode({ ...game, ui: null, townQuests: { ...game.townQuests, row: { quest: quest.id, lit: 4 } } })));
});

test('the tally-man leaves at dawn: standing is enough, beating him too', () => {
  const night = act => {
    const game = start(); game.player.level = 18; game.townQuests.accepted.push('coast.tale4'); const { e } = PLACE.get('coast.tale-tally');
    Object.assign(game, { area: 'coast.wild', x: e.x, y: e.y }); game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.hold, e.hold);
    let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; act(game); turns++; }
    return { game, turns, e };
  };
  const held = night(game => combatAction(game, 'guard')); assert.equal(held.turns, held.e.hold); assert.ok(held.game.defeated.includes(held.e.id)); assert.deepEqual(held.game.ui.text, [held.e.dawn]);
  const beaten = night(game => { game.ui.hp = 1; combatAction(game, 'attack'); }); assert.ok(beaten.turns < held.e.hold && beaten.game.defeated.includes(beaten.e.id));
});

test('cold, warm, hot: a word under the snow shows only to whoever stands on it', () => {
  const quest = TOWN_QUEST_BY_ID['frost.tale3'], words = quest.needs.map(need => need.event.slice(5)), there = () => entities(game).filter(e => e.buried).map(e => e.id); let game = start();
  const [n, s, l] = words.map(id => PLACE.get(id).e); Object.assign(game, { area: 'frost.wild', x: n.x, y: n.y });
  assert.equal(warmth(game), null, 'Nothing is warm before it is asked for'); assert.deepEqual(there(), []);
  game.townQuests.accepted.push(quest.id); assert.deepEqual(warmth(game), { level: 5, word: 'Brûlant' }); assert.deepEqual(there(), [words[0]]);
  const felt = [0, 5, 10, 18, 26].map(far => { game.y = n.y + far; return warmth(game).level; }); assert.deepEqual(felt, [5, 4, 3, 2, 1]); assert.deepEqual(there(), []);
  for (const [i, word] of words.entries()) { meet(game, word); game = reload(game); assert.ok(there().includes(word), 'The hole stays'); assert.equal(warmth(game) === null, i === words.length - 1); }
  assert.ok(Math.hypot(n.x - s.x, n.y - s.y) > 40 && Math.hypot(n.x - l.x, n.y - l.y) > 30 && Math.hypot(s.x - l.x, s.y - l.y) > 30, 'One search for each');
  assert.ok(townQuestStatus(game, quest).ready);
});

test('two halves of a hut, then one hut, and the clerk stays in the desert as long as he is needed', () => {
  const game = start(), there = id => entities(game).some(e => e.id === id), houses = ['hear', 'last', 'new'].map(value => 'frost.tale-house-' + value); game.area = 'frost.wild';
  assert.ok(there('frost.tale-half-window') && there('frost.tale-half-stove') && !houses.some(there));
  for (const [i, value] of ['hear', 'last', 'new'].entries()) { game.townQuests.choices['frost.tale5'] = value; assert.deepEqual(houses.map(there), houses.map((_, j) => i === j)); assert.ok(!there('frost.tale-half-window') && !there('frost.tale-half-stove')); }
  game.townQuests.accepted.push('dunes.tale3', 'frost.tale4'); game.area = 'dunes.wild'; assert.ok(there('dunes.folk-tally')); game.townQuests.completed.push('dunes.tale3'); assert.ok(!there('dunes.folk-tally'));
});

test('the Quarrel has her own words, and tires before whoever holds on', () => {
  const game = start(); game.player.level = 24; game.townQuests.accepted.push('frost.tale4'); const { e } = PLACE.get('frost.tale-quarrel'); Object.assign(game, { area: 'frost.wild', x: e.x, y: e.y });
  game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.hold, 7); assert.equal(game.ui.enemyId, 'frost.quarrel'); assert.match(game.ui.text[0], /bout de souffle dans 7 tours/);
  let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); turns++; }
  assert.equal(turns, 7); assert.ok(game.defeated.includes(e.id)); assert.deepEqual(game.ui.text, [e.dawn]);
});
test('do not look back: three looks and she is gone, a light counts too, and the short way is lit', () => {
  const quest = TOWN_QUEST_BY_ID['wild.tale4'], ready = () => { const game = start(); game.defeated.push('wild.tale-wolf'); for (const i of [1, 2, 3]) game.townQuests.completed.push('wild.tale' + i); game.townQuests.accepted.push('wild.song', ...[1, 2, 3, 4].map(i => 'wild.tale' + i)); setOut(game, quest); return game; };
  const tree = game => entities(game).find(e => e.id === quest.lead.who), goal = PLACE.get(quest.lead.to).e;
  let game = ready(); const home = { x: tree(game).x, y: tree(game).y }, way = wayTo(game, goal);
  follow(game, way.slice(0, 14)); assert.ok(tree(game).walks && Math.hypot(tree(game).x - home.x, tree(game).y - home.y) > 5); assert.ok(Math.hypot(tree(game).x - game.x, tree(game).y - game.y) < 4);
  // Standing still, or stepping aside, is not looking.
  const back = () => { const t = tree(game); glide(game, t.x - game.x, t.y - game.y, 0.1); }, on = () => { const t = tree(game); glide(game, game.x - t.x, game.y - t.y, 0.1); };
  const before = tree(game); back(); assert.equal(leading(game).left, 2); back(); assert.equal(leading(game).left, 2, 'One look is one look'); assert.deepEqual([tree(game).x, tree(game).y], [before.x, before.y], 'Looked at, a tree is a tree');
  on(); back(); assert.equal(leading(game).left, 1); const kept = reload(game); assert.equal(leading(kept).left, 1); on(); back();
  assert.deepEqual(game.ui.text, quest.lead.lost.seen); assert.equal(leading(game), null); assert.deepEqual([tree(game).x, tree(game).y], [home.x, home.y]);
  // The straight way goes through their fireflies.
  game = ready(); assert.ok(way.length > wayTo(game, goal, false).length + 15, 'The dark way is a real detour'); follow(game, wayTo(game, goal, false)); assert.ok(!leading(game) || leading(game).left < 3); assert.ok(!game.townQuests.events.includes('lead:wild.tale4') || game.log.some(line => line.includes(quest.lead.caught.lit)));
  // Somewhere else, or too far: she goes home.
  game = ready(); game.x += 30; glide(game, 1, 0, 0.1); assert.deepEqual(game.ui.text, quest.lead.lost.lost);
  const saved = ready(); closeDialog(saved); assert.throws(() => decode(encode({ ...saved, townQuests: { ...saved.townQuests, lead: { ...saved.townQuests.lead, looks: 3 } } })));
});

test('three seekers for one evening, and nobody is in two places', () => {
  const game = start(), there = id => entities(game).some(e => e.id === 'wild.' + id), names = ['perrine', 'colas', 'lubin']; game.area = 'wild.wild';
  const both = () => names.map(name => [there('folk-' + name), there(`folk-${name}-seek`)].join());
  assert.deepEqual(both(), Array(3).fill('true,false')); game.townQuests.accepted.push('wild.tale4'); assert.deepEqual(both(), Array(3).fill('false,true'));
  game.townQuests.completed.push('wild.tale4'); assert.deepEqual(both(), Array(3).fill('true,false'));
  const girls = ['folk-lilou', 'folk-lilou-small', 'folk-lilou-big', 'folk-lilou-row']; assert.ok(!girls.some(there)); game.townQuests.events.push('lead:wild.tale4'); assert.deepEqual(girls.map(there), [true, false, false, false]); assert.ok(!there('tale-shy'));
  for (const [i, value] of ['small', 'big', 'row'].entries()) { game.townQuests.choices['wild.tale5'] = value; assert.deepEqual(girls.map(there), girls.map((_, j) => j === i + 1)); }
});

test('the Wolf gets dressed, one thing a turn, and nobody had ever stayed that long', () => {
  const game = start(); game.player.level = 27; game.townQuests.accepted.push('wild.tale3'); const { e } = PLACE.get('wild.tale-wolf'); Object.assign(game, { area: 'wild.wild', x: e.x, y: e.y });
  game.player.hp = stats(game).maxHp; assert.ok(interact(game)); assert.equal(game.ui.enemyId, 'wild.loup'); assert.match(game.ui.text[0], /prêt dans 7 tours/); const heard = [];
  let turns = 0; while (game.ui?.kind === 'combat' && turns < 20) { game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); if (game.ui.kind === 'combat') heard.push(game.ui.text.find(line => e.says.includes(line))); turns++; }
  assert.equal(turns, 7); assert.deepEqual(heard, e.says); assert.deepEqual(game.ui.text, [e.dawn]); closeDialog(game); assert.ok(entities(game).some(one => one.id === 'wild.folk-wolf'));
});

test('a note only speaks of pages one has read', () => {
  const game = start(); for (const region of ['coast', 'dunes', 'frost', 'wild']) game.townQuests.completed.push(region + '.tale5');
  assert.equal(pagesFound(game).length, 4); assert.deepEqual(notesKnown(game).map(note => note.at), [2]); game.townQuests.completed.push('peaks.tale5'); assert.deepEqual(notesKnown(game).map(note => note.at), [2, 3, 4, 5]);
});

test('a trial that was won is not offered again, even when the step asks for something else', () => {
  const again = ALL_ERRANDS.filter(quest => quest.trial && quest.needs.length > 1); assert.ok(again.length);
  for (const quest of again) {
    const game = createGame(); closeDialog(game); game.townQuests.completed.push(...quest.requires); game.townQuests.accepted.push(...quest.requires, quest.id); game.townQuests.events.push('trial:' + quest.id);
    meet(game, quest.giver); assert.ok(!(game.ui?.choices || []).some(one => one.mode === 'trial'), quest.id); assert.ok(!reload(game).townQuests.trial);
  }
});

test('the clerk is one man: called elsewhere, he goes, unless a step still needs him', () => {
  const game = start(), regions = Object.values(WORLD).filter(area => area.entities.some(e => e.id.endsWith('.folk-tally'))).map(area => area.id.split('.')[0]); assert.equal(regions.length, 12);
  const step = region => ALL_ERRANDS.find(quest => quest.id.startsWith(region + '.') && quest.tale && Object.keys(quest.hears || {}).some(id => id.endsWith('.folk-tally')));
  const where = () => regions.filter(region => { game.area = region + '.wild'; return entities(game).some(e => e.id === region + '.folk-tally'); });
  for (const region of regions) { const quest = step(region); game.townQuests.accepted.push(quest.id); assert.deepEqual(where(), [region], region); game.townQuests.completed.push(quest.id); assert.deepEqual(where(), [region], region); }
  // A step left open keeps him there too: nobody has to look for him in vain.
  const late = start(); late.townQuests.accepted.push(step('ash').id, step('hour').id); late.area = 'ash.wild'; assert.ok(entities(late).some(e => e.id === 'ash.folk-tally'));
});

test('the act of the Registry waits for every tale and for the end, then calls the clerk to the well', () => {
  assert.deepEqual([...ACT_AFTER].sort(), Object.entries(TALES).filter(([id, { road }]) => id !== 'act' && !road).map(([, { steps }]) => steps.at(-1).id).sort());
  const game = start(), there = id => entities(game).some(e => e.id === id); game.area = 'village';
  game.saga.ending = 'break'; game.townQuests.accepted.push(...ACT_AFTER); game.townQuests.completed.push(...ACT_AFTER.slice(1)); assert.ok(!actOpen(game) && !there('village.greffier') && !actObjective(game));
  game.townQuests.completed.push(ACT_AFTER[0]); assert.ok(actOpen(game) && there('village.greffier')); assert.match(actObjective(game).text, /greffier/);
  for (const region of ['dunes', 'hour']) { game.area = region + '.wild'; assert.ok(!there(region + '.folk-tally'), 'One man, one place'); }
  // Alban is at the Crossroads until the road is his again, then at his door; the well opens twice.
  const at = (area, id) => { game.area = area; return there(id); }, take = n => { game.townQuests.accepted.push('act.tale' + n); }, done = n => game.townQuests.completed.push('act.tale' + n);
  take(1); assert.ok(at('village', 'village.margelle')); done(1); assert.ok(!at('village', 'village.margelle')); take(2); assert.ok(!at('crossroads', 'crossroads.alban')); done(2); assert.ok(at('crossroads', 'crossroads.alban') && !at('village', 'village.alban'));
  take(3); done(3); take(4); assert.ok(!at('village', 'village.fond')); game.townQuests.trial = { quest: 'act.tale4', state: {} }; assert.ok(at('village', 'village.fond'));
  delete game.townQuests.trial; game.townQuests.events.push('trial:act.tale4'); assert.ok(!at('crossroads', 'crossroads.alban') && at('village', 'village.alban') && !at('village', 'village.fond'));
  done(4); take(5); assert.ok(at('village', 'village.fond-livre') && at('act.road', 'act.tale-livre')); game.defeated.push('act.tale-livre'); done(5); assert.ok(!at('village', 'village.fond-livre'));
  assert.ok(!at('in-village-maison', 'in-village-maison.ligne')); take(6); assert.ok(at('in-village-maison', 'in-village-maison.ligne')); done(6); assert.equal(actObjective(game), null);
});

test('to let the night end is to open the window of the small house', () => {
  const game = start(), last = ACT_QUESTS.at(-1); game.defeated.push('sentinel', 'kovak'); game.saga.ending = 'give'; game.flags.ending = game.flags.metMira = true; game.bag.ember = 1;
  game.townQuests.accepted.push(...ACT_AFTER, ...ACT_QUESTS.map(quest => quest.id)); game.townQuests.completed.push(...ACT_AFTER, ...ACT_QUESTS.slice(0, -1).map(quest => quest.id)); game.townQuests.events.push('trial:act.tale4', last.needs[0].event);
  const paid = game.player.gold; meet(game, last.giver); pick(game, one => one.value === 'end'); assert.deepEqual(game.home.done, ['hearth', 'window']); assert.equal(game.player.gold, paid + 12000); assert.deepEqual(reload(game).home.done, ['hearth', 'window']);
});
