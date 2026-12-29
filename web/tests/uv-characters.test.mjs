import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const id of ['lys','orren'])for(const part of ['body','head']){
  test(id+' '+part+': baked UV atlas and animated mesh',()=>{
    const b=readFileSync(new URL('../assets/'+id+'/'+part+'.glb',import.meta.url));
    const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
    assert.equal(doc.images[0].mimeType,'image/png');
    const view=doc.bufferViews[doc.images[0].bufferView];
    const start=28+b.readUInt32LE(12)+view.byteOffset;
    assert.equal(b.readUInt32BE(start+16),2048);
    assert.equal(b.readUInt32BE(start+20),2048);
    assert.ok(doc.animations.length>=2);
    const prim=doc.meshes[0].primitives[0];
    assert.equal(doc.accessors[prim.attributes.TEXCOORD_0].count,doc.accessors[prim.attributes.POSITION].count);
    assert.equal(doc.skins[0].joints.length,part==='head'?8:21);
    if(part==='head')assert.equal(prim.targets.length,6);
  });
}
