// Extra fittings on the solid furniture of the authored halls, never on
// the navigation layer. Models are built once per library, not per room.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const oak=[109,55,32], dark=[61,34,29], brass=[234,165,65], iron=[68,68,81],
  mint=[75,193,147], linen=[250,210,144], ember=[255,146,37], wine=[157,37,39];
const {METAL,STONE,EMISSIVE,CLOTH,CRYSTAL,FOLIAGE}=CLS;

function lantern({box,limb},x,y,z,c=ember) {
  for(const d of [0,.55]) box(x,y+d,z,.46,.09,.42,brass,METAL);
  box(x,y+.27,z,.31,.5,.3,c,EMISSIVE);
  for(const s of [-1,1]) box(x+s*.17,y+.28,z+.17,.05,.52,.05,iron,METAL);
  limb([x,y+.59,z],[x,y+.79,z],.29,.07,iron,METAL,6);
}

function leaves({limb},x,y,z,seed) {
  for(let i=0;i<9;i++) {
    const a=seed+i*2.4, h=.48+.11*(i%4), dx=Math.cos(a), dz=Math.sin(a);
    limb([x,y,z],[x+dx*h*.58,y+h,z+dz*h*.43],.108,.018,
      [[52,132,76],[151,177,65],[44,119,93],[117,165,106]][i%4],FOLIAGE,5);
    if(i%3===1) limb([x+dx*.28,y+h*.8,z+dz*.2],[x+dx*.31,y+h*1.22,z+dz*.2],
      .096,.063,i===4?linen:[198,104,192],CLS.FLOWER,5);
  }
}

// Coursed masonry, corbels and a radial arch surround the existing flames.
function mantel(g,smith) {
  const {box,limb}=g;
  const faces=smith?[[94,93,107],[117,111,118],[137,132,128]]:[[143,78,50],[186,99,63],[164,85,53]];
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++) for(let j=0;j<3;j++)
      box(s*(1.78+j*.7),.185+i*.361,-.02,.67,.337,.32,faces[(i*2+j)%3],STONE);
    box(s*1.75,1.52,.03,.78,.23,.66,linen,STONE);
    box(s*2.96,1.81,-.61,.66,.68,.62,iron,METAL);
    lantern(g,s*2.96,2.17,-.61);
    if(smith) for(let i=0;i<3;i++) {
      const x=s*(2.25+.34*i);
      limb([x,.19,.23],[x,1.65,.22],.046,.058,iron,METAL);
      box(x,1.38,.24,.31,.19,.19,i===1?brass:[190,190,194],METAL);
    }
  }
  for(let k=0;k<13;k++) {
    const p=(i,r,z)=>[Math.cos(i*Math.PI/13)*r,1.08+Math.sin(i*Math.PI/13)*r*.71,z];
    const a=k+.023,b=k+.977,r=k===6?2.09:1.9;
    g.quad(p(a,1.34,.18),p(b,1.34,.18),p(b,r,.18),p(a,r,.18),k===6?brass:faces[k%3],STONE);
    g.quad(p(a,r,.18),p(b,r,.18),p(b,r,-.47),p(a,r,-.47),faces[(k+2)%3],STONE);
  }
  box(0,2.39,-.81,4.74,.21,1.36,dark);
  box(0,2.51,-.81,4.87,.095,1.39,brass,METAL);
  for(let j=0;j<4;j++) for(let i=0;i<5;i++)
    box((i-2)*.63,2.68+j*.303,-1.07,.61,.276,1.19,faces[(i+j)%3],STONE);
  box(0,3.89,-1.07,3.51,.24,1.48,iron,STONE);
  // Two crossed hammers in the smithy, antlers at the inn.
  for(const s of [-1,1]) {
    limb([-.46*s,2.58,-.4],[.83*s,3.56,-.4],.055,.077,brass,METAL);
    if(smith) limb([.57*s,3.8,-.37],[1.05*s,3.24,-.37],.157,.156,linen,METAL,4);
    else for(let i=0;i<3;i++)
      limb([s*(.28+.22*i),3.14+.17*i,-.39],[s*(.24+.29*i),3.54+.11*i,-.36],.073,.009,linen,STONE);
    for(let i=0;i<4;i++) {
      const x=s*(.18+.29*i);
      limb([x-.2,.23,.29],[x+.24,.29,.28],.12,.1,i%2?ember:wine,EMISSIVE);
    }
  }
}

