import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROP_BIOMES,
  propBiomeFor,
  propDisplayColors,
  propOcclusionAlpha,
  propVariation,
  stablePropHash,
} from '../src/prop-variation.mjs';

test('prop variants are deterministic and remain inside presentation bounds', () => {
  const placement = { id: 'fen-entry-willow', asset: 'tree1', area: 'fen.wild' };
  const first = propVariation(placement);
  assert.deepEqual(propVariation(placement), first);
  assert.equal(first.biome, 'marsh');
  assert.ok(first.scale >= .96 && first.scale <= 1.04);
  assert.ok(Math.abs(first.offsetTiles) <= .075);
  assert.match(first.key, /^marsh:[mn]:-/);
});

test('only natural props may mirror and variation never mutates its sources', () => {
  const mirrored = { id: 'tree-a', asset: 'tree1', area: 'wild.wild' };
  const architectural = { id: 'column-a', asset: 'column', area: 'veil.crypt' };
  assert.equal(propVariation(mirrored).mirror, true);
  assert.equal(propVariation(architectural).mirror, false);
  const colors = ['#224433', '#8a6b43', '#d9d2b4'];
  const copy = [...colors];
  const variation = propVariation(mirrored);
  const result = propDisplayColors(colors, variation);
  assert.deepEqual(colors, copy);
  assert.equal(result.length, colors.length);
  assert.ok(result.every(color => /^#[0-9a-f]{6}$/.test(color)));
  assert.notDeepEqual(result, colors);
});

test('complete houses keep their exact scale and ground anchor', () => {
  for (const asset of ['cottage', 'townhouse']) {
    const variation = propVariation({ id: `house-plan-village-${asset}`, asset, area: 'village' });
    assert.equal(variation.scale, 1, asset);
    assert.equal(variation.offsetTiles, 0, asset);
    assert.equal(variation.mirror, false, asset);
    assert.equal(variation.hue, 0, asset);
    assert.equal(variation.saturation, 0, asset);
    assert.equal(variation.lightness, 0, asset);
  }
});

test('biome resolution covers every fixed region and generated floor', () => {
  assert.deepEqual([...PROP_BIOMES].sort(), [
    'citadel', 'coast', 'crystal', 'desert', 'dungeon', 'forest',
    'marsh', 'moor', 'peaks', 'snow', 'valombre', 'volcanic',
  ].sort());
  const cases = {
    village: 'valombre',
    forest: 'valombre',
    abbey: 'valombre',
    'fen.town': 'marsh',
    'peaks.wild': 'peaks',
    'coast.keep': 'coast',
    'dunes.shrine': 'desert',
    'frost.crypt': 'snow',
    'wild.wild': 'forest',
    'ash.keep': 'volcanic',
    'veil.town': 'crystal',
    'moor.town': 'moor',
    crossroads: 'citadel',
    citadel: 'citadel',
    'rift-2': 'dungeon',
  };
  for (const [area, biome] of Object.entries(cases)) assert.equal(propBiomeFor(area), biome, area);
  assert.equal(stablePropHash('same'), stablePropHash('same'));
  assert.notEqual(stablePropHash('same'), stablePropHash('other'));
});

test('large props fade only when the hero stands behind their opaque silhouette', () => {
  const frame = {
    width: 64, height: 32,
    glyphs: new Uint8Array(64 * 32).fill(124),
    coverage: new Uint8Array(64 * 32).fill(255),
    anchor: { x: 32, y: 31 },
  };
  const tree = { asset: 'tree1', x: 100, y: 120 };
  assert.equal(propOcclusionAlpha(tree, frame, 1, { x: 100, y: 100 }), .56);
  assert.equal(propOcclusionAlpha(tree, frame, 1, { x: 100, y: 130 }), 1);
  assert.equal(propOcclusionAlpha(tree, frame, 1, { x: 200, y: 100 }), 1);
  assert.equal(propOcclusionAlpha(tree, frame, .14, { x: 100, y: 100 }), 1);
});

test('houses opt into occlusion even below the historical height threshold', () => {
  const frame = {
    width: 96, height: 48,
    glyphs: new Uint8Array(96 * 48).fill(124),
    coverage: new Uint8Array(96 * 48).fill(255),
    anchor: { x: 48, y: 37 },
  };
  // The renderer passes the tile anchor converted to character coordinates.
  const anchor = { x: 11.5 * 8, y: 9 * 4 };
  const house = { asset: 'cottage', occluder: true };
  assert.equal(propOcclusionAlpha(house, frame, .25, { x: 92, y: 34 }, anchor), .56);
  assert.equal(propOcclusionAlpha(house, frame, .25, { x: 92, y: 38 }, anchor), 1);
  assert.equal(propOcclusionAlpha(house, frame, .25, { x: 60, y: 34 }, anchor), 1);
  assert.equal(propOcclusionAlpha({ asset: 'cottage' }, frame, .25, { x: 92, y: 34 }, anchor), 1);
});
