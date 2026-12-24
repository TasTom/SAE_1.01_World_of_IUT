import { access, mkdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultManifest = resolve(root, 'assets/lowpoly/assets.json');
const renderer = resolve(root, 'tools/lowpoly/render_sprite_sheet.py');

function option(args, name, fallback) {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Valeur absente pour ${name}.`);
  return args[index + 1];
}

export function parseOptions(args) {
  const asset = option(args, '--asset', 'traveler');
  const manifest = resolve(option(args, '--manifest', defaultManifest));
  const outputDir = resolve(option(args, '--output-dir', resolve(root, 'artifacts/lowpoly-poses', `${asset}-${Date.now()}`)));
  const blender = option(args, '--blender', process.env.BLENDER_PATH || defaultBlenderPath());
  return { asset, manifest, outputDir, blender, saveBlend: args.includes('--save-blend') };
}

function defaultBlenderPath() {
  return process.platform === 'win32'
    ? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe'
    : 'blender';
}

export async function loadAsset(manifestPath, id) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const asset = manifest.assets?.[id];
  if (!asset) throw new Error(`Asset low-poly inconnu : ${id}.`);
  if (!Number.isInteger(asset.frameWidth) || !Number.isInteger(asset.frameHeight) || asset.columns !== 3) {
    throw new Error('Format de planche invalide : trois cadres entiers sont requis.');
  }
  if (Object.keys(asset.directions || {}).join(',') !== 'down,right,up,left') {
    throw new Error('Les quatre directions doivent etre declarees dans l ordre down,right,up,left.');
  }
  if (!(asset.camera?.elevationDegrees > 45 && asset.camera.elevationDegrees < 90)) {
    throw new Error('La camera doit rester top-down sans devenir une vue verticale.');
  }
  if (asset.modelScale !== undefined && (!Array.isArray(asset.modelScale) ||
      asset.modelScale.length !== 3 || asset.modelScale.some(n => !Number.isFinite(n) || n <= 0))) {
    throw new Error('L echelle du modele doit contenir trois nombres positifs.');
  }
  return { manifest, asset };
}

export function blenderInvocation({ blender, manifest, asset, outputDir, saveBlend }) {
  return {
    file: blender,
    args: [
      '--background',
      '--factory-startup',
      '--python',
      renderer,
      '--',
      '--manifest',
      manifest,
      '--asset',
      asset,
      '--output-dir',
      outputDir,
      ...(saveBlend ? ['--save-blend'] : []),
    ],
  };
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  await loadAsset(options.manifest, options.asset);
  await access(options.blender);
  await mkdir(options.outputDir, { recursive: true });
  const invocation = blenderInvocation(options);
  const result = spawnSync(invocation.file, invocation.args, {
    cwd: resolve(root, '..'),
    encoding: 'utf8',
    windowsHide: true,
    timeout: 180000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Blender a echoue (${result.status}).\n${result.stdout}\n${result.stderr}`);
  }
  const marker = result.stdout.split(/\r?\n/).find(line => line.startsWith('LOWPOLY_RESULT='));
  if (!marker) throw new Error(`Blender n a pas produit de manifeste de sortie.\n${result.stdout}\n${result.stderr}`);
  console.log(JSON.stringify(JSON.parse(marker.slice('LOWPOLY_RESULT='.length)), null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  });
}
