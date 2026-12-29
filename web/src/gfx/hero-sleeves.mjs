// Refit the painted Blender panels in bind space. The seam at the
// gauntlet is shared: modify both bindings before splitting materials.
const bell=(v,r)=>Math.exp(-(v*v)/(r*r));
const clamp=x=>Math.max(0,Math.min(1,x));
const shade=(rgb,k)=>rgb.map(v=>Math.max(0,Math.min(255,Math.round(k*v))));

export function fitSleeves(data){
  const slim=data.body==='feminine',source=data.layers.arms;
  const rgb=source.rgb.slice();
  const p=source.p.map((v,i)=>{
    const name=data.bones[v[0]];
    if(name.endsWith('Hand'))return v;
    const s=name.startsWith('Left')?1:-1;
    const row=v.slice(),h=v[2]+(name.endsWith('ForeArm')?.89:0);
    const a=Math.atan2(-s*v[1],v[3]);
    const cap=clamp((.13-h)/.32),deltoid=bell(h-.125,.18);
    const elbow=bell(h-.895,.162);
    const fold=Math.sin(5*a+6*h)*.037+.033*Math.cos(3*a-9*h);
    const tuck=.038*Math.sin(26*h-2*a)*bell(h-.708,.236);
    const radius=1+.107*deltoid+.059*bell(h-.39,.17)-.14*elbow+
      (fold+tuck)*bell(h-.53,.49);
    for(const j of row.length===9?[0,4]:[0]){
      row[j+1]*=radius;
      row[j+3]*=radius+.046*bell(h-.358,.16);
    }
    // Round the top of the deltoid instead of leaving a flat shelf.
    row[2]+=.05*cap+.025*cap*Math.sin(a);
    if(h<1.04){
      const light=.86+.145*Math.cos(a)+.114*Math.sin(3*a+4*h)
        +.071*Math.cos(24*h+1.3*a)+.155*deltoid-.12*elbow;
      const panel=clamp((h-.12)/.21);
      const cloth=[51+125*panel,48+110*panel,59+74*panel];
      rgb[i]=shade(cloth.map((c,k)=>.74*c+.26*source.rgb[i][k]),light);
    }else{
      const gain=1.08+.11*Math.cos(a)+.1*Math.sin(11*h+2*a);
      rgb[i]=shade(source.rgb[i].map((v,k)=>.46*v+.54*[96,60,41][k]),gain);
    }
    return row;
  });
  // Find the actual open edges rather than relying on vertex order:
  // the front and back panels duplicate vertices at the UV seam.
  const f=source.f.slice(),edges=new Map(),caps=new Map();
  for(const [a,b,c,col] of source.f){
    if(col!==3)continue;
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      if(Math.max(source.p[u][2],source.p[v][2])>=-.11)continue;
      const key=[source.p[u].join(','),source.p[v].join(',')].sort().join(';');
      if(edges.has(key))edges.delete(key);
      else edges.set(key,[u,v]);
    }
  }
  for(const [u,v] of edges.values()){
    const bone=p[u][0];
    if(!caps.has(bone)){
      caps.set(bone,p.length);
      p.push([bone,0,-.16,0]);
      rgb.push([61,58,72]);
    }
    f.push([v,u,caps.get(bone),3]);
  }
  return {...source,p,rgb,f};
}

export function rollSleeves(layer,data){
  const slim=data.body==='feminine';
  const rgb=layer.rgb.slice(),f=layer.f.slice();
  const p=layer.p.map((v,i)=>{
    if(v[2]<.29)return v;
    // Reuse the UV colours above the fold, but remove any elbow influence
    // from the shorter fabric. Its hem belongs solely to the upper arm.
    const [bone,x,h,z]=v;
    const y=.29+.455*(h-.29);
    const scale=(slim?1.032:1.008)+.036*bell(y-.433,.081)-.088*clamp((y-.455)/.11);
    rgb[i]=shade(rgb[i],1-.24*clamp((y-.49)/.075));
    return [bone,x*scale,y,z*scale];
  });
  for(const [s,side] of [[-1,'Right'],[1,'Left']]){
    const b=data.bones.indexOf(side+'Arm'),r=slim?.163:.183;
    let last;
    // The inside return hides the underside, including during an attack.
    for(const [h,w,lum] of [[.482,.83,.64],[.505,1,.82],[.524,1.035,1.03],
        [.558,1,.85],[.586,1.04,1.08],[.599,1.035,.79],[.614,1,.98],[.633,.94,.72],[.628,.56,.5]]){
      const ring=[];
      for(let j=0;j<22;j++){
        const a=2*Math.PI*j/22;
        const size=r*w*(1+.027*Math.cos(6*a+4*h));
        ring.push(p.length);
        p.push([b,s*size*Math.sin(a),h+.016*Math.sin(2*a+.3)+.008*Math.cos(3*a),size*Math.cos(a)]);
        rgb.push(shade([184,157,116],lum*(.91+.11*Math.cos(a)+.055*Math.sin(5*a))));
      }
      if(last)for(let j=0;j<ring.length;j++){
        const k=(j+1)%ring.length;
        f.push([last[j],ring[j],last[k],3],[last[k],ring[j],ring[k],3]);
      }
      last=ring;
    }
  }
  return {...layer,p,rgb,f};
}
