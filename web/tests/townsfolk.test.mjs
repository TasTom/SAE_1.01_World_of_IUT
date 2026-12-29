import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { createGame, move, interact, closeDialog, entities } from '../src/engine.mjs';
import { townQuestFor } from '../src/town-quests.mjs';
import { encode, decode } from '../src/save.mjs';
import { ALL_PLACEMENTS } from '../src/prop-placement.mjs';
import { TOWNSFOLK } from '../src/townsfolk.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';

const towns = Object.keys(TOWNSFOLK);
const residents = towns.flatMap(id => WORLD[id].folk.map(person => ({ town: id, person })));

test('Clairval keeps nine named residents, regional towns two and hamlets three, outside the historical entity list', () => {
  const hamlets=ZONE_REGIONS.filter(r=>r.hamlet).length;
  assert.equal(towns.length, 1+ZONE_REGIONS.length+hamlets);
  assert.equal(residents.length, 9+2*ZONE_REGIONS.length+3*hamlets);
  for (const id of towns) {
    const area = WORLD[id];
    assert.equal(area.folk.length, id==='village' ? 9 : area.hamlet ? 3 : 2, 'Residents in ' + id);
    for (const person of area.folk) {
      assert.equal(person.type, 'townsfolk', id);
      assert.equal(person.glyph, person.name[0], 'Map glyph: ' + person.id);
      assert.ok(area.entities.every(entity => entity.id !== person.id),
        'Residents stay out of area.entities: ' + person.id);
    }
  }
  const ids = residents.map(({ person }) => person.id);
  assert.equal(new Set(ids).size, ids.length, 'Unique resident ids');
});

test('residents stand on open ground, off the road and clear of every fixture', () => {
  for (const { town, person } of residents) {
    const area = WORLD[town];
    assert.ok(walkable(town, person.x, person.y), 'Walkable: ' + person.id);
    assert.equal(area.blocked[person.y][person.x], false, 'Not blocked: ' + person.id);
    assert.notEqual(area.colors[person.y][person.x], 'path', 'Off the road: ' + person.id);
    const fixtures = [...area.entities, ...(area.doors || [])];
    for (const fixture of fixtures) {
      assert.ok(Math.max(Math.abs(fixture.x - person.x), Math.abs(fixture.y - person.y)) > 1,
        `${person.id} does not crowd ${fixture.id}`);
    }
    const props = ALL_PLACEMENTS.filter(entry => entry.area === town && Number.isFinite(entry.x));
    for (const prop of props) {
      assert.ok(Math.max(Math.abs(prop.x - person.x), Math.abs(prop.y - person.y)) > 1,
        `${person.id} does not stand inside ${prop.id}`);
    }
  }
});

test('the residents speak in complete, plain ASCII lines with no repeats', () => {
  const names = new Set(), lines = new Set();
  for (const { town, person } of residents) {
    assert.match(person.name, /^[A-Za-zÀ-ÿŒœ']+(?: [A-Za-zÀ-ÿŒœ]+)*, [a-zà-ÿœ' -]+(?:, [a-zà-ÿœ ]+)?$/, 'Name and trade: ' + person.id);
    assert.equal(person.text.length, 3, 'Three lines: ' + person.id);
    for (const line of person.text) {
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII line: ' + person.id);
      assert.ok(line.length > 24, 'Written line: ' + person.id);
      assert.equal(lines.has(line), false, 'No repeated line: ' + line);
      lines.add(line);
    }
    assert.equal(names.has(person.name), false, 'No repeated name: ' + person.name);
    names.add(person.name);
    assert.ok(person.art, 'Resident art: ' + person.id);
    assert.ok(town.length > 2, 'Known town');
  }
});

test('a resident answers on the map and is never stepped over', () => {
  const game = createGame();
  closeDialog(game);
  game.area = 'fen.town';
  game.visited.push('fen.town');
  const person = WORLD['fen.town'].folk[1];
  game.x = person.x; game.y = person.y - 1;

  assert.ok(entities(game).some(entity => entity.id === person.id), 'Resident is present');
  assert.equal(move(game, 0, 1), true, 'The step opens the conversation');
  assert.deepEqual([game.x, game.y], [person.x, person.y - 1], 'Walking never lands on a resident');
  assert.equal(game.ui?.kind, 'dialog');
  assert.deepEqual(game.ui.text.slice(0, person.text.length), person.text);
  assert.equal(game.ui.text.length, person.text.length + 1 + townQuestFor(person.id, game).offer.length, 'One town rumour, then a request, follow the resident');
  assert.equal(game.ui.title, person.name);
  closeDialog(game);

  assert.equal(interact(game), true, 'Talking from the side works too');
  assert.equal(game.ui?.title, person.name);
});

test('a save rebuilds the residents from the world and carries none of their prose', () => {
  const game = createGame();
  closeDialog(game);
  game.area = 'veil.town';
  game.visited.push('veil.town');
  const person = WORLD['veil.town'].folk[1];
  game.x = person.x - 1; game.y = person.y;

  const text = encode(game);
  assert.equal(text.includes('Vesper'), false, 'Save holds no resident name');
  const loaded = decode(text).game;
  assert.ok(loaded, 'Save loads');
  assert.ok(entities(loaded).some(entity => entity.id === person.id && entity.name === person.name),
    'Residents come back from the world');
  assert.equal(interact(loaded), true, 'A loaded game still talks to them');
  assert.equal(loaded.ui?.title, person.name);
});
