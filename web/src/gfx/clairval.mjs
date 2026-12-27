// Original scenery for the playable part of Clairval. Each tree or house is
// one packed mesh, with the existing material tags and no extra draw calls.
import { CLS } from './materials.mjs';
import { hash } from './world-scene.mjs';
import { workshopCrown, workshopExtras, facadeVines, workshopEmitters, dressRegionalTown } from './town-dressing.mjs';

const TAU = 2*Math.PI;
// Plate 55 C: keep foundations and door tiles fixed. Apply scale after
// decoding the mesh, since a raised chimney would overflow packed Int16.
const HEIGHT_GAIN = 1.4, TREE_SPREAD = 1.12;
export function villageEmitters(emitters,statics=[]) {
  const mapped=emitters.map(e=>{
    if (e.type!=='smoke') return e;
    const roof=statics.find(o=>o.stack && o.x+.9===e.x && o.z-.4===e.z);
    return {...e,y:roof?.stack ?? e.y*HEIGHT_GAIN};
  });
  return workshopEmitters(mapped,statics);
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
  // Face-culled box for wall-mounted trim: skip hidden back/bottom/side faces
  // (b=-z, r=+x, f=+z, l=-x, u=+y, d=-y) so houses carry much richer silhouettes
  // inside the packed vertex budget.
  function slab(x,y,z,w,h,d,color,tag=CLS.WOOD,skip='bd') {
    const edge = s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+s*h/2,z+j*d/2]);
    const low=edge(-1), high=edge(1), sides='brfl';
    for (let i=0;i<4;i++) {
      if (skip.includes(sides[i])) continue;
      const j=(i+1)%4;
      quad(low[i],low[j],high[j],high[i],i===2?color:shade(color,.88),tag);
    }
    if (!skip.includes('u')) quad(...high,shade(color,1.11),tag);
    if (!skip.includes('d')) quad(...low,shade(color,.64),tag);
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
  build({tri,quad,box,slab,limb});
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

const WOOD=[74,43,26], TRIM=[148,92,48], IRON=[66,70,82], STONE=[186,178,162], BRASS=[238,184,78];
// High-contrast Dofus-inspired palettes: luminous plaster panels framed by dark
// timber and dressed ashlar stone, so every house reads instantly in colored ASCII.
const STYLES={
  AUBERGE:{roof:[196,76,42],plaster:[248,224,180],shutter:[134,36,34],timber:[72,41,24],trim:[152,92,46],stone:[192,182,162],iron:[60,64,74],door:[142,68,34],glass:[255,198,86],brick:[168,78,52],wallTag:CLS.CLOTH},
  ARCHIVES:{roof:[58,112,162],plaster:[224,228,218],shutter:[42,108,120],timber:[64,66,78],trim:[132,126,118],stone:[198,200,192],iron:[56,64,78],door:[54,96,118],glass:[136,226,248],brick:[148,142,136],wallTag:CLS.STONE},
  FORGE:{roof:[74,80,96],plaster:[198,182,164],shutter:[116,66,40],timber:[60,44,36],trim:[122,82,52],stone:[156,148,138],iron:[54,56,66],door:[98,54,32],glass:[255,168,62],brick:[178,76,46],wallTag:CLS.STONE},
  HERBES:{roof:[86,148,66],plaster:[240,232,194],shutter:[44,118,86],timber:[78,52,32],trim:[146,104,58],stone:[186,184,162],iron:[62,70,66],door:[62,114,76],glass:[255,212,112],brick:[166,136,112],wallTag:CLS.CLOTH},
  HOME:{roof:[202,124,52],plaster:[250,228,186],shutter:[48,126,132],timber:[78,48,28],trim:[158,104,56],stone:[190,180,160],iron:[66,68,78],door:[72,118,114],glass:[255,204,96],brick:[172,122,92],wallTag:CLS.CLOTH},
};

const eaveOf=(use,half)=>use==='AUBERGE'?(half?3.08:3.48):use==='ARCHIVES'?(half?3.72:2.62):use==='FORGE'?(half?2.54:2.76):use==='HERBES'?(half?2.42:3.22):half?2.38:2.56;
const spanOf=half=>half?[-2.02,1.94]:[-1.94,2.02];
const roofSpan=half=>half?[-2.02,2.16]:[-2.16,2.02];

// Generous overhanging roof planes with crisp staggered courses (5 x 9) that
// read clearly in ASCII instead of dissolving into tiny noisy lines.
function tiles({tri,quad,box,slab},eave,ridge,style,half,seed) {
  const peak=-.06, reach=1.66, slope=(ridge-eave)/reach;
  const [xMin,xMax]=roofSpan(half), width=xMax-xMin, cx=(xMin+xMax)/2;
  const color=style.roof, beam=style.timber;
  const outer=half?1.96:-1.96, edgeDir=half?1:-1;
  for (const side of [-1,1]) {
    const p=(x,t,lift=0)=>[x,ridge-t*slope+lift,peak+side*t];
    quad(p(xMin,0),p(xMax,0),p(xMax,reach),p(xMin,reach),shade(color,.52),CLS.ROOF);
    const rows=5, cols=9, stepX=width/cols, stepT=reach/rows;
    for (let row=0;row<rows;row++) {
      const low=row*stepT, high=low+stepT+.02;
      for (let i=0;i<=cols;i++) {
        const a=xMin+(i-(row%2)*.5)*stepX;
        const x0=Math.max(xMin,a), x1=Math.min(xMax,a+stepX-.025);
        if (x1<=x0) continue;
        const tone=shade(color,.80+.38*hash(row,i,seed));
        quad(p(x0,low,.015),p(x1,low,.015),p(x1,high,.088),p(x0,high,.088),tone,CLS.ROOF);
        quad(p(x0,high,.088),p(x1,high,.088),p(x1,high,.005),p(x0,high,.005),shade(tone,.58),CLS.ROOF);
      }
    }
    // Fascia board and exposed rafter tails on the south overhang only.
    slab(cx,eave-.065,peak+side*(reach-.04),width,.15,.12,beam,CLS.WOOD,'bd');
    if (side===1) for (let i=0;i<5;i++) {
      const rx=xMin+.28+i*(width-.56)/4;
      slab(rx,eave-.11,peak+1.44,.12,.14,.38,style.trim,CLS.WOOD,'bdu');
    }
  }
  // Outer gable bargeboard (never placed on the center seam, so paired wings merge).
  const gx=outer+edgeDir*.06;
  tri([gx,eave,peak-reach],[gx,eave,peak+reach],[gx,ridge,peak],shade(style.plaster,.92),style.wallTag);
  slab(gx+edgeDir*.06,eave+(ridge-eave)*.5,peak,.11,.12,reach*1.92,beam,CLS.WOOD,'d');
  // Bold ridge cap and wrought cresting finials along the roof spine.
  const caps=7;
  for (let j=0;j<caps;j++) {
    const rx=xMin+(j+.5)*width/caps;
    slab(rx,ridge+.065,peak,width/caps-.02,.15,.26,shade(color,1.22),CLS.ROOF,'d');
  }
  const fTop=Math.min(5.36,ridge+.36);
  box(outer*.65,(ridge+fTop)/2,peak,.09,Math.max(.12,fTop-ridge-.04),.09,style.iron,CLS.METAL);
  box(outer*.65,fTop,peak,.16,.12,.16,BRASS,CLS.METAL);
}

