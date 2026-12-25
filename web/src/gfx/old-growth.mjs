// Exploration meshes. All variants share the same materials and wind shader
// as the rest of the landscape; none of the new plants is a map obstacle.
import { sculpture, spray } from './clairval.mjs';
import { hash } from './world-scene.mjs';
import { CLS } from './materials.mjs';

const TAU=2*Math.PI, W=CLS.WOOD, G=CLS.GRASS, F=CLS.FLOWER;
const tint=(c,f)=>c.map(v=>Math.min(255,Math.round(v*f)));
const at=([x,y,z],a,d,h=0)=>[x+d*Math.cos(a),y+h,z+d*Math.sin(a)];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function treeForm(o,area,zone,seed) {
  if(area.plain || area.overview || !['forest','wild.wild','fen.wild'].includes(area.id)) return null;
  if(o.model.startsWith('dead')) return 'snag';
  if(area.id==='forest' && area.partAt?.(o.x,o.z)?.id!=='woods') return null;
  if(zone!=='darkwood' && zone!=='wild') return null;
  if(o.model.startsWith('ancient') || o.landscape==='giant') return 'elder';
  return o.model.startsWith('oak') && seed<.58 ? 'oak' : null;
}

// The living crown grows in offset fans. Leave the crotches and a stretch
// of the sunward limbs exposed instead of filling in a single dome.
export function oldTree(form,variant) {
  const snag=form==='snag', elder=form==='elder';
  const rand=(i,j)=>hash(i+19,j,407+variant*53);
  const wood=snag?[152,117,92]:elder?[155,99,58]:[145,94,55];
  const green=elder?[87,151,83]:[127,170,76], moss=[116,154,59];
  return sculpture(g=>{
    const {tri,quad,limb}=g;
    const base=[0,0,0], handed=variant%2?1:-1;
    const trunk=[base,[.056,.45,.025],[-.19*handed,1.21,.08],[.09*handed,2.04,-.09],
      [.34*handed,2.65,.09],[.16*handed,3.32,-.12]];
    const girth=snag ? .69 : elder ? 1 : .79;
    // Twist the flutes up the bole. The creases continue through the
    // root fans and are dark even when the tree faces the sun.
    const rings=trunk.map((p,j)=>Array.from({length:16},(_,i)=>
      at(p,i*TAU/16+j*.093,girth*[.86,.59,.45,.36,.26,.16][j]*(i%2 ? .76 : 1.09))));
    for(let i=0;i<16;i++) {
      const k=(i+1)%16;
      for(let j=0;j<5;j++) {
        const a=rings[j],b=rings[j+1];
        quad(a[i],a[k],b[k],b[i],tint(wood,(i%2 ? .69 : 1.12)*(.9+.24*rand(i,8))),W);
      }
      if(i%2) continue;
      const a=i*TAU/16, r=.98+.59*rand(i,1);
      const heel=at(base,a,r*.62,.15), toe=at(base,a-.33,r,.034);
      limb(rings[2][i],heel,.147*girth,.19*girth,tint(wood,.86),W,5);
      limb(heel,toe,.2*girth,.035,wood,W,5);
      limb(heel,at(base,a+.28,r*.93,.02),.115*girth,.019,tint(wood,.77),W,4);
      if(!snag) tri(at(heel,a,.08,.19),at(heel,a+.91,.17,.115),at(toe,a,-.07,.072),moss,G);
    }
    for(let i=0;i<(snag?7:8);i++) {
      const a=2.4*i+.7*variant+.32*rand(i,3), w=1.22+.55*rand(i,4);
      const start=trunk[1+Math.floor(i/2)];
      const elbow=at(start,a,w*.48,.34+rand(i,5)*.51);
      const wrist=at(elbow,a+handed*.45,w*.46,snag ? .69 : .22+rand(i,6)*.52);
      const tip=at(wrist,a-.18,.27,.39+rand(i,7)*.38);
      const spur=at(elbow,a-.71,.63,.52+rand(i,9)*.46);
      limb(start,elbow,.243*girth,.154*girth,wood,W,6);
      limb(elbow,wrist,.163*girth,.102*girth,tint(wood,1.11),W,5);
      limb(wrist,tip,.103*girth,.029,wood,W,5);
      limb(elbow,spur,.12*girth,.046,wood,W,5);
      if(snag) {
        limb(spur,at(spur,a-1.2,.39,.43),.054,.012,tint(wood,1.33),W,4);
        limb(wrist,at(wrist,a+.75,.36,.05),.072,.018,wood,W,4);
        if(i%2) limb(tip,at(tip,a+.53,.28,.31),.04,.009,wood,W,4);
      } else {
        const color=tint(green,.73+.39*rand(i,19)+i*.054);
        spray(g,tip,.54+.3*rand(i,11),.48,color,i+variant*11);
        if(i>1) spray(g,spur,.43+.16*rand(i,12),.38,tint(color,.86),i+37);
        if(i%2===0) spray(g,at(tip,a+.75,.58,-.17),.41,.24,tint(color,1.32),i+56);
        // Folded sunlit terminal leaves pick up the broken outline of each fan.
        for(let j=0;j<11;j++) {
          const b=j*2.4, u=at(tip,b,.33,.21), v=at(tip,b+.16,.62+.23*rand(i,j),.23+.2*rand(i,j+1));
          const center=mix(u,v,.54), c=tint(elder?[181,210,94]:[197,188,67],.7+.47*rand(j,i));
          tri(u,at(center,b+1.57,.104,.063),v,c,G);
          tri(u,v,at(center,b-1.57,.095),tint(c,.63),G);
        }
        // Pennants of trailing moss hang below the side shoots.
        for(let j=0;j<(elder?4:2);j++) {
          const p=at(spur,a+1.57,(j-1)*.14), l=Math.min(p[1]-.12,.6+rand(i,j+24)*1.13);
          const q=at(p,a+.5,.1,-l*.54), t=at(p,a,.04,-l);
          const c=tint(moss,.83+.62*rand(i,j+23));
          quad(p,at(p,a+1.57,.105),at(q,a+1.57,.076),q,c,G);
          tri(q,at(q,a+1.57,.076),t,tint(c,.84),G);
          for(let m=1;m<5;m++) {
            const root=mix(q,t,m*.18), dir=a+(m%2?1:-1);
            tri(root,at(root,dir,.17,-.058),at(root,dir,.11,-.18),tint(c,1.15),G);
          }
        }
      }
    }
    if(!snag) {
      spray(g,at(trunk[5],1,.13,.72),1.03,.85,tint(green,1.27),74+variant);
      spray(g,at(trunk[5],4,.55,.5),.84,.61,green,81+variant);
    } else limb(trunk[5],at(trunk[5],.7,.27,.53),.15,.026,wood,W,5);
    // Staggered shelves of amber bracket fungus on the broken bark.
    for(let i=0;i<6;i++) {
      const a=i*.59+variant,c=at(trunk[2],a,.4*girth,(i-2)*.174);
      const r=.16+.14*rand(i,31);
      for(let j=0;j<5;j++){
        const p=k=>at(c,a+(k-2.5)*.64,r,.047);
        tri(c,p(j),p(j+1),[233,146,62],F);
        tri(at(c,0,0,-.1),p(j),p(j+1),[155,71,34],F);
      }
    }
  });
}

