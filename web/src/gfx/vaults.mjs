// The recess behind an opaque back wall belongs to the scenery, not the map.
// Each assembly is packed once per library. No camera-dependent placements.
import { sculpture } from './clairval.mjs';
import { hash } from './world-scene.mjs';
import { CLS } from './materials.mjs';

const { STONE, METAL, CRYSTAL, FOLIAGE } = CLS;
const FACET = 30, FALL = 28, PIT = 27; // Only decoded for vault meshes (class -2).
const brass = [194,132,60], slate = [66,67,81], pale = [173,161,147];
const tint = (a,k) => a.map(v=>Math.min(255,Math.round(v*k)));
const hues = {
  spore:[47,215,206], reef:[46,184,217], ink:[121,134,248], quilt:[238,104,158],
  bone:[255,185,82], wild:[94,211,123], moor:[247,123,42], ash:[255,93,23],
  fen:[58,205,181], frost:[104,201,255], peaks:[249,144,54], dunes:[242,180,61],
  veil:[181,119,251], gold:[255,196,78], hour:[65,180,198], feast:[224,91,72], mimic:[240,160,196], lune:[255,224,130], cache:[255,178,96], quai:[255,214,150], murmure:[200,206,255], rebours:[255,208,150], housse:[244,160,180], savoir:[170,205,255], bravo:[255,206,96], accord:[255,176,128], coque:[255,224,150], seuil:[170,210,255], craie:[214,236,224], franc:[196,228,255], appel:[206,180,255],
};

// An oblique six-sided prism with a bevel, an inclusion and a fractured tip.
function prism(g,x,y,z,h,r,lean,c) {
  const point=(i,t,w)=>[x+lean*t+w*r*Math.cos(i*Math.PI/3+.18),
    y+t*h,z+t*.11+w*r*Math.sin(i*Math.PI/3+.18)];
  for(let i=0;i<6;i++) {
    const k=[.31,1.04,.59,.72,.38,.58][i], a=i+1;
    const run=(f,u,t,v,s)=>g.quad(point(i,f,u),point(a,f,u),point(a,t,v),point(i,t,v),tint(c,s),FACET);
    run(0,.56,.29,1,k*.56);
    run(.29,1,.76,.85,k);
    g.tri(point(i,.76,.85),point(a,.76,.85),point(0,1,.17),tint(c,k+.24),FACET);
    if(i===1) g.tri(point(i,.76,.87),point(i+.21,.76,.96),point(i,.33,1.04),
      c.map(v=>Math.round(v*.45+132)),FACET);
  }
}

function geode(g,c) {
  const {limb}=g;
  for(const s of [-1,1]) {
    limb([s*1.1,0,0],[s*.91,.85,.06],.8,.43,slate,STONE);
    prism(g,s*.68,.26,.08,2.15+s*.42,.48,s*.95,tint(c,.87));
    prism(g,s*.97,.12,.26,1.05,.29,s*.86,c);
    prism(g,s*.38,.14,.36,1.67-s*.38,.28,s*.25,c);
  }
  prism(g,0,.33,-.11,3.97,.61,-.38,c);
  for(let j=-2;j<=2;j++) prism(g,j*.33,.03,.52,.55+.44*hash(j,1),.19,j*.09,c);
}