function backbar(g) {
  const {box,limb}=g;
  for(const x of [-2.2,2.2]) {
    box(x,1.4,0,.18,2.8,.23,oak);
    limb([x,2,0],[x*.7,2.74,0],.088,.088,oak);
    lantern(g,x,.91,.17);
  }
  box(0,2.84,0,4.91,.2,.41,dark);
  box(0,2.96,0,5,.07,.45,brass,METAL);
  for(const y of [.93,1.61]) box(0,y,0,4.3,.13,.55,oak);
  for(let i=0;i<11;i++) {
    const x=(i-5)*.353,h=.31+.11*(i%3);
    const c=[mint,[184,69,54],[73,163,204],brass][i%4];
    limb([x,1.68,0],[x,1.68+h,0],.13,.12,c,CRYSTAL,7);
    limb([x,1.66+h,0],[x,1.86+h,0],.085,.051,c,CRYSTAL);
    box(x,1.88,0,.23,.1,.27,linen,CLOTH);
  }
  for(const x of [-1.31,0,1.31]) {
    limb([x,2.81,0],[x,2.34,0],.028,.028,brass,METAL);
    limb([x,2.35,-.04],[x,2.35,.16],.21,.214,[205,106,55],METAL,10);
  }
}

function alembic(g) {
  const {box,limb}=g;
  for(const s of [-1,1]) {
    box(s*2.85,1,0,.16,2,.22,oak);
    limb([s*2.85,1.32,0],[s*2.19,2,0],.08,.08,oak);
    lantern(g,s*2.85,.18,.24,mint);
    for(let i=0;i<3;i++) leaves(g,s*(1.57+.37*i),.06,.24,i);
  }
  box(0,2.06,0,6.2,.15,.28,oak);
  for(let i=-4;i<=4;i++) {
    const x=i*.56,h=.43+.16*(i%2);
    limb([x,2,0],[x,1.87-h,0],.032,.13,i%3?[116,157,61]:[192,122,218],FOLIAGE);
    box(x,1.95,0,.13,.09,.15,linen);
  }
  const c=[222,117,54];
  for(const [y,a,b] of [[0,.34,.45],[.23,.45,.38],[.46,.38,.14],[.69,.14,.1]])
    limb([-.88,y,.62],[-.88,y+.23,.62],a,b,y===.23?mint:c,y===.23?EMISSIVE:METAL,10);
  limb([-.88,.92,.62],[1.13,.67,.62],.062,.062,c,METAL);
  limb([1.13,.67,.62],[1.13,.44,.62],.055,.045,c,METAL);
  limb([1.13,0,.62],[1.13,.4,.62],.26,.12,[91,212,201],CRYSTAL,8);
}

function astrolabe(g) {
  const {limb,box}=g;
  for(let i=0;i<32;i++) {
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
    for(const s of [1,-1]) {
      const p=t=>[1.82*Math.cos(t),1.61+Math.sin(t)*1.32,.95*s*Math.sin(t)];
      limb(p(a),p(b),.059,.059,s===1?brass:[117,191,237],METAL);
    }
    const spoke=r=>[Math.cos(a)*r,.705,Math.sin(a)*r*.76];
    limb(spoke(i%4?1.85:1.4),spoke(2.14),.037,.037,brass,METAL);
  }
  for(const s of [-1,1]) {
    box(s*2.31,.94,0,.38,1.65,.45,iron,STONE);
    for(const y of [.58,1.71]) box(s*2.31,y,0,.53,.14,.58,brass,METAL);
    lantern(g,s*2.31,1.81,0,[107,195,255]);
  }
  limb([0,1.69,0],[0,2.49,0],.36,.02,[153,203,255],EMISSIVE,7);
}

function toolrack(g) {
  const {box,limb}=g;
  for(const x of [-2.4,2.4]) { box(x,.86,0,.19,1.75,.21,dark); lantern(g,x,1.7,0); }
  for(const y of [.37,1.59]) box(0,y,0,5.26,.21,.26,oak);
  for(let i=-3;i<=3;i++) {
    const x=i*.57,b=i%2===0;
    box(x,1.29,.17,.093,1.01,.13,brass,METAL);
    box(x,b?1.48:.84,.21,.45,.14,.22,b?iron:brass,METAL);
    if(!b) limb([x,.83,.21],[x,.07,.21],.132,.017,[200,218,237],METAL,5);
  }
}

function runner({box,limb}) {
  box(0,0,0,4.3,.018,1.71,wine,CLOTH);
  for(const s of [-1,1]) for(const d of [.59,.74]) box(0,.015,s*d,4.26,.009,.063,brass,CLOTH);
  for(let i=-3;i<=3;i++) for(const s of [-1,1]) for(const t of [-1,1])
    limb([i*.58,.029,s*.45],[i*.58+t*.28,.029,0],.034,.035,i%2?linen:brass,CLOTH,4);
}

