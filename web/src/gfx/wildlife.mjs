// Valombre only. Transient, deterministic poses; never add a game entity.
import { wildlifeModels } from './wildlife-models.mjs';
import { lanePose } from '../clairval-districts.mjs';
import { smooth } from './creature-motion.mjs';

const {sin,cos,PI,hypot,atan2}=Math;
const pitch=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)];
const roll=(a,s)=>[s*cos(a),sin(a),0,-s*sin(a),cos(a),0,0,0,1];
const sites={
  stag:[[35,70],[44,78],[104,64],[118,47],[88,57],[111,40]],
  hare:[[30,73],[45,81],[8,62],[22,58],[102,67],[113,48],[84,57],[118,39]],
  jay:[[10,58],[37,73],[40,82],[23,54],[98,63],[121,51],[92,56],[109,38]],
  frog:[[20,85],[16,89],[24,87],[26,94],[21,94]],
};
const alert={stag:3.6,hare:2.75,jay:3.25,frog:2.8};
const duration={stag:1.58,hare:1.17,jay:1.95,frog:.59};
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export function farmPose(lane,t,floor,id){
  const {kind}=lane,{x,z,yaw,gait,distance:d}=lanePose(lane,t);
  const horse=kind==='horse',hen=kind==='hen',cat=kind==='cat';
  const scale=horse?1.12:cat?.61:hen?.87:.81;
  const phase=t+lane.offset, step=d*(horse?4.7:hen?13:8.8), run=sin(step)*gait;
  const height=horse?.89:hen?.36:.44, actors=[];
  const part=(suffix,side,up,along,angle,turn=0)=>{
    actors.push({model:'wild:'+kind+suffix,id,scale,rim:.49,
      x:x+scale*(side*cos(yaw)+along*sin(yaw)),z:z+scale*(along*cos(yaw)-side*sin(yaw)),
      y:floor+(height+up)*scale,yaw:yaw+turn,turn:pitch(angle)});
  };
  const bob=.019*sin(phase*3)+.04*Math.abs(run);
  part('',0,bob,0,0);
  const dip=hen?1.28*Math.max(0,sin(phase*4.1))**6:horse?.87*(1-gait)*(.5+.5*sin(phase*2)):.12*sin(phase*3);
  part('Head',0,bob+(hen?.12:.1),hen?.24:.49,dip,.21*sin(phase*1.84));
  if(!hen) part('Tail',0,bob+.09,horse?-.71:-.59,cat?.12*sin(phase*2):0,(horse?.31:cat?.54:.85)*sin(phase*(kind==='dog'?8.4:2.7)));
  for(const s of [-1,1]) for(const end of hen?[1]:[-1,1]){
    const sign=s*end, lift=.084*Math.max(0,cos(step)*sign)*gait;
    part('Foot',s*(hen?.103:horse?.218:cat?.138:.165),lift,hen?0:end*(horse?.526:.41),sign*run*.52);
  }
  return actors;
}
function free(state,x,z,water=false) {
  const i=Math.floor(x), j=Math.floor(z), a=state.area;
  if(water) return a.tiles[j]?.[i]==='~';
  return !a.blocked[j]?.[i] && ['grass','moss','forestfloor'].includes(a.colors[j]?.[i]) && !state.reserved.has(j*a.width+i);
}
const riverSites={hare:[[23,71],[42,87],[67,68],[105,73],[114,78]],jay:[[17,32],[47,46],[75,48],[108,71],[34,76]],stag:[[109,78],[124,71]]};
export function wildlife(area,library,entities=area.entities) {
  if(area.id!=='forest' && area.id!=='village') return null;
  if(library && !library.get('wild:stag'))
    for(const [key,m] of Object.entries(wildlifeModels())) library.models.set(key,m);
  const state={area,reserved:new Set([...area.entities,...entities].map(e=>e.y*area.width+e.x)),homes:[],touch:[]};
  for(const [kind,points] of Object.entries(area.id==='village'?riverSites:sites)) for(const [i,j] of points) {
    for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]) {
      const x=i+.5+dx,z=j+.5+dz;
      if(!free(state,x,z,kind==='frog') || state.homes.some(h=>hypot(h.x-x,h.z-z)<2.2)) continue;
      const id=1710+state.homes.length*4;
      const h={kind,x,z,id,near:false,flight:null};
      if(kind==='hare'||kind==='stag') {
        for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) if(free(state,x+a,z+b) &&
          !state.homes.some(o=>hypot(o.x-x-a,o.z-z-b)<1.25)) {
          h.prop={x:x+a,z:z+b,model:kind==='hare'?'den':'stump'};
          state.reserved.add((z+b-.5)*area.width+x+a-.5);
          break;
        }
      }
      state.homes.push(h);
      break;
    }
  }
  return state;
}

