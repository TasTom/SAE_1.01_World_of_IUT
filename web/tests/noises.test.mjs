import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { Noises } from '../src/audio.mjs';
import { AIRS, NOISES } from '../src/noise-files.mjs';
import { CRAFT_NOISE, STAND_IN, stepOf, turnNoises, voiceOf, wearNoise } from '../src/noises.mjs';
import { EFFECTS } from '../src/audio.mjs';
import { ENEMIES, ITEMS, WORLD } from '../src/world.mjs';
import { TRADES } from '../src/trades.mjs';
import { MOODS, moodOf } from '../src/music.mjs';

const known = name => assert.ok(NOISES[name], `no recording of ${name}`);
test('the recordings lie one after the other in the file, and the airs loop inside theirs', async () => {
  let end = 0;
  for (const [name, takes] of Object.entries(NOISES)) for (const [from, long] of takes) { assert.ok(from >= end && long > 0.04 && long < 3.2, `${name} ${from} ${long}`); end = from + long; }
  assert.ok((await stat(new URL('../assets/sound/noises.mp3', import.meta.url))).size > 5e5);
  for (const { file, from, to } of Object.values(AIRS)) { assert.ok(from > 0.5 && to - from > 9); assert.ok((await stat(new URL('../assets/sound/' + file, import.meta.url))).size > 5e4); }
  for (const biome of MOODS) { const { bed } = moodOf({ biome }); assert.ok(bed === 'none' || AIRS[bed], bed); }
  for (const [name, stand] of Object.entries(STAND_IN)) { known(name); assert.ok(EFFECTS.includes(stand)); }
});
test('every ground, creature, trade and garment has its noise', () => {
  const steps = new Set();
  for (const area of Object.values(WORLD)) for (let y = 0; y < area.blocked.length; y += 3) for (let x = 0; x < area.blocked[y].length; x += 3) if (!area.blocked[y][x]) steps.add(stepOf(area, x, y));
  steps.forEach(known); assert.ok(steps.size >= 8, [...steps].join());
  const cries = new Set(Object.entries(ENEMIES).map(([id, enemy]) => voiceOf(id, enemy).name)); cries.forEach(known); assert.ok(cries.size >= 12, [...cries].join());
  for (const { id } of TRADES) known(CRAFT_NOISE[id]);
  for (const item of Object.values(ITEMS)) known(wearNoise(item));
});
test('a turn is heard in the order it is seen', () => {
  const foes = [{ index: 0, fx: 'slash', dealt: 8 }, { index: 1, fx: 'heal', dealt: 0 }, { index: 2, fx: 'slash', dealt: 0, element: 'feu' }];
  const told = turnNoises({ hero: { clip: 'smash', fx: 'slash', element: 'feu', struck: [{ dealt: 12 }] }, foes }, foes.map(() => ({ name: 'cry-beast', rate: 1 })));
  told.forEach(one => known(one.name)); assert.deepEqual(told.map(one => one.at), told.map(one => one.at).sort((a, b) => a - b));
  const when = name => told.find(one => one.name === name)?.at;
  assert.ok(when('swing') < when('hit-smash') && when('hit-smash') < when('cry-beast') && when('cry-beast') < when('hurt') && when('hurt') < when('parry'));
  assert.equal(turnNoises({ hero: { clip: 'slash', fx: 'slash', struck: [{ dealt: 0 }] } }).at(-1).name, 'parry');
  for (const clip of ['slash', 'smash', 'thrust', 'shoot', 'cast', 'call', 'guard', 'drink']) for (const fx of ['slash', 'bolt', 'rain', 'burst', 'gust', 'smoke', 'shield', 'drain', 'heal', 'wave', 'mud', 'spikes', 'aura', 'seed'])
    for (const element of [null, 'feu', 'eau', 'terre', 'air']) { const own = turnNoises({ hero: { clip, fx, element, struck: [{ dealt: 3 }] } }); assert.ok(own.length); own.forEach(one => { known(one.name); assert.ok(one.at >= 0 && one.at < 1); }); }
});
test('a noise is never the same take twice in a row, and is missed quietly before it is loaded', async () => {
  const started = [], param = () => ({ value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} });
  const context = { currentTime: 0, destination: {}, createGain: () => ({ gain: param(), connect() {}, disconnect() {} }), decodeAudioData: async bytes => bytes, createBufferSource: () => ({ playbackRate: param(), connect() {}, start: (at, from) => started.push(from), stop() {} }) };
  const noises = new Noises(context, async file => (file === 'air-sea.mp3' ? Promise.reject(new Error('404')) : file));
  assert.equal(noises.play('coin'), false); await noises.load();
  for (let i = 0; i < 60; i++) assert.equal(noises.play('coin'), true);
  assert.ok(started.every((from, i) => from !== started[i - 1])); assert.equal(new Set(started).size, NOISES.coin.length); assert.equal(noises.play('nothing'), false);
  assert.equal(await noises.breathe('wind', 1), true); assert.equal(noises.air.name, 'wind'); assert.equal(await noises.breathe('sea', 1), false); assert.equal(await noises.breathe('none', 1), true); assert.equal(noises.air, null);
});
