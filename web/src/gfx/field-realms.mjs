// Stamped over existing scenery in the exploration cache. Never write to the
// map: in particular corn stays walkable, and reserved cells keep their prop.
import { sculpture, spray } from './clairval.mjs';
import { CLS } from './materials.mjs';
const {sin,cos,PI}=Math, tau=2*PI;
const W=CLS.WOOD,S=CLS.STONE,F=CLS.FOLIAGE,E=CLS.EMISSIVE,L=CLS.CLOTH;
const wood=[116,63,35],oak=[164,96,43],chalk=[233,207,165],slate=[103,111,143],
  dark=[47,32,43],cold=[87,251,219],bone=[234,215,174],gold=[255,189,61],
  flowers=[197,105,203],heath=[132,148,75];
const tint=(c,s)=>c.map(v=>Math.min(255,Math.round(v*s)));
function post(g,y,h,r,b,c,k=S,n=12) {
  g.limb([0,y,0],[0,y+h,0],r,b,c,k,n);
}
function strand(g,p,n,r,b,c,k=S,sides=6) {
  const w=t=>r+(b-r)*t;
  for(let j=0;j<n;j++) g.limb(p(j/n),p((j+1)/n),w(j/n),w((j+1)/n),c,k,sides);
}
function heathPatch(g) {
  for(let i=0;i<34;i++) {
    const a=i*2.4,x=cos(a)*(.75+.46*sin(1.3*i)),z=.69*sin(a),h=.4+.41*cos(i*3)**2;
    const p=[x+.32,h,z+.1*cos(i)];
    g.tri([x-.14,0,z],[x+.13,.01,z+.1],p,tint(heath,.86+.26*sin(i)),F);
    if(i%3) g.limb(p,[p[0]+.17,h+.24,p[2]],.091,.026,i%2?flowers:[240,167,214],CLS.FLOWER,4);
  }
}
function stone(g) {
  // Hewn slab with a bevel, a crooked crown and a spiral inlay.
  const ring=[[-.78,.31],[-.56,.59],[.59,.59],[.88,.31],[.77,-.39],[.46,-.6],[-.65,-.48],[-.88,-.19]];
  const corner=(i,j)=>{
    const [x,z]=ring[i%8],f=[1.17,1,.79,.57][j];
    return [x*f+j*.14,[ -.14,1.18,3.53,4.15][j]+(j===3?.44*x+.18*z:0),z*f];
  };
  for(let i=0;i<8;i++) {
    for(let j=0;j<3;j++) g.quad(corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),
      tint(slate,.74+.19*j+.13*sin(i*4)),S);
    g.tri(corner(i,3),corner(i+1,3),[.42,4.21,0],heath,S);
    const a=i*tau/8;
    g.limb([.91*cos(a),-.18,.68*sin(a)],[.82*cos(a),.27+.4*sin(i)**2,.57*sin(a)],.41,.23,tint(slate,.7+.22*sin(i)),S);
  }
  const mark=(y,r)=>[.14+.06*(y-1.18)+r,y,.615-.051*(y-1.18)];
  strand(g,t=>mark(2.86+(.41-.35*t)*sin(12*t),(.41-.35*t)*cos(12*t)),22,.064,.045,[157,241,223],E,4);
  for(let i=0;i<3;i++) for(const s of [-1,1])
    g.limb(mark(1.05+i*.39,0),mark(1.31+i*.39,s*.27),.064,.045,[198,220,191],S,4);
}
function tor(g) {
  for(let i=0;i<7;i++) {
    const x=(i-3)*.59,z=.51*cos(3*i),h=1.79+1.53*sin(i*2.81)**2+.27*z;
    const pt=y=>[x+.26*y,y,z];
    g.limb(pt(-.24),pt(h),.91,.49,tint(slate,.67+.27*sin(i*3)),S,6);
    g.limb(pt(h-.08),pt(h+.23),.53,.41,heath,F,6);
    for(let j=1;j<=3;j++) g.limb(pt(h*j*.23),pt(h*j*.23+.092),.93-j*.113,.91-j*.113,tint(slate,1.19),S,6);
  }
}
function mill(g) {
  post(g,-.16,3.68,1.69,1.17,chalk,S,16);
  for(let j=0;j<5;j++) post(g,j*.18,.15,1.78-.036*j,1.74-.036*j,tint(slate,1.11-.06*j),S,14);
  for(const [y,r] of [[1.87,1.52],[2.02,1.5],[3.26,1.33],[3.46,1.74]]) post(g,y,.13,r,r,wood,W,16);
  for(let i=0;i<14;i++) {
    const a=tau*i/14,pt=(r,y)=>[r*sin(a),y,r*cos(a)];
    g.limb(pt(1.51,1.89),pt(1.25,3.48),.063,.09,wood,W,5);
    if(i%2===0) g.limb(pt(1.47,2.32),pt(1.76,3.42),.081,.07,oak,W);
    if(i%3===1) {
      g.limb(pt(1.43,2.26),pt(1.33,2.97),.22,.21,wood,W,6);
      g.limb(pt(1.57,2.38),pt(1.46,2.88),.138,.126,gold,E,6);
    }
  }
  for(let j=0;j<6;j++) {
    const r=1.93-j*.293;
    post(g,3.57+j*.235,.275,r,r-.36,tint([173,65,35],1.15-.06*j),CLS.ROOF,14);
  }
  post(g,4.95,.39,.185,.06,gold,CLS.METAL);
  g.box(0,.87,1.61,1.16,1.82,.31,dark);
  for(let i=-2;i<=2;i++) g.box(i*.18,.81,1.79,.159,1.62,.1,i%2?wood:oak);
  for(const y of [.38,1.24]) g.box(0,y,1.88,.99,.108,.102,dark);
  for(let i=-1;i<=1;i++) g.box(0,.18-.067*i,2.13+i*.22,1.43,.17,.25,chalk,S);
  g.limb([0,3.31,1],[0,3.31,2.26],.31,.26,wood,W,10);
}
function vanes(g) {
  for(let i=0;i<4;i++) {
    const a=.59+i*PI*.5,pt=(r,w,z=.0)=>[cos(a)*r-sin(a)*w,sin(a)*r+cos(a)*w,z];
    g.limb(pt(0,0),pt(2.96,0),.103,.056,wood,W);
    g.limb(pt(.61,.53),pt(2.92,.76),.042,.034,oak,W,4);
    for(let j=0;j<8;j++) {
      const r=.65+j*.28,w=.49+j*.032;
      g.quad(pt(r,.05),pt(r+.26,.05),pt(r+.26,w,-.09),pt(r,w,-.09),j===6?[180,71,43]:[254,228,170],L);
      g.limb(pt(r,-.09,.021),pt(r,w+.09,.021),.032,.025,oak,W,4);
    }
  }
  g.limb([0,0,-.19],[0,0,.17],.27,.27,wood,W,10);
  g.limb([0,0,.15],[0,0,.26],.18,.14,gold,CLS.METAL,8);
}
function grain(g) {
  for(let i=0;i<9;i++) {
    const x=(i%3-1)*.35,z=(Math.floor(i/3)-1)*.36,h=.58+.23*sin(i*3.4);
    const a=[x-.03,h,z],b=[x+.095,h+.23,z+.06];
    g.tri([x-.04,-.04,z],[x+.04,-.04,z],a,[190,136,36],CLS.GRASS);
    g.tri([x,h*.43,z],[x+.17,h*.72,z+.11],[x+.28,h*.82,z],gold,CLS.GRASS);
    for(const s of [-1,1]) g.tri(a,[x+s*.084,h+.13,z+.02],b,i%3?[255,210,84]:[255,232,136],CLS.FLOWER);
  }
}
function terrace(g) {
  for(let i=0;i<2;i++) {
    for(let j=0;j<5;j++) g.box((j-2)*.72+i*.23,.21+i*.39,.91-i*.73,.69,.42,.77,tint(chalk,.61+.15*sin(j+3*i)),S);
    for(let j=0;j<3;j++) {
      const a=[(j-1)*1.17,.46+i*.4,.83-i*.78];
      for(let k=0;k<10;k++) {
        const ang=k*tau/10;
        g.limb([a[0]+.43*sin(ang),a[1],a[2]+.36*cos(ang)],[a[0]+.12*sin(ang),a[1]+1.28,a[2]+.14*cos(ang)],.131,.092,tint(gold,.91+.14*cos(k)),CLS.GRASS,4);
      }
      g.limb([a[0],a[1]+.61,a[2]],[a[0],a[1]+.73,a[2]],.411,.39,wood,W,9);
    }
  }
}
function skull(g) {
  // Frontal ridge, recessed sockets, open jaw, swept horns and uneven teeth.
  const ridge=[196,171,130];
  g.limb([0,.68,-.15],[0,2.1,-.32],1.46,1.28,bone,S,10);
  g.limb([0,2.04,-.32],[0,2.65,-.39],1.3,.68,chalk,S,10);
  for(const s of [-1,1]) {
    const horn=t=>[s*(1.02+1.7*sin(t*2.09)),1.54+.67*t+1.26*t*t,-.16-.76*t+.64*sin(t*4)];
    strand(g,horn,10,.52,.024,ridge,S,8);
    for(let j=1;j<7;j++) g.limb(horn(j*.1),horn(j*.1+.032),.55-.048*j,.54-.048*j,bone,S,8);
    g.limb([s*.57,1.53,.61],[s*.66,1.5,1.26],.61,.54,dark,S,9);
    g.limb([s*.65,1.55,1.24],[s*.65,1.54,1.3],.174,.128,cold,E,6);
    g.limb([s*.1,1.95,1.23],[s*1.36,2.09,.91],.23,.31,bone,S,7);
    g.limb([s*1.35,1.81,.75],[s*1.18,.81,.91],.29,.22,bone,S);
    g.limb([s*1.34,.89,.93],[s*.48,.61,1.62],.23,.15,bone,S);
    g.limb([s*.37,.77,1.67],[s*.45,.11,1.96],.167,.035,chalk,S);
    for(let j=0;j<4;j++) g.limb([s*(.52+j*.14),.73,1.53-j*.12],[s*(.5+j*.15),.31+.15*sin(j),1.54-j*.1],.119,.066,bone,S,5);
  }
  g.limb([0,1.98,.93],[0,.78,1.53],.27,.49,bone,S,7);
  g.limb([0,.97,1.73],[0,.71,1.98],.16,.21,dark,S,5);
  g.limb([0,.15,.48],[0,.23,1.59],.61,.46,ridge,S,7);
}
function rib(g) {
  const p=t=>[.18+4.51*(1-cos(t*1.55)),4.67*sin(t*1.61)-.14,.47*sin(t*3.64)];
  strand(g,p,15,.49,.077,bone,S,8);
  for(let j=0;j<8;j++) g.limb(p(.077*j),p(.077*j+.04),.53-j*.038,.51-j*.038,[190,161,123],S);
  for(let i=0;i<6;i++) {
    const a=i*1.047;
    g.limb([.62*cos(a),-.21,.61*sin(a)],[.31*cos(a),.61,.31*sin(a)],.29,.24,chalk,S);
  }
  const chain=t=>[2.83,4.25-1.84*t,.34];
  strand(g,chain,3,.049,.04,dark,CLS.METAL,4);
  g.limb(chain(.97),chain(1.11),.21,.32,dark,CLS.METAL);
  g.limb(chain(1.09),chain(1.49),.28,.15,cold,E);
  g.limb(chain(1.48),chain(1.67),.2,.01,bone,S);
}
const reds=[[231,64,24],[178,40,27],[255,132,23],[235,95,31]],yellows=[[246,134,21],[255,187,14],[255,212,69],[185,73,16]];
function leaves(g,c) {
  for(let j=0;j<102;j++) {
    const a=j*2.4,d=1.69*Math.sqrt(j/102),x=cos(a)*d,z=sin(a)*d*.77,y=.054+.68*(1-d/1.75)+.072*sin(j);
    g.quad([x-.28,y,z],[x,y+.14,z+.26],[x+.29,y+.02,z],[x,y-.03,z-.29],c[j%4],CLS.FLOWER);
  }
}
function maple(g,c) {
  const trunk=t=>[.3*sin(6*t),3.76*t-.09,.22*sin(4*t)];
  strand(g,trunk,6,.61,.19,wood,W,7);
  for(let i=0;i<9;i++) {
    const a=2.4*i,dx=cos(a),dz=sin(a),r=2.32+.54*sin(4*i),h=3.08+.61*cos(a*3);
    const elbow=[dx*1.14,h-.86,dz*.87],bud=[dx*r,h,dz*r*.86];
    g.limb([dx*1.78,-.01,dz*1.57],trunk(.21),.068,.29,wood,W,5);
    g.limb(trunk(.38),elbow,.28,.17,wood,W,5);
    g.limb(elbow,bud,.18,.07,oak,W,5);
    spray(g,bud,1.22,.82,c[i%4],i*11+27);
    for(let j=0;j<3;j++) {
      const tip=[bud[0]+.91*cos(a+2*j),h+.56*sin(2*j+i),bud[2]+1.09*sin(a+2*j)];
      g.limb(bud,tip,.095,.036,wood,W,4);
      spray(g,tip,.65,.5,c[(j+i+2)%4],i*4+j);
      for(let k=0;k<3;k++) {
        const px=tip[0]+.53*cos(2*k+i),py=tip[1]+.49*sin(k+j),pz=tip[2]+.5*sin(k*3);
        g.tri([px-.18,py,pz],[px,py+.18,pz-.12],[px+.21,py-.08,pz+.19],c[k],CLS.FLOWER);
      }
    }
  }
  for(let i=0;i<4;i++) spray(g,[.92*cos(i*1.58),4.01+.29*sin(i),.92*sin(i*1.58)],1.81,.99,c[i],i+58);
  leaves(g,c);
}
const models={stone,tor,heathPatch,mill,vanes,grain,terrace,rib,skull,
  russet:g=>maple(g,reds),amber:g=>maple(g,yellows),drift:g=>leaves(g,reds)};
