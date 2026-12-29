import {sculpt} from './hero-shape.mjs';
import {spin} from './wardrobe.mjs';

const binding={hips:'Hips',chest:'Spine2'};
// The entire accessory, including its trim and contents, shares a local frame.
function carrier(rig,socket,name){
  const bone=binding[socket.bone];
  const shape=p=>socket.turns.reduce(spin,p).map((v,i)=>v+socket.offset[i]);
  const model=sculpt(rig,({loft,oval})=>{
    const lathe=(color,rows)=>loft(bone,color,rows,12,shape);
    if(name==='scabbard'){
      lathe('#47291e',[[-.035,.089,.17],[.08,.082,.161],[1.36,.064,.133],[1.62,.048,.091],[1.72,0,0]]);
      for(const y of [0,.22,1.49]){
        const w=y>1?.072:.098,d=y>1?.123:.183;
        lathe('#bc9254',[[y-.026,w,d],[y+.029,w,d]]);
      }
      lathe('#8b623f',[[1.58,.056,.104],[1.73,.022,.028],[1.74,0,0]]);
    }else{
      lathe('#60391e',[[0,.127],[.08,.164],[1.14,.196],[1.21,.176]]);
      for(const y of [.065,.87,1.14])lathe('#c49752',[[y,.204],[y+.049,.204]]);
      for(const [i,x] of [-.104,0,.104].entries()){
        const h=1.57+.092*(i%2);
        lathe('#caa472',[[1.18,.017,.017,0,x],[h,.017,.017,0,x]]);
        for(const s of [-1,1])oval(bone,'#c7d69e',x+s*.028,h-.097,0,.029,.13,.014,6,shape);
      }
    }
  });
  const origins=Array.from({length:rig.frames},(_,i)=>rig.bones[bone].slice(9*i,9*i+3));
  model.grips=[{place:socket.bone,start:0,end:model.meta.vertices,origins}];
  return model;
}
function shoulders(rig,slim){
  return sculpt(rig,({loft,oval})=>{
    for(const [side,s] of [['Left',1],['Right',-1]]){
      const bone=side+'Arm',w=slim?.316:.371;
      const edge=([x,y,z])=>[x-s*.074,y+s*.27*x,z];
      for(const [i,y] of [-.112,.04,.177].entries()){
        const r=w-i*.019;
        loft(bone,i===0?'#8297a0':'#4e6471',[[y-.153,r*.53,r*.61],[y-.072,r*.93,r],[y+.06,r,r],[y+.105,r*.94,r*.976]],14,edge);
        loft(bone,'#d7af69',[[y+.079,r*1.024,r*1.01],[y+.111,r,r]],14,edge);
      }
      oval(bone,'#e5ba73',-s*.157,.052,w,.06,.066,.024,8);
    }
  });
}
export function addAccessories(library,models,sockets,body,carry){
  for(const key of ['shoulders','scabbard','quiver']){
    const socket=sockets.get(key);
    if(!socket)continue;
    const id='hero-slot:'+key+':'+body+':'+(key==='shoulders'?carry?.model||'rest':socket.offset.join(','));
    if(!library.get(id)){
      const mesh=key==='shoulders'?shoulders(carry?.rig||library.rig,body==='feminine'):carrier(library.rig,socket,key);
      mesh.meta.layer=key;
      library.models.set(id,mesh);
    }
    models.push(id);
  }
}
