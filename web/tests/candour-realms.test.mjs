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
  horizonScene(blank, WORLD['franc.wild'], terrain, lib);
  return lib.models;
}

test('Candour landmarks: deterministic, finite meshes within packed Int16 storage', () => {
  const all = loadModels();
  assert.equal(all.size, 7);
  assert.deepEqual(all, loadModels());
  const tags = new Set(Object.values(CLS));
  for (const [name, { meta, positions, colors }] of all.entries()) {
    assert.ok(name.startsWith('candour:'), name);
    assert.ok([...meta.min, ...meta.max].every(n => Number.isFinite(n) && Math.abs(n / meta.quantum) < 32767), name + ' overflow');
    assert.ok(meta.vertices > 0 && meta.vertices < 13000 && meta.vertices % 3 === 0, name + ' verts ' + meta.vertices);
    assert.equal(positions.length, meta.vertices * 3);
    assert.equal(colors.length, meta.vertices * 4);
    for (let i = 3; i < colors.length; i += 4) assert.ok(tags.has(colors[i]), name + ' bad tag ' + colors[i]);
  }
});

test('franc.wild: only owned monuments change; keep lairs, actors and town intact', () => {
  const area = WORLD['franc.wild'], lib = library();
  const state = JSON.stringify([area.entities, area.blocked, area.flora]);
  const orig = buildScene(area, lib, { regionTheme: 'franc' });
  const base = plantScene(orig, area, area.entities, lib);
  const applestall = area.flora.find(o => o.model === 'applestall');
  const noticeboard = area.flora.find(o => o.model === 'noticeboard');
  const mirrorstand = area.flora.find(o => o.model === 'mirrorstand');
  const veiledmirror = area.flora.find(o => o.model === 'veiledmirror');
  assert.ok(orig.statics.filter(o => o.propOrigin === mirrorstand).length > 1, 'propOrigin missing for mirrorstand');

  const next = horizonScene(base, area, orig.ground, lib);
  assert.equal(next.horizon?.zone, 32);
  assert.equal(next.horizon.bank.length, 4);

  const replaced = ['applestall', 'noticeboard', 'mirrorstand', 'veiledmirror', 'cuthedge', 'plainbench'];
  const counts = {};
  for (const s of next.statics) {
    if (s.model.startsWith('candour:')) counts[s.model] = (counts[s.model] || 0) + 1;
  }
  for (const name of replaced) assert.ok(counts['candour:' + name] > 0, `missing candour:${name}`);
  assert.equal(counts['candour:noteflutter'], counts['candour:noticeboard']);
  assert.ok(next.statics.some(s => s.swayYaw));

  for (const prop of [applestall, noticeboard, mirrorstand, veiledmirror]) {
    assert.equal(next.statics.some(o => o.propOrigin === prop), false, prop.model);
    assert.equal((next.lights || []).some(l => l.propOrigin === prop), false, prop.model + ' light');
  }
  assert.ok(orig.statics.some(o => o.landscape === 'mouth'));
  assert.ok(next.statics.some(o => o.landscape === 'mouth'));
  assert.equal(JSON.stringify([area.entities, area.blocked, area.flora]), state);

  // Reserved cell blocks replacement cleanly without dropping adjacent props.
  const [rx, ry] = mirrorstand.cells[0];
  const blocked = horizonScene(base, area, orig.ground, lib, [{ id: 'blocker', x: rx, y: ry }]);
  assert.equal(
    blocked.statics.filter(s => s.model === 'candour:mirrorstand').length,
    next.statics.filter(s => s.model === 'candour:mirrorstand').length - 1,
  );

  // Town and hamlet stay untouched inside horizonScene.
  const townLib = library();
  assert.equal(horizonScene(blank, WORLD['franc.town'], terrain, townLib), blank);
  assert.equal(horizonScene(blank, WORLD['franc.hamlet'], terrain, townLib), blank);
  assert.equal(townLib.models.size, 0);

  // Regional air and sunlit mirror motes stay populated and respect the hero safe zone.
  const camera = { x: mirrorstand.x, y: 0, z: mirrorstand.z + 2 };
  const air = regionalAir({ grove: next, biome: 'meadow' }, area, next.statics, camera, 10.5, 0.2, { rain: 0, cloud: 0 }, {});
  assert.ok(air);
  assert.equal(air.upper, 32);
  assert.ok(air.sites.some(s => Math.abs(s.r - 4.1) < 0.01));
  const motes = [];
  airMotes(air, 10.5, camera, 14, 10, (x, y, z, color, cls, power) => motes.push({ x, y, z, color, cls, power }));
  assert.ok(motes.length > 20);
  for (const m of motes) assert.ok(Math.hypot(m.x - camera.x, m.z - camera.z) >= 1.4, 'mote invaded hero safe zone');
});
