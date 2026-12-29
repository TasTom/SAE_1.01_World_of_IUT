// LYS1 / DLG2: printable glyph + RGB per cell. No source illustration or video
// is shipped. Only the face and its moving subregions vary with emotion.
import {moodOf} from './expressive-busts.mjs';
export const expressions=['calm','joy','anger','sadness','worry','surprise','suspicion','laugh'];
const actors=['lys','mira','orren'];
export const hasPortrait=id=>actors.includes(id);
const full=[0,0,150,96];
export function dialogueMood(lines,explicit){
  if(expressions.includes(explicit))return explicit;
  const text=lines.join(' ');
  const quote=(text.match(/"[^"]+"/g)||[text]).join(' ').toLowerCase();
  if(/\bha[ ,!-]+ha\b|éclate de rire|fou rire/.test(quote))return 'laugh';
  if(/méfie|suspect|doute de|tu me caches|pas convaincue/.test(quote))return 'suspicion';
  if(/quelle surprise|incroyable|pas possible|je n['’]en reviens pas/.test(quote))return 'surprise';
  return moodOf(quote);
}
export function dialoguePose(p,t,motion){
  const time=motion?Math.max(0,t):0;
  const syllable=motion&&time<p.track.end?p.track.frames.find(f=>f.end>time):null;
  const expression=p.dialogue?dialogueMood(p.dialogue.lines,p.dialogue.emotion):p.track.base;
  const fixed=expressions.includes(p.dialogue?.emotion)||['laugh','suspicion','surprise'].includes(expression);
  const mood=fixed?expression:syllable?.mood||expression;
  const lips=!p.dialogue?.notice&&syllable&&syllable.shape!=='closed'?syllable.shape:'rest';
  let eyes='rest';
  if(motion&&mood!=='laugh'){
    const phase=(time*(p.id==='orren'?.89:p.id==='mira'?1.08:1))%7.5,blink=Math.min(Math.abs(phase-2),Math.abs(phase-5.71));
    if(blink<.057)eyes='closed';
    else if(blink<.127)eyes='half';
    else if(phase>.93&&phase<1.72)eyes='left';
    else if(phase>3.3&&phase<4.28)eyes='right';
  }
  return {mood,lips,eyes,time};
}

export function readPortrait(bytes,expected){
  let at=0;
  function take(n){
    if(at+n>bytes.length)throw Error('Portrait tronqué');
    at+=n;return bytes.subarray(at-n,at);
  }
  const version=String.fromCharCode(...take(4));
  if(version!=='LYS1'&&version!=='DLG2')throw Error('Version de portrait inconnue');
  const id=version==='LYS1'?'lys':actors[take(1)[0]];
  if(!id||id!==expected)throw Error('Mauvais locuteur');
  const [face,eyes,mouth]=version==='LYS1'?[[41,24,111,65],[44,29,108,45],[55,46,97,61]]:
    [Array.from(take(4)),Array.from(take(4)),Array.from(take(4))];
  for(const [x,y,r,b] of [face,eyes,mouth]){
    if(x>=r||y>=b||r>150||b>96||x<face[0]||y<face[1]||r>face[2]||b>face[3])throw Error('Zone incorrecte');
  }
  const regions={rest:face,half:eyes,closed:eyes,left:eyes,right:eyes,open:mouth,soft:mouth,round:mouth};
  const symbols=take(95*60),zones=take(14400),contrast=take(14400);
  if(zones.some(k=>k<1||k>3))throw Error('Densité inconnue');
  function region([x0,y0,x1,y1]){
    let cells=0;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)cells+=zones[y*150+x]**2;
    const view=take(cells*4);
    for(let i=0;i<view.length;i+=4)if(view[i]<32||view[i]>126)throw Error('Glyphe incorrect');
    return view;
  }
  const base=region(full),faces={};
  for(const mood of expressions){
    faces[mood]={};
    for(const [name,box] of Object.entries(regions))faces[mood][name]=region(box);
  }
  if(at!==bytes.length)throw Error('Taille de portrait incorrecte');
  return {id,regions,base,faces,symbols,zones,contrast,cells:base.length/4};
}
export async function loadPortrait(id,request=fetch){
  if(!hasPortrait(id))return null;
  try{
    const r=await request(new URL('../../assets/'+id+'/dialogue.bin',import.meta.url));
    return r.ok?readPortrait(new Uint8Array(await r.arrayBuffer()),id):null;
  }catch{return null}
}

// One canvas at a time. Cache compact cell data, not full canvas sets.
export class PortraitSlot {
  constructor(load=loadPortrait,make=atlas=>new DialogueArt(atlas)){
    this.load=load;this.make=make;this.cache=new Map();this.active=null;
  }
  select(id){
    if(id===this.id)return this.ready;
    this.active?.canvas.remove();
    this.active=null;
    this.id=id;
    if(!hasPortrait(id))return this.ready=Promise.resolve();
    if(!this.cache.has(id))this.cache.set(id,this.load(id));
    const loading=this.cache.get(id);
    const ready=loading.then(atlas=>{
      if(!atlas){this.cache.delete(id);return}
      if(this.id===id&&this.ready===ready)this.active=this.make(atlas);
    }).catch(()=>{this.cache.delete(id)});
    this.ready=ready;
    return ready;
  }
}

function surface(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)throw Error('Canvas 2D indisponible');
  return c;
}
// Rasterize printable characters once, at a fixed reference size. A
// 6 x 10 tile contains 1, 4 or 9 independently coloured characters.
function raster(atlas,box,data){
  const [x0,y0,x1,y1]=box;
  const w=(x1-x0)*6,h=(y1-y0)*10,c=surface(w,h);
  const image=c.createImageData(w,h),pixels=image.data;
  let next=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const tile=y*150+x,k=atlas.zones[tile],strength=atlas.contrast[tile]/200;
    for(let j=0;j<10;j++)for(let i=0;i<6;i++){
      const row=Math.floor((j+.5)*k/10),col=Math.floor(i*k/6);
      const offset=next+(row*k+col)*4;
      const glyph=(data[offset]-32)*60;
      const ix=(i*k)%6,iy=j*k-row*10;
      let cov=0;
      for(let dy=0;dy<k;dy++)for(let dx=0;dx<k;dx++){
        cov+=atlas.symbols[glyph+6*Math.min(9,Math.max(0,iy+dy))+ix+dx];
      }
      const gain=(cov/(255*k*k)-.49)*strength;
      let p=4*(((y-y0)*10+j)*w+(x-x0)*6+i);
      for(let channel=1;channel<=3;channel++){
        const value=data[offset+channel],paper=value*.68,ink=Math.min(255,1.28*value+2);
        pixels[p++]=(paper+ink)*.5+(ink-paper)*gain;
      }
      pixels[p]=255;
    }
    next+=4*k*k;
  }
  c.putImageData(image,0,0);
  return c.canvas;
}

