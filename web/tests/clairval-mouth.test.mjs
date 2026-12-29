import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {portraitActors,portraitOf} from '../src/gfx/expressive-busts.mjs';
const lib=await new ModelLibrary().load(url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
for(const id of ['lys','orren']){
  test(id+': separate lip loops, oral cavity, teeth and tongue',()=>{
    const b=readFileSync(new URL('../assets/'+id+'/head.glb',import.meta.url));
    const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
    const layers=lib.get(id+'-head').meta.layers;
    const attr=(index,dims)=>{
      const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
      return new Float32Array(b.buffer,b.byteOffset+28+b.readUInt32LE(12)+v.byteOffset,a.count*dims);
    };
    for(const key of ['Lip.Upper','Lip.Lower','OralCavity','Teeth.Upper','Teeth.Lower','Tongue']){
      const m=doc.meshes.find(m=>m.name===key);
      assert.ok(m,key);
      assert.ok(layers.some(l=>l.name===key&&l.count>=100));
      const p=m.primitives[0],open=attr(p.targets[0].POSITION,3);
      if(key==='Teeth.Upper')assert.ok(open.every(x=>x===0));
      if(key==='Teeth.Lower'||key==='Tongue'||key==='Lip.Lower')assert.ok(Math.min(...open)<-.025);
      if(key==='Lip.Upper')assert.ok(Math.max(...open)>.009);
    }
  });
  test(id+': speech returns to rest and round/open mouth poses are distinct',()=>{
    const p=portraitOf(id,null,['Papa, vous êtes ici !']);
    const pose=(t,on=true)=>portraitActors(lib,p,t,on)[0];
    assert.ok(pose(0).oralGeometry);
    const frames=Array.from({length:180},(_,i)=>pose(i/100));
    assert.ok(frames.some(a=>a.face[0]>.84));
    assert.ok(frames.some(a=>a.gaze[2]>.85));
    assert.equal(pose(0).face[0],0);
    for(const consonant of ['m','b','p']){
      const text=portraitOf(id,null,['a'+consonant+'a']);
      const at=t=>portraitActors(lib,text,t,true)[0].face[0];
      assert.ok(at(.051)>.95);
      assert.equal(at(.153),0);
      assert.ok(at(.255)>.95);
    }
    assert.equal(pose(30).face[0],0);
    assert.deepEqual(pose(.27,false),pose(20,false));
  });
}
