// Exploration only. A patch is a single mesh, including stems and coloured tips.
import { CLS } from './materials.mjs';
import { hash, noise } from './world-scene.mjs';
import { dressClairvalScene, dressTownSquare, regionalHomes, villageEmitters } from './clairval.mjs';
import { fieldDetail, bridgeDecks } from './landscape.mjs';
import { understorey, seedUnderstorey } from './old-growth.mjs';
import { dressWayside } from './wayside.mjs';

const TAU = 2 * Math.PI;
const shade = (rgb, f) => rgb.map(v => Math.min(255, Math.round(v * f)));
const radial = (x, y, z, r, a) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function mesh(build) {
  const points = [], paint = [], min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  const tri = (a,b,c,color,tag = CLS.FLOWER) => {
    for (const p of [a,b,c]) {
      paint.push(...color,tag);
      for (let i=0; i<3; i++) {
        min[i] = Math.min(min[i],p[i]); max[i] = Math.max(max[i],p[i]);
        points.push(Math.round(p[i]*16000));
      }
    }
  };
  build(tri);
  return { positions:new Int16Array(points), colors:new Uint8Array(paint),
    meta:{ vertices:points.length/3, min,max, quantum:1/16000, frames:1, clips:{idle:[0,1,1]}, kind:'static' } };
}

// A bent ribbon with a broader shoulder and a narrow light-catching tip.
function blade(tri,x,z,a,h,reach,w,color) {
  const p = (f,y,side) => radial(x+reach*f*Math.cos(a),y*h,z+reach*f*Math.sin(a),side*w,a+1.57);
  const l=p(0,0,-.58), r=p(0,0,.58), m=p(.34,.63,-1), n=p(.34,.63,1);
  tri(l,r,m,shade(color,.58),CLS.GRASS);
  tri(m,r,n,shade(color,.82),CLS.GRASS);
  tri(m,n,p(1,1,0),color,CLS.GRASS);
}

function stalk(tri,x,z,h,w,color) {
  for (let i=0; i<3; i++) {
    const p=(j,y)=>radial(x,y,z,w,j*TAU/3);
    tri(p(i,0),p(i+1,0),p(i,h),color);
    tri(p(i,h),p(i+1,0),p(i+1,h),color);
  }
}

function clump(tri,color,broad,reed) {
  for (let i=0; i<19; i++) {
    const a=i*2.4, r=.32*Math.sqrt(i/19), [x,,z]=radial(0,0,0,r,a);
    blade(tri,x,z,a+.6,(1-r*1.5)*(.68+.36*hash(i,1)),broad ? .36 : .20,broad ? .094 : .054,shade(color,.70+.48*hash(i,3)));
  }
  if (reed) for (let i=0; i<3; i++) {
    const x=(i-1)*.19, z=i===1?-.12:.09, h=[.89,1.22,1.04][i];
    stalk(tri,x,z,h,.021,[148,170,85]);
    for (let k=0; k<5; k++) {
      const p=j=>radial(x,h-.1,z,.07,j*TAU/5);
      tri(p(k),p(k+1),[x,h+.15,z],[231,162,76]);
      tri(p(k),p(k+1),[x,h-.27,z],[148,76,38]);
    }
  }
}

function flowers(tri,petal,heart) {
  for (const [x,z,h,r] of [[-.24,.08,.52,.20],[.04,-.16,.80,.24],[.27,.13,.60,.18]]) {
    stalk(tri,x,z,h,.024,[117,163,62]);
    for (let k=0; k<4; k++) blade(tri,x,z,k*1.57+h,h*.64,.22,.07,[121,184,72]);
    for (let i=0; i<6; i++) {
      const a=i*TAU/6, p=(f,b,l)=>radial(x,h+l,z,r*f,a+b);
      const l=p(.82,-.36,.015), tip=p(1,0,.06), right=p(.82,.36,.015), base=p(.12,0,0);
      tri(base,l,right,petal); tri(l,tip,right,shade(petal,1.25));
      tri(p(.4,-.52,.025),p(.4,.53,.025),[x,h+.08,z],heart);
    }
  }
}

