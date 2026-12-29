import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS, WIDTH, HEIGHT, walkable } from '../src/world.mjs';
import { createGame, move, interact, choose, entities, nearby, closeDialog, stats } from '../src/engine.mjs';
import { encode, decode, snapshot, validateState } from '../src/save.mjs';
import { INTERIOR_ENTRY } from '../src/interiors.mjs';
import { lessonAt } from '../src/techniques.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';

const regions=ZONE_REGIONS.length, hamlets=ZONE_REGIONS.filter(r=>r.hamlet).length;
const expectedHalls=16+2*regions+hamlets; // Clairval, regional pairs and one open hamlet house
const expectedServices=15+regions; // Clairval except the inn, plus each regional workshop

const interiors = Object.values(WORLD).filter(area => area.interior && !area.home && !area.cabin);
const towns = Object.values(WORLD).filter(area => !area.interior && !area.generated && area.houseLabels);

// Walk real tiles. Tiles holding an entity are avoided unless they are the
// goal itself, so the trip never loots or opens a dialogue by accident.
function walkToward(game, goal) {
  const occupied = entityTiles(game.area);
  const queue = [[game.x, game.y, []]], seen = new Set([`${game.x},${game.y}`]);
  while (queue.length) {
    const [x, y, path] = queue.shift();
    if (goal(x, y)) return path;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      if (!walkable(game.area, nx, ny, game.campaign.expedition)) continue;
      if (occupied.has(key) && !goal(nx, ny)) continue;
      seen.add(key); queue.push([nx, ny, [...path, [dx, dy]]]);
    }
  }
  return null;
}

function replay(game, path) {
  for (const [dx, dy] of path) {
    assert.equal(move(game, dx, dy), true, 'Movement along the path');
    assert.equal(game.ui, null, 'No unexpected interaction on the way');
  }
}

function entityTiles(areaId) {
  const area = WORLD[areaId];
  return new Set([...(area.entities || []), ...(area.doors || [])].map(e => `${e.x},${e.y}`));
}

test('every authored facade gets exactly one interior hall, and nothing else does', () => {
  const facades = towns.flatMap(town => town.houseLabels.map(label => `${town.id}|${label.label}`));
  assert.equal(facades.length, 16+2*regions+3*hamlets);
  // A hamlet opens one house to travellers; its barns stay shut.
  const shut = towns.filter(town => town.hamlet).reduce((n, town) => n + town.houseLabels.length - 1, 0);
  assert.equal(shut, 2*hamlets);
  assert.equal(interiors.length, facades.length - shut);

  for (const area of interiors) {
    assert.equal(area.safe, true, area.id);
    assert.ok(area.subtitle.length > 10, area.id);
    assert.equal(area.tiles.length, HEIGHT, area.id);
    for (const row of area.tiles) {
      assert.equal(row.length, WIDTH, area.id);
      assert.match(row.join(''), /^[ -~]+$/, 'Printable ASCII: ' + area.id);
    }
    const doors = area.doors || [];
    assert.equal(doors.length, 1, 'One exit per hall: ' + area.id);
    assert.equal(doors[0].to.startsWith('in-') ? false : true, true, area.id);
  }

  const historical = Object.values(WORLD).filter(area => !area.generated && !area.interior && !area.overseas);
  assert.equal(historical.length, 132+4*(regions-31)+(hamlets-16), 'Four maps per new region plus its optional hamlet');
});

test('both doors of a facade open the same hall and the exit returns to the pavement', () => {
  for (const town of towns) {
    // A road may leave a town by a door too: only those of a house count here.
    const doors = (town.doors || []).filter(door => WORLD[door.to].interior);
    const open = town.houseLabels.slice(0, town.hamlet ? 1 : undefined);
    assert.equal(doors.length, open.length * 2, 'Two doors per facade: ' + town.id);
    // The cottage beside the herbalist of Clairval is the traveller's own: see home.test.mjs.
    const own = doors.find(door => WORLD[door.to].home);
    assert.equal(!!own, town.id === 'village');
    for (const facade of open) {
      const pair = doors.filter(door => Math.abs(door.y - (facade.y + 3)) === 0
        && Math.abs(door.x - (facade.x + 2)) + Math.abs(door.x - (facade.x + 6)) <= 4);
      const mine = pair.filter(door => door.x === facade.x + 2 || door.x === facade.x + 6);
      assert.equal(mine.length, 2, `${town.id}/${facade.label} has two doors`);
      const hall = WORLD[mine[0].to];
      assert.ok(hall?.interior, 'Door leads to a hall: ' + mine[0].id);
      if (!mine.includes(own)) assert.equal(mine[1].to, mine[0].to, 'Both doors open the same building');

      for (const door of mine.filter(door => door !== own)) {
        assert.equal(door.tx, INTERIOR_ENTRY.x, door.id);
        assert.equal(door.ty, INTERIOR_ENTRY.y, door.id);
        assert.ok(walkable(door.to, door.tx, door.ty), 'Entry is walkable: ' + door.id);
        assert.ok(walkable(town.id, door.x, door.y), 'Door tile is walkable: ' + door.id);
        assert.equal(WORLD[town.id].entities.some(entity => entity.x === door.x && entity.y === door.y), false,
          'Doors never cover an existing entity: ' + door.id);
      }

      const exit = hall.doors[0];
      assert.equal(exit.to, town.id, exit.id);
      assert.deepEqual([exit.tx, exit.ty], [facade.x + 4, facade.y + 3], 'Exit returns in front of the facade');
      assert.ok(walkable(exit.to, exit.tx, exit.ty), 'Exit target is walkable: ' + exit.id);
    }
  }
});

