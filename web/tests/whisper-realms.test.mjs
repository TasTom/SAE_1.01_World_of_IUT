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
  horizonScene(blank, WORLD['murmure.wild'], terrain, lib);
  return lib.models;
}

test('Whisper landmarks: deterministic, finite meshes within packed Int16 storage', () => {
  const all = loadModels();
  assert.equal(all.size, 11);
  assert.deepEqual(all, loadModels());
  const tags = new Set(Object.values(CLS));
  for (const [name, { meta, positions, colors }] of all.entries()) {
    assert.ok(name.startsWith('whisper:'), name);
    assert.ok([...meta.min, ...meta.max].every(n => Math.abs(n / meta.quantum) < 32767), name + ' overflow');
    assert.ok(meta.vertices > 0 && meta.vertices < 13000 && meta.vertices % 3 === 0, name + ' verts ' + meta.vertices);
    assert.equal(positions.length, meta.vertices * 3);
    assert.equal(colors.length, meta.vertices * 4);
    for (let i = 3; i < colors.length; i += 4) assert.ok(tags.has(colors[i]), name + ' bad tag ' + colors[i]);
  }
});

test('murmure.wild: only owned monuments change; keep rugs, benches, lairs, actors and town intact', () => {
  const area = WORLD['murmure.wild'], lib = library();
  const state = JSON.stringify([area.entities, area.blocked, area.flora]);
  const orig = buildScene(area, lib, { regionTheme: 'murmure' });
  const base = plantScene(orig, area, area.entities, lib);
  const mill = area.flora.find(o => o.model === 'wrappedmill');
  const cradle = area.flora.find(o => o.model === 'cradle');
  const lamp = area.flora.find(o => o.model === 'nightlamp');
  const beforeMill = orig.statics.filter(o => o.propOrigin === mill);
  assert.ok(beforeMill.length > 1);
  const next = horizonScene(base, area, orig.ground, lib);
  assert.equal(next.horizon.zone, 23);
  assert.ok(next.statics.some(o => o.x === mill.x && o.z === mill.z && o.model === 'whisper:wrappedmill'));
  assert.ok(next.statics.some(o => o.x === cradle.x && o.z === cradle.z && o.model === 'whisper:cradle'));
  assert.ok(next.statics.some(o => o.x === lamp.x && o.z === lamp.z && o.model === 'whisper:nightlamp'));
  assert.equal(next.statics.filter(o => o.turning).length, 1);
  assert.equal(next.statics.filter(o => o.orbit).length, 6);
  assert.ok(!next.statics.some(o => o.propOrigin === mill));
  assert.ok(!next.lights.some(o => o.propOrigin === mill));
  assert.deepEqual(orig.statics.filter(o => o.propOrigin === mill), beforeMill);
  // Flat rugs, benches and dungeon doors stay untouched.
  const keep = s => s.statics.filter(o => ['softrug', 'bench', 'lairdoor'].includes(o.propOrigin?.model));
  assert.ok(keep(base).length > 0);
  assert.deepEqual(keep(next), keep(base));
  // Occupied cell protects original prop from replacement.
  const [x, y] = mill.cells[0];
  const reserved = horizonScene(base, area, orig.ground, lib, [{ x, y }]);
  assert.ok(reserved.statics.some(o => o.propOrigin === mill));
  // Idempotent and never touches town.
  assert.equal(horizonScene(next, area, orig.ground, lib), next);
  assert.equal(horizonScene(blank, WORLD['murmure.town'], terrain, lib), blank);
  // Regional air & motes populate around the cradle and nightlamps.
  const air = regionalAir({ ...orig, grove: next }, area, next.statics, cradle, 5, 1, { cloud: 0, rain: 0 }, null);
  assert.equal(air.upper, 23);
  assert.ok(air.sites.length > 0 && air.sites.length <= 8);
  const motes = [];
  airMotes(air, 5, cradle, 14, 14, (mx, my, mz, c, k, g) => motes.push([mx, my, mz, k, g]));
  assert.ok(motes.length > 20);
  assert.equal(JSON.stringify([area.entities, area.blocked, area.flora]), state);
});
