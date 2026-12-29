import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const id of ['lys','orren']){
  const prefix=process.env.CLAIRVAL_ORBIT_STAGE?'../../output/playwright/clairval-continu/anatomie/portrait-H/':'../assets/';
  const b=readFileSync(new URL(prefix+id+'/head.glb',import.meta.url));
  const n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+n));
  function array(index,dims){
    const desc=doc.accessors[index],v=doc.bufferViews[desc.bufferView];
    const Type=desc.componentType===5126?Float32Array:desc.componentType===5125?Uint32Array:Uint16Array;
    return new Type(b.buffer,b.byteOffset+28+n+v.byteOffset,desc.count*dims);
  }
  for(const side of ['L','R'])test(id+' '+side+' : globe fermé, volume et orientation cohérente',()=>{
    const primitive=doc.meshes.find(m=>m.name==='Ocular.'+side).primitives[0];
    const xyz=array(primitive.attributes.POSITION,3),f=array(primitive.indices,1);
    const edges=new Map();
    let volume=0;
    for(let k=0;k<f.length;k+=3){
      const [i,j,h]=f.subarray(k,k+3);
      for(const [u,v] of [[i,j],[j,h],[h,i]]){
        const key=Math.min(u,v)+','+Math.max(u,v);
        assert.notEqual(u,v);
        const val=edges.get(key)||[0,0];
        val[0]++;val[1]+=u<v?1:-1;
        edges.set(key,val);
      }
      const [x,y,z]=xyz.subarray(i*3,i*3+3),[a,c,d]=xyz.subarray(j*3,j*3+3),[l,m,p]=xyz.subarray(h*3,h*3+3);
      volume+=(x*(c*p-d*m)+y*(d*l-a*p)+z*(a*m-c*l))/6;
    }
    assert.ok([...edges.values()].every(([count,dir])=>count===2&&dir===0),'bord ouvert ou orientation incohérente');
    assert.equal(xyz.length/3-edges.size+f.length/3,2);
    assert.ok(volume>.001&&volume<.02,'volume du globe : '+volume);
  });
  test(id+' : transitions de peau séparées autour des yeux et des lèvres',()=>{
    for(const key of ['Socket.L','Socket.R','Perioral']){
      const p=doc.meshes.find(m=>m.name===key)?.primitives[0];
      assert.ok(p,key);
      assert.equal(p.targets.length,6);
      assert.ok(doc.accessors[p.indices].count>1500);
    }
  });
}
