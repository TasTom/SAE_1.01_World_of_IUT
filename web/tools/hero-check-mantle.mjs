// Pre-install gate on the experimental fine cage only. Test the actual renderer
// resolver with a staged asset directory, without replacing the player's files.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {heroLook} from '../src/gfx/actors.mjs';
import {ModelLibrary} from '../src/gfx/models.mjs';
const lib=await new ModelLibrary().load(async url=>{
  const key=url.pathname.endsWith('hero-blender-masculine.json')?'Aurel':
    url.pathname.endsWith('hero-blender-feminine.json')?'Elane':null;
  const b=readFileSync(key?'output/playwright/clairval-continu/'+key+'/fine/bind.json':url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
for(const id of ['traveler','scout']){
  const coat=weapon=>lib.get(heroLook(lib,id,{armor:'coat',weapon,rings:[]}).parts.find(p=>p.model.startsWith('hero-d:coat:')).model);
  const base=coat(''),[start,count]=lib.rig.clips.run;
  for(const weapon of ['rustblade','wild.weapon']){
    const next=coat(weapon);
    const stride=base.meta.vertices*3;
    assert.equal(next,coat(weapon));
    assert.ok(next.positions.subarray(start*stride,(start+count)*stride).some((v,i)=>v!==base.positions[start*stride+i]),'Shoulder compatibility: '+id+' '+weapon);
    assert.deepEqual(next.positions.subarray((start+count)*stride),base.positions.subarray((start+count)*stride));
  }
}
