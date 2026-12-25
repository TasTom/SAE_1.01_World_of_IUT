import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENTITY_IDS, ITEMS } from '../src/world.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { ALL_ERRANDS, LAIR_ADVICE, TOWN_QUEST_BY_ID, townQuestFor, townQuestStatus } from '../src/town-quests.mjs';
import { reachableCells } from '../src/zone-builder.mjs';
import { lairsOf } from '../src/lair-builder.mjs';
import { createGame, closeDialog, interact, choose } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';

const quests = ZONE_REGIONS.flatMap(lairsOf).map(region => [region, TOWN_QUEST_BY_ID[region.story.id + '.' + (region.lair.part || 'lair') + '.quest']]);
// Whoever tells a chapter first keeps the request of the dungeon for later.
const settled = quest => { const game = createGame(), held = ALL_ERRANDS.filter(other => other.giver === quest.giver); for (const list of [game.townQuests.accepted, game.townQuests.completed]) list.push(...held.slice(0, held.indexOf(quest)).map(other => other.id)); return game; };
const reload = game => decode(encode(game)).game;
const giverOf = quest => WORLD[quest.town].folk.find(person => person.id === quest.giver);
function talk(game, quest) {
  const person = giverOf(quest);
  closeDialog(game);
  Object.assign(game, { area: quest.town, x: person.x, y: person.y - 1 });
  if (!game.visited.includes(quest.town)) game.visited.push(quest.town);
  interact(game);
  assert.equal(game.ui.title, person.name);
  return game.ui;
}
const pick = (game, mode) => choose(game, game.ui.choices.findIndex(choice => choice.mode === mode));
function touchBeside(game, id) {
  const area = WORLD[id.split('.').slice(0, 2).join('.')], e = area.entities.find(item => item.id === id);
  closeDialog(game);
  const [dx, dy] = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([i, j]) => area.blocked[e.y + j][e.x + i] === false && !area.entities.some(o => o.x === e.x + i && o.y === e.y + j));
  Object.assign(game, { area: area.id, x: e.x + dx, y: e.y + dy });
  if (!game.visited.includes(area.id)) game.visited.push(area.id);
  interact(game);
}
// Does what the quest asks inside; fights and riddles are tested with the lairs.
function fulfil(game, quest) {
  for (const need of quest.needs) {
    if (need.kind === 'event') touchBeside(game, need.event.slice(5));
    else if (need.kind === 'defeated') game.defeated.push(need.id);
    else for (const id of need.ids || [need.id]) {
      if (WORLD[quest.lair].entities.find(e => e.id === id).type === 'chest') touchBeside(game, id); else game.looted.push(id);
    }
  }
  closeDialog(game);
}

