import { WORLD } from './world.mjs';
import { buildPilotScene, stepPilot } from './pilot-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { characterStudy } from './pilot-character-study.mjs';
import { actorPoseCount } from './pilot-actors.mjs';
import { DIRECTION_VECTORS, KEY_DIRECTIONS, WALK_CONTINUITY_MS, WALK_REPEAT_MS, WALK_STEP_MS, directionFromKeys, facingFor, walkPoseForPhase } from './movement.mjs';

const $=id=>document.getElementById(id),area=WORLD.village,scene=buildPilotScene(area),canvas=$('world'),viewport=$('viewport');
const painter=new PilotCanvas(canvas,scene),state={x:31,y:13,facing:'down'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const study=characterStudy(reduced);
let animate=!reduced.matches,classic=false,needsPaint=true,lastStep=0,lastPaint=0,raf=0;
let old={x:state.x,y:state.y},moveStart=0,gaitStart=0,previousTarget='',frames=0,totalMs=0,lastMetric=performance.now();
const held=new Set();let pointerDirection=null;
const descriptions={
  mira:'Mira veille sur la derniere braise du village. Sa lanterne repond au feu de la place.',
  orren:'Orren rassemble ses outils. Une chaleur orange filtre sous le toit de la forge.',
  lys:'Lys trie les feuilles de lune. Des herbes seches parfument les petites plates-bandes.',
  bard:'Quelques notes flottent entre les archives et la riviere.',
  camp:'Les pierres gardent la chaleur. Des etincelles montent dans la nuit de Clairval.',
  'village-chest':'Une caisse de voyage est posee a l ecart de la place.',
  'to-forest':'Le pont franchit la riviere. Le chemin continue vers Roncenoire.',
  'to-crossroads':'Au nord, la route rejoint le Carrefour des Veilleurs.',
};
function target(){return area.entities.filter(e=>Math.max(Math.abs(e.x-state.x),Math.abs(e.y-state.y))<=3).sort((a,b)=>Math.max(Math.abs(a.x-state.x),Math.abs(a.y-state.y))-Math.max(Math.abs(b.x-state.x),Math.abs(b.y-state.y)))[0];}
function status(){
  const near=target();$('location').textContent=state.x>=51?'Les berges':state.y>20?'Les jardins':state.x<20?'Les maisons de Clairval':'La place du feu';
  if(previousTarget!==(near?.id||'')){$('nearby').textContent=near?'A proximite : '+near.name:'Le village respire. Approchez des habitants ou du feu.';previousTarget=near?.id||'';}
  $('look').disabled=!near;
  canvas.setAttribute('aria-label',`Carte ASCII de Clairval. Vous : colonne ${state.x}, ligne ${state.y}. ${near?.name||'La route est libre.'}`);
  viewport.dataset.position=state.x+','+state.y;
}
function look(){const near=target();if(near){$('nearby').textContent=descriptions[near.id]||near.name;if(['mira','orren','lys','bard'].includes(near.id))study.select(near.id);}viewport.focus({preventScroll:true});}
const classicColors={grass:'#4e634a',path:'#7d7961',cobble:'#a49c7d',leaf:'#7ea36f',leaflight:'#a3b87a',leafshade:'#59754e',wood:'#bda077',roof:'#b28b6c',slate:'#768e95',moss:'#738e6b',stone:'#8c9992',water:'#719faf',waterdeep:'#456978',shore:'#78866b',flower:'#caa59b',gold:'#e0bc76',ash:'#675e54'};
function classicMap(){
  const pre=$('old-map'),fragment=document.createDocumentFragment(),entities=new Map(area.entities.map(e=>[e.x+','+e.y,e]));
  for(let y=0;y<27;y++){
    let text='',last='';const flush=()=>{if(!text)return;const span=document.createElement('span');span.style.color=last==='player'?'#101512':last;span.textContent=text;if(last==='player')span.style.background='#e5cf94';fragment.append(span);text='';};
    for(let x=0;x<65;x++){const e=entities.get(x+','+y);const hero=state.x===x&&state.y===y;const color=hero?'player':e?'#e0bc76':classicColors[area.colors[y][x]]||'#899582';if(color!==last){flush();last=color;}text+=hero?'@':e?.glyph||area.tiles[y][x];}flush();if(y<26)fragment.append('\n');
  }
  pre.replaceChildren(fragment);
}
function step(direction,now){
  const vector=DIRECTION_VECTORS[direction];if(!vector)return;
  const before={x:state.x,y:state.y};
  state.facing=facingFor(direction)||state.facing;if(!stepPilot(state,vector[0],vector[1],area)){needsPaint=true;return;}
  old=before;
  if(now-moveStart>WALK_CONTINUITY_MS)gaitStart=now;
  moveStart=now;lastStep=now;needsPaint=true;status();if(classic)classicMap();
}
function focus(){viewport.focus({preventScroll:true});needsPaint=true;}
function resize(){const r=viewport.getBoundingClientRect();painter.resize(r.width,r.height,devicePixelRatio||1);needsPaint=true;}
new ResizeObserver(resize).observe(viewport);
function mode(value){classic=value;$('fine').setAttribute('aria-pressed',!value);$('classic').setAttribute('aria-pressed',value);canvas.hidden=value;$('old-map').hidden=!value;for(const id of['zoom-in','zoom-out','overview','mood'])$(id).disabled=value;if(value){classicMap();$('metrics').textContent='Vue classique / carte textuelle fixe.';}else{painter.dirty=true;lastMetric=performance.now();frames=0;totalMs=0;}focus();}
$('fine').addEventListener('click',()=>mode(false));$('classic').addEventListener('click',()=>mode(true));$('look').addEventListener('click',look);
$('mood').addEventListener('click',()=>{painter.night=!painter.night;$('mood').textContent=painter.night?'Passer au jour':'Passer au crepuscule';$('mood-label').textContent=painter.night?'La derniere lumiere du soir':'Le jour sur les toits de Clairval';focus();});
const zoom=[4.8,6.5,8.5,10.5];let zoomIndex=1;
for(const [id,change]of[['zoom-in',1],['zoom-out',-1]])$(id).addEventListener('click',()=>{zoomIndex=Math.max(0,Math.min(zoom.length-1,zoomIndex+change));painter.fontSize=zoom[zoomIndex];painter.overview=false;$('overview').setAttribute('aria-pressed','false');painter.dirty=true;focus();});
$('overview').addEventListener('click',()=>{painter.overview=!painter.overview;$('overview').setAttribute('aria-pressed',painter.overview);painter.dirty=true;focus();});
function setMotion(value){animate=value;$('motion').textContent=value?'Animation active':'Animation en pause';$('motion').setAttribute('aria-pressed',value);lastMetric=performance.now();frames=0;totalMs=0;if(!value)$('metrics').textContent='Animation en pause. Les deplacements restent disponibles.';needsPaint=true;}
$('motion').addEventListener('click',()=>{setMotion(!animate);focus();});
reduced.addEventListener('change',e=>setMotion(!e.matches));
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('summary,button,a')||document.activeElement?.closest('#characters'))return;
  const k=e.key.toLowerCase();
  if(Object.hasOwn(KEY_DIRECTIONS,k)){
    e.preventDefault();
    if(!held.has(k)){held.add(k);const direction=directionFromKeys(held);if(direction)step(direction,performance.now());}
  }
  else if(k==='e'&&(!e.target.closest('button,a')||viewport.contains(e.target))){e.preventDefault();look();}
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{held.clear();pointerDirection=null;});
for(const button of document.querySelectorAll('[data-dir]')){
  button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);pointerDirection=button.dataset.dir;step(pointerDirection,performance.now());});
  for(const event of['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>{if(pointerDirection===button.dataset.dir)pointerDirection=null;});
}
function tick(time){
  if(document.hidden)return;
  study.paint(time);
  const direction=directionFromKeys(held)||pointerDirection;if(direction&&time-lastStep>=WALK_REPEAT_MS){step(direction,time);lastStep=time;}
  const raw=reduced.matches||!animate?1:Math.max(0,Math.min(1,(time-moveStart)/WALK_STEP_MS)),progress=raw,walking=raw<1&&(old.x!==state.x||old.y!==state.y);
  const gaitPhase=walking?Math.max(0,time-gaitStart):0;
  if(!classic&&(needsPaint||animate||walking)&&time-lastPaint>=1000/30){
    const visual={x:old.x+(state.x-old.x)*progress,y:old.y+(state.y-old.y)*progress,walking,step:progress,poseStep:raw,gaitPhase,pose:walking?walkPoseForPhase(gaitPhase,actorPoseCount('hero',state.facing)):0};
    const result=painter.paint(state,visual,time,animate,reduced.matches);frames++;totalMs+=result.ms;lastPaint=time-((time-lastPaint)%(1000/30));needsPaint=walking||result.cameraMoving;
    if(animate&&time-lastMetric>=1000){$('metrics').textContent=`${Math.round(frames*1000/(time-lastMetric))} images/s / ${(totalMs/frames).toFixed(1)} ms par rendu / ${result.columns} x ${result.rows} caracteres visibles`;$('metrics').dataset.samples=frames;frames=0;totalMs=0;lastMetric=time;}
  }
  raf=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{held.clear();pointerDirection=null;cancelAnimationFrame(raf);if(!document.hidden){lastMetric=performance.now();frames=0;totalMs=0;needsPaint=true;raf=requestAnimationFrame(tick);}});
status();
if(!painter.ctx){mode(true);$('fine').disabled=true;$('mood-label').textContent='Vue classique disponible dans ce navigateur.';}else{setMotion(animate);resize();raf=requestAnimationFrame(tick);}
