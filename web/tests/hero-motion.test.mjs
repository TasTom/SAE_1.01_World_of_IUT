import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { travelPose, travellerPositions } from '../src/gfx/hero-motion.mjs';
import { heroLook, humanParts } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { weaponCarry } from '../src/gfx/sword-arm.mjs';
import { ARM_OF } from '../src/elements.mjs';
import { LOOKED, outfitModel, outfitPieces } from '../src/gfx/outfits.mjs';
import { bake } from '../src/gfx/wardrobe.mjs';
import {heroView} from '../src/gfx/hero-balance.mjs';

const loadLibrary = () => new ModelLibrary().load(async url => {
  const bytes = await readFile(url);
  return { ok: true, json: () => JSON.parse(bytes.toString()), arrayBuffer: () => Uint8Array.from(bytes).buffer };
});
const swordOutfit = { way: null, weapon: 'rustblade', armor: null, rings: [], charm: null };

test('The player breathes on the skeleton without a second deformation of the resting stance', async () => {
  const lib = await loadLibrary();
  const { parts } = heroLook(lib, 'traveler', { ...swordOutfit, armor: 'coat' });
  assert.ok(parts.every(p => p.traveller));
  assert.ok(humanParts(lib).every(p => !p.traveller));
  const body = lib.get(parts[0].model), saved = body.positions.slice();
  const { vertices, quantum: q, clips } = body.meta, stride = vertices * 3;
  const result = travellerPositions(body);
  assert.deepEqual(body.positions, saved);
  const [first, count] = clips.run;
  const changes = (f, axis, where) => {
    const delta = [];
    for (let i = f * stride; i < (f + 1) * stride; i += 3) {
      if (where(saved[i] * q, saved[i + 1] * q, saved[i + 2] * q))
        delta.push((result[i + axis] - saved[i + axis]) * q);
    }
    return delta;
  };
  const footwear=lib.get(parts.find(p=>lib.get(p.model).meta.layer==='boots').model);
  const soles=travellerPositions(footwear),bootStride=footwear.meta.vertices*3;
  for(const {model} of parts){
    const mesh=lib.get(model),stop=first*mesh.meta.vertices*3;
    assert.deepEqual(travellerPositions(mesh).subarray(0,stop),mesh.positions.subarray(0,stop));
  }
  for (let f = first; f < first + count; f++) {
    for(let j=f*bootStride;j<(f+1)*bootStride;j+=3)if(footwear.positions[j+1]*footwear.meta.quantum<.6)
      for(let k=0;k<3;k++)assert.equal(soles[j+k],footwear.positions[j+k]);
    const head = changes(f, 2, (x, y) => y > 4.6);
    assert.ok(head.length && head.every(d=>d===0));
    const {bones}=heroView(lib).rig;
    const lean=bones.Head[9*f+2]-bones.Hips[9*f+2];
    assert.ok(lean>.29&&lean<.55,'running lean is applied once by the skeleton');
  }
  const top = (p, f) => {
    let high = 0;
    for (let j = f * stride + 1; j < (f + 1) * stride; j += 3) high = Math.max(high, p[j]);
    return high * q;
  };
  const motion = p => Array.from({ length: first }, (_, f) => top(p, f));
  const variation = a => a.reduce((sum, v, i) => sum + Math.abs(v - a[(i + 1) % a.length]), 0);
  const cycle=motion(result),amplitude=Math.max(...cycle)-Math.min(...cycle);
  assert.ok(variation(cycle)<2.2*amplitude);
  assert.ok(amplitude>.025&&amplitude<.07);
  for (const part of parts) {
    const m = lib.get(part.model), start = (first + count) * m.meta.vertices * 3;
    assert.deepEqual(travellerPositions(m).subarray(start), m.positions.subarray(start));
  }
});

