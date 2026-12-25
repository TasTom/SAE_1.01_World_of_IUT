import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { createGame, interact, choose, closeDialog, stats } from '../src/engine.mjs';
import { encode, decode, validateState } from '../src/save.mjs';
import { FAR_REGIONS } from '../src/regions/index.mjs';
import { TOWN_QUESTS, TOWN_QUESTS as quests, recordTownEvent, townQuestStatus } from '../src/town-quests.mjs';

function stand(game, areaId, person) {
  game.area = areaId;
  if (!game.visited.includes(areaId)) game.visited.push(areaId);
  game.x = person.x; game.y = person.y - 1;
}

function pick(game, label) {
  const index = game.ui.choices.findIndex(choice => choice.label.includes(label));
  assert.ok(index >= 0, 'Choice presented: ' + label);
  return choose(game, index);
}

const resident = id => {
  const area = Object.values(WORLD).find(entry => entry.folk?.some(person => person.id === id));
  return { area, person: area.folk.find(person => person.id === id) };
};

test('ten towns each keep one errand, with ten different proofs of work', () => {
  assert.equal(quests.length, 10);
  const towns = new Set(), givers = new Set(), names = new Set(), kinds = new Set(), lines = new Set();
  for (const quest of TOWN_QUESTS) {
    assert.equal(towns.has(quest.town), false, 'One errand per town: ' + quest.town);
    towns.add(quest.town);
    assert.ok(WORLD[quest.town]?.folk, 'Known town: ' + quest.town);
    assert.equal(givers.has(quest.giver), false, 'One giver per resident: ' + quest.giver);
    givers.add(quest.giver);
    assert.ok(WORLD[quest.town].folk.some(person => person.id === quest.giver), 'Giver stands in their town: ' + quest.id);
    assert.equal(names.has(quest.name), false, 'Distinct name: ' + quest.name);
    names.add(quest.name);
    assert.ok(quest.offer.length >= 2, 'Written offer: ' + quest.id);
    const texts = [quest.reminder, quest.prompt, quest.after,
      ...quest.offer, ...quest.complete, ...(quest.delivery || []),
      ...(quest.options || []).flatMap(option => [option.label, option.line])].filter(Boolean);
    for (const line of texts) {
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII line: ' + quest.id);
      assert.equal(lines.has(line), false, 'No repeated line: ' + line);
      lines.add(line);
    }
    for (const need of quest.needs) kinds.add(need.kind);
    if (quest.options) {
      kinds.add('choice');
      assert.ok(quest.options.length >= 2, 'A real decision: ' + quest.id);
      assert.equal(new Set(quest.options.map(option => option.value)).size, quest.options.length);
      assert.ok(quest.options.every(option => option.reward.xp > 0), 'A reward per decision: ' + quest.id);
    } else {
      assert.ok(quest.reward.xp > 0, 'Experience reward: ' + quest.id);
    }
    assert.ok(quest.deliverTo ? quest.delivery?.length : true, 'Delivery has an answer: ' + quest.id);
  }
  assert.deepEqual([...towns].sort(), Object.keys(WORLD).filter(id => WORLD[id].folk && !FAR_REGIONS.some(region => region.story.id === WORLD[id].region)).sort());
  // The far towns keep theirs in the region file.
  for (const { story, errands } of FAR_REGIONS) { const kept = errands.filter(quest => quest.town === story.id + '.town' && !quest.chapter && !quest.tale).length; assert.ok(kept === 1 || kept === 2 && errands.some(quest => quest.chapter), story.town); }
  assert.ok(kinds.size >= 6, 'At least six shapes, found ' + kinds.size);
  for (const quest of TOWN_QUESTS) {
    for (const need of quest.needs.filter(item => item.kind === 'event')) {
      if (need.event.startsWith('camp:')) assert.equal(need.event, 'camp:' + quest.town);
      if (need.event.startsWith('rift:')) assert.ok(WORLD[need.event.slice(5) + '.town']);
      if (need.event.startsWith('deliver:')) assert.equal(need.event, 'deliver:' + quest.id);
    }
  }
});

test('herbs are taken once and the errand cannot be claimed twice', () => {
  const game = createGame();
  const { person } = resident('village.folk0');
  stand(game, 'village', person);
  assert.equal(interact(game), true);
  pick(game, 'Accepter');
  assert.deepEqual(game.townQuests.accepted, ['village.oven']);

  closeDialog(game);
  assert.equal(interact(game), true, 'The giver repeats the objective');
  assert.equal(game.ui.choices.length, 0, 'Nothing to claim without the herbs');

  game.bag.moonleaf = 2;
  closeDialog(game); interact(game);
  pick(game, 'Remettre');
  assert.deepEqual(game.townQuests.completed, ['village.oven']);
  assert.equal(game.bag.moonleaf, 0, 'The herbs are used');
  assert.ok(game.player.gold >= 14);
  assert.equal(game.bag.tonic, 4);

  closeDialog(game); interact(game);
  assert.equal(game.ui.choices.length, 0, 'Completed errands stay closed');
  assert.ok(game.ui.text.includes(TOWN_QUESTS[0].after));
});

