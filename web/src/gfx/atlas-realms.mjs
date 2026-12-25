// The last atlas: dress existing monuments. All of these meshes are disposable
// scene data, including the letters that lift off the inkwells.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';
const {cos,sin,PI}=Math,T=2*PI;
const M=CLS.METAL,W=CLS.WOOD,C=CLS.CLOTH,E=CLS.EMISSIVE,S=CLS.STONE,K=CLS.CRYSTAL;
const oak=[130,76,50],honey=[195,125,56],rope=[231,181,121],brass=[243,175,69],black=[35,27,48],
  slate=[96,93,126],steel=[188,203,224],ivory=[255,233,181],lit=[255,192,77],
  rose=[225,55,88],pool=[53,197,195],lilac=[155,102,215],deep=[38,32,85];
const tones=[[223,63,82],[70,137,223],[136,180,77],[243,162,49]];
const tint=(c,s)=>c.map(x=>Math.min(255,Math.round(x*s)));
function post(g,y,h,r,b,c,k=W,n=12) {
  g.limb([0,y,0],[0,y+h,0],r,b,c,k,n);
}
function curve(g,p,n,r,b,c,k=W,sides=5) {
  const radius=t=>r+(b-r)*t;
  for(let j=0;j<n;j++) g.limb(p(j/n),p((j+1)/n),radius(j/n),radius((j+1)/n),c,k,sides);
}
function mast(g) {
  const pole=t=>[-.49*t,5.21*t-.13,.12*t];
  g.limb(pole(0),pole(1),.27,.15,oak,W,8);
  for(let j=0;j<7;j++) {
    const t=.06+j*.14;
    g.limb(pole(t),pole(t+.032),.296-.12*t,.296-.12*t,j%2?rope:black,j%2?W:M,8);
  }
  const spar=x=>[x-.34,4.21+x*.1,.19];
  g.limb(spar(-3.24),spar(3.14),.104,.118,oak,W);
  for(const s of [-1,1]) {
    g.limb(pole(.97),spar(s*2.69),.047,.044,rope,W,4);
    const line=t=>[s*(2.81+.91*t)-.34,4.21*(1-t)+.27*s*(1-t),.23+.59*t];
    curve(g,line,3,.058,.035,rope);
    for(let i=0;i<6;i++) {
      const r=i/7,a=line(r),b=line(r+.14);
      g.limb(a,[b[0]-s*.19,b[1],b[2]],.04,.037,rope,W,4);
    }
  }
  // Ragged strips share knots at the yard, but not their torn lower hems.
  for(let i=0;i<19;i++) {
    const u=(i-9)*.268,length=1.63+.52*cos(i*2.82)+.8*Math.abs(u)/2.5;
    const p=(s,t)=>[u+s*.134-.34+.26*t,4.17+.1*u-length*t,.21+.56*sin(t*2.66)+.07*cos(i)];
    for(let j=0;j<4;j++) {
      const c=i===2||i===16||j===2&&i>6&&i<12?[156,49,45]:i%3?ivory:rope;
      g.quad(p(-1,j/4),p(1,j/4),p(1,(j+1)/4),p(-1,(j+1)/4),c,C);
    }
    if(i%3) g.tri(p(-1,1),p(1,1),p(-.27,1.28),rope,C);
  }
  for(let i=0;i<4;i++) g.box(.61,.18+i*.19,.1,1.32-i*.13,.16,.81,woodTone(i));
}
const woodTone=i=>i%2?oak:honey;
function ribs(g) {
  for(let i=-1;i<=1;i++) {
    const side=t=>[i*1.21,.1+2.56*t,-.83+1.15*sin(1.43*t)];
    curve(g,side,5,.19,.125,oak,W);
  }
  for(let j=0;j<7;j++) {
    const y=.13+j*.35,z=-.97+1.15*sin(1.43*y/2.56);
    g.box(-.41,y,z,2.58+.34*sin(j*3),.307,.13,woodTone(j));
    if(j<5)g.box(1.33,y,z,.83,.298,.13,oak);
    for(const x of [-1.22,0,1.22]) g.box(x,y,z+.34,.084,.084,.055,brass,M);
  }
}
function fan(g,c) {
  const point=(i,t)=>[(i-3)*.76*t+.14*sin(6*t+i)*t,.04+(3.62-.46*Math.abs(i-3)+.27*sin(3*i))*t,.4*cos(i*3)*t+.46*sin(i+t*4)*t];
  for(let i=0;i<7;i++) {
    curve(g,t=>point(i,t),6,.26,.082,tint(c,.92+.21*sin(i*2)),S);
    for(let j=1;j<6;j++) {
      const a=point(i,j/6),s=j%2?1:-1,b=[a[0]+s*.37,a[1]+.16,a[2]+.27*sin(i*j)];
      g.limb(a,b,.118,.088,c,S);
      const tip=[b[0]+s*.18,b[1]+.54+.22*sin(i*j),b[2]+.23];
      g.limb(b,tip,.09,.065,tint(c,1.25),S);
      g.limb(tip,[tip[0],tip[1]+.136,tip[2]],.092,.071,tint(c,1.55),E,5);
    }
  }
  for(let j=0;j<11;j++) {
    const a=j*2.4;
    g.limb([cos(a),-.21,sin(a)],[.68*cos(a),.21+.38*sin(a)**2,.67*sin(a)],.37,.26,tint(c,.64+.29*sin(j)),S);
  }
}
function shell(g) {
  // Scalloped valves around a single nacre pearl.
  for(const lid of [0,1]) {
    const edge=(i,t)=>{
      const a=(i-14)*.078,r=t*(i%2?3.04:3.29),h=.36*sin(PI*t);
      return [.86*r*sin(a),.35+(lid?.84*r*cos(a)+h:.16*r-h),-1.04+(lid?.26*r*cos(a)-h:r*cos(a))];
    };
    for(let i=0;i<28;i++) for(let j=0;j<4;j++) {
      const c=j===3?[250,169,147]:i%2?[211,129,140]:[255,216,184];
      g.quad(edge(i,j/4),edge(i+1,j/4),edge(i+1,(j+1)/4),edge(i,(j+1)/4),c,S);
      if(i%2===0) g.limb(edge(i,j/4),edge(i,(j+1)/4),.047,.053,ivory,S,4);
    }
  }
  for(let i=0;i<7;i++) {
    const p=j=>[0,.94-.68*cos(j*PI/7),.52],r=j=>.71*sin(j*PI/7);
    g.limb(p(i),p(i+1),r(i),r(i+1),i<3?[117,185,218]:i<6?[186,252,235]:[255,255,241],i>4?E:K,12);
  }
}
// Clock face tilted towards the high camera, including hands and indices.
export const stoppedHands=[(4+10/60)*T/12,10*T/60];
function clock(g) {
  g.box(0,2.17,0,3.09,4.45,2.63,slate,S);
  for(let j=0;j<4;j++) g.box(0,.13+j*.21,0,3.88-.18*j,.206,3.34-.18*j,tint(slate,1.22-j*.13),S);
  for(const s of [-1,1]) {
    g.box(s*1.52,2.61,1.24,.35,3.93,.46,black,M);
    for(let j=0;j<6;j++) g.box(s*1.52,.94+j*.62,1.24,.44,.094,.57,brass,M);
    g.box(s*.95,1.21,1.35,.31,.69,.12,lit,E);
  }
  for(let i=0;i<5;i++) g.box(0,4.42+i*.165,-.51,3.95-.64*i,.19,3.01-.52*i,i===0?brass:deep,i===0?M:CLS.ROOF);
  const face=(x,y,d)=>[x,3.11+.8*y+.6*d,2.45-.6*y+.8*d];
  const at=(a,r,d)=>face(r*sin(a),r*cos(a),d);
  for(const [d,r,c,k] of [[-.29,1.89,black,M],[-.12,1.78,brass,M],[.02,1.6,black,M],[.09,1.49,ivory,E]]) {
    g.limb(face(0,0,d-.19),face(0,0,d),r,r,c,k,32);
  }
  for(let i=0;i<36;i++) {
    const a=i*T/36,major=i%3===0;
    g.limb(at(a,major?1.13:1.36,.114),at(a,1.45,.114),major?.074:.03,major?.092:.04,black,M,5);
    if(major) g.limb(at(a,1.7,.01),at(a,1.7,.13),.069,.067,ivory,M);
  }
  stoppedHands.forEach((a,i)=>g.limb(at(a,-.22,.18),at(a,i?1.29:.89,.18),.115,i?.047:.085,black,M));
  g.limb(face(0,0,.13),face(0,0,.29),.17,.153,honey,M);
  for(const s of [-1,1]) {
    const gear=(a,r,d)=>face(s*1.31+sin(a)*r,-1.44+cos(a)*r,d);
    g.limb(gear(0,0,-.65),gear(0,0,-.34),.56,.56,honey,M,14);
    g.limb(gear(0,0,-.34),gear(0,0,-.31),.36,.36,black,M,12);
    for(let j=0;j<12;j++) {
      const a=j*T/12;
      g.limb(gear(a,j%2?.46:0,-.31),gear(a,.68,-.31),.072,.098,brass,M,4);
    }
  }
}
function lantern(g) {
  post(g,0,.39,.47,.31,slate,S);
  post(g,.36,2.62,.136,.082,black,M);
  for(const s of [-1,1]) {
    curve(g,t=>[s*.79*sin(2.22*t),1.65+1.3*t+.31*sin(PI*t),0],6,.09,.061,black,M);
    const pt=y=>[s*.77,y,0];
    g.limb(pt(2.06),pt(2.67),.226,.34,lit,E);
    g.limb(pt(2.66),pt(2.98),.51,.064,black,M);
    g.limb(pt(1.86),pt(2.11),.08,.32,brass,M);
    for(let i=0;i<4;i++) g.limb([s*.77+.19*sin(i*PI/2),2.08,.19*cos(i*PI/2)],[s*.77+.34*sin(i*PI/2),2.67,.34*cos(i*PI/2)],.034,.041,black,M,4);
  }
  post(g,2.86,.56,.17,.016,brass,M);
}
function needle(g,c) {
  const eye=a=>[.37*sin(a)+.46,4.14+.93*cos(a),0];
  g.limb([-.46,-.18,0],[.46,3.21,0],.039,.207,steel,M,8);
  curve(g,t=>eye(T*t),18,.129,.129,steel,M);
  const thread=t=>[.52+2.81*sin(t*5.72),4.09-3.23*t+.61*sin(t*6.28),.14+1.13*sin(t*7.4)];
  curve(g,thread,29,.101,.075,c,C);
  curve(g,t=>[.44-.99*t,4.08-2.51*t,-.13-.9*sin(t*3)],10,.077,.062,tint(c,1.3),C);
  for(let i=0;i<5;i++) {
    const a=i*1.26;
    g.limb([-.46+.51*sin(a),.06,.51*cos(a)],[-.44+.87*sin(a),.13,.87*cos(a)],.069,.062,ivory,C);
  }
}
function spool(g,c) {
  post(g,0,.33,1.99,1.88,oak);
  post(g,.33,3.14,1.47,1.47,tint(c,.69),C);
  for(let i=0;i<14;i++) {
    const r=1.51+.063*sin(i*4);
    post(g,.34+i*.22,.205,r,r-.025,tint(c,.91+.24*cos(i)),C,16);
  }
  curve(g,t=>[1.56*sin(t*T*2),.39+3*t,1.56*cos(t*T*2)],52,.069,.069,tint(c,1.43),C,4);
  post(g,3.41,.37,1.95,1.93,honey,W,18);
  post(g,3.78,.08,1.88,1.78,rope,W,18);
  post(g,3.86,.053,.81,.81,oak);
  post(g,3.91,.03,.58,.58,black);
  curve(g,t=>[1.45+1.52*sin(5.2*t),1.28*(1-t)**2+.1,2.53*t],18,.108,.069,c,C);
}
function button(g) {
  post(g,0,.31,1.49,1.63,honey,M,20);
  post(g,.31,.36,1.63,1.54,rose,K,20);
  post(g,.66,.09,1.29,1.23,[170,40,59],W,18);
  for(let j=0;j<4;j++) {
    const x=j%2?.44:-.44,z=j>1?.44:-.44;
    g.limb([x,.71,z],[x,.77,z],.22,.22,black,M);
    if(j<2) curve(g,t=>[x*(1-2*t),.78+.211*sin(t*PI)+.096*j,z*(1-2*t)],8,.108,.116,ivory,C);
  }
}
function quill(g) {
  const p=t=>[-1.31+3.61*t*t,4.97*t,.21*sin(t*5)];
  g.limb(p(-.02),p(.26),.012,.22,brass,M);
  curve(g,p,16,.127,.037,ivory,S);
  for(const s of [-1,1]) for(let i=0;i<21;i++) {
    const t=.22+i*.035,h=sin((t-.22)*PI/.77),w=s*(1.03+.26*sin(i*3))*h;
    const edge=(u,k)=>[p(u)[0]+w*k,p(u)[1]+(.47-s*.42)*h*k,p(u)[2]-.19*k];
    const c=s>0?[134,154,232]:[205,217,255];
    g.quad(p(t),p(t+.036),edge(t+.036,.71),edge(t,.71),tint(c,.91+.17*sin(2*i)),C);
    if(i!==5 && i!==14) g.tri(edge(t,.68),edge(t+.036,.68),edge(t+.048,1.27),i%4?ivory:brass,C);
  }
  post(g,.012,.04,.88,.88,deep,K);
}
function pot(g) {
  post(g,.02,.38,1.42,1.71,brass,M);
  post(g,.39,1.54,1.71,1.87,deep,K,10);
  post(g,1.93,.73,1.86,.97,[92,86,166],K,10);
  post(g,2.62,.46,1.01,1.08,black,M);
  for(let j=0;j<3;j++) post(g,2.69+j*.16,.094,1.19,1.19,brass,M);
  post(g,3.12,.07,.97,.95,[37,24,64],K);
  for(let i=0;i<10;i++) {
    const a=T*i/10;
    g.limb([1.68*cos(a),.46,1.68*sin(a)],[1.89*cos(a),1.92,1.89*sin(a)],.053,.054,brass,M);
  }
  g.box(0,1.23,1.81,1.83,.98,.12,ivory,S);
  for(let j=0;j<4;j++) g.box(-.11,1+j*.158,1.91,1+.37*sin(j*4),.058,.037,deep,M);
  g.limb([.63,1,1.87],[.63,1,2.03],.27,.25,rose,W,9);
}
function parchment(g) {
  const p=(x,y,d=0)=>[x,y+.16*cos(x*1.76),.31*sin(x*2)+d-.35*y];
  for(let i=0;i<16;i++) {
    const x=i*.25-2;
    g.quad(p(x,0),p(x+.25,0),p(x+.25,2.85),p(x,2.85),i%4?ivory:[237,211,165],C);
    for(const y of [.1,2.82]) g.limb(p(x,y),p(x+.25,y),.148,.148,rope,W);
  }
  for(let j=0;j<6;j++) for(let i=0;i<8;i++) {
    const x=i*.39-1.62,y=.56+j*.34;
    if((j*3+i)%7===0) continue;
    g.limb(p(x,y,.052),p(x+.29,y,.052),.042,.047,j===5?rose:deep,W,4);
  }
  g.limb(p(1.19,.64,.03),p(1.19,.64,.25),.36,.34,rose,W,10);
}
// Physical strokes, not a change of font. Each character is a tiny 3x5 plate.
function glyph(g,bits) {
  for(let i=0;i<15;i++) if(bits[i]==='1') g.box((i%3-1)*.164,(2-Math.floor(i/3))*.177,(Math.floor(i/3)-2)*.068,.155,.171,.078,i%2?ivory:[131,198,255],E);
}
const builds={mast,ribs,shell,clock,lantern,button,quill,pot,parchment,
  A:g=>glyph(g,'010101111101101'),K:g=>glyph(g,'101101110101101'),V:g=>glyph(g,'101101101101010')};
