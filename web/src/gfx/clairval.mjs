// Original scenery for the playable part of Clairval. Each tree or house is
// one packed mesh, with the existing material tags and no extra draw calls.
import { CLS } from './materials.mjs';
import { hash } from './world-scene.mjs';

const TAU = 2*Math.PI;
// Plate 55 C: keep foundations and door tiles fixed. Apply scale after
// decoding the mesh, since a raised chimney would overflow packed Int16.
const HEIGHT_GAIN = 1.4, TREE_SPREAD = 1.12;
export function villageEmitters(emitters,statics=[]) {
  return emitters.map(e=>{
    if (e.type!=='smoke') return e;
    const roof=statics.find(o=>o.stack && o.x+.9===e.x && o.z-.4===e.z);
    return {...e,y:roof?.stack ?? e.y*HEIGHT_GAIN};
  });
}
const shade = (color,f) => color.map(c=>Math.max(0,Math.min(255,Math.round(c*f))));
const sum = (a,b,k=1) => a.map((v,i)=>v+b[i]*k);
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
const unit = a => { const d=Math.hypot(...a); return a.map(v=>v/d); };
const radial = (p,a,r,h=0) => [p[0]+Math.cos(a)*r,p[1]+h,p[2]+Math.sin(a)*r];

export function sculpture(build) {
  const xyz=[], rgba=[], min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
  function tri(a,b,c,color,tag) {
    for (const p of [a,b,c]) {
      rgba.push(...color,tag);
      for (let i=0;i<3;i++) {
        min[i]=Math.min(min[i],p[i]); max[i]=Math.max(max[i],p[i]);
        xyz.push(Math.round(p[i]*6000));
      }
    }
  }
  function quad(a,b,c,d,color,tag) {
    tri(a,b,c,color,tag); tri(a,c,d,color,tag);
  }
  function box(x,y,z,w,h,d,color,tag=CLS.WOOD) {
    const edge = s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+s*h/2,z+j*d/2]);
    const low=edge(-1), high=edge(1);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(low[i],low[j],high[j],high[i],color,tag);
    }
    quad(...high,shade(color,1.09),tag);
    quad(...low,shade(color,.65),tag);
  }
  // A tapered, solid limb. The plane perpendicular to the axis also works
  // for horizontal rafters and for a trunk growing straight upwards.
  function limb(a,b,r,s,color,tag=CLS.WOOD,n=6) {
    const axis=unit(sum(b,a,-1));
    const u=unit(cross(axis,Math.abs(axis[2])>.95?[1,0,0]:[0,0,1])), v=cross(axis,u);
    const ring=(p,radius)=>Array.from({length:n},(_,i)=>{
      const angle=(i+.5)*TAU/n;
      return sum(sum(p,u,Math.cos(angle)*radius),v,Math.sin(angle)*radius);
    });
    const low=ring(a,r), high=ring(b,s);
    for (let i=0;i<n;i++) {
      const j=(i+1)%n;
      quad(low[i],low[j],high[j],high[i],shade(color,.84+.24*hash(i,n)),tag);
    }
    for (let i=1;i<n-1;i++) {
      tri(low[0],low[i],low[i+1],color,tag);
      tri(high[0],high[i],high[i+1],color,tag);
    }
  }
  build({tri,quad,box,limb});
  return {positions:new Int16Array(xyz),colors:new Uint8Array(rgba),
    meta:{kind:'static',frames:1,clips:{idle:[0,1,1]},vertices:rgba.length/4,quantum:1/6000,min,max}};
}

// An irregular, overhanging skirt and a broken upper edge. The foliage
// shader supplies the small scale breakup, not a noisy animated silhouette.
export function spray({tri,quad},p,w,h,color,seed) {
  const n=7, skirt=[], top=[];
  for (let i=0;i<n;i++) {
    const a=(i+.27*hash(i,seed))*TAU/n;
    skirt.push(radial(p,a,w*(.71+.43*hash(i,seed+1)),h*(hash(i,seed+2)*.48-.45)));
    top.push(radial(p,a+.22,w*(.43+.36*hash(i,seed+3)),h*(.28+hash(i,seed+4)*.48)));
  }
  for (let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(sum(p,[0,-.68*h,0]),skirt[i],skirt[j],shade(color,.62),CLS.FOLIAGE);
    quad(skirt[i],skirt[j],top[j],top[i],shade(color,.84+.32*hash(i,seed+5)),CLS.FOLIAGE);
    tri(top[i],top[j],sum(p,[.13*w,h,.1*w]),shade(color,1.22),CLS.FOLIAGE);
  }
}