// A broken cornice, not a row of isolated cones. Pendant teeth meet the
// underside of the shelf, with a second, cooler silhouette behind the lip.
function ledge(g,rock,v,green) {
  const {limb}=g;
  for(let i=-3;i<=3;i++) {
    const x=i*.72, k=hash(i,v,43), top=3.65+1.04*k-.48*Math.abs(i/3);
    limb([x,0,-.9],[x+.36*k,top,-1.1],.91,.39,tint(rock,.49+.25*k),STONE,5);
    limb([x,top-.59,-.75],[x+.08,top+.12,.37],.81,.53,tint(rock,1.04+.39*k),STONE,5);
    limb([x,top-.13,-.61],[x-.32,top+.61*k,-.88],.58,.08,tint(rock,.85),STONE,5);
    for(let j=0;j<2;j++) {
      const u=x+j*.32-.13, length=.52+hash(i,j,v+572)*1.34;
      const head=[u,top+.06,.61], mid=[u+.05,top-.34,.89];
      limb(head,mid,.31,.165,tint(rock,1.16),STONE,5);
      limb(mid,[u+.13*k,top-length,1.09],.169,.009,tint(rock,1.89),STONE,5);
      if(green && j===0) {
        let p=[u,top+.35,.76];
        for(let n=0;n<4+k*5;n++) {
          const q=[u+.13*Math.sin(n*.83),p[1]-.25,.91];
          limb(p,q,.045,.037,[92,118,43],FOLIAGE,4);
          limb(q,[q[0]+(n%2?-.26:.26),q[1]-.21,1],.111,.008,[86,166,77],FOLIAGE,4);
          p=q;
        }
      }
    }
  }
}

// Vertical tracery. The oblique view foreshortens the Y axis, so stretch
// the rose in model space. The outer stones have their own reveals.
function rose(g,c,y,r,z) {
  const p=(i,d,b=0)=>[Math.cos(i*Math.PI/12)*r*d,y+Math.sin(i*Math.PI/12)*r*d*1.42,z+b];
  for(let i=0;i<24;i++) {
    const col=i%2?c:[245,135,56];
    g.quad(p(i,.26),p(i+.93,.26),p(i+.93,.83),p(i,.83),tint(col,i%3?.96:.61),CLS.EMISSIVE);
    g.quad(p(i,.84,.06),p(i+.98,.84,.06),p(i+.98,1,.06),p(i,1,.06),i%3?brass:pale,METAL);
    if(i%2===0) {
      g.tri(p(i,.23,.03),p(i+1,.8,.03),p(i+2,.23,.03),tint(c,1.08),CRYSTAL);
      g.limb(p(i,.18,.08),p(i,.89,.08),.038,.055,brass,METAL,4);
    }
  }
  g.limb([0,y,z],[0,y,z+.14],r*.29,r*.23,[255,210,119],CRYSTAL,8);
}

