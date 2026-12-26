// Silhouettes on existing obstacles only. The land and the game never
// depend on this cache, even if the player changes lighting mid-journey.
import { sculpture } from './clairval.mjs';
import { upperScene } from './upper-realms.mjs';
import { fieldScene } from './field-realms.mjs';
import { atlasScene } from './atlas-realms.mjs';
import { crossingScene } from './crossings.mjs';
import { dreamScene } from './dream-realms.mjs';
import { whisperScene } from './whisper-realms.mjs';
import { reverseScene } from './reverse-realms.mjs';
import { keepsakeScene } from './keepsake-realms.mjs';
import { scholarScene } from './scholar-realms.mjs';
import { championScene } from './champion-realms.mjs';
import { assentScene } from './assent-realms.mjs';
import { unbrokenScene } from './unbroken-realms.mjs';
import { thresholdScene } from './threshold-realms.mjs';
import { chalkScene } from './chalk-realms.mjs';
import { candourScene } from './candour-realms.mjs';
import { unnamedScene } from './unnamed-realms.mjs';
import { CLS } from './materials.mjs';
const {sin,cos,PI}=Math, tau=2*PI;
const S=CLS.STONE,W=CLS.WOOD,M=CLS.METAL,E=CLS.EMISSIVE,C=CLS.CRYSTAL,N=CLS.SNOW;
const rust=[167,69,35],steel=[88,99,115],coal=[46,39,46],cream=[234,213,161],
  copper=[201,127,66],gold=[239,175,68],wood=[117,71,44],ice=[101,186,222],white=[226,245,255];
