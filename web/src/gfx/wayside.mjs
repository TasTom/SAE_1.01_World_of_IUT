// Painted details for the existing Valombre map. No game objects, no
// collision patches. All geometry is local to its anchor and baked once.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const {sin,cos,PI}=Math, TAU=2*PI;
const wood=CLS.WOOD,stone=CLS.STONE,leaf=CLS.GRASS;
const oak=[142,86,43],pine=[191,137,76],umber=[78,46,31],rope=[212,174,110];
const iron=[65,76,81],chalk=[170,165,142],slate=[97,108,112],moss=[93,136,65];
const shade=(c,k)=>c.map(v=>Math.min(255,Math.round(v*k)));
function clump(g,x,y,z,w,h,d,c,material=stone,n=7) {
  const ring=(i,r,b)=>[x+w*r*cos(i*TAU/n),y+b+.082*h*sin(i*TAU/n*3),z+d*r*sin(i*TAU/n)];
  for(let j=0;j<n;j++) {
    const a=ring(j,.68,.79*h),b=ring(j+1,.68,.79*h);
    g.quad(ring(j,1,0),ring(j+1,1,0),b,a,shade(c,.74+.17*sin(j*8)),material);
    g.tri(a,b,[x,y+h,z],shade(c,1.06+.08*cos(j)),material);
  }
}
function ivy(g,x,y,z,len,seed) {
  const p=i=>[x+.086*sin(i*.81+seed),y-i*.164,z+.04*cos(i*2.47)];
  for(let i=0;i<len;i++) {
    const [a,b,d]=p(i),s=i%2?1:-1;
    g.limb(p(i),p(i+1),.024,.017,[76,93,34],wood,4);
    const tip=[a+s*.213,b-.197,d+.113],mid=[a+s*.11,b-.078,d+.099];
    g.tri(p(i),[a+s*.216,b+.02,d+.04],tip,shade(moss,1.07+.32*cos(i+seed)),leaf);
    g.tri(p(i),[a+s*.032,b-.194,d+.096],tip,shade(moss,.62+.12*sin(i)),leaf);
    if(i%4===2) clump(g,...mid,.057,.094,.055,[194,82,41],CLS.FLOWER,5);
  }
}
function fence(g) {
  for(let j=0;j<4;j++) {
    const x=j*1.08-1.62,h=[1.16,.95,.62,1.08][j],t=j===2?.21:-.06;
    g.limb([x,-.14,0],[x+t,h,.03],.105,.083,oak,wood,5);
    g.limb([x+t,h-.018,.03],[x+t,h+.023,.03],.088,.082,pine,wood,5);
    for(let k=0;k<2;k++) g.limb([x+t*.8,.39+k*.084,0],[x+t*.8,.427+k*.084,0],.113,.11,rope,wood,7);
    if(j<3) {
      g.limb([x-.096,.43,.08],[x+1.17,j===1?.14:.4,.093],.075,.062,pine,wood,5);
      g.limb([x,.86,.092],[x+(j===1?.72:1.19),[.78,.32,.91][j],.12],.079,.059,oak,wood,5);
    }
    clump(g,x,.005,.103,.234,.17,.22,moss,leaf);
  }
  ivy(g,-1.56,1,.15,6,4);
}
function wheel(g,x,y,z,r,broken=false) {
  const hub=[x,y,z],p=i=>[x+r*cos(TAU*i/16),y+r*sin(TAU*i/16),z];
  for(let j=0;j<(broken?12:16);j++) {
    const a=p(j),b=p(j+1);
    g.limb(a,b,.079,.079,iron,CLS.METAL,6);
    g.limb([a[0],a[1],z+.054],[b[0],b[1],z+.054],.052,.05,pine,wood,5);
    if(!(j%2)) g.limb(hub,a,.048,.036,oak,wood,5);
  }
  g.limb([x,y,z-.13],[x,y,z+.16],.16,.125,umber,wood,8);
  g.limb([x,y,z+.15],[x,y,z+.2],.08,.078,iron,CLS.METAL,6);
}
function cart(g) {
  for(const s of [-1,1]) {
    g.limb([-.38,.56,s*.43],[2.13,.061,s*.52],.086,.052,oak,wood);
    for(let i=0;i<3;i++) {
      const h=.64+i*.21;
      g.limb([-1.25,h+.28,s*.59],[i===2&&s===1?.31:1.02,h-.17,s*.59],.129,.114,
        i===1?oak:pine,wood,4);
    }
    for(const a of [-1,.66]) g.box(a,.91-a*.21,s*.632,.117,.86,.112,umber);
    wheel(g,-.29,.58,s*.77,.538);
  }
  for(let i=0;i<5;i++) g.limb([-1.18,.79,i*.236-.48],[.98,.34,i*.236-.48],.168,.165,oak,wood,4);
  for(let j=0;j<3;j++) g.box(-1.17,.89+j*.19,0,.113,.172,1.12,pine);
  clump(g,-.48,.71,0,.49,.79,.46,[169,117,59],CLS.CLOTH);
  clump(g,-.392,1.43,0,.117,.14,.108,rope,CLS.CLOTH);
  g.box(.35,.82,-.05,.69,.68,.72,[99,114,110],CLS.CLOTH);
  for(const x of [.13,.6]) g.box(x,1.17,-.05,.072,.033,.73,rope);
  wheel(g,1.1,.37,1,.361,true);
}
function tent(g,c) {
  // The dark inner triangle is set back behind two folded-back flaps.
  g.tri([-1.15,.01,.83],[1.15,.01,.83],[0,1.96,.83],[41,33,30],CLS.CLOTH);
  for(const s of [-1,1]) {
    g.limb([0,2.07,s*1.14],[0,-.07,s*1.14],.061,.078,oak);
    for(let i=0;i<5;i++) {
      const z=-1.13+i*.46;
      g.quad([0,1.96,z],[0,1.96,z+.47],[s*1.36,.062,z+.47],[s*1.36,.062,z],
        shade(c,.86+.1*cos(i*3)),CLS.CLOTH);
      g.limb([0,1.972,z],[s*1.37,.07,z],.016,.024,shade(c,.65),CLS.CLOTH,4);
    }
    for(const t of [.23,.83]) g.limb([s*1.37*t,1.98-t*1.89,-1.12],[s*1.37*t,1.98-t*1.89,1.16],
      .038,.043,rope,CLS.CLOTH,4);
    g.tri([0,1.99,1.18],[s*1.37,.05,1.18],[s*.76,.12,1.22],shade(c,1.21),CLS.CLOTH);
    g.tri([0,1.99,1.18],[s*1.21,.91,1.26],[s*.76,.12,1.22],shade(c,.93),CLS.CLOTH);
    g.limb([0,1.97,1.18],[s*1.4,.061,1.18],.039,.041,rope);
    for(const side of [-1,1]) {
      g.limb([s*.67,1,side*.96],[s*1.73,.13,side*1.31],.015,.016,rope,wood,4);
      g.limb([s*1.71,-.1,side*1.31],[s*1.79,.27,side*1.31],.054,.048,oak,wood,5);
    }
    g.limb([s*.22,.126,1.32],[s*.81,.126,1.32],.114,.114,[123,71,44],CLS.CLOTH,8);
  }
  g.limb([0,1.99,-1.28],[0,1.99,1.36],.068,.061,pine);
  g.box(.19,1.51,1.31,.159,.246,.153,[255,159,57],CLS.EMISSIVE);
  for(const y of [1.36,1.67]) g.box(.19,y,1.31,.224,.057,.2,iron,CLS.METAL);
  g.limb([.19,1.67,1.31],[0,1.96,1.31],.019,.023,umber);
}
function stores(g) {
  for(let i=0;i<6;i++) {
    const x=[-.6,-.28,.04,-.44,-.12,-.28][i],y=i<3?.144:i<5?.41:.67;
    g.limb([x,y,-.5],[x,y,.43],.164,.159,umber,wood,7);
    g.limb([x,y,.428],[x,y,.47],.125,.128,pine,wood,7);
  }
  for(let i=0;i<5;i++) g.box(.64,.1+.196*i,0,.82,.18,.75,shade(oak,1+i*.067));
  for(const x of [.39,.89]) {
    g.box(x,.5,.392,.103,.99,.06,umber);
    g.box(x,1,0,.103,.062,.83,umber);
  }
  g.limb([.64,1,0],[.64,1.17,0],.184,.159,iron,CLS.METAL,9);
  g.limb([.64,1.17,0],[.64,1.21,0],.181,.175,chalk,CLS.METAL,9);
}
function relic(g,long) {
  const radius=long?2:1.5,h=1.84;
  for(const s of [-1,1]) {
    const x=s*radius;
    for(let i=0;i<5;i++) {
      const w=i===4||!i?1.02:.846;
      g.box(x,i*.375+.19,0,w,.358,w,shade(chalk,.61+.055*i),stone);
    }
    for(const j of [-1,1]) g.limb([x+j*.269,.37,.39],[x+j*.269,1.56,.39],.083,.078,chalk,stone,6);
    for(let i=0;i<(s===1?6:4);i++) {
      const p=(a,r,z)=>[s*(radius+r)*cos(a),h+(1.36+r)*sin(a),z];
      const a=i*.226,b=a+.218;
      const face=(v,z)=>[p(v,-.35,z),p(v,.38,z)];
      const [u,v]=face(a,.411),[w,t]=face(b,.411),[k,l]=face(a,-.42),[m,n]=face(b,-.42);
      g.quad(u,v,t,w,shade(chalk,.8+.15*sin(i*2+s)),stone);
      g.quad(k,l,n,m,slate,stone);
      g.quad(v,l,n,t,i%2?moss:slate,stone);
      g.quad(u,k,m,w,[83,81,71],stone);
      g.quad(w,t,n,m,chalk,stone);
      g.limb(p(a,.248,.438),p(b,.248,.438),.041,.04,[202,176,107],stone,4);
      if(i%2===1) ivy(g,...p(b,.32,.51),i+3,i+s);
    }
    const gem=j=>[x+.202*cos(j*PI/2),1.05+.332*sin(j*PI/2),.473];
    for(let j=0;j<4;j++) g.limb(gem(j),gem(j+1),.043,.043,[206,164,87],stone,4);
    ivy(g,x+s*.32,2.08,.54,11,4+s);
  }
}
function shelf(g) {
  for(let i=0;i<3;i++) {
    const x=i-1,h=[1.18,.91,1.45][i];
    clump(g,x,0,-.54,.84,h+.12,.72,slate);
    clump(g,x,h-.099,-.58,.55,.23,.39,moss,leaf);
    for(let j=0;j<6;j++) {
      const d=x+(j-2.5)*.147,y=h-.096+.073*sin(i*8+j*2),f=.095*cos(j*2+i);
      const ribbon=(u,v)=>[d+u,y*(1-v*v),-.49+.86*v+f];
      const color=shade([86,159,180],.78+.24*sin(j*5));
      for(let k=0;k<5;k++) g.quad(ribbon(-.085,k/5),ribbon(.084,k/5),
        ribbon(.088,(k+1)/5),ribbon(-.092,(k+1)/5),color,28); // vertical-water tag, as in the vaults
    }
  }
  for(const s of [-1,1]) {
    clump(g,s*1.55,-.08,-.18,.48,1.55+s*.2,.69,slate);
    clump(g,s*1.56,1.35+s*.2,-.18,.371,.227,.49,moss,leaf);
    clump(g,s*.53,-.06,.06,.22,.785,.33,slate);
  }
  clump(g,-1.21,-.05,1.67,.42,.55,.37,slate);
  clump(g,.91,-.05,1.28,.37,.64,.42,slate);
}
function milestone(g) {
  // Rounded Roman wayside milestone with stepped stone collar, brass plaque & moss cap.
  clump(g,0,-.02,0,.48,.16,.42,moss,leaf,7);
  g.limb([0,.02,0],[0,.20,0],.34,.28,shade(chalk,.78),stone,8);
  g.limb([0,.18,0],[0,.78,0],.24,.21,shade(chalk,.94),stone,8);
  g.limb([0,.76,0],[0,.92,0],.23,.09,shade(chalk,1.08),stone,8);
  g.box(0,.48,.22,.26,.22,.05,[224,178,78],CLS.METAL);
  clump(g,.08,.82,-.02,.22,.12,.18,moss,leaf,6);
}
function shrine(g) {
  // Tapered stepped wayside lantern shrine with curved overhang & glowing brass finial.
  g.limb([0,0,0],[0,.26,0],.56,.46,shade(chalk,.74),stone,8);
  g.limb([0,.24,0],[0,.88,0],.36,.28,shade(chalk,.92),stone,8);
  g.limb([0,.86,0],[0,.96,0],.44,.42,shade(chalk,1.06),stone,8);
  for(const s of [-1,1]) g.limb([s*.30,.92,.14],[s*.30,1.52,.14],.055,.045,oak,wood,5);
  g.limb([0,1.00,.06],[0,1.46,.06],.22,.25,[255,188,68],CLS.EMISSIVE,6);
  g.limb([0,.96,.06],[0,1.04,.06],.26,.22,iron,CLS.METAL,6);
  g.box(0,1.56,0,1.16,.12,.90,umber,wood);
  g.tri([-.62,1.62,.48],[.62,1.62,.48],[0,2.14,.48],slate,stone);
  g.tri([-.62,1.62,-.48],[.62,1.62,-.48],[0,2.14,-.48],slate,stone);
  g.quad([-.62,1.62,.48],[0,2.14,.48],[0,2.14,-.48],[-.62,1.62,-.48],shade(slate,1.14),stone);
  g.quad([.62,1.62,.48],[0,2.14,.48],[0,2.14,-.48],[.62,1.62,-.48],shade(slate,.84),stone);
  g.limb([0,2.10,0],[0,2.34,0],.12,.02,[224,178,78],CLS.METAL,5);
  clump(g,-.32,.34,.32,.14,.14,.12,[214,94,58],CLS.FLOWER,6);
}
const shapes={fence,cart,stores,shelf,milestone,shrine,hunters:g=>tent(g,[181,112,55]),pilgrims:g=>tent(g,[80,130,139]),
  arch:g=>relic(g,false),sanctuary:g=>relic(g,true),vine:g=>{
    clump(g,0,0,0,.578,.14,.455,moss,leaf);
    for(let j=0;j<3;j++) ivy(g,(j-1)*.318,.06,.448,4+j%2*3,j);
  }};
