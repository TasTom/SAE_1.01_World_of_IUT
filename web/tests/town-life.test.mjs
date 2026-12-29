import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { isLivingTown, buildTownLanes, townHasSwallows, townCastFor, ensureTownLifeModels } from '../src/gfx/town-life.mjs';
import { lanePose } from '../src/clairval-districts.mjs';

const HAZARDS = new Set(['water', 'waterdeep', 'lava', 'void']);

test('Clairval keeps its dedicated lanes while outdoor towns & hamlets qualify for living ambience', () => {
  assert.equal(isLivingTown(WORLD.village), false, 'Clairval should stay on its dedicated LANES');
  assert.equal(isLivingTown(WORLD['in-village-auberge']), false, 'interiors must never get street lanes');
  const towns = Object.values(WORLD).filter(isLivingTown);
  assert.ok(towns.length >= 40, `expected >= 40 outdoor towns/hamlets, got ${towns.length}`);
  assert.equal(townHasSwallows(WORLD['coast.town']), true);
  assert.equal(townHasSwallows(WORLD['ash.town']), false);
  assert.equal(townHasSwallows(WORLD['frost.town']), false);
  assert.ok(townCastFor(WORLD['gold.town']).includes('hen'));
  assert.ok(!townCastFor(WORLD['ash.town']).includes('hen'));
});

test('every surveyed lane across all outdoor towns & hamlets stays strictly on walkable non-hazard tiles', () => {
  const towns = Object.values(WORLD).filter(isLivingTown);
  const keyTowns = ['fen.town', 'peaks.town', 'coast.town', 'dunes.town', 'frost.town', 'wild.town', 'ash.town', 'gold.town', 'feast.town', 'quilt.town', 'appel.town'];
  for (const area of towns) {
    const a = buildTownLanes(area, area.entities);
    const b = buildTownLanes(area, area.entities);
    assert.deepEqual(a, b, `lanes for ${area.id} must be deterministic`);
    if (keyTowns.includes(area.id)) {
      assert.ok(a.length >= 2, `major town ${area.id} should have >= 2 ambient lanes, got ${a.length}`);
    }
    for (const lane of a) {
      const dx = Math.sign(lane.u - lane.x), dy = Math.sign(lane.v - lane.y);
      assert.ok((dx === 0) !== (dy === 0), `${area.id} lane must be straight horizontal or vertical`);
      const steps = Math.max(Math.abs(lane.u - lane.x), Math.abs(lane.v - lane.y));
      for (let s = 0; s <= steps; s++) {
        const x = lane.x + dx * s, y = lane.y + dy * s;
        assert.equal(area.blocked[y]?.[x], false, `${area.id} lane crosses blocked tile (${x},${y})`);
        assert.ok(!HAZARDS.has(area.colors[y]?.[x]), `${area.id} lane crosses hazard tile (${x},${y})`);
      }
      // Verify lanePose produces finite coordinates along the path
      const pose = lanePose(lane, 12.5);
      assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.z) && Number.isFinite(pose.yaw));
    }
  }
});

test('ensureTownLifeModels registers farm animal and swallow meshes lazily', () => {
  const models = new Map();
  const lib = { models, get: k => models.get(k) };
  ensureTownLifeModels(lib);
  for (const key of ['wild:dog', 'wild:cat', 'wild:horse', 'wild:hen', 'town:swallow', 'town:wing']) {
    assert.ok(models.has(key), `missing registered model ${key}`);
  }
});
