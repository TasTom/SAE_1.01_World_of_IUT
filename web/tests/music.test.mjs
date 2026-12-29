import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { Orchestra } from '../src/audio.mjs';
import { PIECES } from '../src/music-files.mjs';
import { WORLD } from '../src/world.mjs';
import { biomeName } from '../src/gfx/biomes.mjs';
import { BACKWARDS, MOODS, MOTIF, barOf, moodOf, noteAt } from '../src/music.mjs';

test('every land has a mood of its own', () => {
  const lands = new Set(Object.values(WORLD).map(area => biomeName(area)));
  for (const land of lands) assert.ok(MOODS.includes(land) || land === 'isle-cursed', land);
  assert.equal(new Set([...lands].map(biome => JSON.stringify({ ...moodOf({ biome }), key: 0 }))).size, lands.size);
});
test('bars stay in the scale, in the bar and in hearing range', () => {
  for (const biome of [...MOODS, 'isle-cursed']) for (const extra of [{}, { safe: true }, { cave: true }, { fight: true }, { fight: true, boss: true }, { fight: true, kovak: true, court: true }]) {
    const mood = moodOf({ biome, ...extra }), scale = new Set(mood.scale.map(step => (mood.root + step) % 12));
    for (let bar = 0; bar < 16; bar++) {
      const notes = barOf(mood, bar);
      assert.ok(notes.length >= 4 && notes.length <= 40);
      for (const { at, long, note, voice, gain } of notes) {
        assert.ok(at >= 0 && at < 4 && long > 0 && gain > 0 && gain <= 1);
        assert.ok(note >= 22 && note <= 100, `${biome} ${voice} ${note}`);
        if (voice !== 'drum') assert.ok(scale.has(note % 12), `${biome} ${voice} ${note}`);
      }
      assert.deepEqual(notes, barOf(mood, bar));
    }
  }
});
test('Kovak hears the tune of the world backwards', () => {
  const sung = mood => [0, 1].flatMap(bar => barOf(mood, bar).filter(n => n.voice === 'bell').map(n => n.note));
  const land = moodOf({ biome: 'meadow' }), court = moodOf({ court: true });
  assert.deepEqual(sung(land), MOTIF.map(d => noteAt(land, d) + 12));
  assert.deepEqual(sung(court), BACKWARDS.map(d => noteAt(court, d) + 12));
});

