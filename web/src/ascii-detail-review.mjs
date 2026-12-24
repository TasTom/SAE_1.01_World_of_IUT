import { WORLD } from './world.mjs';
import { buildPilotScene } from './pilot-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { actorFrame,historicalActorFrame,historicalActorPoseCount,drawActor } from './pilot-actors.mjs';
import { localAsciiFrames,localAsciiIdleFrames } from './local-ascii-asset.mjs';
import { WALK_CYCLE_MS,walkPoseForPhase } from './movement.mjs';

const choices={
  base:'./artifacts/ascii-local-installed-20261101/manifest.json',
  bayer:'./artifacts/ascii-detail-60-bayer-20261101/manifest.json',
  medium:'./assets/ascii/candidates/traveler-local-detail-90-20261101.json',
  large:'./artifacts/ascii-detail-120-20261101/manifest.json',
};
const select=document.querySelector('#variant'),scaleSelect=document.querySelector('#scale'),status=document.querySelector('#status'),detail=document.querySelector('#detail');
const idleButton=document.querySelector('#idle'),idleDuration=3200;
const controls=[...document.querySelectorAll('button'),select,scaleSelect],cache=new Map();
controls.forEach(el=>el.disabled=true);
try {
  const scene=buildPilotScene(WORLD.village), left=new PilotCanvas(document.querySelector('#current'),scene,{frameForActor:historicalActorFrame});
  let frames=null,facing='down',walking=false,idlePlaying=!matchMedia('(prefers-reduced-motion: reduce)').matches,night=true,start=performance.now(),last=0,variant='medium',request=0,scaleFactor=Number(scaleSelect.value);
  const frameFor=(id,dir,pose)=>id==='hero'?{...frames[dir][pose] ,scale:scaleFactor*.28*60/frames[dir][pose].width}:actorFrame(id,dir,pose);
  const right=new PilotCanvas(document.querySelector('#candidate'),scene,{frameForActor:frameFor});
  const painters=[left,right],labels={down:'Face',right:'Droite',up:'Dos',left:'Gauche'};
  function update(){idleButton.disabled=variant!=='medium';idleButton.setAttribute('aria-pressed',String(idlePlaying));idleButton.textContent=idlePlaying?'Mettre le repos en pause':'Animer le repos';status.textContent=`${select.selectedOptions[0].textContent} / taille ${scaleFactor*100} % / ${labels[facing]} / ${walking?'marche':variant==='medium'&&idlePlaying?'repos anime':'repos immobile'} / ${night?'crepuscule':'jour'}`;}
  function clearCandidateCache(){for(const entry of right.actorCaches.values())entry.layer.width=0;right.actorCaches.clear();}
  function resize(){for(const painter of painters){const r=painter.canvas.getBoundingClientRect();painter.resize(r.width,r.height,devicePixelRatio||1);painter.fontSize=6.5;painter.night=night;}}
  function paint(time){if(!frames)return;const phase=walking?time-start:0,step=walking?(phase%WALK_CYCLE_MS)/WALK_CYCLE_MS:0;
    const base={x:31,y:13,walking,step,gaitPhase:phase};
    const current=walking?walkPoseForPhase(phase,historicalActorPoseCount('hero',facing)):0;
    const pose=walking?walkPoseForPhase(phase,9):variant==='medium'&&idlePlaying?9+Math.floor(((time-start)%idleDuration)/idleDuration*8):0;
    left.paint({facing},{...base,pose:current},time,false,true);
    right.paint({facing},{...base,pose,idlePose:pose},time,false,true);
    const frame=frames[facing][pose];
    if(detail.width!==frame.width*6||detail.height!==frame.height*10){detail.width=frame.width*6;detail.height=frame.height*10;}
    const ctx=detail.getContext('2d');ctx.clearRect(0,0,detail.width,detail.height);
    drawActor(ctx,{...frame,backing:'#080f0e'},6,10);
  }
  async function choose(key){const token=++request;select.disabled=true;status.textContent='Chargement de la conversion locale...';
    try{
      if(!cache.has(key)){const response=await fetch(choices[key]);if(!response.ok)throw new Error('Fichier de conversion absent');let loaded=localAsciiFrames(await response.json());
        if(key==='medium'){const idleResponse=await fetch('./assets/ascii/candidates/traveler-local-idle-90-20261101.json');if(!idleResponse.ok)throw new Error('Cycle de repos absent');loaded=localAsciiIdleFrames(await idleResponse.json(),loaded);}
        cache.set(key,loaded);}
      if(token!==request)return;
      frames=cache.get(key);variant=key;
      clearCandidateCache();update();paint(performance.now());
    }catch(error){status.textContent='Comparaison indisponible : '+error.message;select.value=variant;console.error(error);}
    finally{if(token===request)select.disabled=false;}
  }
  select.addEventListener('change',()=>choose(select.value));
  scaleSelect.addEventListener('change',()=>{scaleFactor=Number(scaleSelect.value);clearCandidateCache();update();paint(performance.now());});
  for(const button of document.querySelectorAll('[data-facing]'))button.addEventListener('click',()=>{
    facing=button.dataset.facing;document.querySelectorAll('[data-facing]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));update();paint(performance.now());});
  document.querySelector('#motion').addEventListener('click',event=>{walking=!walking;start=performance.now();event.currentTarget.setAttribute('aria-pressed',String(walking));event.currentTarget.textContent=walking?'Arreter la marche':'Demarrer la marche';update();paint(start);});
  idleButton.addEventListener('click',()=>{idlePlaying=!idlePlaying;start=performance.now();update();paint(start);});
  document.querySelector('#light').addEventListener('click',event=>{night=!night;event.currentTarget.textContent=night?'Passer au jour':'Passer au crepuscule';resize();update();paint(performance.now());});
  new ResizeObserver(()=>{resize();paint(performance.now());}).observe(document.querySelector('.views'));
  controls.forEach(el=>el.disabled=false);resize();await choose('medium');
  function tick(time){if(!document.hidden&&(walking||(variant==='medium'&&idlePlaying))&&time-last>=100){paint(time);last=time;}requestAnimationFrame(tick);}requestAnimationFrame(tick);
}catch(error){status.textContent='Comparaison indisponible : '+error.message;console.error(error);}
