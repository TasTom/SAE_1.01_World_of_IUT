import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HEIGHT, WIDTH, WORLD, LEGACY_FOREST, LEGACY_ABBEY, LEGACY_SCREENS } from '../src/world.mjs';
import { FAR_REGIONS } from '../src/regions/index.mjs';
import { ALL_PLACEMENTS, propPlacementsFor } from '../src/prop-placement.mjs';
import { HOUSE_IDS, HOUSE_PLACEMENTS, PROP_IDS, PROP_PLACEMENTS, propFrame } from '../src/playable-props.mjs';

// Zones place their own decor; the published plan still describes the screens
// they replaced.
const places = { ...WORLD, ...LEGACY_SCREENS };
const screenOf = id => (id === 'forest' ? LEGACY_FOREST : id === 'abbey' ? LEGACY_ABBEY : places[id]);
const webRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const placementFile = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/prop-placement.json'), 'utf8'));
// The far lands dress themselves from their region file, without this plan.
const farLand = id => id === 'outlands' || places[id]?.overseas || FAR_REGIONS.some(region => id.startsWith(region.story.id + '.'));
const fixedAreas = Object.entries(places).filter(([id, area]) => !/^rift-\d+$/.test(id) && !area.interior && !farLand(id));

test('the published prop placements are bounded, unique and trace every fixed map', () => {
  assert.equal(placementFile.schemaVersion, 1);
  assert.equal(placementFile.status, 'published-local');
  assert.deepEqual(PROP_PLACEMENTS, placementFile.placements);
  assert.equal(new Set(placementFile.placements.map(item => item.id)).size, placementFile.placements.length);

  const fixed = placementFile.placements.filter(item => item.area !== '*');
  for (const placement of fixed) {
    assert.ok(Object.hasOwn(places, placement.area), placement.id);
    assert.ok(PROP_IDS.includes(placement.asset), placement.id);
    assert.ok(placement.x >= 0 && placement.x < WIDTH, placement.id);
    assert.ok(placement.y >= 0 && placement.y < HEIGHT, placement.id);
    // Published props belong to the old forest screen; the large zone places its own.
    const entity = screenOf(placement.area).entities.find(item =>
      item.x === Math.floor(placement.x) && item.y === Math.floor(placement.y));
    assert.equal(entity, undefined, `${placement.id} masque une entite`);
  }
  for (const [id] of fixedAreas) {
    const authored = fixed.some(item => item.area === id);
    const hasChest = places[id].entities.some(entity => entity.type === 'chest');
    assert.ok(authored || hasChest, `${id} ne recoit aucun decor`);
  }
  assert.deepEqual(
    placementFile.placements.filter(item => item.entityType).map(item => item.entityType),
    ['chest'],
  );
  assert.ok(PROP_IDS.every(asset => placementFile.placements.some(item => item.asset === asset)));
});

test('published houses join the resolved decoration list without changing prop rules', () => {
  assert.deepEqual(HOUSE_IDS, ['cottage', 'townhouse', 'forge', 'herbalist']);
  assert.equal(HOUSE_PLACEMENTS.length, 44);
  assert.equal(ALL_PLACEMENTS.length, PROP_PLACEMENTS.length + HOUSE_PLACEMENTS.length);
  for (const areaId of ['village', 'fen.town', 'peaks.town', 'coast.town', 'dunes.town',
    'frost.town', 'wild.town', 'ash.town', 'veil.town', 'moor.town']) {
    const houses = propPlacementsFor(areaId).filter(item => HOUSE_IDS.includes(item.asset));
    // Clairval has four authored facades; the eight other towns have two.
    const facades = areaId === 'village' ? 4 : 2;
    assert.equal(houses.length, facades * 2, areaId);
    assert.ok(houses.every(item => item.occluder === true), areaId);
    assert.ok(houses.every(item => item.scale === .66), areaId);
    assert.ok(houses.every(item => item.building.width === 8 && item.building.height === 3), areaId);
    assert.equal(new Set(houses.map(item => `${item.building.x},${item.building.y}`)).size, facades, areaId);
  }
  const frame = propFrame('cottage', 'down');
  // The frame's size is the one its own manifest declares; the anchor sits on
  // the bottom centre of that grid, whatever it is.
  assert.ok(frame.width >= 48 && frame.width <= 128);
  assert.ok(frame.height >= 24 && frame.height <= 96);
  assert.equal(frame.rows.length, frame.height);
  assert.ok(frame.rows.every(row => row.length === frame.width));
  assert.equal(frame.anchor.x, frame.width / 2);
  assert.ok(frame.anchor.y >= frame.height - 4 && frame.anchor.y <= frame.height - 1);
  assert.ok(frame.glyphs.every(code => code >= 32 && code <= 126));
});

