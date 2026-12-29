import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';
const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
function dress(body,style={}){
  const look=heroLook(lib,body==='feminine'?'scout':'traveler',null,{body,outer:'none',cape:'none',belt:'none',...style});
  return Object.fromEntries(look.parts.map(p=>lib.get(p.model)).map(m=>[m.meta.layer,m]));
}
for(const body of ['masculine','feminine']){
  test(body+': boots have independent leather, trousers own their lower legs, shirt has a real hem',()=>{
    const basic=dress(body),low=dress(body,{boots:'low'}),brown=dress(body,{boots:'low',pants:'umber'});
    assert.ok(low.boots===brown.boots);
    assert.ok(low.pants!==brown.pants);
    assert.ok(low.boots.meta.vertices<basic.boots.meta.vertices);
    assert.ok(low.pants.meta.vertices>basic.pants.meta.vertices);
    assert.ok(low.pants.meta.min[1]<basic.pants.meta.min[1]-.37);
    assert.ok(low.boots.meta.max[1]<basic.boots.meta.max[1]-.37);
    const tuck=dress(body,{shirtCut:'tucked'}),wide=dress(body,{legCut:'loose'});
    assert.ok(tuck.shirt.meta.min[1]>basic.shirt.meta.min[1]+.19);
    assert.ok(wide.pants!==basic.pants);
    assert.equal(tuck.boots,basic.boots);
    assert.equal(wide.shirt,basic.shirt);
    assert.equal(wide.boots,basic.boots);
    assert.ok(wide.pants.positions.some((x,i)=>x!==basic.pants.positions[i]));
    assert.ok(low.waist&&low.yoke);
    assert.equal(dress(body,{shirt:'pine'}).pants,basic.pants);
    assert.equal(dress(body,{shirt:'wine'}).boots,basic.boots);
  });
  test(body+': authored head and its articulated neck meet the torso throughout the skeleton',()=>{
    const {body:head,eyes,neck,shirt}=dress(body);
    assert.equal(head.meta.identity,body==='masculine'?'Aurel':'Elane');
    assert.equal(eyes.meta.identity,head.meta.identity);
    assert.ok(neck.meta.vertices>=500);
    assert.equal(dress(body,{hair:'none'}).body,head);
    for(let f=0;f<lib.rig.frames;f++){
      const range=(m,axis)=>{
        const {vertices,quantum}=m.meta,offset=f*vertices*3;
        let low=Infinity,high=-Infinity;
        for(let j=offset+axis;j<offset+vertices*3;j+=3){
          const v=m.positions[j]*quantum;low=Math.min(low,v);high=Math.max(high,v);
        }
        return [low,high];
      };
      for(const m of [head,shirt])for(const k of [0,1,2]){
        const a=range(m,k),b=range(neck,k);
        assert.ok(Math.min(a[1],b[1])-Math.max(a[0],b[0])>.023,body+' '+f+' '+k+' '+m.meta.layer);
      }
    }
  });
}
