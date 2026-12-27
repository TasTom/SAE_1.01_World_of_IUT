// Four local silhouettes. The scene owns the decorations; terrain, loot,
// enemies, puzzle steps and collision data remain entirely in the game.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const {PI,cos,sin}=Math, tau=2*PI;
const S=CLS.STONE,W=CLS.WOOD,M=CLS.METAL,L=CLS.FOLIAGE,F=CLS.CLOTH;
const ash=[102,104,106],light=[181,173,151],black=[48,45,49],brass=[194,137,63],
  bark=[104,66,45],oak=[164,112,62],cord=[189,155,103],red=[156,42,39];
const tone=(c,k)=>c.map(v=>Math.min(255,Math.round(v*k)));
function stone(g,x,y,z,w,h,d,c,seed=0) {
  const p=(j,t)=>{
    const a=tau*j/9, r=(1+.12*sin(seed+j*4.1))*(1-.084*t);
    return [x+w*cos(a)*r,y+h*t+.07*sin(2*a+seed),z+d*sin(a)*r];
  };
  for(let j=0;j<9;j++) {
    g.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),tone(c,.8+.22*sin(j*5+seed)),S);
    g.tri(p(j,1),p(j+1,1),[x,y+h+.09,z],tone(c,1.18),S);
  }
}
function boat(g) {
  const p=(i,s,t)=>[(i-4)*.456,.06+.5*t+.29*((i-4)/4)**4,
    s*(.041+.64*(1-((i-4)/4)**2))*(.64+.36*t)];
  for(const s of [-1,1]) for(let i=0;i<8;i++) {
    for(let j=0;j<3;j++) {
      if(s===1 && i===5 && j===2) continue;
      g.quad(p(i,s,j/3),p(i+1,s,j/3),p(i+1,s,(j+1)/3),p(i,s,(j+1)/3),
        tone(oak,.56+.18*j+.055*sin(i)),W);
    }
    g.limb(p(i,s,1),p(i+1,s,1),.051,.051,i%2?oak:cord,W,5);
    g.limb(p(i,s,0),p(i,s,1),.05,.037,bark,W,5);
    if(s===1) g.quad(p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),p(i,1,0),bark,W);
  }
  for(const x of [-.89,.62]) g.box(x,.46,0,.29,.08,1.01,oak);
  g.limb([-1.13,.71,-.39],[1.37,.56,.39],.044,.051,cord);
  g.limb([1.29,.56,.37],[1.83,.53,.53],.072,.147,oak, W,5);
  // Bow mooring post and glowing marsh lantern on the skiff's prow.
  g.limb([-1.68,.46,0],[-1.68,1.12,0],.055,.045,bark,W,5);
  g.box(-1.68,1.02,.18,.18,.24,.18,[255,186,72],CLS.EMISSIVE);
  g.box(-1.68,1.16,.18,.22,.05,.22,black,M);
  for(let i=0;i<4;i++) g.limb([-.45,.12+i*.071,.08],[-.45,.18+i*.071,.08],.28,.27,cord,W,9);
}
function reeds(g) {
  for(let i=0;i<13;i++) {
    const x=.52*sin(i*2.1),z=.36*cos(i*3.8),h=.65+.57*(.5+.5*sin(i*17));
    const a=[x,0,z],b=[x+.18*cos(i),h,z+.13*sin(i)];
    g.limb(a,b,.022,.012,[136,157,60],CLS.GRASS,4);
    if(i%3===0) g.limb(b,[b[0]+.04,h+.24,b[2]],.049,.042,[193,115,45],W,5);
    for(const s of [-1,1]) g.tri(a,[x+.09*s,.32,z+.076],[x+.3*s,h*.77,z+.19],[83,155,86],CLS.GRASS);
  }
}
function willow(g) {
  g.limb([0,-.24,0],[-.4,1.49,0],.31,.22,bark,W,8);
  g.limb([-.4,1.44,0],[.17,2.83,-.05],.24,.13,bark,W,7);
  for(let i=0;i<8;i++) {
    const a=tau*i/8,x=cos(a),z=sin(a),h=2.45+.65*sin(i*7.7);
    g.limb([-.23,.93,0],[x*.78,-.22,z*.81],.143,.069,bark,W);
    const end=[1.11*x,h+.44,z];
    g.limb([-.32,1.57,0],end,.157,.061,bark,W);
    for(let j=0;j<6;j++) {
      const dx=x*(1.25+.18*sin(j))+.45*sin(i+j*1.2),dz=z+.32*cos(j*2.6),
        top=[dx,h+.61+.22*sin(j),dz],b=[dx*1.16,h-.17,dz*1.11];
      const col=tone([111,186,105],.88+.27*cos(j+i*3));
      g.tri(end,top,b,col,L);
      g.tri([dx-.24,h+.28,dz],top,[dx+.22,h+.21,dz+.16],tone(col,1.44),L);
      const tip=[dx*1.23+.12,h-1.27+.57*sin(j*9+i),dz*1.22];
      g.tri(top,[b[0]-.19,b[1],b[2]],tip,col,L);
      g.tri(top,[b[0]+.135,b[1],b[2]+.1],tip,tone(col,1.15),j%3?L:CLS.GRASS);
    }
  }
}
function bluff(g) {
  for(let j=0;j<6;j++) stone(g,-.074*j,-.22+j*.39,.025*j,1.21-j*.08,.47,.99-j*.051,
    [[97,107,126],[152,156,155],[117,120,124],[163,151,125]][j%4],j*.24);
  for(let i=0;i<7;i++) stone(g,.98*cos(i*1.13),-.06,.92*sin(i*1.13),.36,.25+.21*sin(i*2),.339,ash,i);
}
function pine(g) {
  const axis=y=>[.13*y*y-.4,y,0];
  for(let j=0;j<5;j++) g.limb(axis(j*.65),axis((j+1)*.65),.184-.029*j,.153-.028*j,bark,W);
  for(let i=0;i<5;i++) {
    const y=1.06+i*.49,[x]=axis(y),r=1.18-i*.169;
    for(let j=0;j<9;j++) {
      const p=k=>[x+r*(cos(tau*k/9)+.27),y-.38+.097*sin(k*4+i),r*.78*sin(tau*k/9)];
      const tip=axis(y+.74), u=p(j),v=p(j+1);
      g.tri(u,v,tip,tone([81,138,122],.89+.16*sin(j*9)+.084*i),L);
      const twig=[u[0]+.22,u[1]+.27,u[2]*1.24];
      g.tri(twig,tip,[(v[0]+u[0])/2,u[1]+.14,v[2]],tone([96,154,118],.75+.18*sin(j)),j%3?L:CLS.GRASS);
      if(j%3===0) g.limb([x,y,0],p(j),.051,.022,bark,W,4);
    }
  }
}
function winch(g) {
  for(const s of [-1,1]) {
    const x=1.42*s;
    g.limb([x,0,0],[x,3.09,0],.197,.173,bark,W,5);
    g.limb([x,1.68,0],[s*.33,2.88,0],.11,.107,oak);
    g.limb([x,1.21,0],[x+s*.46,.03,.61],.13,.095,oak);
    for(let i=0;i<3;i++) g.box(x,2.52+i*.089,0,.382,.056,.404,cord);
  }
  g.box(0,2.94,0,3.76,.28,.38,oak);
  // Brass pulley wheel, forged hoist brackets & warm dusk signal lantern.
  g.limb([0,2.82,.38],[0,2.82,.48],.28,.28,brass,M,8);
  g.limb([-1.42,2.88,.22],[-1.42,2.60,.22],.03,.03,black,M,4);
  g.limb([-1.42,2.30,.22],[-1.42,2.60,.22],.16,.18,[255,190,68],CLS.EMISSIVE,6);
  g.limb([-1.42,2.58,.22],[-1.42,2.70,.22],.22,.06,black,M,6);
  g.limb([-.53,2.81,.26],[.53,2.81,.26],.253,.254,black,M,9);
  for(let i=-4;i<=4;i++) g.limb([i*.085,2.81,.26],[i*.085+.067,2.81,.26],.271,.272,cord,W,9);
  for(const s of [-1,1]) {
    g.limb([s*.21,2.88,.51],[s*.56,.79,.47],.036,.034,cord);
    g.box(s*.56,.69,.47,.091,.82,.89,bark);
  }
  g.box(0,.67,.47,1.62,.7,.78,light,S);
  for(let i=0;i<4;i++) g.box(.91+i*.24,.18,.92,.21,.36,.71,tone(ash,1.16+i*.085),S);
}
function banner(g) {
  g.limb([0,-.11,0],[0,3.46,0],.072,.065,black,M);
  g.limb([0,3.44,0],[0,3.91,0],.142,.006,brass,M,5);
  g.limb([-.74,3.34,0],[.74,3.34,0],.059,.055,brass,M);
  for(let i=0;i<9;i++) {
    const p=(j,t)=>[(j-4.5)*.132+.22*t,3.31-t*(1.71+.35*sin(j*4.22)),.11*sin(j*1.55)+t*.21];
    g.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i===0||i===8?brass:tone(red,.86+.23*sin(i)),F);
  }
  for(const s of [-1,1]) g.limb([0,2.17,.36],[s*.29,2.86,.31],.036,.077,brass,M,4);
}
function guardian(g) {
  g.box(0,.34,0,1.16,.71,1.06,ash,S);
  g.box(0,.74,0,1.37,.19,1.24,light,S);
  g.limb([0,.83,0],[0,2.32,0],.555,.382,ash,S,9);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    g.limb([.51*cos(a),.86,.51*sin(a)],[.296*cos(a),2.21,.296*sin(a)],.095,.049,light,S,5);
  }
  g.limb([0,2.1,0],[0,2.73,0],.42,.273,light,S,8);
  g.limb([0,2.56,0],[0,3.05,-.11],.296,.032,ash,S,7);
  g.box(0,2.51,.314,.328,.294,.105,black,S);
  // Faint ember-brass rune slits beneath the stone helm visor & chest crest.
  for(const s of [-1,1]) g.box(s*.085,2.53,.375,.07,.055,.03,[255,188,68],CLS.EMISSIVE);
  g.box(0,1.42,.59,.22,.22,.06,[255,182,66],CLS.EMISSIVE);
  for(const s of [-1,1]) {
    g.limb([s*.412,2.17,0],[s*.529,1.78,.28],.222,.17,light,S);
    g.limb([s*.529,1.78,.28],[s*.082,1.72,.51],.165,.119,ash,S);
    g.limb([s*.04,2.77,.26],[s*.28,2.34,.29],.106,.071,light,S);
  }
  g.limb([0,.89,.62],[0,1.69,.62],.015,.1,light,M,4);
  g.box(0,1.62,.616,.72,.079,.13,brass,M);
  g.limb([0,1.65,.61],[0,1.98,.61],.056,.068,brass,M);
}
function wreck(g) {
  stone(g,0,-.07,0,.83,.41,.62,ash);
  g.limb([-.84,.61,.12],[.68,.46,.12],.417,.56,ash,S,8);
  g.limb([-.97,.55,.18],[-1.48,.67,.22],.31,.24,light,S,6);
  for(let j=0;j<4;j++) g.limb([-.91+j*.34,.09,-.31],[-.74+j*.39,.94+.43*sin(j),-.23],.043,.034,bark);
  for(let j=0;j<3;j++) stone(g,-1.12+j*.83,.01,.63,.39,.29,.34,light,j);
  g.limb([.51,.66,.59],[.51,.74,.76],.456,.456,[102,46,33],M,10);
  g.limb([.51,.74,.77],[.51,.77,.85],.157,.121,brass,M,7);
  g.limb([.03,.41,.77],[1.08,1.72,1],.046,.035,light,M,4);
  g.limb([.64,1.52,.97],[1.16,1.16,.97],.058,.058,brass,M);
}
function lancet(g) {
  const w=.72;
  for(const s of [-1,1]) {
    g.box(s*w,1.96,0,.261,3.92,.62,ash,S);
    g.limb([s*w,3.83,0],[0,5.02,0],.166,.114,light,S,5);
    g.limb([s*.56,3.8,.36],[0,4.74,.36],.041,.036,brass,M);
    g.limb([s*.56,1.51,.36],[s*.56,3.82,.36],.043,.051,brass,M);
  }
  g.box(0,1.1,0,1.43,2.2,.69,ash,S);
  for(let j=-2;j<=2;j++) {
    const x=j*.22,h=4.62-Math.abs(x)*1.5;
    for(let k=0;k<6;k++) {
      const y=1.67+(k+.5)*(h-1.67)/6;
      g.box(x,y,.29,.202,(h-1.67)/6-.034,.081,
        [[57,112,241],[74,196,235],[244,139,43],[184,64,67]][(Math.abs(j)+k)%4],CLS.EMISSIVE);
    }
  }
  for(const y of [1.61,2.61,3.64]) g.box(0,y,.396,1.31,.078,.143,brass,M);
  g.box(0,1.46,.33,1.6,.22,.71,light,S);
  for(const x of [-.42,-.28,.25,.39]) {
    const h=1.86+.12*sin(x*8);
    g.limb([x,1.54,.59],[x,h,.59],.052,.05,[226,204,136],F);
    g.limb([x,h,.59],[x,h+.17,.59],.051,.005,[255,161,34],CLS.EMISSIVE,4);
  }
}
const builders={boat,reeds,willow,bluff,pine,winch,banner,guardian,wreck,lancet};
export const eastModels=()=>Object.fromEntries(Object.entries(builders).map(([key,build])=>['east:'+key,sculpture(build)]));

