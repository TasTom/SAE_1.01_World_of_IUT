import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {portraitOf,portraitActors} from '../src/gfx/expressive-busts.mjs';
test('Mira B: packed morphs, smooth speech and motion-off gaze',async()=>{
  const lib=await new ModelLibrary().load(async url=>{
    const b=readFileSync(url);
    return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  });
  const head=lib.get('mira-head');
  assert.equal(head.morphs?.length,8*head.meta.vertices);
  assert.ok(lib.get('mira-body').meta.clips.run[1]>=8);
  const p=portraitOf('mira',null,['Bonjour à vous !']);
  const frame=(t,m=true)=>portraitActors(lib,p,t,m)[0];
  assert.deepEqual(frame(0,false),frame(15,false));
  assert.notDeepEqual(frame(.2).gaze,frame(1.2).gaze);
  const frames=Array.from({length:501},(_,i)=>frame(i/100));
  assert.ok(frames.some(a=>a.face[3]>.9));
  assert.ok(frames.some(a=>a.face[3]>.1 && a.face[3]<.85));
  assert.ok(frames.every((a,i)=>!i || Math.abs(a.face[0]-frames[i-1].face[0])<.35));
  assert.equal(frame(20).face[0],0);
});
for(const part of ['body','head']) test('Mira B: '+part+' has an articulated, textured master',()=>{
  const b=readFileSync(new URL('../assets/mira/'+part+'.glb',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'glTF');
  const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  const bones=j.skins[0].joints.map(i=>j.nodes[i].name);
  for(const name of ['Head','Neck','Hair.L','Hair.R',...(part==='body'?['Foot.L','Foot.R','Hand.L','Hand.R','Cape']:['Eye.L','Eye.R','Jaw'])]) assert.ok(bones.includes(name),name);
  const mesh=j.meshes[0],p=mesh.primitives[0];
  for(const k of ['TEXCOORD_0','WEIGHTS_0','JOINTS_0'])assert.equal(j.accessors[p.attributes[k]].count,j.accessors[p.attributes.POSITION].count);
  assert.ok(j.images.length && j.animations.length>=2);
  if(part==='head')assert.ok(p.targets.length>=6);
});
