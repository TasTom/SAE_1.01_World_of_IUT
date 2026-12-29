import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PREFS, loadPrefs, savePrefs, sanitizePrefs, applyPrefs } from '../src/ui/settings.mjs';
import { journalCounts } from '../src/ui/journal-view.mjs';
import { bagCounts, filterAndSortBag } from '../src/ui/bag-view.mjs';
import { nextTabIndex } from '../src/ui/nav.mjs';
import { LOGO_LINES, LOGO_WIDTH, LOGO_PALETTE } from '../src/ui/logo.mjs';
import { composeBackdrop, asciiFromSamples } from '../src/ui/title-backdrop.mjs';

function memStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
  };
}

test('settings prefs sanitize invalid values, persist cleanly and write CSS vars', () => {
  const store = memStorage({ 'kavok.ui.prefs.v1': '{broken' });
  assert.deepEqual(loadPrefs(store), DEFAULT_PREFS);
  assert.deepEqual(sanitizePrefs({ textScale: 'huge', colorblind: 'protanopia', motion: 'reduced' }), {
    ...DEFAULT_PREFS,
    colorblind: 'protanopia',
    motion: 'reduced',
  });
  savePrefs(store, { textScale: 'xlarge', colorblind: 'deuteranopia', hudOpacity: 'solid', safeMargin: 'wide', motion: 'on' });
  const loaded = loadPrefs(store);
  assert.equal(loaded.textScale, 'xlarge');
  assert.equal(loaded.colorblind, 'deuteranopia');

  const vars = {};
  const stubEl = { dataset: {}, style: { setProperty: (k, v) => { vars[k] = v; } } };
  applyPrefs(stubEl, { textScale: 'large', colorblind: 'tritanopia', hudOpacity: 'light', safeMargin: 'wide', motion: 'system' }, true);
  assert.equal(vars['--ui-scale'], '1.15');
  assert.equal(vars['--hud-alpha'], '0.74');
  assert.equal(vars['--safe-gap'], '28px');
  assert.equal(stubEl.dataset.cb, 'tritanopia');
  assert.equal(stubEl.dataset.motion, 'reduced');
});

test('journalCounts aggregates active, errands, fires, dungeons and log', () => {
  const counts = journalCounts({
    activeErrands: [{}, {}],
    completedErrands: 5,
    completedFires: 3,
    visitedLairs: [{}],
    logCount: 9,
  });
  assert.deepEqual(counts, { active: 3, errands: 2, fires: 3, dungeons: 1, log: 9, completedErrands: 5 });
});

test('bag filtering and sorting keep worn items first and rank by power, delta or name', () => {
  const items = {
    sw1: { kind: 'weapon', name: 'Épée courte' },
    sw2: { kind: 'weapon', name: 'Lame solaire' },
    arm: { kind: 'armor', name: 'Manteau' },
    rng: { kind: 'ring', name: 'Bague' },
    pot: { kind: 'consumable', name: 'Fiole' },
    ore: { kind: 'material', name: 'Minerai' },
  };
  const bag = { sw1: 1, sw2: 1, arm: 1, rng: 1, pot: 2, ore: 5 };
  assert.deepEqual(bagCounts(bag, items, 4), { all: 6, weapon: 2, armor: 1, jewel: 1, consumable: 1, material: 1, sets: 4 });

  const power = { sw1: 5, sw2: 12, arm: 3 };
  const delta = { sw1: 0, sw2: 7, arm: -1 };
  const byPower = filterAndSortBag(bag, { tab: 'weapon', sort: 'power', items, powerOf: id => power[id] || 0, isWorn: id => id === 'sw1', deltaOf: id => delta[id] });
  assert.deepEqual(byPower.map(([id]) => id), ['sw1', 'sw2']);

  const byDelta = filterAndSortBag(bag, { tab: 'all', sort: 'delta', items, powerOf: id => power[id] || 0, isWorn: () => false, deltaOf: id => delta[id] ?? -99 });
  assert.equal(byDelta[0][0], 'sw2');

  const byName = filterAndSortBag(bag, { tab: 'all', sort: 'name', items, powerOf: id => power[id] || 0, isWorn: () => false, deltaOf: () => 0 });
  assert.equal(byName[0][0], 'rng');
});

test('nextTabIndex wraps cleanly in both directions', () => {
  assert.equal(nextTabIndex(0, 5, -1), 4);
  assert.equal(nextTabIndex(4, 5, 1), 0);
  assert.equal(nextTabIndex(2, 5, 1), 3);
  assert.equal(nextTabIndex(0, 0, 1), -1);
});

test('title logo uses printable ASCII, uniform width and valid palette codes', () => {
  assert.ok(LOGO_LINES.length >= 24);
  for (const { text, colors } of LOGO_LINES) {
    assert.equal(text.length, LOGO_WIDTH);
    assert.equal(colors.length, LOGO_WIDTH);
    assert.match(text, /^[ -~]+$/);
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== ' ') assert.ok(Object.hasOwn(LOGO_PALETTE, colors[i]), `bad code ${colors[i]} at ${text}`);
    }
  }
});

test('title backdrop produces printable ASCII landscape with parallax and animation', () => {
  const a = composeBackdrop(100, 40, 0, 0, 0);
  const b = composeBackdrop(100, 40, 3.5, 0, 0);
  const shifted = composeBackdrop(100, 40, 0, 0.9, -0.3);
  assert.equal(a.chars.length, 4000);
  assert.ok(a.chars.every(ch => ch.length === 1 && ch >= ' ' && ch <= '~'));
  const animDiffs = a.chars.reduce((n, ch, i) => n + (ch !== b.chars[i] ? 1 : 0), 0);
  const parallaxDiffs = a.chars.reduce((n, ch, i) => n + (ch !== shifted.chars[i] ? 1 : 0), 0);
  assert.ok(animDiffs > 40, `expected animated movement, got ${animDiffs}`);
  assert.ok(parallaxDiffs > 60, `expected parallax shift, got ${parallaxDiffs}`);

  // Directional edge detection and transparent-cell culling in asciiFromSamples
  const SX = 2, SY = 2, cols = 2, rows = 1;
  const rgba = new Uint8ClampedArray(cols * SX * rows * SY * 4);
  // Cell 0: transparent; Cell 1: dark left half, bright right half -> vertical edge '|'
  for (let y = 0; y < SY; y++) {
    const kR = (y * (cols * SX) + 3) * 4;
    const kL = (y * (cols * SX) + 2) * 4;
    rgba[kL] = 10; rgba[kL + 1] = 10; rgba[kL + 2] = 10; rgba[kL + 3] = 255;
    rgba[kR] = 240; rgba[kR + 1] = 240; rgba[kR + 2] = 240; rgba[kR + 3] = 255;
  }
  const conv = asciiFromSamples(rgba, cols, rows, SX, SY, { edge: 0.14 });
  assert.equal(conv.chars[0], ' ');
  assert.equal(conv.chars[1], '|');
});