test('each dungeon is asked for by a resident of its own town or hamlet', () => {
  assert.equal(quests.length, 39);
  for (const [{ story, lair, lair2 }, quest] of quests) {
    assert.ok(quest, story.id);
    assert.equal(quest.lair, story.id + '.' + (lair.part || 'lair'));
    assert.ok(giverOf(quest), quest.giver);
    if (!lair2) assert.equal(ALL_ERRANDS.filter(other => other.giver === quest.giver && !other.tale).length, 1, quest.giver + ' has one request');
    assert.equal(townQuestFor(quest.giver, settled(quest)), quest);
    // The place to look for is named, and it is where the door stands.
    const place = WORLD[story.id + '.wild'].partAt(...lair.door).name.replace(/^((Les|Le|La) |L')/, '');
    assert.ok([...quest.offer, quest.reminder].join(' ').includes(place), quest.id + ' names ' + place);
    assert.match(LAIR_ADVICE[quest.lair], /niveaux \d+ à \d+/);
  }
});

test('the door of every dungeon can be reached before the great barrier opens', () => {
  for (const [{ story, lair }] of quests) {
    const zone = WORLD[story.id + '.wild'], door = zone.entities.find(e => e.id === zone.id + '.' + (lair.part || 'lair'));
    // The second dungeon lies past the pass that the first one opens.
    const cells = reachableCells(zone, zone.entry, lair.part ? { closed: gate => !gate.pass } : {});
    assert.ok(cells.has(door.x + ',' + (door.y + 1)), story.id);
  }
});

test('the texts are written once each, in plain characters', () => {
  const lines = new Set(), names = new Set();
  for (const [{ lair }, quest] of quests) {
    assert.ok(!names.has(quest.name)); names.add(quest.name);
    assert.ok(quest.offer.length >= 3 && quest.needs.length >= 2 && quest.after, quest.id);
    assert.ok(quest.options ? quest.options.length >= 2 && quest.prompt : quest.complete.length >= 2, quest.id + ' has an ending');
    const texts = [quest.name, quest.reminder, quest.after, quest.prompt, ...quest.offer, ...quest.complete, ...quest.needs.map(need => need.label),
      ...(quest.options || []).flatMap(option => [option.label, option.line]), ...(lair.keepsakes || []).flatMap(item => [item.name, ...item.text])].filter(Boolean);
    for (const text of texts) { assert.match(text, /^[ -~À-ÿŒœ]+$/); assert.ok(!lines.has(text), text); lines.add(text); }
    for (const need of quest.needs) for (const id of need.ids || [need.id || need.event.slice(5)]) assert.ok(ENTITY_IDS.has(id), id);
    for (const reward of [quest.reward, ...(quest.options || []).map(option => option.reward)]) assert.ok(reward.gold > 0 && (!reward.item || ITEMS[reward.item]));
  }
  assert.equal(quests.filter(([, quest]) => quest.options).length, 4);
});

for (const [{ story, hamlet, lair }, quest] of quests) test('the request of ' + (lair.part ? hamlet.name : story.town) + ' goes from the offer to the thanks', () => {
  let game = settled(quest);
  assert.ok(talk(game, quest).text.includes(quest.offer[0]));
  pick(game, 'accept');
  assert.ok(game.ui.text.includes(LAIR_ADVICE[quest.lair]));
  game = reload((closeDialog(game), game));
  assert.ok(talk(game, quest).text.includes(quest.reminder));
  assert.equal(game.ui.choices.length, 0, 'Nothing to hand in, nor to decide, yet');
  fulfil(game, quest);
  game = reload(game);
  assert.ok(townQuestStatus(game, quest).ready);
  talk(game, quest);
  const gold = game.player.gold, xp = game.player.xp, level = game.player.level;
  pick(game, quest.options ? 'decide' : 'claim');
  assert.ok(game.townQuests.completed.includes(quest.id));
  assert.ok(game.player.gold > gold && (game.player.level > level || game.player.xp > xp));
  game = reload((closeDialog(game), game));
  assert.ok(talk(game, quest).text.includes(quest.after));
  assert.equal(game.ui.choices.length, 0);
});

test('a dungeon done before the request still counts', () => {
  const game = createGame(), quest = TOWN_QUEST_BY_ID['ash.lair.quest'];
  fulfil(game, quest);
  talk(game, quest); pick(game, 'accept'); talk(game, quest);
  assert.ok(game.ui.choices.some(choice => choice.mode === 'claim'));
});

test('no ending can be chosen before the work is done', () => {
  const game = createGame(), quest = TOWN_QUEST_BY_ID['gold.lair.quest'];
  game.townQuests.accepted.push(quest.id);
  talk(game, quest);
  game.ui.choices = [{ label: '', action: 'town-quest', mode: 'decide', quest: quest.id, value: 'eat' }];
  assert.equal(choose(game, 0), false);
  assert.deepEqual(game.townQuests.completed, []);
});

test('a keepsake is carried away once, and leaves its place empty', () => {
  const game = createGame();
  touchBeside(game, 'fen.lair.falot');
  assert.match(game.ui.text.join(' '), /Bran/);
  assert.ok(game.looted.includes('fen.lair.falot'));
  closeDialog(game); interact(game);
  assert.equal(game.ui, null);
});