// Individual pinnae on a curved rachis, or a woody spray with broad leaves.
function fronds(brush,magic) {
  return sculpture(({tri,limb})=>{
    for(let i=0;i<(brush?5:8);i++) {
      const a=i*2.4, h=(brush?1.16:.74)*(.65+.42*hash(i,51)), r=.47+.31*hash(i,52);
      const green=magic?[71,205,198]:brush?[154,193,68]:[86,179,92];
      const p=t=>at([0,0,0],a,r*t*t,h*(1.83*t-(brush ? .87 : 1.23)*t*t));
      for(let j=0;j<4;j++) {
        const u=p(j/4),v=p((j+1)/4);
        if(brush) limb(u,v,.025,.017,[134,92,49],W,3);
        else tri(at(u,a+1.57,.026),at(u,a-1.57,.026),v,tint(green,.78),G);
      }
      for(let j=1;j<=5;j++) for(const side of [-1,1]) {
        const t=.21+j*.126, u=p(t), width=(brush ? .27 : .185)*(1.23-t*.63);
        const b=a+side*(brush ? .94 : 1.26), tip=at(u,b,width,.115-.067*t);
        const mid=mix(u,tip,.54), k=brush ? .094 : .056;
        const l=at(mid,b+1.57,k,.042), right=at(mid,b-1.57,k,-.028);
        const c=tint(green,(.53+.62*t)*(.76+.42*hash(i,j)));
        tri(u,l,tip,c,G);tri(u,tip,right,tint(c,.72),G);
      }
      if(brush || magic) {
        const v=p(1), bud=magic?[138,255,238]:[251,149,46];
        for(let j=0;j<5;j++) tri(at(v,j*TAU/5,.069),at(v,(j+1)*TAU/5,.069),
          at(v,a,.02,magic ? .19 : .106),bud,magic?CLS.EMISSIVE:F);
      }
    }
  });
}

