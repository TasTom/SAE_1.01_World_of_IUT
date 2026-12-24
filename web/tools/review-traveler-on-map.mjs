import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { splitActorSheet } from './actor-sheet.mjs';
import { convertedMapFrame } from '../src/converted-map-art.mjs';
import { actorFrame } from '../src/pilot-actors.mjs';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const index = process.argv.indexOf('--input');
if (index < 0 || !process.argv[index + 1] || process.argv[index + 1].startsWith('--')) {
  throw new Error('Preciser le dossier des exports avec --input.');
}
const folder = resolve(process.argv[index + 1]);
const outputIndex = process.argv.indexOf('--candidate-output');
if (outputIndex >= 0 && (!process.argv[outputIndex + 1] || process.argv[outputIndex + 1].startsWith('--'))) {
  throw new Error('Valeur absente pour --candidate-output.');
}
const hash = value => createHash('sha256').update(value).digest('hex');
const sheet = {};
const provenances = JSON.parse(await readFile(resolve(folder, 'provenance.json'), 'utf8'));
if (provenances.approvedForGame !== false || provenances.conversion?.detail !== 240) {
  throw new Error('Provenance de revue attendue absente ou deja approuvee.');
}
for (const direction of ['down', 'right', 'up', 'left']) {
  const original = await readFile(resolve(folder, `../traveler-${direction}-source.png`));
  const html = await readFile(resolve(folder, `${direction}-240.html`));
  const data = JSON.parse(await readFile(resolve(folder, `${direction}-240.json`), 'utf8'));
  const proof = provenances.directions?.[direction];
  if (!proof || proof.sourceSha256 !== hash(original) || proof.htmlSha256 !== hash(html) ||
      data.width !== 240 || data.height !== 27) {
    throw new Error(`La provenance de ${direction} ne correspond pas aux fichiers.`);
  }
  sheet[direction] = splitActorSheet(data, original, { gamma: 0.45, paletteStep: 17 });
  if (new Set(sheet[direction].map(frame => frame.lines.join('\n'))).size !== 3) {
    throw new Error(`Les trois poses de ${direction} doivent etre distinctes.`);
  }
  console.log(direction, 'ancrages actuels :',
    [0, 1, 2].map(pose => actorFrame('hero', direction, pose).anchor.y),
    '; proposition :', sheet[direction].map(frame => convertedMapFrame(frame).anchor.y));
}
await writeFile(resolve(folder, 'candidate-preview.mjs'),
  '// Donnees de revue uniquement, extraites des exports du site Image to ASCII.\nexport const CANDIDATE = ' +
  JSON.stringify(sheet) + ';\n', 'utf8');
if (outputIndex >= 0) {
  const output = resolve(process.argv[outputIndex + 1]);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify({
    format: 'vaeloria-ascii-actor-candidate-v1',
    asset: 'hero',
    approval: 'pending',
    selectedForGame: false,
    colorAdjustment: { gamma: 0.45, paletteStep: 17 },
    provenance: provenances,
    poses: sheet,
  }) + '\n', 'utf8');
  console.log(`Candidat non integre : ${output}`);
}

