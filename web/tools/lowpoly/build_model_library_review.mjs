import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const manifestPath = resolve(webRoot, 'assets/lowpoly/models.json');
const outputPath = resolve(webRoot, 'artifacts/model-library-review-20261101/index.html');
const library = JSON.parse(await readFile(manifestPath, 'utf8'));

for (const [id, model] of Object.entries(library.models)) {
  const sourcePath = resolve(webRoot, model.source);
  const source = await readFile(sourcePath);
  const sha256 = createHash('sha256').update(source).digest('hex');
  if (sha256 !== model.sourceSha256) throw new Error(`Hash source incorrect pour ${id}.`);
  const reportPath = resolve(webRoot, model.renderDir, 'report.json');
  const report = JSON.parse(await readFile(reportPath, 'utf8'));
  if (report.outputs?.length !== 36 || report.previewOnly) {
    throw new Error(`Rendu complet absent pour ${id}.`);
  }
  if (report.sourceSha256 !== model.sourceSha256) {
    throw new Error(`Le rendu ${id} ne provient pas du modele declare.`);
  }
  const asciiPath = resolve(webRoot, model.asciiManifest);
  const ascii = JSON.parse(await readFile(asciiPath, 'utf8'));
  if (ascii.frames?.length !== 36) throw new Error(`Conversion ASCII incomplete pour ${id}.`);
  if (ascii.settings?.width !== library.conversion.width || ascii.settings?.height !== library.conversion.height) {
    throw new Error(`Dimensions ASCII inattendues pour ${id}.`);
  }
  const mapAscii = JSON.parse(await readFile(resolve(webRoot, model.asciiMapManifest), 'utf8'));
  if (mapAscii.frames?.length !== 36) throw new Error(`Conversion carte incomplete pour ${id}.`);
  if (mapAscii.settings?.width !== library.mapConversion.width ||
      mapAscii.settings?.height !== library.mapConversion.height) {
    throw new Error(`Dimensions carte inattendues pour ${id}.`);
  }
}

