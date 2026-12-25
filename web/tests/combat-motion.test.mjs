import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ARM_OF, familyOf } from '../src/elements.mjs';
import { attackPose, recoil, weaponBlow, weaponFx } from '../src/gfx/combat-motion.mjs';
import { FX_LANDS } from '../src/gfx/spell-fx.mjs';

const hero = { x: -2.1675, z: 0, tall: 2.55 };
const wolf = { x: 2.1145, z: 0, tall: 1.5, ahead: 1.4145 };
const impact = FX_LANDS.slash;
const pose = (clip, t) => attackPose(clip, t, hero, wolf);

test('Every weapon uses a baked nine-pose swing, never a spell or a defensive action', async () => {
  const rig = JSON.parse(await readFile(new URL('../assets/models/rig.json', import.meta.url), 'utf8'));
  for (const id of Object.keys(ARM_OF)) {
    const { clip } = familyOf(id);
    assert.ok(weaponBlow({ clip, fx: 'slash' }), id);
    assert.deepEqual(rig.clips[clip].slice(1), [9, 18]);
    assert.ok(!weaponBlow({ clip, fx: 'wave' }));
  }
  for (const clip of ['guard', 'drink', 'cast', 'call', 'strike']) assert.ok(!weaponBlow({ clip, fx: 'slash' }));
  assert.ok(!weaponBlow(null));
});

test('A swing blends from the breathing pose, plays forwards and settles before the reply', () => {
  for (const clip of ['slash', 'smash', 'thrust', 'shoot']) {
    assert.equal(pose(clip, -.01), null);
    assert.equal(pose(clip, 0).rest, 1);
    let last = pose(clip, 0);
    for (let ms = 1; ms <= 800; ms++) {
      const p = pose(clip, ms / 1000);
      if (!p) break;
      assert.ok(p.clipTime >= last.clipTime && p.clipTime <= 8 / 18);
      assert.ok(p.rest >= 0 && p.rest <= 1);
      assert.ok(Math.abs(p.dx - last.dx) < .03);
      last = p;
    }
    assert.ok(last.rest > .999 && Math.abs(last.dx) < .001);
    assert.equal(pose(clip, .8), null);
  }
});

test('Melee loads backwards, reaches the contact pose on the damage beat and holds briefly', () => {
  for (const clip of ['slash', 'smash', 'thrust']) {
    const hit = pose(clip, impact);
    assert.ok(pose(clip, .12).dx < 0 && hit.dx > 0);
    assert.equal(hit.clipTime, 5 / 18);
    assert.deepEqual(pose(clip, impact + .02), hit);
    assert.equal(hit.rest, 0);
    const other = attackPose(clip, impact, hero, { ...wolf, z: -.75, tall: 3 });
    assert.equal(other.dz, -.75);
    assert.ok(hit.turn[5] > other.turn[5]);
  }
  assert.ok(pose('smash', .35).clipTime < pose('slash', .35).clipTime);
  assert.ok(pose('thrust', impact).dx < pose('slash', impact).dx);
});

test('A planted archer sends a visible arrow towards the marked foe before damage', () => {
  const fx = t => weaponFx({ clip: 'shoot' }, t, hero, wolf);
  for (let ms = 0; ms < 590; ms++) {
    const p = pose('shoot', ms / 1000);
    assert.equal(p.dx, 0); assert.equal(p.dz, 0);
  }
  assert.equal(fx(.07).parts.length, 0);
  const raised = fx(.09).parts[0], drawn = fx(.18).parts[0];
  assert.ok(raised.x > drawn.x && drawn.x < fx(.20).parts[0].x);
  assert.equal(drawn.scale[0], fx(.27).parts[0].scale[0]);
  assert.ok(Math.abs(drawn.x - .5 * drawn.scale[0] * drawn.turn[0] - hero.x) < .03);
  assert.ok(fx(.20).parts[0].x < fx(.27).parts[0].x);
  assert.equal(fx(.29).light, null);
  assert.ok(fx(impact).light);
  assert.equal(fx(.52).parts.length, 0);
});

test('Repeated arrows keep the same shaft, plane and draw, without moving the next impact', () => {
  const parts = t => weaponFx({ clip: 'shoot', hits: 2 }, t, hero, wolf).parts;
  const arrows = t => parts(t).filter(p => p.scale[0] > 1);
  const first = arrows(.18), second = arrows(.32);
  assert.equal(first.length, 1);
  assert.equal(second.length, 1);
  assert.equal(first[0].z, second[0].z);
  assert.ok(Math.abs(first[0].x - second[0].x) < 1e-6);
  assert.equal(arrows(.441).length, 0);
});

test('Impact strokes are deterministic, keep repeated hits and die before the reply', () => {
  for (const clip of ['slash', 'smash', 'thrust', 'shoot']) {
    const fx = t => weaponFx({ clip, hits: 4, element: 'eau' }, t, hero, wolf);
    assert.deepEqual(fx(.33), fx(.33));
    for (let i = 0; i < 4; i++) assert.ok(fx(impact + .105 * i + .001).light);
    assert.deepEqual(fx(.8), { parts: [], light: null });
    assert.equal(recoil(0, clip), 0);
    assert.ok(recoil(.06, clip) > recoil(.23, clip));
    assert.equal(recoil(.33, clip), 0);
  }
  assert.ok(recoil(.06, 'smash') > recoil(.06, 'slash'));
});
