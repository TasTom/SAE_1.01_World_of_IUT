// Blender exports indexed, bone-local bind geometry. Never fetch animation
// buffers per outfit. A failed or incomplete download keeps the previous D.
import {sculpt} from './hero-shape.mjs';
import {boneFrame} from './wardrobe.mjs';
const required=['body','coat','arms','eyes','hair','cape'];
const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
export function validHero(data,body,rig){
  if(![1,2].includes(data?.version)||data.body!==body||!/^[a-f0-9]{64}$/.test(data.shapeHash)
    ||data.bones?.length!==15||new Set(data.bones).size!==15||!data.bones.every(b=>Object.hasOwn(rig.bones,b)))return false;
  for(const key of required){
    const layer=data.layers?.[key];
    if(!layer?.p?.length||!layer.f?.length||layer.p.length>10000||layer.f.length>15000)return false;
    const {p,f}=layer;
    if(data.version===2&&(!Array.isArray(layer.rgb)||layer.rgb.length!==p.length||
      !layer.rgb.every(c=>c.length===3&&c.every(v=>index(v,256)))))return false;
    if(!p.every(row=>[4,9].includes(row.length)&&row.every(Number.isFinite)&&index(row[0],15)
      &&row.slice(1,4).every(n=>Math.abs(n)<4)&&
      (row.length===4||(index(row[4],15)&&row[8]>=0&&row[8]<=1&&row.slice(5,8).every(n=>Math.abs(n)<4)))))return false;
    if(!f.every(([a,b,c,col,shade])=>index(a,p.length)&&index(b,p.length)&&index(c,p.length)&&
      (data.version===2?index(col,8):(index(col,8)||/^[a-f0-9]{6}$/.test(col))&&shade>.35&&shade<1.5)))return false;
  }
  return ['LeftHand','RightHand'].every(b=>data.layers.arms.palms?.[b]?.length===2&&
    data.layers.arms.palms[b].every(i=>index(i,data.layers.arms.p.length)));
}

export async function loadHeroSurfaces(fetcher,base,rig){
  const surfaces={};
  await Promise.all(['masculine','feminine'].map(async body=>{
    try{
      const response=await fetcher(new URL('hero-blender-'+body+'.json',base));
      if(!response.ok)return;
      const data=await response.json();
      if(validHero(data,body,rig))surfaces[body]=data;
    }catch{ /* Optional assets: the other body and NPCs remain usable. */ }
  }));
  return surfaces;
}
const irises={traveler:'a35b1d',scout:'217860',guard:'226989',mystic:'70489a'};
export function bindHero(data,key,rig,open,id,mail=false){
  const layer=data.layers[key],bones=data.bones;
  const model=sculpt(rig,({point,tri,oval})=>{
    for(const [bone,x,y,z,other,a,b,c,w] of layer.p){
      if(mail&&data.version===2&&bones[bone]==='Spine2'&&y>-.8&&y<.37){
        // Inside the rigid breastplate, keep the fabric on its local axis.
        // Resume hip blending only below the bottom edge of the metal.
        const edge=Math.max(0,Math.min(1,(-y-.62)/.18));
        const depth=Math.min(.235,Math.max(-.224,z));
        point('Spine2',[x*.91,y,depth+(z-depth)*edge],other==null?null:[bones[other],[a,b,c],w*edge]);
      }else point(bones[bone],[x,y,z],other==null?null:[bones[other],[a,b,c],w]);
    }
    for(const [i,j,k,col,shade] of layer.f){
      if(data.version===2){
        const colors=[i,j,k].map(i=>{
          const [r,g,b]=layer.rgb[i];
          // Only cool blue cloth takes a cape dye. Spare the metallic
          // embroidery, bare skin and linen sharing that UV island.
          const slot=col===5&&b<r*1.08?0:col;
          const face=col===0&&bones[layer.p[i][0]]==='Head';
          const gain=face?(data.identity?1.01:1.21):col===1?1.19:col===4?1.28:1;
          return [Math.min(255,r*gain),Math.min(255,g*gain),Math.min(255,b*gain),slot];
        });
        tri(colors,i,j,k);
      }else if(typeof col==='string'){
        const hex=key==='eyes'&&['217860','a35b1d'].includes(col)?irises[id]:col;
        tri('#'+hex,i,j,k);
      }else{
        const v=Math.round(192*shade);
        tri([v,v,v,col],i,j,k);
      }
    }
    if(data.eye&&!data.identity&&key==='eyes'){
      const [dx,y,z]=data.eye;
      for(const side of [-1,1]){
        const x=side*dx,r=data.body==='masculine'?.048:.051;
        oval('Head','#ebdac0',x,y,z,r,r,r,12);
        oval('Head','#'+irises[id],x,y,z+r-.003,.023,.023,.006,12);
        oval('Head','#231711',x,y,z+r+.003,.011,.013,.003,10);
        oval('Head','#fff5d6',x-.007,y+.009,z+r+.006,.005,.005,.002,6);
      }
    }
    return layer.palms;
  },open&&data.version!==2,!!data.eye);
  Object.assign(model.meta,{source:'Pixal3D/Blender',body:data.body,shapeHash:data.shapeHash,layer:key,painted:data.version===2});
  if(data.identity&&['body','eyes'].includes(key))Object.assign(model.meta,{identity:data.identity,headHash:data.headHash});
  // Sculpted locks flex in head space only during a stride. Older tails
  // keep their original idle and run cycles.
  if(key==='hair'&&(layer.flex||data.body==='feminine')){
    const {meta,positions}=model;
    const weights=layer.f.flatMap(([a,b,c])=>[a,b,c].map(i=>layer.flex?.[i]??Math.max(0,Math.min(1,(-layer.p[i][3]-.535)*1.95))));
    for(const clip of layer.flex?['run']:['idle','run']){
      const [first,count]=meta.clips[clip];
      for(let i=0;i<count;i++){
        const head=layer.flex&&boneFrame(rig,'Head',first+i);
        for(let j=0;j<weights.length;j++){
          const w=weights[j];
          if(!w)continue;
          const t=2*Math.PI*i/count-1.3*w;
          const a=((first+i)*meta.vertices+j)*3;
          if(head){
            const horizontal=Math.sin(t)*w*.016;
            const lift=(.5+.5*Math.cos(2*t))*w*.012;
            for(let k=0;k<3;k++)positions[a+k]+=Math.round((head.x[k]*horizontal+head.y[k]*lift)/meta.quantum);
          }else{
            positions[a]+=Math.round(Math.sin(t)*w*(clip==='run'?.119:.035)/meta.quantum);
            positions[a+1]+=Math.round((.5+.5*Math.cos(2*t))*w*(clip==='run'?.126:.023)/meta.quantum);
          }
        }
      }
    }
  }
  return model;
}
