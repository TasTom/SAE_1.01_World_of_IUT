import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORLD} from '../src/world.mjs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {entityLook} from '../src/gfx/actors.mjs';
import {portraitOf,portraitActors} from '../src/gfx/expressive-busts.mjs';
const fetchLocal=async url=>{
  const data=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(data),arrayBuffer:()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)};
};
const lib=await new ModelLibrary().load(fetchLocal);
test('a missing portrait rolls back only its own pair, not the other residents',async()=>{
  const offline=await new ModelLibrary().load(url=>url.pathname.endsWith('lys-face.bin')?{ok:false}:fetchLocal(url));
  assert.ok(!offline.get('lys-body')&&!offline.get('lys-head'));
  assert.ok(offline.get('orren-body')&&offline.get('mira-head'));
  assert.equal(entityLook(offline,WORLD.village.entities.find(e=>e.id==='lys')).parts[0].model,'human');
});
for(const id of ['orren','lys'])test(id+' uses real multiview bodies, portraits and skinning',()=>{
  const look=entityLook(lib,WORLD.village.entities.find(e=>e.id===id));
  assert.equal(look.parts[0].model,id+'-body');
  assert.ok(look.multiview && look.parts[0].fineInk);
  for(const kind of ['body','head']){
    const file=readFileSync(new URL('../assets/'+id+'/'+kind+'.glb',import.meta.url));
    const doc=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)));
    assert.ok(doc.skins[0].joints.length>=8 && doc.animations.length>=2 && doc.images.length);
    const m=lib.get(id+'-'+kind);
    assert.ok(m.meta.vertices>3000);
    assert.equal(m.positions.length,m.meta.frames*m.meta.vertices*3);
    if(kind==='head'){
      assert.equal(m.morphs.length,8*m.meta.vertices);
      assert.ok(doc.meshes[0].primitives[0].targets.length>=6);
      const p=portraitOf(id,null,['Bonjour à toi !']);
      const pose=(t,on)=>portraitActors(lib,p,t,on)[0];
      assert.equal(pose(0,true).model,id+'-head');
      assert.deepEqual(pose(0,false),pose(5,false));
      assert.notDeepEqual(pose(.1,true).face,pose(4,true).face);
    }else assert.ok(m.meta.clips.run && m.meta.frames>4);
  }
});