const page = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,"><title>Vaeloria - comparaison du voyageur en situation</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101714;color:#e7dfc9;font:15px/1.5 system-ui,sans-serif}
main{max-width:1450px;margin:auto;padding:20px}h1,h2{color:#e5c78e}h1{font-size:25px}h2{font-size:18px}
p{max-width:90ch}.controls{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}button{border:1px solid #758b75;background:#202e26;color:#f1e4c9;padding:9px 14px;border-radius:4px;cursor:pointer}button[aria-pressed=true]{background:#d1b274;color:#151a14}button:focus-visible{outline:3px solid #f2d096;outline-offset:2px}
.views{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.view{min-width:0}.map{width:100%;height:340px;display:block;border:1px solid #4f5d4f;background:#080f0e}.legend{color:#bdcbb8;font-size:13px}footer{margin-top:18px}
@media(max-width:850px){.views{grid-template-columns:1fr}.map{height:300px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style></head><body><main>
<h1>Le voyageur dans Clairval</h1><p>Comparaison du sprite actuel et de la proposition low-poly : meme carte, meme position, meme rendu et memes poses. Les images sources ne sont pas chargees dans la carte.</p>
<div class="controls" role="group" aria-label="Direction et animation">
<button data-facing="down" aria-pressed="true">Face</button><button data-facing="right" aria-pressed="false">Droite</button><button data-facing="up" aria-pressed="false">Dos</button><button data-facing="left" aria-pressed="false">Gauche</button>
<button id="motion" aria-pressed="false">Demarrer la marche</button><button id="light" aria-pressed="false">Passer au jour</button>
</div><div class="controls" role="group" aria-label="Taille de la proposition">
<span>Taille de la proposition :</span><button data-scale=".4" aria-pressed="true">Proche du jeu</button><button data-scale=".55" aria-pressed="false">Intermediaire</button><button data-scale=".7" aria-pressed="false">Agrandie</button>
</div><div class="views">
<section class="view"><h2>Actuel</h2><canvas class="map" id="current" role="img" aria-label="Voyageur actuel sur la carte de Clairval"></canvas></section>
<section class="view"><h2>Proposition low-poly</h2><canvas class="map" id="candidate" role="img" aria-label="Voyageur low-poly en ASCII sur la carte de Clairval"></canvas></section>
</div><p class="legend" id="status" role="status">Face · immobile · crepuscule</p>
<footer><p>Cette comparaison est independante du jeu et ne lit ni n'ecrit de sauvegarde. La proposition n'est pas integree ni validee artistiquement.</p><a href="./review.html">Voir les sources et les douze poses</a></footer>
<script type="module">
import {WORLD} from '/src/world.mjs';import {buildPilotScene} from '/src/pilot-scene.mjs';
import {PilotCanvas} from '/src/pilot-canvas.mjs';import {actorFrame} from '/src/pilot-actors.mjs';
import {convertedMapFrame} from '/src/converted-map-art.mjs';import {alignSpriteFrames} from '/src/sprite-anchors.mjs';import {CANDIDATE} from './candidate-preview.mjs';
const frames=new Map(),aligned=Object.fromEntries(Object.entries(CANDIDATE).map(([direction,poses])=>[direction,alignSpriteFrames(poses.map(convertedMapFrame))]));
let candidateScale=.4;
function candidateFrame(id,facing,pose){
  if(id!=='hero')return actorFrame(id,facing,pose);
  const direction=CANDIDATE[facing]?facing:'down',index=[0,1,2].includes(pose)?pose:0,key=direction+':'+index;
  if(!frames.has(key)){const frame=aligned[direction][index];frames.set(key,{...frame,scale:candidateScale,backing:'#080f0e',converted:true});}
  return frames.get(key);
}
const scene=buildPilotScene(WORLD.village),left=new PilotCanvas(document.querySelector('#current'),scene),
right=new PilotCanvas(document.querySelector('#candidate'),scene,{frameForActor:candidateFrame});
let facing='down',walking=false,night=true,last=0,start=performance.now();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const labels={down:'Face',right:'Droite',up:'Dos',left:'Gauche'};
function status(){document.querySelector('#status').textContent=labels[facing]+' · '+(walking?'marche':'immobile')+' · '+(night?'crepuscule':'jour');}
function resize(){for(const painter of [left,right]){const rect=painter.canvas.getBoundingClientRect();painter.resize(rect.width,rect.height,devicePixelRatio||1);painter.fontSize=8.5;painter.night=night;}}
function paint(time){const step=walking?((time-start)%800)/800:0;for(const painter of [left,right])painter.paint({facing},{x:31,y:13,walking,step},time,!reduced.matches,true);}
document.querySelectorAll('[data-facing]').forEach(button=>button.addEventListener('click',()=>{facing=button.dataset.facing;document.querySelectorAll('[data-facing]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));status();paint(performance.now());}));
document.querySelector('#motion').addEventListener('click',event=>{walking=!walking;start=performance.now();event.target.setAttribute('aria-pressed',String(walking));event.target.textContent=walking?'Arreter la marche':'Demarrer la marche';status();paint(start);});
document.querySelector('#light').addEventListener('click',event=>{night=!night;event.target.setAttribute('aria-pressed',String(!night));event.target.textContent=night?'Passer au jour':'Passer au crepuscule';resize();status();paint(performance.now());});
document.querySelectorAll('[data-scale]').forEach(button=>button.addEventListener('click',()=>{
  candidateScale=Number(button.dataset.scale);frames.clear();
  for(const entry of right.actorCaches.values())entry.layer.width=0;right.actorCaches.clear();
  document.querySelectorAll('[data-scale]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  paint(performance.now());
}));
new ResizeObserver(()=>{resize();paint(performance.now())}).observe(document.querySelector('.views'));
function tick(time){if(!document.hidden&&walking&&time-last>=100){paint(time);last=time;}requestAnimationFrame(tick)}
resize();status();paint(performance.now());requestAnimationFrame(tick);
</script></main></body></html>`;
await writeFile(resolve(folder, 'map-comparison.html'), page, 'utf8');
console.log(`Comparaison isolee : ${resolve(folder, 'map-comparison.html')}`);