export function villageTree(name,variant) {
  const elder=name.startsWith('ancient'), birch=name==='birch', broad=name==='oak3';
  const seed=variant*109+name.length*17+(Number(name.at(-1))||0);
  const bark=birch?[216,207,176]:elder?[120,79,51]:[135,88,55];
  const green=birch?[155,193,72]:elder?[88,142,79]:broad?[132,176,61]:[103,166,69];
  const h=birch?4.59:elder?4.68:broad?3.93:4.32;
  const radius=birch ? .145 : elder ? .36 : .235;
  const reach=birch ? .83 : elder ? 1.52 : broad ? 1.48 : 1.18;
  return sculpture(g=>{
    const {limb}=g;
    const base=[0,0,0], knee=[.08,.46,-.04], elbow=[-.14,h*.31,.07], fork=[.05,h*.54,-.09];
    // The toes split near the soil. Alternate long and short heels to keep
    // the outline legible where the roots meet the grass.
    for (let i=0;i<7;i++) {
      const a=i*TAU/7+.51*hash(i,seed), size=(i%2===0?1:.66)*(elder?1.08:birch ? .62 : .88);
      const heel=radial(base,a,size*.5,.105), toe=radial(base,a+.27,size,.015);
      limb([0,.32,0],heel,radius*.85,radius*.42,bark,CLS.WOOD,5);
      limb(heel,toe,radius*.44,.022,shade(bark,.84),CLS.WOOD,4);
      if (!birch && i%2===0) limb(heel,radial(base,a-.32,size*.81,.015),.074,.012,bark,CLS.WOOD,4);
    }
    limb(base,knee,radius*1.44,radius*1.04,bark,CLS.WOOD,8);
    limb(knee,elbow,radius*1.06,radius*.88,bark,CLS.WOOD,8);
    limb(elbow,fork,radius*.93,radius*.63,bark,CLS.WOOD,7);
    const leader=[-.12,h*.86,-.06];
    limb(fork,leader,radius*.7,.046,bark);
    const arms=birch?5:elder?7:6;
    for (let i=0;i<arms;i++) {
      const a=i*2.4+variant*.73, t=i/(arms-1);
      const width=reach*(1.06-.36*t)*(.88+.21*hash(i,seed+8));
      const shoulder=sum(elbow,sum(fork,elbow,-1),t);
      const knuckle=radial(shoulder,a,width*.67,.16+.31*hash(i,seed+1));
      const tip=radial(base,a+.18,width,h*(.65+.21*t+.04*hash(i,seed+4)));
      const finger=radial(knuckle,a-.62,width*.52,(tip[1]-knuckle[1])*.73);
      limb(shoulder,knuckle,radius*.58,radius*.37,bark);
      limb(knuckle,tip,radius*.39,.044,bark,CLS.WOOD,5);
      limb(knuckle,finger,radius*.24,.021,bark,CLS.WOOD,4);
      const color=shade(green,.79+.32*hash(i,seed+5)+.15*t);
      const span=(birch ? .46 : elder ? .76 : .65)*(.86+.27*hash(i,seed+3));
      spray(g,tip,span,birch ? .58 : .50,color,seed+17*i);
      if (i%3===0) {
        const twig=radial(finger,a-.15,.28,.25);
        limb(finger,twig,.038,.012,bark,CLS.WOOD,4);
        spray(g,twig,span*.48,.25,shade(color,1.2),seed+31+i);
      } else spray(g,finger,span*.69,.31,shade(color,1.06),seed+51+i);
    }
    spray(g,leader,birch ? .59 : .87,h*.16,shade(green,1.18),seed+97);
    if (elder) {
      // A snapped lateral stub with a pale cut face and two shelf fungi.
      const end=[-.62,1.66,.36];
      limb(elbow,end,.19,.115,bark);
      limb(end,sum(end,[-.025,.02,.02]),.116,.109,[202,154,85]);
      for (let k=0;k<2;k++) limb([.24,.63+k*.24,.21],[.24,.71+k*.24,.21],.18,.12,[203,133,59],CLS.FLOWER,7);
    }
  });
}

const WOOD=[107,58,33], TRIM=[171,106,55], IRON=[74,78,87], STONE=[155,145,127];
const STYLES={
  AUBERGE:{roof:[177,72,42],plaster:[228,182,115],shutter:[104,46,35]},
  ARCHIVES:{roof:[68,112,146],plaster:[202,204,179],shutter:[54,97,107]},
  FORGE:{roof:[89,83,93],plaster:[167,145,124],shutter:[98,69,44]},
  HERBES:{roof:[100,146,64],plaster:[224,194,142],shutter:[65,129,95]},
  HOME:{roof:[184,117,55],plaster:[231,191,129],shutter:[73,122,122]},
};

// Sloping planes with overlapping courses. Each row projects beyond the
// one below it. Leave the narrow seams dark even in the midday sun.
function tiles({quad,box,tri},eave,ridge,color,seed) {
  const peak=-.12, slope=(ridge-eave)/1.5;
  for (const side of [-1,1]) {
    const p=(x,t,lift=0)=>[x,ridge-t*slope+lift,peak+side*t];
    quad(p(-1.96,0),p(1.96,0),p(1.96,1.5),p(-1.96,1.5),shade(color,.56),CLS.ROOF);
    for (let row=0;row<6;row++) {
      const low=row*.25, high=low+.26;
      for (let i=0;i<=10;i++) {
        const a=-1.955+(i-(row%2)*.5)*.391;
        const x0=Math.max(-1.955,a), x1=Math.min(1.955,a+.38);
        if (x1<=x0) continue;
        const tone=shade(color,.84+.36*hash(row,i,seed));
        quad(p(x0,low,.016),p(x1,low,.016),p(x1,high,.072),p(x0,high,.072),tone,CLS.ROOF);
        quad(p(x0,high,.072),p(x1,high,.072),p(x1,high),p(x0,high),shade(tone,.66),CLS.ROOF);
      }
    }
    box(0,eave-.045,peak+side*1.46,3.92,.14,.11,WOOD);
    const x=side*1.78;
    tri([x,eave,peak-1.5],[x,eave,peak+1.5],[x,ridge,peak],WOOD,CLS.WOOD);
  }
  for (let j=0;j<9;j++) box((j-4)*.435,ridge+.055,peak,.424,.14,.21,shade(color,1.18),CLS.ROOF);
}

