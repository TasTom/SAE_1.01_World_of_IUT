import test from 'node:test';
import assert from 'node:assert/strict';
import { raiseWonders } from '../src/wonders.mjs';
import { WORLD, ENTITY_IDS, walkable, expeditionFloor } from '../src/world.mjs';
import { ZONE_REGIONS, FAR_REGIONS } from '../src/regions/index.mjs';
import { buildZone, reachableCells } from '../src/zone-builder.mjs';
import { ALL_ERRANDS, TOWN_EVENTS } from '../src/town-quests.mjs';
import { createGame, closeDialog, interact, choose, combatEnemy, entities } from '../src/engine.mjs';
import { snapshot, validateState } from '../src/save.mjs';

const beside = (game, id) => {
  const area = WORLD.forest.entities.some(e => e.id === id) ? WORLD.forest
    : Object.values(WORLD).find(a => a.entities.some(e => e.id === id));
  const e = area.entities.find(x => x.id === id);
  Object.assign(game, { area: area.id, x: e.x - 1, y: e.y, ui: null });
  if (!game.visited.includes(area.id)) game.visited.push(area.id);
  return e;
};

test('every region file builds the same zone each time', () => {
  for (const region of ZONE_REGIONS) {
    const id = region.story.id, zone = WORLD[id + '.wild'], again = raiseWonders(buildZone(region));
    assert.equal(zone.large, true);
    assert.deepEqual(again.blocked, zone.blocked, id);
    // What the quest of a continent adds comes after, from outside the region.
    assert.deepEqual(again.entities, zone.entities.filter(e => !/^(noce|confins|rendre|garder|souffle|hugues|lancelin|godefroy|penombre)\./.test(e.id)), id);
    for (const gone of ['shrine', 'crypt', 'keep']) assert.equal(WORLD[id + '.' + gone], undefined);
    const way = WORLD[id + '.town'].entities.find(e => e.id === id + '.out');
    assert.ok(walkable(zone.id, way.tx, way.ty), 'The town leads to open ground: ' + id);
  }
});

test('the story keeps its pieces, and its ids, in the zone', () => {
  for (const { story } of ZONE_REGIONS) {
    for (const suffix of ['wild.foe', 'crypt.foe', 'keep.foe', 'relic-cache', 'supply-cache', 'resource0', 'resource1', 'resource2', 'lore1', 'lore2', 'puzzle', 'stranger']) {
      assert.ok(WORLD[story.id + '.wild'].entities.some(e => e.id === story.id + '.' + suffix), story.id + '.' + suffix);
    }
  }
});

test('the errands of a region file name people and things that exist', () => {
  for (const region of ZONE_REGIONS) {
    for (const errand of region.errands) {
      assert.ok(ALL_ERRANDS.includes(errand), errand.id);
      assert.ok([...WORLD[errand.town].entities, ...(WORLD[errand.town].folk || [])].some(e => e.id === errand.giver), errand.id + ': giver');
      for (const need of errand.needs) {
        const ids = need.kind === 'slain' ? need.ids : need.kind === 'looted' ? need.ids || [need.id] : need.kind === 'event' && need.event.startsWith('read:') ? [need.event.slice(5)] : [];
        for (const id of ids) assert.ok(ENTITY_IDS.has(id), errand.id + ': ' + id);
      }
    }
  }
});

test('the sluice holds the keeper until the mystery of the garden is solved', () => {
  const zone = WORLD['fen.wild'], boss = zone.entities.find(e => e.id === 'fen.keep.foe');
  const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (boss.x + dx) + ',' + (boss.y + dy));
  assert.equal(around.some(cell => reachableCells(zone, zone.entry).has(cell)), false);
  const game = createGame(); closeDialog(game);
  beside(game, 'fen.sluice-2');
  assert.equal(interact(game), true);
  assert.equal(game.looted.includes('fen.sluice-2'), false, 'Closed without the answer');
  beside(game, 'fen.puzzle'); interact(game);
  choose(game, game.ui.choices.findIndex(c => c.answer === 1));
  for (const gate of zone.entities.filter(e => e.type === 'gate')) assert.ok(game.looted.includes(gate.id), gate.id);
});

test('a roaming creature is slighter than the named one and worth little', () => {
  const game = createGame(); closeDialog(game);
  Object.assign(game.player, { level: 10, hp: 90, mana: 26 });
  const fight = id => { beside(game, id); interact(game); const foe = combatEnemy(game); game.ui = null; return foe; };
  const named = fight('fen.wild.foe'), roaming = fight('fen.roam0-1');
  assert.ok(roaming.hp < named.hp && roaming.xp < named.xp / 4 && roaming.gold < named.gold);
  assert.match(roaming.name, /niv\. 10/);
});