function arcade(g,c,region,broken) {
  const {box,limb}=g;
  const forge=['ash','peaks'].includes(region), frost=region==='frost';
  const blocks=forge?[[79,67,67],[97,78,68],[121,95,79]]:[[100,102,123],[136,130,130],[112,109,116]];
  const at=(i,r,z)=>[r*Math.cos(i*Math.PI/17),2.18+r*1.04*Math.sin(i*Math.PI/17),z];
  if(!broken) {
    box(0,2.96,-.02,4.31,1.86,.72,[34,35,52],STONE);
    for(let i=0;i<17;i++) g.tri([0,2.17,.37],at(i,2.24,.37),at(i+1,2.24,.37),[27,25,39],STONE);
    if(forge) {
      // A furnace mouth screened by vertical firebars, with two iron flues.
      box(0,3.08,.46,2.17,1.68,.12,[247,73,14],CLS.EMISSIVE);
      for(let i=-3;i<=3;i++) {
        const x=i*.33;
        box(x,3.13,.58,.14,1.91,.21,slate,METAL);
        limb([x,2.31,.54],[x+.14,3.18+.7*hash(i,3),.53],.23,.03,[255,185,56],CLS.EMISSIVE);
      }
      for(const s of [-1,1]) {
        limb([s*1.38,3,-.28],[s*1.38,5.03,-.28],.48,.32,slate,METAL,8);
        for(const y of [4.6,5.02]) box(s*1.38,y,-.28,.83,.16,.83,brass,METAL);
      }
    } else if(region==='dunes' || region==='gold') {
      for(let i=0;i<16;i++) {
        const t=i*Math.PI/8, p=r=>[Math.cos(t)*r,3.32+1.24*r*Math.sin(t),.61];
        limb(p(.52),p(i%2?.85:1.14),.13,.018,brass,METAL,4);
      }
      limb([0,3.32,.5],[0,3.32,.72],.58,.47,[255,163,37],CLS.EMISSIVE,12);
    } else rose(g,c,3.36,1.09,.51);
  }
  for(const s of [-1,1]) {
    const x=s*2.18, short=broken&&s>0;
    for(let i=0;i<(short?3:7);i++) box(x,.24+.51*i,.09,1.05,.49,1.2,blocks[(i+1)%3],STONE);
    for(const a of [-1,1]) {
      const u=x+a*.21;
      limb([u,.2,.72],[u,short?1.49:2.4,.72],.23,.18,pale,STONE,7);
      for(const h of [.28,short?1.31:2.17]) box(u,h,.72,.51,.17,.53,brass,METAL);
    }
    if(short) continue;
    box(x,2.4,.45,1.34,.23,1.31,pale,STONE);
    box(x,3.51,.13,1.16,.21,1.28,brass,METAL);
    limb([x,3.53,.14],[x,4.83,.14],.65,.03,blocks[1],STONE,4);
    if(frost) {
      box(x,3.66,.14,1.23,.15,1.32,[181,222,246],CLS.SNOW);
      for(let k=-2;k<=2;k++) limb([x+k*.23,3.64,.84],[x+k*.23,2.95+.43*hash(k,s),.91],
        .119,.008,[141,208,249],CRYSTAL,5);
    }
    for(let j=0;j<3;j++) box(x+(j-1)*.24,2.98,.73,.13,j===1?.69:.43,.12,c,CRYSTAL);
    if(!broken) {
      box(s*1.48,2.98,.49,.39,1.24,.22,slate,STONE);
      box(s*1.48,2.98,.62,.19,.99,.12,c,CRYSTAL);
    }
  }
  for(let i=0;i<17;i++) {
    if(broken && i<11) continue;
    const a=i+.026,b=i+.974,r=i===8?2.89:2.64;
    g.quad(at(a,2.06,.69),at(b,2.06,.69),at(b,r,.69),at(a,r,.69),i===8?brass:blocks[i%3],STONE);
    g.quad(at(a,r,.69),at(b,r,.69),at(b,r,-.45),at(a,r,-.45),blocks[(i+1)%3],STONE);
    g.quad(at(a,1.95,.73),at(b,1.95,.73),at(b,2.05,.73),at(a,2.05,.73),brass,METAL);
  }
}

function sluice(g) {
  const {box,limb}=g;
  for(const s of [-1,1]) {
    const x=s*1.41;
    for(let i=0;i<7;i++) box(x,.26+.52*i,0,.74,.51,1.13,i%2?slate:[88,112,119],STONE);
    for(const h of [.3,2.34,3.64]) box(x,h,.02,1,.19,1.34,brass,METAL);
    limb([x,3.71,0],[x,4.43,0],.38,.015,[82,213,188],CRYSTAL,5);
  }
  box(0,1.88,-.41,2.19,3.75,.64,[42,62,76],STONE);
  box(0,3.63,-.15,2.38,.25,.82,pale,STONE);
  rose(g,[63,225,193],3.13,.71,.12);
  box(0,2.12,.32,2.26,.24,1.19,brass,METAL);
  for(let i=-5;i<=5;i++) {
    const x=i*.174, z=.95+.06*Math.cos(i*8);
    const a=[x,2.31,.12], b=[x,2.27,z], d=[x*1.13,-.34,z+.53];
    limb(a,b,.151,.127,[55,147,176],FALL,5);
    limb(b,d,.128,.09,i%2?[61,156,193]:[90,192,211],FALL,5);
  }
}

