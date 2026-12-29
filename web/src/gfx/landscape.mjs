// Static exploration meshes. Keys are bounded by style and variant, never by
// tile. The detail field is also used by the shadow and reflection passes.
import { CLS } from './materials.mjs';
import { sculpture, spray, villageTree } from './clairval.mjs';
import { hash } from './world-scene.mjs';
import { oldTree, treeForm } from './old-growth.mjs';

const TAU=2*Math.PI, S=CLS.STONE, W=CLS.WOOD, M=CLS.METAL, F=CLS.FOLIAGE;
const tone=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const polar=([x,y,z],a,r,h=0)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
const grey=v=>[v,v,v];

function cache(lib,name,create) {
  if (!lib.get(name)) lib.models.set(name,create());
  return name;
}

// Stay inside the original silhouette bounds. Do not move a root sideways
// just because the tree has more branches on one side.
function fitted(mesh,size) {
  const {positions:p,meta}=mesh, {min,max,quantum:q}=meta;
  const factors=size.map((s,k)=>s/(k===1 ? max[k]-min[k] : 2*Math.max(max[k],-min[k])));
  for (let i=0;i<p.length;i++) {
    const k=i%3;
    p[i]=Math.round((p[i]-(k===1?min[1]/q:0))*factors[k]);
  }
  meta.min=[-size[0]/2,0,-size[2]/2];
  meta.max=[size[0]/2,size[1],size[2]/2];
  return mesh;
}

// Each bed shares its fault line with its neighbours. A darker setback and
// the lip of the next bed create a real undercut, rather than painted lines.
export function outcrop(seed,high) {
  const rnd=(i,j)=>hash(i+13,j+21,seed+80);
  return sculpture(({quad,tri})=>{
    function stack(x,z,w,d,h,layers,key) {
      const n=layers===1?5:8;
      const edge=Array.from({length:n},(_,i)=>{
        const a=(i+.25*rnd(i,key))*TAU/n, r=.83+.19*rnd(i,key+2);
        const corner=v=>Math.sign(v)*Math.pow(Math.abs(v),.65);
        return [w*r*corner(Math.cos(a)),d*r*corner(Math.sin(a)),rnd(i,key+6)-.5];
      });
      const tilt=(rnd(5,key)-.5)*.28;
      const level=(j,i)=>j===0?0:h*(j/layers + tilt*edge[i][0]+.06*edge[i][2]+.043*(rnd(j,i+key)-.5));
      for(let j=0;j<layers;j++) {
        const gain=1-.3*j/layers+.28*(rnd(j,key+4)-.5), tint=93+Math.round(38*rnd(key,j)+25*j/layers+20*(j%2));
        const ring=(t,r)=>edge.map(([u,v],i)=>{
          const reach=r*gain*(.95+.08*rnd(i+j,key));
          return [x+u*reach+.052*j*w,level(j,i)*(1-t)+level(j+1,i)*t,z+v*reach];
        });
        const rings=[ring(-.045,.78),ring(.19,1.03),ring(.86,.99),ring(1,.86)];
        // Split two faces down the bedding plane. Duplicate the edge on
        // either side of the split so that it reads as a shadowed fissure.
        if(layers>1) for(const row of rings) for(const i of [6,2]) {
          const p=row[i];
          const lip=k=>row[k].map((u,m)=>p[m]*.81+u*.19);
          row.splice(i,1,lip(i-1),[x+.64*(p[0]-x),p[1],z+.64*(p[2]-z)],lip(i+1));
        }
        const count=rings[0].length;
        for(let i=0;i<count;i++) {
          const k=(i+1)%count;
          const shadow=count>8 && [2,3,8,9].includes(i) ? .59 : 1;
          for(let a=0;a<3;a++) {
            const lo=rings[a],hi=rings[a+1];
            quad(lo[i],lo[k],hi[k],hi[i],grey(Math.round(tint*shadow*[.42,.89+.23*rnd(i,key),1.27][a])),S);
          }
          tri(rings[3][i],rings[3][k],[x+.052*j*w,h*(j+1)/layers,z],grey(tint+23),S);
        }
      }
    }
    stack(-.07,-.055,.43,.43,1,high?3+seed%2:2,10);
    // A cleaved face and a fan of progressively smaller fallen fragments.
    stack(.26,.14,.22,.26,.51+rnd(4,8)*.32,high?2:1,24);
    for(let i=0;i<(high?5:3);i++) {
      const a=i*2.4+seed, r=.07+.085*rnd(i,8);
      stack(.395*Math.cos(a),.4*Math.sin(a),r,r*.85,r*(.65+rnd(i,3)),1,33+i*7);
    }
  });
}

