import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { createGame, interact, closeDialog } from '../src/engine.mjs';
import { FAR_REGIONS } from '../src/regions/index.mjs';
import { RUMORS, rumorFor } from '../src/rumors.mjs';

const towns = Object.keys(WORLD).filter(id => WORLD[id].folk?.length);

test('every town keeps a rumour ladder that ends on a default line', () => {
  assert.equal(towns.length, 52);
  const texts = new Set();
  for (const id of towns) {
    const ladder = RUMORS[id];
    // The far towns are only reached once the braise and the eight fires are behind.
    const far = FAR_REGIONS.some(region => region.story.id + '.town' === id || region.story.id + '.hamlet' === id);
    assert.ok(ladder?.length >= (WORLD[id].hamlet ? 3 : far ? 6 : 7), 'Enough states in ' + id);
    assert.equal(ladder.at(-1).label, 'Défaut', 'A default line closes ' + id);
    assert.equal(ladder.at(-1).when(createGame()), true, 'The default always holds: ' + id);
    const labels = new Set();
    for (const rumor of ladder) {
      assert.equal(labels.has(rumor.label), false, 'One label per state: ' + id + '/' + rumor.label);
      labels.add(rumor.label);
      assert.match(rumor.text, /^[ -~À-ÿŒœ]+$/, 'ASCII rumour: ' + id + '/' + rumor.label);
      assert.ok(rumor.text.length > 20, 'Written rumour: ' + id + '/' + rumor.label);
      assert.equal(texts.has(rumor.text), false, 'No repeated rumour: ' + rumor.text);
      texts.add(rumor.text);
    }
    for (const label of WORLD[id].hamlet ? ['Feu', 'Donjon'] : far ? ['Aube', 'Feu', 'Service'] : ['Aube', 'Braise', 'Feux']) {
      assert.ok(labels.has(label), label + ' state in ' + id);
    }
  }
  assert.deepEqual(Object.keys(RUMORS).sort(), towns.sort());
});

test('a fresh game hears the default line and the braise changes it', () => {
  const game = createGame();
  for (const id of towns) {
    assert.equal(rumorFor(game, id), RUMORS[id].at(-1).text, 'Default in ' + id);
  }
  game.flags.ending = true;
  assert.equal(rumorFor(game, 'village'), RUMORS.village.find(rumor => rumor.label === 'Braise').text);
  assert.notEqual(rumorFor(game, 'village'), RUMORS.village.at(-1).text);
});

test('the conclusion outranks the braise and the braise outranks a freed region', () => {
  const game = createGame();
  game.flags.ending = true;
  game.campaign.completed.push('fen.main');
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Braise').text);
  game.campaign.finale = true;
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Aube').text);
  assert.equal(rumorFor(game, 'village'), RUMORS.village.find(rumor => rumor.label === 'Aube').text);
});

test('a freed region, a local decision and a finished errand each speak in their town', () => {
  const game = createGame();
  game.campaign.completed.push('fen.main', 'fen.supplies');
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Digues').text);

  game.campaign.completed.length = 0;
  game.campaign.choices.fen = 0;
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Passeur protégé').text);
  game.campaign.choices.fen = 1;
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Passeur nommé').text);

  game.townQuests.completed.push('village.oven');
  assert.equal(rumorFor(game, 'village'), RUMORS.village.find(rumor => rumor.label === 'Four').text);
});

test('half the fires are noticed, and four fires are required to be noticed', () => {
  const game = createGame();
  game.campaign.completed.push('fen.main', 'peaks.main', 'coast.main');
  assert.equal(rumorFor(game, 'veil.town'), RUMORS['veil.town'].at(-1).text, 'Three fires are not half');
  game.campaign.completed.push('dunes.main');
  assert.equal(rumorFor(game, 'veil.town'), RUMORS['veil.town'].find(rumor => rumor.label === 'Feux').text);
  assert.equal(rumorFor(game, 'fen.town'), RUMORS['fen.town'].find(rumor => rumor.label === 'Digues').text,
    'The local fact still wins');
});

test('street residents speak the town rumour, and it follows the campaign', () => {
  const game = createGame();
  const person = WORLD['fen.town'].folk[1];
  game.area = 'fen.town';
  game.visited.push('fen.town');
  game.x = person.x; game.y = person.y - 1;

  interact(game);
  assert.ok(game.ui.text.includes(RUMORS['fen.town'].at(-1).text), 'The default rumour is spoken');
  closeDialog(game);

  game.flags.ending = true;
  interact(game);
  assert.ok(game.ui.text.includes(RUMORS['fen.town'].find(rumor => rumor.label === 'Braise').text));
  assert.equal(game.ui.text.includes(RUMORS['fen.town'].at(-1).text), false, 'The old line is gone');
});
