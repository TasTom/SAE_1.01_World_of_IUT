import { spawnSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const converter = resolve(root, 'tools/convert-image-ascii.py');
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function option(args, name, fallback) {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Valeur absente pour ${name}.`);
  return args[index + 1];
}

export function parsePreviewOptions(args) {
  const inputDir = resolve(option(args, '--input', resolve(root, 'artifacts/lowpoly-poses/traveler-review')));
  return {
    inputDir,
    outputDir: resolve(option(args, '--output-dir', resolve(inputDir, 'preview'))),
    python: option(args, '--python', process.env.PYTHON_PATH || 'python'),
    width: Number(option(args, '--width', '180')),
    gamma: Number(option(args, '--gamma', '0.85')),
    cellAspect: Number(option(args, '--cell-aspect', '1')),
  };
}

export function coloredAscii(art) {
  return art.lines.map((line, y) => {
    let output = '', run = '', color = art.colors[y][0];
    const flush = () => {
      if (run) output += `<span style="color:${escapeHtml(color)}">${escapeHtml(run)}</span>`;
      run = '';
    };
    for (let x = 0; x < line.length; x += 1) {
      const next = art.colors[y][x];
      if (next !== color) {
        flush();
        color = next;
      }
      run += line[x];
    }
    flush();
    return output;
  }).join('\n');
}

export function buildReviewHtml(report, previews, images) {
  const cards = report.outputs.map(output => {
    const preview = previews[output.direction];
    const source = images[output.direction].toString('base64');
    return `<article class="review-card">
      <header><div><p class="eyebrow">${escapeHtml(output.direction)}</p><h2>${escapeHtml(output.direction)} · ${artSize(preview)}</h2></div><a href="preview-${escapeHtml(output.direction)}/ascii-${escapeHtml(String(preview.width))}.html">Rapport local</a></header>
      <div class="comparison">
        <figure><figcaption>Blender ${escapeHtml(report.renderer.replace(/^Blender\s*/, ''))}</figcaption><img alt="Rendu low-poly ${escapeHtml(output.direction)}" src="data:image/png;base64,${source}"></figure>
        <figure><figcaption>ASCII couleur · conversion Pillow, revue pending</figcaption><pre class="ascii">${coloredAscii(preview)}</pre></figure>
      </div>
    </article>`;
  }).join('\n');

  return `<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vaeloria — revue low-poly vers ASCII</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#080d0d;color:#ddd7c3;font:15px/1.5 system-ui,sans-serif}
main{max-width:1680px;margin:auto;padding:28px}h1,h2,p{margin:0}h1{font:500 28px/1.2 Georgia,serif;color:#e0bd78}
header.top{display:flex;gap:24px;justify-content:space-between;align-items:end;margin-bottom:24px}.lead{max-width:900px;color:#aab5a5;margin-top:8px}
.badge{border:1px solid #745b32;color:#e0bd78;padding:8px 11px;white-space:nowrap}
.review-card{border:1px solid #263531;background:#0c1312;margin:18px 0;padding:18px}.review-card header{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.review-card h2{font:500 20px/1.2 Georgia,serif}.eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#7f9b91}.review-card a{color:#d5bb83}
.comparison{display:grid;grid-template-columns:minmax(280px,1fr) minmax(520px,2fr);gap:18px;align-items:start}.comparison figure{margin:0;min-width:0}
figcaption{color:#84978f;margin-bottom:6px}img{display:block;width:100%;background:#000;border:1px solid #18231f}
.ascii{margin:0;background:#000;overflow:auto;border:1px solid #18231f;padding:12px;color:#d9d3bf;
font:8px/8px "Cascadia Mono",Consolas,monospace;letter-spacing:0;white-space:pre;font-variant-ligatures:none}
.note{margin-top:18px;color:#92a198;max-width:1000px}@media(max-width:1000px){main{padding:14px}.comparison{grid-template-columns:1fr}.ascii{font-size:6px;line-height:6px}}
</style>
<main><header class="top"><div><h1>Vaeloria — revue low-poly vers ASCII</h1>
<p class="lead">Quatre orientations et trois poses issues du même modèle Blender, caméra orthographique fixe à ${escapeHtml(String(report.camera.elevationDegrees))}°. La conversion ci-dessous est un contrôle local Pillow ; l’asset de production devra encore passer par Image to ASCII.</p></div><span class="badge">artifact: ${escapeHtml(report.asset)} · revue pending</span></header>
${cards}<p class="note">Les PNG servent uniquement à comparer le rendu source dans cette galerie ignorée par Git. Le jeu consommera uniquement les caractères ASCII et les couleurs RGB après export validé.</p></main></html>`;
}

function artSize(art) {
  return `${art.width} × ${art.height}`;
}

async function main() {
  const options = parsePreviewOptions(process.argv.slice(2));
  const reportPath = resolve(options.inputDir, 'report.json');
  const report = JSON.parse(await readFile(reportPath, 'utf8'));
  if (report.format !== 'vaeloria-lowpoly-sprite-source-v1') throw new Error('Rapport low-poly incompatible.');
  await mkdir(options.outputDir, { recursive: true });
  const previews = {}, images = {};
  for (const output of report.outputs) {
    const source = resolve(options.inputDir, output.file);
    const destination = resolve(options.outputDir, `preview-${output.direction}`);
    const result = spawnSync(options.python, [
      converter,
      source,
      '--width', String(options.width),
      '--cell-aspect', String(options.cellAspect),
      '--gamma', String(options.gamma),
      '--output-dir', destination,
    ], { cwd: resolve(root, '..'), encoding: 'utf8', windowsHide: true });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Conversion ${output.direction} echouee.\n${result.stdout}\n${result.stderr}`);
    previews[output.direction] = JSON.parse(await readFile(resolve(destination, `ascii-${options.width}.json`), 'utf8'));
    images[output.direction] = await readFile(source);
  }
  const reviewPath = resolve(options.outputDir, 'review.html');
  await writeFile(reviewPath, buildReviewHtml(report, previews, images));
  console.log(JSON.stringify({ review: reviewPath, directions: Object.keys(previews), width: options.width }, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  });
}
