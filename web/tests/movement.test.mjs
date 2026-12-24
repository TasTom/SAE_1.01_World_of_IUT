import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECTION_VECTORS, WALK_FRAME_MS, directionFromKeys, easeInOut, facingFor, strideForStep, walkPoseForPhase } from '../src/movement.mjs';

test('two held direction keys combine into one diagonal step', () => {
  assert.equal(directionFromKeys(['z']), 'up');
  assert.equal(directionFromKeys(['q', 'z']), 'up-left');
  assert.equal(directionFromKeys(['z', 'd']), 'up-right');
  assert.equal(directionFromKeys(['s', 'a']), 'down-left');
  assert.equal(directionFromKeys(['arrowdown', 'arrowright']), 'down-right');
  assert.equal(directionFromKeys(['z', 'w']), 'up');
  assert.equal(directionFromKeys(['z', 's']), null);
  assert.equal(directionFromKeys(['q', 'd']), null);
  assert.equal(directionFromKeys([]), null);
  assert.equal(directionFromKeys(['unknown']), null);
});

test('the eight grid vectors move by one tile and keep a cardinal sprite facing', () => {
  for (const [name, vector] of Object.entries(DIRECTION_VECTORS)) {
    assert.equal(vector.length, 2, name);
    assert.equal(Math.max(Math.abs(vector[0]), Math.abs(vector[1])), 1, name);
  }
  assert.equal(facingFor('up-left'), 'left');
  assert.equal(facingFor('down-right'), 'right');
  assert.equal(facingFor('up'), 'up');
  assert.equal(facingFor('down'), 'down');
  assert.equal(facingFor('nowhere'), null);
  assert.equal(facingFor(null), null);
});

test('tile steps ease in and out while walk poses alternate with progress', () => {
  assert.equal(easeInOut(0), 0);
  assert.equal(easeInOut(1), 1);
  assert.equal(easeInOut(0.5), 0.5);
  assert.ok(easeInOut(0.25) < 0.25);
  assert.ok(easeInOut(0.75) > 0.75);
  assert.equal(strideForStep(0), 1);
  assert.equal(strideForStep(0.25), 1);
  assert.equal(strideForStep(0.5), 2);
  assert.equal(strideForStep(0.99), 2);
  assert.equal(strideForStep(1), 1);
});

test('the continuous gait alternates both contact poses without a mid-walk rest', () => {
  assert.equal(walkPoseForPhase(0), 1);
  assert.equal(walkPoseForPhase(WALK_FRAME_MS - 1), 1);
  assert.equal(walkPoseForPhase(WALK_FRAME_MS), 2);
  assert.equal(walkPoseForPhase(WALK_FRAME_MS * 2), 1);
  assert.equal(walkPoseForPhase(WALK_FRAME_MS * 3), 2);
  assert.equal(walkPoseForPhase(WALK_FRAME_MS * 4), 1);
  assert.deepEqual([-1, NaN, Infinity].map(value => walkPoseForPhase(value)), [1, 1, 1]);
});

test('a real eight-frame walk uses its full cycle without ever selecting the idle frame', () => {
  const poses = [0, 49.9, 50, 100, 150, 200, 250, 300, 350, 400]
    .map(value => walkPoseForPhase(value, 9));
  assert.deepEqual(poses, [1, 1, 2, 3, 4, 5, 6, 7, 8, 1]);
});
