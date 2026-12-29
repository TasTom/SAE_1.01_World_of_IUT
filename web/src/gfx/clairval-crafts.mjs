// One local-coordinate mesh per fixture, shared across the district.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';
const {STONE,METAL,WOOD,CLOTH,CRYSTAL,EMISSIVE,FOLIAGE}=CLS;
const oak=[124,68,36],pine=[194,125,66],iron=[55,55,67],brass=[222,159,61],
  flax=[248,217,157],slate=[86,99,113],lime=[191,186,158],blue=[53,151,175],wine=[171,47,43];
const tau=2*Math.PI;
const ring=(i,r,y,n=12)=>[r*Math.sin(tau*i/n),y,r*Math.cos(tau*i/n)];
function fountain(g){
  const {limb,quad,box}=g;
  const drum=(a,b,r,s,c,cls=STONE)=>limb([0,a,0],[0,b,0],r,s,c,cls,12);
  drum(0,.16,1.57,1.53,slate);
  drum(.16,.45,1.36,1.44,lime);
  drum(.45,.49,1.31,1.31,blue,CRYSTAL);
  for(let i=0;i<12;i++){
    const arc=(r,y,s,h,c)=>quad(ring(i,r,y),ring(i+.97,r,y),ring(i+.97,s,h),ring(i,s,h),c,STONE);
    arc(1.45,.41,1.5,.64,i%2?slate:lime);
    arc(1.5,.64,1.23,.64,i%3?lime:[225,198,153]);
    arc(1.23,.64,1.23,.47,slate);
  }
  drum(.48,1.39,.43,.28,slate);
  drum(1.25,1.42,.32,.52,brass,METAL);
  drum(1.42,1.73,.48,.86,lime);
  drum(1.73,1.8,.88,.89,brass,METAL);
  drum(1.8,1.84,.78,.78,blue,CRYSTAL);
  drum(1.84,2.37,.21,.13,slate);
  drum(2.34,2.78,.08,.29,brass,METAL);
  drum(2.78,3.26,.29,.012,[255,198,67],EMISSIVE);
  for(let i=0;i<8;i++){
    const [x,,z]=ring(i,.66,1,8);
    limb([x*.29,2.29,z*.29],[x,2.65,z],.093,.025,brass,METAL);
    for(let j=0;j<6;j++){
      const point=u=>ring(i,.76+.36*u,1.84+.19*u-1.51*u*u,8);
      limb(point(j/6),point((j+1)/6),.042,.035,[103,205,221],CRYSTAL,5);
    }
    box(x*1.71,.54,z*1.71,.16,.07,.14,[189,238,238],CRYSTAL);
  }
}
function keg(g,x,y,z,r) {
  for(const [a,b,k,l] of [[0,.56,.84,1],[.56,1.12,1,.84]])
    g.limb([x,y+a,z],[x,y+b,z],k*r,l*r,pine,WOOD,9);
  for(const h of [.15,.53,.94]) g.limb([x,y+h,z],[x,y+h+.069,z],r,r,iron,METAL,9);
}
function crate(g,x,y,z){
  g.box(x,y+.41,z,.86,.8,.76,oak);
  for(const h of [.08,.4,.76]) g.box(x,y+h,z,.91,.074,.8,pine);
  for(const s of [-1,1]) g.box(x+s*.4,y+.41,z+.41,.074,.82,.06,pine);
  g.limb([x-.37,y+.11,z+.43],[x+.37,y+.75,z+.43],.059,.059,pine,WOOD,4);
}
function cart(g){
  const {box,limb}=g;
  box(-.28,.6,0,2.12,.15,.88,oak);
  for(const s of [-1,1]){
    for(const h of [.77,1.03]) box(-.28,h,s*.39,2.11,.2,.092,pine);
    box(1.08,.61,s*.29,.84,.1,.1,oak);
    for(let i=0;i<10;i++){
      const p=k=>[-.3+.55*Math.cos(k*tau/10),.56+.55*Math.sin(k*tau/10),s*.53];
      limb(p(i),p(i+1),.074,.074,iron,METAL,5);
      limb([-.3,.56,s*.53],p(i),.034,.036,flax,WOOD,4);
    }
  }
  keg(g,-.82,.66,0,.35);crate(g,.14,.68,0);
}
function fence(g,w,z){
  for(const y of [.31,.73]) g.box(0,y,z,w,.122,.118,pine);
  for(let i=0;i<=Math.ceil(w/2);i++) {
    const x=(i/Math.ceil(w/2)-.5)*(w-.18);
    g.box(x,.46,z,.17,.93,.18,oak);
    g.limb([x,.91,z],[x,1.12,z],.141,.01,flax,WOOD,4);
  }
}
function garden(g){
  for(const s of [-1,1]) fence(g,6.95,s*1.4);
  for(let i=0;i<3;i++){
    const z=(i-1)*.92;
    g.box(0,.1,z,6.68,.19,.82,[88,55,39],CLS.SOIL);
    for(let j=-5;j<=5;j++){
      const x=j*.58;
      g.box(x,.25,z,.28,.24,.26,[wine,[238,132,42],[167,194,93]][i],CLS.FLOWER);
      for(const s of [-1,1]) g.limb([x,.3,z],[x+s*.22,.53+.11*Math.cos(j),z+s*.11],.12,.04,
        s===1?[81,136,62]:[134,168,62],FOLIAGE,5);
    }
  }
}
const builds={fontaine:fountain,charrette:cart,barriere:g=>fence(g,3.96,0),
  futailles:g=>{keg(g,-.48,0,0,.43);crate(g,.43,0,0)},potager:garden};