export function waysideModels() {
  return Object.fromEntries(Object.entries(shapes).map(([name,build])=>['verge:'+name,sculpture(build)]));
}

const sites=[
  ['cart',18,55,-.26],['fence',15,57,.11],['fence',22,54,.24],
  ['cart',46,62,.21],['fence',52,57,-.28],['fence',38,54,-.09],
  ['fence',60,59,0],['fence',85,59,.04],['cart',94,55,-.28],
  ['cart',161,45,-.34],['fence',154,38,.16],
  ['hunters',111,66,.27],['stores',115,68,-.34],
  ['pilgrims',176,36,-.35],['stores',173,38,-.29],
];
const markers=[
  ['milestone',24,54,.12],['milestone',70,56,-.18],['milestone',108,58,.08],
  ['shrine',55,44,-.14],['shrine',89,54,.18],
];
export function dressWayside(area,ground,library,statics,emitters,entities) {
  if(area.id!=='forest') return;
  if(!library.get('verge:cart')) for(const [k,v] of Object.entries(waysideModels())) library.models.set(k,v);
  const taken=new Set([...area.entities,...entities].map(e=>e.y*area.width+e.x));
  const place=(name,x,z,yaw=0,y=ground.heightAt(x,z),scale=1)=>{
    statics.push({model:'verge:'+name,x,y,z,yaw,scale,radius:4,...(name==='shelf'?{cls:-2}:{})});
  };
  for(const [name,i,j,yaw] of sites) {
    const camp=name==='hunters'||name==='pilgrims',size=camp?1.12:name==='cart'?.94:1;
    const w=name==='stores'?1:2,d=camp||name==='cart'?1:0;
    let fits=true;
    for(let z=j-d;z<=j+d;z++) for(let x=i-w;x<=i+w;x++)
      if(area.blocked[z]?.[x]!==false || taken.has(z*area.width+x) ||
         ['wood','path','stonefloor'].includes(area.colors[z][x])) fits=false;
    if(fits) place(name,i+.5,j+.5,yaw,undefined,size);
  }
  for(const [name,i,j,yaw] of markers) {
    if(area.blocked[j]?.[i]!==false || taken.has(j*area.width+i) || ['wood','path','stonefloor'].includes(area.colors[j][i])) continue;
    place(name,i+.5,j+.5,yaw,undefined,name==='shrine'?1.06:1);
  }
  for(const [x,j] of [[34,31],[129.5,22]]) {
    const r=x===34?1.5:2;
    if([-1,1].every(s=>area.tiles[j]?.[Math.floor(x+s*r)]==='#'))
      place(x===34?'arch':'sanctuary',x,j+.5);
  }
  // Ivy hangs from the actual tops of irregular stone courses.
  const tops=new Map();
  for(const o of statics) {
    const i=Math.floor(o.x),j=Math.floor(o.z);
    if(area.tiles[j]?.[i]!=='#' || !area.blocked[j][i] || !Array.isArray(o.scale) || (i+j)%3===0) continue;
    const y=o.y+library.size(o.detail||o.model)[1]*o.scale[1],key=j*area.width+i;
    if(y>.43 && y>(tops.get(key)?.y||0)) tops.set(key,{x:o.x,z:o.z,y});
  }
  for(const {x,y,z} of tops.values()) place('vine',x,z,0,y-.085,.86);
  for(const [x,j] of [[65,57],[78,14]]) {
    if(![-1,0,1].every(i=>area.blocked[j]?.[x+i] && area.colors[j][x+i].startsWith('water'))) continue;
    place('shelf',x+.5,j,0,-.38);
    for(let i=-1;i<=1;i++) emitters.push({type:'cascade',x:x+i+.5,y:[.74,.46,.99][i+1],z:j-.06});
  }
}