function caps(tri,color,spots,glow) {
  for (const [x,z,h,r] of [[-.12,-.08,.46,.29],[.24,.19,.29,.18],[-.3,.21,.2,.13]]) {
    stalk(tri,x,z,h,r*.29,[231,201,142]);
    for (let i=0; i<10; i++) {
      const p=(k,f,y)=>radial(x,h+y*r,z,f*r,k*TAU/10);
      const a=p(i,1,0), b=p(i+1,1,0), c=p(i,.65,.51), d=p(i+1,.65,.51);
      tri(a,b,p(0,0,-.24),i%2?[236,185,122]:[142,98,73]);
      tri(a,b,c,shade(color,.72)); tri(c,b,d,color);
      tri(c,d,p(0,0,.74),shade(color,1.24));
      if (i%2===0) tri(p(i,.78,.46),p(i+1,.78,.46),p(i+.5,.22,.72),spots,glow?CLS.EMISSIVE:CLS.FLOWER);
    }
  }
}

// The underground giants retain their footprint, local tint and hanging lights.
// Gleaming dots sit just above each facet so no two faces fight at a distance.
function lanternCap(tri) {
  const n=16;
  const p=(i,r,h)=>radial(0,h,0,r*(1+.055*Math.sin(3*TAU*i/n+1)),TAU*i/n);
  for (let i=0;i<n;i++) {
    const a=p(i,.5,.18), b=p(i+1,.5,.18), c=p(i,.45,.52), d=p(i+1,.45,.52);
    const e=p(i,.29,.86), f=p(i+1,.29,.86);
    tri(a,b,[0,.28,0],i%2?[168,166,180]:[240,240,240],CLS.CRYSTAL);
    tri(a,b,c,[96,110,146],CLS.CRYSTAL); tri(b,c,d,[152,147,188],CLS.CRYSTAL);
    tri(c,d,e,[182,182,202],CLS.CRYSTAL); tri(d,e,f,[222,212,245],CLS.CRYSTAL);
    tri(e,f,[0,1,0],[222,235,255],CLS.CRYSTAL);
    if (i%2===0) {
      const h=i%4===0 ? .65 : .76, r=.45-(h-.52)*.47;
      const spot=[122,209,215];
      tri(p(i+.13,r,h+.034),p(i+.88,r,h+.034),p(i+.51,r-.065,h+.18),spot,CLS.EMISSIVE);
      tri(p(i+.13,r,h+.034),p(i+.88,r,h+.034),p(i+.51,r+.045,h-.053),spot,CLS.EMISSIVE);
    }
  }
}

export function floraMeshes() {
  const models = understorey();
  for (const [name,rgb] of Object.entries({ blades:[155,202,78], fern:[93,186,116], rush:[130,176,88],
    straw:[225,164,75], frostGrass:[160,204,212], heath:[178,134,182], caveGrass:[81,163,162] }))
    models[name] = mesh(tri=>clump(tri,rgb,name==='fern'||name==='caveGrass',name==='rush'));
  for (const [name,rgb] of Object.entries({ daisy:[255,244,196], poppy:[255,84,64], iris:[153,137,255], starwort:[102,224,232] }))
    models[name] = mesh(tri=>flowers(tri,rgb,[255,181,32]));
  models.flycap = mesh(tri=>caps(tri,[230,61,38],[255,242,189],false));
  models.honeycap = mesh(tri=>caps(tri,[246,151,48],[255,234,157],false));
  models.mooncap = mesh(tri=>caps(tri,[115,80,210],[111,255,229],true));
  models.lanternCap = mesh(lanternCap);
  models.windLeaf = mesh(tri=>{
    const a=[-.17,0,0], b=[.16,.04,0], c=[0,.075,0];
    for (const s of [-1,1]) {
      const d=[-.04,0,.105*s], e=[.07,.015,.082*s], ink=s>0?[154,148,122]:[106,91,73];
      tri(a,d,c,ink); tri(d,e,c,ink); tri(e,b,c,ink);
    }
  });
  return models;
}