test('live chest decorations follow the current unlooted entity list only', () => {
  const chest = { id: 'village-chest', type: 'chest', x: 10, y: 12 };
  const stone = { id: 'village-stone', type: 'resource', x: 11, y: 12 };
  const before = propPlacementsFor('village', [chest, stone]);
  const chestProp = before.find(item => item.entityId === chest.id);
  assert.ok(chestProp);
  assert.equal(chestProp.id, 'all-chests-village-chest');
  assert.equal(chestProp.x, 10.5);
  assert.equal(chestProp.y, 12.88);
  assert.equal(before.some(item => item.entityId === stone.id), false);
  assert.equal(propPlacementsFor('village', [stone]).some(item => item.entityId === chest.id), false);
});

test('fixed and entity placements sort by ground anchor with stable tie breaks', () => {
  const chest = { id: 'forest-chest', type: 'chest', x: 20, y: 10 };
  const placements = propPlacementsFor('forest', [chest]);
  for (let index = 1; index < placements.length; index++) {
    const previous = placements[index - 1], current = placements[index];
    assert.ok(
      previous.y < current.y ||
      (previous.y === current.y && previous.x < current.x) ||
      (previous.y === current.y && previous.x === current.x && previous.id <= current.id),
    );
  }
  assert.ok(placements.every(item => item.area === 'forest'));
});

