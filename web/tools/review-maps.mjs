// Optional local comparison, outside the game runtime. Capture before.json before editing.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { WORLD } from '../src/world.mjs';

const regional = process.argv.includes('--regions');
const folder = new URL(regional ? '../artifacts/region-review/' : '../artifacts/map-review/', import.meta.url);
await mkdir(folder, { recursive: true });
let before;
try { before = JSON.parse(await readFile(new URL('before.json', folder), 'utf8')); }
catch { console.error('Missing before.json in ' + fileURLToPath(folder) + '. Capture the old maps before changing their scenery.'); process.exit(1); }
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function render(a) {
  const entities = new Map(a.entities.map(e => [e.x + ',' + e.y, e]));
  const rows = a.tiles.map((row, y) => row.map((char, x) => {
    const e = entities.get(x + ',' + y);
    const color = e ? e.type === 'enemy' ? 'enemy' : e.type === 'portal' ? 'portal' : 'npc' : a.colors[y][x];
    return `<span class="${color}">${esc(e?.glyph || char)}</span>`;
  }).join('')).join('\n');
  return `<pre class="map" aria-label="Carte de ${esc(a.name)}">${rows}</pre>`;
}
const intentions = regional ? {
  'fen.town': 'Pont-Saule : chaussees de bois, pilotis et treuils d eclusiers au-dessus des sols detrempes.',
  'fen.wild': 'Une chaussee irreguliere traverse les roselieres et dessert une ancienne plateforme.',
  'fen.shrine': 'Les axes des anciens parterres emergent encore du jardin englouti.',
  'fen.crypt': 'Deux chenaux limoneux traversent la salle des vannes ; une passerelle dessert les machines.',
  'fen.keep': 'Un passage brise rejoint le dais du roi, entre les salles gagnees par la vase.',
  'peaks.town': 'Forgehaute : terrasses, escaliers, toitures de cuivre et fours de la forge.',
  'peaks.wild': 'La piste du col serpente entre les courbes de niveau et les affleurements de minerai.',
  'peaks.shrine': 'Un sol de bronze grave entoure le lieu de la cloche, sous la terrasse des memoires.',
  'peaks.crypt': 'Voie de roulage, embranchements et cuivre apparent dans les galeries.',
  'peaks.keep': 'Des anneaux de pierre et de metal entourent le coeur mecanique de la montagne.',
} : {
  village: 'Une place centrale, quatre toitures, des jardins et une rive continue.',
  forest: 'Des clairieres asymetriques, un sous-bois discret et des sentiers sinueux.',
  abbey: 'Une nef dallee, des piliers vus du dessus et des chapelles usees.',
};
const sections = Object.keys(intentions).map(id => `<section id="${id}"><h2>${esc(WORLD[id].name)}</h2><p>${intentions[id]}</p><div class="pair"><figure><figcaption>Avant</figcaption>${render(before[id])}</figure><figure><figcaption>Apres</figcaption>${render(WORLD[id])}</figure></div></section>`).join('');
const nav = Object.keys(intentions).map(id => `<a href="#${id}">${esc(WORLD[id].name)}</a>`).join('');
await writeFile(new URL('index.html', folder), `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Vaeloria / Revue des cartes</title><link rel="stylesheet" href="../../style.css"><style>body{max-width:1500px;margin:auto;padding:30px}h1{color:var(--gold);margin-bottom:12px}h2{color:var(--gold)}section{margin:32px 0;border-top:1px solid var(--line);padding-top:24px}section p{color:var(--muted);margin:8px 0 20px}nav{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:24px;font-size:13px}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}figure{margin:0;overflow:auto;background:#0c110e;padding:14px}figcaption{color:var(--muted);margin-bottom:14px}.map{font-size:13px;line-height:1.18;margin:0}@media(max-width:1100px){.pair{grid-template-columns:1fr}}a{color:var(--gold)}</style><h1>${regional ? 'Marches noyees et Monts de Fer' : 'Valombre'} / Decors jouables</h1><p>ASCII colore, vue du dessus. Collisions, passages et quetes conserves.</p><a href="../../">Ouvrir le jeu</a><nav aria-label="Lieux compares">${nav}</nav>${sections}</html>`);
console.log(fileURLToPath(new URL('index.html', folder)));