const page = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<title>Vaeloria - bibliotheque low-poly</title>
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#08100e;color:#e9e1ce;font:16px/1.5 system-ui,sans-serif}
main{max-width:1500px;margin:auto;padding:28px}
h1{margin:0;color:#e8c381;font:34px Georgia,serif}
p{max-width:1080px;color:#b9c6b8}
.controls{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}
button{padding:9px 13px;border:1px solid #617c70;background:#253934;color:#f5eddf;cursor:pointer}
button[aria-pressed=true]{border-color:#d2ad73;background:#80623c}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.card{margin:0;padding:14px;border:1px solid #30443d;background:linear-gradient(#172521,#0e1714)}
.card header{display:flex;justify-content:space-between;gap:12px;align-items:start}
.card h2{margin:0;font:24px Georgia,serif;color:#f1dfb3}
.badge{white-space:nowrap;padding:3px 8px;border:1px solid #a67a4b;color:#e4bc84;font-size:12px}
.views{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:12px}
.view{min-width:0;background:#050b0a;border:1px solid #24352f;padding:8px}
.view h3{margin:0 0 8px;font:13px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#95a898}
.source,.ascii{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:contain;background:#000}
.meta{margin:10px 0 0;color:#93a595;font-size:13px;overflow-wrap:anywhere}
.note{border-left:3px solid #b9874d;padding:10px 12px;background:#14201c}
.status{min-height:24px;color:#e2c48b}
a{color:#e8c381}
@media(max-width:900px){.grid{grid-template-columns:1fr}}
@media(max-width:540px){.views{grid-template-columns:1fr}}
</style>
</head>
<body>
<main>
<h1>Bibliotheque low-poly : creatures</h1>
<p>Quatre sources Quaternius CC0 rendues avec la meme camera top-down, puis converties localement en ASCII colore 90 × 60. Cette page est une revue de production : les sprites actuels du jeu restent inchanges jusqu'a validation.</p>
<div class="controls">
  <button data-facing="down" aria-pressed="true">Face</button>
  <button data-facing="right" aria-pressed="false">Droite</button>
  <button data-facing="up" aria-pressed="false">Dos</button>
  <button data-facing="left" aria-pressed="false">Gauche</button>
  <button data-resolution="detail" aria-pressed="true">ASCII detail 90 x 60</button>
  <button data-resolution="map" aria-pressed="false">ASCII carte 60 x 40</button>
  <button id="toggle" aria-pressed="true">Mettre la marche en pause</button>
  <button id="step">Image suivante</button>
  <span id="status" class="status" role="status"></span>
</div>
<div id="gallery" class="grid"></div>
<p class="note">Le loup est un candidat direct pour le loup de Valombre. La chauve-souris peut remplacer l'ombre ou le spectre. Le squelette est une base de gardien humanoide, et le dragon une base de boss massif. Ces correspondances ne sont pas encore publiees dans le jeu.</p>
<p><a href="../../">Revenir au jeu</a> · <a href="../../assets/lowpoly/models.json">Manifeste de la bibliotheque</a></p>
</main>
<script type="module">
import { localAsciiFrames } from '../../src/local-ascii-asset.mjs';
import { drawActor } from '../../src/pilot-actors.mjs';

const library=await (await fetch('../../assets/lowpoly/models.json')).json();
const gallery=document.querySelector('#gallery');
const status=document.querySelector('#status');
let facing='down',resolution='detail',index=1,playing=true;
const entries=[];

for(const [id,model] of Object.entries(library.models)){
  const card=document.createElement('figure');
  card.className='card';
  card.innerHTML=\`<header><h2></h2><span class="badge">revue en attente</span></header>
    <div class="views">
      <section class="view"><h3>Source 3D rasterisee</h3><img class="source" alt=""></section>
      <section class="view"><h3>ASCII local anime</h3><canvas class="ascii" width="540" height="360" role="img"></canvas></section>
    </div>
    <p class="meta"></p>\`;
  card.querySelector('h2').textContent=model.label;
  card.querySelector('.meta').textContent=\`id: \${id} · role candidat: \${model.roleCandidates.join(', ')} · licence: \${model.license}\`;
  const manifest=await (await fetch('../../'+model.asciiManifest)).json();
  const mapManifest=await (await fetch('../../'+model.asciiMapManifest)).json();
  const frames=localAsciiFrames(manifest);
  const mapFrames=localAsciiFrames(mapManifest);
  entries.push({id,model,card,image:card.querySelector('.source'),canvas:card.querySelector('.ascii'),frames,mapFrames});
  gallery.append(card);
}

function draw(){
  status.textContent=\`\${resolution==='detail'?'Detail 90 x 60':'Carte 60 x 40'} · \${index?\`marche : image \${index} / 8\`:'repos'}\`;
  for(const entry of entries){
    const imageIndex=String(index).padStart(2,'0');
    const action=index?'walk':'idle';
    entry.image.src=\`../../\${entry.model.renderDir}/frames/\${facing}-\${imageIndex}-\${action}.png\`;
    entry.image.alt=\`\${entry.model.label}, \${facing}, image \${imageIndex}\`;
    const frame=(resolution==='map'?entry.mapFrames:entry.frames)[facing][index];
    const canvas=entry.canvas,ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#050b0a';ctx.fillRect(0,0,canvas.width,canvas.height);
    const cell=resolution==='map'?9:6;
    drawActor(ctx,frame,cell,cell);
    canvas.setAttribute('aria-label',\`\${entry.model.label} en ASCII, \${facing}, \${index?'marche '+index:'repos'}\`);
  }
}

document.querySelectorAll('[data-facing]').forEach(button=>button.addEventListener('click',()=>{
  facing=button.dataset.facing;
  document.querySelectorAll('[data-facing]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  draw();
}));
document.querySelectorAll('[data-resolution]').forEach(button=>button.addEventListener('click',()=>{
  resolution=button.dataset.resolution;
  document.querySelectorAll('[data-resolution]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  draw();
}));
document.querySelector('#toggle').addEventListener('click',event=>{
  playing=!playing;index=playing?1:0;
  event.currentTarget.setAttribute('aria-pressed',String(playing));
  event.currentTarget.textContent=playing?'Mettre la marche en pause':'Reprendre la marche';
  draw();
});
document.querySelector('#step').addEventListener('click',()=>{
  playing=false;
  const button=document.querySelector('#toggle');
  button.setAttribute('aria-pressed','false');button.textContent='Reprendre la marche';
  index=(index+1)%9;draw();
});
setInterval(()=>{if(playing){index=index%8+1;draw();}},180);
draw();
</script>
</body>
</html>
`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, page, 'utf8');
console.log(outputPath);