const HABITAT = {
  meadow:['blades','daisy','poppy'], wild:['fern','starwort','iris'], darkwood:['fern','iris','daisy'],
  marsh:['rush','iris','starwort'], autumn:['straw','poppy','daisy'], fungal:['caveGrass','starwort','iris'],
  moor:['heath','iris','poppy'], coast:['blades','daisy','starwort'], snow:['frostGrass','starwort','daisy'],
  mountain:['frostGrass','iris','daisy'], desert:['straw','poppy','daisy'], volcanic:['straw','poppy','iris'],
};

// Plate C in the field. Keep roots and the rock footprint fixed. Never
// infer a boulder's purpose from its mesh: traps and props share it too.
const CLEARANCE=3.36, BRAZIER=1.16;
function landscape(o,library,trim) {
  if (!o.landscape) return o;
  const [w,h,d]=o.scale;
  if (o.threshold) {
    const {floor}=o.threshold;
    const part=(scale,lift=0)=>({...o,y:floor+lift,scale,radius:o.radius+lift+1.3});
    switch (o.landscape) {
      case 'mouth': return part([1.74,CLEARANCE+.04,d]);
      case 'torch': return part([w,BRAZIER,d]);
      case 'fire': return part([.57,.94,.57],BRAZIER);
      case 'post':
        for (const lift of [0,CLEARANCE-.3])
          trim.push({...part([.96,.32,1],lift),model:'block'});
        return part([w,CLEARANCE,d]);
      case 'lintel':
        return part([w,.71,d],CLEARANCE);
    }
  }
  const height=library.size(o.model)[1]*h;
  let rise,spread=1;
  switch (o.landscape) {
    case 'tree': rise=1.4; spread=1.12; break;
    case 'giant': rise=Math.max(1,Math.min(1.25,7.8/height)); break;
    case 'ridge':
    case 'boulder':
      if (height<=.8) return o;
      rise=1+Math.min(1,(height-.8)/.8)*(o.landscape==='ridge'?.46:.3);
      break;
    default: return o;
  }
  return {...o,scale:[w*spread,h*rise,d*spread],radius:o.radius*rise};
}

