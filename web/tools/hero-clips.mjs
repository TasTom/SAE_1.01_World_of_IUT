// Blender bakes one scene track. Split it at rig.json markers, preserving the
// different action frame rates and keeping constant scale channels constant.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='output/playwright/clairval-continu/';
const {clips,frames}=JSON.parse(fs.readFileSync('web/assets/models/rig.json'));
for(const key of (process.argv.includes('--painted')||process.argv.includes('--fine')?['Aurel','Elane']:['heroM','heroF'])){
  const prefix=root+key+(process.argv.includes('--fine')?'/fine/':'/')+'Kavok-'+key;
  const src=fs.readFileSync(prefix+'.glb');
  const size=src.readUInt32LE(12);
  const doc=JSON.parse(src.toString('utf8',20,20+size));
  const original=doc.animations[0];
  assert.equal(doc.skins[0].joints.length,15);
  assert.equal(doc.meshes.length,6);
  for(const mesh of doc.meshes)for(const {attributes:a} of mesh.primitives)
    for(const k of ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'])assert.ok(Number.isInteger(a[k]));
  const chunks=[src.subarray(28+size)];
  let offset=chunks[0].length;
  function add(array,type,n,minmax){
    const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength);
    const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length})-1;
    chunks.push(bytes);offset+=bytes.length;
    return doc.accessors.push({type,componentType:5126,count:n,bufferView,...minmax})-1;
  }
  doc.animations=Object.entries(clips).map(([name,[start,n,fps]])=>{
    const time=Float32Array.from({length:n},(_,i)=>i/fps);
    const input=add(time,'SCALAR',n,{min:[0],max:[time[n-1]]});
    const samplers=original.samplers.map(({output,interpolation})=>{
      const a=doc.accessors[output],view=doc.bufferViews[a.bufferView];
      assert.ok(!view.byteStride&&[2,frames].includes(a.count)&&a.componentType===5126);
      const dims=a.type==='VEC4'?4:3;
      const first=(view.byteOffset||0)+(a.byteOffset||0);
      const values=new Float32Array(chunks[0].buffer,chunks[0].byteOffset+first,a.count*dims);
      // Blender collapses nearly constant scales to two float32 keys.
      if(a.count===2)assert.ok(values.every((v,i)=>Math.abs(v-values[i%dims])<1e-6));
      const part=Float32Array.from({length:n*dims},(_,i)=>values[a.count===2?i%dims:start*dims+i]);
      assert.ok(part.every(Number.isFinite));
      return {input,output:add(part,a.type,n),interpolation};
    });
    return {name,samplers,channels:original.channels};
  });
  doc.buffers[0].byteLength=offset;
  const json=Buffer.from(JSON.stringify(doc));
  const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
  const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);
  header.writeUInt32LE(28+padded.length+offset,8);header.writeUInt32LE(padded.length,12);header.write('JSON',16);
  const bin=Buffer.alloc(8);bin.writeUInt32LE(offset,0);bin.write('BIN',4);
  const path=prefix+'-12.glb';
  fs.writeFileSync(path,Buffer.concat([header,padded,bin,...chunks]));
  console.log(key,doc.images.length,'textures',doc.animations.map(a=>a.name),fs.statSync(path).size);
}
