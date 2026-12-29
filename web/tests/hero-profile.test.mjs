import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';
import {heroView} from '../src/gfx/hero-balance.mjs';
import {boneFrame} from '../src/gfx/wardrobe.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
const {rig}=heroView(lib);
for(const [id,body] of [['traveler','masculine'],['scout','feminine']]){
  test(id+': lip relief, nose and chin form a continuous profile without a projecting muzzle',()=>{
    const {eyes,body:skull}=JSON.parse(readFileSync(new URL('../assets/models/hero-head-'+body+'.json',import.meta.url)));
    const face=eyes.p.slice(0,eyes.apertures[0][0]);
    const centre=face.filter(([,x])=>x===0).map(([,x,y,z])=>[y,z]);
    const peak=(lo,hi)=>Math.max(...centre.filter(([y])=>y>lo&&y<hi).map(([,z])=>z));
    const nose=peak(.29,.35),lip=peak(.20,.26),chin=peak(.105,.16);
    assert.ok(nose-lip>.026&&nose-lip<.052,'nose relative to lips '+(nose-lip));
    assert.ok(lip-chin>0&&lip-chin<.029,'lip relative to chin '+(lip-chin));
    assert.ok(peak(.20,.225)-peak(.18,.19)>.005);
    // Check the two actual seam edges, including the chin and scalp.
    const edge=new Set(skull.p.map(p=>p.join(',')));
    const rows=Map.groupBy(face,p=>p[2]);
    for(const row of rows.values()){
      assert.ok(edge.has(row[0].join(','))&&edge.has(row.at(-1).join(',')));
    }
  });
  test(id+': throat shading follows the surface and both neck anchors remain rigid in every pose',()=>{
    const parts=heroLook(lib,id,null,{body}).parts;
    const neck=lib.get(parts.find(p=>p.model.startsWith('hero-fit:neck:')).model);
    const {vertices,quantum}=neck.meta;
    const tones=new Set();
    for(let i=0;i<neck.colors.length;i+=4)tones.add(neck.colors.slice(i,i+3).join(','));
    assert.ok(tones.size>36,'no flat horizontal paint bands');
    for(const [bone,index] of [['Spine2',0],['Head',vertices-1]]){
      const local=f=>{
        const b=boneFrame(rig,bone,f),offset=(f*vertices+index)*3;
        const delta=b.at.map((v,k)=>neck.positions[offset+k]*quantum-v);
        return [b.x,b.y,b.z].map(axis=>axis.reduce((sum,val,k)=>sum+val*delta[k],0));
      };
      const rest=local(0);
      for(let f=1;f<rig.frames;f++){
        assert.ok(Math.hypot(...local(f).map((x,k)=>x-rest[k]))<.0006,bone+' pose '+f);
      }
    }
  });
}
