import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRIFT_STYLES,
  collectDrift,
  collectShoreline,
  collectWaterEchoes,
  echoInk,
  findMoonReflection,
  moonReflectionAt,
} from '../src/water-atmosphere.mjs';

function waterScene() {
  const width = 7, height = 6;
  const glyphs = new Uint8Array(width * height).fill(32);
  const inks = new Uint8Array(width * height);
  const ground = new Uint8Array(width * height);
  for (let x = 0; x < width; x++) {
    glyphs[(height - 2) * width + x] = 65;
    inks[(height - 2) * width + x] = x % 2 === 0 ? 9 : 17;
    ground[(height - 1) * width + x] = 1;
  }
  const water = [];
  for (let x = 0; x < width; x++) water.push((height - 1) * width + x);
  return { glyphs, inks, ground, width, height, water };
}

test('still water mirrors the nearest dry row without copying empty or water cells', () => {
  const scene = waterScene();
  scene.glyphs[(scene.height - 2) * scene.width + 2] = 32;
  const echoes = collectWaterEchoes(scene, 3);
  assert.equal(echoes.length, 6);
  assert.deepEqual(echoes[0], { x: 0, y: 5, code: 65, ink: 14, depth: 1 });
  assert.ok(echoes.every(echo => echo.code >= 32 && echo.code <= 126));
  assert.ok(echoes.every(echo => Number.isInteger(echo.ink)));
  assert.equal(echoInk(20), 21);
  assert.equal(echoInk(35), 27);
});

test('banks report open sides and the widest water receives a complete moon', () => {
  const scene = waterScene();
  const foam = collectShoreline(scene);
  assert.ok(foam.length > 0);
  assert.ok(foam.every(mark => mark.open.length === 4 && mark.open.some(Boolean)));
  const width = 13, height = 11;
  const ground = new Uint8Array(width * height);
  const water = [];
  for (let y = 4; y <= 6; y++) for (let x = 2; x <= 10; x++) {
    ground[y * width + x] = 1;
    water.push(y * width + x);
  }
  const moon = findMoonReflection({ glyphs: new Uint8Array(width * height), inks: new Uint8Array(width * height), ground, width, height, water }, 8)
    || moonReflectionAt({ glyphs: new Uint8Array(width * height), inks: new Uint8Array(width * height), ground, width, height }, 6, 5, 4, 2);
  assert.ok(moon);
  assert.ok(moon.cells.length >= 18);
  assert.ok(moon.cells.every(cell => ground[cell.y * width + cell.x] === 1));
});

test('atmospheric drift stays on open ground with valid ASCII and palette entries', () => {
  const area = {
    id: 'test-snow',
    colors: Array.from({ length: 5 }, () => Array(7).fill('snow')),
    blocked: Array.from({ length: 5 }, () => Array(7).fill(false)),
  };
  const drift = collectDrift(area, 56, 20);
  assert.equal(drift.kind, 'snow');
  assert.equal(drift.style, DRIFT_STYLES.snow);
  assert.ok(drift.items.length > 0);
  assert.ok(drift.items.every(mote => mote.code >= 32 && mote.code <= 126));
  assert.ok(drift.items.every(mote => drift.style.inks.includes(mote.ink)));
});