test('ground cover stays sparse, avoids blocked cells and leaves the ship deck bare', () => {
  const ground = placementFile.placements.filter(item => item.id.startsWith('ground-'));
  assert.equal(ground.length, 98);
  assert.equal(new Set(ground.map(item => item.area)).size, 49);
  assert.equal(ground.some(item => item.area === 'coast.keep'), false);
  for (const placement of ground) {
    // The large zone grows its own cover; this plan still describes the old screen.
    const area = screenOf(placement.area);
    const x = Math.floor(placement.x), y = Math.floor(placement.y);
    assert.equal(area.blocked[y][x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
    assert.ok(placement.scale >= .1 && placement.scale <= .17, placement.id);
  }
  // The optional prelude ridge dresses itself without the v2 placement plan.
  for (const area of Object.values(places).filter(item => item.id !== 'coast.keep' && item.id !== 'prelude' && !farLand(item.id) && !item.lair && !item.interior && !item.id.startsWith('rift-'))) {
    assert.equal(ground.filter(item => item.area === area.id).length, 2, area.id);
  }
});

test('town furniture follows workshops, markets and camps on open cells', () => {
  const furniture = placementFile.placements.filter(item => item.id.startsWith('furniture-'));
  assert.equal(furniture.length, 32);
  assert.equal(new Set(furniture.map(item => item.area)).size, 11);
  assert.equal(furniture.filter(item => item.area === 'village').length, 4);
  assert.equal(furniture.filter(item => item.area === 'crossroads').length, 1);
  for (const placement of furniture) {
    const area = screenOf(placement.area);
    const x = Math.floor(placement.x), y = Math.floor(placement.y);
    assert.equal(area.blocked[y][x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
    assert.ok(placement.scale >= .12 && placement.scale <= .15, placement.id);
  }
  for (const region of ['fen', 'peaks', 'coast', 'dunes', 'frost', 'wild', 'ash', 'veil', 'moor']) {
    assert.equal(furniture.filter(item => item.area === `${region}.town`).length, 3, region);
  }
});

test('modular ruins stay on compatible ground and skip the open ship deck', () => {
  const ruins = placementFile.placements.filter(item => item.id.startsWith('ruin-'));
  assert.equal(ruins.length, 58);
  assert.equal(new Set(ruins.map(item => item.area)).size, 29);
  assert.equal(ruins.some(item => item.area === 'coast.keep'), false);
  for (const placement of ruins) {
    const area = screenOf(placement.area);
    const x = Math.floor(placement.x), y = Math.floor(placement.y);
    assert.equal(area.blocked[y][x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
    assert.ok(placement.scale >= .13 && placement.scale <= .29, placement.id);
  }
  for (const region of ['fen', 'peaks', 'coast', 'dunes', 'frost', 'wild', 'ash', 'veil', 'moor']) {
    assert.ok(ruins.some(item => item.area === `${region}.shrine`), region);
    assert.ok(ruins.some(item => item.area === `${region}.crypt`), region);
  }
});

test('bridge modules stay on existing wood, stone or shore surfaces', () => {
  const bridges = placementFile.placements.filter(item => item.id.startsWith('bridge-'));
  assert.equal(bridges.length, 12);
  assert.equal(new Set(bridges.map(item => item.area)).size, 11);
  for (const placement of bridges) {
    const area = screenOf(placement.area);
    const x = Math.floor(placement.x), y = Math.floor(placement.y);
    assert.equal(area.blocked[y][x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
    assert.equal(placement.facing, 'down', placement.id);
    assert.ok(placement.scale >= .27 && placement.scale <= .29, placement.id);
  }
  for (const area of ['village', 'fen.town', 'fen.wild', 'fen.crypt', 'coast.town',
    'coast.wild', 'coast.crypt', 'coast.keep', 'veil.wild', 'veil.shrine', 'crossroads']) {
    assert.ok(bridges.some(item => item.area === area), area);
  }
});

test('biome trees cover the eight wild and shrine stages with coherent variants', () => {
  const trees = placementFile.placements.filter(item => item.id.startsWith('tree-biome-'));
  assert.equal(trees.length, 18);
  assert.equal(new Set(trees.map(item => item.area)).size, 18);
  const expected = {
    fen: 'willow-tree', peaks: 'pine-tree', coast: 'willow-tree', dunes: 'dead-tree',
    frost: 'pine-tree', wild: 'ancient-tree', ash: 'dead-tree', veil: 'ancient-tree',
    moor: 'rock1',
  };
  for (const [region, asset] of Object.entries(expected)) {
    for (const stage of ['wild', 'shrine']) {
      const placement = trees.find(item => item.area === `${region}.${stage}`);
      assert.ok(placement, `${region}.${stage}`);
      assert.equal(placement.asset, asset, `${region}.${stage}`);
      const area = screenOf(placement.area);
      const x = Math.floor(placement.x), y = Math.floor(placement.y);
      assert.equal(area.blocked[y][x], false, placement.id);
      assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
      assert.equal(placement.facing, 'down', placement.id);
      assert.ok(placement.scale >= .4 && placement.scale <= .46, placement.id);
    }
  }
});

test('modular buildings dress town services without entering blocking cells', () => {
  const buildings = placementFile.placements.filter(item => item.id.startsWith('building-'));
  assert.equal(buildings.length, 39);
  assert.equal(new Set(buildings.map(item => item.area)).size, 10);
  assert.equal(buildings.filter(item => item.asset === 'market-awning').length, 10);
  assert.equal(buildings.filter(item => item.asset === 'porch-roof').length, 10);
  assert.equal(buildings.filter(item => item.asset === 'timber-wall').length, 10);
  assert.equal(buildings.filter(item => item.asset === 'town-gate').length, 9);
  for (const placement of buildings) {
    const area = screenOf(placement.area);
    const x = Math.floor(placement.x), y = Math.floor(placement.y);
    assert.equal(area.blocked[y][x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === x && entity.y === y), false, placement.id);
    assert.equal(placement.facing, 'down', placement.id);
    assert.ok(placement.scale >= .22 && placement.scale <= .26, placement.id);
  }
});