test('Every held weapon stays rigid through travel and keeps all combat vertices', async () => {
  const lib = await loadLibrary();
  const [first, count] = lib.rig.clips.run;
  for (const weapon of Object.keys(LOOKED.weapon)) {
    const { parts } = heroLook(lib, 'traveler', { ...swordOutfit, weapon });
    const m = lib.get(parts.at(-1).model), changed = travellerPositions(m);
    const stride = m.meta.vertices * 3, startCombat = (first + count) * stride;
    assert.ok(m.grips.length, weapon);
    assert.deepEqual(changed.subarray(startCombat), m.positions.subarray(startCombat), weapon);
    for (const { start, end } of m.grips) for (let f = 0; f < first + count; f++) {
      const a = stride * f + start * 3, b = stride * f + end * 3;
      for (let k = 0; k < 3; k++) {
        const shift = changed[a + k] - m.positions[a + k];
        for (let j = a + k; j < b; j += 3) assert.equal(changed[j] - m.positions[j], shift, weapon);
      }
    }
  }
});

test('The sword grip follows the fist beside the hip across the entire run loop', async () => {
  const lib = await loadLibrary();
  const { parts } = heroLook(lib, 'traveler', swordOutfit);
  const { rig } = weaponCarry(lib, swordOutfit.weapon), [first, count] = rig.clips.run;
  const gear = lib.get(parts.at(-1).model);
  // The first piece is the cylindrical grip. Its centre is 0.01 behind the palm.
  const handle = bake(lib, [outfitPieces(swordOutfit)[0]]).meta.vertices;
  const elevations = [];
  for (let i = 0; i < count; i++) {
    const f = first + i, next = first + (i + 1) % count;
    const row = rig.bones.RightHand, aim = rig.aim[f];
    const palm = [0, 1, 2].map(k => row[f * 9 + k] + 0.3 * row[f * 9 + 3 + k]);
    assert.ok(palm[0] < -0.8 && palm[1] > 1.9 && palm[1] < 2.6);
    assert.ok(aim[0] < 0 && aim[1] > 0 && aim[1] < 0.5 && aim[2] > 0.9);
    assert.ok(Math.abs(aim[1] - rig.aim[next][1]) < 0.09);
    elevations.push(aim[1]);
    for (let k = 0; k < 3; k++) {
      let sum = 0;
      for (let j = 0; j < handle; j++) sum += gear.positions[(f * gear.meta.vertices + j) * 3 + k];
      assert.ok(Math.abs(sum * gear.meta.quantum / handle - palm[k]) < 0.015);
    }
  }
  assert.ok(Math.max(...elevations) - Math.min(...elevations) > 0.12);
});

test('Weapon carry preserves NPCs, unarmed running, idle and all combat samples', async () => {
  const lib = await loadLibrary(), original = lib.get('human');
  const saved = original.positions.slice(), bones = structuredClone(lib.rig);
  const ordinary = outfitModel(lib, swordOutfit);
  const resting=outfitModel(heroView(lib),swordOutfit);
  assert.notEqual(resting,ordinary);
  const { parts } = heroLook(lib, 'guard', swordOutfit);
  const [first, count] = lib.rig.clips.run;
  assert.deepEqual(lib.rig, bones);
  assert.deepEqual(original.positions, saved);
  assert.equal(humanParts(lib)[0].model, 'human');
  assert.equal(outfitModel(lib, swordOutfit), ordinary);
  const unarmed=heroLook(lib,'guard',{...swordOutfit,weapon:''}).parts;
  assert.equal(unarmed[0].model,parts[0].model);
  assert.equal(unarmed[1].model,'hero-d:arms:human');
  assert.equal(weaponCarry(lib, 'unknown'), null);
  for (const [old, current] of [[original,lib.get(weaponCarry(lib,swordOutfit.weapon).model)],
    [lib.get(unarmed[1].model),lib.get(parts[1].model)], [lib.get(resting), lib.get(parts.at(-1).model)]]) {
    const stride = old.meta.vertices * 3, a = first * stride, b = (first + count) * stride;
    assert.deepEqual(current.positions.subarray(0, a), old.positions.subarray(0, a));
    assert.deepEqual(current.positions.subarray(b), old.positions.subarray(b));
    assert.ok(current.positions.subarray(a, b).some((v, j) => v !== old.positions[a + j]));
  }
});

