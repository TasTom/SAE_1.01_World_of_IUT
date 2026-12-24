import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blenderInvocation, loadAsset, parseOptions } from '../tools/render-lowpoly-sprites.mjs';
import { buildReviewHtml, parsePreviewOptions } from '../tools/convert-lowpoly-preview.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const manifest = resolve(root, 'assets/lowpoly/assets.json');

test('the traveler source is an elevated top-down three-frame strip in four directions', async () => {
  const { asset } = await loadAsset(manifest, 'traveler');
  assert.deepEqual(Object.keys(asset.directions), ['down', 'right', 'up', 'left']);
  assert.deepEqual(new Set(Object.values(asset.directions)), new Set([0, 90, 180, 270]));
  assert.equal(asset.columns, 3);
  assert.equal(asset.frameWidth * asset.columns, 720);
  assert.equal(asset.frameHeight, 160);
  assert.equal(asset.ascii.detail, 180);
  assert.deepEqual([asset.ascii.frameWidth, asset.ascii.frameHeight], [60, 40]);
  assert.ok(asset.camera.elevationDegrees > 45 && asset.camera.elevationDegrees < 90);
});

test('the Blender command keeps the source render and site conversion separate', async () => {
  const { asset } = await loadAsset(manifest, 'traveler');
  const options = parseOptions([
    '--asset', 'traveler',
    '--manifest', manifest,
    '--output-dir', resolve(root, 'artifacts/lowpoly-poses/test'),
    '--blender', 'blender-test.exe',
  ]);
  const invocation = blenderInvocation(options);
  assert.equal(invocation.file, 'blender-test.exe');
  assert.ok(invocation.args.includes('--background'));
  assert.ok(invocation.args.includes('--factory-startup'));
  assert.equal(invocation.args.at(-1), resolve(root, 'artifacts/lowpoly-poses/test'));
  assert.equal(asset.ascii.charset, 'Dense');
  assert.equal(asset.ascii.color, true);
  assert.equal(asset.ascii.invert, false);
});

test('invalid asset identifiers are rejected before starting Blender', async () => {
  await assert.rejects(() => loadAsset(manifest, 'missing'), /inconnu/i);
  assert.throws(() => parseOptions(['--asset']), /Valeur absente/i);
});

test('the detailed trial preserves the original settings and records a brighter close-up', async () => {
  const original = (await loadAsset(manifest, 'traveler')).asset;
  const trial = (await loadAsset(resolve(root, 'assets/lowpoly/traveler-detailed.json'), 'traveler')).asset;
  assert.equal(original.camera.orthographicScale, 2.35);
  assert.ok(trial.camera.orthographicScale < original.camera.orthographicScale);
  assert.equal(trial.camera.elevationDegrees, original.camera.elevationDegrees);
  assert.ok(trial.lighting.exposure > -0.15);
  assert.deepEqual([trial.ascii.detail, trial.ascii.frameWidth, trial.ascii.frameHeight], [240, 80, 27]);
  assert.deepEqual(trial.directions, original.directions);
});

test('the proportions trial is explicit and does not alter the original model', async () => {
  const original = (await loadAsset(manifest, 'traveler')).asset;
  const trial = (await loadAsset(resolve(root, 'assets/lowpoly/traveler-proportions.json'), 'traveler')).asset;
  assert.equal(original.modelScale, undefined);
  assert.deepEqual(trial.modelScale, [0.8, 0.8, 1.16]);
  assert.deepEqual(trial.directions, original.directions);
  assert.equal(trial.camera.elevationDegrees, original.camera.elevationDegrees);
});

test('the low-poly review keeps raster sources separate from ASCII game data', () => {
  const report = {
    format: 'vaeloria-lowpoly-sprite-source-v1',
    asset: 'traveler',
    renderer: 'Blender 5.2.1 LTS',
    camera: { elevationDegrees: 58 },
    outputs: [{ direction: 'down', file: 'traveler-down-source.png' }],
  };
  const previews = {
    down: { width: 2, height: 2, lines: ['  ', '+@'], colors: [['#000000', '#000000'], ['#996633', '#dddddd']] },
  };
  const html = buildReviewHtml(report, previews, { down: Buffer.from('source') });
  assert.match(html, /contrôle local Pillow/i);
  assert.match(html, /Image to ASCII/);
  assert.match(html, /data:image\/png;base64,c291cmNl/);
  assert.match(html, />\+<\/span>/);
  assert.equal(parsePreviewOptions(['--input', 'one']).width, 180);
});