export function plantScene(scene,area,entities,library) {
  if (scene.indoor || scene.cave) return null;
  if (scene.sunless && scene.biome!=='fungal') {
    const statics=regionalHomes(scene.statics,area,library);
    const lights=scene.lights ? [...scene.lights] : [];
    if (area.id?.endsWith('.town') || area.id?.endsWith('.hamlet')) dressTownSquare(statics,lights,area,library);
    if (area.id==='lune.wild') return {statics,trees:[],lights,emitters:scene.emitters};
    return statics===scene.statics && lights.length===(scene.lights?.length||0) ? null : {statics,trees:[],lights,emitters:villageEmitters(scene.emitters,statics)};
  }
  const zone=area.id==='forest'?'darkwood':scene.biome;
  const [grass,primary,accent]=HABITAT[zone] || HABITAT.meadow;
  const salt=scene.ground.boardSalt, trees=[], occupied=new Set();
  const key=(x,z)=>Math.floor(z)*scene.width+Math.floor(x);
  for (const e of [...entities,...(area.doors||[])]) occupied.add(key(e.x,e.y));
  const village=area.id==='village', trim=[];
  const objects=village ? dressClairvalScene(scene.statics,area,library) : regionalHomes(scene.statics,area,library);
  const statics=objects.map(original=>{
    const seed=hash(original.x*57,original.z*57,salt);
    const o=fieldDetail(village ? original : landscape(original,library,trim),library,area,zone,seed);
    occupied.add(key(o.x,o.z));
    if (/^(oak|birch|willow|pine|ancient|bush)\d*$/.test(o.model)) {
      const height=library.size(o.detail || o.model)[1]*o.scale[1];
      if (height>1.35 && !/^(bush|pine)/.test(o.model)) trees.push({x:o.x,y:o.y,z:o.z,height,seed});
      return {...o,plant:2,sway:Math.min(.135,height*.035)};
    }
    if (zone==='fungal' && o.model==='cap' && o.cls===CLS.CRYSTAL && o.scale[1]>.1) {
      const giant=area.id==='spore.wild' && !area.plain && !area.overview && o.scale[0]>=1.15;
      return {...o,model:giant?'veilCap':'lanternCap',cls:undefined};
    }
    if (o.model==='flowers' && !o.flat)
      return {...o,model:seed<.69?primary:accent,plant:1,sway:.075,radius:1.6,tint:[.63,.62,.59,1]};
    if (o.model==='tuft') return {...o,model:grass,plant:1,sway:.12,radius:2};
    if (o.model==='corn' && o.cls===CLS.GRASS) return {...o,plant:1};
    if (o.model==='mushrooms') return {...o,model:zone==='marsh'||zone==='autumn'||seed<.29?'honeycap':'flycap',radius:1.3};
    return o;
  });
  statics.push(...trim,...bridgeDecks(objects,area,library,scene.ground));
  const firstBrush=statics.length;
  seedUnderstorey(scene,area,statics,occupied);
  const brush=statics.slice(firstBrush);
  const lights=scene.lights?.map(l=>l.threshold ? {...l,y:l.threshold.floor+BRAZIER+.47} : l) || [];
  if (!village && (area.id?.endsWith('.town') || area.id?.endsWith('.hamlet'))) dressTownSquare(statics,lights,area,library);
  // The same bands of growth each visit. Never seed the water, a path or an occupied tile.
  if (!area.plain && ['meadow','wild','darkwood','autumn','marsh','moor','fungal'].includes(zone))
    for (let z=1; z<scene.height-1; z++) for (let x=1; x<scene.width-1; x++) {
      if (area.blocked[z][x]!==false || occupied.has(key(x,z)) || scene.plan[z][x][0]!==CLS.GRASS) continue;
      if (noise(x*.23,z*.31,salt+340)<.56 || hash(x,z,salt+341)>.52) continue;
      const u=x+.3+.4*hash(x,z,342), v=z+.3+.4*hash(x,z,343), h=.54+.56*hash(x,z,344);
      const mushroom=zone==='fungal' && hash(x,z,345)<.36;
      const spread=.66+.58*hash(x,z,347);
      statics.push({model:mushroom?'mooncap':grass,x:u,z:v,y:scene.ground.heightAt(u,v),scale:[spread,h,spread*.89],
        yaw:TAU*hash(x,z,346),sway:mushroom||scene.sunless?0:.135,plant:mushroom?0:1,radius:1.4});
    }
  let emitters=objects!==scene.statics ? villageEmitters(scene.emitters,statics) : scene.emitters;
  if(area.id==='forest' && library && area.colors && area.tiles && area.entities) {
    emitters=emitters?.slice() ?? [];
    dressWayside(area,scene.ground,library,statics,emitters,entities);
  }
  return {statics,trees,lights,emitters,brush,autumn:zone==='autumn'};
}

// Reuse the same footprint and wind pose for the scene, reflections and all shadows.
export function footprints(trail,hero,time,enabled) {
  const last=trail.at(-1);
  if (!enabled || (last && (time<last.time || Math.hypot(last.x-hero.x,last.z-hero.z)>2))) trail.length=0;
  if (!enabled) return;
  while (trail.length && time-trail[0].time>.72) trail.shift();
  if (trail.length && time-last.time<.055) return;
  trail.push({x:hero.x,z:hero.z,time});
}

