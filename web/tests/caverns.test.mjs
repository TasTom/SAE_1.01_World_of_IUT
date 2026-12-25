import test from 'node:test';
import assert from 'node:assert/strict';
import { caveWall } from '../src/gfx/caverns.mjs';
import { buildScene, hash, noise } from '../src/gfx/world-scene.mjs';
import { WORLD, REGION_BY_ID, expeditionFloor } from '../src/world.mjs';

function stretch(region, open) {
  const items = [], lights = [];
  const place = (model, x, z, options) => {
    const item = { model, x, z, ...options };
    items.push(item);
    return item;
  };
  const wall = caveWall({ area: { region }, place, lights, open, hash, noise,
    salt: 93, palette: { rock: [130, 120, 110], crystal: [255, 165, 90] } });
  for (let i = 1; i <= 50; i++) wall(i, 4);
  return { items, lights };
}

test('A rim in front of a path stays low, even between two open paths', () => {
  for (const both of [true, false]) {
    const { items, lights } = stretch('bone', (_, z) => z === 3 || (both && z === 5));
    assert.equal(lights.length, 0);
    assert.ok(items.length >= 50);
    assert.ok(items.every(p => p.flat && p.y + p.scale[1] < 0.46));
  }
});

test('Reliefs match each region and do not jump when rebuilding the scene', () => {
  const back = (_, z) => z === 5;
  for (const [region, model] of Object.entries({ reef: 'coral', bone: 'rib', wild: 'rib', spore: 'cap' })) {
    const view = stretch(region, back);
    assert.ok(view.items.some(p => p.model === model), region);
    assert.ok(view.lights.length > 0 && view.lights.length <= 13);
    assert.deepEqual(view, stretch(region, back));
  }
});

const library = { size: () => [1, 1, 1] };
test('The seven lairs and a generated floor retain collisions and entity data', () => {
  const maps = Object.values(WORLD).filter(area => area.walls === 'rock');
  assert.ok(maps.length >= 7);
  maps.push(expeditionFloor({ region: 'fen', seed: 42, run: 3 }, 1));
  for (const area of maps) {
    const snapshot = () => JSON.stringify([area.blocked, area.entities]);
    const before = snapshot();
    const scene = buildScene(area, library, { entities: area.entities, regionTheme: REGION_BY_ID[area.region].theme });
    assert.equal(snapshot(), before, area.id);
    assert.ok(scene.statics.every(p => [p.x, p.y, p.z, ...p.scale].every(Number.isFinite)), area.id);
    assert.ok(scene.lights.every(l => [l.x, l.y, l.z, l.radius, ...l.color].every(Number.isFinite)), area.id);
  }
});

test('Clairval: the four bridge lights stay on the railings, not on the deck', () => {
  const area = WORLD.village;
  const { lights } = buildScene(area, library, { entities: area.entities });
  const lamps = lights.filter(l => l.x >= 53 && l.x < 61 && l.z >= 12 && l.z < 17);
  assert.equal(lamps.length, 4);
  for (const l of lamps) assert.equal(area.blocked[Math.floor(l.z)][Math.floor(l.x)], true);
  for (let z = 13; z < 16; z++) assert.ok(area.blocked[z].slice(52, 60).every(v => !v));
});