// Hexagonal Dofus-style corner turret / belfry on the secondary wing (half=1),
// giving inns and archives a memorable asymmetric skyline below the Int16 cap.
function turret({limb,box},x,base,style,archive) {
  const z=.16, hTop=5.38, wallTop=Math.min(4.32,base+.78), roofTop=Math.min(5.18,wallTop+.92);
  limb([x,base-.28,z],[x,base+.06,z],.88,.82,style.stone,CLS.STONE,8);
  limb([x,base,z],[x,wallTop,z],.72,.76,style.plaster,style.wallTag,8);
  limb([x,wallTop-.04,z],[x,wallTop+.10,z],.86,.86,style.timber,CLS.WOOD,8);
  for (const a of [-.45,.45]) {
    const wx=x+Math.sin(a)*.71, wz=z+Math.cos(a)*.71;
    box(wx,(base+wallTop)*.5+.06,wz,.26,.44,.12,style.glass,CLS.EMISSIVE);
    box(wx,(base+wallTop)*.5+.30,wz,.34,.08,.18,style.trim,CLS.WOOD);
  }
  limb([x,wallTop+.08,z],[x,roofTop,z],.96,.06,archive?style.roof:shade(style.roof,.86),CLS.ROOF,8);
  limb([x,roofTop-.04,z],[x,hTop,z],.075,.02,BRASS,CLS.METAL,5);
  box(x+.14,hTop-.12,z,.24,.10,.05,BRASS,CLS.METAL);
}

function dormer({slab,tri,quad,limb},x,y,size,style,archive) {
  const w=size, z=1.42, top=y+w*.96;
  const front=(dx,h)=>[x+dx,h,z];
  slab(x,y-.22,1.06,w*1.92,.62,.74,style.plaster,style.wallTag,'bd');
  tri(front(-w,y),front(w,y),front(0,top),style.plaster,style.wallTag);
  for (const s of [-1,1]) {
    const edge=x+s*(w+.11);
    quad([x,top+.08,z+.12],[edge,y-.06,z+.12],[edge,y-.06,.18],[x,top+.08,.18],shade(style.roof,.90),CLS.ROOF);
    tri([edge,y-.06,z+.12],[edge,y-.06,.18],[edge,y-.55,z+.12],style.timber,CLS.WOOD);
    limb([x,top+.08,z+.13],[edge,y-.06,z+.13],.082,.082,style.trim,CLS.WOOD,4);
  }
  slab(x,y-.38,z,w*2.08,.11,.18,style.timber,CLS.WOOD,'b');
  const radius=w*.41;
  const round=(r,depth,ink,tag)=>limb([x,y+.10,z],[x,y+.10,z+depth],r,r,ink,tag,8);
  round(radius+.09,.065,style.stone,CLS.STONE);
  round(radius,.08,style.glass,CLS.EMISSIVE);
  slab(x,y+.10,z+.10,.055,radius*2,.05,style.timber,CLS.WOOD,'b');
  slab(x,y+.10,z+.10,radius*2,.055,.05,style.timber,CLS.WOOD,'b');
  if (archive) limb([x,top+.06,z+.06],[x,top+.38,z+.06],.055,.018,BRASS,CLS.METAL,5);
}