test('every moment has a recorded piece, and its loop lies inside the file', async () => {
  const played = new Set(['victory', 'fall', 'level']);
  for (const biome of [...MOODS, 'isle-cursed']) for (const extra of [{}, { safe: true }, { cave: true }, { court: true }, { title: true }, { fight: true }, { fight: true, boss: true }, { fight: true, kovak: true }]) {
    const { piece } = moodOf({ biome, ...extra }); assert.ok(PIECES[piece]?.to, `${biome} ${piece}`); played.add(piece);
  }
  for (const feast of ['hiver', 'printemps', 'ete', 'automne']) played.add(moodOf({ safe: true, feast }).piece);
  for (const house of ['rendre', 'garder', 'souffle', 'quatre']) played.add(moodOf({ safe: true, house }).piece);
  assert.deepEqual([...played].sort(), Object.keys(PIECES).sort());
  for (const [name, { file, from, to }] of Object.entries(PIECES)) {
    const { size } = await stat(new URL('../assets/music/' + file, import.meta.url)); assert.ok(size > 50000, name);
    if (to) assert.ok(from > 1.5 && to - from > 60, name); // The render melts one second before each loop point.
  }
});
test('no two great regions share a piece, and islands borrow a neighbour\'s', () => {
  const lands = [...new Set(Object.values(WORLD).map(area => biomeName(area)))].filter(biome => !biome.startsWith('isle-'));
  const played = lands.filter(biome => biome !== 'abbey').map(biome => moodOf({ biome }).piece);
  assert.equal(new Set(played).size, played.length); assert.equal(moodOf({ biome: 'abbey' }).piece, moodOf({ biome: 'darkwood' }).piece);
  for (const biome of MOODS.filter(one => one.startsWith('isle-'))) assert.ok(played.includes(moodOf({ biome }).piece), biome);
});
test('every great region fights to its own music, made ready before the fight', () => {
  const calm = ['meadow', 'darkwood', 'abbey', 'isle-cursed'], own = MOODS.filter(biome => !calm.includes(biome) && !biome.startsWith('isle-'));
  const played = own.map(biome => moodOf({ biome, fight: true }).piece);
  assert.equal(new Set(played).size, own.length); assert.ok(played.every(piece => piece.startsWith('fight-')));
  for (const biome of calm) assert.equal(moodOf({ biome, fight: true }).piece, 'battle');
  for (const biome of MOODS) {
    assert.equal(moodOf({ biome }).ahead, moodOf({ biome, fight: true }).piece); assert.equal(moodOf({ biome, fight: true }).ahead, null);
    assert.ok(['boss', 'giant', 'spell', 'toccata'].includes(moodOf({ biome, fight: true, boss: true }).piece)); assert.equal(moodOf({ biome, court: true, fight: true, boss: true }).piece, 'boss'); assert.equal(moodOf({ biome, court: true, fight: true }).piece, 'battle');
  }
});
test('refuges, caves and keepers do not sound the same everywhere, and the first land keeps the first pieces', () => {
  const lands = MOODS.filter(biome => !biome.startsWith('isle-'));
  for (const [place, first] of [[{ safe: true }, 'village'], [{ cave: true }, 'depths'], [{ fight: true, boss: true }, 'boss']]) {
    const heard = lands.map(biome => moodOf({ biome, ...place }).piece), count = {}; for (const piece of heard) count[piece] = (count[piece] || 0) + 1;
    assert.equal(moodOf({ biome: 'meadow', ...place }).piece, first); assert.equal(Object.keys(count).length, 4);
    assert.ok(Math.max(...Object.values(count)) <= lands.length * 0.45, JSON.stringify(count));
  }
});
test('a regional battle always starts from its first bar', async () => {
  const context = deafContext(), orchestra = new Orchestra(context, async file => file);
  await orchestra.enter('fight-coast', 0.3); context.currentTime = 20; await orchestra.enter('coast', 1); await orchestra.enter('fight-coast', 0.3);
  assert.equal(context.started.at(-1).from, 0);
});
// Just enough of a browser's sound to follow what is started and stopped.
function deafContext() {
  const param = () => ({ value: 1, cancelScheduledValues() {}, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; } });
  const context = { currentTime: 0, state: 'running', started: [], destination: {}, createGain: () => ({ gain: param(), connect() {}, disconnect() {} }), decodeAudioData: async bytes => ({ duration: 100, bytes }),
    createBufferSource: () => ({ connect() {}, start(at, from = 0) { context.started.push({ file: this.buffer.bytes, from, source: this }); }, stop(at) { this.stopped = at; } }) };
  return context;
}
test('a land goes on where the fight cut it, and a piece is never started twice', async () => {
  const context = deafContext(), orchestra = new Orchestra(context, async file => file);
  assert.equal(await orchestra.enter('road', 1), true); context.currentTime = 30; await orchestra.enter('road', 1);
  assert.equal(context.started.length, 1);
  await orchestra.enter('battle', 0.3); assert.ok(context.started[0].source.stopped > 30); context.currentTime = 50;
  await orchestra.enter('road', 1); assert.deepEqual(context.started.map(one => [one.file, one.from]), [['road.mp3', 0], ['battle.mp3', 0], ['road.mp3', 30]]);
  // Long after, the place is found again inside the loop.
  const { from, to } = PIECES.road; context.currentTime = 50 + (to - 30) + 5; await orchestra.enter('battle', 0.3); await orchestra.enter('road', 1);
  assert.ok(Math.abs(context.started.at(-1).from - (from + 5)) < 0.01);
});
test('leaving before a piece is ready starts nothing, and a missing one is told', async () => {
  const context = deafContext(), waiting = new Map(), orchestra = new Orchestra(context, file => new Promise((yes, no) => waiting.set(file, { yes, no })));
  const road = orchestra.enter('road', 1), wild = orchestra.enter('wild', 1);
  waiting.get('wild.mp3').yes('wild.mp3'); await wild; waiting.get('road.mp3').yes('road.mp3'); assert.equal(await road, true);
  assert.deepEqual(context.started.map(one => one.file), ['wild.mp3']);
  const lost = orchestra.enter('boss', 1); waiting.get('boss.mp3').no(new Error('404')); assert.equal(await lost, false); assert.equal(orchestra.now, null);
});