export function wildTree(name,variant,snow) {
  const pine=name.startsWith('pine'), willow=name.startsWith('willow');
  if (!pine && !willow && !name.startsWith('dead')) return villageTree(name,variant+3);
  const bark=pine?[104,72,47]:willow?[112,89,51]:[117,92,73];
  const seed=variant*133+name.length*17, rnd=i=>hash(i,seed,17);
  return sculpture(g=>{
    const {limb,tri}=g, base=[0,0,0], knee=[.09,.6,-.04];
    const fork=[pine?-.04:-.19,1.42,.1],top=[.12,pine?3.83:2.85,-.11];
    for(let i=0;i<6;i++) {
      const a=i*TAU/6+rnd(i)*.42,heel=polar(base,a,.35,.13);
      limb([0,.41,0],heel,.16,.082,bark,W,5);
      limb(heel,polar(base,a+.3,.57+.37*rnd(i+9),.018),.094,.018,tone(bark,.82),W,4);
    }
    limb(base,knee,.31,.21,bark,W,7);
    limb(knee,fork,.22,.164,bark,W,7);
    limb(fork,top,.17,.039,bark,W,6);
    if (pine) {
      for(let j=0;j<4;j++) {
        const reach=1.09-.166*j, y=1.09+j*.72, mid=[-.07+.047*j,y,.06-.035*j];
        const green=tone([52,113,79],.76+.1*j);
        for(let i=0;i<7;i++) {
          const a=i*TAU/7+j*1.9+seed;
          const end=polar(mid,a,reach*(.8+.32*rnd(i+12*j)),-.38*rnd(i+5));
          const crest=polar(mid,a,reach*.42,.35);
          const l=polar(mid,a-.46,reach*.59,.06), r=polar(mid,a+.46,reach*.59,.06);
          const tip=polar(mid,a,.06,j===3?.93:.7);
          if (j<2 && i%2===0) limb(mid,end,.062,.016,bark,W,4);
          tri(mid,l,end,tone(green,.64),F);tri(mid,end,r,tone(green,.59),F);
          tri(crest,l,end,green,F);tri(crest,end,r,tone(green,1.21),F);
          const dust=snow && (j===3 || rnd(i+j*15)>.42);
          const light=dust?[210,226,238]:tone(green,1.18);
          tri(tip,l,crest,light,dust?CLS.SNOW:F);tri(tip,crest,r,tone(light,.89),dust?CLS.SNOW:F);
        }
      }
      return;
    }
    for(let i=0;i<8;i++) {
      const a=2.4*i+seed,t=i/8, r=1.27-.49*t+.26*rnd(i);
      const start=fork.map((v,k)=>v+(top[k]-v)*t);
      const joint=polar(start,a,r*.6,.32+.25*rnd(i+13)),end=polar(joint,a+.31,r*.45,.34+.46*rnd(i+10));
      const twig=polar(joint,a-.72,r*.48,.34);
      limb(start,joint,.127,.084,bark,W,5);limb(joint,end,.085,.026,bark,W,5);
      limb(joint,twig,.05,.016,bark,W,4);
      if (!willow) {
        limb(end,polar(end,a-.53,.19,.36),.032,.009,tone(bark,1.3),W,4);
        continue;
      }
      const green=tone([105,148,65],.79+.31*rnd(i+4));
      spray(g,end,.73,.53,green,seed+i);
      spray(g,twig,.48,.39,tone(green,.94),seed+30+i);
      for(let k=0;k<5;k++) {
        const angle=a+(k-2)*.51, reach=.89+1.1*rnd(i*6+k);
        const p=polar(end,angle,.32,.04),q=polar(p,angle,.22,-reach*.43);
        const v=polar(q,angle,.07,-reach*.57);
        const left=polar(q,angle-1.57,.14),right=polar(q,angle+1.57,.14);
        tri(p,left,right,tone(green,.75),F);tri(left,right,v,tone(green,1.12),F);
      }
    }
    if(willow) spray(g,top,.98,.81,[128,161,72],seed+11);
  });
}