// Characteristic silhouettes, not floating labels: the loom, bell mould,
// combs and map desk also furnish their respective workshops.
function bench(g,kind){
  const {box,limb}=g;
  box(0,.84,0,2.95,.16,.93,pine);
  for(const x of [-1.27,1.27]) box(x,.42,0,.18,.84,.79,oak);
  if(kind==='tisserands'||kind==='teintures'){
    for(const x of [-1.12,1.12]) box(x,1.74,-.14,.14,1.8,.15,oak);
    for(const h of [1.13,2.51]) box(0,h,-.14,2.56,.14,.18,pine);
    for(let i=-8;i<=8;i++){
      const x=i*.125;
      box(x,1.81,-.14,.108,1.38,.07,kind==='teintures'?[blue,wine,brass][Math.floor((i+8)/6)]:i%3?flax:blue,CLOTH);
    }
    if(kind==='tisserands') for(let i=0;i<5;i++) box(0,1.28+i*.12,-.07,2.12,.08,.08,i%2?wine:blue,CLOTH);
  } else if(kind==='cloches'||kind==='ruches'){
    for(const x of [-.83,.4]){
      const r=x>0?.52:.34;
      limb([x,.96,0],[x,1.89,0],r,r*.54,brass,METAL,10);
      for(let j=0;j<(kind==='ruches'?6:1);j++){
        const h=.95+j*.15,b=r*(1.14-j*.089);
        limb([x,h,0],[x,h+.088,0],b,b,pine,WOOD,10);
      }
      box(x,1.96,0,.18,.19,.18,iron,METAL);
    }
  } else if(['relais','arpenteurs','refuge'].includes(kind)){
    box(0,.96,0,1.7,.09,.79,flax,CLOTH);
    for(const s of [-1,1]) limb([s*.79,1,-.38],[s*.79,1,.38],.105,.105,flax,CLOTH);
    for(let i=0;i<9;i++) box((i-4)*.13,1.02,Math.sin(i)*.13,.14,.03,.11,blue);
    if(kind==='arpenteurs') for(let i=0;i<12;i++){
      const p=k=>[.61*Math.cos(k*tau/12),1.66+.61*Math.sin(k*tau/12),-.22];
      limb(p(i),p(i+1),.041,.041,brass,METAL);
    }
    if(kind==='refuge') for(const s of [-1,1]) limb([0,1.09,0],[s*.83,2.35,0],.088,.022,flax,WOOD);
    if(kind==='relais') for(let i=0;i<3;i++) box(-1.12,1+i*.17,0,.47,.15,.66,[wine,blue,oak][i]);
  } else if(kind==='cierges'){
    for(let i=-4;i<=4;i++){
      const h=1.3+.69*Math.abs(Math.cos(i*1.3));
      limb([i*.29,.94,0],[i*.29,h,0],.104,.104,flax,CLOTH);
      limb([i*.29,h,0],[i*.29,h+.21,0],.077,.006,[255,169,48],EMISSIVE);
    }
  } else if(kind==='moulin') {
    for(const h of [.96,1.19]) limb([0,h,0],[0,h+.19,0],.68,.68,lime,STONE,12);
    limb([0,1.38,0],[0,1.84,0],.087,.087,iron,METAL);
    box(.45,1.84,0,1.06,.09,.1,oak);
  } else for(let i=-3;i<=3;i++) {
    const c=kind==='fours'?pine:kind==='verger'?(i%2?wine:[143,182,59]):flax;
    const h=kind==='halles'?.67:.22;
    limb([i*.39,.92,0],[i*.39,.92+h,0],.19,.13,c,CLOTH,8);
    if(kind==='fours') box(i*.39,1.15,0,.071,.03,.21,flax);
    if(kind==='verger') box(i*.39,1.19,0,.12,.1,.076,[90,154,61],FOLIAGE);
  }
}

export function dressFixtures(area,lib,place,cover,lights,emitters){
  for(const {kind,x,y,w,h} of area.fixtures||[]){
    const u=x+w/2,v=y+h/2,model='craft:'+kind;
    for(let i=x;i<x+w;i++) for(let j=y;j<y+h;j++) cover(i,j);
    if(!lib.models) continue;
    if(!lib.models.has(model)) lib.models.set(model,sculpture(builds[kind]|| (g=>bench(g,kind))));
    place(model,u,v,{radius:Math.max(3,w*.7),scale:[1,1,1]});
    if(kind==='fontaine'){
      lights.push({x:u,y:2.6,z:v+.31,color:[1.4,.75,.26],radius:5.1});
      emitters.push({type:'spring',x:u,z:v,y:1.84});
    }
    if(area.station) lights.push({x:u,y:2.5,z:v+.58,color:[1.27,.79,.43],radius:4.4});
  }
}