// The old prison: paired basalt needles joined by a sagging chain.
// The centre stays empty so the lava below can be seen between the links.
function fetters({limb,tri},well) {
  const iron=[119,90,76], hot=[251,91,12];
  // A shallow lip on the lava itself. Apparent depth is shaded locally;
  // the basin, navigable island and fire gate keep their original geometry.
  if(well) {
    const p=i=>[2.44*Math.cos(i*Math.PI/16),.014,1.96*Math.sin(i*Math.PI/16)];
    for(let i=0;i<32;i++) tri([0,.014,0],p(i),p(i+1),hot,PIT);
  }
  for(const s of [-1,1]) {
    for(let j=0;j<7;j++) {
      const a=j*2.4, x=s*3.21+1.09*Math.cos(a), z=.85*Math.sin(a);
      const h=.49+hash(j,s)*1.48;
      limb([x,-.4,z],[x,h,z],.71,.51,j%2?slate:[59,43,49],STONE,6);
      limb([x,h-.18,z],[x,h-.12,z],.545,.544,hot,CLS.EMISSIVE,6);
    }
    const x=s*3.21;
    limb([x,-.42,0],[x,3.2,0],.81,.51,[62,45,56],STONE,6);
    for(const y of [2.36,2.93]) limb([x,y,0],[x,y+.16,0],.63,.63,brass,METAL,6);
    limb([x,3.2,0],[x+s*.29,4.18,0],.5,.04,slate,STONE,6);
  }
  for(let j=-8;j<=8;j++) {
    const x=j*.35, y=.74+.238*x*x;
    const p=t=>[x+.29*Math.cos(t),y+.14*x*Math.cos(t)+(j%2?.16:.036)*Math.sin(t),
      .11+(j%2?.036:.16)*Math.sin(t)];
    for(let k=0;k<8;k++) limb(p(k*Math.PI/4),p((k+1)*Math.PI/4),.068,.068,iron,METAL,4);
  }
}

