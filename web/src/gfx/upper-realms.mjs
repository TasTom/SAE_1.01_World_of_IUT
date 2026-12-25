// Large, sparse accents. All coordinates are original map positions; none
// become collision, interaction or navigation data.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const {sin,cos,PI}=Math, tau=2*PI;
const W=CLS.WOOD,S=CLS.STONE,F=CLS.FOLIAGE,E=CLS.EMISSIVE,C=CLS.CRYSTAL;
const soil=[91,52,41],bark=[151,91,47],leaf=[89,153,57],lime=[161,194,69],
  rock=[115,122,162],pale=[192,187,174],basalt=[56,39,49],fire=[255,96,19],
  lilac=[178,94,239],aqua=[75,237,220],brass=[211,149,59];
const tone=(c,f)=>c.map(n=>Math.round(Math.min(255,n*f)));
function pole(g,x,z,y,h,a,b,c,k,n=7) {
  g.limb([x,y,z],[x,y+h,z],a,b,c,k,n);
}
function frond(g,p,a,r,c=leaf) {
  const [x,y,z]=p,d=[x+r*cos(a),y+r*.31,z+r*sin(a)];
  const edge=s=>[x+r*(cos(a)*.42+s*.29*sin(a)),y+.34*r,z+r*(sin(a)*.42-s*.29*cos(a))];
  g.tri(p,edge(1),d,c,F);g.tri(p,d,edge(-1),tone(c,1.22),F);
}
function crown(g,x,y,z,r,j) {
  const p=(i,h)=>{
    const a=tau*i/9,d=r*(1+.14*sin(3*a+j))*(1-.32*h);
    return [x+cos(a)*d,y+h*.53*r+.16*cos(4*a+j),z+sin(a)*d*.82];
  };
  for(let i=0;i<9;i++) {
    const c=tone(leaf,.77+.29*cos(i*4+j));
    g.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),c,F);
    g.tri(p(i,1),p(i+1,1),[x,y+.83*r,z],tone(c,1.39),F);
    g.tri(p(i,0),p(i+1,0),[x,y-.39*r,z],tone(c,.65),F);
    for(let s=0;s<3;s++) frond(g,p(i,s%2),i*tau/9+.62*(s-1),.48+.22*cos(i+j*s),s===1?lime:c);
  }
}
function giant(g) {
  const mid=y=>[.24*sin(y*1.29),y,.14*cos(y)];
  for(let j=0;j<5;j++) g.limb(mid(j*.85-.1),mid((j+1)*.85),.93-.091*j,.83-.087*j,soil,W,9);
  for(let j=0;j<11;j++) {
    const a=tau*j/11,axis=(r,y,t=0)=>[r*cos(a+t)+mid(y)[0],y,r*sin(a+t)+mid(y)[2]];
    const root=axis(1.55,.42,.21),toe=axis(2.17+.39*sin(4*j),-.1,.46);
    g.limb(toe,root,.047,.23,soil,W);
    g.limb(root,axis(.8,1.68),.27,.2,bark,W);
    g.limb(axis(.8,1.66),axis(.53,3.71,-.46),.22,.085,tone(bark,.8+.23*sin(j)),W);
    for(let i=0;i<4;i++) frond(g,root,a+.94*i,.38+.22*cos(i*3+j),i%2?leaf:lime);
  }
  for(let i=0;i<7;i++) {
    const a=tau*i/7,x=cos(a),z=sin(a),h=3.47+.49*sin(4*i);
    const elbow=[x*1.26,h-.63,z*1.12],tip=[x*2.24,h,z*1.77];
    g.limb(mid(h-1.4),elbow,.36,.245,bark,W,7);
    g.limb(elbow,tip,.27,.102,soil,W);
    crown(g,...tip,1.15+.12*cos(i),i);
    if(i%2===0 || i===3) for(let j=-1;j<=1;j++) {
      const line=t=>[tip[0]+j*.36+.15*sin(t*4+i),h-t*(2.04+.73*sin(i*3+j)),tip[2]+.13*cos(j*3+t*6)];
      for(let n=0;n<5;n++) {
        g.limb(line(n/5),line((n+1)/5),.04,.035,[91,132,52],W,4);
        frond(g,line((n+1)/5),i+n*3,.3,n%2?leaf:lime);
      }
    }
  }
  crown(g,.15,4.04,-.21,1.44,9);
}
function archRoot(g) {
  for(const s of [-1,1]) {
    const p=t=>[s*(2.41-2.41*t),2.67*(1-(1-t)**3)-.16,.3*sin(t*6+s)];
    for(let i=0;i<7;i++) {
      const a=p(i/7),b=p((i+1)/7);
      g.limb(a,b,.39-.021*i,.38-.021*i,i%2?soil:bark,W);
      for(let j=0;j<5;j++) frond(g,[a[0],a[1]+.29,a[2]],j*2+.4,.54,j%2?lime:leaf);
      if(i>=3) g.limb(a,[a[0]+s*.19,a[1]-.44-.5*sin(i)**2,a[2]],.055,.017,bark,W,5);
    }
  }
}
function vent(g) {
  for(let i=0;i<8;i++) {
    const a=tau*i/8,x=cos(a),z=sin(a),h=1.49+.71*cos(3*a)-.59*z;
    const r=.91+.12*sin(2*a);
    g.limb([1.32*x,-.21,1.32*z],[r*x,h,r*z],.68,.45,tone(basalt,.93+.24*sin(5*a)),S,6);
    pole(g,r*x,r*z,h-.037,.094,.42,.4,[151,65,32],S,6);
    const point=t=>[x*(r+.39+.71*t)+.07*sin(t*11),h*(1-t),z*(r+.39+.66*t)];
    if(i%3!==1) for(let n=0;n<5;n++) g.limb(point(n/5),point((n+1)/5),.049,.056,fire,E,4);
  }
  pole(g,0,0,-.17,1.44,1.09,.77,[164,49,13],S);
  pole(g,0,0,1.23,.12,.76,.71,fire,E);
  pole(g,0,0,1.34,.064,.44,.38,[255,192,49],E);
}
function needles(g) {
  for(let i=0;i<8;i++) {
    const a=i*2.4,x=cos(a)*.88,z=sin(a)*.62,h=.48+2.7*(.5+.5*sin(i*5.34));
    const top=[x+.23*h,h,z];
    g.limb([x,-.28,z],top,.52,.38,basalt,S,6);
    pole(g,top[0],z,h-.03,.09,.38,.34,[143,75,63],S,6);
    if(i%2) g.limb([x,.06,z+.43],[x+.21*h,h*.77,z+.37],.069,.015,fire,E,4);
  }
}
function shelf(g) {
  for(let i=0;i<10;i++) {
    const a=tau*i/10,x=cos(a)*1.29,z=sin(a)*.82,h=1.16+.62*sin(i*4.22);
    g.limb([x*.76,3-h,z*.8],[x,3,z],.04,.68,tone(rock,.61+.21*cos(i)),S,5);
    pole(g,x,z,2.86,.19,.73,.71,i%3?rock:pale,S,5);
    if(i%2) for(let j=0;j<4;j++) frond(g,[x,3.09,z],a+j,.42,[81,155,141]);
  }
  g.box(0,3.04,0,3.17,.21,1.91,pale,S);
  for(let i=-3;i<=3;i++) g.box(i*.48,3.16,-.23,.44,.12,1.43,rock,S);
}
function arcade(g) {
  shelf(g);
  for(const s of [-1,1]) {
    const x=s*1.13;
    g.box(x,3.3,-.28,.78,.28,.79,rock,S);
    pole(g,x,-.28,3.4,1.03,.28,.23,pale,S,8);
    for(const h of [3.49,4.35]) pole(g,x,-.28,h,.082,.33,.33,brass,CLS.METAL);
    g.box(x,4.52,-.28,.67,.21,.7,rock,S);
    for(let i=0;i<4;i++) {
      const p=t=>[s*1.12*cos(t*1.44),4.61+.62*sin(t*1.44),-.28];
      g.limb(p(i/4),p((i+1)/4),.202,.19,pale,S,6);
    }
  }
  g.box(0,5.15,-.28,.35,.43,.56,brass,CLS.METAL);
  g.limb([0,3.65,-.21],[0,4.25,-.21],.011,.24,aqua,C);
  g.limb([0,4.25,-.21],[0,4.73,-.21],.24,.011,aqua,C);
}
function fall(g) {
  const p=(i,j)=>[(i/9-.5)*(1.04+.32*j)+.03*sin(7*j+i),3.22-3.36*j,1.42+.44*j+.07*sin(i)];
  for(let i=0;i<9;i++) for(let j=0;j<7;j++) {
    if(i===7 && j>3) continue;
    g.quad(p(i,j/7),p(i+1,j/7),p(i+1,(j+1)/7),p(i,(j+1)/7),tone([82,173,204],.9+.24*cos(8*i)),CLS.WATER);
  }
  g.box(0,3.15,.9,1.04,.134,1.16,[81,165,196],CLS.WATER);
}
function broken(g) {
  shelf(g);
  for(let i=0;i<4;i++) {
    const x=-1.21+.81*i,h=[1.64,.55,.33,1.13][i];
    pole(g,x,-.24,3.18,h,.29,.23,pale,S,7);
    g.box(x,3.21+h,-.24,.56,.12,.59,rock,S);
  }
}
function bloom(g,blue=false) {
  const glow=blue?aqua:[244,117,203],cap=blue?[48,132,175]:[133,54,165];
  const stalk=t=>[.4*sin(t*4.1),3.45*t,.15*sin(5*t)];
  for(let j=0;j<7;j++) g.limb(stalk(j/7),stalk((j+1)/7),.51-.26*j/7,.51-.26*(j+1)/7,tone([144,139,184],.75+j*.069),C,9);
  const p=(i,t)=>{
    const a=tau*i/20,r=1.91*(.97+.046*sin(5*a)+.053*cos(3*a))*t;
    return [-.31+r*cos(a),3.05+1.07*(1-t*t)+.14*sin(4*a)*t,.86*r*sin(a)];
  };
  for(let i=0;i<20;i++) {
    const a=tau*i/20,b=p(i,1),q=p(i+1,1);
    g.tri(stalk(.69),b,q,tone(glow,.71+.16*sin(i)),C);
    g.limb(stalk(.77),b,.07,.025,glow,E,4);
    for(let j=0;j<4;j++) g.quad(p(i,j/4),p(i+1,j/4),p(i+1,(j+1)/4),p(i,(j+1)/4),tone(cap,1.21-.12*j+.14*sin(i*3)),C);
    g.limb(b,q,.053,.05,glow,E,4);
    const [x,y,z]=p(i,.29+.49*(.5+.5*sin(i*17)));
    pole(g,x,z,y-.026,.078,.132,.084,i%3?glow:[255,223,144],E,6);
    if(i%2===0) {
      const tip=[b[0]+.13*cos(a),b[1]-.51-.69*sin(i*7)**2,b[2]];
      g.limb(b,tip,.021,.013,lilac,C,4);
      g.limb(tip,[tip[0],tip[1]-.21,tip[2]],.087,.019,glow,E,5);
    }
  }
}
function garden(g) {
  for(let i=0;i<12;i++) {
    const a=i*2.4,x=.47*cos(a),z=.42*sin(a),h=.69+1.05*(.5+.5*sin(i*8));
    const c=i%3?lilac:aqua,b=[x*1.64,h,z*1.58];
    g.limb([x*.49,-.06,z*.52],b,.114,.203,tone(c,.74),C,5);
    g.limb(b,[x*2,h+.37,z*1.93],.206,.008,c,C,5);
    if(i%3===0) g.limb([x,0,z],b,.034,.019,aqua,E,4);
    frond(g,[x,.16,z],a,.7,blueLeaf);
  }
}
const blueLeaf=[47,141,137];
const models={giant,archRoot,vent,needles,arcade,fall,broken,bloom,azure:g=>bloom(g,true),garden};
export const upperModels=()=>Object.fromEntries(Object.entries(models).map(([k,f])=>['upper:'+k,sculpture(f)]));
const ids=['wild.wild','ash.wild','veil.wild','spore.wild'];
export function upperScene(base,area,ground,lib,entities=[]) {
  const slot=ids.indexOf(area?.id);
  if(slot<0 || !base || base.horizon || !lib?.models || !area.colors || !area.blocked || area.plain || area.overview) return base;
  const lights=[...(base.lights||[])],emitters=[...(base.emitters||[])],added=[],retire=new Set();
  const reserved=new Set([...area.entities,...entities].map(e=>e.y*area.width+e.x));
  const add=(key,x,z,scale=1,yaw=0)=>{
    const i=Math.floor(x),j=Math.floor(z),id=j*area.width+i;
    if(!area.blocked[j]?.[i] || reserved.has(id)) return;
    const c=area.colors[j][i];
    if(slot===1?c!=='lava':slot===2?c!=='water':c==='water') return;
    const model='upper:'+key, y=slot===1?-.32:slot===2?0:ground.heightAt(x,z);
    if(!lib.models.has(model)) lib.models.set(model,sculpture(models[key]));
    const sway=key==='giant'?.106:['bloom','azure'].includes(key)?.056:0;
    added.push({model,x,y,z,scale,yaw,radius:7,sway,plant:sway?2:0});
    const light=(height,radius,color,d=0)=>lights.push({x,y:y+height*scale,z:z+d,radius,color});
    if(key==='giant' || key==='bloom' || key==='azure') {
      for(const o of base.statics) if(Math.abs(o.x-x)<1.18 && Math.abs(o.z-z)<1.14 &&
        (key==='giant'?/^(ancient|oak)/.test(o.model):['pillar','veilCap','lanternCap'].includes(o.model))) retire.add(o);
    }
    if(key==='vent') {
      light(1.99,5.26,[2.12,.49,.062],.63);
      emitters.push({type:'ember',x,y:y+1.5*scale,z},{type:'smoke',x,y:y+1.62*scale,z});
    }
    if(key==='arcade') light(4.18,4.85,[.27,1.21,1.72]);
    if(key==='fall') emitters.push({type:'cascade',x,y:3.21*scale,z:z+1.43*scale});
    if(key==='bloom' || key==='azure') light(2.08,4.9,key==='bloom'?[1.31,.33,1.17]:[.13,1.29,1.44],.71);
    if(key==='garden') light(.94,2.94,[.33,.65,1.34]);
  };
  const free=(x,z,r)=>!added.some(o=>Math.hypot(o.x-x,o.z-z)<r);
  if(slot===0) {
    for(const [x,z] of [[23,86],[43,101],[140,92],[35,36],[53,56],[37,65],[35,15]]) add('giant',x+.41,z+.34,1.19,.28*cos(x));
    for(const [x,z] of [[30,36],[57,56],[45,100],[137,92]]) add('archRoot',x+.5,z+.32,.91);
    for(const p of area.flora||[]) if(p.kind==='ancient' && p.key%5===0 && free(p.x,p.z,7)) add('giant',p.x,p.z,.89+.062*(p.key%6),p.key);
  } else if(slot===1) {
    for(const [x,z] of [[110,54],[77,84],[112,82],[95,43],[137,71],[146,23]]) add('vent',x+.5,z+.5,1.08);
    for(const [x,z] of [[116,53],[72,84],[117,82],[89,42],[140,72]]) add('needles',x+.5,z+.5,1.04,x);
    for(let z=5;z<area.height-3;z+=4) for(let x=4+z%9;x<area.width-4;x+=7) {
      if(area.colors[z][x]!=='lava' || !free(x,z,9) || area.colors[z+1][x]!=='lava') continue;
      add((x+z)%5?'needles':'vent',x+.5,z+.5,.71+.07*(x%4),z);
    }
  } else if(slot===2) {
    for(const [x,z] of [[70,62],[50,79],[45,6],[15,12],[144,74],[153,25],[33,32]]) {
      add('arcade',x+.5,z+.5);add('fall',x+.5,z+.5);
    }
    for(const [x,z] of [[76,60],[44,77],[51,5],[22,10],[137,73],[148,24],[38,32]]) add('broken',x+.5,z+.5,.72,.36);
  } else {
    for(const [x,z,key] of [[161,23,'bloom'],[23,86,'azure'],[98,14,'azure'],[43,69,'bloom'],[57,29,'azure'],[81,29,'bloom']])
      add(key,x+.47,z+.39,1.12);
    for(const [x,z] of [[159,21],[22,84],[102,13],[60,29],[76,30],[44,68]]) add('garden',x+.5,z+.5,1.13);
    for(const p of area.flora||[]) if(p.kind==='toadstools' && p.key%3===0 && free(p.x,p.z,5.5))
      add(['bloom','azure','garden'][(p.key/3)%3],p.x,p.z,.79+.065*(p.key%5),p.key);
  }
  if(!added.length) return base;
  return {...base,statics:base.statics.filter(o=>!retire.has(o)).concat(added),lights,emitters,horizon:{zone:slot+5}};
}
