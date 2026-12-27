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

// Layered, airy three-tier foliage cluster with deep shadow underside and
// crisp sunlit cap so canopies read like storybook crowns in colored ASCII.
export function spray({tri,quad},p,w,h,color,seed) {
  const n=8, skirt=[], mid=[], top=[];
  for (let i=0;i<n;i++) {
    const a=(i+.28*hash(i,seed))*TAU/n;
    const lobe=.76+.38*hash(i,seed+1);
    skirt.push(radial(p,a,w*lobe,h*(hash(i,seed+2)*.34-.42)));
    mid.push(radial(p,a+.18,w*lobe*.90,h*(.06+hash(i,seed+3)*.22)));
    top.push(radial(p,a+.32,w*(.44+.28*hash(i,seed+4)),h*(.42+hash(i,seed+6)*.34)));
  }
  const under=sum(p,[0,-.66*h,0]), crown=sum(p,[.16*w,h*1.04,.12*w]);
  for (let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(under,skirt[i],skirt[j],shade(color,.58),CLS.FOLIAGE);
    quad(skirt[i],skirt[j],mid[j],mid[i],shade(color,.80+.22*hash(i,seed+5)),CLS.FOLIAGE);
    quad(mid[i],mid[j],top[j],top[i],shade(color,.98+.24*hash(i,seed+7)),CLS.FOLIAGE);
    tri(top[i],top[j],crown,shade(color,1.26),CLS.FOLIAGE);
  }
}

