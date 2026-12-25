import test from 'node:test';
import assert from 'node:assert/strict';
import { approach, defenceFx, defencePose, defenceTrack, receive } from '../src/gfx/defence-motion.mjs';
import { FX_LANDS } from '../src/gfx/spell-fx.mjs';

const guard = { clip: 'guard', fx: 'shield' };
const parry = { ...guard, parry: true };
const bite = { fx: 'slash', dealt: 4 };
const seat = { x: -2.1675, z: 0 };
const hit = .8 + FX_LANDS.slash;
function turn(action, one = bite) {
  const track = defenceTrack(action, 0);
  receive(track, one, hit);
  return track;
}

test('Guard rises from idle and lasts through the bite, not just the first half second', () => {
  const track = turn(guard);
  assert.equal(defencePose(track, -.01), null);
  assert.equal(defencePose(track, 0).rest, 1);
  for (const t of [.3, .5, .8, hit, hit + .12]) {
    const p = defencePose(track, t);
    assert.equal(p.clip, 'guard');
    assert.equal(p.brace, 1);
    assert.equal(p.rest, 0);
    assert.ok(p.clipTime >= 2 / 18 && p.clipTime <= 6 / 18);
  }
  assert.ok(defencePose(track, hit + .469).rest > .999);
  assert.equal(defencePose(track, hit + .48), null);
});

test('Parry yields briefly then pushes out; ordinary guard only absorbs', () => {
  const block = turn(guard), counter = turn(parry);
  assert.ok(defencePose(counter, hit + .055).dx < 0);
  assert.ok(defencePose(counter, hit + .18).dx > defencePose(block, hit + .18).dx + .1);
  const pose = defencePose(counter, hit + .04);
  const strokes = defenceFx(pose, seat);
  assert.deepEqual(strokes, defenceFx(pose, seat));
  assert.ok(strokes.every(p => p.model === 'block' && p.x > seat.x && p.scale.every(s => s > 0)));
  assert.ok(strokes.length > defenceFx(defencePose(counter, hit - .05), seat).length);
});

test('A genuine block with no damage does not flash red; misses and quiet turns never hit', () => {
  const block = turn(guard, { ...bite, dealt: 0 });
  assert.equal(defencePose(block, hit).flash, 0);
  assert.equal(defencePose(block, hit).age, 0);
  const track = defenceTrack(parry, 0);
  for (const fx of ['heal', 'smoke', 'aura']) assert.equal(receive(track, { fx, dealt: 0 }, hit), false);
  assert.equal(receive(track, { ...bite, missed: true, dealt: 0 }, hit), false);
  assert.equal(defencePose(track, .8), null);
  assert.equal(defencePose(turn(null, { ...bite, dealt: 0 }), hit), null);
  assert.equal(defencePose(defenceTrack({ clip: 'guard', fx: 'smoke' }, 0), .1), null);
});

test('Unguarded hits recoil once, heavy blows travel farther, then settle into idle', () => {
  const light = turn(null), heavy = turn(null, { fx: 'burst', dealt: 9 });
  assert.equal(defencePose(light, hit - .001), null);
  assert.equal(defencePose(light, hit).rest, 1);
  assert.ok(defencePose(heavy, hit + .09).dx < defencePose(light, hit + .09).dx);
  let previous = -1;
  for (let i = 10; i < 49; i++) {
    const pose = defencePose(light, hit + i / 100);
    assert.equal(pose.clip, 'hurt');
    assert.ok(pose.dx >= previous && pose.dx <= 0);
    assert.ok(pose.clipTime <= 8 / 18);
    previous = pose.dx;
  }
  assert.equal(defencePose(light, hit + .5), null);
  assert.equal(defencePose(heavy, hit + .57), null);
});

test('A pack keeps each contact and releases the guard only after the last one', () => {
  const contacts = [hit, .8 + .42 + FX_LANDS.spikes, .8 + .84 + FX_LANDS.slash];
  for (const action of [parry, null]) {
    const track = defenceTrack(action, 0);
    contacts.forEach((t, i) => receive(track, i === 1 ? { fx: 'spikes', dealt: 8 } : bite, t));
    for (const t of contacts) {
      assert.equal(defencePose(track, t).age, 0);
      assert.ok(defencePose(track, t).flash > 0);
      if (action) assert.equal(defencePose(track, t - .01).brace, 1);
      else assert.ok((defencePose(track, t - .001)?.rest ?? 1) > .999);
    }
    assert.equal(defencePose(track, contacts.at(-1) + .6), null);
  }
});

test('The same muzzle meets the ward or the exposed hero on the damage beat', () => {
  const reach = (t, guarded) => approach(t, FX_LANDS.slash, .5, 4.282, 1.4145, guarded);
  for (const guarded of [true, false]) {
    assert.equal(reach(0, guarded), 0);
    assert.ok(reach(.3, guarded) > reach(.25, guarded));
    assert.ok(reach(.3, guarded) > reach(.35, guarded));
    assert.equal(reach(.5, guarded), 0);
  }
  assert.ok(reach(.3, true) < reach(.3, false));
});

test('A second wolf crosses the extra ground and contacts the same guard as the first', () => {
  const offset = 2.400924;
  for (const guarded of [true, false]) {
    const first = approach(.3, .3, .5, 4.282, 1.4145, guarded);
    const second = approach(.3, .3, .5, 4.282 + offset, 1.4145, guarded, offset);
    assert.ok(Math.abs(second - offset - first) < 1e-6);
    assert.equal(approach(.5, .3, .5, 4.282 + offset, 1.4145, guarded, offset), 0);
  }
});