function flowerbox(g) {
  for(let i=-5;i<=5;i++) leaves(g,i*.38,0,0,i);
  for(const y of [-.32,-.09]) g.box(0,y,.47,4.72,.13,.09,oak);
  for(const x of [-2.27,0,2.27]) g.box(x,-.16,.5,.12,.46,.12,brass,METAL);
}

export function hallScene(scene,area,library) {
  if(!scene.indoor || !area.id.startsWith('in-')) return null;
  const statics=scene.statics.map(o=>o.model==='flame' ? {...o,glow:1.64,
    scale:[o.scale[0]*1.16,o.scale[1]*1.18,o.scale[2]]} : o);
  const lights=scene.lights.slice(),emitters=scene.emitters.slice();
  const add=(key,build,x,y,z,yaw=0)=>{
    const model='hall:'+key;
    if(!library.get(model)) library.models.set(model,sculpture(build));
    statics.push({model,x,y,z,yaw,scale:[1,1,1],radius:5.7,glow:1.42});
  };
  const glow=(x,y,z,color,radius,flicker=false)=>lights.push({x,y,z,color,radius,flicker});
  const warm=[1.68,.81,.32],teal=[.36,1.39,1.04];
  const kind=area.hallKind || area.id.split('-').at(-1);
  // Echo the brass edging of the market cloth at the return threshold.
  if(!area.home && area.doors?.some(d=>d.x===32 && d.y===24)) {
    add('border',runner,32.5,.09,23.6);
    for(const x of [30.5,34.5]) {
      add('sconce',g=>lantern(g,0,0,0),x,1.02,25.04);
      glow(x,1.7,24.35,warm,3.65,true);
    }
  }
  if(kind==='auberge'||kind==='forge') {
    const forge=kind==='forge';
    // The authored hearth and the lava tile behind it both emit sparks.
    // Only the former has the raised front row of flames.
    for(const e of scene.emitters) if(e.type==='ember' && scene.statics.some(o=>o.model==='flame' && o.y>.1 && Math.abs(o.x-e.x)<.1 && Math.abs(o.z-e.z)<.5)) {
      add(kind,g=>mantel(g,forge),e.x,0,e.z+.2);
      glow(e.x,2.7,e.z+1.7,[2.15,.93,.28],5.7,true);
    }
    if(forge) {
      add('rack',toolrack,31,0,13.33);
      glow(31,2.65,14.1,warm,4.8,true);
    } else {
      for(const x of [7.64,12.5,17.36]) {
        add('bar',backbar,x,0,9.85);
        glow(x,2,11,warm,5.3,true);
      }
      for(const [x,z] of [[15.5,19.5],[29.5,19.5],[47.5,19.5],[22.5,23.5],[43.5,23.5]]) {
        add('runner',runner,x,.855,z);
        for(const s of [-1,1]) lanternOnTable(x+s*1.86,z);
      }
    }
  } else if(kind==='archives') {
    add('orrery',astrolabe,34,0,15);
    glow(34,3.16,15.7,[.56,1.14,2.15],5.9);
    emitters.push({type:'spark',x:34,y:1.65,z:15});
  } else if(kind==='atelier'||kind==='herbes'||kind==='logis') {
    const green=kind!=='atelier',x=green?27.5:30.5;
    add(green?'still':'rack',green?alembic:toolrack,x,green?.83:.96,12.75);
    glow(x,2.46,13.56,green?teal:warm,5.6,!green);
    if(green) {
      for(const [u,z] of [[5.62,5.5],[10.34,5.5],[42.62,5.5],[47.34,5.5],[7,18.5],[52,19.5]]) {
        add('flowerbox',flowerbox,u,.47,z);
        glow(u,1.76,z+.51,[.56,.87,.52],3.6);
      }
    }
  } else if(area.home) {
    // Keep the player's unlit hearth and all unlockable furniture untouched.
    for(const x of [15.46,19.52]) {
      add('sconce',g=>lantern(g,0,0,0),x,1.36,2.07);
      glow(x,1.91,2.8,warm,4.7,true);
    }
    add('border',runner,16.5,.099,6);
  }
  function lanternOnTable(x,z) {
    add('sconce',g=>lantern(g,0,0,0),x,.88,z);
    glow(x,1.44,z+.2,warm,3.6,true);
  }
  return {statics,lights,emitters,trees:[]};
}
