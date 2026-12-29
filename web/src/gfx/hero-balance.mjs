// Player-only skeleton. Preserve the export, the run reference used by
// weapon carries and upper-body tracks of every authored combat action.
import {boneFrame} from './wardrobe.mjs';
const views=new WeakMap();
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,k)=>a.map(v=>v*k);
const unit=a=>mul(a,1/Math.hypot(...a));
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
function normal(a,b){
  const p=sub(a,mul(b,dot(a,b)));
  if(Math.hypot(...p)>1e-8)return unit(p);
  // A fully straight limb has no preferred plane.
  const fallback=Math.abs(b[2])<.9?[0,0,1]:[1,0,0];
  return unit(sub(fallback,mul(b,dot(fallback,b))));
}
const forward=[0,0,1];
// The toe, heel and sole have different rest coordinates on each boot.
// Project the actual supporting surface, rather than assuming the ankle
// itself marks the floor. Translate only along Y; retain the animated pole.
function ground(rig,source,surfaces){
  for(const side of ['Left','Right']){
    const foot=side+'Foot',thigh=side+'UpLeg',shin=side+'Leg';
    const samples=Object.values(surfaces||{}).flatMap(data=>data.layers.body.p
      .filter(p=>data.bones[p[4]]===foot&&p[8]===1).map(p=>p.slice(5,8)));
    if(!samples.length)continue;
    for(let f=0;f<source.frames;f++){
      const [first,count]=source.clips.idle;
      if(f>=first&&f<first+count)continue;
      const frame=name=>boneFrame(source,name,f);
      const toe=frame(foot);
      let bottom=Infinity;
      for(const [x,y,z] of samples)bottom=Math.min(bottom,toe.at[1]+toe.x[1]*x+toe.y[1]*y+toe.z[1]*z);
      if(bottom>=0)continue;
      const hip=frame(thigh),knee=frame(shin);
      const ankle=add(toe.at,[0,-bottom,0]);
      const a=Math.hypot(...sub(knee.at,hip.at)),b=Math.hypot(...sub(toe.at,knee.at));
      const axis=unit(sub(ankle,hip.at)),d=Math.hypot(...sub(ankle,hip.at));
      if(d>=a+b||d<=Math.abs(a-b))continue;
      const oldPole=normal(sub(knee.at,hip.at),unit(sub(toe.at,hip.at)));
      const pole=normal(oldPole,axis);
      const along=(a*a-b*b+d*d)/(2*d);
      const joint=add(add(hip.at,mul(axis,along)),mul(pole,Math.sqrt(Math.max(0,a*a-along*along))));
      for(const [name,at,end,prior] of [[thigh,hip.at,joint,hip],[shin,joint,ankle,knee]]){
        const y=unit(sub(end,at));
        rig.bones[name].splice(f*9,9,...at,...y,...normal(prior.z,y));
      }
      rig.bones[foot][9*f+1]=ankle[1];
    }
  }
}
function balanced(source,surfaces){
  const bones=Object.fromEntries(Object.entries(source.bones).map(([k,row])=>[k,row.slice()]));
  const [start,count]=source.clips.idle;
  const anchor=name=>boneFrame(source,name,start).at;
  const length=(a,b)=>Math.hypot(...sub(anchor(a),anchor(b)));
  for(let i=0;i<count;i++){
    const phase=2*Math.PI*i/count,breath=Math.sin(phase),sway=.022*Math.sin(phase-.6);
    const write=(name,at,axis,z=forward)=>{
      const y=unit(axis);
      bones[name].splice((start+i)*9,9,...at,...y,...normal(z,y));
    };
    // Foot origin accounts for the measured depth of the painted soles.
    const pelvis=[sway,2.976+.003*breath,-.044];
    const chest=add(pelvis,[.005*breath,1.108+.012*breath,.014]);
    const neck=add(chest,[-.011*Math.sin(phase),.655+.004*breath,.046+.013*breath]);
    write('Hips',pelvis,[0,1,0],[.04,0,1]);
    write('Spine2',chest,[.007*breath,1,.062+.012*breath],[-.045,0,1]);
    write('Head',neck,[0,1,.27+.009*breath],[.024*Math.sin(phase-.4),0,1]);
    for(const [side,s] of [['Left',1],['Right',-1]]){
      const hip=add(pelvis,[.25*s,-.18,.025*s]);
      const ankle=[.374*s,.338,.195*s-.065];
      const a=length(side+'UpLeg',side+'Leg'),b=length(side+'Leg',side+'Foot');
      const line=sub(ankle,hip),d=Math.hypot(...line),axis=unit(line);
      // Two-link IK with a slightly outward pole. Both feet stay planted
      // while the centre of gravity moves between the supporting legs.
      const pole=normal([.13*s,0,1],axis);
      const along=(a*a-b*b+d*d)/(2*d);
      const knee=add(add(hip,mul(axis,along)),mul(pole,Math.sqrt(Math.max(0,a*a-along*along))));
      const toe=[s*.132,0,1];
      write(side+'UpLeg',hip,sub(knee,hip),toe);
      write(side+'Leg',knee,sub(ankle,knee),toe);
      write(side+'Foot',ankle,[s*.118,-.438,.891],[0,1,0]);
      // The clavicle settles before the wrist. The two sides follow the
      // shift in weight without changing bone lengths or combat tracks.
      const settle=Math.sin(phase-.37),lag=Math.sin(phase-.92);
      const shoulder=add(chest,[s*(.565+.004*breath),.15+.014*settle+s*.005*lag,s*.031+.012*breath]);
      const upper=unit([s*(.169+.006*settle),-1,-.14+.022*settle+s*.018]);
      const lower=unit([s*(-.029+.009*lag),-1,.278+.031*lag-s*.014]);
      const elbow=add(shoulder,mul(upper,length(side+'Arm',side+'ForeArm')));
      const wrist=add(elbow,mul(lower,length(side+'ForeArm',side+'Hand')));
      write(side+'Arm',shoulder,upper,[-s*.15,0,1]);
      write(side+'ForeArm',elbow,lower,[-s*.27,0,1]);
      write(side+'Hand',wrist,[-.025*s,-1,.185+.017*lag],[-s*.56,0,1]);
    }
  }
  const rig={...source,bones,balanced:true,source};
  ground(rig,source,surfaces);
  return rig;
}
export function heroView(library){
  if(!library.rig||library.rig.balanced)return library;
  if(!views.has(library)){
    const view=Object.create(library);
    view.rig=balanced(library.rig,library.heroSurfaces);
    views.set(library,view);
  }
  return views.get(library);
}

// Existing hoods are pre-baked for townsfolk. Rebase the rigid head
// component into the new frame without editing the NPC buffer.
export function fittedHood(library,name){
  const key='fitted:'+name;
  const original=library.get(name),rig=library.rig;
  if(!original||!rig?.source)return name;
  if(library.get(key))return key;
  const {meta,positions}=original,out=positions.slice(),q=meta.quantum;
  const [first,count]=rig.clips.idle;
  for(let f=first;f<first+count;f++){
    const old=boneFrame(rig.source,'Head',f),now=boneFrame(rig,'Head',f);
    for(let j=f*meta.vertices*3;j<(f+1)*meta.vertices*3;j+=3){
      const delta=old.at.map((v,k)=>positions[j+k]*q-v);
      const x=dot(delta,old.x)*.83,y=dot(delta,old.y)*.92,z=dot(delta,old.z)*.86;
      for(let k=0;k<3;k++)out[j+k]=Math.round((now.at[k]+now.x[k]*x+now.y[k]*y+now.z[k]*z)/q);
    }
  }
  library.models.set(key,{...original,positions:out,meta:{...meta,balanced:true}});
  return key;
}
