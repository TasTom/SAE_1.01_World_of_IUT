import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localAsciiStaticFrames } from '../src/local-ascii-asset.mjs';
import { WORLD } from '../src/world.mjs';

const webRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const houses = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/houses.json'), 'utf8'));
const placements = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/prop-placement.json'), 'utf8'));
const candidates = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-placement-candidates.json'), 'utf8'));
const housePlacements = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-placement.json'), 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const directions = ['down', 'right', 'up', 'left'];

test('complete houses are published with traceable sources and proposed footprints', async () => {
  assert.equal(houses.schemaVersion, 1);
  assert.equal(houses.status, 'published-local');
  assert.deepEqual(Object.keys(houses.assets), ['cottage', 'townhouse', 'forge', 'herbalist']);
  assert.deepEqual(Object.values(houses.assets).map(house => house.footprint.width), [3, 3, 3, 3]);
  assert.deepEqual(Object.values(houses.assets).map(house => house.footprint.height), [3, 3, 3, 3]);
  assert.ok(Object.values(houses.assets).every(house => house.placementStatus === 'activated-in-game-2026-11-04'));
  assert.equal(placements.placements.some(item => ['cottage', 'townhouse', 'forge', 'herbalist'].includes(item.asset)), false);
  const license = await readFile(resolve(webRoot, 'assets/real-assets/vaeloria-houses/LICENSE.txt'), 'utf8');
  assert.match(license, /CC0 1\.0/);
  for (const [id, house] of Object.entries(houses.assets)) {
    const source = await readFile(resolve(webRoot, house.source));
    assert.equal(hash(source), house.sourceSha256, id);
    const report = JSON.parse(await readFile(resolve(webRoot, house.renderDir, 'report.json'), 'utf8'));
    assert.deepEqual(report.frameSize, [640, 640], id);
    assert.equal(report.outputs.length, 4, id);
    assert.equal(report.camera.materialEmission, .03, id);
    const manifest = JSON.parse(await readFile(resolve(webRoot, house.asciiManifest), 'utf8'));
    // A house model is narrower than the four-tile facade it stands for, so
    // its grid follows the width the painter gives it rather than the model's
    // own: a cottage is not drawn with half the marks per cell of the lawn.
    const width = manifest.settings.width, height = manifest.settings.height;
    assert.ok(width >= 48 && width <= 128, id);
    assert.ok(height >= 24 && height <= 96, id);
    assert.deepEqual(manifest.frames.map(frame => [frame.width, frame.height]),
      manifest.frames.map(() => [width, height]), id);
    assert.deepEqual(manifest.frames.map(frame => frame.name).sort(),
      directions.map(direction => `${direction}.png`).sort(), id);
    const frames = localAsciiStaticFrames(manifest);
    assert.deepEqual(Object.keys(frames), directions, id);
    assert.ok(Object.values(frames).every(frame => frame.glyphs.every(code => code >= 32 && code <= 126)), id);
    assert.ok(house.footprint.entrance.x >= 0 && house.footprint.entrance.x < house.footprint.width, id);
    assert.ok(house.footprint.entrance.y >= 0 && house.footprint.entrance.y <= house.footprint.height, id);
  }
});

test('house review generator keeps raster sources separate from published game data', async () => {
  const source = await readFile(resolve(webRoot, 'tools/lowpoly/build_house_review.mjs'), 'utf8');
  assert.match(source, /preview-only/);
  assert.match(source, /pending-collision-review/);
  assert.match(source, /localAsciiStaticFrames/);
  assert.match(source, /house\.footprint\.width/);
});

test('published houses cover each audited facade with two blocked 4x3 halves and walkable doors', () => {
  assert.equal(housePlacements.schemaVersion, 1);
  assert.equal(housePlacements.status, 'published-local');
  assert.deepEqual(
    [housePlacements.facadeWidth, housePlacements.facadeHeight, housePlacements.halfWidth],
    [8, 3, 4],
  );
  assert.equal(housePlacements.scale, .66);
  assert.equal(housePlacements.placements.length, 44);
  assert.equal(new Set(housePlacements.placements.map(item => item.id)).size, 44);
  assert.equal(new Set(housePlacements.placements.map(item => item.area)).size, 10);
  const candidateById = new Map(candidates.candidates.map(item => [item.id, item]));
  const byCandidate = new Map();
  for (const placement of housePlacements.placements) {
    const candidate = candidateById.get(placement.candidateId);
    const area = WORLD[placement.area];
    assert.ok(candidate, placement.id);
    assert.equal(placement.asset, candidate.house, placement.id);
    assert.equal(placement.area, candidate.area, placement.id);
    assert.deepEqual(placement.building, {
      x: candidate.x, y: candidate.y, width: 8, height: 3,
    }, placement.id);
    assert.equal(placement.footprint.width, 4, placement.id);
    assert.equal(placement.footprint.height, 3, placement.id);
    assert.equal(placement.footprint.y, candidate.y, placement.id);
    assert.equal(placement.footprint.x, candidate.x + (placement.id.endsWith('-right') ? 4 : 0), placement.id);
    assert.deepEqual(placement.footprint.entrance, { x: 2, y: 3 }, placement.id);
    assert.equal(placement.door.x, placement.footprint.x + 2, placement.id);
    assert.equal(placement.door.y, candidate.y + 3, placement.id);
    assert.equal(placement.x, placement.footprint.x + 2, placement.id);
    assert.equal(placement.y, placement.footprint.y + 3 + housePlacements.porchOffset, placement.id);
    assert.equal(placement.scale, .66, placement.id);
    assert.equal(placement.occluder, true, placement.id);
    for (let y = placement.building.y; y < placement.building.y + placement.building.height; y++) {
      for (let x = placement.building.x; x < placement.building.x + placement.building.width; x++) {
        assert.equal(area.blocked[y][x], true, `${placement.id} ${x},${y}`);
      }
    }
    assert.equal(area.blocked[placement.door.y][placement.door.x], false, placement.id);
    assert.equal(area.entities.some(entity => entity.x === placement.door.x && entity.y === placement.door.y), false, placement.id);
    assert.equal(placements.placements.some(item => item.id === placement.id), false, placement.id);
    const pair = byCandidate.get(placement.candidateId) || [];
    pair.push(placement);
    byCandidate.set(placement.candidateId, pair);
  }
  assert.equal(byCandidate.size, candidates.candidates.length);
  for (const [id, pair] of byCandidate) {
    assert.equal(pair.length, 2, id);
    assert.deepEqual(pair.map(item => item.footprint.x).sort((a, b) => a - b),
      [candidateById.get(id).x, candidateById.get(id).x + 4], id);
  }
});