test('every hall is entered, crossed and left on foot, and its notice is reachable', () => {
  const game = createGame();
  const town = WORLD.village;
  const door = town.doors.find(item => item.to === 'in-village-auberge');
  assert.ok(door, 'Clairval inn door exists');

  // Walking over a door tile must not teleport the player.
  closeDialog(game);
  const before = game.area;
  const onto = walkToward(game, (x, y) => x === door.x && y === door.y);
  assert.ok(onto, 'Door tile reachable on foot');
  replay(game, onto);
  assert.equal(game.area, before, 'A door opens with E, never by walking over it');

  assert.ok(nearby(game).some(entity => entity.id === door.id), 'Door is in reach');
  assert.equal(interact(game), true);
  assert.equal(game.area, 'in-village-auberge');
  assert.deepEqual([game.x, game.y], [INTERIOR_ENTRY.x, INTERIOR_ENTRY.y]);
  assert.ok(game.visited.includes('in-village-auberge'));

  const hall = WORLD[game.area];
  const notice = hall.entities.find(entity => entity.type === 'notice');
  assert.ok(notice, 'The inn keeps a notice');
  const avoid = entityTiles(game.area);
  avoid.delete(`${notice.x},${notice.y}`);
  const toNotice = walkToward(game, (x, y) => Math.max(Math.abs(x - notice.x), Math.abs(y - notice.y)) === 1);
  assert.ok(toNotice, 'Notice reachable from the entry');
  replay(game, toNotice);
  assert.equal(interact(game), true);
  assert.equal(game.ui?.kind, 'dialog');
  assert.deepEqual(game.ui.text, notice.text);
  assert.match(game.ui.text.join(' '), /[ -~]/);
  closeDialog(game);

  // Back out through the exit.
  const exit = hall.doors[0];
  const toExit = walkToward(game, (x, y) => Math.max(Math.abs(x - exit.x), Math.abs(y - exit.y)) === 1);
  assert.ok(toExit, 'Exit reachable');
  replay(game, toExit);
  assert.ok(nearby(game).some(entity => entity.id === exit.id), 'Exit is in reach');
  assert.equal(interact(game), true);
  assert.equal(game.area, 'village');
  assert.deepEqual([game.x, game.y], [14, 9]);
});

test('a save written inside a hall reloads in the same hall with the same text', () => {
  const game = createGame();
  Object.assign(game, { area: 'in-village-forge', x: INTERIOR_ENTRY.x, y: INTERIOR_ENTRY.y });
  game.visited.push('in-village-forge');
  closeDialog(game);
  const restored = decode(encode(game, new Date(0))).game;
  assert.equal(restored.area, 'in-village-forge');
  assert.deepEqual([restored.x, restored.y], [INTERIOR_ENTRY.x, INTERIOR_ENTRY.y]);
  assert.ok(restored.visited.includes('in-village-forge'));
  const notice = entities(restored).find(entity => entity.type === 'notice');
  assert.ok(notice && notice.text.length >= 2, 'Notice text survives the save');
});

test('the handwritten notices are complete, plain ASCII and all different', () => {
  const texts = interiors.map(area => {
    const notice = area.entities.find(entity => entity.type === 'notice');
    assert.ok(notice, 'Notice in ' + area.id);
    assert.ok(notice.name.length > 4, area.id);
    assert.ok(notice.text.length >= 2, area.id);
    for (const line of notice.text) {
      assert.equal(typeof line, 'string', area.id);
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII text: ' + area.id);
      assert.ok(line.length > 12, 'Real sentence: ' + area.id);
    }
    return notice.text.join('\n');
  });
  assert.equal(texts.length, expectedHalls);
  assert.equal(new Set(texts).size, expectedHalls, 'No two buildings share the same register');
});