const brass=[216,153,65], iron=[73,81,92], bone=[211,193,154], oak=[123,73,43];
const sides=[-1,1];
// A regional crown sits at the old beam socket. Its entire central span
// starts above the opening. Only the outside buttresses reach the ground.
export function portal(region) {
  return sculpture(g=>{
    const {box,limb,tri,quad}=g;
    const bar=(x,y,w,h,c,tag=S,z=.1,d=1.12)=>box(x,y,z,w,h,d,c,tag);
    const rod=(x,y,u,v,r,c,tag=M,z=.78,end=r)=>limb([x,y,z],[u,v,z],r,end,c,tag,6);
    const stud=(x,y,r,c,tag=M,z=.81)=>limb([x,y,z-.12],[x,y,z+.06],r,r*.88,c,tag,8);
    const disk=(x,y,r,c)=>{
      stud(x,y,r,iron,S);stud(x,y,r*.79,brass,M,.91);stud(x,y,r*.54,c,CLS.CRYSTAL,1);
    };
    const spire=(x,y,h,r,c,t=S)=>limb([x,y,.24],[x*1.09,y+h,.23],r,.018,c,t,5);
    const pitch=(color,rise,tag)=>{
      for(const s of sides) {
        const x=s*2.02;
        quad([x,.52,-.62],[x,.52,.72],[0,.52+rise,.72],[0,.52+rise,-.62],color,tag);
        tri([x,.52,.69],[0,.52,.69],[0,.52+rise,.69],tone(color,.74),tag);
        rod(x,.52,0,.52+rise,.106,tone(color,1.31),tag);
      }
    };
    const wood=['fen','wild','rust','coast','reef','quilt'].includes(region);
    const stone=wood?oak:region==='dunes'||region==='gold'? [190,140,87]:
      region==='ash'?[75,60,68]:region==='frost'?[132,161,183]:[125,126,133];
    const material=wood?W:S;
    bar(0,.29,3.52,.58,stone,material);
    bar(0,.08,3.66,.15,tone(stone,1.35),material,.12,1.2);
    for(const s of sides) {
      const x=1.59*s;
      bar(x,-1.55,.31,3.14,tone(stone,.86),material,.22,.91);
      for(const y of [-2.95,-.49,.42]) bar(x,y,.53,.23,tone(stone,1.33),material,.2,1.04);
      for(const y of [-2.75,-.62,.25]) stud(x,y,.086,brass);
      // Wide bowls stay centred on the two existing fire stands.
      limb([1.2*s,-2.39,.49],[1.2*s,-2.2,.49],.17,.34,iron,M,8);
      limb([1.2*s,-2.22,.49],[1.2*s,-2.16,.49],.34,.34,brass,M,8);
    }
    switch(region) {
      case 'peaks':
        for(let i=-2;i<=2;i++) {
          const h=1.36-.31*Math.abs(i);
          bar(i*.67,.5+h/2,.61,h,iron,M);
          bar(i*.67,.51+h,.66,.14,[158,158,158]);
          bar(i*.67,.72,.11,.46,brass,M,.72,.09);
        }
        for(const s of sides) rod(0,.2,1.36*s,1.32,.1,brass);
        disk(0,.53,.42,[255,184,73]);break;
      case 'fen':
        pitch([136,112,60],.79,W);
        for(let i=-8;i<=8;i++) {
          const x=i*.218;
          rod(x,.56+.71*(1-Math.abs(i)/9),x*1.12,.14-.58*hash(i,13),.094,
            tone([135,146,73],.61+.54*hash(i,32)),F,.84,.02);
        }
        for(const s of sides) rod(s*1.54,-2.93,s*2.12,1.21,.14,oak,W,.68,.065);
        disk(0,.42,.36,[91,218,155]);break;
      case 'coast':
        for(const s of sides) {
          rod(0,.51,s*1.71,.73,.18,oak,W);
          rod(s*1.71,.73,s*2.16,1.55,.15,oak,W,.79,.05);
          tri([0,1.91,.14],[s*1.48,.73,.2],[0,.7,.14],s>0?bone:[83,144,152],CLS.CLOTH);
        }
        rod(0,.37,0,2.12,.066,oak,W); disk(0,.43,.34,[63,167,195]);break;
      case 'dunes':
        for(let j=0;j<4;j++) bar(0,.65+j*.28,3.56-j*.71,.3,tone(stone,1+j*.09));
        for(const s of sides) {
          bar(s*1.75,-1,.59,3.92,stone);spire(s*1.75,.95,.83,.44,brass,M);
          bar(s*1.75,-.35,.61,.32,[46,124,131],M,.12,1.2);
        }
        disk(0,.9,.55,[56,189,173]);break;
      case 'frost':
        pitch([188,216,236],1.35,CLS.SNOW);
        for(let i=-5;i<=5;i++) {
          const x=i*.32;
          limb([x,.64,.8],[x,.02-.32*hash(i,2),.8],.135,.009,[146,218,250],CLS.CRYSTAL,5);
        }
        for(const s of sides) spire(s*1.56,.58,1.1,.32,[135,206,246],CLS.CRYSTAL);
        disk(0,1.04,.33,[185,247,255]);break;
      case 'wild': case 'rust':
        for(const s of sides) {
          rod(s*1.87,-3.29,s*1.43,.27,.31,oak,W,.68,.18);
          rod(s*1.43,.27,-s*.28,1.23,.2,oak,W,.68,.084);
          rod(s*1.43,.27,s*1.88,1.68,.14,oak,W,.67,.03);
          for(let i=0;i<3;i++) {
            const x=s*(.37+i*.69);
            spray(g,[x,1.12+.38*Math.cos(i*3),.39],.63,.49,
              region==='wild'?[74,141,64]:tone([199,77,33],1+.12*i),132+i);
            if(region==='rust') rod(x,1.06,x,.05-i*.31,.069,brass,M,.9,.03);
          }
        }
        if(region==='rust') pitch([152,55,38],.73,CLS.ROOF);
        disk(0,.45,.37,region==='wild'?[146,215,74]:[228,109,42]);break;
      case 'ash': case 'veil':
        for(let i=-3;i<=3;i++) {
          const x=i*.53,h=region==='ash'?.57+.16*i*i:1.94-.36*Math.abs(i);
          spire(x,.47,h,.42,region==='ash'?tone([99,66,69],1+.12*i):tone([107,101,197],1+.07*i),region==='ash'?S:CLS.CRYSTAL);
          bar(x,.35,.09,.43,region==='ash'?[249,94,28]:[145,194,247],CLS.CRYSTAL,.69,.09);
        }
        disk(0,.58,.4,region==='ash'?[255,88,22]:[174,115,244]);break;
      case 'moor':
        bar(0,.64,4.1,.26,[99,119,120]);
        for(let i=-2;i<=2;i++) bar(i*.84,.97,.46,.56,[145,145,138]);
        for(const s of sides) bar(s*1.52,-.45,.49,1.85,[121,49,69],CLS.CLOTH,.83,.07);
        disk(0,.48,.33,[154,196,204]);break;
      case 'gold':
        pitch([208,145,57],.63,CLS.ROOF);
        for(let j=-4;j<=4;j++) rod(0,.75,1.43*Math.sin(j*.36),.77+1.21*Math.cos(j*.36),.078,brass,M,.89,.02);
        disk(0,.78,.52,[250,199,70]);break;
      case 'bone':
        for(const s of sides) for(let i=0;i<3;i++) {
          const x=s*(1.33+i*.31),h=1.87-i*.25;
          rod(x,-1.02,x*1.11,h-.56,.17,bone,S,.86,.12);
          rod(x*1.11,h-.56,x*.64,h,.12,bone,S,.86,.012);
        }
        stud(0,.78,.56,bone,S);
        for(const s of sides) stud(s*.19,.81,.124,[42,34,36],S,.95);
        bar(0,.4,.47,.28,bone,S,.82,.22);break;
      case 'spore':
        for(let i=-2;i<=2;i++) {
          const x=i*.78,h=1.55-.34*Math.abs(i);
          rod(x,.39,x,h,.12,bone,S,.1);
          limb([x,h,.1],[x,h+.4,.1],.71,.21,i%2?[63,168,175]:[172,93,200],CLS.CRYSTAL,9);
          stud(x,h,.12,[250,203,151],CLS.CRYSTAL);
        } break;
      case 'reef':
        for(let i=-5;i<=5;i++) {
          const a=i*.24;
          rod(0,.29,1.9*Math.sin(a),.32+1.83*Math.cos(a),.076,
            i%2?[100,186,170]:[236,151,122],S,.62,.24);
        }
        disk(0,.48,.41,[202,237,222]);break;
      case 'hour':
        for(const s of sides) {
          rod(s*.94,.27,-s*.94,1.93,.12,brass);
          bar(s*1.08,1.14,.13,1.75,iron,M);
        }
        bar(0,1.99,2.62,.19,brass,M);
        tri([-.64,1.72,.84],[.64,1.72,.84],[0,1.06,.84],bone,CLS.SAND);
        disk(0,.49,.32,brass);break;
      case 'quilt':
        for(let i=-3;i<=3;i++) {
          const x=i*.51;
          bar(x,.73,.5,.73+(3-Math.abs(i))*.27,i%2?[167,67,88]:[83,149,164],CLS.CLOTH,.31,1);
          stud(x,.68,.105,bone,W,.93);
          rod(x,.43,x,-.05-.32*(i%2===0),.055,brass,W,.94);
        } break;
      case 'ink':
        for(const s of sides) {
          rod(0,.69,1.85*s,1.23,.23,bone,S,.42);
          rod(0,.36,1.91*s,.91,.09,[119,48,51],W,.73);
          for(let i=0;i<4;i++) rod(s*(.28+i*.4),.7+i*.1,s*(.62+i*.4),1.65-i*.18,.07,iron,M,.55,.013);
        }
        stud(0,.51,.28,[183,39,41],M,.92);break;
      case 'mimic':
        // The gable is on the wrong end, and there is a door in the roof.
        pitch([104,146,204],.94,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.41,.17,i%2?[240,200,120]:[232,134,118],W);
        for(const s of sides) { rod(1.5*s,-1.1,1.5*s,1.05,.09,[246,236,220],W); stud(1.5*s,1.12,.16,[132,196,164],W); }
        break;
      case 'lune':
        // A roof the colour of night, a row of small lights, and a crescent for a weathercock.
        pitch([64,76,150],.98,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.41,.13,i%2?[255,226,132]:[200,214,255],CLS.EMISSIVE);
        for(const s of sides) { rod(1.52*s,-1.1,1.52*s,1.12,.08,brass); stud(1.52*s,1.2,.17,[255,232,150],CLS.EMISSIVE); }
        for(let i=0;i<6;i++) { const a=-1.9+i*.76; rod(Math.cos(a)*.3,1.62+Math.sin(a)*.3,Math.cos(a+.76)*.3,1.62+Math.sin(a+.76)*.3,.1,[255,232,150],CLS.EMISSIVE,.4); }
        break;
      case 'cache':
        // A roof like a quilt pulled up to the chin, lanterns along the eaves, and a hand for a weathercock: over there.
        pitch([184,100,60],1,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.41,.15,i%2?[255,206,112]:[108,138,96],i%2?CLS.EMISSIVE:W);
        for(const s of sides) { rod(1.5*s,-1.1,1.5*s,1.18,.09,[118,80,52],W); stud(1.5*s,1.24,.18,[255,214,124],CLS.EMISSIVE); }
        rod(0,1.2,0,1.86,.07,iron,M); rod(-.34,1.86,.44,1.86,.13,[244,222,178],W); rod(.42,1.86,.78,1.86,.07,[244,222,178],W);
        break;
      case 'savoir':
        // A blue slate roof with its labels hung out, and a weathercock shaped like a question.
        pitch([78,110,176],1.04,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.33,.19,i%2?[252,240,206]:[244,206,120],W);
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.9,.05,[216,74,60],W); stud(1.7*s,-1.06,.3,[252,240,206],W); }
        rod(0,1.2,0,1.62,.07,[150,100,66],W); stud(0,1.64,.13,[255,200,90],CLS.EMISSIVE);
        rod(0,1.82,0,1.96,.09,[255,208,100],CLS.EMISSIVE); rod(0,1.96,.26,2.16,.09,[255,208,100],CLS.EMISSIVE); rod(.26,2.16,0,2.38,.09,[255,208,100],CLS.EMISSIVE); rod(0,2.38,-.26,2.2,.09,[255,208,100],CLS.EMISSIVE);
        break;
      case 'bravo':
        // A striped fairground roof with its bunting out, and a golden cup on the ridge.
        pitch([214,96,70],1.04,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.33,.17,i%2?[255,238,196]:[244,188,70],W);
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.86,.05,[190,140,90],W); stud(1.7*s,-1.02,.26,s<0?[220,70,60]:[70,130,200],W); }
        rod(0,1.2,0,1.6,.07,[150,100,66],W); stud(0,1.66,.12,[255,205,80],CLS.EMISSIVE);
        rod(0,1.74,0,1.92,.09,[255,208,90],CLS.EMISSIVE); stud(0,2.14,.3,[255,208,90],CLS.EMISSIVE); rod(-.3,2.36,.3,2.36,.07,[255,240,170],CLS.EMISSIVE);
        rod(-.46,2.3,-.3,2.02,.06,[240,188,70],CLS.EMISSIVE); rod(.46,2.3,.3,2.02,.06,[240,188,70],CLS.EMISSIVE);
        break;
      case 'appel':
        // A lilac roof with a little belfry and its bell, and a blank name board over the door.
        pitch([150,126,188],1.04,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.33,.16,i%2?[244,236,216]:[216,116,94],W);
        for(const s of sides) { rod(.42*s,1.1,.42*s,1.86,.08,[120,92,70],W); stud(1.6*s,-.5,.18,[255,226,160],CLS.EMISSIVE); }
        rod(-.56,1.9,.56,1.9,.09,[120,92,70],W); rod(-.56,1.94,0,2.3,.07,[216,116,94],W); rod(.56,1.94,0,2.3,.07,[216,116,94],W);
        stud(0,1.52,.34,[232,190,96],W); stud(0,1.34,.38,[212,166,80],W); stud(0,1.14,.11,[132,132,148],W);
        stud(0,2.42,.12,[255,226,160],CLS.EMISSIVE);
        rod(-.5,.62,.5,.62,.22,[250,248,240],W); stud(0,.62,.07,[216,116,94],W);
        break;
      case 'franc':
        // A white roof with nothing hidden under it: red tiles round the edge, a great round
        // window to be seen through, and a balance on the ridge, level.
        pitch([214,220,228],1.02,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.33,.16,i%2?[200,60,62]:[250,248,240],W);
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.9,.09,[250,248,240],W); stud(1.62*s,-.42,.19,[196,230,255],CLS.EMISSIVE); }
        stud(0,.92,.42,[244,200,96],W); stud(0,.94,.3,[196,230,255],CLS.EMISSIVE);
        rod(0,1.4,0,2.14,.07,[120,96,70],W); rod(-.62,2.08,.62,2.08,.06,[244,200,96],W);
        for(const s of sides) { rod(.6*s,2.08,.6*s,1.74,.025,[244,200,96],W); stud(.6*s,1.7,.17,[250,220,130],W); }
        stud(0,2.22,.11,[232,80,82],CLS.EMISSIVE);
        break;
      case 'craie':
        // A school roof of blue slates covered in sums, a bell in its little frame and posters under the eaves.
        pitch([74,100,112],1.02,CLS.ROOF);
        for(let i=-3;i<=3;i++){ rod(.46*i,.42,.46*i+.22,.42,.03,[248,246,238],W); if(i%2) rod(.46*i-.1,.72,.46*i+.14,.72,.03,[246,176,176],W); }
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.9,.09,[222,212,196],W); stud(1.62*s,-.44,.2,s<0?[214,84,74]:[90,140,210],W); }
        for(const u of [-.3,.3]) rod(u,1.4,u,2.06,.07,[160,112,70],W); rod(-.38,2.08,.38,2.08,.08,[180,128,80],W);
        stud(0,1.78,.24,[240,196,90],W); rod(0,1.66,0,1.5,.03,[90,80,90],W);
        break;
      case 'seuil':
        // A bright tiled roof with every skylight propped open, a weathercock and washing on the ridge.
        pitch([92,132,196],1.0,CLS.ROOF);
        for(let i=-2;i<=2;i++){ stud(.62*i,.56,.17,[250,244,232],W); rod(.62*i,.56,.62*i+.3,.98,.05,[250,244,232],W); }
        for(const s of sides) { rod(1.66*s,-.2,1.72*s,-.9,.09,[240,236,224],W); }
        rod(0,1.5,0,2.2,.05,[90,80,90],W); rod(-.34,2.02,.34,2.02,.045,[240,196,90],W); stud(.3,2.16,.13,[240,196,90],W);
        rod(-1.1,1.34,1.1,1.34,.025,[250,246,236],W); for(const [u,c] of [[-.66,[204,76,60]],[-.1,[250,246,236]],[.52,[230,164,56]]]) stud(u,1.16,.16,c,W);
        break;
      case 'coque':
        // An eggshell roof with a padded band, one great egg on the ridge and straw at both ends.
        pitch([228,206,164],1.02,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.33,.17,i%2?[250,244,230]:[84,140,140],W);
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.9,.09,[248,240,222],W); for(let i=0;i<3;i++) rod(1.46*s,.5+i*.06,1.86*s,.42+i*.12,.04,[224,180,80],W); }
        stud(0,1.52,.34,[252,246,230],W); stud(0,1.86,.24,[252,248,236],W); rod(-.2,1.62,0,1.74,.05,[120,84,56],W); rod(0,1.74,.18,1.6,.05,[120,84,56],W);
        stud(0,2.16,.09,[255,208,90],CLS.EMISSIVE);
        break;
      case 'accord':
        // A terracotta roof with two weathercocks that look the same way, and green shutters.
        pitch([196,98,76],1.04,CLS.ROOF);
        for(let i=-3;i<=3;i++) stud(.5*i,.33,.16,i%2?[255,236,206]:[120,160,104],W);
        for(const s of sides) { rod(1.66*s,-.2,1.7*s,-.9,.06,[110,148,96],W); rod(.7*s,.95,.7*s,1.5,.06,[96,74,70],W); stud(.7*s,1.6,.16,[214,150,90],W); stud(.7*s+.18,1.74,.11,[214,150,90],W); rod(.7*s-.26,1.62,.7*s-.08,1.84,.07,[196,98,76],W); }
        rod(0,1.2,0,1.66,.07,[150,100,66],W); stud(0,1.72,.13,[255,205,96],CLS.EMISSIVE);
        rod(-.34,2.1,.34,2.1,.08,[255,214,120],CLS.EMISSIVE); rod(-.34,2.36,.34,2.36,.08,[255,214,120],CLS.EMISSIVE);
        break;
      case 'housse':
        // A roof under its sheet, tied down at the four corners; a paper lantern at each end, unlit no more.
        pitch([206,100,130],1.04,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.33,.2,i%2?[246,238,220]:[226,214,196],W);
        for(const s of sides) { rod(1.66*s,-1,1.5*s,.34,.11,[246,238,220],W); stud(1.66*s,-1.12,.2,[255,176,110],CLS.EMISSIVE); stud(1.66*s,-1.34,.12,[255,214,130],CLS.EMISSIVE); }
        rod(0,1.2,0,1.9,.07,[150,100,66],W); stud(0,1.98,.2,[255,200,90],CLS.EMISSIVE); rod(-.5,1.55,.5,1.55,.05,[150,100,66],W); stud(-.5,1.45,.14,[255,120,150],CLS.EMISSIVE); stud(.5,1.45,.14,[255,120,150],CLS.EMISSIVE);
        break;
      case 'rebours':
        // A bakery roof of round tiles the colour of crust, a chimney that draws its smoke back in,
        // and a loaf sat on the ridge.
        pitch([214,132,84],1.08,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.34,.2,i%2?[246,190,112]:[222,150,90],W);
        for(const s of sides) { rod(1.62*s,-1,1.5*s,.3,.1,[255,240,216],W); stud(1.62*s,-1,.17,[216,72,60],W); }
        rod(.95,.4,.95,1.6,.18,[190,120,104],W); stud(.95,1.66,.22,[232,224,226],W); stud(.95,1.98,.14,[232,224,226],W);
        stud(0,1.3,.36,[240,176,80],W); stud(0,1.56,.2,[240,176,80],W); stud(-.3,1.24,.22,[228,158,66],W); stud(.3,1.24,.22,[228,158,66],W);
        break;
      case 'murmure':
        // A quilt for a roof, turned down at one corner; a bobble on top, and a crescent that is a lamp.
        pitch([150,164,206],1.04,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.36,.17,i%2?[250,242,232]:[226,150,162],W);
        for(const s of sides) { rod(1.62*s,-1,1.5*s,.3,.1,[250,242,232],W); stud(1.62*s,-1,.16,[226,150,162],W); }
        stud(0,1.34,.3,[250,244,236],W); stud(.9,.62,.18,[240,206,140],W); stud(-.9,.62,.18,[170,196,150],W);
        stud(0,.72,.3,[255,232,170],CLS.EMISSIVE); stud(.12,.8,.24,[150,164,206],CLS.ROOF);
        break;
      case 'quai':
        // Slates, an iron canopy with its scalloped edge, and a clock in the gable. Five minutes, it says.
        pitch([74,96,136],1,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.38,.15,i%2?[246,236,214]:[208,78,66],W);
        for(const s of sides) { rod(1.5*s,-1.1,1.5*s,.9,.08,iron,M); rod(1.5*s,.9,1.12*s,.36,.07,iron,M); }
        stud(0,.86,.36,[250,240,212],CLS.EMISSIVE); rod(0,.86,0,1.1,.05,iron,M); rod(0,.86,.14,.8,.05,iron,M);
        rod(0,1.2,0,1.8,.07,iron,M); rod(0,1.72,.62,1.86,.12,[214,74,62],W); stud(-.06,1.66,.13,[110,240,150],CLS.EMISSIVE);
        break;
      case 'feast':
        pitch([157,56,42],1.04,CLS.ROOF);
        for(let i=-4;i<=4;i++) stud(.4*i,.41,.2,i%2?bone:[211,79,58],S);
        for(const s of sides) {
          rod(1.54*s,-1.1,1.54*s,1.27,.095,brass);
          for(let i=-1;i<=1;i++) rod(s*1.54,1.23,s*1.54+.2*i,1.74,.06,brass);
        } break;
    }
  });
}