function dormer({box,tri,quad,limb},x,y,size,style,archive) {
  const w=size, z=1.32;
  const top=y+w*.93, front=(dx,h)=>[x+dx,h,z];
  box(x,y-.22,.98,w*1.86,.58,.63,style.plaster,CLS.CLOTH);
  tri(front(-w,y),front(w,y),front(0,top),style.plaster,CLS.CLOTH);
  for (const s of [-1,1]) {
    const edge=x+s*(w+.09);
    quad([x,top+.07,z+.1],[edge,y-.06,z+.1],[edge,y-.06,.17],[x,top+.07,.17],shade(style.roof,.86),CLS.ROOF);
    tri([edge,y-.06,z+.1],[edge,y-.06,.17],[edge,y-.55,z+.1],WOOD,CLS.WOOD);
    limb([x,top+.06,z+.11],[edge,y-.06,z+.11],.079,.079,TRIM,CLS.WOOD,4);
  }
  box(x,y-.38,z,w*2,.105,.15,WOOD);
  // Round attic light, a raised frame and recessed coloured glass.
  const radius=w*.39;
  const round=(r,depth,ink,tag)=>limb([x,y+.07,z],[x,y+.07,z+depth],r,r,ink,tag,10);
  round(radius+.07,.06,WOOD,CLS.WOOD);
  round(radius,.077,archive?[99,188,212]:[255,181,76],CLS.EMISSIVE);
  box(x,y+.07,z+.09,.05,radius*2,.048,WOOD);
  box(x,y+.07,z+.09,radius*2,.05,.048,WOOD);
}

function windowBay(g,x,style,herbs,archive) {
  const {box,limb}=g, z=1.05, y=1.25;
  box(x,y,z,.82,1.26,.16,WOOD);
  box(x,y,z+.09,.64,1.04,.035,archive?[142,197,216]:[255,186,83],CLS.EMISSIVE);
  for (const s of [-1,1]) {
    box(x+s*.36,y,z+.124,.075,1.13,.13,TRIM);
    box(x+s*.515,y,z+.045,.218,1.09,.09,style.shutter);
    for (const h of [-.33,.33]) box(x+s*.515,y+h,z+.106,.22,.078,.052,WOOD);
  }
  box(x,y,z+.134,.06,1.08,.063,WOOD);
  for (const h of [-.15,.23]) box(x,y+h,z+.135,.68,.056,.067,WOOD);
  box(x,y+.61,z+.09,.99,.092,.23,TRIM);
  box(x,y-.62,z+.13,1.02,.115,.39,STONE,CLS.STONE);
  if (herbs) {
    box(x,.73,1.33,.93,.26,.25,TRIM);
    for (let i=0;i<9;i++) {
      const dx=x+(i-4)*.099, h=.89+.24*hash(i,24);
      limb([dx,.82,1.36],[dx+.045,h,1.4],.066,.025,[100,159,50],CLS.GRASS,4);
      box(dx,h,1.41,.084,.105,.1,i%3?[224,124,196]:[251,217,96],CLS.FLOWER);
    }
  }
}

function hearth({box,limb},x) {
  box(x,1.04,1.08,1.16,1.83,.45,[92,84,85],CLS.STONE);
  box(x,.9,1.33,.93,1.18,.11,[42,33,37],CLS.STONE);
  for (let i=-2;i<=2;i++) {
    const a=[x+i*.153,.47,1.4], b=[x+i*.128,.92+.29*hash(i,16),1.42];
    limb(a,b,.15,.012,i%2?[255,96,12]:[250,171,26],CLS.EMISSIVE,5);
  }
  for (const s of [-1,1]) box(x+s*.51,.94,1.33,.17,1.14,.25,STONE,CLS.STONE);
  box(x,1.58,1.34,1.28,.21,.32,IRON,CLS.METAL);
  box(x,.4,1.36,1.15,.24,.32,STONE,CLS.STONE);
}

// Shop symbols are geometry, not lettering stamped over the ASCII atlas.
function tradeSign({box,limb},label) {
  const x=-1.55, z=1.76, y=1.78, gold=[248,188,79];
  const paint=label==='HERBES'?[30,97,67]:label==='ARCHIVES'?[31,65,103]:label==='FORGE'?[51,49,58]:[123,35,31];
  box(x,y+.54,1.41,.095,.11,.79,IRON,CLS.METAL);
  box(x,y+.54,z,.81,.092,.125,TRIM);
  for (const s of [-1,1]) box(x+s*.24,y+.39,z,.048,.27,.058,IRON,CLS.METAL);
  box(x,y,z,.81,.74,.12,TRIM);
  box(x,y,z+.075,.71,.635,.07,paint,CLS.CLOTH);
  const bar=(dx,dy,w,h)=>box(x+dx,y+dy,z+.13,w,h,.065,gold,CLS.CRYSTAL);
  const stroke=(a,b,c,d)=>limb([x+a,y+b,z+.15],[x+c,y+d,z+.15],.043,.043,gold,CLS.CRYSTAL,5);
  if (label==='FORGE') {
    bar(0,.14,.55,.12); bar(0,0,.22,.23); bar(0,-.16,.38,.09);
  } else if (label==='ARCHIVES') {
    for (const s of [-1,1]) bar(s*.135,.01,.21,.34);
    bar(0,-.19,.12,.08);
  } else if (label==='HERBES') {
    stroke(-.08,-.22,.06,.24); stroke(-.03,-.07,-.2,.12); stroke(.01,.01,.19,.14);
  } else {
    bar(-.06,-.025,.25,.35); bar(-.06,.185,.34,.075);
    bar(.14,.1,.19,.065); bar(.14,-.09,.19,.065); bar(.22,0,.065,.2);
  }
}

