// Lofted sections in bone coordinates. Weld the sections before sampling
// the rig: every shared corner is transformed only once per pose.
import {boneFrame} from './wardrobe.mjs';
export function sculpt(rig,build,openHead=false,lift=false){
  const points=[],indices=[],rgba=[],bones=new Set();
  function point(bone,p,blend){
    // The export looks down at the ground. Lift the gaze towards the field
    // camera, rotating eyes, hair, ears and jaw as one around the neck.
    // With fitted headgear, keep the original attachment coordinates.
    if(bone==='Head'&&lift){
      const [x,y,z]=p,c=Math.cos(.29),s=Math.sin(.29);
      p=[x,.202+c*(y-.30)+s*z,.018+c*z-s*(y-.30)];
    }else if(bone==='Head'&&openHead){
      const [x,y,z]=p,c=Math.cos(.415),s=Math.sin(.415);
      p=[1.18*x,.06+1.15*(c*y+s*z),.145+1.16*(c*z-s*y)];
    }
    bones.add(bone);
    if(blend)bones.add(blend[0]);
    return points.push({bone,p,blend})-1;
  }
  function tri(color,...corners){
    const tint=Array.isArray(color)?color:typeof color==='string'?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).concat(10):[255,255,255,color];
    for(const [i,index] of corners.entries()){
      indices.push(index);rgba.push(...(Array.isArray(tint[0])?tint[i]:tint));
    }
  }
  function join(color,a,b,closed=true){
    for(let i=0;i<a.length-(closed?0:1);i++){
      const j=(i+1)%a.length;
      if(a[i]!==a[j])tri(color,a[i],a[j],b[i]);
      if(b[i]!==b[j])tri(color,b[i],a[j],b[j]);
    }
  }
  // [height, half width, half depth, front offset, lateral offset].
  function loft(bone,color,rows,n=10,shape=p=>p){
    const rings=rows.map(([y,w,d=w,z=0,x=0],r)=>{
      const ring=[];
      for(let i=0;i<(w? n:1);i++){
        const a=i*Math.PI*2/n;
        const p=shape([x+w*Math.sin(a),y,z+d*Math.cos(a)],r,a);
        ring.push(point(bone,p,p[3]));
      }
      return w?ring:Array(n).fill(ring[0]);
    });
    for(let j=1;j<rings.length;j++)join(color,rings[j-1],rings[j]);
    for(const ring of [rings[0],rings.at(-1)])if(ring[0]!==ring[1])
      for(let j=2;j<n;j++)tri(color,ring[0],ring[j-1],ring[j]);
    return rings;
  }
  function oval(bone,color,x,y,z,w,h,d,n=8,shape){
    return loft(bone,color,[-1,-.62,0,.62,1].map(u=>{
      const r=Math.sqrt(1-u*u);
      return [y+h*u,w*r,d*r,z,x];
    }),n,shape);
  }
  const anchors=build({point,join,loft,oval,tri})||{};
  const vertices=indices.length,quantum=7/32000,positions=new Int16Array(vertices*rig.frames*3);
  const min=[Infinity,Infinity,Infinity],max=min.map(v=>-v);
  const coords=new Int16Array(points.length*3);
  const transform=(b,p,k)=>b.at[k]+b.x[k]*p[0]+b.y[k]*p[1]+b.z[k]*p[2];
  for(let f=0;f<rig.frames;f++){
    const frames={};
    for(const name of bones)frames[name]=boneFrame(rig,name,f);
    for(let i=0;i<points.length;i++){
      const {bone,p,blend}=points[i],b=frames[bone];
      for(let k=0;k<3;k++){
        let value=transform(b,p,k);
        if(blend)value+=(transform(frames[blend[0]],blend[1],k)-value)*blend[2];
        if(!f){min[k]=Math.min(min[k],value);max[k]=Math.max(max[k],value)}
        coords[3*i+k]=Math.round(value/quantum);
      }
    }
    for(let i=0,j=f*vertices*3;i<vertices;i++){
      const a=indices[i]*3;
      positions[j++]=coords[a];positions[j++]=coords[a+1];positions[j++]=coords[a+2];
    }
  }
  const palms=Object.fromEntries(Object.entries(anchors).map(([name,pair])=>[name,pair.map(i=>indices.indexOf(i))]));
  return {meta:{kind:'human',balanced:!!rig.balanced,frames:rig.frames,clips:rig.clips,vertices,quantum,min,max,yaw:0},positions,colors:new Uint8Array(rgba),palms};
}