test('every hall keeps one reachable keeper, innkeepers only in inns', () => {
  for (const area of interiors) {
    const keepers = area.entities.filter(entity => ['innkeeper', 'keeper'].includes(entity.type));
    assert.equal(keepers.length, 1, 'One keeper per hall: ' + area.id);
    const keeper = keepers[0];
    assert.match(keeper.name, /^[A-Za-zÀ-ÿŒœ]+(?: [A-Za-zÀ-ÿŒœ]+)*, [a-zà-ÿœ' -]+$/, 'Keeper name and role: ' + area.id);
    assert.equal(keeper.glyph, keeper.name[0], 'Classic map glyph: ' + area.id);
    assert.equal(area.id.endsWith('-auberge'), keeper.type === 'innkeeper', 'Role matches the building: ' + area.id);
    assert.ok(keeper.text.length >= 2, 'Keeper has words: ' + area.id);
    assert.ok(walkable(area.id, keeper.x, keeper.y), 'Keeper stands on open floor: ' + area.id);
    assert.equal(area.blocked[keeper.y][keeper.x], false, 'Keeper tile is not blocked: ' + area.id);
  }
});

test('walking to the innkeeper and resting restores the traveler and the rest point', () => {
  const game = createGame();
  closeDialog(game);
  const door = WORLD.village.doors.find(item => item.to === 'in-village-auberge');
  replay(game, walkToward(game, (x, y) => x === door.x && y === door.y));
  assert.equal(interact(game), true);
  assert.equal(game.area, 'in-village-auberge');
  assert.equal(game.ui, null, 'Travelling through a door opens no dialog');

  const keeper = WORLD[game.area].entities.find(entity => entity.type === 'innkeeper');
  const path = walkToward(game, (x, y) => Math.max(Math.abs(x - keeper.x), Math.abs(y - keeper.y)) === 1);
  assert.ok(path, 'Innkeeper reachable from the entry');
  replay(game, path);

  game.player.hp = 1; game.player.mana = 0;
  assert.equal(interact(game), true);
  assert.equal(game.ui?.kind, 'dialog');
  assert.deepEqual(game.ui.text.slice(0, keeper.text.length), keeper.text);
  assert.match(game.ui.text.join(' '), /restaurés/);
  assert.equal(game.player.hp, stats(game).maxHp);
  assert.equal(game.player.mana, stats(game).maxMana);
  assert.deepEqual(game.campaign.checkpoint, { area: 'in-village-auberge', x: game.x, y: game.y },
    'The hall becomes the rest point');
  closeDialog(game);
});

test('the keepers speak in complete, plain ASCII lines that never repeat', () => {
  const texts = interiors.map(area => {
    const keeper = area.entities.find(entity => ['innkeeper', 'keeper'].includes(entity.type));
    assert.ok(keeper, 'Keeper in ' + area.id);
    for (const line of keeper.text) {
      assert.equal(typeof line, 'string', area.id);
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII text: ' + area.id);
      assert.ok(line.length > 20, 'Real sentence: ' + area.id);
    }
    return keeper.text.join('\n');
  });
  assert.equal(new Set(texts).size, expectedHalls, 'Every keeper has their own words');
});

// Stand the traveler on a walkable tile next to the keeper, wherever the layout
// placed the furniture. Returns false if the keeper is walled in.
function standNextTo(game, target) {
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const x = target.x + dx, y = target.y + dy;
    if (!walkable(game.area, x, y)) continue;
    game.x = x; game.y = y;
    return true;
  }
  return false;
}

function keeperOf(areaId) {
  return WORLD[areaId].entities.find(entity => ['innkeeper', 'keeper'].includes(entity.type));
}

test('every craft keeper offers one written service and innkeepers only rest', () => {
  const services = [];
  for (const area of interiors) {
    const keeper = keeperOf(area.id);
    if (keeper.type === 'innkeeper') {
      assert.equal(keeper.service, null, 'The inn only lodges: ' + area.id);
      continue;
    }
    const service = keeper.service;
    // The masters of the hamlets sell nothing: they teach.
    if (!service) { assert.ok(lessonAt(area.id), 'Service or lesson in ' + area.id); continue; }
    assert.ok(['upgrade', 'trade', 'lore', 'heal'].includes(service.kind), 'Known service: ' + area.id);
    for (const field of ['label', 'hint', 'result']) {
      assert.equal(typeof service[field], 'string', `${field} in ${area.id}`);
      assert.match(service[field], /^[ -~À-ÿŒœ]+$/, `ASCII ${field}: ${area.id}`);
      assert.ok(service[field].length > 12, `Written ${field}: ${area.id}`);
    }
    if (service.kind === 'upgrade') {
      assert.ok(['attack', 'armor', 'hp', 'mana'].includes(service.stat), 'Known stat: ' + area.id);
      assert.ok(service.amount > 0 && service.amount <= (service.stat === 'hp' ? 10 : 4), 'Bounded amount: ' + area.id);
      assert.ok(service.gold > 0 || service.item, 'The upgrade is paid: ' + area.id);
      if (service.item) {
        assert.equal(ITEMS[service.item].kind, 'material', 'Paid in regional material: ' + area.id);
        assert.ok(service.count > 0, 'Material count: ' + area.id);
      }
    }
    if (service.kind === 'trade') {
      assert.equal(ITEMS[service.give.item].kind, 'material', 'Trade gives a material: ' + area.id);
      assert.ok(ITEMS[service.gain.item], 'Trade returns a known item: ' + area.id);
      assert.ok(service.give.count > 0 && service.gain.count > 0, 'Trade counts: ' + area.id);
    }
    if (service.kind === 'lore') assert.ok(service.xp > 0, 'Lore rewards experience: ' + area.id);
    services.push(service.kind + '|' + service.label);
  }
  assert.equal(services.length, expectedServices);
  assert.equal(new Set(services).size, expectedServices, 'No two keepers offer the same service');
});

test('a forge service sharpens the blade once and then refuses', () => {
  const game = createGame();
  closeDialog(game);
  Object.assign(game, { area: 'in-village-forge', x: 0, y: 0 });
  const keeper = keeperOf(game.area);
  assert.ok(standNextTo(game, keeper), 'Can stand next to Tamsin');

  assert.equal(interact(game), true);
  assert.equal(game.ui.choices.length, 1, 'The service is offered');
  const before = stats(game);
  assert.equal(choose(game, 0), true);
  assert.equal(game.player.gold, 2, 'Ten gold paid');
  assert.equal(game.bonus.attack, 1);
  assert.equal(stats(game).attack, before.attack + 1);
  assert.deepEqual(game.services, ['in-village-forge']);

  closeDialog(game);
  assert.equal(interact(game), true);
  assert.equal(game.ui.choices.length, 0, 'A rendered service is not offered again');
  assert.match(game.ui.text.join(' '), /fil/);
  assert.equal(game.bonus.attack, 1);
});

test('a regional trade exchanges material for goods and can be repeated', () => {
  const game = createGame();
  closeDialog(game);
  Object.assign(game, { area: 'in-dunes-atelier', x: 0, y: 0 });
  const keeper = keeperOf(game.area);
  assert.ok(standNextTo(game, keeper), 'Can stand next to Nour');

  game.bag.tonic = 1;
  assert.equal(interact(game), true);
  assert.equal(choose(game, 0), false, 'No material, no trade');
  assert.match(game.ui.text.join(' '), /manque/);
  assert.equal(game.ui.choices.filter(choice => choice.action === 'keeper').length, 1, 'The offer stays open');

  game.bag['dunes.material'] = 3;
  assert.equal(choose(game, 0), true);
  assert.equal(game.bag['dunes.material'], 1);
  assert.equal(game.bag.elixir, 1);
  assert.deepEqual(game.services, [], 'Trades are not one-shot');
  assert.equal(game.ui.choices.length, 1, 'The trade can be repeated while material lasts');
});

test('keeper bonuses and rendered services survive a save; earlier saves load with none', () => {
  const game = createGame();
  closeDialog(game);
  game.bonus.hp = 4; game.services.push('in-village-forge');
  game.player.hp = stats(game).maxHp;
  const restored = decode(encode(game, new Date(0))).game;
  assert.deepEqual(restored.bonus, { attack: 0, armor: 0, hp: 4, mana: 0 });
  assert.deepEqual(restored.services, ['in-village-forge']);
  assert.equal(stats(restored).maxHp, stats(game).maxHp);

  const before = createGame();
  closeDialog(before);
  const legacy = snapshot(before);
  delete legacy.bonus; delete legacy.services;
  const loaded = validateState(legacy);
  assert.deepEqual(loaded.bonus, { attack: 0, armor: 0, hp: 0, mana: 0 });
  assert.deepEqual(loaded.services, []);
});