// Fitted into existing authored monuments, not into furniture or puzzle props.
const ruins=new Set(['column','arch','brokenarch','corner','brokenwall']);
export function monument(name,v) {
  return sculpture(({box,limb,quad})=>{
    const tint=i=>grey(Math.round(105+49*hash(i,35,v)));
    const block=(x,y,z,w,h,d,i)=>box(x,y,z,w,h,d,tint(i),S);
    if (name==='column') {
      for(const [h,w,y] of [[.21,1.42,.11],[.18,1.19,.3],[.15,1.12,3.18],[.28,1.43,3.4]])
        block(0,y,0,w,h,w,Math.round(y*19));
      for(let i=0;i<4;i++) {
        const y=.38+i*.68;
        limb([0,y,0],[0,y+.66,0],.492-.025*i,.474-.025*i,tint(i),S,10);
        for(let k=0;k<8;k++) {
          const a=k*TAU/8;
          limb(polar([0,y,0],a,.469-.025*i),polar([0,y+.66,0],a,.45-.025*i),.065,.064,grey(161),S,4);
        }
      }
      for(const y of [.54,2.91,3.11]) limb([0,y,0],[0,y+.1,0],.619,.617,[164,128,77],M,10);
      for(let i=0;i<4;i++) {
        const a=(i+.5)*TAU/4;
        limb(polar([0,3.53,0],a,.62),polar([0,3.79,0],a,.62),.134,.074,grey(158),S,6);
      }
    } else if (name==='arch'||name==='brokenarch') {
      const broken=name==='brokenarch';
      for(const s of sides) {
        const x=s*1.36, count=broken && s>0 ? 2 : 5;
        block(x,.14,0,1,.28,1.12,11);
        for(let i=0;i<count;i++) block(x,.47+i*.39,0,.72,.375,.87,i+s*10);
        block(x,.36+count*.39,0,.96,.21,1.02,23);
        if(count===5) box(x,2.14,.46,.48,.13,.08,[164,136,73],M);
      }
      // Radial voussoirs, including a deeper keystone. A broken arch ends
      // at the fracture; never leave blocks floating across its lost span.
      for(let i=broken?7:0;i<11;i++) {
        const a=(i+.018)*Math.PI/11,b=(i+.982)*Math.PI/11;
        const ring=z=>[[a,.98],[a,i===5?1.94:1.76],[b,i===5?1.94:1.76],[b,.98]]
          .map(([t,r])=>[Math.cos(t)*r,2.39+Math.sin(t)*r,z]);
        const front=ring(i===5?.64:.49),back=ring(-.49);
        quad(...front,tint(i),S);quad(...back,tint(i),S);
        for(let j=0;j<4;j++) {
          const k=(j+1)%4;
          quad(front[j],front[k],back[k],back[j],tone(tint(i),j===1?1.17:.79),S);
        }
      }
    } else {
      const corner=name==='corner',wall=corner||name==='brokenwall';
      const rows=wall?5:2;
      for(let y=0;y<rows;y++) {
        const n=wall ? 5-Math.max(0,y-1) : 2;
        for(let i=0;i<n;i++) {
          const x=-.8+i*.4+(y%2?.085:0);
          block(x,y*.27+.131,0,.391,.258,.53+.052*hash(i,y,v),11*y+i);
          if(corner && i>0) block(-.8,y*.27+.131,.1+i*.41,.53,.25,.393,31*y+i);
        }
      }
      if(wall) for(let i=0;i<4;i++) {
        const x=-.86+i*.114;
        limb([x,1.29,.31],[x+.1,.46+.64*hash(i,v),.34],.08,.019,[66,107,54],F,4);
      }
    }
  });
}