test('a save made in the old screens comes back inside the zone', () => {
  for (const [screen, part] of [['fen.wild', 'La Chaussée des roseaux'], ['fen.shrine', 'Le Jardin englouti'], ['fen.crypt', 'Les Vannes anciennes'], ['fen.keep', 'Le Palais sous les eaux']]) {
    const old = { ...snapshot(createGame()), area: screen, x: 30, y: 14, visited: ['village', 'fen.town', 'fen.wild', screen] };
    old.visited = [...new Set(old.visited)];
    old.campaign.discoveries = ['fen.puzzle'];
    old.atlas = 3;
    const loaded = validateState(old);
    assert.equal(loaded.area, 'fen.wild');
    assert.equal(WORLD['fen.wild'].partAt(loaded.x, loaded.y).name, part);
    assert.deepEqual(loaded.visited, ['village', 'fen.town', 'fen.wild']);
    assert.ok(loaded.looted.includes('fen.sluice-1'), 'The solved mystery keeps the sluice up');
  }
});

test('every barrier shuts its keeper away and opens with the right answer', () => {
  for (const { story } of ZONE_REGIONS) {
    const zone = WORLD[story.id + '.wild'], boss = zone.entities.find(e => e.id === story.id + '.keep.foe');
    const near = cells => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => cells.has((boss.x + dx) + ',' + (boss.y + dy)));
    assert.equal(near(reachableCells(zone, zone.entry)), false, story.id + ': shut');
    assert.equal(near(reachableCells(zone, zone.entry, { closed: false })), true, story.id + ': open');
    const game = createGame(); closeDialog(game);
    beside(game, story.id + '.puzzle'); interact(game);
    choose(game, game.ui.choices.findIndex(c => c.answer === story.answer));
    for (const gate of zone.entities.filter(e => e.type === 'gate')) assert.equal(game.looted.includes(gate.id), !gate.pass, gate.id);
  }
});

test('the first dungeon of a great region opens the road to its second half', () => {
  const great = ZONE_REGIONS.filter(region => region.zone.passes);
  assert.deepEqual(great.map(region => region.story.id), ['quilt', 'ink', 'feast', 'mimic', 'lune', 'cache', 'quai', 'murmure', 'rebours', 'housse', 'savoir', 'bravo', 'accord', 'coque', 'seuil', 'craie', 'franc', 'appel']);
  for (const { story } of great) {
    const id = story.id, zone = WORLD[id + '.wild'], pass = zone.entities.filter(e => e.pass);
    const near = (cells, e) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => cells.has((e.x + dx) + ',' + (e.y + dy)));
    const half = reachableCells(zone, zone.entry), whole = reachableCells(zone, zone.entry, { closed: gate => !gate.pass });
    for (const [key, before] of [['lair', true], ['hamlet', false], ['lair2', false]]) {
      const door = zone.entities.find(e => e.id === id + '.wild.' + key);
      assert.equal(near(half, door), before, id + ': ' + key); assert.ok(near(whole, door), id + ': ' + key);
    }
    const game = createGame(); closeDialog(game);
    beside(game, pass[0].id); interact(game);
    assert.equal(game.looted.includes(pass[0].id), false, 'Shut while the keeper of the dungeon stands: ' + id);
    closeDialog(game); game.defeated.push(id + '.lair.boss');
    assert.ok(!entities(game).some(e => e.pass) || (interact(game), game.looted.includes(pass[0].id)), 'Open once it has fallen: ' + id);
  }
});

test('the old screens of every region lead to the part that replaced them', () => {
  for (const { story, zone } of ZONE_REGIONS) for (const part of zone.parts.filter(part => part.was)) {
    const screen = story.id + '.' + part.was;
    const old = { ...snapshot(createGame()), area: screen, x: 30, y: 14, atlas: 3, visited: [...new Set(['village', story.id + '.town', story.id + '.wild', screen])] };
    const loaded = validateState(old);
    assert.equal(loaded.area, story.id + '.wild', screen);
    assert.equal(WORLD[loaded.area].partAt(loaded.x, loaded.y).name, part.name, screen);
    // The errand of Ventepierre asked for a visit to the circle; it now asks for its stone.
    assert.equal(loaded.townQuests.events.includes('read:moor.circle-stone'), screen === 'moor.shrine', screen);
  }
});

test('the words of the region files are plain ASCII and never repeated between errands', () => {
  const said = new Set();
  for (const { story, zone, errands } of ZONE_REGIONS) {
    const lines = errands.flatMap(q => [q.name, q.reminder, ...(q.after ? [q.after] : []), ...q.offer, ...(q.complete || []), ...q.needs.map(n => n.label)]);
    for (const line of lines) { assert.ok(!said.has(line), story.id + ': ' + line); said.add(line); }
    for (const text of [...lines, ...zone.parts.map(p => p.name), ...zone.signs.flatMap(s => [s.name, ...s.text]), ...zone.people.flatMap(p => [p.name, p.text]), ...zone.chests.map(c => c.name)]) assert.match(text, /^[ -~À-ÿŒœ]+$/);
  }
});