export function bendPlant(o,trail,time) {
  if (o.plant!==1) return o;
  let weight=0, dx=0, dz=0;
  const reach=o.brush?1.98:1.15;
  for (const p of trail) {
    const x=o.x-p.x, z=o.z-p.z, d=x*x+z*z;
    if (d>reach) continue;
    const age=(time-p.time)/.72;
    const f=(1-d/reach)**2*(1-age*age*(3-2*age));
    if (f>weight) { weight=f; dx=x; dz=z; }
  }
  return weight ? {...o,bend:[dx,dz,o.model==='hazel'?weight*.68:weight]} : o;
}

// Release a pair of leaves only on entry into the spray. Reconstruct the
// event from the existing short trail, never emit every frame at rest.
export function brushedLeaves(grove,trail,time,actors) {
  if(!grove.brush?.length || trail.length<2) return;
  const here=trail.at(-1);
  let left=8;
  for(const plant of grove.brush) {
    if(Math.abs(plant.x-here.x)>5 || Math.abs(plant.z-here.z)>5) continue;
    const dist=p=>(p.x-plant.x)**2+(p.z-plant.z)**2;
    for(let i=trail.length-1;i>0;i--) {
      const p=trail[i], q=trail[i-1], age=(time-p.time)/.56;
      if(age>=1) break;
      if(age<0 || dist(p)>.92 || dist(q)<=.92) continue;
      const a=Math.atan2(p.z-q.z,p.x-q.x), k=plant.model==='hazel'?1:.55;
      for(const side of [-1,1]) {
        const angle=a+side*(1.15+.26*Math.sin(plant.yaw));
        const reach=.22+.81*age, scale=Math.min(1,age*9,(1-age)*6);
        actors.push({model:'windLeaf',flat:true,radius:.45,scale:scale*.81,yaw:angle+side*age*5,
          x:plant.x+reach*Math.cos(angle),z:plant.z+reach*Math.sin(angle),
          y:plant.y+k*(1-age)+.39*Math.sin(age*Math.PI),
          tint:side>0?[.64,.85,.24,1]:[1,.65,.13,1]});
        if(!--left) return;
      }
      break;
    }
  }
}

export function fallingLeaves(grove,camera,time,halfX,halfZ,actors) {
  const leaves=[];
  for (const tree of grove.trees) {
    if (Math.abs(tree.x-camera.x)>halfX+4 || Math.abs(tree.z-camera.z)>halfZ+5) continue;
    const phase=tree.seed*TAU;
    for (let i=0; i<(grove.autumn?3:1); i++) {
      const t=(time/(grove.autumn?6:10)+tree.seed+i/3)%1;
      const u=t/(grove.autumn ? .82 : .51);
      if (u>=1) continue;
      const a=phase+i*2.4, wave=a+u*11;
      const scale=Math.min(1,u*8,(1-u)*9)*(.58+.37*tree.seed);
      leaves.push({model:'windLeaf',flat:true,radius:.4,scale,yaw:wave+.7*Math.sin(wave),
        x:tree.x+.62*Math.cos(a)+u*2.35+.36*Math.sin(wave), z:tree.z+.8*Math.sin(a)+.48*Math.cos(wave*.77),
        y:tree.y+tree.height*.79*(1-u)+.12*Math.sin(u*Math.PI)*Math.sin(wave*1.4),
        tint:grove.autumn?(i===0?[1,.32,.09,1]:[1,.69,.14,1]):[.87,.69,.21,1]});
    }
  }
  if (leaves.length>24) {
    const distance=o=>((o.x-camera.x)/halfX)**2+((o.z-camera.z)/halfZ)**2;
    leaves.sort((a,b)=>distance(a)-distance(b));
    leaves.length=24;
  }
  actors.push(...leaves);
}