// One packed rail per existing run, with capped piles, cross-bracing,
// drooping double ropes and two turns of lashing around each post.
export function bridgeRail(span) {
  return sculpture(({box,limb})=>{
    const n=Math.max(2,Math.round(span/1.76)), dx=(span-.32)/n;
    const rope=[194,148,87],wood=[131,80,49];
    box(0,.14,0,span,.22,.32,wood);
    for(let i=0;i<=n;i++) {
      const x=-span/2+.16+dx*i;
      box(x,.295,0,.29,1.79,.34,tone(wood,.83+hash(i,n)*.34));
      box(x,1.14,0,.38,.13,.41,iron,M);
      box(x,1.24,0,.29,.089,.32,brass,M);
      for(const y of [.76,.89]) box(x,y,0,.34,.073,.39,rope);
      if(i===n) continue;
      for(const h of [.59,.99]) {
        const p=t=>[x+t*dx,h-.18*4*t*(1-t),0];
        for(let j=0;j<4;j++) limb(p(j/4),p((j+1)/4),.052,.052,rope,W,5);
      }
      for(const s of sides) limb([x+dx/2,-.09,0],[x+(s>0?dx:0),.48,0],.077,.081,wood,W,4);
    }
  });
}

function deckBoards(n) {
  return sculpture(({box})=>{
    for(let i=0;i<n*3;i++) {
      const x=-n/2+(i+.5)/3;
      box(x,-.042,0,.313,.12,.989,tone([136,88,57],.83+.34*hash(i,5,n)),W);
      if(i%2===0) for(const s of sides) box(x,.023,.365*s,.067,.017,.068,iron,M);
    }
  });
}

