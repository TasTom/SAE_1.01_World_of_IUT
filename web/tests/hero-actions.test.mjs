import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { actionFx, actionPose, closingModel, endingPose } from '../src/gfx/hero-actions.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { heroLook } from '../src/gfx/actors.mjs';
import { StageView } from '../src/gfx/stage-view.mjs';

const drink = { clip: 'drink', fx: 'heal' };
const elements = ['feu', 'eau', 'terre', 'air'];
const lib = await new ModelLibrary().load(async url => {
  const data = await readFile(url);
  return { ok: true, json: () => JSON.parse(data.toString()), arrayBuffer: () => Uint8Array.from(data).buffer };
});
const origin = { x: -2, y: 0, z: 0, yaw: 1.05, scale: 2.55 / lib.get('human').meta.height };

test('The bottle rises upright, rotates about the mouth, empties and is put away', () => {
  const parts = t => actionFx(lib.rig, actionPose(drink, t), origin);
  assert.equal(parts(0).length, 0);
  const vial = parts(.13)[0], sip = parts(.426)[0];
  assert.ok(vial.turn[4] > .99 && sip.turn[4] < 0 && sip.y > vial.y + .72);
  for (const t of [.30, .36, .425, .49]) {
    const lip = parts(t)[2], f = actionPose(drink, t).clipTime * 18;
    const i = (lib.rig.clips.drink[0] + Math.floor(f)) * 9, head = lib.rig.bones.Head;
    const y = head[i + 1] + (head[i + 10] - head[i + 1]) * (f % 1);
    assert.ok(Math.abs(lip.y + lip.turn[4] * .063 - (y * origin.scale + .057)) < .022);
  }
  assert.ok(parts(.78).every(p => p.model !== 'ball' && p.model !== 'tube'));
});

test('Element changes the gesture, not merely its colour, for casts and calls', () => {
  for (const clip of ['cast', 'call']) {
    const poses = elements.map(element => actionPose({ element, clip }, .34));
    assert.equal(new Set(poses.map(p => [p.clip, p.clipTime, p.yaw].join())).size, 4);
    assert.ok(poses[0].dx > .1 && poses[1].yaw < -.6 && poses[2].turn[4] < .9 && poses[3].dy > .2);
    for (const element of elements) {
      const act = { clip, element };
      assert.equal(actionPose(act, 0).rest, 1);
      assert.equal(actionPose(act, .8), null);
      for (let i = 0; i < 80; i++) {
        const pose = actionPose(act, i / 100);
        assert.ok(pose.clipTime >= 0 && pose.clipTime <= 8 / 18 + 1e-8);
        assert.ok(actionFx(lib.rig, pose, origin).every(p => [p.x, p.y, p.z, p.scale].flat().every(Number.isFinite)));
      }
    }
  }
});

test('Physical gestures, guard, neutral spells and future actions are not intercepted', () => {
  for (const clip of ['guard', 'shoot', 'thrust', 'slash', 'smash', 'hurt', 'idle'])
    assert.equal(actionPose({ clip, element: 'feu' }, .25), null);
  assert.equal(actionPose({ clip: 'call', element: null }, .28), null);
  assert.equal(actionPose(drink, -.01), null);
  assert.equal(actionPose(undefined, .2), null);
});

test('A bow remains on the back while the left hand brings the flask up', () => {
  const parts = heroLook(lib, 'traveler', { weapon: 'wild.weapon', rings: [] }).parts;
  const bow = lib.get(parts.at(-1).model).grips.find(g => g.place === 'bow');
  const { drink, shoot, cast, call } = lib.rig.clips;
  for (const [first, n] of [drink, cast, call]) {
    for (let i = first; i < first + n; i++) assert.ok(bow.origins[i][2] < lib.rig.bones.Spine2[i * 9 + 2] - .8);
  }
  assert.ok(bow.origins[shoot[0] + 4][2] > 1);
});

test('Closing poses leave the shared buffers intact and the fallen hero stays down', () => {
  assert.equal(endingPose('victory', -.01), null);
  assert.equal(endingPose('victory', 0).rest, 1);
  const up = endingPose('victory', 1.25), down = endingPose('defeat', 1.25);
  assert.ok(up.turn[4] > .98 && down.turn[4] < .1);
  assert.deepEqual(endingPose('defeat', 9), down);
  for (const part of heroLook(lib, 'traveler', { weapon: 'rustblade', rings: [] }).parts) {
    const base = lib.get(part.model), copy = base.positions.slice();
    const end = lib.get(closingModel(lib, part.model));
    assert.deepEqual(base.positions, copy);
    assert.equal(end.meta.clips.settle[1], 7);
    assert.equal(end.positions.length, end.meta.frames * end.meta.vertices * 3);
    assert.equal(lib.get(closingModel(lib, part.model)), end);
  }
});

test('No end card without motion, a renderer and a live duel', () => {
  for (const options of [{ motion: false }, { motion: true, renderer: null }, { motion: true, renderer: {}, mode: 'bust', figures: { hero: {} } }])
    assert.equal(StageView.prototype.finish.call(options, 'defeat'), false);
});