function parasol() {
  return sculpture(({tri,quad})=>{
    const N=28;
    const p=(i,r,y)=>at([0,0,0],i*TAU/N,r*(1+.096*Math.sin(i*TAU*6/N)),y+.23*r*Math.sin(i*TAU*3/N));
    for(let i=0;i<N;i++) {
      const ring=(r,h)=>[p(i,r,h),p(i+1,r,h)];
      const [a,b]=ring(.5,.18),[c,d]=ring(.43,.5),[e,f]=ring(.29,.84);
      const tag=CLS.CRYSTAL;
      tri([0,.26,0],a,b,i%2?[128,101,163]:[255,224,197],tag);
      quad(a,b,d,c,i%2?[123,140,168]:[175,186,201],tag);
      quad(c,d,f,e,i%3?[233,237,251]:[117,128,174],tag);
      tri(e,f,[0,1,0],i%3?[255,252,245]:[142,146,193],tag);
      if(i%3===0) {
        const gem=p(i+.5,.23,.943);
        tri(gem,p(i,.285,.873),p(i+1,.285,.873),[206,255,230],CLS.EMISSIVE);
        tri(p(i+.5,.341,.784),p(i,.285,.873),p(i+1,.285,.873),[130,228,237],CLS.EMISSIVE);
      }
      if(i%2===0) {
        const r=.465, top=p(i+.3,r,.38), bottom=p(i+.3,r,-.09-hash(i,7)*.66);
        tri(p(i,r,.27),p(i+.62,r,.27),bottom,[121,222,239],tag);
        tri(at(bottom,0,-.019),at(bottom,0,.019),at(bottom,0,0,-.084),[151,255,243],CLS.EMISSIVE);
        tri(top,p(i+1,.473,.35),p(i+.55,.422,.61),[147,237,251],CLS.EMISSIVE);
      }
    }
  });
}

export function understorey() {
  return {bracken:fronds(false,false),hazel:fronds(true,false),
    glassFern:fronds(false,true),veilCap:parasol()};
}

// Sample a narrow collar outside real trunks. Only unoccupied grass can
// host a contact plant; keep the road, water and quest objects untouched.
export function seedUnderstorey(scene,area,statics,occupied) {
  if(area.plain || area.overview || !['forest','wild.wild','fen.wild','spore.wild'].includes(area.id)) return;
  const {boardSalt:salt,heightAt}=scene.ground, count=statics.length;
  for(let j=0;j<count;j++) {
    const o=statics[j], cap=o.model==='veilCap';
    if(!cap && !o.oldForm && !(area.id==='fen.wild' && o.landscape==='tree' && o.model.startsWith('willow'))) continue;
    const seed=hash(o.x*100,o.z*100,salt);
    for(let i=0;i<(o.oldForm==='elder'?5:3);i++) {
      const a=seed*TAU+i*2.4, d=1.46+.81*hash(i,seed*71,salt);
      const x=Math.floor(o.x+d*Math.cos(a)),z=Math.floor(o.z+d*Math.sin(a)), id=z*scene.width+x;
      if(area.blocked[z]?.[x]!==false || occupied.has(id) || scene.plan[z][x][0]!==CLS.GRASS) continue;
      const roll=hash(x,z,salt+561), scale=.74+.52*roll;
      const brush=roll>.67 && !cap;
      const u=x+.34+.32*hash(x,z,572),v=z+.34+.32*hash(x,z,573);
      statics.push({model:cap?'glassFern':brush?'hazel':'bracken',plant:1,brush:true,
        x:u,z:v,y:heightAt(u,v),scale:[scale,scale,scale],yaw:roll*TAU,radius:2,sway:brush ? .092 : .14});
      occupied.add(id);
    }
  }
}