export function bridgeDecks(objects,area,lib,ground) {
  const rows=new Map();
  for(const o of objects) if(o.rail) {
    const y=Math.floor(o.z);
    for(let x=o.x-o.rail/2;x<o.x+o.rail/2;x++) for(const s of sides) {
      for(let k=1;k<=6;k++) {
        const j=y+s*k;
        if(area.blocked[j]?.[x]!==false||area.colors[j][x]!=='wood') break;
        if(!rows.has(j)) rows.set(j,new Set());
        rows.get(j).add(x);
      }
    }
  }
  const decks=[];
  for (const [y,xs] of rows) {
    // Include the last board on a bank, even when the rail ends earlier.
    for(const u of [...xs]) for(const x of [u-1,u+1])
      if(area.blocked[y][x]===false && area.colors[y][x]==='wood') xs.add(x);
  }
  for(const [y,xs] of rows) for(const x of [...xs].sort((a,b)=>a-b)) {
    if(!xs.has(x)) continue;
    let n=0;
    while(n<8 && xs.delete(x+n)) n++;
    const detail=cache(lib,'block:deck'+n,()=>deckBoards(n));
    decks.push({model:'block',x:x+n/2,y:ground.heightAt(x+n/2,y+.5),z:y+.5,detail,
      yaw:0,scale:[1,1,1],radius:n/2+1});
  }
  return decks;
}