test('Each weapon family uses the correct hand and only changes the fourteen run samples', async () => {
  const lib = await loadLibrary(), [first, count] = lib.rig.clips.run;
  const common = lib.get('human'), saved = structuredClone(lib.rig);
  const bodies = new Set();
  for (const weapon of Object.keys(LOOKED.weapon)) {
    const outfit = { ...swordOutfit, weapon, armor: 'coat', way: 'passeur' };
    const base = lib.get(outfitModel(heroView(lib), {...outfit,armor:null}));
    const { parts } = heroLook(lib, 'traveler', outfit), carry = weaponCarry(lib, weapon);
    assert.equal(parts[1].model,'hero-d:arms:'+carry.model);
    assert.equal(carry, weaponCarry(lib, weapon));
    bodies.add(carry.model);
    const gear = lib.get(parts.at(-1).model), bow = ARM_OF[weapon].family === 'bow';
    const row = carry.rig.bones[bow ? 'LeftHand' : 'RightHand'];
    assert.equal(carry.rig.bones[bow ? 'RightHand' : 'LeftHand'], heroView(lib).rig.bones[bow ? 'RightHand' : 'LeftHand']);
    for (const [old, next] of [[common, lib.get(carry.model)], [base, gear]]) {
      const stride = old.meta.vertices * 3, a = first * stride, b = (first + count) * stride;
      assert.deepEqual(next.colors, old.colors, weapon);
      assert.deepEqual(next.positions.subarray(0, a), old.positions.subarray(0, a), weapon);
      assert.deepEqual(next.positions.subarray(b), old.positions.subarray(b), weapon);
      assert.ok(next.positions.subarray(a, b).some((v, j) => v !== old.positions[a + j]), weapon);
    }
    for (const grip of gear.grips) for (let f = first; f < first + count; f++) {
      const palm = grip.origins[f], next = grip.origins[first + (f - first + 1) % count];
      assert.equal(grip.place, bow ? 'bow' : 'grip');
      assert.ok(bow ? palm[0] > 0.8 : palm[0] < -0.8, weapon);
      assert.ok(Math.hypot(...palm.map((v, k) => v - next[k])) < 0.34, weapon);
      for (let k = 0; k < 3; k++)
        assert.ok(Math.abs(palm[k] - row[9 * f + k] - 0.3 * row[9 * f + k + 3]) < 1e-6);
      for (let j = grip.start; j < grip.end; j++) {
        const index = (f * gear.meta.vertices + j) * 3;
        assert.ok(gear.positions[index + 1] * gear.meta.quantum > 0.3, weapon);
      }
    }
  }
  assert.equal(bodies.size, 4);
  assert.deepEqual(lib.rig, saved);
});

test('Hammer trails, spear points forward, and the running bow bends through the left palm', async () => {
  const lib = await loadLibrary(), [first, count] = lib.rig.clips.run;
  const hammer = weaponCarry(lib, 'peaks.weapon'), spear = weaponCarry(lib, 'frost.weapon');
  const bow = lib.get(heroLook(lib, 'scout', { ...swordOutfit, weapon: 'wild.weapon' }).parts.at(-1).model);
  const grip = bow.grips[0];
  for (let f = first; f < first + count; f++) {
    assert.ok(hammer.rig.aim[f][2] < -1);
    assert.ok(spear.rig.aim[f][2] > 0.9);
    let gap = Infinity;
    for (let i = grip.start; i < grip.end; i++) {
      const j = (f * bow.meta.vertices + i) * 3;
      const dist = grip.origins[f].map((v, k) => bow.positions[j + k] * bow.meta.quantum - v);
      gap = Math.min(gap, Math.hypot(...dist));
    }
    assert.ok(gap < 0.16, 'The grip should touch the bow arc');
  }
});

