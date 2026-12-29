import test from 'node:test';
import assert from 'node:assert/strict';
import { ORGANIC_COLS, ORGANIC_RAMPS, ORGANIC_ROWS, organicTiers } from '../src/gfx/organic-atlas.mjs';
import { ASCII_STYLES, DEFAULT_PREFS, sanitizePrefs, applyPrefs } from '../src/ui/settings.mjs';
import { GLYPH_FS, MODEL_FS, POINT_FS } from '../src/gfx/shaders.mjs';

test('organic ASCII ramps use pure printable symbolic ASCII without alphabetic noise', () => {
  assert.equal(ORGANIC_ROWS, 10);
  assert.equal(ORGANIC_COLS, 12);
  for (const [i, ramp] of ORGANIC_RAMPS.entries()) {
    assert.equal(ramp.length, ORGANIC_COLS, `row ${i} length`);
    assert.match(ramp, /^[ -~]+$/, `row ${i} printable ASCII`);
    assert.doesNotMatch(ramp, /[A-Za-z0-9?]/, `row ${i} should stay purely symbolic`);
  }
});

test('organicTiers maintains strict multi-scale hierarchy across display pixel ratios', () => {
  for (const ratio of [1, 1.25, 1.5, 2]) {
    const t = organicTiers(ratio);
    assert.ok(t.fine[0] < t.mid[0] && t.mid[0] < t.ground[0], `width hierarchy at ${ratio}`);
    assert.ok(t.fine[1] < t.mid[1] && t.mid[1] < t.ground[1], `height hierarchy at ${ratio}`);
    assert.equal(t.offsets[0], 0);
    assert.equal(t.offsets[1], ORGANIC_ROWS * t.fine[1]);
    assert.equal(t.offsets[2], t.offsets[1] + ORGANIC_ROWS * t.mid[1]);
    assert.equal(t.height, t.offsets[2] + ORGANIC_ROWS * t.ground[1]);
    assert.equal(t.width, ORGANIC_COLS * t.ground[0]);
  }
});

test('ASCII style preference defaults to organic, sanitizes cleanly and binds dataset.ascii', () => {
  assert.equal(DEFAULT_PREFS.asciiStyle, 'organic');
  assert.ok(Object.hasOwn(ASCII_STYLES, 'organic') && Object.hasOwn(ASCII_STYLES, 'grid'));
  assert.equal(sanitizePrefs({ asciiStyle: 'invalid' }).asciiStyle, 'organic');
  assert.equal(sanitizePrefs({ asciiStyle: 'grid' }).asciiStyle, 'grid');
  const stub = { dataset: {}, style: { setProperty() {} } };
  applyPrefs(stub, { asciiStyle: 'grid' }, false);
  assert.equal(stub.dataset.ascii, 'grid');
  applyPrefs(stub, { asciiStyle: 'organic' }, false);
  assert.equal(stub.dataset.ascii, 'organic');
});

test('shaders expose organic multi-scale uniforms and ordered Bayer cutaway', () => {
  assert.match(GLYPH_FS, /uniform bool uOrganic;/);
  assert.match(GLYPH_FS, /uniform float uOrgTime, uOrgWind, uOrgWet;/);
  assert.match(GLYPH_FS, /uniform sampler2D uHeroAtlas, uOrganicAtlas;/);
  assert.match(GLYPH_FS, /bool organicGlyph\(/);
  assert.match(POINT_FS, /251\.0 \/ 255\.0/);
  assert.match(MODEL_FS, /const float bayer\[16\]/);
});