// The projecting timber storey sits above the original door lintel.
function gallery({box,limb},eave,style,archives,balcony) {
  const floor=2.17, h=eave-floor, y=floor+h*.5;
  const gold=[239,175,75], glass=archives?[120,201,240]:[255,172,64];
  box(0,y,1.17,3.66,h,.38,style.plaster,CLS.CLOTH);
  for(const level of [floor,eave-.065]) box(0,level,1.36,3.85,.13,.27,WOOD);
  for(const x of [-1.78,-.58,.58,1.78]) box(x,y,1.4,.11,h,.14,WOOD);
  for(const x of [-1.16,0,1.16]) {
    box(x,y,1.4,.74,h*.79,.1,WOOD);
    box(x,y,1.46,.58,h*.62,.05,glass,CLS.EMISSIVE);
    box(x,y,1.5,.055,h*.68,.055,TRIM);
    box(x,y+.08,1.5,.61,.063,.08,TRIM);
    for(const s of [-1,1]) {
      box(x+s*.433,y,1.431,.133,h*.73,.08,style.shutter);
      if(archives) limb([x+s*.38,y+h*.31,1.52],[x,y+h*.45,1.52],.054,.045,gold,CLS.METAL,4);
    }
  }
  if (!balcony) return;
  box(.22,floor,1.7,2.93,.14,.94,TRIM);
  for(let i=0;i<11;i++) {
    const x=-1.18+i*.28;
    box(x,floor+.29,2.12,.073,.57,.09,i%5?TRIM:WOOD);
    if(i%5===0) limb([x,floor-.47,1.19],[x,floor,2.06],.09,.072,WOOD,CLS.WOOD,4);
  }
  box(.22,floor+.56,2.12,2.98,.088,.13,WOOD);
  for(const x of [-1.18,1.62]) box(x,floor+.56,1.77,.12,.088,.7,WOOD);
  for(const x of [-.78,1.12]) {
    box(x,floor+.33,2.21,.67,.22,.19,style.shutter);
    for(let j=-2;j<=2;j++) {
      const p=x+j*.13;
      box(p,floor+.49,2.22,.13,.19,.16,[79,142,64],CLS.GRASS);
      box(p,floor+.61+.07*Math.cos(j*2),2.23,.1,.12,.11,j%2?[251,128,109]:gold,CLS.FLOWER);
    }
  }
}

// Shallow props tucked into the side bays. The central stairs are kept free.
function frontage({box,limb,quad},label,half,style) {
  const iron=CLS.METAL, x=half?-1.1:1.39, z=1.49;
  if (label==='AUBERGE' || label==='FORGE' && !half) {
    const oak=label==='AUBERGE'?[183,111,49]:[112,83,58];
    for(const [u,r] of [[x,.323],[x+(half?-.54:-.52),.2]]) {
      const h=r*2.32;
      limb([u,.03,z],[u,h*.5,z],r*.84,r,oak,CLS.WOOD,10);
      limb([u,h*.5,z],[u,h,z],r,r*.84,oak,CLS.WOOD,10);
      for(const v of [.18,.78]) limb([u,v*h,z],[u,v*h+.067,z],r*.99,r*.99,IRON,iron,10);
      if (label==='FORGE') for(let i=0;i<4;i++)
        limb([u-.12+i*.07,h,z],[u-.2+i*.12,h+.34+hash(i,5)*.43,z],.034,.028,STONE,iron,4);
    }
  } else {
    const books=label==='ARCHIVES', green=label==='HERBES';
    box(x,.48,z,.93,.16,.64,TRIM);
    for(const s of [-1,1]) box(x+s*.34,.23,z,.1,.46,.46,WOOD);
    for(let i=0;i<5;i++) {
      const u=x+(i-2)*.17, h=.18+.22*hash(i,label.length);
      if(books) {
        box(u,.56+h*.5,z,.14,h,.31,i%2?style.shutter:[169,68,43],CLS.CLOTH);
        box(u,.61,z+.16,.116,.041,.023,[244,181,62],iron);
      } else if(green) {
        limb([u,.56,z],[u,.75,z],.068,.106,[186,86,46],CLS.STONE,6);
        limb([u,.74,z],[u+.064,.78+h,z],.067,.018,[91,179,72],CLS.GRASS,4);
        box(u+.064,.79+h,z,.105,.135,.1,i%2?[254,194,69]:[195,108,228],CLS.FLOWER);
      } else box(u,.63,z,.135,.15,.57,IRON,iron);
    }
    if(half) for(let i=0;i<7;i++) {
      const a=x-.65+i*.19,b=a+.19, color=i%2?[242,208,143]:style.shutter;
      quad([a,1.94,1.16],[b,1.94,1.16],[b,1.56,2],[a,1.56,2],color,CLS.CLOTH);
      box((a+b)*.5,1.485,2,.19,.16,.04,color,CLS.CLOTH);
    }
  }
}