export class DialogueArt {
  constructor(atlas){
    this.atlas=atlas;
    this.base=raster(atlas,full,atlas.base);
    this.layers=new Map();
    this.buffer=surface(900,960);
    this.warp=surface(900,960);
    this.out=surface(600,640);
    this.canvas=this.out.canvas;
    this.canvas.setAttribute('aria-hidden','true');
    this.canvas.className='dialogue-portrait '+atlas.id+'-portrait';
    this.canvas.dataset.speaker=atlas.id;
    this.out.imageSmoothingQuality='high';
  }
  layer(mood,key){
    const name=mood+':'+key;
    if(!this.layers.has(name))this.layers.set(name,raster(this.atlas,this.atlas.regions[key],this.atlas.faces[mood][key]));
    return this.layers.get(name);
  }
  reset(){
    this.previous=null;this.lastKey=null;this.current=null;
  }
  draw(p,t,motion){
    const {time,mood,eyes,lips}=dialoguePose(p,t,motion);
    const regions=this.atlas.regions,face=regions.rest,mouth=regions.open;
    const key=[motion,mood,eyes,lips,Math.floor(time*24)].join(':');
    if(this.lastKey===key)return;
    this.lastKey=key;
    if(mood!==this.current){
      this.previous=motion?this.current:null;
      this.current=mood;this.since=time;
    }
    const b=this.buffer;
    b.drawImage(this.base,0,0);
    const stamp=(m,k,box)=>b.drawImage(this.layer(m,k),box[0]*6,box[1]*10);
    if(this.previous&&motion&&time>=this.since&&time-this.since<.16){
      stamp(this.previous,'rest',face);
      b.globalAlpha=(time-this.since)/.16;
    }else this.previous=null;
    stamp(mood,'rest',face);
    if(eyes!=='rest')stamp(mood,eyes,regions[eyes]);
    if(lips!=='rest')stamp(mood,lips,mouth);
    b.globalAlpha=1;
    const steady=p.id==='orren'?.53:p.id==='mira'?.81:1;
    const c=this.out,breath=Math.sin(time*2.14)*steady,nod=Math.sin(time*2.7)*steady;
    c.save();
    c.translate(300,320);
    c.rotate(.010*steady*Math.sin(time*1.4));
    c.scale(1.027,1.027+.005*breath);
    c.translate(-300+2.2*Math.sin(time*1.32),-320+1.8*nod);
    // Follow-through below the jaw: shear narrow strips of the same
    // rendered text so the braids lag the head without splitting the face.
    this.warp.drawImage(b.canvas,0,0);
    for(let y=600;y<960;y+=12){
      const f=(y-600)/360;
      const sway=4.65*steady*f*Math.sin(time*2.14-f*.53)*Math.min(1,time*2);
      this.warp.drawImage(b.canvas,0,y,900,12,sway,y,900,12);
    }
    c.drawImage(this.warp.canvas,0,0,600,640);
    c.restore();
    this.canvas.dataset.mood=mood;
    this.canvas.dataset.eyes=eyes;
    this.canvas.dataset.lips=lips;
  }
}