test('a letter is carried to another town before the giver can be repaid', () => {
  const game = createGame();
  const { person: marin } = resident('fen.town.folk0');
  stand(game, 'fen.town', marin);
  interact(game); pick(game, 'Accepter');
  closeDialog(game);

  const { person: sila } = resident('coast.town.folk0');
  stand(game, 'coast.town', sila);
  interact(game);
  assert.ok(game.ui.text.some(line => line.includes('le nom est rentré')), 'Sila answers the letter');
  assert.deepEqual(game.townQuests.events, ['deliver:fen.letter']);
  closeDialog(game);

  interact(game);
  assert.deepEqual(game.townQuests.events, ['deliver:fen.letter'], 'The delivery is written once');
  closeDialog(game);

  stand(game, 'fen.town', marin);
  interact(game);
  pick(game, 'Remettre');
  assert.deepEqual(game.townQuests.completed, ['fen.letter']);
});

test('a night watch only counts at the town fire, and the fire names its town', () => {
  const game = createGame();
  const { person: sila } = resident('coast.town.folk0');
  stand(game, 'coast.town', sila);
  interact(game); pick(game, 'Accepter');
  closeDialog(game);

  // A camp elsewhere does not count.
  const villageCamp = WORLD.village.entities.find(entity => entity.type === 'camp');
  game.area = 'village'; game.x = villageCamp.x; game.y = villageCamp.y - 1;
  interact(game);
  assert.equal(game.ui.title, 'Le feu de Clairval');
  assert.equal(game.townQuests.events.length, 0);
  closeDialog(game);

  const camp = WORLD['coast.town'].entities.find(entity => entity.type === 'camp');
  stand(game, 'coast.town', camp);
  game.y = camp.y - 1;
  interact(game);
  assert.equal(game.ui.title, 'Le feu de Port-Lanterne');
  assert.deepEqual(game.townQuests.events, ['camp:coast.town']);
  closeDialog(game);

  stand(game, 'coast.town', sila);
  interact(game); pick(game, 'Remettre');
  assert.deepEqual(game.townQuests.completed, ['coast.vigil']);
});

test('a decision pays what it promises and is remembered', () => {
  const game = createGame();
  const { person: eli } = resident('wild.town.folk0');
  stand(game, 'wild.town', eli);
  interact(game); pick(game, 'Accepter');
  closeDialog(game);
  interact(game);
  const gold = game.player.gold;
  pick(game, 'Garder');
  assert.deepEqual(game.townQuests.completed, ['wild.name']);
  assert.equal(game.townQuests.choices['wild.name'], 'keep');
  assert.equal(game.player.gold, gold + 45);
  assert.equal(game.bag.tonic, 3, 'The other branch would have given tonics');
});

test('walking, fighting, crafting, reading and descending all satisfy their errand', () => {
  const checks = [
    ['dunes.well', game => game.visited.push('dunes.wild'), 'dunes.town', 'dunes.town.folk0'],
    ['frost.flock', game => game.defeated.push('frost.wild.foe'), 'frost.town', 'frost.town.folk0'],
    ['peaks.order', game => { game.bag['peaks.weapon'] = 1; }, 'peaks.town', 'peaks.town.folk0'],
    ['veil.echo', game => game.campaign.discoveries.push('veil.lore1'), 'veil.town', 'veil.town.folk1'],
    ['ash.delve', game => recordTownEvent(game, 'rift:ash'), 'ash.town', 'ash.town.folk1'],
  ];
  for (const [id, prepare, town, giver] of checks) {
    const game = createGame();
    const { person } = resident(giver);
    stand(game, town, person);
    interact(game); pick(game, 'Accepter');
    closeDialog(game);

    interact(game);
    assert.equal(game.ui.choices.some(choice => choice.label.includes('Remettre')), false, id + ' is not ready yet');
    closeDialog(game);

    prepare(game);
    stand(game, town, person);
    interact(game);
    pick(game, 'Remettre');
    assert.deepEqual(game.townQuests.completed, [id], id + ' completes');
    const status = townQuestStatus(game, TOWN_QUESTS.find(quest => quest.id === id));
    assert.equal(status.completed, true);
  }
});

test('street errands survive a save and older saves load with none', () => {
  const game = createGame();
  const { person } = resident('village.folk0');
  stand(game, 'village', person);
  interact(game); pick(game, 'Accepter'); closeDialog(game);
  game.bag.moonleaf = 2;
  interact(game); pick(game, 'Remettre'); closeDialog(game);

  // Keep the save valid: experience may have raised the level and the maxima.
  const s = stats(game);
  game.player.hp = s.maxHp; game.player.mana = s.maxMana;

  const loaded = decode(encode(game)).game;
  assert.deepEqual(loaded.townQuests.completed, ['village.oven']);
  assert.deepEqual(loaded.townQuests.accepted, ['village.oven']);

  const older = { ...loaded };
  delete older.townQuests;
  const migrated = validateState(older);
  assert.deepEqual(migrated.townQuests, { accepted: [], completed: [], events: [], choices: {} });
});
