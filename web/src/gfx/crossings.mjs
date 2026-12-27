// Extra geometry for the drowned marches and the giants' table. Only the
// renderer owns these meshes. Keep the map, interaction points and lights.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';
const {sin,cos,PI}=Math,T=2*PI;
const W=CLS.WOOD,M=CLS.METAL,L=CLS.FOLIAGE,G=CLS.GRASS,S=CLS.STONE,C=CLS.CLOTH,E=CLS.EMISSIVE;
const bark=[91,55,36],cedar=[156,95,49],reed=[199,158,86],bronze=[180,105,44],
  gold=[251,184,67],ink=[43,45,74],blue=[53,95,194],milk=[251,239,211],
  tea=[96,42,20],butter=[242,198,112],wine=[136,25,48],red=[252,46,70],leaf=[74,157,76];
const tint=(c,q)=>c.map(v=>Math.min(255,Math.round(v*q)));
const drum=(g,y,h,r,s,c,k=S,n=20)=>g.limb([0,y,0],[0,y+h,0],r,s,c,k,n);
function tube(g,p,n,r,c,k=W) {
  for(let j=0;j<n;j++)g.limb(p(j/n),p((j+1)/n),r,r,c,k,5);
}
function boughs(g) {
  // Overlay the original canopy so the sun, ground shadow, wind and
  // anti-occlusion still see the same tree. Arch roots below the tide.
  for(let j=0;j<8;j++) {
    const a=j*T/8,x=cos(a),z=sin(a),d=1.45+.47*sin(11*j);
    const toe=[d*x,-.39,d*z],knee=[.88*x,.38+.23*cos(j),.88*z];
    g.limb([0,1.11,0],knee,.29,.153,bark,W,6);
    g.limb(knee,toe,.17,.043,cedar,W,5);
    g.limb(knee,[toe[0]+.48*z,-.19,toe[2]-.41*x],.12,.023,bark,W,4);
    const end=[1.54*x,3.23+.47*sin(j*3.68),1.37*z];
    g.limb([0,1.63,0],[.77*x,3.02,.72*z],.18,.096,bark,W);
    g.limb([.77*x,3.02,.72*z],end,.112,.044,cedar,W);
    for(let i=0;i<8;i++) {
      const f=i+j*8,b=a+.74*(i/8-.43),r=1.77+.38*sin(f*4);
      const h=end[1]+.24*cos(i*5.94+j),len=2.04+.72*sin(13*f)+.34*cos(j);
      const stem=(t,s=0)=>[(r+.28*sin(t*3.2))*cos(b)+s+.12*t*t,h-len*t,
        (r+.39*sin(t*2.6))*sin(b)+.23*t+.32*s];
      const c=tint([148,206,76],.99+.21*cos(i*3+j)+.14*sin(j*8));
      g.tri(end,stem(0,-.28),stem(.48,.25),c,L);
      for(let k=0;k<4;k++) {
        const t=k/4,w=.139-.071*t;
        g.quad(stem(t,-w),stem(t,w),stem(t+.25,w*.67),stem(t+.25,-w*.67),tint(c,1.22-.53*t),L);
        g.tri(stem(t),stem(t+.11),stem(t+.25,(k%2?1:-1)*.21),tint(c,1.29),G);
      }
    }
  }
}
function lily(g) {
  for(let i=0;i<5;i++) {
    const x=.54*sin(i*3.4),z=.54*cos(i*2.3),r=.30+.095*cos(i),y=.02*i;
    const p=a=>[x+r*cos(a+i),y+.018*sin(3*a),z+r*sin(a+i)];
    for(let k=0;k<10;k++)g.tri([x,y+.026,z],p(.58*k),p(.58*(k+1)),tint(leaf,.78+.26*sin(i+k)),L);
  }
  for(let i=0;i<10;i++){
    const p=(a,r,h)=>[r*cos(a),h,.51+r*sin(a)],a=T*i/10;
    g.quad(p(a,.02,.04),p(a-.56,.15,.14),p(a,.29,.29),p(a+.56,.15,.14),i%2?[254,158,184]:milk,C);
  }
  g.limb([0,.08,.51],[0,.26,.51],.095,.12,gold,CLS.FLOWER);
}
function beacon(g) {
  // Weathered timber piling bound with iron rings, brass collar and warm hooded lantern.
  g.limb([0,-.4,0],[0,1.46,0],.18,.14,bark,W,7);
  for(let j=0;j<4;j++)drum(g,.72+j*.10,.076,.20,.20,j%2?reed:ink,j%2?W:M,8);
  drum(g,1.31,.15,.27,.42,bronze,M,8);
  drum(g,1.46,.70,.29,.25,[255,196,82],E,6);
  for(let i=0;i<4;i++) {
    const x=.25*sin(i*PI/2+.78),z=.25*cos(i*PI/2+.78);
    g.limb([x,1.42,z],[x,2.18,z],.038,.038,ink,M,4);
  }
  drum(g,2.14,.40,.46,.08,ink,M,6);
  drum(g,2.52,.18,.11,.02,gold,M,6);
}
function porcelain(g) {
  drum(g,0,.24,2.19,2.68,milk);
  drum(g,.24,.091,2.69,2.68,blue);
  drum(g,.331,.041,2.57,2.52,milk);
  drum(g,.36,.25,1.23,1.02,blue);
  drum(g,.61,1.19,1.06,1.75,milk);
  drum(g,1.8,.14,1.75,1.81,blue);
  drum(g,1.94,1.29,1.81,1.99,milk);
  drum(g,3.23,.115,2,2,gold,M);
  drum(g,3.345,.044,1.91,1.91,milk);
  drum(g,3.39,.02,1.76,1.76,tea,W);
  tube(g,t=>[1.63+1.37*sin(t*PI),2.24+.82*cos(t*PI)+.29*sin(t*PI),0],15,.17,milk,S);
  for(let j=0;j<14;j++) {
    const a=j*T/14;
    const p=(s,y)=>[(1.87+.14*y)*cos(a+s),2.04+y,(1.87+.14*y)*sin(a+s)];
    g.quad(p(0,.02),p(-.16,.57),p(0,1.09),p(.16,.57),j%2?blue:ink,S);
    g.quad(p(0,.24),p(-.06,.57),p(0,.83),p(.06,.57),gold,M);
  }
  for(let j=0;j<2;j++)tube(g,t=>[1.38*cos(.44+1.11*t+j*3.4),3.43,1.38*sin(.44+1.11*t+j*3.4)],8,.046,butter,W);
}
function cake(g) {
  drum(g,.01,.23,2.23,2.66,milk);
  drum(g,.23,.082,2.68,2.68,gold,M);
  for(let j=0;j<3;j++) {
    const r=2.19-j*.55,y=.32+j*.96;
    drum(g,y,.38,r,r,[204,118,54],W);
    drum(g,y+.38,.137,r+.022,r+.02,wine,C);
    drum(g,y+.517,.263,r,r,butter,W);
    drum(g,y+.78,.18,r+.07,r+.04,milk,C);
    const count=18-4*j;
    for(let i=0;i<count;i++) {
      const a=i*T/count,x=r*cos(a),z=r*sin(a),d=.26+.21*sin(7*i);
      g.limb([x,y+.84,z],[x,y+.76-d,z],.156,.061,milk,C,5);
      if(i%2===0) {
        const p=[x*.91,y+.95,z*.91];
        g.limb(p,[p[0],y+1.26,p[2]],.21,.058,red,C,7);
        g.tri([p[0]-.13,y+1.19,p[2]],[p[0]+.12,y+1.19,p[2]],[p[0]+.25,y+1.39,p[2]+.11],leaf,L);
      }
    }
  }
  drum(g,3.2,.31,.24,.51,wine,C,12);
  drum(g,3.51,.43,.51,.24,red,C,12);
  tube(g,t=>[t*t*.49,3.91+t*.74,0],4,.049,leaf,L);
  g.tri([.11,4.19,0],[-.47,4.66,.1],[-.32,4.23,.32],leaf,L);
}
function candle(g) {
  drum(g,0,.21,1.33,1.23,bronze,M);
  drum(g,.21,.31,1.14,.59,gold,M);
  drum(g,.52,.24,.65,1.05,bronze,M);
  drum(g,.76,.081,1.08,1.08,gold,M);
  drum(g,.841,2.73,.84,.8,[236,190,128],C);
  drum(g,3.57,.19,.82,.91,milk,C);
  drum(g,3.76,.04,.67,.57,butter,C);
  for(let i=0;i<16;i++) {
    const a=i*T/16,x=.81*cos(a),z=.81*sin(a),y=2.69+.71*cos(i*4.92);
    g.limb([x,3.67,z],[x,y,z],.155,.078,milk,C);
    g.limb([x,y+.014,z],[x,y-.074,z],.079,.04,milk,C);
  }
  drum(g,3.8,.48,.064,.045,ink,W,6);
}
function fire(g) {
  g.limb([0,0,0],[.034,.39,0],.158,.37,[255,129,25],E,9);
  g.limb([.034,.39,0],[.23,1.32,0],.37,.012,[255,202,55],E,9);
  g.limb([0,.11,.28],[.11,.96,.21],.161,.006,[255,255,185],E,7);
}
function loaf(g) {
  const p=(i,j)=>{
    const a=i*PI/12,b=j*T/12;
    return [1.55*cos(a),.59+.76*sin(a)*cos(b),.93*sin(a)*sin(b)];
  };
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)
    g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tint([213,117,42],.94+.16*sin(i*6.91+j*2)),W);
  for(const u of [-.83,0,.83])tube(g,t=>{
    const x=u+.5*(t-.5),z=.61*cos(.27+t*2.59);
    return [x,.59+.76*Math.sqrt(Math.max(0,1-(x/1.55)**2-(z/.93)**2)),z];
  },6,.102,butter,W);
}
const builds={boughs,lily,beacon,porcelain,cake,candle,fire,loaf};
export const crossingModels=()=>Object.fromEntries(Object.entries(builds).map(([k,f])=>['ford:'+k,sculpture(f)]));
export function crossingScene(base,area,ground,lib,entities=[]) {
  const fen=area?.id==='fen.wild';
  if((!fen && area?.id!=='feast.wild') || !base || base.horizon || area.overview || area.plain ||
    !area.blocked || !area.flora || !area.colors || !lib?.models) return base;
  const taken=new Set([...area.entities,...entities].map(o=>o.y*area.width+o.x));
  const available=(x,z)=>area.blocked[z]?.[x] && !taken.has(z*area.width+x);
  const additions=[],retired=new Set(),lights=[...(base.lights||[])];
  const put=(k,x,y,z,scale,yaw=0,extra={})=>{
    const model='ford:'+k;
    if(!lib.models.has(model)) lib.models.set(model,sculpture(builds[k]));
    additions.push({model,x,y,z,scale,yaw,radius:8,...extra});
  };
  const water=(x,z)=>area.colors[z]?.[x]==='water';
  const rows=new Map();
  if(!fen) for(const o of base.statics) {
    const j=Math.floor(o.z);
    if(!rows.has(j))rows.set(j,[]);
    rows.get(j).push(o);
  }
  for(const f of area.flora) {
    if(fen?f.kind!=='willow':f.kind!=='monument')continue;
    const {model,x,z,key,wide}=f,i=Math.floor(x),j=Math.floor(z);
    if(!available(i,j)||f.cells?.some(([a,b])=>taken.has(b*area.width+a)))continue;
    const y=ground.heightAt(x,z);
    if(fen) {
      const near=f.cells.some(([a,b])=>[1,-1,2,-2].some(d=>water(a+d,b)||water(a,b+d)));
      if(near || key%4===0)put('boughs',x,y,z,.87+.09*sin(key),key,{sway:.105,plant:2});
      continue;
    }
    // Remove the procedural primitives only at the source's own offsets.
    const retire=(re,rx=.005,rz=.005,dx=0,dz=0,filter=()=>true)=>{
      for(let row=Math.floor(z+dz-rz);row<=Math.floor(z+dz+rz);row++)
        for(const o of rows.get(row)||[]) if(Math.abs(o.x-x-dx)<=rx && Math.abs(o.z-z-dz)<=rz && re.test(o.model) && filter(o)) retired.add(o);
    };
    if(model==='cup') {
      retire(/^(cap|pillar|disc)$/);
      retire(/^block$/,.005,.005,0,wide*.42);
      for(const d of [.52,.62])retire(/^block$/,.005,.005,wide*d);
      put('porcelain',x,y,z,wide/4.8,.19*sin(key));
    } else if(model==='cake') {
      retire(/^pillar$/);
      retire(/^rockC$/,wide*.45,wide*.46,0,0,o=>o.cls===CLS.SNOW||o.cls===CLS.CRYSTAL);
      put('cake',x,y,z,wide/5,.14*sin(key));
    } else if(model==='candle') {
      retire(/^(cap|pillar|flame)$/);
      retire(/^rockC$/,wide*.47,wide*.47,0,0,o=>o.cls===CLS.SNOW);
      const size=wide/1.8;
      put('candle',x,y,z,size);
      put('fire',x,y+3.92*size,z,size,0,{sway:.104,plant:3});
      const idx=lights.findIndex(l=>l.x===x&&l.z===z&&Math.abs(l.y-y-f.tall*.9)<.15);
      const source={x,y:y+4.34*size,z,radius:5.8*size,color:[2.38,1.05,.27],flicker:.17};
      if(idx===-1)lights.push(source);else lights[idx]=source;
    } else if(model==='rockA'&&f.paint==='wheat') {
      retire(/^rockA$/);
      put('loaf',x,y,z,wide/3.2,.42*sin(key));
    }
  }
  if(fen) for(let j=1;j<area.height-1;j++)for(let i=1;i<area.width-1;i++) {
    if(!water(i,j)||!available(i,j)) continue;
    const x=i+.5,z=j+.5;
    if((i*23+j*37)%9===0 && (!water(i+1,j)||!water(i-1,j)||!water(i,j+1)||!water(i,j-1)))
      put('lily',x,-.355,z,.84+.17*sin(i+j),i+j);
    // Real bridge corners only, with the channel itself left clear.
    const wood=(a,b)=>area.colors[b]?.[a]==='wood';
    if([1,-1].some(d=>wood(i,j+d)&&wood(i-d,j+d)&&!wood(i+d,j+d)&&wood(i,j+2*d))) {
      put('beacon',x,-.31,z,.94);
      lights.push({x,y:1.34,z,color:[1.76,.88,.26],radius:4.37,flicker:.093});
    }
  }
  return {...base,statics:base.statics.filter(o=>!retired.has(o)).concat(additions),lights,horizon:{zone:fen?17:18}};
}
