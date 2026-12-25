import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { regionalAir, airMotes } from '../src/gfx/regional-air.mjs';
import { plantScene } from '../src/gfx/vegetation.mjs';

const terrain = { heightAt: () => 0 };
const blank = { statics: [], lights: [] };
const library = () => ({ models: new Map(), get(name) { return this.models.get(name); }, size: () => [1, 1, 1] });

function loadModels() {
  const lib = library();
  horizonScene(blank, WORLD['housse.wild'], terrain, lib);
  return lib.models;
}

test('Keepsake landmarks: deterministic, finite meshes within packed Int16 storage', () => {
  const all = loadModels();
  assert.equal(all.size, 12);
  assert.deepEqual(all, loadModels());
  const tags = new Set(Object.values(CLS));
  for (const [name, { meta, positions, colors }] of all.entries()) {
    assert.ok(name.startsWith('keepsake:'), name);
    assert.ok([...meta.min, ...meta.max].every(n => Number.isFinite(n) && Math.abs(n / meta.quantum) < 32767), name + ' overflow');
    assert.ok(meta.vertices > 0 && meta.vertices < 13000 && meta.vertices % 3 === 0, name + ' verts ' + meta.vertices);
    assert.equal(positions.length, meta.vertices * 3);
    assert.equal(colors.length, meta.vertices * 4);
    for (let i = 3; i < colors.length; i += 4) assert.ok(tags.has(colors[i]), name + ' bad tag ' + colors[i]);
  }
});

test('housse.wild: only owned monuments change; keep lairs, actors and town intact', () => {
  const area = WORLD['housse.wild'], lib = library();
  const state = JSON.stringify([area.entities, area.blocked, area.flora]);
  const orig = buildScene(area, lib, { regionTheme: 'housse' });
  const base = plantScene(orig, area, area.entities, lib);
  const shroud = area.flora.find(o => o.model === 'shroud');
  const belljar = area.flora.find(o => o.model === 'belljar');
  const dress = area.flora.find(o => o.model === 'dressform');
  const post = area.flora.find(o => o.model === 'lanternpost');
  assert.ok(orig.statics.filter(o => o.propOrigin === shroud).length > 1, 'propOrigin missing for shroud');

  const next = horizonScene(base, area, orig.ground, lib);
  assert.equal(next.horizon?.zone, 25);
  assert.equal(next.horizon.bank.length, 4);

  const replaced = ['lanternpost', 'bandstand', 'shroud', 'belljar', 'dresser',
    'dressform', 'longtable', 'jarwall', 'tissuebox', 'shoeshine'];
  const counts = {};
  for (const s of next.statics) {
    if (s.model.startsWith('keepsake:')) counts[s.model] = (counts[s.model] || 0) + 1;
  }
  for (const name of replaced) assert.ok(counts['keepsake:' + name] > 0, `missing keepsake:${name}`);
  assert.equal(counts['keepsake:paperlanterns'], counts['keepsake:lanternpost']);
  assert.equal(counts['keepsake:balllanterns'], counts['keepsake:longtable']);
  assert.ok(next.statics.some(s => s.swayYaw));

  for (const prop of [shroud, belljar, dress, post]) {
    assert.equal(next.statics.some(o => o.propOrigin === prop), false, prop.model);
    assert.equal((next.lights || []).some(l => l.propOrigin === prop), false, prop.model + ' light');
  }
  assert.ok(orig.statics.some(o => o.landscape === 'mouth'));
  assert.ok(next.statics.some(o => o.landscape === 'mouth'));
  assert.equal(JSON.stringify([area.entities, area.blocked, area.flora]), state);

  // Reserved cell blocks replacement cleanly without dropping adjacent props.
  const [rx, ry] = shroud.cells[0];
  const blocked = horizonScene(base, area, orig.ground, lib, [{ id: 'blocker', x: rx, y: ry }]);
  assert.equal(
    blocked.statics.filter(s => s.model === 'keepsake:shroud').length,
    next.statics.filter(s => s.model === 'keepsake:shroud').length - 1,
  );

  // Town stays untouched.
  const townLib = library();
  const town = horizonScene(blank, WORLD['housse.town'], terrain, townLib);
  assert.equal(town, blank);
  assert.equal(townLib.models.size, 0);

  // Regional air and dust motes stay populated and respect the hero safe zone.
  const camera = { x: dress.x, y: 0, z: dress.z + 2 };
  const air = regionalAir({ grove: next, biome: 'meadow' }, area, next.statics, camera, 10.5, 0.2, { rain: 0, cloud: 0 }, {});
  assert.ok(air);
  assert.equal(air.upper, 25);
  assert.ok(air.sites.some(s => Math.abs(s.r - 3.85) < 0.01));
  const motes = [];
  airMotes(air, 10.5, camera, 14, 10, (x, y, z, color, cls, power) => motes.push({ x, y, z, color, cls, power }));
  assert.ok(motes.length > 20);
  for (const m of motes) assert.ok(Math.hypot(m.x - camera.x, m.z - camera.z) >= 1.4, 'mote invaded hero safe zone');
});