export function villageTree(name,variant) {
  const elder=name.startsWith('ancient'), birch=name==='birch', broad=name==='oak3';
  const seed=variant*109+name.length*17+(Number(name.at(-1))||0);
  const bark=birch?[222,214,186]:elder?[124,80,50]:[138,90,56];
  const green=birch?[162,202,78]:elder?[92,150,82]:broad?[138,184,66]:[108,172,72];
  const h=birch?4.62:elder?4.74:broad?3.98:4.36;
  const radius=birch ? .148 : elder ? .37 : .24;
  const reach=birch ? .94 : elder ? 1.66 : broad ? 1.62 : 1.32;
  return sculpture(g=>{
    const {limb}=g;
    const base=[0,0,0], knee=[.09,.48,-.04], elbow=[-.14,h*.31,.07], fork=[.05,h*.54,-.09];
    for (let i=0;i<7;i++) {
      const a=i*TAU/7+.51*hash(i,seed), size=(i%2===0?1:.68)*(elder?1.12:birch ? .66 : .92);
      const heel=radial(base,a,size*.52,.11), toe=radial(base,a+.27,size*1.04,.015);
      limb([0,.34,0],heel,radius*.88,radius*.44,bark,CLS.WOOD,5);
      limb(heel,toe,radius*.46,.024,shade(bark,.84),CLS.WOOD,4);
      if (!birch && i%2===0) limb(heel,radial(base,a-.32,size*.84,.015),.076,.014,bark,CLS.WOOD,4);
    }
    limb(base,knee,radius*1.48,radius*1.06,bark,CLS.WOOD,8);
    limb(knee,elbow,radius*1.08,radius*.88,bark,CLS.WOOD,8);
    limb(elbow,fork,radius*.93,radius*.63,bark,CLS.WOOD,7);
    const leader=[-.10,h*.88,-.06];
    limb(fork,leader,radius*.70,.048,bark);
    const arms=birch?5:elder?7:6;
    for (let i=0;i<arms;i++) {
      const a=i*2.4+variant*.73, t=i/(arms-1);
      const width=reach*(1.08-.34*t)*(.88+.20*hash(i,seed+8));
      const shoulder=sum(elbow,sum(fork,elbow,-1),t);
      const knuckle=radial(shoulder,a,width*.68,.18+.30*hash(i,seed+1));
      const tip=radial(base,a+.18,width,h*(.64+.22*t+.04*hash(i,seed+4)));
      const finger=radial(knuckle,a-.62,width*.54,(tip[1]-knuckle[1])*.74);
      limb(shoulder,knuckle,radius*.58,radius*.37,bark);
      limb(knuckle,tip,radius*.39,.044,bark,CLS.WOOD,5);
      limb(knuckle,finger,radius*.24,.022,bark,CLS.WOOD,4);
      const color=shade(green,.80+.30*hash(i,seed+5)+.14*t);
      const span=(birch ? .52 : elder ? .82 : .72)*(.86+.26*hash(i,seed+3));
      spray(g,tip,span,birch ? .58 : .52,color,seed+17*i);
      if (i%2===0) {
        const twig=radial(finger,a-.18,.30,.26);
        limb(finger,twig,.04,.014,bark,CLS.WOOD,4);
        spray(g,twig,span*.54,.28,shade(color,1.18),seed+31+i);
      } else spray(g,finger,span*.74,.34,shade(color,1.06),seed+51+i);
    }
    spray(g,leader,birch ? .66 : .94,h*.17,shade(green,1.20),seed+97);
    if (elder) {
      const end=[-.64,1.68,.38];
      limb(elbow,end,.19,.115,bark);
      limb(end,sum(end,[-.025,.02,.02]),.116,.109,[206,158,88]);
      for (let k=0;k<2;k++) limb([.24,.63+k*.24,.21],[.24,.71+k*.24,.21],.19,.13,[212,138,62],CLS.FLOWER,7);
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

const eaveOf=(use,half)=>use==='AUBERGE'?(half?2.18:2.68):use==='ARCHIVES'?(half?2.74:2.14):use==='FORGE'?(half?1.98:2.26):use==='HERBES'?(half?2.04:2.48):half?1.96:2.22;
const ridgeGainOf=(use,half)=>use==='AUBERGE'?(half?1.98:2.22):use==='ARCHIVES'?(half?2.18:2.04):use==='FORGE'?(half?1.72:1.96):use==='HERBES'?(half?1.84:2.12):half?1.78:1.98;
const spanOf=half=>half?[-2.02,1.94]:[-1.94,2.02];
const roofSpan=half=>half?[-2.02,2.24]:[-2.24,2.02];
const frontOf=(use,half)=>half?(use==='ARCHIVES'?1.06:.84):1.14;

// Curved bell-cast storybook roofs: steep upper pitch (~58°) flaring into wide
// overhanging eaves with hipped outer ends and calm 4×6 courses that read as
// crisp shingles in ASCII instead of noisy static.
function tiles({tri,quad,box,slab},eave,ridge,style,half,seed,hip=true,zFront=1.14) {
  const peak=-.14, reachBack=1.48, reachFront=(zFront-peak)+.64;
  const [xMin,xMax]=roofSpan(half), width=xMax-xMin, cx=(xMin+xMax)/2;
  const color=style.roof, beam=style.timber;
  const outer=half?xMax:xMin, inner=half?xMin:xMax, edgeDir=half?1:-1;
  const drop=ridge-eave, midRatio=.60, midDrop=.70;
  const profile=(s,reach)=>{
    if (s<=midRatio) {
      const k=s/midRatio;
      return [ridge-k*drop*midDrop, k*reach*midRatio];
    }
    const k=(s-midRatio)/(1-midRatio);
    return [ridge-drop*(midDrop+k*(1-midDrop)), reach*(midRatio+k*(1-midRatio))];
  };
  for (const side of [-1,1]) {
    const reach=side===1?reachFront:reachBack;
    const xAt=s=>hip?[half?xMin:xMin+Math.max(0,(.5-s)*.95), half?xMax-Math.max(0,(.5-s)*.95):xMax]:[xMin,xMax];
    const pt=(x,s,lift=0)=>{ const [y,t]=profile(s,reach); return [x,y+lift,peak+side*t]; };
    const [r0,r1]=xAt(0), [m0,m1]=xAt(midRatio), [e0,e1]=xAt(1);
    quad(pt(r0,0),pt(r1,0),pt(m1,midRatio),pt(m0,midRatio),shade(color,.58),CLS.ROOF);
    quad(pt(m0,midRatio),pt(m1,midRatio),pt(e1,1),pt(e0,1),shade(color,.48),CLS.ROOF);
    const rows=4, cols=6;
    for (let row=0;row<rows;row++) {
      const s0=row/rows, s1=(row+1)/rows+.012;
      const [xa0,xa1]=xAt(s0), [xb0,xb1]=xAt(s1);
      const band=row===0?1.12:row===rows-1?.86:1.02;
      for (let i=0;i<cols;i++) {
        const u0=(i+(row%2)*.18)/cols, u1=Math.min(1,(i+1+(row%2)*.18)/cols-.014);
        const ux0=row%2&&i===0?0:u0;
        const a0=xa0+(xa1-xa0)*ux0, a1=xa0+(xa1-xa0)*u1;
        const b0=xb0+(xb1-xb0)*ux0, b1=xb0+(xb1-xb0)*u1;
        if (a1<=a0 || b1<=b0) continue;
        const tone=shade(color,band*(.91+.19*hash(row,i,seed)));
        quad(pt(a0,s0,.02),pt(a1,s0,.02),pt(b1,s1,.08),pt(b0,s1,.08),tone,CLS.ROOF);
        quad(pt(b0,s1,.08),pt(b1,s1,.08),pt(b1,s1,.01),pt(b0,s1,.01),shade(tone,.62),CLS.ROOF);
      }
    }
    slab(cx,eave-.055,peak+side*(reach-.05),width-.04,.13,.11,beam,CLS.WOOD,'bd');
    if (side===1) for (let i=0;i<4;i++) {
      const rx=xMin+.42+i*(width-.84)/3;
      slab(rx,eave-.11,peak+reach-.20,.13,.12,.34,style.trim,CLS.WOOD,'bdu');
    }
  }
  const wallEdge=half?1.94:-1.94;
  if (hip) {
    const [rt0,rt1]=half?[xMin,xMax-.475]:[xMin+.475,xMax];
    const ridgeEnd=half?rt1:rt0;
    const apex=[ridgeEnd,ridge,peak];
    const fOut=[outer,eave,peak+reachFront], bOut=[outer,eave,peak-reachBack];
    tri(apex,fOut,bOut,shade(color,.84),CLS.ROOF);
    tri(apex,[wallEdge,eave,peak-reachBack],[wallEdge,eave,peak+reachFront],shade(color,.64),CLS.ROOF);
    for (const z of [peak+reachFront,peak-reachBack]) {
      const b=[outer,eave+.04,z];
      for (let i=0;i<4;i++) {
        const k=(i+.5)/4, p=apex.map((v,j)=>v+(b[j]-v)*k);
        box(p[0],p[1],p[2],.18,.13,.18,shade(color,1.18),CLS.ROOF);
      }
    }
    tri([wallEdge,eave,peak-1.10],[wallEdge,eave,zFront],[wallEdge,eave+drop*.42,peak],shade(style.plaster,.92),style.wallTag);
  } else {
    const gx=outer-edgeDir*.24;
    tri([gx,eave,peak-reachBack],[gx,eave,peak+reachFront],[gx,ridge,peak],shade(style.plaster,.94),style.wallTag);
    slab(gx+edgeDir*.06,eave+drop*.5,peak,.11,.13,reachFront+reachBack-.18,beam,CLS.WOOD,'d');
  }
  const [rc0,rc1]=hip?(half?[inner,outer-.46]:[inner+.46,outer]):[xMin,xMax];
  const rLen=rc1-rc0;
  for (let j=0;j<5;j++) {
    const rx=rc0+(j+.5)*rLen/5;
    slab(rx,ridge+.06,peak,rLen/5-.02,.15,.26,shade(color,1.20),CLS.ROOF,'d');
  }
  const fx=half?rc1-.08:rc0+.08;
  const fTop=Math.min(5.36,ridge+.42);
  box(fx,(ridge+fTop)/2,peak,.09,Math.max(.14,fTop-ridge-.04),.09,style.iron,CLS.METAL);
  box(fx,fTop,peak,.16,.14,.16,BRASS,CLS.METAL);
}

// Hexagonal Dofus-style corner turret / belfry wrapping the recessed wing (half=1),
// projecting slightly forward to break the straight horizontal box silhouette.
function turret({limb,box},x,base,style,archive) {
  const z=.32, hTop=5.38, wallTop=Math.min(3.58,base+1.16), roofTop=Math.min(5.16,wallTop+1.52);
  limb([x,0,z],[x,base-.08,z],.92,.86,style.stone,CLS.STONE,8);
  limb([x,base-.12,z],[x,wallTop,z],.80,.84,style.plaster,style.wallTag,8);
  limb([x,wallTop-.04,z],[x,wallTop+.12,z],.94,.94,style.timber,CLS.WOOD,8);
  for (const a of [-.48,.48]) {
    const wx=x+Math.sin(a)*.78, wz=z+Math.cos(a)*.78;
    box(wx,(base+wallTop)*.5+.02,wz,.26,.54,.12,style.glass,CLS.EMISSIVE);
    box(wx,(base+wallTop)*.5+.32,wz,.34,.08,.18,style.trim,CLS.WOOD);
  }
  limb([x,wallTop+.08,z],[x,wallTop+.56,z],1.16,.66,archive?style.roof:shade(style.roof,.88),CLS.ROOF,8);
  limb([x,wallTop+.52,z],[x,roofTop,z],.68,.06,archive?style.roof:shade(style.roof,.94),CLS.ROOF,8);
  limb([x,roofTop-.04,z],[x,hTop,z],.07,.02,BRASS,CLS.METAL,5);
  box(x+.14,hTop-.12,z,.24,.10,.05,BRASS,CLS.METAL);
}

function dormer({slab,tri,quad,limb},x,y,size,style,archive,zFront=1.14) {
  const w=size, z=zFront+.34, top=y+w*1.12;
  const front=(dx,h)=>[x+dx,h,z];
  slab(x,y-.20,z-.38,w*1.90,.66,.80,style.plaster,style.wallTag,'bd');
  tri(front(-w,y),front(w,y),front(0,top),style.plaster,style.wallTag);
  for (const s of [-1,1]) {
    const edge=x+s*(w+.14);
    quad([x,top+.08,z+.14],[edge,y-.06,z+.14],[edge,y-.06,.02],[x,top+.08,.02],shade(style.roof,.92),CLS.ROOF);
    tri([edge,y-.06,z+.14],[edge,y-.06,.02],[edge,y-.55,z+.14],style.timber,CLS.WOOD);
    limb([x,top+.08,z+.15],[edge,y-.06,z+.15],.08,.08,style.trim,CLS.WOOD,4);
  }
  slab(x,y-.38,z,w*2.04,.11,.18,style.timber,CLS.WOOD,'b');
  const radius=w*.42;
  const round=(r,depth,ink,tag)=>limb([x,y+.12,z],[x,y+.12,z+depth],r,r,ink,tag,8);
  round(radius+.09,.065,style.stone,CLS.STONE);
  round(radius,.08,style.glass,CLS.EMISSIVE);
  slab(x,y+.12,z+.10,.05,radius*2,.05,style.timber,CLS.WOOD,'b');
  slab(x,y+.12,z+.10,radius*2,.05,.05,style.timber,CLS.WOOD,'b');
  if (archive) limb([x,top+.06,z+.06],[x,top+.40,z+.06],.055,.018,BRASS,CLS.METAL,5);
}

// Crisp recessed arched window bay framed by stone/timber with shutters and
// warm emissive panes. Arched hoods kill the harsh square-box look.
function windowBay(g,x,style,herbs,round=false,z=1.14,y=1.18) {
  const {slab,limb,tri}=g;
  if (round) {
    limb([x,y,z],[x,y,z+.12],.48,.48,style.trim,CLS.WOOD,10);
    limb([x,y,z+.04],[x,y,z+.17],.41,.41,BRASS,CLS.METAL,10);
    limb([x,y,z+.07],[x,y,z+.20],.30,.30,style.glass,CLS.EMISSIVE,10);
    slab(x,y,z+.21,.62,.05,.04,style.timber,CLS.WOOD,'b');
    slab(x,y,z+.21,.05,.62,.04,style.timber,CLS.WOOD,'b');
    return;
  }
  slab(x,y,z+.04,.78,.98,.11,style.timber,CLS.WOOD,'b');
  slab(x,y-.02,z+.08,.62,.82,.05,style.glass,CLS.EMISSIVE,'b');
  tri([x-.46,y+.46,z+.12],[x+.46,y+.46,z+.12],[x,y+.74,z+.12],shade(style.stone,1.08),CLS.STONE);
  tri([x-.32,y+.42,z+.14],[x+.32,y+.42,z+.14],[x,y+.62,z+.14],style.glass,CLS.EMISSIVE);
  for (const s of [-1,1]) {
    slab(x+s*.47,y-.02,z+.06,.22,.94,.08,style.shutter,CLS.CLOTH,'b');
    slab(x+s*.47,y+.24,z+.11,.22,.06,.04,style.timber,CLS.WOOD,'b');
    slab(x+s*.47,y-.26,z+.11,.22,.06,.04,style.timber,CLS.WOOD,'b');
  }
  slab(x,y,z+.12,.05,.90,.05,style.timber,CLS.WOOD,'b');
  slab(x,y+.08,z+.12,.64,.05,.05,style.timber,CLS.WOOD,'b');
  slab(x,y-.50,z+.12,1.02,.12,.30,style.stone,CLS.STONE,'bd');
  if (herbs) {
    slab(x,y-.40,z+.26,.92,.22,.22,style.trim,CLS.WOOD,'b');
    for (let i=0;i<4;i++) {
      const dx=x+(i-1.5)*.20, h=y-.24+.18*hash(i,24);
      limb([dx,y-.30,z+.28],[dx+.02,h,z+.32],.08,.025,[88,162,56],CLS.GRASS,4);
      slab(dx,h+.02,z+.34,.12,.11,.10,i%2?[242,116,136]:[254,218,86],CLS.FLOWER,'b');
    }
  }
}

// Monumental stone hearth with glowing forge embers visible from the street.
function hearth({slab,limb},x,style,z=1.14) {
  slab(x,.96,z+.06,1.22,1.68,.28,shade(style.stone,.66),CLS.STONE,'bd');
  slab(x,.84,z+.22,.92,1.02,.08,[28,20,24],CLS.STONE,'b');
  slab(x,.62,z+.26,.72,.38,.06,[255,112,24],CLS.EMISSIVE,'b');
  for (let i=-2;i<=2;i++) {
    const a=[x+i*.15,.44,z+.34], b=[x+i*.11,.90+.24*hash(i,16),z+.37];
    limb(a,b,.15,.018,i%2?[255,86,12]:[255,198,42],CLS.EMISSIVE,4);
  }
  for (const s of [-1,1]) slab(x+s*.52,.84,z+.26,.18,1.06,.24,style.stone,CLS.STONE,'bd');
  slab(x,1.46,z+.28,1.34,.22,.34,style.iron,CLS.METAL,'b');
  slab(x,.34,z+.30,1.24,.22,.34,style.stone,CLS.STONE,'bd');
}

// Shop symbols are bold geometry on a wrought-iron bracket, never stamped text.
const trades={
  fours:[0xc2522e,0x7d3628],halles:[0xac783c,0x725030],relais:[0x487c9a,0x305468],
  cierges:[0xc28636,0x823e4e],tisserands:[0x2a6c82,0xb64432],teintures:[0x844678,0x368888],
  moulin:[0x4c7484,0x944832],cloches:[0x525a66,0x347060],arpenteurs:[0x425884,0x7e4836],
  refuge:[0x587446,0x5a4236],verger:[0x7a9c48,0x964234],ruches:[0xc8863c,0x4c7030],
};
function tradeSign({box,slab,limb},label,craft,style) {
  const x=-1.82, z=1.84, y=1.98;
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

// Projecting upper-storey bay (jettied overhang like Dofus inns) with bright plaster
// framing warm windows and an airy timber balcony — only on tall main wings.
function gallery({slab,limb},eave,style,half,archives,balcony,zFront=1.14) {
  const floor=1.86, h=Math.max(.56,eave-floor), y=floor+h*.5;
  const [xMin,xMax]=spanOf(half), cx=(xMin+xMax)/2, w=xMax-xMin;
  const gz=zFront+.18;
  slab(cx,y,zFront+.04,w-.16,h,.28,style.plaster,style.wallTag,'bd');
  for(const level of [floor,eave-.06]) slab(cx,level,gz,w-.08,.12,.22,style.timber,CLS.WOOD,'b');
  if (!style.noTimber) for(const x of [xMin+.18,xMax-.18]) slab(x,y,gz+.02,.12,h,.12,style.timber,CLS.WOOD,'bd');
  const bays=[-1.04,0,1.04];
  for(const x of bays) {
    slab(x,y,gz+.03,.64,h*.68,.07,style.timber,CLS.WOOD,'b');
    slab(x,y,gz+.07,.48,h*.52,.04,style.glass,CLS.EMISSIVE,'b');
    slab(x,y,gz+.09,.045,h*.54,.04,style.trim,CLS.WOOD,'b');
    for(const s of [-1,1]) {
      slab(x+s*.36,y,gz+.06,.14,h*.60,.06,style.shutter,CLS.CLOTH,'b');
      if(archives) limb([x+s*.30,y+h*.22,gz+.12],[x,y+h*.34,gz+.12],.045,.04,BRASS,CLS.METAL,4);
    }
  }
  if (!balcony) return;
  slab(.18,floor,zFront+.52,2.48,.12,.68,style.trim,CLS.WOOD,'b');
  for(let i=0;i<6;i++) {
    const x=-.94+i*.45;
    slab(x,floor+.24,zFront+.82,.07,.46,.07,i%2?style.trim:style.timber,CLS.WOOD,'b');
    if(i%2===0) limb([x,floor-.36,zFront+.06],[x,floor,zFront+.76],.075,.06,style.timber,CLS.WOOD,4);
  }
  slab(.18,floor+.48,zFront+.82,2.56,.08,.11,style.timber,CLS.WOOD,'b');
  for(const x of [-.56,.92]) {
    slab(x,floor+.28,zFront+.88,.56,.18,.16,style.shutter,CLS.CLOTH,'b');
    for(let j=-1;j<=1;j++) {
      const p=x+j*.16;
      slab(p,floor+.42,zFront+.89,.14,.14,.12,[78,148,62],CLS.GRASS,'b');
      slab(p,floor+.52,zFront+.90,.11,.10,.09,j%2?[248,118,108]:BRASS,CLS.FLOWER,'b');
    }
  }
}

// Arched doorway with true pitched timber porch gable on the main wing (half=0)
// and a recessed cozy arched service portal on half=1 — zero cloned flat boxes!
function portal({slab,quad,tri,limb},center,style,half,upper,z=1.14,eave=2.22) {
  const roofColor=style.shutter;
  const dw=half?.76:.88, dh=half?1.44:1.54;
  slab(center,.11,z+.16,half?1.16:1.42,.11,.30,shade(style.stone,.78),CLS.STONE,'bd');
  slab(center,.045,z+.28,half?1.24:1.54,.09,.20,shade(style.stone,.68),CLS.STONE,'bd');
  slab(center,dh*.54+.06,z+.01,dw+.34,dh+.32,.10,style.stone,CLS.STONE,'bd');
  for (let i=-2;i<=2;i++) {
    const a=i*.48, vx=center+Math.sin(a)*(dw*.52+.09), vy=dh+.02+Math.cos(a)*.26;
    slab(vx,vy,z+.12,.22,.20,.14,shade(style.stone,i%2?.92:1.12),CLS.STONE,'b');
  }
  slab(center,dh*.52,z+.14,dw,dh,.10,style.door,CLS.WOOD,'bdu');
  for (const s of [-1,1]) {
    slab(center+s*(dw*.5+.07),dh*.54,z+.15,.13,dh+.16,.18,style.trim,CLS.WOOD,'bd');
    slab(center-dw*.2,dh*.52+s*.36,z+.205,.38,.08,.03,style.iron,CLS.METAL,'b');
  }
  slab(center+dw*.26,dh*.52,z+.21,.09,.12,.08,BRASS,CLS.METAL,'b');
  const yBase=Math.min(eave-.04,dh+.36);
  const zOut=z+(half?.36:upper?.42:.48);
  if (!half) {
    const cw=.86, yPeak=yBase+.40;
    for (const s of [-1,1]) {
      quad([center,yPeak,z+.04],[center+s*cw,yBase-.04,z+.04],[center+s*cw,yBase-.04,zOut],[center,yPeak,zOut],
        style.noTimber?style.stone:roofColor,style.noTimber?CLS.STONE:CLS.CLOTH);
      limb([center,yPeak+.02,zOut],[center+s*cw,yBase-.04,zOut],.055,.05,style.timber,CLS.WOOD,4);
      limb([center+s*(cw-.12),0,zOut-.08],[center+s*(cw-.12),yBase-.02,zOut-.08],.07,.06,style.timber,CLS.WOOD,5);
    }
    tri([center-cw+.06,yBase-.02,zOut-.02],[center+cw-.06,yBase-.02,zOut-.02],[center,yPeak-.02,zOut-.02],style.plaster,style.wallTag);
  } else {
    const cw=.68;
    quad([center-cw,yBase+.12,z+.04],[center+cw,yBase+.12,z+.04],[center+cw,yBase-.04,zOut],[center-cw,yBase-.04,zOut],
      style.noTimber?style.stone:roofColor,style.noTimber?CLS.STONE:CLS.CLOTH);
    slab(center,yBase-.08,zOut,cw*2+.06,.08,.08,style.trim,CLS.WOOD,'b');
    for (const s of [-1,1]) limb([center+s*(cw-.08),yBase-.40,z+.08],[center+s*(cw-.08),yBase-.04,zOut-.06],.05,.045,style.timber,CLS.WOOD,4);
  }
  const lx=center+(half?.58:-.74);
  slab(lx,yBase-.08,z+.32,.07,.08,.42,style.iron,CLS.METAL,'b');
  slab(lx,yBase-.30,z+.46,.16,.24,.16,[252,168,56],CLS.EMISSIVE,'b');
  slab(lx,yBase-.43,z+.46,.22,.05,.22,style.iron,CLS.METAL,'b');
  slab(lx,yBase-.16,z+.46,.22,.05,.22,style.iron,CLS.METAL,'b');
}

// Shallow props tucked into the outer corner bay, clear of central doors.
function frontage({slab,limb,quad},label,half,style,zFront=1.14) {
  const x=half?1.44:-1.18, z=zFront+.38;
  if (label==='AUBERGE' || label==='FORGE' && !half) {
    const oak=label==='AUBERGE'?[186,112,48]:[108,80,58];
    for(const [u,r] of [[x,.28],[x+(half?-.46:.48),.18]]) {
      const h=r*2.2;
      limb([u,.03,z],[u,h*.52,z],r*.85,r,oak,CLS.WOOD,8);
      limb([u,h*.52,z],[u,h,z],r,r*.85,oak,CLS.WOOD,8);
      for(const v of [.22,.78]) limb([u,v*h,z],[u,v*h+.06,z],r*1.01,r*1.01,style.iron,CLS.METAL,8);
      if (label==='FORGE') for(let i=0;i<3;i++)
        limb([u-.09+i*.09,h,z],[u-.15+i*.13,h+.42+hash(i,5)*.26,z],.03,.022,style.stone,CLS.METAL,4);
    }
  } else {
    const books=label==='ARCHIVES', green=label==='HERBES';
    slab(x,.44,z,.90,.12,.52,style.trim,CLS.WOOD,'bd');
    for(const s of [-1,1]) slab(x+s*.34,.22,z,.09,.44,.42,style.timber,CLS.WOOD,'bd');
    for(let i=0;i<4;i++) {
      const u=x+(i-1.5)*.19, h=.18+.16*hash(i,label.length);
      if(books) {
        slab(u,.52+h*.5,z,.15,h,.28,i%2?style.shutter:[176,68,42],CLS.CLOTH,'b');
        slab(u,.58,z+.15,.12,.04,.02,BRASS,CLS.METAL,'b');
      } else if(green) {
        limb([u,.50,z],[u,.68,z],.06,.09,[192,88,48],CLS.STONE,5);
        limb([u,.67,z],[u+.05,.74+h,z],.06,.018,[84,182,72],CLS.GRASS,4);
        slab(u+.05,.75+h,z,.10,.12,.09,i%2?[254,202,68]:[214,116,232],CLS.FLOWER,'b');
      } else slab(u,.58,z,.14,.14,.46,style.iron,CLS.METAL,'b');
    }
  }
}

// Each 8 x 3 building is an asymmetric two-volume medieval silhouette: a tall
// main wing (half=0, front z=+1.14) joined cleanly at x=±2.02 to a recessed
// secondary wing (half=1, front z=+0.84) with battered stone plinths, deep
// curved bell-cast roofs, pitched porch gables and tapered stone chimneys.
export function villageHouse(label,half,smokeHeight,province=null,craft=null) {
  const home=label==='HERBES' && half===1;
  const use=home?'HOME':label;
  const base=province || STYLES[use];
  const style=craft ? {...base,roof:unpack(trades[craft][0]),shutter:unpack(trades[craft][1])} : base;
  const forge=label==='FORGE' && !half, archive=label==='ARCHIVES', inn=label==='AUBERGE';
  const herbs=label==='HERBES' && !half;
  const eave=eaveOf(use,half);
  const ridge=eave+ridgeGainOf(use,half);
  const upper=(inn&&!half)||(archive&&half)||(herbs);
  const zBack=-1.24, zFront=frontOf(use,half), zDepth=zFront-zBack, zMid=(zFront+zBack)/2;
  const [xMin,xMax]=spanOf(half), cx=(xMin+xMax)/2, w=xMax-xMin;
  const outer=half?xMax:xMin, inner=half?xMin:xMax, edgeDir=half?1:-1;
  return sculpture(g=>{
    const {box,slab,limb,quad}=g;
    const center=.36;
    box(cx,eave/2,zMid,w,eave,zDepth,style.plaster,style.wallTag);
    const skY=.52, skPad=.16;
    quad([xMin-edgeDir*(half?0:skPad),0,zFront+skPad],[xMax+edgeDir*(half?skPad:0),0,zFront+skPad],[xMax,skY,zFront+.04],[xMin,skY,zFront+.04],shade(style.stone,.92),CLS.STONE);
    slab(cx,skY+.04,zFront+.05,w+.02,.08,.12,shade(style.stone,1.12),CLS.STONE,'bd');
    const quoinCount=Math.max(3,Math.floor(eave/.54));
    for (let q=0;q<quoinCount;q++) {
      const qw=q%2?.34:.22, qy=.26+q*(eave-.26)/quoinCount;
      slab(outer-edgeDir*(qw*.5-.05),qy,zFront+.02,qw,.32,.14,shade(style.stone,.86+.24*(q%2)),CLS.STONE,'bd');
    }
    limb([outer+edgeDir*.22,.02,zFront+.18],[outer+edgeDir*.04,Math.min(1.48,eave*.72),zFront+.02],.20,.10,shade(style.stone,.90),CLS.STONE,5);
    if (!half) {
      slab(inner+.02,eave*.5,zFront-.14,.10,eave,.34,shade(style.stone,1.04),CLS.STONE,'b');
    }
    if (!style.noTimber) {
      for (const x of [outer-edgeDir*.08,inner+edgeDir*.04])
        slab(x,eave*.5,zFront+.02,.13,eave,.10,style.timber,CLS.WOOD,'bd');
      slab(cx,eave-.12,zFront+.03,w,.14,.12,style.timber,CLS.WOOD,'b');
      limb([outer-edgeDir*.12,eave-.68,zFront+.04],[outer-edgeDir*.68,eave-.14,zFront+.04],.07,.07,style.timber,CLS.WOOD,4);
    } else {
      slab(outer-edgeDir*.08,eave*.5,zFront+.04,.15,eave,.13,shade(style.stone,1.08),CLS.STONE,'bd');
      slab(cx,eave-.12,zFront+.05,w,.14,.14,shade(style.stone,1.10),CLS.STONE,'bd');
    }
    if (forge) hearth(g,-1.12,style,zFront);
    else windowBay(g,-1.08,style,herbs||home||inn,style.porthole,zFront,1.16);
    slab(1.36,1.16,zFront+.02,.52,.92,.10,style.timber,CLS.WOOD,'b');
    slab(1.36,1.16,zFront+.06,.36,.74,.04,style.glass,CLS.EMISSIVE,'b');
    slab(1.36,1.16,zFront+.09,.38,.05,.04,style.timber,CLS.WOOD,'b');
    slab(1.36,.68,zFront+.05,.62,.10,.20,style.stone,CLS.STONE,'bd');
    portal(g,center,style,half,upper,zFront,eave);
    if(upper) gallery(g,eave,style,half,archive,!half,zFront);
    frontage(g,label,half,style,zFront);
    if (province) province.crown(g,eave,ridge,half,zFront);
    else {
      const hip=half?!(inn||archive):!inn;
      tiles(g,eave,ridge,style,half,label.length+half,hip,zFront);
      if (!forge) dormer(g,half?.18:-.44,eave+.52,(inn||archive)?.68:.56,style,archive,zFront);
      if (half && (inn||archive)) turret(g,1.46,eave,style,archive);
      else if (inn && !half) dormer(g,1.18,eave+.40,.42,style,false,zFront);
      if (craft) workshopCrown(g,craft,eave,ridge,style,half,hash);
    }
    if (!half) {
      tradeSign(g,label,craft,style);
      if(craft==='tisserands'||craft==='teintures'){
        for(let i=0;i<5;i++){
          const x=-1.18+i*.50;
          slab(x,eave-.40,zFront+.24,.40,.66+.12*(i%2),.05,
            [style.roof,[248,220,152],style.shutter,[242,174,78],style.roof][i],CLS.CLOTH,'b');
        }
      }
      const rawTop=province ? province.stack(eave,ridge) : Math.max(smokeHeight,ridge+.42);
      const top=Math.min(5.38,rawTop), bottom=eave+.22, x=.9, z=-.4;
      const brick=style.brick || (forge?[176,76,46]:[168,148,132]);
      limb([x,bottom,z],[x,top-.16,z],.42,.30,brick,CLS.STONE,4);
      slab(x,top-.24,z,.64,.12,.62,shade(brick,.74),CLS.STONE,'d');
      slab(x,top-.09,z,.68,.12,.66,brick,CLS.STONE,'d');
      for (const ox of [-.14,.14]) limb([x+ox,top-.06,z],[x+ox,top,z],.09,.07,shade(brick,1.15),CLS.STONE,6);
      slab(x,top+.005,z,.38,.02,.36,[32,26,26],CLS.STONE,'bdlrf');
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
  const stack=(eave,r)=>Math.min(5.38,shape==='terrace'?eave+1.68:r+(shape==='gable'?.68:.44));
  function crown(g,e,r,half,zFront=1.14) {
    const {slab,limb,tri,quad}=g;
    const [rx0,rx1]=roofSpan(half), rw=rx1-rx0, rcx=(rx0+rx1)/2;
    if(shape==='terrace') {
      const zBack=-1.36, zOut=zFront+.34, zd=zOut-zBack, zMid=(zOut+zBack)/2;
      slab(rcx,e+.10,zMid,rw,.26,zd,roof,CLS.STONE,'d');
      for(const z of [zBack+.09,zOut-.09]) slab(rcx,e+.38,z,rw,.44,.18,stone,CLS.STONE,'d');
      const outer=half?rx1-.08:rx0+.08;
      slab(outer,e+.38,zMid,.18,.44,zd-.08,stone,CLS.STONE,'d');
      for(let i=-2;i<=2;i++) slab(rcx+i*.74,e+.66,zOut-.08,.34,.28,.22,roof,CLS.STONE,'d');
      if (!half) {
        const domeX=-.38;
        for(let j=0;j<6;j++) limb([domeX,e+.20+j*.22,-.08],[domeX,e+.42+j*.22,-.08],
          1.12-.028*j*j,1.12-.028*(j+1)**2,j===2?gold:shutter,CLS.METAL,10);
        limb([domeX,e+1.52,-.08],[domeX,Math.min(5.30,e+1.94),-.08],.10,.014,gold,CLS.METAL,5);
        for(let i=0;i<5;i++) {
          const x=-1.68+i*.42, col=i%2?shutter:canvas;
          quad([x,1.98,zFront+.08],[x+.42,1.98,zFront+.08],[x+.42,1.76,zFront+.44],[x,1.76,zFront+.44],col,CLS.CLOTH);
          slab(x+.21,1.70,zFront+.44,.42,.12,.05,col,CLS.CLOTH,'b');
        }
      } else {
        for(const px of [-.86,.86]) limb([px,e+.20,zOut-.24],[px,e+1.16,zOut-.24],.06,.05,trim,CLS.WOOD,4);
        quad([-1.06,e+1.16,zOut-.22],[1.06,e+1.16,zOut-.22],[1.16,e+.88,zBack+.68],[-1.16,e+.88,zBack+.68],shutter,CLS.CLOTH);
        limb([1.36,e+.22,.02],[1.36,e+.66,.02],.26,.32,roof,CLS.STONE,8);
        limb([1.36,e+.64,.02],[1.36,e+1.18,.02],.18,.04,[82,148,72],CLS.FOLIAGE,5);
        for(const px of [rx0+.24,rx1-.24]) slab(px,e+.82,zOut-.08,.18,.22,.18,gold,CLS.METAL,'d');
      }
      return;
    }
    const hip=shape==='reed'?true:half;
    const high=shape==='gable'?Math.min(5.12,r+.26):r;
    tiles(g,e,high,style,half,id.length+half,hip,zFront);
    if(shape==='gable') {
      const cap=id==='frost'?ice:stone;
      for(let i=-5;i<=5;i++) {
        const x=rcx+i*.34, h=.18+.44*hash(i,57);
        limb([x,e+.04,zFront+.48],[x,e-h,zFront+.48],.11,.016,cap,id==='frost'?CLS.CRYSTAL:CLS.STONE,4);
      }
      if (!half) {
        dormer(g,-.52,e+.58,.78,style,false,zFront);
        for(const s of [-1,1]) limb([-.52,e+1.52,zFront+.34],[-.52+s*.88,e+.54,zFront+.34],.09,.075,cap,CLS.STONE,4);
      }
    } else if(shape==='reed') {
      for(let i=-7;i<=7;i++) {
        const x=rcx+i*.26, f=hash(i,37);
        limb([x,e+.10,zFront+.36],[x,e-.20-f*.30,zFront+.54],.18,.12,shade(roof,.86+.26*f),CLS.FOLIAGE,5);
        if(i%3===0 && id==='spore') limb([x,e-.12,zFront+.56],[x+.08,e-.40,zFront+.56],.09,.02,[126,242,212],CLS.CRYSTAL,4);
      }
    } else if(shape==='sail') {
      if (!half) {
        const mast=-.62;
        limb([mast,e+.20,zFront-.10],[mast,r+.46,zFront-.10],.075,.045,timber,CLS.WOOD,5);
        for(const s of [-1,1]) {
          tri([mast,r+.42,zFront-.08],[mast+s*1.38,e+.48,zFront+.18],[mast,e+.18,zFront+.20],s===1?canvas:shutter,CLS.CLOTH);
          limb([mast,r+.44,zFront-.08],[mast+s*1.42,e+.42,zFront+.19],.034,.034,canvas,CLS.CLOTH,4);
        }
      } else {
        for(let i=-4;i<=4;i++) {
          const x=rcx+i*.40, y=e-.28+.04*(i%4)**2*.12;
          limb([x,e,zFront+.44],[x,y,zFront+.46],.022,.02,canvas,CLS.CLOTH,4);
          limb([x,y,zFront+.45],[x,y-.18,zFront+.45],.09,.06,i%2?canvas:[224,78,46],CLS.CLOTH,4);
        }
      }
    } else if(shape==='spire') {
      if (!half) {
        for(const [x,ht] of [[-1.58,.36],[-.68,.18]]) {
          const h=Math.min(5.26,r+ht);
          limb([x,e+.42,.82],[x,h,.82],.38,.04,shade(roof,.92),CLS.STONE,5);
          limb([x,e+.32,1.08],[x,h-.16,.94],.095,.018,shutter,CLS.CRYSTAL,4);
        }
      } else {
        const x=1.24, h=Math.min(5.30,r+1.10);
        limb([x,e+.08,.48],[x,h,.48],.58,.04,shade(roof,.88),CLS.STONE,6);
        limb([x,e+.20,.88],[x,h-.24,.56],.09,.018,shutter,CLS.CRYSTAL,4);
      }
      slab(rcx,e,zFront+.46,rw,.14,.16,shutter,CLS.METAL,'bd');
    } else {
      const peakZ=-.14, reachF=(zFront-peakZ)+.58;
      const stripeCols=[roof,canvas,shutter,roof,canvas];
      for(let i=0;i<5;i++) {
        const x0=rx0+rw*i/5, x1=rx0+rw*(i+1)/5, col=stripeCols[(i+half)%stripeCols.length];
        const yMid=e+(r-e)*.32, zMid=peakZ+reachF*.62;
        quad([x0,r+.14,peakZ],[x1,r+.14,peakZ],[x1,yMid,zMid],[x0,yMid,zMid],shade(col,.92),CLS.CLOTH);
        quad([x0,yMid,zMid],[x1,yMid,zMid],[x1,e,peakZ+reachF],[x0,e,peakZ+reachF],col,CLS.CLOTH);
        tri([x0,e,peakZ+reachF],[x1,e,peakZ+reachF],[(x0+x1)/2,e-.32,peakZ+reachF+.04],col,CLS.CLOTH);
      }
      if (!half) {
        const top=Math.min(5.30,r+.78);
        limb([-1.18,r+.04,peakZ],[-1.18,top,peakZ],.44,.04,shutter,CLS.CLOTH,6);
        limb([-1.18,top-.04,peakZ],[-1.18,Math.min(5.38,top+.20),peakZ],.08,.02,gold,CLS.METAL,5);
      }
      for(const x of [-1.42,1.42]) {
        limb([x,e+.10,zFront+.48],[x,e-.46,zFront+.48],.04,.04,timber,CLS.WOOD,4);
        limb([x,e-.44,zFront+.48],[x,e-.84,zFront+.48],.17,.14,id==='ink'?canvas:gold,CLS.EMISSIVE,6);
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
    const stack=half?0:Math.min(5.38,style.stack(eave,eave+ridgeGainOf(use,0)))*HEIGHT_GAIN;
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

// Curved scalloped market stalls with rounded baskets & brass finials.
function booth(dye) {
  return sculpture(({box,limb,quad,tri})=>{
    const cloth=[[162,49,35],[39,108,119],[192,111,34]][dye], linen=[245,211,157];
    for(const side of [-1,1]) {
      limb([side*1.32,0,0],[side*1.32,2.55,0],.095,.062,WOOD,CLS.WOOD,6);
      limb([side*1.32,2.50,0],[side*1.32,2.74,0],.11,.025,BRASS,CLS.METAL,6);
      limb([side*1.32,1.80,0],[side*1.32,2.24,.46],.05,.045,TRIM,CLS.WOOD,4);
    }
    box(0,.41,0,2.85,.78,.82,WOOD);
    limb([-1.33,1.46,.41],[-1.33,1.80,.41],.14,.16,[255,177,62],CLS.EMISSIVE,6);
    limb([-1.33,1.78,.41],[-1.33,1.94,.41],.20,.05,IRON,CLS.METAL,6);
    for(const y of [.18,.66,.83]) box(0,y,.41,2.88,.086,.09,TRIM);
    for(let i=0;i<9;i++){
      const x=i*.35-1.575, xm=x+.175, c=i%2?linen:cloth;
      for(const s of [-1,1]) {
        quad([x,2.58,0],[x+.35,2.58,0],[x+.35,2.30,s*.40],[x,2.30,s*.40],shade(c,.94),CLS.CLOTH);
        quad([x,2.30,s*.40],[x+.35,2.30,s*.40],[x+.35,2.10,s*.78],[x,2.10,s*.78],c,CLS.CLOTH);
      }
      tri([x,2.10,.78],[x+.35,2.10,.78],[xm,1.86,.80],c,CLS.CLOTH);
      for(let j=0;j<2;j++) {
        const fruit=[[221,70,37],[241,177,44],[128,171,59]][(dye+Math.floor(i/3))%3];
        limb([xm,.86,.18-j*.31],[xm,1.02,.18-j*.31],.12,.15,TRIM,CLS.WOOD,7);
        limb([xm,1.00,.18-j*.31],[xm,1.10,.18-j*.31],.13,.08,fruit,CLS.FLOWER,7);
      }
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
