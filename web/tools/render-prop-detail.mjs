// Re-render the prop and house libraries for the detailed ASCII conversion.
//
// The first pass rendered every model with `--rebuild-shaded-materials
// --material-emission 0.25` and an exposure of +0.45. Twenty-five percent of
// the base colour added as emission lifts every facet into the top of the
// range: a tree came back at 249-252 luminance across its whole canopy, so the
// converter had nothing left to draw but one flat mark. This pass keeps the
// same camera, materials and freestyle contour but renders them lit, and at a
// larger frame than the conversion grid so the downsampling has something to
// average.
//
//   node tools/render-prop-detail.mjs [--library props|houses|all] [--stamp 20261105]
import { spawnSync } from 'node:child_process';
import { access, mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const blender = process.env.BLENDER_PATH || 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
const script = join(root, 'tools/lowpoly/render_static_prop.py');

const flag = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? fallback : process.argv[at + 1];
};
const library = flag('library', 'all');
const stamp = flag('stamp', '20261105');
const frameSize = Number(flag('frame-size', 640));
// Lit, not emissive. At -0.9 the canopy's bright facet lands near 210 and its
// shadowed one near 60, which is the range a glyph ramp can actually describe.
const exposure = Number(flag('exposure', -0.9));
const emission = Number(flag('emission', 0.03));

const libraries = library === 'all' ? ['props', 'houses'] : [library];
await access(blender);
const jobs = [];
for (const name of libraries) {
  const file = JSON.parse(await readFile(join(root, `assets/lowpoly/${name}.json`), 'utf8'));
  for (const [id, asset] of Object.entries(file.assets)) {
    jobs.push({ id, source: asset.source, renderDir: asset.renderDir });
  }
}
console.log(`Render ${jobs.length} modeles (${frameSize}px, exposition ${exposure})`);

let done = 0;
const failures = [];
for (const job of jobs) {
  const outputDir = join(root, job.renderDir.replace(/-\d{8}$/, `-${stamp}`));
  await mkdir(outputDir, { recursive: true });
  const result = spawnSync(blender, [
    '--background', '--factory-startup', '--python', script, '--',
    '--glb', join(root, job.source),
    '--output-dir', outputDir,
    '--name', job.id,
    '--frame-width', String(frameSize),
    '--frame-height', String(frameSize),
    '--exposure', String(exposure),
    '--rebuild-shaded-materials',
    '--material-emission', String(emission),
  ], { cwd: resolve(root, '..'), encoding: 'utf8', windowsHide: true, timeout: 600000 });
  done += 1;
  if (result.status !== 0 || !result.stdout.includes('STATIC_PROP_RESULT=')) {
    failures.push(job.id);
    console.log(`${done}/${jobs.length} ${job.id}: ECHEC ${result.status ?? result.error?.message ?? ''}`);
    continue;
  }
  console.log(`${done}/${jobs.length} ${job.id} -> ${outputDir.split(/[\\/]/).slice(-1)[0]}`);
}
if (failures.length) {
  console.log(`\n${failures.length} echec(s): ${failures.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log('\nTous les modeles ont ete rendus.');
}