// Crisp recessed window bay framed by stone/timber with tilted painted shutters
// and warm emissive panes. Leaves broad plaster margin around it.
function windowBay(g,x,style,herbs,round=false) {
  const {slab,limb}=g, z=1.18, y=1.34;
  if (round) {
    // Nautical brass porthole (coast / reef).
    limb([x,y,z],[x,y,z+.12],.50,.50,style.trim,CLS.WOOD,10);
    limb([x,y,z+.04],[x,y,z+.17],.43,.43,BRASS,CLS.METAL,10);
    limb([x,y,z+.07],[x,y,z+.20],.31,.31,style.glass,CLS.EMISSIVE,10);
    slab(x,y,z+.21,.64,.055,.04,style.timber,CLS.WOOD,'b');
    slab(x,y,z+.21,.055,.64,.04,style.timber,CLS.WOOD,'b');
    return;
  }
  slab(x,y,z+.04,.84,1.22,.11,style.timber,CLS.WOOD,'b');
  slab(x,y,z+.08,.66,1.02,.05,style.glass,CLS.EMISSIVE,'b');
  for (const s of [-1,1]) {
    slab(x+s*.50,y,z+.06,.24,1.10,.08,style.shutter,CLS.CLOTH,'b');
    slab(x+s*.50,y+.32,z+.11,.24,.07,.04,style.timber,CLS.WOOD,'b');
    slab(x+s*.50,y-.32,z+.11,.24,.07,.04,style.timber,CLS.WOOD,'b');
  }
  slab(x,y,z+.12,.055,1.06,.055,style.timber,CLS.WOOD,'b');
  slab(x,y+.16,z+.12,.68,.055,.055,style.timber,CLS.WOOD,'b');
  slab(x,y+.62,z+.08,1.06,.11,.22,style.stone,CLS.STONE,'bd');
  slab(x,y-.62,z+.12,1.08,.12,.34,style.stone,CLS.STONE,'bd');
  if (herbs) {
    slab(x,.76,z+.28,.96,.24,.24,style.trim,CLS.WOOD,'b');
    for (let i=0;i<5;i++) {
      const dx=x+(i-2)*.18, h=.94+.18*hash(i,24);
      limb([dx,.86,z+.30],[dx+.03,h,z+.34],.08,.025,[88,162,56],CLS.GRASS,4);
      slab(dx,h+.02,z+.36,.12,.11,.10,i%2?[242,116,136]:[254,218,86],CLS.FLOWER,'b');
    }
  }
}

// Monumental stone hearth with glowing forge embers visible from the street.
function hearth({slab,limb},x,style) {
  const z=1.18;
  slab(x,1.08,z+.06,1.24,1.88,.28,shade(style.stone,.66),CLS.STONE,'bd');
  slab(x,.94,z+.22,.96,1.16,.08,[28,20,24],CLS.STONE,'b');
  slab(x,.70,z+.26,.76,.42,.06,[255,112,24],CLS.EMISSIVE,'b');
  for (let i=-2;i<=2;i++) {
    const a=[x+i*.15,.48,z+.34], b=[x+i*.11,.98+.28*hash(i,16),z+.37];
    limb(a,b,.155,.018,i%2?[255,86,12]:[255,198,42],CLS.EMISSIVE,4);
  }
  for (const s of [-1,1]) slab(x+s*.54,.94,z+.26,.18,1.18,.24,style.stone,CLS.STONE,'bd');
  slab(x,1.62,z+.28,1.36,.22,.34,style.iron,CLS.METAL,'b');
  slab(x,.38,z+.30,1.28,.24,.34,style.stone,CLS.STONE,'bd');
}