// The four labelled buildings are pairs, each with two usable entry tiles.
// Geometry is in tile units; the adjacent doors and lights remain game data.
export function villageHouse(label,half,smokeHeight,province=null) {
  const home=label==='HERBES' && half===1;
  const style=province || STYLES[home?'HOME':label];
  const forge=label==='FORGE' && !half, archive=label==='ARCHIVES', inn=label==='AUBERGE';
  const herbs=label==='HERBES' && !half;
  const upper=inn||archive&&half||herbs;
  const eave=inn?(half?3.24:3.63):archive?(half?3.95:2.25):forge?2.68:herbs?3.25:2.26;
  const ridge=eave+(archive||inn?1.27:1.08);
  return sculpture(g=>{
    const {box,limb}=g;
    const center=.28;
    box(0,eave/2,-.09,3.59,eave,2.24,style.plaster,forge?CLS.STONE:CLS.CLOTH);
    for (let i=0;i<8;i++) box(-1.59+i*.455,.18,1.057,.445,.36,.18,shade(STONE,.76+.32*hash(i,5)),CLS.STONE);
    for (const x of [-1.77,-.31,.87,1.77]) {
      box(x,eave*.5,1.075,.135,eave,.16,WOOD);
      box(x,.19,1.106,.21,.38,.23,STONE,CLS.STONE);
      box(x,eave-.2,1.18,.19,.26,.44,TRIM);
    }
    for (const h of [.4,eave-.14]) box(0,h,1.083,3.66,.135,.2,WOOD);
    for (const s of [-1,1]) {
      const x=s*1.76;
      limb([x,eave-.83,1.14],[x-s*.55,eave-.17,1.14],.081,.081,WOOD,CLS.WOOD,4);
    }
    if (forge) hearth(g,-1.05);
    else windowBay(g,-1.04,style,herbs||home||inn,archive);
    // Narrow eastern bay with a lantern on an iron arm.
    box(1.31,1.27,1.13,.57,1.17,.13,WOOD);
    box(1.31,1.27,1.208,.39,.95,.044,archive?[109,175,207]:[248,174,75],CLS.EMISSIVE);
    for (const y of [1.11,1.46]) box(1.31,y,1.25,.45,.06,.09,WOOD);
    box(1.31,.68,1.2,.65,.11,.29,TRIM);
    // Heavy reveals, individual planks, strap hinges, brass latch and steps.
    box(center,1,1.08,1.14,2,.195,WOOD);
    for (let i=-2;i<=2;i++) box(center+i*.177,.99,1.187,.167,1.73,.047,
      shade(archive||home?style.shutter:[157,82,39],.84+.28*hash(i,33)));
    for (const s of [-1,1]) {
      box(center+s*.51,1.03,1.2,.124,1.95,.21,TRIM);
      box(center-.213,1+s*.49,1.233,.44,.092,.05,IRON,CLS.METAL);
    }
    box(center+.27,1,1.272,.105,.14,.11,[226,165,64],CLS.METAL);
    box(center,2,1.2,1.29,.17,.32,WOOD);
    if(upper) gallery(g,eave,style,archive,!half);
    frontage(g,label,half,style);
    box(center,.075,1.27,1.22,.15,.46,STONE,CLS.STONE);
    box(center-.56,1.86,1.38,.085,.105,.46,IRON,CLS.METAL);
    box(center-.56,1.62,1.53,.165,.28,.17,[244,150,44],CLS.EMISSIVE);
    for (const y of [1.47,1.78]) box(center-.56,y,1.53,.24,.07,.237,IRON,CLS.METAL);
    if (province) province.crown(g,eave,ridge,half);
    else {
      tiles(g,eave,ridge,style.roof,label.length+half);
      if (!forge) dormer(g,half ? .22 : -.42,eave+.47,(inn||archive) ? .74 : .61,style,archive);
      if (inn && !half) dormer(g,1.17,eave+.39,.47,style,false);
    }
    if (!half) {
      tradeSign(g,label);
      const top=province ? province.stack(eave,ridge) : Math.max(smokeHeight,ridge+.41), bottom=eave+.38, x=.9, z=-.4;
      const brick=forge?[151,77,49]:[161,144,124];
      box(x,(top+bottom)/2,z,.52,top-bottom,.5,brick,CLS.STONE);
      box(x,top-.21,z,.61,.125,.59,shade(brick,.74),CLS.STONE);
      box(x,top-.06,z,.67,.125,.65,brick,CLS.STONE);
      box(x,top+.01,z,.41,.03,.39,[35,28,27],CLS.STONE);
    }
  });
}

