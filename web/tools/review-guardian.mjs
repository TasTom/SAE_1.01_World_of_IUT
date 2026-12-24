import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { ILLUSTRATIONS } from '../src/illustrations.mjs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {createGame,entities,move,interact,choose,closeDialog,equip} from '../src/engine.mjs';
import {walkable} from '../src/world.mjs';
import {encode} from '../src/save.mjs';
const web=fileURLToPath(new URL('../',import.meta.url));
const provenance=JSON.parse(await readFile(resolve(web,'assets/ascii/provenance.json'),'utf8'))['cinder-guardian'];
const art=ILLUSTRATIONS['cinder-guardian'];
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const markup=asset=>asset.lines.map((line,y)=>[...line].map((char,x)=>char===' '?' ':`<span style="color:${asset.palette[asset.colors[y][x]]}">${escape(char)}</span>`).join('')).join('\n');
const source=(await readFile(resolve(web,'artifacts/image-ascii-tests',provenance.sourceFolder,'source.png'))).toString('base64');
const folder=resolve(web,'artifacts/guardian-review');await mkdir(folder,{recursive:true});
await writeFile(resolve(folder,'index.html'),`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gardien de Cendre / sources et conversions</title><link rel="icon" href="data:,"><style>
*{box-sizing:border-box}body{margin:0;background:#101512;color:#e2dcc6;font:14px/1.5 Consolas,monospace}main{max-width:1400px;padding:20px 24px;margin:auto}header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:16px}h1{font-size:23px;font-weight:500;margin:0;color:#e0bc76}p{margin:4px 0 0;color:#a3ad96;font-size:12px}a{color:#e0bc76;text-underline-offset:4px}nav{display:flex;gap:16px}.proof{display:grid;grid-template-columns:minmax(180px,1fr) minmax(0,1.5fr) minmax(0,.9fr);gap:20px}figure{margin:0;min-width:0}figcaption{min-height:46px;color:#a3ad96;font-size:12px}figure img{width:100%;height:auto;display:block;background:#000}pre{margin:0;background:#000;padding:10px;white-space:pre;font:8px/1.16 Consolas,monospace;font-variant-ligatures:none;width:max-content;max-width:100%;overflow:auto}.scene{margin-top:28px;border-top:1px solid #3d4838;padding-top:16px}h2{font-size:19px;font-weight:500;color:#e0bc76}canvas{display:block;width:100%;height:400px;border:1px solid #3d4838;background:#080f0e}.note{margin-top:10px;max-width:90ch}@media(max-width:950px){.proof{grid-template-columns:1fr 1.5fr}.compact{grid-column:1/-1}.proof img{max-width:340px}header{flex-wrap:wrap}}@media(max-width:600px){main{padding:14px}.proof{grid-template-columns:minmax(0,1fr)}.compact{grid-column:auto}.proof pre{font-size:clamp(3px,1.25vw,8px)}canvas{height:300px}}
</style><main><header><div><h1>Gardien de Cendre</h1><p>Image locale ComfyUI, puis deux exports reels sur Image to ASCII.</p></div><nav><a href="#map">Voir sur la carte</a><a href="../../">Ouvrir le jeu</a></nav></header><div class="proof"><figure><figcaption>Image source / ComfyUI<br>FLUX.2 Klein, graine ${provenance.seed}</figcaption><img alt="Image source du Gardien de Cendre" src="data:image/png;base64,${source}"></figure><figure><figcaption>Combat / export du site<br>${art.width} x ${art.height}, Classic 10, couleur</figcaption><pre role="img" aria-label="Gardien de Cendre, illustration ASCII de combat">${markup(art)}</pre></figure><figure class="compact"><figcaption>Carte / second export du site<br>${art.map.width} x ${art.map.height}, Classic 10, couleur</figcaption><pre role="img" aria-label="Gardien de Cendre, sprite ASCII de carte">${markup(art.map)}</pre></figure></div><p class="note">Les caracteres proviennent des exports HTML du site. Les couleurs ont le meme ajustement de luminosite que les autres illustrations du jeu. Cette planche permet de juger le resultat artistique.</p><section id="map" class="scene"><h2>Dans la carte du jeu</h2><canvas id="world" role="img" aria-label="Apercu de rendu du nouveau Gardien dans le choeur de l abbaye"></canvas><p class="note">Apercu visuel fixe avec le vrai dessinateur de carte. Il ne charge aucune sauvegarde.</p></section></main><script type="module">
import {WORLD} from '../../src/world.mjs';import {buildDetailedScene} from '../../src/detailed-scene.mjs';import {PilotCanvas} from '../../src/pilot-canvas.mjs';
const canvas=document.querySelector('#world'),scene=buildDetailedScene(WORLD.abbey);scene.relic={guarded:true};const painter=new PilotCanvas(canvas,scene);painter.night=false;painter.fontSize=8.5;
function draw(){const r=canvas.getBoundingClientRect();painter.resize(r.width,r.height,devicePixelRatio);painter.paint({facing:'right'},{x:53,y:14,walking:false},0,false,true);}new ResizeObserver(draw).observe(canvas);draw();
</script></html>`);
console.log('http://127.0.0.1:4173/artifacts/guardian-review/index.html');

// A disposable preview save is earned through normal movement and interactions,
// then imported with the normal UI on a separate test origin.
const game=createGame();
function approach(id,activate=true){
  closeDialog(game);const target=entities(game).find(e=>e.id===id),occupied=new Set(entities(game).map(e=>e.x+','+e.y)),seen=new Set(),queue=[[game.x,game.y,[]]];
  if(!target)throw new Error('Cible absente : '+id);
  for(let index=0;index<queue.length;index++){
    const [x,y,path]=queue[index];if(Math.abs(x-target.x)+Math.abs(y-target.y)===1){for(const d of path)if(!move(game,...d))throw new Error('Chemin invalide');if(activate&&!interact(game))throw new Error('Interaction invalide');return;}
    for(const [dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=x+dx,ny=y+dy,key=nx+','+ny;if(walkable(game.area,nx,ny)&&!occupied.has(key)&&!seen.has(key)){seen.add(key);queue.push([nx,ny,[...path,[dx,dy]]]);}}
  }
  throw new Error('Aucun chemin vers '+id);
}
approach('mira');approach('to-forest');approach('forest-chest');closeDialog(game);equip(game,'ironblade');approach('runes');for(const option of[1,0,2])choose(game,option);approach('to-abbey');approach('abbey-chest');closeDialog(game);equip(game,'mail');approach('sentinel',false);
await writeFile(resolve(folder,'guardian-preview-save.json'),encode(game));
console.log('Partie de verification : '+resolve(folder,'guardian-preview-save.json'));