const tint=(c,f)=>c.map(v=>Math.min(255,Math.round(v*f)));
function drum(g,x,z,a,b,r,s,c,k=S,n=10) {
  g.limb([x,a,z],[x,b,z],r,s,c,k,n);
}
function crag(g) {
  for(let i=0;i<7;i++) {
    const a=tau*i/6,x=i?.73*cos(a):0,z=i?.62*sin(a):0,h=i?2.52+1.15*sin(i*4.71):4.35;
    for(let j=0;j<4;j++) {
      const y=h*j/4,l=h*(j+1)/4,r=(i?.55:.75)*(1-j*.095);
      g.limb([x-.11*y,y-.19,z],[x-.11*l,l,z],r,r*.91,tint([133,132,142],.73+.22*cos(i+2*j)),S,6);
      if(j===1 || j===3) drum(g,x-.11*l,z,l-.07,l+.013,r*.95,r*.93,j===1?copper:steel,j===1?M:S,6);
    }
  }
}
function chain(g,x,y,z,n) {
  for(let i=0;i<n;i++) {
    const h=y-i*.209,r=i%2?.044:.099,c=i%2?steel:cream;
    for(const s of [-1,1]) {
      g.box(x+s*r,h,z,.043,.223,.072,c,M);
      g.box(x,h+s*.11,z,r*2,.044,.072,c,M);
    }
  }
}
function mine(g) {
  g.box(0,1.34,-.34,3.71,2.93,1.12,coal,S);
  g.box(0,1.1,.36,2.63,2.36,.38,[19,15,24],S);
  for(const s of [-1,1]) {
    for(let j=0;j<6;j++) g.box(1.64*s,j*.52+.19,0,.85,.48,1.36,tint(steel,.78+.23*cos(j)),S);
    g.limb([s*1.37,0,.76],[s*1.11,2.71,.76],.21,.17,wood,W,6);
    g.limb([s*1.21,1.42,.84],[s*.36,2.51,.84],.13,.12,copper,W);
    g.limb([s*2.07,2.56,.31],[0,3.69,.31],.26,.23,steel,M);
    chain(g,s*.77,2.29,.9,5);
    g.box(s*.77,1.19,.93,.26,.36,.27,[255,164,40],E);
    for(const h of [1,1.39]) g.box(s*.77,h,.93,.35,.09,.38,coal,M);
    for(const y of [.21,1.36,2.38]) g.box(1.27*s,y,.8,.47,.123,.45,steel,M);
  }
  g.box(0,2.62,.71,4.38,.35,.56,copper);
  for(let j=-3;j<=3;j++) g.box(j*.46,2.96,.18,.43,.32,1.48,wood);
  g.box(0,.44,.87,1.17,.68,.59,steel,M);
  for(let j=-2;j<=2;j++) drum(g,j*.21,.85,.69,.96+.17*sin(j*2),.18,.1,copper,M,5);
  for(const x of [-.41,.41]) g.limb([x,.24,1.13],[x,.24,1.28],.21,.21,coal,M,9);
}
function forge(g) {
  for(const s of [-1,1]) {
    const x=1.21*s;
    for(let j=0;j<5;j++) g.box(x,.25+j*.5,0,.83,.48,1.58,tint(steel,.68+.26*cos(j)),S);
    g.box(x,2.49,0,1.13,.21,1.88,copper,M);
    chain(g,x,2.3,.91,8);
  }
  drum(g,0,-.18,1.72,3.35,1.72,.76,rust,S,8);
  drum(g,0,-.18,3.26,4.83,.69,.57,steel,S,8);
  for(const h of [3.25,3.64,4.61,4.83]) drum(g,0,-.18,h,h+.13,.79,.8,copper,M,8);
  drum(g,0,-.18,4.95,4.99,.53,.52,[255,109,20],E);
  g.box(0,1.08,.32,1.78,2.18,.93,coal,S);
  for(let i=-4;i<=4;i++) {
    const h=1.73-.041*i*i;
    g.box(i*.176,h/2,.84,.17,h,.18,[255,82+14*(4-Math.abs(i)),19],E);
    g.box(i*.194,h+.14,.93,.195,.29,.24,steel,M);
    if(i%2===0) g.box(i*.169,.57,1,.067,1.14,.096,coal,M);
  }
  g.box(0,.26,1.02,2.08,.31,.48,copper,M);
  g.box(0,.39,1.11,1.46,.1,.42,[255,192,59],E);
}
function beacon(g) {
  drum(g,0,0,-.3,.68,1.51,1.18,steel,S,9);
  for(let j=0;j<5;j++) {
    const r=1.1-j*.096;
    drum(g,0,0,.58+j*.61,1.19+j*.61,r,r-.096,j%2?rust:cream,S,12);
  }
  g.box(0,1.17,.96,.52,1.1,.17,wood);
  for(const y of [2.11,3.1]) g.box(0,y,1.17-.13*y,.19,.36,.2,[255,179,63],E);
  drum(g,0,0,3.59,3.84,1.08,1.13,steel,M,12);
  drum(g,0,0,3.86,4.62,.49,.48,[255,213,89],E,10);
  for(let j=0;j<12;j++) {
    const a=j*tau/12,b=(j+1)*tau/12;
    drum(g,cos(a),sin(a),3.8,4.17,.035,.03,copper,M,4);
    g.limb([cos(a),4.17,sin(a)],[cos(b),4.17,sin(b)],.031,.031,copper,M,4);
    if(j%2===0) drum(g,.6*cos(a),.6*sin(a),3.81,4.64,.069,.052,coal,M,5);
  }
  drum(g,0,0,4.6,5.12,.91,.12,[56,109,118],M,10);
  drum(g,0,0,5.1,5.4,.085,.026,gold,M);
}
function cutter(g) {
  const rim=(j,s,k)=>{const t=j/5;return [2.16*t,.66*k+.35*t**4,.74*s*(1-t*t)*(.48+.52*k)]};
  for(let i=-5;i<5;i++) {
    for(const s of [-1,1]) {
      for(let j=0;j<3;j++) g.quad(rim(i,s,j/3),rim(i+1,s,j/3),rim(i+1,s,(j+1)/3),rim(i,s,(j+1)/3),[wood,rust,copper][j],W);
      g.limb(rim(i,s,1),rim(i+1,s,1),.05,.05,cream,W,4);
    }
    g.quad(rim(i,-1,1),rim(i,1,1),rim(i+1,1,1),rim(i+1,-1,1),wood,W);
  }
  g.limb([0,.54,0],[0,3.88,0],.095,.045,wood);
  for(const s of [-1,1]) {
    const p=(u,v)=>[s*(.08+u*(s<0?1.48:1.93)*(1-v)),.99+v*(s<0?2.57:2.18)+.19*u*(1-v),.12+.52*sin(u*PI)*(1-v)];
    for(let j=0;j<6;j++) for(let i=0;i<4;i++)
      g.quad(p(i/4,j/6),p((i+1)/4,j/6),p((i+1)/4,(j+1)/6),p(i/4,(j+1)/6),j===1&&s<0?rust:tint(cream,.92+.1*sin(i)),CLS.CLOTH);
    g.limb([0,3.63,0],[s*2,.89,0],.024,.019,cream,W,4);
  }
  g.tri([0,3.92,0],[-.97,3.75,.16],[0,3.51,0],rust,CLS.CLOTH);
}
function dune(g) {
  const p=(i,j)=>{
    const u=i/8,v=j/5, arc=Math.cos(u*PI/2);
    return [3.07*u,1.48*(1-Math.abs(v))*arc-.12,1.25*u*u+v*(v<0?2.1:1.24)*(.42+.58*arc)+.37*sin(4*u)];
  };
  for(let i=-8;i<8;i++) for(let j=-5;j<5;j++)
    g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tint([247,176,98],j<0?1.17+.069*sin(j*4):.78+.106*cos(j*3)),CLS.SAND);
}
function prism(g) {
  for(let j=0;j<7;j++) {
    const a=j*2.4,x=.66*cos(a),z=.58*sin(a),h=j?1.1+.83*(1+sin(j*5)):3.87;
    const r=j?.345:.55,dx=x*.63,blue=[53,166,173];
    const p=(i,v)=>[x+r*cos(i*tau/6)+v*dx,h*v-.08,z+r*sin(i*tau/6)];
    for(let i=0;i<6;i++) {
      const col=[blue,[118,223,211],[56,114,160],[228,155,82],[63,205,192],[146,239,255]][(i+j)%6];
      g.quad(p(i,0),p(i+1,0),p(i+1,.82),p(i,.82),col,C);
      g.tri(p(i,.82),p(i+1,.82),[x+dx,h,z],tint(col,1.3),C);
      if(i===1) g.limb(p(i,.46),p(i,.82),.026,.022,cream,E,4);
    }
  }
}
function glacier(g) {
  for(let j=0;j<5;j++) {
    const x=(j-2)*.47,h=[1.18,2.91,3.73,2.3,1.66][j],z=.24*cos(j*1.91);
    const tip=[x-.57,h,z-.11],r=.52+.13*sin(j);
    g.limb([x,-.21,z],tip,r,.31,tint([74,147,196],.79+.2*cos(4*j)),C,5);
    g.limb(tip,[x-.78,h+.68,z+.18],.36,.01,ice,C,5);
    g.tri([x-.84,h+.13,z+.19],[x-.79,h+.71,z+.18],[x-.32,h-.43,z+.33],white,N);
    g.limb([x,.09,z+.32],[x-.46,h*.62,z+.72],.33,.045,j%2?ice:white,C,4);
    drum(g,x,z+.18,-.17,.29+.11*sin(j),.79,.4,white,N,7);
  }
}
function cornice(g) {
  g.box(0,2.31,0,1.58,.38,1.6,[74,111,147],S);
  for(let j=0;j<5;j++) {
    const x=j*.33-.66,h=2.64+.15*cos(j*3);
    drum(g,x,.14,2.43,h+.17,.62,.35,white,N,7);
    for(let i=0;i<2;i++) {
      const dx=x+i*.17-.085,z=.89+.09*sin(i+j*3);
      g.limb([dx,2.54,z],[dx+.04,1.64+.64*cos(i*4+j*1.6),z+.11],.125,.009,i?ice:white,C,5);
    }
    g.limb([x,.03,.41],[x+.11,.34+.12*sin(j),.74],.51,.13,white,N,6);
  }
  g.box(0,1.07,0,1.21,2.14,1.19,[76,93,124],S);
}
const builds={crag,mine,forge,beacon,cutter,dune,prism,glacier,cornice};
export const horizonModels=()=>Object.fromEntries(Object.entries(builds).map(([k,f])=>['vista:'+k,sculpture(f)]));
// Linear R8 field: distance to the shore (coast) or ice coverage (tundra).
// No extra map-sized texture outside these two places.
export function coastOrIce(area) {
  const coast=area.id==='coast.wild',width=area.width,height=area.height;
  if(!coast && area.id!=='frost.wild') return null;
  const data=new Uint8Array(width*height);
  for(let z=0;z<height;z++) for(let x=0;x<width;x++) {
    const c=area.colors[z][x],i=z*width+x;
    if(!coast) {data[i]=c==='ice'?255:0;continue;}
    if(c!=='water') continue;
    let d=16;
    for(let v=-3;v<=3;v++) for(let u=-3;u<=3;u++)
      if(u*u+v*v<d && (area.colors[z+v]?.[x+u]??'water')!=='water') d=u*u+v*v;
    data[i]=Math.round(255*Math.sqrt(d)/4);
  }
  return {width,height,data};
}
const zones=['peaks.wild','coast.wild','dunes.wild','frost.wild'];
export function horizonScene(base,area,ground,lib,entities=[]) {
  const zone=zones.indexOf(area?.id)+1;
  if(!zone) {
    const upper=upperScene(base,area,ground,lib,entities);
    const atlas=atlasScene(fieldScene(upper,area,ground,lib,entities),area,ground,lib,entities);
    return unnamedScene(candourScene(chalkScene(thresholdScene(unbrokenScene(assentScene(championScene(scholarScene(keepsakeScene(reverseScene(whisperScene(dreamScene(crossingScene(atlas,area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities),area,ground,lib,entities);
  }
  if(!base || base.horizon || !lib?.models || !area.colors || !area.blocked) return base;
  const additions=[],lights=[...(base.lights||[])],emitters=[...(base.emitters||[])];
  const reserved=new Set([...area.entities,...entities].map(e=>e.y*area.width+e.x));
  const clear=new Set();
  function add(key,x,z,scale=1,yaw=0,cut=0) {
    const i=Math.floor(x),j=Math.floor(z),model='vista:'+key;
    if(!area.blocked[j]?.[i] || reserved.has(j*area.width+i)) return;
    if((zone===2)!==(area.colors[j][i]==='water')) return;
    if(!lib.models.has(model)) lib.models.set(model,sculpture(builds[key]));
    const y=zone===2?-.4:ground.heightAt(x,z);
    additions.push({model,x,y,z,scale,yaw,radius:6});
    if(cut) for(let b=-1;b<=1;b++) for(let a=-cut;a<=cut;a++) {
      if(area.blocked[j+b]?.[i+a]) clear.add((j+b)*area.width+i+a);
    }
    const light=(h,d,r,color,flicker=0)=>lights.push({x,y:y+h*scale,z:z+d*scale,radius:r,color,flicker});
    if(key==='forge') {
      light(1.36,1.63,6.25,[2.7,.81,.19],.16);
      emitters.push({type:'ember',x,y:y+.75,z:z+1.25},{type:'smoke',x,y:y+4.97*scale,z});
    }
    if(key==='mine') light(1.41,1.38,4.8,[1.96,1.01,.34],.095);
    if(key==='beacon') light(4.28,.57,6.7,[2.41,1.65,.62]);
    if(key==='prism') light(1.42,.92,3.85,[.18,1.23,1.58]);
    if(key==='glacier' && scale>=.9) light(1.26,1.05,3.88,[.18,.71,1.33]);
  }
  if(zone===1) {
    for(const [x,z] of [[141,65],[12,21],[32,58]]) add('forge',x+.5,z+.28,1,0,2);
    for(const [x,z] of [[34,63],[137,65],[102,47],[120,64]]) add('mine',x+.5,z+.26,.95,0,2);
    for(const p of area.flora||[]) if(p.kind==='rock' && p.key%6===0 && p.z>3 &&
      !additions.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<3.28)) add('crag',p.x,p.z,.78+.055*(p.key%7),p.key);
  } else if(zone===2) {
    for(const [x,z] of [[114,81],[93,76],[29,75]]) add('beacon',x+.5,z+.5,1.08);
    for(const [x,z,yaw] of [[120,80,.19],[152,11,-.22],[22,74,-.21],[148,76,.12]])
      add('cutter',x+.5,z+.5,.94,yaw);
  } else if(zone===3) {
    for(const [x,z] of [[44,39],[103,46],[167,62],[73,8],[42,38]]) add('prism',x+.5,z+.5,.96,x,1);
    for(const [x,z] of [[48,38],[40,40],[99,43],[163,62],[75,8]]) add('dune',x+.5,z+.45,1.08,.06,2);
    for(const p of area.flora||[]) if(p.kind==='rock' && p.key%4===0 && p.z>3 &&
      !additions.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<4.15)) {
      const glass=p.key%3===0;
      add(glass?'prism':'dune',p.x,p.z,.65+(p.key%7)*.05,.35*sin(p.key),glass?0:1);
    }
  } else {
    for(const [x,z] of [[75,43],[89,35],[134,22],[144,54]])
      add('glacier',x+.5,z+.5,1.04,.14*sin(x));
    for(const [x,z] of [[80,44],[84,42],[138,23]]) add('cornice',x+.5,z+.5,x===84?.78:1.08);
    for(const p of area.flora||[]) if(p.kind==='rock' && p.key%5===0 && p.z>3 &&
      !additions.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<3.15)) add('glacier',p.x,p.z,.58+.06*(p.key%7),p.key);
  }
  const statics=base.statics.filter(o=>!clear.has(Math.floor(o.z)*area.width+Math.floor(o.x)) || !/^rock[ABC]$/.test(o.model));
  statics.push(...additions);
  return {...base,statics,lights,emitters,horizon:{zone,mask:coastOrIce(area)}};
}
