import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLD } from '../src/world.mjs';

const webRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const audit = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-activation-audit.json'), 'utf8'));
const activation = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-activation.json'), 'utf8'));
const placements = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/prop-placement.json'), 'utf8'));
const housePlacements = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-placement.json'), 'utf8'));
const candidateIds = new Set(audit.candidates.map(candidate => candidate.id));

test('the historical audit confirms every house candidate is collision-neutral', () => {
  assert.equal(audit.schemaVersion, 1);
  assert.equal(audit.status, 'audit-pending-manual-approval');
  assert.deepEqual(audit.summary, {
    candidates: 22,
    collisionNeutral: 22,
    needsReview: 0,
    saveMigrationRequired: 0,
  });
  assert.equal(audit.candidates.length, 22);
  for (const candidate of audit.candidates) {
    const area = WORLD[candidate.area];
    assert.equal(candidate.newlyBlockedCells.length, 0, candidate.id);
    assert.equal(candidate.existingEntityConflicts.length, 0, candidate.id);
    assert.equal(candidate.incomingPortalConflicts.length, 0, candidate.id);
    assert.equal(candidate.doorBlocked, false, candidate.id);
    assert.equal(candidate.collisionNeutral, true, candidate.id);
    assert.equal(candidate.saveMigrationRequired, false, candidate.id);
    assert.equal(candidate.status, 'collision-neutral-pending-activation', candidate.id);
    assert.equal(area.blocked[candidate.door.y][candidate.door.x], false, candidate.id);
    assert.equal(placements.placements.some(item => item.id === candidate.id), false, candidate.id);
  }
});

test('activation publishes a pair of house visuals for exactly the audited facades', () => {
  assert.equal(activation.schemaVersion, 1);
  assert.equal(activation.status, 'activated-by-user-2026-11-04');
  assert.equal(activation.saveMigrationRequired, false);
  assert.deepEqual(activation.counts, { candidates: 22, activated: 44, housesPerFacade: 2 });
  assert.equal(housePlacements.status, 'published-local');
  assert.equal(housePlacements.placements.length, 44);
  const byCandidate = new Map();
  for (const placement of housePlacements.placements) {
    assert.ok(candidateIds.has(placement.candidateId), placement.id);
    const pair = byCandidate.get(placement.candidateId) || [];
    pair.push(placement);
    byCandidate.set(placement.candidateId, pair);
  }
  assert.equal(byCandidate.size, audit.candidates.length);
  for (const candidate of audit.candidates) {
    const pair = byCandidate.get(candidate.id);
    assert.ok(pair, candidate.id);
    assert.equal(pair.length, 2, candidate.id);
    assert.deepEqual(pair.map(item => item.id).sort(), [
      `${candidate.id}-left`, `${candidate.id}-right`,
    ], candidate.id);
    for (const placement of pair) {
      assert.equal(placement.area, candidate.area, placement.id);
      assert.equal(placement.asset, candidate.house, placement.id);
      assert.deepEqual(placement.building, {
        x: candidate.origin.x, y: candidate.origin.y, width: 8, height: 3,
      }, placement.id);
      assert.equal(placement.footprint.y, candidate.origin.y, placement.id);
      assert.equal(placement.footprint.height, 3, placement.id);
      assert.equal(placement.footprint.width, 4, placement.id);
      assert.deepEqual(placement.footprint.entrance, { x: 2, y: 3 }, placement.id);
      assert.equal(placement.door.y, candidate.origin.y + 3, placement.id);
      assert.equal(placement.door.x, placement.footprint.x + 2, placement.id);
      assert.equal(placements.placements.some(item => item.id === placement.id), false, placement.id);
    }
  }
  assert.match(activation.visualPolicy, /two 4x3 house sprites/);
});

test('the activation audit never claims to publish a prefab by itself', async () => {
  const source = await readFile(resolve(webRoot, 'tools/lowpoly/evaluate_house_activation.mjs'), 'utf8');
  assert.match(source, /audit-pending-manual-approval/);
  assert.match(source, /collision-neutral-pending-activation/);
  assert.match(source, /saveMigrationRequired/);
  assert.match(source, /never edits the game/);
});
