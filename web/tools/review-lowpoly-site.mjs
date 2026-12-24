import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const directoryIndex = process.argv.indexOf('--input');
if (directoryIndex !== -1 && (!process.argv[directoryIndex + 1] || process.argv[directoryIndex + 1].startsWith('--'))) {
  throw new Error('Valeur absente pour --input.');
}
const folder = directoryIndex === -1
  ? resolve(web, 'artifacts/lowpoly-poses/traveler-review/website-20261031')
  : resolve(process.argv[directoryIndex + 1]);
const directions = [['down', 'Face'], ['right', 'Droite'], ['up', 'Dos'], ['left', 'Gauche']];
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const brighten = color => '#' + [1, 3, 5].map(offset =>
  Math.min(255, Math.round((255 * (parseInt(color.slice(offset, offset + 2), 16) / 255) ** 0.45) / 17) * 17)
    .toString(16).padStart(2, '0')).join('');
const cards = [];
const provenance = { conversion: { provider: 'https://imagetoascii.app/', detail: 240, charset: 'Dense', invert: false, color: true, width: 240, height: 27 }, preprocessing: 'Aucune deformation : conversion directe des planches Blender originales.', visualReview: 'pending', approvedForGame: false, directions: {} };

for (const [direction, label] of directions) {
  const original = resolve(folder, `../traveler-${direction}-source.png`);
  const exported = resolve(folder, `${direction}-240.html`);
  const data = JSON.parse(await readFile(resolve(folder, `${direction}-240.json`), 'utf8'));
  const [rawImage, html] = await Promise.all([readFile(original), readFile(exported)]);
  if (data.width !== 240 || data.height !== 27 || data.sourceSha256 !== sha(rawImage) ||
      data.lines.length !== 27 || data.colors.length !== 27 ||
      data.lines.some(line => line.length !== 240 || /[^\x20-\x7e]/.test(line)) ||
      data.colors.some(row => row.length !== 240 || row.some(color => !/^#[0-9a-f]{6}$/i.test(color)))) {
    throw new Error(`Grille ou provenance invalide : ${direction}.`);
  }
  const frameHashes = Array.from({ length: 3 }, (_, frame) =>
    sha(data.lines.map(line => line.slice(frame * 80, (frame + 1) * 80)).join('\n')));
  if (new Set(frameHashes).size !== 3) throw new Error(`Poses identiques : ${direction}.`);
  const frames = Array.from({ length: 3 }, (_, frame) => {
    const lines = data.lines.map((line, y) => {
      let output = '', run = '', color = null;
      const flush = () => { if (run) output += `<span style="color:${color}">${escape(run)}</span>`; };
      for (let x = frame * 80; x < (frame + 1) * 80; x++) {
        const next = brighten(data.colors[y][x]);
        if (next !== color) { flush(); color = next; run = ''; }
        run += line[x];
      }
      flush();
      return output;
    }).join('\n');
    return `<pre class="frame${frame ? '' : ' active'}" aria-label="${label}, pose ${frame + 1}">${lines}</pre>`;
  }).join('');
  cards.push(`<section><h2>${label}</h2><img src="../traveler-${direction}-source.png" alt="Planche Blender ${label}"><div class="sprite" aria-label="Animation ASCII ${label}">${frames}</div></section>`);
  provenance.directions[direction] = { sourceSha256: sha(rawImage), htmlSha256: sha(html), sheet: `${direction}-240.json`, frameWidth: 80, frameHeight: 27 };
}

const page = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vaeloria - revue des sprites low-poly ASCII</title>
<style>body{margin:0;background:#111820;color:#e9deca;font:16px system-ui,sans-serif}main{max-width:1300px;margin:auto;padding:24px}h1{color:#efcf91}p{line-height:1.5}button{padding:9px 14px;background:#dfba78;color:#21190e;border:0;border-radius:4px;cursor:pointer}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:16px}section{padding:16px;background:#202831;border:1px solid #51606a}section img{width:100%;height:auto;background:#090d11;display:block}.sprite{height:330px;display:grid;place-items:center;background:#090d11;overflow:auto}.frame{display:none;margin:0;font:10px/10px monospace;white-space:pre}.frame.active{display:block}small{color:#b9c1c2}</style>
<main><h1>Voyageur : revue low-poly vers ASCII</h1><p>Quatre vues Blender et leurs trois poses ASCII colorées, exportées depuis Image to ASCII. Sources originales non déformées : 240 × 27 par planche, soit 80 × 27 par pose. L'aperçu éclaircit les couleurs (gamma 0,45, comme le voyageur actuel) sans changer les caractères ; les exports originaux restent intacts. Cette revue ne modifie pas les sprites du jeu.</p><p><button id="pause">Mettre en pause</button> <small>Les proportions, la lisibilité et le mouvement sont à valider avant intégration.</small></p><div class="grid">${cards.join('')}</div></main>
<script>let step=0,paused=false;document.querySelector('#pause').addEventListener('click',e=>{paused=!paused;e.target.textContent=paused?'Reprendre':'Mettre en pause'});setInterval(()=>{if(paused)return;step=(step+1)%4;let f=[0,1,0,2][step];document.querySelectorAll('.sprite').forEach(s=>s.querySelectorAll('.frame').forEach((x,i)=>x.classList.toggle('active',i===f)))},300)</script></html>`;
await writeFile(resolve(folder, 'review.html'), page, 'utf8');
await writeFile(resolve(folder, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n', 'utf8');
console.log('Revue et provenance créées pour quatre orientations et douze poses.');
