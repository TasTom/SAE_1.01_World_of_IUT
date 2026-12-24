import { ACTORS, actorFrame, actorPoseCount, drawActor } from './pilot-actors.mjs';
import { walkPoseForPhase } from './movement.mjs';

export function characterStudy(reduced){
  const $=id=>document.getElementById(id),canvas=$('actor-preview'),context=canvas.getContext('2d');
  let id='hero',facing='down',walking=false,lastFrame='',visible=false;
  const angleNames={down:'de face',right:'de profil droit',up:'de dos',left:'de profil gauche'};
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;});observer.observe(canvas);
  function paint(time=0,force=false){
    if(!context||(!visible&&!force))return;
    const step=walking?walkPoseForPhase(time,actorPoseCount(id,facing)):0,key=id+':'+facing+':'+step;if(key===lastFrame&&!force)return;lastFrame=key;
    const frame=actorFrame(id,facing,step),cw=Math.min(290/frame.width,480/(frame.height*2)),ch=cw*2,dpr=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==290*dpr){canvas.width=290*dpr;canvas.height=480*dpr;}
    context.setTransform(dpr,0,0,dpr,0,0);context.fillStyle='#080f0e';context.fillRect(0,0,290,480);context.save();context.translate((290-frame.width*cw)/2,(480-frame.height*ch)/2);drawActor(context,frame,cw,ch);context.restore();
    canvas.setAttribute('aria-label',`${ACTORS[id].name} en ASCII colore, ${angleNames[facing]}. ${walking?'En marche.':'Au repos.'}`);
  }
  function select(value){
    id=value;const p=ACTORS[id];$('actor-name').textContent=p.name;$('actor-title').textContent=p.title;$('actor-description').textContent=p.description;
    $('actor-details').replaceChildren(...p.details.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
    for(const b of document.querySelectorAll('[data-actor]'))b.setAttribute('aria-pressed',b.dataset.actor===id);
    paint(performance.now(),true);
  }
  for(const b of document.querySelectorAll('[data-actor]'))b.addEventListener('click',()=>select(b.dataset.actor));
  for(const b of document.querySelectorAll('[data-facing]'))b.addEventListener('click',()=>{
    facing=b.dataset.facing;for(const a of document.querySelectorAll('[data-facing]'))a.setAttribute('aria-pressed',a===b);paint(performance.now(),true);
  });
  function motion(value){walking=value;$('actor-motion').setAttribute('aria-pressed',value);$('actor-motion').textContent=value?'Arreter la marche':'Voir la marche';paint(performance.now(),true);}
  $('actor-motion').addEventListener('click',()=>motion(!walking));reduced.addEventListener('change',()=>motion(false));
  $('show-actors').addEventListener('click',()=>{$('characters').scrollIntoView({block:'start',behavior:'instant'});});
  select(id);return {paint,select};
}