// Both halves keep their 4-cell span. A hall's culture is recognisable
// from above, even when trees or the street hide the shopfront.
const provinces={
  fen:['reed',0x8a9348,0xb1bb85,0x356b56], wild:['reed',0x478853,0xc59d60,0x865530],
  moor:['reed',0xb8774e,0xcbaa88,0x71547c], spore:['reed',0x63568c,0xb5b891,0x478d85],
  peaks:['gable',0x586882,0xc3baae,0x754330], frost:['gable',0xcadfea,0x8caebb,0x536a8f],
  coast:['sail',0x357b86,0xe9cc9f,0x346391], reef:['sail',0x338d92,0xe9b587,0xc85243],
  dunes:['terrace',0xd5a75b,0xe2ba83,0x148693], gold:['terrace',0xc38632,0xffda91,0x8f3732],
  hour:['terrace',0x67608c,0xd2b583,0x394478], bone:['terrace',0xd6c5a3,0xa89783,0x754035],
  ash:['spire',0x60383a,0x88767a,0xda522c], veil:['spire',0x605395,0xb5a6cb,0x62bbd2],
  rust:['spire',0xa64e30,0xc5a383,0x497b72], quilt:['cloth',0x97415a,0xebca8d,0x44888a],
  ink:['cloth',0x344472,0xd9c699,0x914553], feast:['cloth',0xc56930,0xf0c277,0x95363d], mimic:['cloth',0xd98474,0xf0dcc4,0x5a90c0], rebours:['cloth',0xc8884c,0xfff0d8,0xd8483c], housse:['cloth',0xc4486c,0xf6ecda,0xd8a040], savoir:['cloth',0x4668a8,0xfbecc8,0xd8483c], bravo:['cloth',0xc85038,0xfbecc8,0x5a8a44], accord:['cloth',0xc4624c,0xf6e2c4,0x6a9060], coque:['cloth',0xd8a43c,0xfaf2de,0x488480], seuil:['cloth',0x4a78b8,0xfaf4e4,0xc85848], craie:['cloth',0x3e585c,0xfbf4e6,0xb44058], murmure:['cloth',0x8ca4d8,0xf6ecdf,0xe09aa8], quai:['cloth',0x4a6288,0xe6d6b8,0xd04e42], cache:['cloth',0xb8643c,0xf2ddb2,0x5c7c58], lune:['cloth',0x3c4c94,0xc4c6ea,0xf0cc70],
};
const unpack=n=>[n>>16,(n>>8)&255,n&255];
function localStyle(id) {
  const [shape,a,b,c]=provinces[id],roof=unpack(a),plaster=unpack(b),shutter=unpack(c);
  const gold=[236,176,76],canvas=[245,219,166],ice=[183,227,253];
  const stack=(e,r)=>shape==='terrace'?e+1.24:Math.min(5.37,r+(shape==='gable'?.83:.45));
  function crown(g,e,r,half) {
    const {box,limb,tri,quad}=g;
    if(shape==='terrace') {
      box(0,e+.08,-.08,3.91,.24,2.96,roof,CLS.STONE);
      for(const s of [-1,1]) {
        box(s*1.85,e+.33,-.08,.17,.42,2.94,plaster,CLS.STONE);
        box(0,e+.33,s*1.4-.08,3.89,.42,.17,plaster,CLS.STONE);
      }
      for(let i=-3;i<=3;i++) box(i*.58,e+.64,1.32,.3,.3,.24,roof,CLS.STONE);
      for(let j=0;j<5;j++) limb([-.58,e+.2+j*.208,-.12],[-.58,e+.408+j*.208,-.12],
        1.01-.036*j*j,1.01-.036*(j+1)**2,j===1?gold:shutter,CLS.METAL,12);
      limb([-.58,e+1.2,-.12],[-.58,e+1.6,-.12],.099,.014,gold,CLS.METAL);
      // Alternating panels form an awning above the ground-floor door.
      for(let i=0;i<10;i++) {
        const x=-1.53+i*.315,col=i%2?shutter:canvas;
        quad([x,2.28,1.35],[x+.31,2.28,1.35],[x+.31,1.99,1.97],[x,1.99,1.97],col,CLS.CLOTH);
        box(x+.155,1.9,1.97,.31,.18,.05,col,CLS.CLOTH);
      }
      return;
    }
    const high=shape==='gable'?Math.min(5.16,r+.41):r;
    tiles(g,e,high,roof,id.length+half);
    if(shape==='gable') {
      const beam=id==='frost'?ice:plaster;
      for(let i=-9;i<=9;i++) {
        const x=i*.2,h=.17+.53*hash(i,57);
        limb([x,e+.09,1.42],[x,e-h,1.42],.103,.012,beam,id==='frost'?CLS.CRYSTAL:CLS.WOOD,5);
      }
      dormer(g,-.49,e+.54,.86,{roof,shutter,plaster},false);
      for(const s of [-1,1]) limb([-.49,e+1.53,1.4],[-.49+s*.91,e+.49,1.4],.095,.082,beam,CLS.STONE);
    } else if(shape==='reed') {
      for(let i=-12;i<=12;i++) {
        const x=i*.154,f=hash(i,37);
        limb([x,r+.05,-.12],[x,e-.24*f,1.55],.079,.111,shade(roof,.76+.54*f),CLS.FOLIAGE,4);
        if(i%2) limb([x,e,1.56],[x+.13,e-.34-f*.68,1.55],.095,.024,
          id==='spore'?[119,221,184]:shutter,id==='spore'?CLS.CRYSTAL:CLS.FOLIAGE,5);
      }
      for(const x of [-1.45,-.65,.23,1.47]) limb([x,r+.16,-.11],[x,e+.02,1.58],.051,.052,TRIM);
    } else if(shape==='sail') {
      const mast=half?.43:-.62;
      limb([mast,e+.27,1.14],[mast,r+.4,1.14],.072,.042,WOOD);
      for(const s of [-1,1]) {
        tri([mast,r+.36,1.16],[mast+s*1.21,e+.43,1.34],[mast,e+.18,1.35],s===1?canvas:shutter,CLS.CLOTH);
        limb([mast,r+.38,1.16],[mast+s*1.28,e+.38,1.35],.035,.035,canvas);
      }
      for(let i=-6;i<=6;i++) {
        const x=i*.28,y=e-.31+.06*(i%6)**2*.14;
        limb([x,e,1.48],[x,y,1.51],.022,.021,canvas);
        limb([x,y,1.5],[x,y-.17,1.5],.077,.053,i%2?canvas:[216,76,45],CLS.CLOTH);
      }
    } else if(shape==='spire') {
      for(const x of [-1.55,-.68,.21,1.52]) {
        const h=Math.min(5.25,r+.2+.34*Math.sin(4*x));
        limb([x,e+.46,.92],[x,h,.92],.34,.04,shade(roof,.92),CLS.STONE,5);
        limb([x,e+.37,1.16],[x,h-.14,1.03],.099,.016,shutter,CLS.CRYSTAL,4);
      }
      box(0,e,1.42,3.94,.134,.15,shutter,CLS.METAL);
    } else {
      for(let j=0;j<4;j++) for(let i=0;i<8;i++) {
        const p=(a,b)=>[-1.95+.488*a,r+.097-(r-e)*b/4,-.12+.381*b];
        const col=[shutter,roof,canvas,gold][(3*i+2*j+half)%4];
        tri(p(i,j),p(i+1,j+1),p(i,j+1),col,CLS.CLOTH);
        if(id==='quilt') tri(p(i,j),p(i+1,j),p(i+1,j+1),shade(col,.71),CLS.CLOTH);
      }
      for(const x of [-1.52,1.52]) {
        limb([x,e+.14,1.55],[x,e-.54,1.55],.04,.04,WOOD);
        limb([x,e-.52,1.55],[x,e-.98,1.55],.18,.16,id==='ink'?canvas:gold,CLS.EMISSIVE,8);
      }
    }
  }
  return {roof,plaster,shutter,crown,stack};
}

