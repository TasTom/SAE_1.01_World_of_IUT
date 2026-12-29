// Offline studies and production bake. Ratios are relative to Mira B.
export const variants=[
  {name:'A',height:1.08,width:1.10,head:1.18,hair:1.09,ends:1.08},
  {name:'B',height:1.15,width:1.20,head:1.35,hair:1.25,ends:1.15},
  {name:'C',height:1.19,width:1.34,head:1.77,hair:1.36,ends:1.24}
];
function smooth(a,b,x){
  const u=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return u*u*(3-2*u);
}
export function stylize(src,v){
  const {quantum:q,vertices}=src.meta,positions=new Int16Array(src.positions.length);
  const colors=new Uint8Array(src.colors);
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const neck=2.035,bodyScale=(2.55*v.height-(2.55-neck)*v.head)/neck;
  for(let i=0;i<positions.length;i+=3){
    const x=src.positions[i]*q,y=src.positions[i+1]*q,z=src.positions[i+2]*q;
    const head=smooth(1.98,2.15,y);
    const hair=head*Math.max(smooth(.12,.23,Math.abs(x)),smooth(.09,.19,-z));
    const ends=Math.max(1-smooth(.1,.24,y),smooth(.43,.52,Math.abs(x))*(1-smooth(1.34,1.6,y)));
    const width=(v.width+(v.head-v.width)*head)*(1+hair*(v.hair-1));
    const xyz=[x*width+Math.sign(x)*ends*(v.ends-1)*.07,
      y*bodyScale+Math.max(0,y-neck)*(v.head-bodyScale),
      z*(width+ends*(v.ends-1))];
    for(let axis=0;axis<3;axis++){
      const value=Math.round(xyz[axis]/q);
      if(Math.abs(value)>32767)throw Error('Mira: overflow');
      positions[i+axis]=value;
      min[axis]=Math.min(min[axis],value*q);max[axis]=Math.max(max[axis],value*q);
    }
    if(i>=vertices*3)continue;
    const k=i/3*4;
    const r=colors[k],g=colors[k+1],b=colors[k+2];
    if(b>g*1.12 && y>.7 && y<2.08){
      colors.set([Math.min(200,r*1.16),g,Math.min(255,b*1.55)],k);
    }else if(y>2.08 && b>=r*.92){
      colors.set([Math.min(245,r*1.08),Math.min(247,g*1.12),Math.min(255,b*1.18)],k);
    }
  }
  return {positions,colors,meta:{...src.meta,min,max}};
}
