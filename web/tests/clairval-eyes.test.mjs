import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const id of ['lys','orren']){
  const read=path=>readFileSync(new URL('../assets/'+path,import.meta.url));
  const b=read(id+'/head.glb'), n=b.readUInt32LE(12);
  const doc=JSON.parse(b.toString('utf8',20,20+n));
  const meta=JSON.parse(read('models/'+id+'.json'))[id+'-head'];
  const data=read('models/'+id+'-head.bin'),motion=read('models/'+id+'-face.bin');
  test(id+' : le sourire relève aussi les paupières inférieures',()=>{
    const mesh=doc.meshes.find(m=>m.name==='Lids');
    const smile=values(mesh.primitives[0].targets[1].POSITION);
    assert.ok(smile.some(v=>v>.004));
  });
  test(id+' : matériaux et volumes du buste',()=>{
    for(const label of ['Peau','Cheveux','Etoffe','Metal','Iris','Cils']){
      assert.ok(doc.materials.some(m=>m.name===label),label);
    }
    for(const name of ['Piping','Fittings',id==='lys'?'Plaits':'BeardLocks']){
      const mesh=doc.meshes.find(m=>m.name===name);
      assert.ok(mesh,name);
      assert.ok(doc.accessors[mesh.primitives[0].indices].count>100);
    }
  });
  function values(accessor){
    const a=doc.accessors[accessor],v=doc.bufferViews[a.bufferView];
    return new Float32Array(b.buffer,b.byteOffset+28+n+v.byteOffset,a.count*3);
  }
  test(id+' : paupières mobiles, iris non écrasés, cils et sourcils indépendants',()=>{
    for(const side of ['L','R']){
      for(const name of ['Ocular','Iris','Pupil','Light','Brow','Lashes']){
        const key=name+'.'+side;
        const mesh=doc.meshes.find(m=>m.name===key);
        assert.ok(mesh,key);
        const p=mesh.primitives[0],blink=values(p.targets[3].POSITION);
        if(name==='Brow')assert.ok(values(p.targets[2].POSITION).some(v=>Math.abs(v)>.009));
        else if(name==='Lashes')assert.ok(blink.some(v=>v<-.025));
        else assert.ok(blink.every(v=>v===0),key);
      }
    }
  });
  test(id+' : seuls iris, pupilles et reflets suivent la direction du regard',()=>{
    let offset=0;
    assert.ok(meta.eyeRig);
    for(const {name,count} of meta.layers){
      if(/^(Iris|Pupil|Light|Ocular|Lashes|Brow|Lids)\b/.test(name)){
        const moves=/^(Iris|Pupil|Light)\./.test(name);
        for(let i=offset;i<offset+count;i++){
          const tag=data[i*4+3];
          assert.equal(tag===30||tag===31,moves,name);
          if(moves)assert.equal(motion.readInt8(8*i+3),0);
        }
      }
      offset+=count;
    }
    assert.equal(offset,meta.vertices);
    assert.equal(motion.length,8*offset);
  });
}
