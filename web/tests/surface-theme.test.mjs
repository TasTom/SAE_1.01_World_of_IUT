import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, LEGACY_FOREST } from '../src/world.mjs';
import { SCALE_X, SCALE_Y } from '../src/ascii-scene.mjs';
import { buildDetailedScene, openGlyph, solidGlyph, themeForArea } from '../src/detailed-scene.mjs';

test('tree canopies expose lit rims where branches meet open ground', () => {
  const scene = buildDetailedScene(LEGACY_FOREST);
  assert.ok(scene.rims.length > 50, 'Roncenoire keeps visible canopy edges');
  for (const i of scene.rims) {
    const tx = Math.floor((i % scene.width) / SCALE_X), ty = Math.floor(Math.floor(i / scene.width) / SCALE_Y);
    assert.ok(LEGACY_FOREST.blocked[ty][tx], 'Rims never leave solid branches');
  }
});
test('open ground reads as textured surfaces with real negative space', () => {
  for (const color of ['grass', 'path', 'stonefloor', 'sand', 'moss', 'crystal', 'gold']) {
    let spaces = 0;
    const total = 2000;
    for (let n = 0; n < total; n++) {
      const x = n % 120, y = Math.floor(n / 120);
      if (openGlyph(color, n % 8, y % 4, n, 'forest', x, y)[0] === ' ') spaces++;
    }
    const density = 1 - spaces / total;
    assert.ok(density > 0.15, color + ' still reads as a surface: ' + density);
    if (['grass', 'path', 'sand', 'moss'].includes(color)) {
      assert.ok(density < 0.9, color + ' leaves some negative space: ' + density);
    }
  }
  // Soft ground specifically must breathe: the first renderer filled every
  // cell, which turned the ground into visual snow at display size.
  for (const color of ['grass', 'path']) {
    let clearings = 0;
    for (let n = 0; n < 2000; n++) {
      const x = n % 120, y = Math.floor(n / 120);
      if (openGlyph(color, n % 8, y % 4, n, 'forest', x, y)[0] === ' ') clearings++;
    }
    assert.ok(clearings / 2000 > 0.2, color + ' keeps clearings');
  }
});

test('fixed and generated places resolve their own decorative surface theme', () => {
  assert.equal(themeForArea(WORLD.village), 'valombre');
  assert.equal(themeForArea(WORLD.crossroads), 'crossroads');
  assert.equal(themeForArea(WORLD.citadel), 'citadel');
  assert.equal(themeForArea(WORLD['fen.town']), 'marsh');
  assert.equal(themeForArea(WORLD['peaks.town']), 'mountain');
  assert.equal(themeForArea(WORLD['coast.town']), 'coast');
  assert.equal(themeForArea(WORLD['veil.town']), 'crystal');
  assert.equal(themeForArea({ id: 'rift-1', region: 'frost', generated: true }), 'snow');
  assert.equal(themeForArea({ id: 'unknown', region: 'elsewhere', generated: true }), 'wilds');
  assert.equal(buildDetailedScene(WORLD['fen.town']).theme, 'marsh');
  assert.equal(buildDetailedScene(WORLD['coast.town']).theme, 'coast');
});

test('regional glyphs use distinct printable ASCII silhouettes without changing collisions', () => {
  const samples = (fn, color) => ['marsh', 'mountain', 'desert', 'snow', 'volcanic', 'crystal'].map(theme => (
    Array.from({ length: 200 }, (_, n) => fn(color, n % 8, n % 4, n, theme)[0]).join('')
  ));
  const grasses = samples(openGlyph, 'grass');
  const canopies = samples(solidGlyph, 'leaf');
  const walls = samples(solidGlyph, 'stone');
  for (const group of [grasses, canopies, walls]) {
    assert.equal(new Set(group).size, group.length);
    for (const row of group) assert.ok(/^[ -~]{200}$/.test(row));
  }
});

