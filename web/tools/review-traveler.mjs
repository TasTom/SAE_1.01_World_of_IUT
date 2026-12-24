import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { ACTOR_POSES } from '../src/actor-poses.mjs';

const root=new URL('../',import.meta.url),folder=new URL('artifacts/traveler-review/',root);
const provenance=JSON.parse(await readFile(new URL('assets/ascii/actor-provenance.json',root),'utf8')).hero;
const names={down:'De face',right:'Profil droit',up:'De dos',left:'Profil gauche'};
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const markup=art=>art.lines.map((line,y)=>[...line].map((char,x)=>char===' '?' ':`<span style="color:${art.palette[art.colors[y][x]]}">${escape(char)}</span>`).join('')).join('\n');
const cards=[],sources=[];
for(const [direction,name]of Object.entries(names)){
  const record=provenance.sources[direction],art=ACTOR_POSES.hero.poses[direction][0];
  cards.push(`<figure><figcaption>${name}</figcaption><pre role="img" aria-label="Voyageur en ASCII, ${name.toLowerCase()}">${markup(art)}</pre></figure>`);
  const image=(await readFile(new URL('artifacts/image-ascii-tests/'+record.sourceFolder+'/source.png',root))).toString('base64');
  sources.push(`<section><h3>${name} / graine ${record.seed}</h3><img alt="Source ComfyUI des trois poses, ${name.toLowerCase()}" src="data:image/png;base64,${image}"><div class="poses">${ACTOR_POSES.hero.poses[direction].map((a,i)=>`<figure><figcaption>Pose ${i+1}</figcaption><pre>${markup(a)}</pre></figure>`).join('')}</div></section>`);
}
await mkdir(folder,{recursive:true});
await writeFile(new URL('index.html',folder),`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Voyageur / poses ASCII converties</title><link rel="icon" href="data:,"><style>
*{box-sizing:border-box}body{margin:0;background:#101512;color:#e2dcc6;font:14px/1.5 Consolas,monospace}main{max-width:1280px;margin:auto;padding:24px}header{display:flex;justify-content:space-between;gap:20px;align-items:center}h1,h2,h3{font-weight:500;color:#e0bc76}h1{font-size:24px;margin:0}h2{font-size:19px}h3{font-size:16px}p{color:#a3ad96;max-width:95ch;margin:8px 0 18px}a{color:#e0bc76}.views{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}figure{margin:0;min-width:0}figcaption{color:#cbbd9c;margin-bottom:8px}pre{margin:0;padding:8px;background:#080f0e;font:7px/1.2 Consolas,monospace;white-space:pre;font-variant-ligatures:none;width:max-content;max-width:100%;overflow:auto}.views pre{font-size:clamp(4px,.56vw,7px)}canvas{display:block;width:100%;height:380px;background:#080f0e;border:1px solid #3d4838}.controls{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}button{background:#20291f;color:#e2dcc6;border:1px solid #53634a;padding:9px 14px;font:inherit;cursor:pointer}button[aria-pressed=true]{border-color:#e0bc76;color:#ffdc95}button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid #f4d397;outline-offset:3px}details{border-top:1px solid #3d4838;margin-top:28px;padding-top:18px}summary{cursor:pointer;color:#e0bc76}section{margin-top:22px}section img{width:100%;max-width:900px;background:#000;display:block}.poses{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}.note{font-size:12px}@media(max-width:800px){main{padding:16px}.views{grid-template-columns:repeat(2,minmax(0,1fr))}.views pre{font-size:clamp(4px,1.1vw,7px)}header{flex-wrap:wrap}.poses{grid-template-columns:minmax(0,1fr)}canvas{height:310px}}
</style><main><header><h1>Le voyageur / quatre orientations</h1><a href="../../">Ouvrir le jeu</a></header><p>Quatre images generees dans ComfyUI, puis quatre exports reels Image to ASCII. Chaque planche de 180 x 40 caracteres fournit trois poses de 60 x 40.</p><div class="views">${cards.join('')}</div><h2>Sur la carte de Clairval</h2><div class="controls" aria-label="Orientation de l apercu">${Object.entries(names).map(([id,name])=>`<button data-facing="${id}" aria-pressed="${id==='down'}">${name}</button>`).join('')}<button id="walk" aria-pressed="false">Animer les poses</button></div><canvas id="world" role="img" aria-label="Apercu du voyageur dans Clairval avec le vrai dessinateur ASCII"></canvas><p class="note">Apercu sans sauvegarde. Les pieds sont ancres sur la carte et les poses sont mises en cache. Cycle court : les details de tenue et le mouvement restent a affiner. Les habitants gardent encore leurs petits sprites manuels.</p><details><summary>Comparer les sources et les douze poses</summary>${sources.join('')}</details></main><script type="module">
import {buildPilotScene} from '../../src/pilot-scene.mjs';import {PilotCanvas} from '../../src/pilot-canvas.mjs';
const canvas=document.querySelector('#world'),painter=new PilotCanvas(canvas,buildPilotScene()),reduced=matchMedia('(prefers-reduced-motion: reduce)');painter.fontSize=9;painter.night=false;
let facing='down',walking=false,raf=0,visible=true,last=0;
function paint(time=0){if(time-last>40||!walking){painter.paint({facing},{x:30,y:19,walking,step:walking?(time%720)/720:0},time,walking);last=time;}if(walking&&visible)raf=requestAnimationFrame(paint);}
function redraw(){painter.dirty=true;cancelAnimationFrame(raf);paint(performance.now());}
new ResizeObserver(()=>{const r=canvas.getBoundingClientRect();painter.resize(r.width,r.height,devicePixelRatio);redraw();}).observe(canvas);
for(const button of document.querySelectorAll('[data-facing]'))button.addEventListener('click',()=>{facing=button.dataset.facing;for(const b of document.querySelectorAll('[data-facing]'))b.setAttribute('aria-pressed',b===button);redraw();});
const walk=document.querySelector('#walk');function stop(){walking=false;walk.setAttribute('aria-pressed','false');walk.textContent='Animer les poses';redraw();}
walk.addEventListener('click',()=>{walking=!walking;walk.setAttribute('aria-pressed',String(walking));walk.textContent=walking?'Arreter les poses':'Animer les poses';redraw();});
reduced.addEventListener('change',stop);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)redraw();else cancelAnimationFrame(raf);}).observe(canvas);paint();
</script></html>`);
console.log('http://127.0.0.1:4173/artifacts/traveler-review/index.html');

