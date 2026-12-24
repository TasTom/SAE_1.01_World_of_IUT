// Build the review page for complete house prefabs that are not yet published.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localAsciiStaticFrames } from '../../src/local-ascii-asset.mjs';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const data = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/houses.json'), 'utf8'));
const directions = ['down', 'right', 'up', 'left'];

if (data.schemaVersion !== 1 || !['preview-only', 'published-local'].includes(data.status)) {
  throw new Error('Le manifeste de maisons doit rester en revue.');
}
for (const [id, house] of Object.entries(data.assets)) {
  const source = await readFile(resolve(webRoot, house.source));
  const digest = createHash('sha256').update(source).digest('hex');
  if (digest !== house.sourceSha256) throw new Error(`Hash source invalide : ${id}`);
  const report = JSON.parse(await readFile(resolve(webRoot, house.renderDir, 'report.json'), 'utf8'));
  if (report.outputs?.length !== 4 || report.frameSize?.[0] !== 512 || report.frameSize?.[1] !== 512) {
    throw new Error(`Rendu de maison invalide : ${id}`);
  }
  const manifest = JSON.parse(await readFile(resolve(webRoot, house.asciiManifest), 'utf8'));
  if (manifest.frames?.length !== 4 || manifest.settings?.width !== 96 || manifest.settings?.height !== 48) {
    throw new Error(`Conversion de maison invalide : ${id}`);
  }
  localAsciiStaticFrames(manifest);
  if (!['pending-collision-review', 'activated-in-game-2026-11-04'].includes(house.placementStatus)) {
    throw new Error(`Statut de placement invalide : ${id}`);
  }
  if (!house.footprint || house.footprint.width < 1 || house.footprint.height < 1 ||
      house.footprint.entrance.x < 0 || house.footprint.entrance.x >= house.footprint.width ||
      house.footprint.entrance.y < 0 || house.footprint.entrance.y > house.footprint.height) {
    throw new Error(`Empreinte invalide : ${id}`);
  }
}

const cards = Object.entries(data.assets).map(([id, house]) => `<article class="card" data-house="${id}">
  <header><div><h2>${house.label}</h2><span>${id} / ${house.placementStatus}</span></div>
  <code>${house.footprint.width} x ${house.footprint.height}</code></header>
  <div class="views"><section><h3>Source 512 x 512</h3><img data-source alt=""></section>
  <section><h3>ASCII 96 x 48</h3><canvas width="384" height="384" role="img"></canvas></section></div>
  <p>Empreinte proposee : ${house.footprint.width} cases de large, ${house.footprint.height} de profondeur.
  Entree logique : x=${house.footprint.entrance.x}, y=${house.footprint.entrance.y}.
  Publie localement dans les villes ; empreinte 3 x 3 du modele, posee par moitie de facade 4 x 3.</p>
</article>`).join('\n');

const page = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vaeloria - maisons en revue</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#08100e;color:#ece3d2;font:16px/1.55 system-ui,sans-serif}main{max-width:1280px;margin:auto;padding:28px}h1{font:36px Georgia,serif;color:#e8c381;margin:0}p{color:#b9c8b8}.warning{padding:12px 15px;border-left:4px solid #d08a5b;background:#241814}.controls{display:flex;gap:8px;flex-wrap:wrap;margin:22px 0}button{border:1px solid #617c70;background:#253934;color:#f4ecde;padding:8px 12px;cursor:pointer}button[aria-pressed=true]{border-color:#d2ad73;background:#80623c}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.card{padding:15px;border:1px solid #31453e;background:linear-gradient(#172521,#0d1714)}.card header{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.card h2{font:24px Georgia,serif;color:#f1dfb3;margin:0}.card header span{display:block;color:#9eb09f;font-size:12px}.card code{color:#e7c785}.views{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.views section{padding:8px;background:#050b0a;border:1px solid #24352f}.views h3{margin:0 0 6px;font:12px system-ui;text-transform:uppercase;color:#96a99b;letter-spacing:.08em}.card img,.card canvas{display:block;width:100%;height:auto;aspect-ratio:1/1;background:#000;image-rendering:auto}.card p{font-size:13px;color:#c3bda9;margin:8px 0 0}@media(max-width:850px){.grid{grid-template-columns:1fr}}@media(max-width:500px){.views{grid-template-columns:1fr}}
</style></head><body><main><h1>Maisons complètes — revue d'empreinte</h1>
<p>Quatre volumes complets sont publiés localement dans les villes. Cette page reste séparée du jeu : elle montre les rendus sources, les conversions ASCII et l'empreinte nominale de chaque modèle.</p>
<p class="warning">Statut des placements : <strong>activated-in-game-2026-11-04</strong>. Les empreintes 3 x 3 décrivent le modèle ; chaque sprite est ensuite posé dans une moitié de façade 4 x 3, sans nouvelle case bloquée.</p>
<div class="controls"><button data-facing="down" aria-pressed="true">Face</button><button data-facing="right" aria-pressed="false">Droite</button><button data-facing="up" aria-pressed="false">Dos</button><button data-facing="left" aria-pressed="false">Gauche</button></div>
<div class="grid">${cards}</div>
<p><a href="../">Revenir au jeu</a> · <a href="../../assets/lowpoly/houses.json">Manifeste des maisons</a></p></main>
<script type="module">
import {localAsciiStaticFrames} from '../../src/local-ascii-asset.mjs';
import {drawActor} from '../../src/pilot-actors.mjs';
const library=await (await fetch('../../assets/lowpoly/houses.json')).json();
const entries=[];
for(const [id,house] of Object.entries(library.assets)){
  const card=document.querySelector('[data-house="'+id+'"]');
  const manifest=await (await fetch('../../'+house.asciiManifest)).json();
  entries.push({house,card,image:card.querySelector('[data-source]'),canvas:card.querySelector('canvas'),frames:localAsciiStaticFrames(manifest)});
}
let facing='down';
function draw(){
  for(const entry of entries){
    entry.image.src='../../'+entry.house.renderDir+'/frames/'+facing+'.png';
    entry.image.alt=entry.house.label+', vue '+facing;
    const canvas=entry.canvas,ctx=canvas.getContext('2d');ctx.fillStyle='#050b0a';ctx.fillRect(0,0,canvas.width,canvas.height);
    drawActor(ctx,entry.frames[facing],4,8);
    canvas.setAttribute('aria-label',entry.house.label+' en ASCII, vue '+facing);
  }
}
document.querySelectorAll('[data-facing]').forEach(button=>button.addEventListener('click',()=>{
  facing=button.dataset.facing;
  document.querySelectorAll('[data-facing]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  draw();
}));
draw();
</script></body></html>`;

const output = resolve(webRoot, 'artifacts/house-prefab-review-20261104/index.html');
await mkdir(dirname(output), { recursive: true });
await writeFile(output, page, 'utf8');
console.log(output);