// Trace the entire route, not just the destination. Try shorter clear
// corridors when a thicket, road, door or the water line blocks a bound.
export function escape(state,h,hero) {
  const {kind,x,z}=h, away=atan2(x-hero.x,z-hero.z);
  if(kind==='jay') return {dx:sin(away)*7,dz:cos(away)*7};
  const length=kind==='frog'?1.64:kind==='hare'?4.1:5.4;
  for(const k of [1,.7,.4]) for(const a of [0,.45,-.45,.9,-.9,1.39,-1.39]) {
    const dx=sin(away+a)*length*k,dz=cos(away+a)*length*k;
    let clear=true;
    for(let i=1;i<=32;i++) {
      const u=x+dx*i/32,v=z+dz*i/32;
      if(!free(state,u,v,kind==='frog') || state.homes.some(p=>p!==h && hypot(p.x-u,p.z-v)<.8)) {clear=false;break;}
    }
    if(clear) return {dx,dz};
  }
  return null;
}
function journey(state,h,hero,t,moving) {
  const d=distance(h,hero), range=alert[h.kind],span=duration[h.kind];
  if(moving) {
    if(!h.near && d<range && !h.flight) {
      const path=escape(state,h,hero);
      if(path) h.flight={...path,start:t};
    }
    if(d<range) h.near=true;
    if(d>range+1.1) h.near=false;
    const f=h.flight;
    if(f && !f.back && !h.near && t-f.start>span+2.5) f.back=t;
    if(f?.back && t-f.back>span+.4) h.flight=null;
  }
  return h.flight;
}
export function wildFrame(state,hero,t,moving,camera,halfX,halfZ,ground,actors,mark,scale) {
  const surface=[0,0,-1,t];
  state.touch=state.touch.filter(p=>t>=p.time && t-p.time<.72);
  const put=(name,id,x,y,z,yaw,size,turn)=>actors.push({model:'wild:'+name,id,x,y,z,yaw,scale:size,turn,rim:.43});
  for(const h of state.homes) {
    const {kind,id,prop}=h, f=journey(state,h,hero,t,moving);
    if(Math.abs(h.x-camera.x)>halfX+(f?8:2) || Math.abs(h.z-camera.z)>halfZ+(f?8:3)) continue;
    const floor=(x,z)=>ground.heightAt(x,z);
    const base=floor(h.x,h.z), s=scale;
    if(prop) put(prop.model,id+3,prop.x,floor(prop.x,prop.z),prop.z,.24,.92);
    if(kind==='jay') put('bough',id+3,h.x,base,h.z,0,1);
    if(kind==='frog') {
      put('pond',id+3,h.x,-.336,h.z,0,1.12);
      const phase=t*1.75+id, x=h.x+1.06*cos(phase),z=h.z+.69*sin(phase),y=.39+.16*sin(phase*3);
      put('dart',id+1,x,y,z,-phase,s);
      for(const side of [-1,1]) put('lace',id+1,x,y,z,-phase,s,roll(.34+.54*sin(t*41+id),side));
    }
    for(let n=0;n<(kind==='jay'?3:1);n++) {
      const back=!!f?.back, dir=back?-1:1;
      const age=f?t-(f.back??f.start)-n*.123:0;
      const u=Math.max(0,Math.min(1,age/duration[kind]));
      const q=smooth(u,.09,1), p=back?1-q:q;
      const dx=(f?.dx||0)+(n===1?-2:n===2?2:0), dz=(f?.dz||0)+n*.56;
      const x=h.x+dx*p+(kind==='jay'?[.4,-.12,-.78][n]:0), z=h.z+dz*p;
      const run=f && u>.09 && u<1, phase=t*2.4+id+n, idle=(id%8?1:-1)*1.08+.105*sin(phase);
      const facing=atan2(dx*dir,dz*dir), start=back?atan2(dx,dz):idle;
      const turn=atan2(sin(facing-start),cos(facing-start));
      const heading=start+turn*smooth(u,0,.17);
      const yaw=back?heading+atan2(sin(idle-heading),cos(idle-heading))*smooth(u,.83,1):heading;
      const groundY=floor(x,z);
      if(kind==='jay') {
        const fly=p*(4.1+n*.44)+sin(p*PI)*1.15+12*p**6;
        const y=base+[1.16,1.11,.58][n]+fly+.024*sin(phase*2);
        const peck=Math.max(0,sin(phase*1.31))**12;
        put('jay',id+n,x,y,z,yaw,s,pitch(run?-.29:.4*peck));
        if(run) for(const side of [-1,1]) put('pinion',id+n,x,y+.038,z,yaw,s,
          roll(sin(t*27+n)*1.08,side));
        continue;
      }
      if(kind==='frog') {
        if(f && !back && age>=duration.frog && age<duration.frog+1.36 && surface[2]<0)
          surface.splice(0,3,x,z,age-duration.frog);
        if(p<1) put('frog',id,x,-.312+.75*sin(PI*p)-.32*smooth(p,.95,1),z,yaw,s,pitch(.48*sin(PI*2*p)));
        continue;
      }
      if(run && moving && (!h.last || distance(h.last,{x,z})>.22)) {
        h.last={x,z,time:t}; state.touch.push(h.last);
      }
      const stride=q*PI*(kind==='hare'?4:3), jump=Math.abs(sin(stride));
      const lift=jump*(kind==='hare'?.34:.235), y=groundY+lift+.015*sin(phase);
      mark(x,z,kind==='hare'?.29:.54,lift);
      if(kind==='hare') {
        const nibble=f?0:Math.max(0,sin(phase*.77))**4*(.16+.1*cos(phase*5));
        put('hare',id,x,y+.262*s,z,yaw,s,pitch(nibble-.17*sin(2*stride)));
        for(const side of [-1,1]) put('ear',id,x+s*(.16*sin(yaw)+side*.076*cos(yaw)),y+.488*s,
          z+s*(.16*cos(yaw)-side*.076*sin(yaw)),yaw,s,pitch(-.27-.72*jump+.16*sin(phase*2+side)));
      } else {
        const body=y+.84*s;
        put('stag',id,x,body,z,yaw,s);
        const graze=f?0:.84*smooth(sin(phase*.44),.12,.91);
        put('stagHead',id,x+s*.38*sin(yaw),body+.126*s,z+s*.38*cos(yaw),yaw+.16*sin(phase),s,pitch(graze-.08*jump));
        for(const side of [-1,1]) for(const end of [-1,1]) {
          const a=side*.149,b=end*.417;
          put('leg',id,x+s*(a*cos(yaw)+b*sin(yaw)),body,z+s*(b*cos(yaw)-a*sin(yaw)),yaw,s,
            pitch(jump*(.79*end*cos(stride)+side*.26)));
        }
      }
    }
  }
  return surface;
}