export function fieldDetail(o,lib,area,zone,seed) {
  const role=o.landscape;
  if (o.detail) return o;
  const v=Math.floor(seed*4),name=o.model;
  if (o.rail) {
    const span=Math.min(9,o.rail);
    const detail=cache(lib,'fence:rope'+span,()=>bridgeRail(span));
    return {...o,detail,scale:[o.rail/span,1,1]};
  }
  if(o.stonework||ruins.has(name)) {
    const detail=cache(lib,name+':masonry'+v,()=>fitted(monument(name,v),lib.size(name)));
    return {...o,detail,cls:undefined};
  }
  if (role==='lintel') {
    const region=area.region || area.id.split('.')[0];
    const detail=cache(lib,'block:portal:'+region,()=>portal(region));
    return {...o,detail,scale:[1,1,1],cls:undefined,tint:undefined,radius:6};
  }
  if (role==='tree'||role==='giant') {
    const oldForm=treeForm(o,area,zone,seed);
    if(oldForm) {
      const detail=cache(lib,name+':'+oldForm+v,()=>fitted(oldTree(oldForm,v),lib.size(name)));
      return {...o,detail,oldForm};
    }
    const snow=zone==='snow' && name.startsWith('pine');
    const detail=cache(lib,name+':canopy'+v+(snow?'s':''),()=>fitted(wildTree(name,v,snow),lib.size(name)));
    return {...o,detail,...(snow?{tint:undefined}:{})};
  }
  if (role==='ridge'||role==='boulder') {
    const size=lib.size(name),high=role==='ridge';
    if(size[1]*o.scale[1]<1.05) return o;
    const detail=cache(lib,name+':bed'+v+Number(high),()=>fitted(outcrop(v,high),size));
    return {...o,detail};
  }
  return o;
}