for(const [i,c] of tones.entries()) {
  builds['spool'+i]=g=>spool(g,c);
  builds['needle'+i]=g=>needle(g,c);
}
for(const [k,c] of Object.entries({pink:rose,orange:[255,124,39],violet:lilac,teal:pool})) builds[k]=g=>fan(g,c);
export const atlasModels=()=>Object.fromEntries(Object.entries(builds).map(([k,f])=>['atlas:'+k,sculpture(f)]));
const ids=['reef.wild','hour.wild','quilt.wild','ink.wild'];
export function atlasScene(base,area,ground,lib,entities=[]) {
  const slot=ids.indexOf(area?.id);
  if(slot<0 || !base || base.horizon || !lib?.models || !area.flora || !area.blocked || area.plain || area.overview) return base;
  const taken=new Set([...area.entities,...entities].map(o=>o.y*area.width+o.x));
  const add=[],removed=new Set(),rows=new Map(),lights=[...(base.lights||[])];
  for(const o of base.statics) {
    const row=Math.floor(o.z);
    if(!rows.has(row)) rows.set(row,[]);
    rows.get(row).push(o);
  }
  for(const f of area.flora) {
    if(f.kind!=='monument') continue;
    const {model,x,z,paint,tall,wide,key}=f,i=Math.floor(x),j=Math.floor(z);
    if(!area.blocked[j]?.[i] || taken.has(j*area.width+i) || f.cells?.some(([a,b])=>taken.has(b*area.width+a))) continue;
    const y=ground.heightAt(x,z);
    const put=(name,scale=1,yaw=0,extra={})=>{
      const id='atlas:'+name;
      if(!lib.models.has(id)) lib.models.set(id,sculpture(builds[name]));
      add.push({model:id,x,y,z,scale,yaw,radius:7,...extra});
    };
    // A multi-part source can cross tile boundaries. Only replace its own
    // parts; adjacent buildings, ground scatter and quest items stay intact.
    const retire=(pattern,rx=.01,dz=0,rz=.01)=>{
      for(let row=Math.floor(z+dz-rz);row<=Math.floor(z+dz+rz);row++)
        for(const o of rows.get(row)||[]) if(Math.abs(o.x-x)<=rx && Math.abs(o.z-z-dz)<=rz && pattern.test(o.model)) removed.add(o);
    };
    if(slot===0) {
      if(model==='pillar' && paint==='wood') {
        retire(/^pillar$/);put('mast',1,.083*sin(key),{plant:3,sway:.158});
      } else if(model==='rib' && paint==='wood') {
        retire(/^rib$/);put('ribs',.98,f.turn===1?PI:0);
      } else if(model==='coral' && ['pink','orange','violet','teal'].includes(paint)) {
        retire(/^coral$/);put(paint,tall/3.8,.56*sin(key));
      } else if(model==='conch') {
        retire(/^conch$/);put('shell',1.02,.14*sin(key));
        lights.push({x,y:y+1.08,z:z+.72,radius:4.26,color:[.19,1.03,1.15]});
      }
    } else if(slot===1) {
      if(model==='clocktower') {
        retire(/^(pillar|block|crystal)$/);retire(/^block$/,.01,wide*.5);retire(/^block$/,wide*.4,wide*.56);
        put('clock',wide>4?1.03:.91,0,{z:z-(wide>4?1.42:1.1)});
      } else if(model==='lamp') {
        retire(/^(pillar|block|cap)$/);put('lantern',.97);
      }
    } else if(slot===2) {
      const tone=Math.max(0,['cloth1','cloth2','cloth3','cloth4'].indexOf(paint));
      if(model==='needle') {
        retire(/^(pillar|block)$/,tall*.1+.28);retire(/^block$/,tall*.1+1.42,.1);
        put('needle'+tone,tall>10?1.32:1.04,.18*sin(key),{plant:3,sway:.21});
      } else if(model==='spool') {
        retire(/^(pillar|disc)$/);put('spool'+tone,wide/4,.12*sin(key));
      } else if(model==='button') {
        retire(/^cap$/);
        for(const s of [-1,1])retire(/^rockC$/,wide*.13,wide*.12*s);
        put('button',wide/3.1,key);
      }
    } else if(model==='quill') {
      retire(/^crystal$/);retire(/^block$/,tall*.35);
      put('quill',tall>10?1.09:1,.21*sin(key),{sway:.095,z:z+(tall>10?.79:0)});
    } else if(model==='leaf') {
      retire(/^block$/,wide*.42);retire(/^block$/,wide*.1,.1);
      put('parchment',wide/4,.19*sin(key),{plant:3,sway:.088});
    } else if(model==='inkwell') {
      retire(/^(stoneA|pillar|disc)$/);retire(/^block$/,.01,wide*.42);
      const size=wide/4;
      put('pot',size);
      for(let n=0;n<3;n++) put('AKV'[n],1.15,0,{y:y+size*3.91,z:z+.32,letterPhase:n*T/3+key});
    }
  }
  if(!add.length) return base;
  return {...base,statics:base.statics.filter(o=>!removed.has(o)).concat(add),lights,horizon:{zone:13+slot}};
}

export function driftingLetter(o,t) {
  const a=o.letterPhase+t*.69;
  return {...o,x:o.x+2.14*sin(a),z:o.z+.85*cos(a),y:o.y+.68+.43*sin(a*2+t*.52),yaw:.21*cos(a)};
}