test('the portcullis of the mountain waits for the bell', () => {
  const game = createGame(); closeDialog(game);
  const gates = WORLD['peaks.wild'].entities.filter(e => e.type === 'gate');
  assert.ok(gates.length >= 2);
  beside(game, 'peaks.puzzle'); interact(game);
  choose(game, game.ui.choices.findIndex(c => c.answer === 0));
  for (const gate of gates) assert.ok(game.looted.includes(gate.id), gate.id);
});

test('a broken region file is refused with a plain reason', () => {
  const broken = change => { const copy = structuredClone(ZONE_REGIONS[0]); change(copy.zone); return () => buildZone(copy); };
  assert.throws(broken(zone => { zone.places.relic = [500, 3]; }), /hors de la carte/);
  assert.throws(broken(zone => { zone.places.lore[0] = [...zone.places.puzzle]; }), /sur un autre élément/);
  assert.throws(broken(zone => { zone.walls.push({ box: [136, 46, 9, 9] }); zone.ways = zone.ways.slice(0, 1).map(way => ({ ...way, points: [[1, 50], [130, 50]] })); }), /impossible à atteindre/);
  assert.throws(broken(zone => { zone.barrier = { id: 'sluice', x: 111, from: 2, to: 3, name: 'x' }; }), /ne barre aucun passage|accessible sans ouvrir/);
});

test('the pass to the far lands opens with the ninth fire, and leads to every new town', () => {
  const game = createGame(); closeDialog(game);
  const pass = WORLD['moor.town'].doors.find(door => door.id === 'road.outlands');
  const knock = () => { Object.assign(game, { area: 'moor.town', x: pass.x, y: pass.y - 1, ui: null }); game.visited.push('moor.town'); return interact(game); };
  knock();
  assert.equal(game.area, 'moor.town', 'Closed before the ninth fire');
  game.campaign.completed.push('moor.main');
  knock();
  assert.equal(game.area, 'outlands');
  for (const { story } of FAR_REGIONS.filter(region => region.land !== 'third')) {
    const road = WORLD.outlands.entities.find(e => e.id === 'road.' + story.id);
    assert.equal(road.to, story.id + '.town');
    assert.equal(WORLD[road.to].entities.find(e => e.id === story.id + '.home').to, 'outlands');
    assert.ok(WORLD[road.to].flora.length > 6, 'A town with its own trees: ' + story.town);
  }
});

test('a game standing in the far lands survives a save, every errand accepted', () => {
  for (const { story, errands } of FAR_REGIONS) for (const suffix of ['.town', '.wild']) {
    const game = createGame(); closeDialog(game);
    const area = WORLD[story.id + suffix], camp = area.entities.find(e => e.type === 'camp');
    Object.assign(game, { area: area.id, x: camp.x, y: camp.y + 1 });
    game.visited.push('outlands', area.id);
    game.townQuests.accepted.push(...errands.map(quest => quest.id));
    const loaded = validateState(snapshot(game));
    assert.equal(loaded.area, area.id);
    assert.deepEqual(loaded.townQuests.accepted, errands.map(quest => quest.id));
  }
});

test('a save may remember every event the errands can write', () => {
  const game = createGame();
  game.townQuests.events = [...TOWN_EVENTS];
  assert.equal(validateState(snapshot(game)).townQuests.events.length, TOWN_EVENTS.size);
});

test('in the far lands the answer opens the way to the keeper, and the depths hold together', () => {
  for (const { story, delve } of FAR_REGIONS) {
    const game = createGame(); closeDialog(game);
    const zone = WORLD[story.id + '.wild'], gates = zone.entities.filter(e => e.type === 'gate' && !e.pass);
    const boss = zone.entities.find(e => e.id === story.id + '.keep.foe');
    const cells = reachableCells(zone, zone.entry);
    assert.ok(gates.length > 0);
    assert.equal([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => cells.has((boss.x + dx) + ',' + (boss.y + dy))), false, 'Barred: ' + story.boss);
    beside(game, story.id + '.puzzle'); interact(game);
    choose(game, game.ui.choices.findIndex(c => c.answer === story.answer));
    for (const gate of gates) assert.ok(game.looted.includes(gate.id), gate.id);
    for (let seed = 1; seed <= 24; seed++) for (let depth = 1; depth <= 3; depth++) {
      const floor = expeditionFloor({ region: story.id, seed: seed * 7919, run: seed }, depth);
      const seen = new Set([floor.spawn.x + ',' + floor.spawn.y]), queue = [[floor.spawn.x, floor.spawn.y]];
      for (const [x, y] of queue) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = (x + dx) + ',' + (y + dy);
        if (!seen.has(key) && floor.blocked[y + dy]?.[x + dx] === false) { seen.add(key); queue.push([x + dx, y + dy]); }
      }
      for (const e of floor.entities) assert.ok(seen.has(e.x + ',' + e.y), story.id + ' ' + e.id);
    }
    assert.equal(delve.theme.names.length, 6);
  }
});