export function regionalHomes(statics,area,lib) {
  if(!area.houseLabels?.length || !Object.hasOwn(provinces,area.region)) return statics;
  const style=localStyle(area.region);
  return statics.map(o=>{
    if(o.model!=='townhouse' && o.model!=='cottage') return o;
    const lot=area.houseLabels.find(b=>Math.abs(o.z-b.y-1.45)<.001 && (o.x===b.x+2||o.x===b.x+6));
    if(!lot) return o;
    const half=Number(o.x===lot.x+6);
    const use=({AUBERGE:'AUBERGE',LECTURE:'ARCHIVES',LOGIS:'HERBES',FOURNIL:'FORGE',ATELIER:'FORGE'})[lot.label]||'HOME';
    const detail='province:'+area.region+':'+use+half;
    if(!lib.get(detail)) lib.models.set(detail,villageHouse(use,half,0,style));
    const eave=use==='AUBERGE'?3.63:use==='FORGE'?2.68:use==='HERBES'?3.25:2.25;
    const stack=half?0:style.stack(eave,eave+(['AUBERGE','ARCHIVES'].includes(use)?1.27:1.08))*HEIGHT_GAIN;
    return {...o,detail,stack,glass:true,yaw:0,scale:[1,HEIGHT_GAIN,1],radius:7.8};
  });
}

// Banners attach to existing masonry or lamp posts, never to a new obstacle.
function standard(blue) {
  return sculpture(({box,limb,quad,tri})=>{
    const gold=[251,190,71], cloth=blue?[42,132,178]:[195,52,41];
    box(0,1.88,0,.084,3.76,.084,TRIM);
    box(.45,3.45,0,1.19,.078,.084,IRON,CLS.METAL);
    limb([0,3.74,0],[0,4.05,0],.123,.012,gold,CLS.METAL);
    const pin=(x,y)=>[x,y,.06+.046*Math.sin(x*14)];
    for(let i=0;i<8;i++) {
      const a=.08+i*.11,b=a+.11, col=i===0||i===7?gold:cloth;
      const hem=x=>1.74+.65*Math.abs(x-.52);
      quad(pin(a,3.43),pin(b,3.43),pin(b,2.52),pin(a,2.52),col,CLS.CLOTH);
      quad(pin(a,2.52),pin(b,2.52),pin(b,hem(b)),pin(a,hem(a)),col,CLS.CLOTH);
      quad(pin(a,hem(a)),pin(b,hem(b)),pin(b,hem(b)-.09),pin(a,hem(a)-.09),gold,CLS.CLOTH);
    }
    for(const s of [-1,1]) tri([.52,3.18,.15],[.52+s*.244,2.72,.15],[.52,2.39,.15],gold,CLS.CLOTH);
  });
}