export function eastScene(base,area,ground,lib,entities=[]) {
  if(!base || base.east || !['forest','abbey'].includes(area?.id) || !lib || !area.colors) return base;
  const statics=base.statics.slice(),lights=[...(base.lights||[])];
  const reserved=new Set([...area.entities,...entities].map(e=>e.y*area.width+e.x));
  const add=(key,x,z,yaw=0,scale=1,y=ground.heightAt(x,z))=>{
    const model='east:'+key;
    if(reserved.has(Math.floor(z)*area.width+Math.floor(x))) return;
    if(!lib.models.has(model)) lib.models.set(model,sculpture(builders[key]));
    const sway={reeds:.12,willow:.124,pine:.133,banner:.21}[key]||0;
    const plant=key==='banner'?3:key==='reeds'?1:sway?2:0;
    statics.push({model,x,y,z,yaw,scale,radius:5,sway,plant,glass:key==='lancet'});
  };
  if(area.id==='abbey') {
    for(const o of base.statics) {
      if(o.model.endsWith(':apse')) for(const s of [-1,1]) {
        const x=o.x+s*3.55,z=o.z;
        if(!area.blocked[Math.floor(z)]?.[Math.floor(x)]) continue;
        add('lancet',x,z+.37,0,1,0);
        lights.push({x,y:2.28,z:z+1.53,radius:3.71,color:s===1?[1.54,.64,.19]:[.31,.81,1.65]});
      }
      if(o.model==='column' && area.blocked[Math.floor(o.z)]?.[Math.floor(o.x)]) {
        add('guardian',o.x,o.z+.29,0,1.12,.96);
        add('banner',o.x-.89,o.z-.29,.1,1.14,.32);
        lights.push({x:o.x,y:2.43,z:o.z+1.65,radius:4.4,color:[1.62,.79,.36]});
      }
    }
  } else {
    const water=(x,z)=>area.blocked[z]?.[x] && area.colors[z][x].startsWith('water');
    for(const [x,z] of [[90,96],[105,93],[139,95],[104,108],[110,104],[125,100],[78,101]]) {
      if(water(x,z)) add('willow',x+.5,z+.5,x,.96,-.38);
    }
    for(const [x,z] of [[94,97],[140,97],[106,109]]) if(water(x,z)) add('boat',x+.5,z+.46,.21,.86,-.34);
    for(let z=93;z<area.height-1;z++) for(let x=70;x<148;x++) {
      if((x+3*z)%3===0 && water(x,z) && (!water(x+1,z)||!water(x-1,z)||!water(x,z+1)||!water(x,z-1)))
        add('reeds',x+.5,z+.5,x+z,1,-.38);
    }
    add('boat',134.94,107.81,-.29,.88);
    for(const p of area.flora) if(p.kind==='rock' && p.z<27 && p.z>4 && p.x>8 && p.x<149) {
      add('bluff',p.x,p.z,p.key,.87+(p.key%5)*.072);
      if(p.key%3===0) add('pine',p.x-.18,p.z,.12,.83,1.79+(p.key%5)*.151);
    }
    add('winch',110,8.47,.04,1.09);
    for(const [x,z] of [[166,68],[170,68],[186,23],[192,23],[186,37],[192,37]]) {
      if(area.blocked[z]?.[x]) add('guardian',x+.5,z+.5,.18,1.03);
    }
    for(const [x,z] of [[168,68],[189,23],[189,37]]) if(area.blocked[z]?.[x]) add('banner',x+.5,z+.5,-.2,1.15);
    for(const [x,z] of [[168,70],[188,24],[190,36]]) add('wreck',x+.5,z+.5,.23);
  }
  return {...base,statics,lights,east:true};
}