// Shop symbols are bold geometry on a wrought-iron bracket, never stamped text.
const trades={
  fours:[0xc2522e,0x7d3628],halles:[0xac783c,0x725030],relais:[0x487c9a,0x305468],
  cierges:[0xc28636,0x823e4e],tisserands:[0x2a6c82,0xb64432],teintures:[0x844678,0x368888],
  moulin:[0x4c7484,0x944832],cloches:[0x525a66,0x347060],arpenteurs:[0x425884,0x7e4836],
  refuge:[0x587446,0x5a4236],verger:[0x7a9c48,0x964234],ruches:[0xc8863c,0x4c7030],
};
function tradeSign({box,slab,limb},label,craft,style) {
  const x=-1.68, z=1.92, y=1.92;
  const paint=label==='HERBES'?[28,108,72]:label==='ARCHIVES'?[30,68,112]:label==='FORGE'?[48,50,62]:[138,34,30];
  slab(x,y+.54,1.54,.10,.11,.82,style.iron,CLS.METAL,'b');
  limb([x,y+.34,1.22],[x,y+.54,1.58],.045,.045,style.iron,CLS.METAL,4);
  slab(x,y+.54,z,.84,.10,.12,style.trim,CLS.WOOD,'b');
  for (const s of [-1,1]) slab(x+s*.25,y+.39,z,.05,.28,.06,style.iron,CLS.METAL,'b');
  box(x,y,z,.84,.76,.11,style.trim,CLS.WOOD);
  slab(x,y,z+.065,.73,.65,.06,paint,CLS.CLOTH,'b');
  const bar=(dx,dy,w,h)=>slab(x+dx,y+dy,z+.11,w,h,.05,BRASS,CLS.CRYSTAL,'b');
  const stroke=(a,b,c,d)=>limb([x+a,y+b,z+.13],[x+c,y+d,z+.13],.044,.044,BRASS,CLS.CRYSTAL,4);
  if(craft==='tisserands'||craft==='teintures'){
    for(let i=-2;i<=2;i++)bar(i*.108,0,.054,.44);
    bar(0,.17,.56,.06);bar(0,-.16,.56,.06);
    stroke(-.24,-.16,.23,.16);
  }else if(craft==='moulin'||craft==='arpenteurs'){
    for(let i=0;i<4;i++)stroke(0,0,.24*Math.sin(i*Math.PI/2+.53),.24*Math.cos(i*Math.PI/2+.53));
  }else if(craft==='fours'||craft==='halles'){
    bar(0,0,.07,.44);
    for(let i=0;i<3;i++)for(const s of [-1,1])stroke(0,i*.13-.19,.16*s,i*.13-.07);
  }else if(craft==='cloches'||craft==='ruches'){
    for(let i=0;i<4;i++)bar(0,.14-.1*i,.2+.1*i,.074);
    bar(0,-.22,.11,.06);
  }else if(craft==='cierges'){
    bar(0,-.08,.15,.34);stroke(0,.13,.05,.26);
  }else if(craft==='relais'){
    for(const s of [-1,1]){bar(.23*s,0,.06,.33);stroke(.23*s,.14,0,-.04)}
    bar(0,-.16,.51,.06);
  }else if (label==='FORGE') {
    bar(0,.14,.56,.12); bar(0,0,.22,.23); bar(0,-.16,.38,.09);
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

// Projecting upper storey (jettied overhang like Dofus inns) with bright plaster
// visible behind crisp dark beams and an airy timber balcony.
function gallery({slab,limb},eave,style,half,archives,balcony) {
  const floor=2.22, h=eave-floor, y=floor+h*.5;
  const [xMin,xMax]=spanOf(half), cx=(xMin+xMax)/2, w=xMax-xMin;
  slab(cx,y,1.22,w,h,.34,style.plaster,style.wallTag,'bd');
  for(const level of [floor,eave-.08]) slab(cx,level,1.40,w+.06,.14,.24,style.timber,CLS.WOOD,'b');
  if (!style.noTimber) for(const x of [xMin+.10,xMax-.10]) slab(x,y,1.42,.13,h,.13,style.timber,CLS.WOOD,'bd');
  const bays=h>1.15?[-1.12,0,1.12]:[-.85,.85];
  for(const x of bays) {
    slab(x,y,1.42,.72,h*.74,.08,style.timber,CLS.WOOD,'b');
    slab(x,y,1.47,.56,h*.58,.04,style.glass,CLS.EMISSIVE,'b');
    slab(x,y,1.50,.05,h*.62,.04,style.trim,CLS.WOOD,'b');
    slab(x,y+.07,1.50,.58,.055,.05,style.trim,CLS.WOOD,'b');
    for(const s of [-1,1]) {
      slab(x+s*.42,y,1.45,.15,h*.68,.06,style.shutter,CLS.CLOTH,'b');
      if(archives) limb([x+s*.36,y+h*.28,1.52],[x,y+h*.40,1.52],.05,.04,BRASS,CLS.METAL,4);
    }
  }
  if (!balcony) return;
  slab(.26,floor,1.76,2.88,.14,.84,style.trim,CLS.WOOD,'b');
  for(let i=0;i<7;i++) {
    const x=-1.06+i*.44;
    slab(x,floor+.28,2.14,.08,.54,.08,i%3?style.trim:style.timber,CLS.WOOD,'b');
    if(i%3===0) limb([x,floor-.44,1.22],[x,floor,2.08],.085,.068,style.timber,CLS.WOOD,4);
  }
  slab(.26,floor+.55,2.14,2.94,.09,.12,style.timber,CLS.WOOD,'b');
  for(const x of [-.66,1.16]) {
    slab(x,floor+.30,2.21,.64,.20,.18,style.shutter,CLS.CLOTH,'b');
    for(let j=-1;j<=1;j++) {
      const p=x+j*.18;
      slab(p,floor+.46,2.22,.16,.16,.14,[78,148,62],CLS.GRASS,'b');
      slab(p,floor+.57,2.23,.12,.11,.10,j%2?[248,118,108]:BRASS,CLS.FLOWER,'b');
    }
  }
}

// Arched doorway with stone voussoirs, plank door, iron straps, stepped threshold
// and projecting Dofus-style timber canopy well above hero head height.
function portal({slab,quad,limb},center,style,half,upper) {
  const z=1.18, roofColor=style.shutter;
  // Wide dressed-stone steps connecting the facade visually to the door tile.
  slab(center,.14,z+.24,1.52,.14,.38,style.stone,CLS.STONE,'bd');
  slab(center,.07,z+.36,1.62,.14,.24,shade(style.stone,.92),CLS.STONE,'bd');
  // Recessed stone arch frame behind the door leaf (zero coplanar fighting!).
  slab(center,1.02,z+.01,1.26,1.98,.10,style.stone,CLS.STONE,'bd');
  for (let i=-2;i<=2;i++) {
    const a=i*.44, vx=center+Math.sin(a)*.56, vy=1.74+Math.cos(a)*.30;
    slab(vx,vy,z+.12,.22,.20,.14,shade(style.stone,i%2?.92:1.12),CLS.STONE,'b');
  }
  // Distinct recessed plank door proud of the backing, with iron hinges & latch.
  slab(center,.94,z+.14,.92,1.68,.10,style.door,CLS.WOOD,'bdu');
  for (const s of [-1,1]) {
    slab(center+s*.49,1.00,z+.15,.14,1.86,.18,style.trim,CLS.WOOD,'bd');
    slab(center-.19,1.00+s*.42,z+.205,.44,.085,.03,style.iron,CLS.METAL,'b');
  }
  slab(center+.26,.98,z+.21,.10,.13,.08,BRASS,CLS.METAL,'b');
  // Timber canopy high above the head; slightly shallower under a jettied balcony.
  const cw=1.52, yIn=2.16, yOut=1.98, zOut=z+(upper?.56:.70);
  quad([center-cw/2,yIn,z+.06],[center+cw/2,yIn,z+.06],[center+cw/2,yOut,zOut],[center-cw/2,yOut,zOut],
    style.noTimber?style.stone:roofColor,style.noTimber?CLS.STONE:CLS.CLOTH);
  slab(center,yOut-.05,zOut,cw+.08,.11,.08,style.trim,CLS.WOOD,'b');
  for (const s of [-1,1]) limb([center+s*.64,1.60,z+.10],[center+s*.64,yOut,zOut-.08],.065,.055,style.timber,CLS.WOOD,4);
  // Hanging wrought-iron lantern beside the porch.
  const lx=center+(half?.64:-.64);
  slab(lx,1.86,z+.32,.075,.09,.44,style.iron,CLS.METAL,'b');
  slab(lx,1.63,z+.48,.16,.26,.16,[252,168,56],CLS.EMISSIVE,'b');
  slab(lx,1.49,z+.48,.22,.06,.22,style.iron,CLS.METAL,'b');
  slab(lx,1.78,z+.48,.22,.06,.22,style.iron,CLS.METAL,'b');
}

// Shallow props tucked into the outer corner bay, clear of central doors.
function frontage({slab,limb,quad},label,half,style) {
  const x=half?1.44:-1.18, z=1.56;
  if (label==='AUBERGE' || label==='FORGE' && !half) {
    const oak=label==='AUBERGE'?[186,112,48]:[108,80,58];
    for(const [u,r] of [[x,.30],[x+(half?-.46:.50),.19]]) {
      const h=r*2.25;
      limb([u,.03,z],[u,h*.52,z],r*.85,r,oak,CLS.WOOD,8);
      limb([u,h*.52,z],[u,h,z],r,r*.85,oak,CLS.WOOD,8);
      for(const v of [.22,.78]) limb([u,v*h,z],[u,v*h+.065,z],r*1.01,r*1.01,style.iron,CLS.METAL,8);
      if (label==='FORGE') for(let i=0;i<3;i++)
        limb([u-.10+i*.09,h,z],[u-.16+i*.14,h+.44+hash(i,5)*.28,z],.032,.024,style.stone,CLS.METAL,4);
    }
  } else {
    const books=label==='ARCHIVES', green=label==='HERBES';
    slab(x,.48,z,.94,.14,.56,style.trim,CLS.WOOD,'bd');
    for(const s of [-1,1]) slab(x+s*.36,.24,z,.10,.48,.44,style.timber,CLS.WOOD,'bd');
    for(let i=0;i<4;i++) {
      const u=x+(i-1.5)*.20, h=.20+.18*hash(i,label.length);
      if(books) {
        slab(u,.56+h*.5,z,.16,h,.30,i%2?style.shutter:[176,68,42],CLS.CLOTH,'b');
        slab(u,.62,z+.16,.13,.04,.02,BRASS,CLS.METAL,'b');
      } else if(green) {
        limb([u,.55,z],[u,.74,z],.065,.10,[192,88,48],CLS.STONE,5);
        limb([u,.73,z],[u+.05,.80+h,z],.065,.018,[84,182,72],CLS.GRASS,4);
        slab(u+.05,.81+h,z,.11,.13,.10,i%2?[254,202,68]:[214,116,232],CLS.FLOWER,'b');
      } else slab(u,.62,z,.14,.14,.50,style.iron,CLS.METAL,'b');
    }
    if(half) for(let i=0;i<5;i++) {
      const a=x-.62+i*.25, b=a+.25, color=i%2?[248,224,174]:style.shutter;
      quad([a,1.98,1.22],[b,1.98,1.22],[b,1.62,2.04],[a,1.62,2.04],color,CLS.CLOTH);
      slab((a+b)*.5,1.54,2.04,.25,.16,.04,color,CLS.CLOTH,'b');
    }
  }
}

// Each 8 x 3 building is a pair of wings welded seamlessly at x = ±2.02.
// Outer edges carry stone quoins, buttresses, bargeboards and shop signs.
export function villageHouse(label,half,smokeHeight,province=null,craft=null) {
  const home=label==='HERBES' && half===1;
  const base=province || STYLES[home?'HOME':label];
  const style=craft ? {...base,roof:unpack(trades[craft][0]),shutter:unpack(trades[craft][1])} : base;
  const forge=label==='FORGE' && !half, archive=label==='ARCHIVES', inn=label==='AUBERGE';
  const herbs=label==='HERBES' && !half;
  const upper=inn||archive&&half||herbs;
  const eave=eaveOf(home?'HOME':label,half);
  const ridge=eave+(archive||inn?1.24:1.12);
  const [xMin,xMax]=spanOf(half), cx=(xMin+xMax)/2, w=xMax-xMin;
  const outer=half?xMax:xMin, inner=half?xMin:xMax, edgeDir=half?1:-1;
  return sculpture(g=>{
    const {box,slab,limb}=g;
    const center=.36;
    // Main luminous plaster/stone body reaching the central seam with zero gap.
    box(cx,eave/2,-.01,w,eave,2.38,style.plaster,style.wallTag);
    // Dressed-stone plinth base and projecting water-table lip.
    slab(cx,.24,1.21,w+.02,.48,.16,style.stone,CLS.STONE,'bd');
    slab(cx,.49,1.24,w+.04,.09,.18,shade(style.stone,1.12),CLS.STONE,'bd');
    // Alternating ashlar quoins and low buttress on the outer corner only.
    const quoinCount=Math.max(4,Math.floor(eave/.52));
    for (let q=0;q<quoinCount;q++) {
      const qw=q%2?.36:.24, qy=.26+q*(eave-.26)/quoinCount;
      slab(outer-edgeDir*(qw*.5-.05),qy,1.20,qw,.36,.16,shade(style.stone,.86+.26*(q%2)),CLS.STONE,'bd');
    }
    slab(outer+edgeDir*.12,.62,1.10,.26,1.24,.30,shade(style.stone,.92),CLS.STONE,'d');
    // Crisp dark timber framing leaving large luminous plaster panels unobstructed.
    if (!style.noTimber) {
      for (const x of [outer-edgeDir*.08,inner+edgeDir*.04])
        slab(x,eave*.5,1.20,.14,eave,.11,style.timber,CLS.WOOD,'bd');
      slab(cx,eave-.14,1.21,w,.15,.13,style.timber,CLS.WOOD,'b');
      if (eave>2.65) slab(cx,2.10,1.21,w,.13,.12,style.timber,CLS.WOOD,'b');
      // Subtle diagonal brace at the outer upper corner (classic medieval silhouette).
      limb([outer-edgeDir*.12,eave-.78,1.22],[outer-edgeDir*.72,eave-.16,1.22],.075,.075,style.timber,CLS.WOOD,4);
    } else {
      // Sculpted stone pilasters for adobe/terrace realms (no brown timber grid).
      slab(outer-edgeDir*.08,eave*.5,1.22,.16,eave,.14,shade(style.stone,1.08),CLS.STONE,'bd');
      slab(cx,eave-.14,1.23,w,.16,.16,shade(style.stone,1.10),CLS.STONE,'bd');
    }
    // Seam pilaster tying the two wings visually at the centre.
    slab(inner,eave*.5,1.20,.14,eave,.12,style.noTimber?shade(style.stone,1.06):style.timber,style.noTimber?CLS.STONE:CLS.WOOD,'bd');
    if (forge) hearth(g,-1.12,style);
    else windowBay(g,-1.08,style,herbs||home||inn,style.porthole);
    // Narrow sunlit lancet window on the inner-east flank.
    slab(1.36,1.34,1.20,.54,1.12,.10,style.timber,CLS.WOOD,'b');
    slab(1.36,1.34,1.24,.38,.92,.04,style.glass,CLS.EMISSIVE,'b');
    slab(1.36,1.34,1.27,.40,.05,.04,style.timber,CLS.WOOD,'b');
    slab(1.36,.76,1.23,.64,.10,.22,style.stone,CLS.STONE,'bd');
    portal(g,center,style,half,upper);
    if(upper) gallery(g,eave,style,half,archive,!half);
    frontage(g,label,half,style);
    if (province) province.crown(g,eave,ridge,half);
    else {
      tiles(g,eave,ridge,style,half,label.length+half);
      if (!forge) dormer(g,half?.22:-.48,eave+.48,(inn||archive)?.72:.60,style,archive);
      if (half && (inn||archive)) turret(g,1.48,eave,style,archive);
      else if (inn && !half) dormer(g,1.22,eave+.36,.44,style,false);
      if (craft) workshopCrown(g,craft,eave,ridge,style,half,hash);
    }
    if (!half) {
      tradeSign(g,label,craft,style);
      if(craft==='tisserands'||craft==='teintures'){
        for(let i=0;i<5;i++){
          const x=-1.18+i*.50;
          slab(x,eave-.44,1.42,.42,.70+.12*(i%2),.05,
            [style.roof,[248,220,152],style.shutter,[242,174,78],style.roof][i],CLS.CLOTH,'b');
        }
      }
      const rawTop=province ? province.stack(eave,ridge) : Math.max(smokeHeight,ridge+.44);
      const top=Math.min(5.40,rawTop), bottom=eave+.32, x=.9, z=-.4;
      const brick=style.brick || (forge?[176,76,46]:[168,148,132]);
      box(x,(top+bottom)/2,z,.56,top-bottom,.54,brick,CLS.STONE);
      slab(x,top-.22,z,.66,.12,.64,shade(brick,.74),CLS.STONE,'d');
      slab(x,top-.06,z,.72,.12,.70,brick,CLS.STONE,'d');
      slab(x,top+.005,z,.42,.02,.40,[32,26,26],CLS.STONE,'bdlrf');
    }
  });
}

// Regional architectural grammar: every biome owns its roof silhouette AND its
// full facade palette (plaster, stone, timber, shutters, door and glass glow).
const provinces={
  fen:['reed',0x8e9a46,0xd6dbb8,0x36725a,0x484e34,0x8a9678,0xffca66],
  wild:['reed',0x4c9458,0xead6b0,0x945a30,0x4c3420,0x9c987e,0xffc668],
  moor:['reed',0xc47e50,0xefe0c8,0x7e5a8c,0x523e36,0x9e9692,0xffd078],
  spore:['reed',0x6858a0,0xd6dce2,0x3ca298,0x3c3c54,0x7c8698,0x7ef2d4],
  peaks:['gable',0x586d8c,0xe0dcd2,0x844432,0x403834,0x9a9ea4,0xffbe5e],
  frost:['gable',0xd4e8f4,0xc8dce8,0x466898,0x464e5e,0xa8bcc8,0xffcf6e],
  coast:['sail',0x368696,0xf4ead8,0x2e649c,0x4c5868,0xb4bec4,0xffcf78],
  reef:['sail',0x2ea0a4,0xf8e2ce,0xd85846,0x5e4a44,0xd4c2b2,0x98f2e8],
  dunes:['terrace',0xe2ae54,0xf8e4bc,0x169aa8,0x8a6440,0xe6cc9e,0xffd87c],
  gold:['terrace',0xd48e2e,0xfff0c4,0x9e3430,0x8c6230,0xf0d69c,0xffda6e],
  hour:['terrace',0x6a649a,0xeadcb8,0x364688,0x524c68,0xcac2ae,0xbce2ff],
  bone:['terrace',0xe2d4b8,0xdcd0be,0x884436,0x645448,0xcabca8,0xffd284],
  ash:['spire',0x6e3a3e,0xb8aaac,0xec5a2e,0x362a2c,0x7c747a,0xff8e3c],
  veil:['spire',0x6858a8,0xd8d0ec,0x5ccce4,0x423a5c,0xa098b8,0x98e6ff],
  rust:['spire',0xb8522e,0xe8d0b2,0x46887c,0x583628,0xb69c84,0xffca68],
  quilt:['cloth',0xaa4462,0xfaf0d8,0x3e9698,0x6c4246,0xd6c4b0,0xffd888],
  ink:['cloth',0x364882,0xf2e8ce,0xa4485c,0x36364c,0xc4beb0,0xd6c8ff],
  feast:['cloth',0xd86e2e,0xfce6b8,0xa63640,0x643c24,0xdcc29e,0xffcf72],
  mimic:['cloth',0xe08674,0xfaf0e2,0x4a8ec8,0x6a4c42,0xd8cab8,0xffd890],
  rebours:['cloth',0xd88e4c,0xfff6e4,0xd8463a,0x684432,0xe0cbb2,0xffd47a],
  housse:['cloth',0xd44c74,0xfbf2e4,0xdca43a,0x623c44,0xd8c8be,0xffd888],
  savoir:['cloth',0x426cb6,0xfcf2dc,0xd8463a,0x3e4c68,0xd8d0be,0x9ed8ff],
  bravo:['cloth',0xd64e36,0xfcf2dc,0x4e9248,0x5c3c2e,0xdccab2,0xffda6e],
  accord:['cloth',0xd0664c,0xfaebd4,0x5e9a62,0x5c463c,0xdac8b4,0xffd888],
  coque:['cloth',0xe2aa38,0xfcf6e6,0x3e8c88,0x645434,0xe0d4bc,0xffde7c],
  seuil:['cloth',0x487ec8,0xfcf8ec,0xd45848,0x3c4c64,0xd8d4ca,0xb8e6ff],
  franc:['cloth',0xd63e42,0xfdfaf4,0x4c88c6,0x543c40,0xdcd8d2,0xdcf0ff],
  appel:['cloth',0x8c6cc8,0xf6f0e2,0xde745c,0x4c4060,0xd4cad8,0xe6d4ff],
  craie:['cloth',0x3c5e64,0xfdf8ee,0xc4425e,0x3e484a,0xd8d4cc,0xfef0b8],
  murmure:['cloth',0x8aa8e2,0xf8f0e6,0xe294a8,0x4c5268,0xd8d0cc,0xffdfbe],
  quai:['cloth',0x486694,0xf0e4ce,0xd84e42,0x3e4452,0xbec0c2,0xffcc78],
  cache:['cloth',0xc4663a,0xf6e6c4,0x528258,0x563c2a,0xd4c2a8,0xffcf7a],
  lune:['cloth',0x3e52a4,0xd8daf2,0xf4ce6c,0x323656,0x9ca4c4,0x9ee0ff],
};
const unpack=n=>[n>>16,(n>>8)&255,n&255];
function localStyle(id) {
  const [shape,a,b,c,d,e,f]=provinces[id];
  const roof=unpack(a), plaster=unpack(b), shutter=unpack(c);
  const timber=unpack(d), stone=unpack(e), glass=unpack(f);
  const gold=[242,182,78], canvas=[250,228,178], ice=[188,232,255];
  const trim=shade(timber,1.52), door=shade(shutter,.88), iron=shape==='spire'?[46,44,52]:[64,68,80];
  const brick=shape==='terrace'?stone:shape==='gable'?shade(stone,.82):shade(roof,.78);
  const wallTag=shape==='terrace'||shape==='spire'?CLS.STONE:CLS.CLOTH;
  const noTimber=shape==='terrace', porthole=shape==='sail';
  const style={roof,plaster,shutter,timber,trim,stone,iron,door,glass,brick,wallTag,noTimber,porthole};
  const stack=(eave,r)=>Math.min(5.38,shape==='terrace'?eave+1.24:r+(shape==='gable'?.68:.46));
  function crown(g,e,r,half) {
    const {slab,limb,tri,quad}=g;
    const [rx0,rx1]=roofSpan(half), rw=rx1-rx0, rcx=(rx0+rx1)/2;
    if(shape==='terrace') {
      slab(rcx,e+.10,-.04,rw,.26,3.02,roof,CLS.STONE,'d');
      for(const s of [-1,1]) slab(rcx,e+.36,s*1.40-.04,rw,.44,.18,stone,CLS.STONE,'d');
      const outer=half?rx1-.08:rx0+.08;
      slab(outer,e+.36,-.04,.18,.44,2.94,stone,CLS.STONE,'d');
      for(let i=-3;i<=3;i++) slab(rcx+i*.58,e+.66,1.34,.30,.28,.24,roof,CLS.STONE,'d');
      const domeX=half?-.52:-.58;
      for(let j=0;j<5;j++) limb([domeX,e+.2+j*.208,-.10],[domeX,e+.408+j*.208,-.10],
        1.04-.036*j*j,1.04-.036*(j+1)**2,j===1?gold:shutter,CLS.METAL,10);
      limb([domeX,e+1.22,-.10],[domeX,e+1.60,-.10],.095,.014,gold,CLS.METAL,5);
      // Striped sun awning across the bright adobe ground floor.
      for(let i=0;i<8;i++) {
        const x=-1.56+i*.39, col=i%2?shutter:canvas;
        quad([x,2.28,1.36],[x+.39,2.28,1.36],[x+.39,2.00,1.98],[x,2.00,1.98],col,CLS.CLOTH);
        slab(x+.195,1.91,1.98,.39,.16,.05,col,CLS.CLOTH,'b');
      }
      return;
    }
    const high=shape==='gable'?Math.min(5.04,r+.34):r;
    tiles(g,e,high,style,half,id.length+half);
    if(shape==='gable') {
      const cap=id==='frost'?ice:stone;
      for(let i=-7;i<=7;i++) {
        const x=rcx+i*.25, h=.20+.50*hash(i,57);
        limb([x,e+.06,1.58],[x,e-h,1.58],.10,.014,cap,id==='frost'?CLS.CRYSTAL:CLS.STONE,4);
      }
      dormer(g,-.56,e+.52,.80,style,false);
      for(const s of [-1,1]) limb([-.56,e+1.46,1.46],[-.56+s*.88,e+.48,1.46],.09,.075,cap,CLS.STONE,4);
    } else if(shape==='reed') {
      for(let i=-10;i<=10;i++) {
        const x=rcx+i*.19, f=hash(i,37);
        limb([x,r+.04,-.06],[x,e-.26*f,1.62],.09,.12,shade(roof,.78+.50*f),CLS.FOLIAGE,4);
        if(i%2) limb([x,e-.02,1.64],[x+.12,e-.36-f*.58,1.62],.095,.024,
          id==='spore'?[126,242,212]:shutter,id==='spore'?CLS.CRYSTAL:CLS.FOLIAGE,4);
      }
      for(const x of [-1.42,-.54,.34,1.48]) limb([x,r+.16,-.06],[x,e+.02,1.64],.05,.05,trim,CLS.WOOD,4);
    } else if(shape==='sail') {
      const mast=half?.46:-.68;
      limb([mast,e+.25,1.20],[mast,r+.40,1.20],.075,.045,timber,CLS.WOOD,5);
      for(const s of [-1,1]) {
        tri([mast,r+.36,1.22],[mast+s*1.24,e+.44,1.40],[mast,e+.18,1.42],s===1?canvas:shutter,CLS.CLOTH);
        limb([mast,r+.38,1.22],[mast+s*1.30,e+.38,1.41],.034,.034,canvas,CLS.CLOTH,4);
      }
      for(let i=-5;i<=5;i++) {
        const x=rcx+i*.34, y=e-.30+.05*(i%5)**2*.14;
        limb([x,e,1.56],[x,y,1.58],.022,.02,canvas,CLS.CLOTH,4);
        limb([x,y,1.57],[x,y-.17,1.57],.08,.055,i%2?canvas:[224,78,46],CLS.CLOTH,4);
      }
    } else if(shape==='spire') {
      // Keep x=0.9 clear on half=0 so the chimney remains the smoke peak.
      for(const x of [-1.62,-.78,.08,1.62]) {
        const h=Math.min(5.22,r+.22+.32*Math.sin(4*x));
        limb([x,e+.46,.96],[x,h,.96],.34,.04,shade(roof,.92),CLS.STONE,5);
        limb([x,e+.36,1.20],[x,h-.14,1.06],.095,.018,shutter,CLS.CRYSTAL,4);
      }
      slab(rcx,e,1.54,rw,.14,.16,shutter,CLS.METAL,'bd');
    } else {
      for(let j=0;j<4;j++) for(let i=0;i<7;i++) {
        const p=(a,b)=>[rx0+rw*a/7,r+.10-(r-e)*b/4,-.06+1.72*b/4];
        const col=[shutter,roof,canvas,gold][(3*i+2*j+half)%4];
        tri(p(i,j),p(i+1,j+1),p(i,j+1),col,CLS.CLOTH);
        tri(p(i,j),p(i+1,j),p(i+1,j+1),shade(col,.78),CLS.CLOTH);
      }
      for(const x of [-1.52,1.52]) {
        limb([x,e+.12,1.62],[x,e-.52,1.62],.04,.04,timber,CLS.WOOD,4);
        limb([x,e-.50,1.62],[x,e-.94,1.62],.18,.15,id==='ink'?canvas:gold,CLS.EMISSIVE,6);
      }
    }
  }
  return {...style,crown,stack};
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
    const eave=eaveOf(use,0);
    const stack=half?0:Math.min(5.40,style.stack(eave,eave+(['AUBERGE','ARCHIVES'].includes(use)?1.24:1.12)))*HEIGHT_GAIN;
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

// Three bays of striped linen and shallow fruit baskets. Everything rests
// on the three blocked counter cells; the painted valance is above head height.
function booth(dye) {
  return sculpture(({box,limb,quad})=>{
    const cloth=[[162,49,35],[39,108,119],[192,111,34]][dye], linen=[245,211,157];
    for(const side of [-1,1]) {
      limb([side*1.32,0,0],[side*1.32,2.55,0],.09,.062,WOOD);
      box(side*1.32,2.52,0,.19,.2,.19,TRIM);
    }
    box(0,.41,0,2.85,.78,.82,WOOD);
    box(-1.33,1.63,.41,.24,.39,.22,[255,177,62],CLS.EMISSIVE);
    for(const y of [1.41,1.85]) box(-1.33,y,.41,.32,.07,.31,TRIM);
    for(const y of [.18,.66,.83]) box(0,y,.41,2.88,.086,.09,TRIM);
    for(let i=0;i<9;i++){
      const x=i*.35-1.575, c=i%2?linen:cloth;
      for(const s of [-1,1]) quad([x,2.51,0],[x+.35,2.51,0],[x+.35,2.14,s*.72],[x,2.14,s*.72],c,CLS.CLOTH);
      box(x+.175,2.05,.72,.35,.2,.055,c,CLS.CLOTH);
      for(let j=0;j<2;j++) box(x+.175,.94+j*.043,.18-j*.31,.24,.21,.22,
        [[221,70,37],[241,177,44],[128,171,59]][(dye+Math.floor(i/3))%3],CLS.FLOWER);
    }
  });
}

function streets(out,lib,area) {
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
  for(const {x,z,dye} of area.stalls||[]) add('town:booth'+dye,()=>booth(dye),x+.5,0,z+.5);
  if(area.stalls) for(const z of [41,79]) for(const x of [53,59])
    add('town:flag'+Number(x===53),()=>standard(x===53),x+.5,0,z+.5,{plant:3,sway:.2});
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

export function dressTownSquare(statics,lights,area,library) {
  if ((!area.id?.endsWith('.town') && !area.id?.endsWith('.hamlet')) || !Object.hasOwn(provinces,area.region)) return;
  dressRegionalTown(statics,lights,area,library,localStyle(area.region),sculpture,hash);
}

// Keep the logical name, footprint and original tree orientation. The renderer chooses the
// detailed mesh in every pass, including shadows and the mirrored scene.
export function dressClairvalScene(statics,area,library) {
  const height=area.blocked.length, width=area.blocked[0].length;
  const out=statics.map(o=>{
    if (o.x<0 || o.z<0 || o.x>=width || o.z>=height) return o;
    if (['townhouse','cottage','forge','herbalist'].includes(o.model)) {
      const block=area.houseLabels.find(b=>Math.abs(o.z-b.y-1.45)<.001 && (o.x===b.x+2 || o.x===b.x+6));
      const style=block?.style || block?.label;
      if (!Object.hasOwn(STYLES,style)) return o;
      const half=Number(o.x===block.x+6);
      const detail=o.model+':'+(block.court?.slug||style)+half;
      if (!library.get(detail)) {
        const height=library.size(o.model)[1]*o.scale[1];
        library.models.set(detail,villageHouse(style,half,height,null,block.court?.slug));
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
  streets(out,library,area);
  facadeVines(out,area,library,sculpture,hash,HEIGHT_GAIN);
  workshopExtras(out,area,library,sculpture);
  return out;
}