function verge(seed) {
  return sculpture(({limb,tri})=>{
    for(let i=0;i<28;i++) {
      const a=TAU*hash(i,seed), r=.39+hash(seed,i)*1.14, x=r*Math.cos(a), z=r*Math.sin(a)*.79;
      const k=.065+.104*hash(seed+17,i);
      if(i%4===0) {
        limb([x,-.06,z],[x,k*.64,z],k*1.4,k*.79,shade(STONE,.71+.38*hash(i,seed+91)),CLS.STONE,5);
      } else {
        const color=i%3?[190,108,34]:[221,172,65], y=.034+hash(i,seed)*.042;
        const u=Math.cos(i)*k,v=Math.sin(i)*k;
        for(const s of [-1,1]) tri([x-u,y,z-v],[x+v*.53*s,y+.028,z-u*.53*s],[x+u,y,z+v],color,CLS.FLOWER);
      }
    }
  });
}

function streets(out,lib) {
  if(!lib.get('town:swallow')) {
    const ink=[54,66,88], feather=[87,106,133], cream=[241,210,171];
    lib.models.set('town:swallow',sculpture(({limb,tri})=>{
      limb([-.22,0,0],[.16,0,0],.044,.095,ink,CLS.CLOTH);
      limb([.16,0,0],[.31,0,0],.097,.022,cream,CLS.CLOTH);
      for(const s of [-1,1]) tri([-.11,.025,.063*s],[-.45,.072,.16*s],[-.21,.013,0],ink,CLS.CLOTH);
    }));
    lib.models.set('town:wing',sculpture(({tri,quad})=>{
      const elbow=[.14,.04,.26], tip=[-.23,.095,.64], rear=[-.12,0,.27];
      quad([.14,0,0],elbow,rear,[-.14,0,0],feather,CLS.CLOTH);
      tri(elbow,tip,rear,ink,CLS.CLOTH);
      tri([.1,.016,.09],[.13,.052,.26],[-.028,.024,.26],cream,CLS.CLOTH);
    }));
  }
  const add=(detail,build,x,y,z,extra={})=>{
    if(!lib.get(detail)) lib.models.set(detail,build());
    out.push({model:'block',detail,x,y,z,scale:[1,1,1],yaw:0,radius:3,...extra});
  };
  for(const [x,z,blue,flip] of [[19.47,16.44,0,0],[25.52,16.44,1,1],[53.52,12.46,1,0],[60.46,12.46,0,1],
      [10.19,8.55,0,1],[47.8,8.55,1,0],[9.22,24.54,0,1],[48.8,24.54,1,0]]) {
    add('town:flag'+blue,()=>standard(blue),x,0,z,{plant:3,sway:.2,yaw:flip?Math.PI:0});
  }
  const roots=out.filter(o=>o.detail?.includes(':clairval'));
  for(const [i,o] of roots.entries()) add('town:verge'+i%4,()=>verge(i%4+13),o.x,o.y,o.z,{flat:true,yaw:i*.73});
  // The two barred sections on the square double as a flower market.
  for(const x of [20.46,24.48]) add('town:market',()=>sculpture(({box,limb})=>{
    for(let j=-1;j<=1;j++) {
      const a=j*.84;
      box(a,.36,0,.81,.57,.6,WOOD);
      for(const h of [.16,.43,.66]) box(a,h,.31,.81,.097,.08,TRIM);
      for(let i=0;i<5;i++) {
        const u=a+(i-2)*.134, v=.79+.42*hash(i,j+4);
        limb([u,.61,0],[u+.09,v,.11],.058,.025,[67,133,58],CLS.GRASS,4);
        box(u+.09,v,.11,.143,.17,.15,[[255,158,49],[193,128,217],[248,202,105]][j+1],CLS.FLOWER);
      }
    }
  }),x,0,16.62);
}

// Keep the logical name, footprint and original tree orientation. The renderer chooses the
// detailed mesh in every pass, including shadows and the mirrored scene.
export function dressClairvalScene(statics,area,library) {
  const height=area.blocked.length, width=area.blocked[0].length;
  const out=statics.map(o=>{
    if (o.x<0 || o.z<0 || o.x>=width || o.z>=height) return o;
    if (['townhouse','cottage','forge','herbalist'].includes(o.model)) {
      const block=area.houseLabels.find(b=>Math.abs(o.z-b.y-1.45)<.001 && (o.x===b.x+2 || o.x===b.x+6));
      if (!block || !Object.hasOwn(STYLES,block.label)) return o;
      const half=Number(o.x===block.x+6);
      const detail=o.model+':'+block.label+half;
      if (!library.get(detail)) {
        const height=library.size(o.model)[1]*o.scale[1];
        library.models.set(detail,villageHouse(block.label,half,height));
      }
      const stack=half?0:(library.get(detail).meta.max[1]-.025)*HEIGHT_GAIN;
      return {...o,detail,glass:true,stack,scale:[1,HEIGHT_GAIN,1],yaw:0,radius:7.6};
    }
    if (!/^(oak[23]?|ancient2?|birch)$/.test(o.model)) return o;
    const variant=hash(o.x*100,o.z*100,52)<.5?0:1;
    const detail=o.model+':clairval'+variant;
    if (!library.get(detail)) library.models.set(detail,villageTree(o.model,variant));
    const [x,y,z]=o.scale;
    return {...o,detail,scale:[x*TREE_SPREAD,y*HEIGHT_GAIN,z*TREE_SPREAD],radius:Math.max(o.radius,4.6)};
  });
  streets(out,library);
  return out;
}
