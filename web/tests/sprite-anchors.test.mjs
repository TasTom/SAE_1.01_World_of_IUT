import test from 'node:test';
import assert from 'node:assert/strict';
import { alignSpriteFrames } from '../src/sprite-anchors.mjs';

test('one common grounding point keeps a moving actor stable without mutating original frames', () => {
  const frames = [23, 25, 24].map(y => ({ width: 80, height: 27, anchor: { x: 37, y } }));
  const result = alignSpriteFrames(frames);
  assert.deepEqual(result.map(frame => frame.anchor), [
    { x: 40, y: 25 }, { x: 40, y: 25 }, { x: 40, y: 25 },
  ]);
  assert.deepEqual(frames.map(frame => frame.anchor), [
    { x: 37, y: 23 }, { x: 37, y: 25 }, { x: 37, y: 24 },
  ]);
});

test('invalid or inconsistent frames cannot silently acquire an anchor', () => {
  assert.throws(() => alignSpriteFrames([]), /Aucune/);
  assert.throws(() => alignSpriteFrames([{ width: 80, height: 27, anchor: { y: 27 } }]), /incoherents/);
  assert.throws(() => alignSpriteFrames([{ width: 80, height: 27, anchor: { y: 20 } },
    { width: 60, height: 27, anchor: { y: 20 } }]), /incoherents/);
});