export function vaultScene(scene,area,library,entities=[]) {
  if(!scene.cave || area.plain || area.interior || area.walls==='wood' || area.id.startsWith('court.')) return null;
  const rock=area.generated || area.walls==='rock', region=area.region||'abbey';
  const c=hues[region]||[103,156,249], stone=scene.palette.rock;
  const {width,height}=scene, statics=[], lights=[], emitters=[];
  const seed=[...area.id].reduce((n,ch)=>Math.imul(n,31)+ch.charCodeAt(0)|0,7);
  const avoid=new Set([...entities,...(area.doors||[])].map(o=>o.y*width+o.x));
  const fossils=region==='bone'?scene.statics.filter(o=>o.model==='rib'):[];
  const solid=(x,z)=>area.blocked[z]?.[x] && ['stone','leaf'].includes(area.colors[z][x]);
  const face=(x,z)=>solid(x,z) && area.blocked[z+1]?.[x]===false;
  const add=(key,build,x,z,sx=1,sy=1)=>{
    const model='vault:'+region+':'+key;
    if(!library.models.has(model)) library.models.set(model,sculpture(build));
    statics.push({model,x,z,y:0,scale:[sx,sy,1],radius:6,id:100+(statics.length%500),glass:true,cls:-2});
  };
  const light=(x,y,z,radius,rgb=c,gain=1)=>lights.push({x,y,z,radius,color:rgb.map(v=>v*gain/255)});
  // A rear clearance check in screen-depth, including diagonals. No tall
  // decoration across a thin wall, in a doorway or on a puzzle element.
  const safe=(x,z,r,depth)=>{
    for(let i=x-r;i<=x+r;i++) {
      if(i<0 || i>=width || avoid.has(z*width+i) || avoid.has((z+1)*width+i)) return false;
      for(let j=z;j>=Math.max(0,z-depth);j--) if(!solid(i,j)) return false;
    }
    return true;
  };
  const green=['spore','wild','fen'].includes(region);
  for(let z=0;z<height-2;z++) {
    for(let i=0;i<width;) {
      if(!face(i,z)) { i++; continue; }
      const left=i;
      while(i<width && face(i,z)) i++;
      const n=i-left;
      if(n<(rock?3:6)) continue;
      const count=Math.max(1,Math.floor(n/(rock?5:9)));
      for(let j=0;j<count;j++) {
        const x=left+Math.floor(n*(j+.5)/count), px=x+.5, roll=hash(x,z,seed);
        if(!safe(x,z,3,5)) continue;
        if(rock) {
          const variant=Math.floor(roll*4);
          add('ledge'+variant+':'+stone.join(','),g=>ledge(g,stone,variant,green),px,z+.18,.91+.19*roll,1+roll*.17);
          const ribs=fossils.some(o=>Math.abs(o.x-px)<3 && Math.abs(o.z-z)<2);
          if(ribs) {
            light(px,2.4,z+2.4,5,[255,179,95],1.18);
          } else if(j%2===0) {
            const dir=roll>.5?1:-1;
            const size=.71+hash(x,z,seed+71)*.4;
            add('geode',g=>geode(g,c),px+dir*.66,z+.87,.79*size,(.95+.21*roll)*size);
            light(px+dir*.66,2.26,z+2.06,5.25,c,1.62);
          } else if(n>=10) add('ruin',g=>arcade(g,c,region,true),px,z+.65,.88,1);
        } else {
          const broken=roll<.25 && j>0;
          add(broken?'ruin':'apse',g=>arcade(g,c,region,broken),px,z+.39);
          light(px,3.15,z+1.92,5.65,c,1.56);
          if(!broken && ['ash','peaks'].includes(region)) emitters.push({type:'ember',x:px,y:2.46,z:z+1.12});
        }
      }
    }
  }
  if(area.id==='ash.lair') for(const x of [32,42,52]) {
    const lava=(u,v)=>area.blocked[v]?.[u] && area.colors[v][u]==='lava';
    if(!Array.from({length:10},(_,i)=>x-5+i).every(u=>[18,19,20,21].every(v=>lava(u,v)))) continue;
    add(x===42?'well':'fetters',g=>fetters(g,x===42),x,20);
    for(const s of [-1,1]) {
      light(x+s*3.21,1.74,21.51,5,[255,92,21],1.73);
      emitters.push({type:'ember',x:x+s*2.53,y:.28,z:20.74});
    }
  }
  // The four-tile intake at the head of the king's canal. Do not place
  // water on a bridge, a sluice switch or one of the changing floor tiles.
  if(area.id==='fen.lair' && safe(52,3,2,4) &&
      [50,51,52,53].every(x=>[4,5].every(z=>area.blocked[z][x] && area.colors[z][x]==='water'))) {
    add('sluice',sluice,52,3.58);
    light(52,1.55,5.43,5.2,[69,194,241],1.58);
    for(const x of [51.5,52.5]) emitters.push({type:'cascade',x,y:2.31,z:4.61});
  }
  // The way back bears a warm, hooded light. Stay on a solid north wall,
  // never on an interactive portal, a puzzle tile or a thin partition.
  const exit=entities.find(e=>e.type==='portal' && e.id.endsWith('.out'));
  if(exit) {
    const x=exit.x;
    for(let z=exit.y-1;z>=Math.max(1,exit.y-9);z--) {
      if(!face(x,z)||!safe(x,z,0,1)) continue;
      if(statics.some(s=>Math.abs(s.x-x)<2 && Math.abs(s.z-z)<2)) break;
      add('waylight',({box,limb})=>{
        box(0,1.03,0,.56,2.06,.48,slate,STONE);
        for(const y of [.31,1.42,2.17]) box(0,y,.1,.77,.115,.69,brass,METAL);
        box(0,1.81,.32,.46,.59,.39,[255,174,62],CLS.EMISSIVE);
        for(const s of [-1,1]) limb([s*.31,1.42,.48],[s*.25,2.15,.48],.044,.055,brass,METAL);
        limb([0,2.18,.12],[0,2.56,.12],.54,.06,pale,STONE,4);
      },x+.5,z+.94);
      statics.at(-1).y=.64;
      light(x+.5,2.45,z+1.56,5.4,[255,155,61],1.8);
      break;
    }
  }
  if(!statics.length) return null;
  return {statics:scene.statics.concat(statics),lights:scene.lights.concat(lights),
    emitters:scene.emitters.concat(emitters),trees:[]};
}
