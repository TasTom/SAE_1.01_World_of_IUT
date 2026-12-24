// Experimental comparison using Glyph's actual brightness, dither and charset modules.
// Requires Node 24, Python/Pillow, and the pinned Glyph checkout documented in
// docs/ASCII_GLYPH_COMPARISON.md. Nothing generated here is loaded by the game.
import { spawnSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve('web/artifacts');
const glyph = resolve(root, 'research-glyph');
const expectedCommit = 'c127b773d8d17890109f156da768ab29898f2127';
const commit = spawnSync('git', ['-C', glyph, 'rev-parse', 'HEAD'], { encoding: 'utf8', windowsHide: true });
if (commit.status !== 0 || commit.stdout.trim() !== expectedCommit) throw new Error('Glyph checkout missing or not at the documented commit');
const { pixelBrightness, adjustBrightness } = await import(pathToFileURL(resolve(glyph, 'src/engine/brightness.ts')));
const { DITHER_FUNCTIONS } = await import(pathToFileURL(resolve(glyph, 'src/engine/dither.ts')));
const { getCharset, getCharForBrightness } = await import(pathToFileURL(resolve(glyph, 'src/engine/charsets.ts')));
const base = resolve(root, 'real-assets/quaternius/man-outfit-20261031');
const out = resolve(root, 'glyph-comparison-20261101');
await mkdir(out, { recursive: true });
const report = JSON.parse(await readFile(resolve(base, 'report.json'), 'utf8'));
const sources = report.outputs.map(item => resolve(base, 'frames', item.file));
const sample = spawnSync('python', [resolve('web/tools/sample-glyph-images.py'), ...sources], {
  encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, windowsHide: true,
});
if (sample.status !== 0) throw new Error(sample.stderr || 'Image sampling failed');
const images = JSON.parse(sample.stdout);
const methods = ['none', 'bayer', 'floyd-steinberg'];
const ramp = ' .:-=+*#%@';
const result = { format: 'vaeloria-glyph-comparison-v1', glyphCommit: expectedCommit,
  source: 'Quaternius RPG Character Pack, Blender outfit render', width: 60, height: 40,
  settings: { charset: ramp, brightness: 0, contrast: 1, ditherStrength: 0.25,
    sampling: 'Pillow BOX on transparent source composited on black', color: 'sampled RGB',
    denseVariant: 'Glyph detailed charset, brightness +0.20, no dither',
    note: 'Calls Glyph modules directly; sampling and comparison harness are project code, not Glyph UI.' },
  frames: [] };
for (let n = 0; n < images.length; n++) {
  const image = images[n];
  if (image.sha256 !== report.outputs[n].sha256) throw new Error(`Source hash mismatch: ${sources[n]}`);
  const brightness = Float32Array.from(image.pixels, ([r,g,b]) => pixelBrightness(r,g,b));
  const colors = image.pixels.map(([r,g,b]) => `#${[r,g,b].map(v => v.toString(16).padStart(2,'0')).join('')}`);
  const variants = {};
  for (const method of methods) {
    const values = DITHER_FUNCTIONS[method](brightness, 60, 40, 0.25);
    const chars = Array.from(values, value => getCharForBrightness(value, ramp));
    variants[method] = Array.from({length: 40}, (_, y) => chars.slice(y * 60, (y + 1) * 60).join(''));
  }
  const dense = getCharset('detailed', '');
  const chars = Array.from(brightness, value => getCharForBrightness(adjustBrightness(value, 0.20, 1), dense));
  variants['dense-bright'] = Array.from({length: 40}, (_, y) => chars.slice(y * 60, (y + 1) * 60).join(''));
  result.frames.push({ direction: report.outputs[n].direction, index: report.outputs[n].index,
    sourceSha256: report.outputs[n].sha256, colors: Array.from({length:40}, (_, y) => colors.slice(y*60, (y+1)*60)), variants });
}
await writeFile(resolve(out, 'glyph-frames.json'), JSON.stringify(result));
const review = spawnSync('python', [resolve('web/tools/review-glyph-comparison.py'), out, base], { encoding:'utf8', windowsHide:true });
if (review.status !== 0) throw new Error(review.stderr || 'Review generation failed');
console.log(review.stdout.trim());
