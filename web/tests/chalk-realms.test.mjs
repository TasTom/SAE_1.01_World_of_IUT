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
  horizonScene(blank, WORLD['craie.wild'], terrain, lib);
  return lib.models;
}

test('Chalk landmarks: deterministic, finite meshes within packed Int16 storage', () => {
  const all = loadModels();
  assert.equal(all.size, 7);
  assert.deepEqual(all, loadModels());
  const tags = new Set(Object.values(CLS));
  for (const [name, { meta, positions, colors }] of all.entries()) {
    assert.ok(name.startsWith('chalk:'), name);
    assert.ok([...meta.min, ...meta.max].every(n => Number.isFinite(n) && Math.abs(n / meta.quantum) < 32767), name + ' overflow');
    assert.ok(meta.vertices > 0 && meta.vertices < 13000 && meta.vertices % 3 === 0, name + ' verts ' + meta.vertices);
    assert.equal(positions.length, meta.vertices * 3);
    assert.equal(colors.length, meta.vertices * 4);
    for (let i = 3; i < colors.length; i += 4) assert.ok(tags.has(colors[i]), name + ' bad tag ' + colors[i]);
  }
});

test('craie.wild: only owned monuments change; keep lairs, actors and town intact', () => {
  const area = WORLD['craie.wild'], lib = library();
  const state = JSON.stringify([area.entities, area.blocked, area.flora]);
  const orig = buildScene(area, lib, { regionTheme: 'craie' });
  const base = plantScene(orig, area, area.entities, lib);
  const tallyslate = area.flora.find(o => o.model === 'tallyslate');
  const stainedsheets = area.flora.find(o => o.model === 'stainedsheets');
  const stainedtable = area.flora.find(o => o.model === 'stainedtable');
  const oldsnowman = area.flora.find(o => o.model === 'oldsnowman');
  assert.ok(orig.statics.filter(o => o.propOrigin === tallyslate).length > 1, 'propOrigin missing for tallyslate');

  const next = horizonScene(base, area, orig.ground, lib);
  assert.equal(next.horizon?.zone, 31);
  assert.equal(next.horizon.bank.length, 4);

  const replaced = ['tallyslate', 'oldsnowman', 'posterwall', 'stainedsheets', 'stainedtable', 'footstone'];
  const counts = {};
  for (const s of next.statics) {
    if (s.model.startsWith('chalk:')) counts[s.model] = (counts[s.model] || 0) + 1;
  }
  for (const name of replaced) assert.ok(counts['chalk:' + name] > 0, `missing chalk:${name}`);
  assert.equal(counts['chalk:stainedcloth'], counts['chalk:stainedsheets']);
  assert.ok(next.statics.some(s => s.swayYaw));

  for (const prop of [tallyslate, stainedsheets, stainedtable, oldsnowman]) {
    assert.equal(next.statics.some(o => o.propOrigin === prop), false, prop.model);
    assert.equal((next.lights || []).some(l => l.propOrigin === prop), false, prop.model + ' light');
  }
  assert.ok(orig.statics.some(o => o.landscape === 'mouth'));
  assert.ok(next.statics.some(o => o.landscape === 'mouth'));
  assert.equal(JSON.stringify([area.entities, area.blocked, area.flora]), state);

  // Reserved cell blocks replacement cleanly without dropping adjacent props.
  const [rx, ry] = tallyslate.cells[0];
  const blocked = horizonScene(base, area, orig.ground, lib, [{ id: 'blocker', x: rx, y: ry }]);
  assert.equal(
    blocked.statics.filter(s => s.model === 'chalk:tallyslate').length,
    next.statics.filter(s => s.model === 'chalk:tallyslate').length - 1,
  );

  // Town stays untouched inside horizonScene.
  const townLib = library();
  const town = horizonScene(blank, WORLD['craie.town'], terrain, townLib);
  assert.equal(town, blank);
  assert.equal(townLib.models.size, 0);

  // Regional air and chalk dust motes stay populated and respect the hero safe zone.
  const camera = { x: tallyslate.x, y: 0, z: tallyslate.z + 2 };
  const air = regionalAir({ grove: next, biome: 'meadow' }, area, next.statics, camera, 10.5, 0.2, { rain: 0, cloud: 0 }, {});
  assert.ok(air);
  assert.equal(air.upper, 31);
  assert.ok(air.sites.some(s => Math.abs(s.r - 4.35) < 0.01));
  const motes = [];
  airMotes(air, 10.5, camera, 14, 10, (x, y, z, color, cls, power) => motes.push({ x, y, z, color, cls, power }));
  assert.ok(motes.length > 20);
  for (const m of motes) assert.ok(Math.hypot(m.x - camera.x, m.z - camera.z) >= 1.4, 'mote invaded hero safe zone');
});