export const fieldModels=()=>Object.fromEntries(Object.entries(models).map(([k,f])=>['field:'+k,sculpture(f)]));
const ids=['moor.wild','gold.wild','bone.wild','rust.wild'];
export function fieldScene(base,area,ground,lib,entities=[]) {
  const slot=ids.indexOf(area?.id);
  if(slot<0 || !base || base.horizon || !lib?.models || !area.flora || !area.blocked || area.plain || area.overview) return base;
  const taken=new Set([...area.entities,...entities].map(o=>o.y*area.width+o.x));
  const add=[],lights=[...(base.lights||[])],remove=new Set(),lookup=new Map();
  for(const o of base.statics) {
    const k=Math.floor(o.z)*area.width+Math.floor(o.x);
    if(!lookup.has(k)) lookup.set(k,[]);
    lookup.get(k).push(o);
  }
  const bind=k=>{
    const m='field:'+k;
    if(!lib.models.has(m)) lib.models.set(m,sculpture(models[k]));
    return m;
  };
  for(const f of area.flora) {
    const {x,z,model,key}=f,i=Math.floor(x),j=Math.floor(z),index=j*area.width+i;
    if(!area.blocked[j]?.[i] || taken.has(index) || f.cells?.some(([a,b])=>taken.has(b*area.width+a))) continue;
    const y=ground.heightAt(x,z);
    const put=(name,scale=1,yaw=0,extra={})=>add.push({model:bind(name),x,y,z,yaw,scale,radius:6,...extra});
    const retire=(pattern,dz=0)=>{
      const row=Math.floor(z+dz);
      for(const o of lookup.get(row*area.width+i)||[]) if(pattern.test(o.model) && Math.abs(o.x-x)<.05 && Math.abs(o.z-z-dz)<.05) remove.add(o);
    };
    if(slot===0 && (model==='stoneA'||model==='stoneB')) {
      retire(/^stone[AB]$/);
      const s=model==='stoneA'?1.03+.13*sin(key):.68;
      put('stone',s,.28*sin(key));
      put('heathPatch',1.16,0,{z:z+.58,plant:1,sway:.19});
    } else if(slot===0 && f.kind==='rock' && f.wide>1.72 && key%7===0 && !add.some(o=>Math.hypot(x-o.x,z-o.z)<5)) {
      put('tor',.95,.27*sin(key));
    } else if(slot===1 && model==='mill') {
      retire(/^(pillar|rockB)$/);retire(/^block$/,f.wide*.47);retire(/^sail(cloth|spar)$/,f.wide*.7);
      put('mill',1.06);
      // The windless riddle at (114,19) needs a still mill.
      put('vanes',1.04,0,{y:y+3.51,z:z+2.36,turning:x!==115 || z!==15});
      lights.push({x:x+1.23,y:y+2.7,z:z+1.39,radius:3.97,color:[1.17,.52,.12]});
    } else if(slot===1 && model==='rockB' && f.paint==='wheat') {
      retire(/^rockB$/);put('terrace',.81+.06*sin(key));
    } else if(slot===2 && model==='rib') {
      retire(/^rib$/);
      put('rib',f.tall/5,f.turn*PI/2);
    } else if(slot===2 && model==='stoneB' && f.paint==='bone') {
      if(key%3!==1) continue;
      retire(/^stoneB$/);put('skull',1.04,.12*sin(key));
      lights.push({x,y:y+1.59,z:z+1.72,radius:5.3,color:[.08,1.44,1.21]});
    } else if(slot===3 && f.giant && Array.isArray(model)) {
      retire(/^(oak|ancient)\d*$/);put(f.paint==='gilt'?'amber':'russet',1.04,.42*sin(key),{plant:2,sway:.144});
    } else if(slot===3 && /^rock[AB]$/.test(model) && ['gilt','ember','crimson'].includes(f.paint)) {
      retire(/^rock[AB]$/);put('drift',1.11,key);
    }
  }
  if(!add.length) return base;
  const statics=base.statics.filter(o=>!remove.has(o)).map(o=>{
    if(slot===1 && o.model==='corn' && area.colors[Math.floor(o.z)]?.[Math.floor(o.x)]==='wheat')
      return {...o,model:bind('grain'),tint:undefined,cls:undefined,sway:.21,plant:1};
    if(slot===0 && o.model==='heath') return {...o,sway:.28};
    return o;
  });
  return {...base,statics:statics.concat(add),lights,horizon:{zone:9+slot}};
}