test('The shooting bow stays in the left palm; the string meets the right hand then releases', async () => {
  const lib = await loadLibrary(), [first] = lib.rig.clips.shoot;
  const outfit = { ...swordOutfit, weapon: 'wild.weapon' };
  const { rig } = weaponCarry(lib, outfit.weapon);
  const bakeBow = shape => bake({ rig, get: id => lib.get(id) },
    outfitPieces(outfit).filter(p => p.on === 'bow' && p.shape === shape));
  const wood = bakeBow('bowlimb'), cord = bakeBow('tube');
  const distance = (mesh, f, hand) => {
    const row = rig.bones[hand], { vertices, quantum } = mesh.meta;
    const palm = [0, 1, 2].map(k => row[9 * f + k] + .3 * row[9 * f + 3 + k]);
    let gap = Infinity;
    for (let i = 0; i < vertices; i++) {
      const j = 3 * (vertices * f + i);
      gap = Math.min(gap, Math.hypot(...palm.map((v, k) => v - mesh.positions[j + k] * quantum)));
    }
    return gap;
  };
  for (let i = 0; i < 9; i++) assert.ok(distance(wood, first + i, 'LeftHand') < .16);
  for (let i = 3; i <= 5; i++) assert.ok(distance(cord, first + i, 'RightHand') < .04);
  assert.ok(distance(cord, first + 6, 'RightHand') > 1);
});

test('The traveller covers the same stride at 30 and 60 fps, then settles without skating', () => {
  const simulate = fps => {
    const h = { clock: 1 };
    let pose;
    for (let i = 0; i < fps; i++) pose = travelPose(h, 1 / fps, 5 / fps, true);
    assert.equal(pose.clip, 'run');
    const landing = travelPose(h, 0.06, 0, true);
    assert.ok(landing.gait > 0 && landing.gait < 1);
    assert.equal(landing.stride, h.stride);
    assert.deepEqual(travelPose(h, 0.16, 0, true), { clip: 'idle', clipTime: 1 });
    return pose.clipTime;
  };
  assert.ok(Math.abs(simulate(30) - simulate(60)) < 1e-9);
});

test('Reduced motion holds the resting pose and clears any partial step', () => {
  const h = { clock: 0.62 };
  const rising = travelPose(h, 0.05, 0.15, true);
  assert.ok(rising.gait > 0 && rising.gait < 1);
  assert.deepEqual(travelPose(h, 0.05, 0.3, false), { clip: 'idle', clipTime: 0 });
  assert.equal(h.stride, 0);
  assert.equal(h.gait, 0);
});

test('The four hero looks keep their own cape, the NPC originals and compatible pose tracks', async () => {
  const lib = await loadLibrary();
  const outfit = { way: 'passeur', weapon: 'rustblade', armor: 'coat', rings: [], charm: null };
  for (const id of ['traveler', 'scout', 'guard', 'mystic']) {
    const name = 'cape-' + (id === 'traveler' ? 'original' : id);
    const source = lib.get(name), saved = source.positions.slice();
    const { parts } = heroLook(lib, id, outfit);
    assert.ok(parts.some(p => p.model === 'hero-d:hair:' + id));
    const cape=parts.find(p=>p.model.startsWith('travelling:cape-'));
    assert.ok(cape.model.includes(id==='traveler'?'original':id));
    const cloak = lib.get(cape.model);
    assert.notEqual(cloak, source);
    assert.ok(cloak.meta.min[1] < lib.get(cape.model.slice(11)).meta.min[1]);
    assert.deepEqual(source.positions, saved);
    for (const p of parts) {
      const m = lib.get(p.model);
      assert.deepEqual(m.meta.clips, lib.rig.clips);
      assert.equal(m.positions.length, m.meta.vertices * m.meta.frames * 3);
    }
    heroLook(lib, id, outfit);
    assert.equal(lib.get(cape.model), cloak);
  }
  assert.ok(humanParts(lib).some(p => p.model === 'cape-original'));
  assert.ok(!heroLook(lib, 'traveler', { ...outfit, armor: 'court.mail' }).parts.some(p => p.model.startsWith('hero-d:hair:')));
});
