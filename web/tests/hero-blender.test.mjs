import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';

const load=offline=>new ModelLibrary().load(async url=>{
  if(offline&&url.pathname.includes('hero-blender'))return {ok:false};
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
test('Painted heroes keep fine colour gradients and adult proportions on the actual rig',async()=>{
  const lib=await load(false);
  for(const id of ['traveler','scout']){
    const parts=heroLook(lib,id).parts;
    const layers=parts.map(p=>lib.get(p.model));
    const head=layers.find(m=>m.meta.layer==='eyes');
    assert.equal(head.meta.painted,true);
    const width=head.meta.max[0]-head.meta.min[0];
    assert.ok(width<.9&&width>.38);
    for(const name of ['eyes','coat','arms','body']){
      const m=layers.find(m=>m.meta.layer===name);
      const colors=new Set(new Uint32Array(m.colors.buffer,m.colors.byteOffset,m.meta.vertices));
      assert.ok(colors.size>140,name);
    }
    const saved=layers[0].colors.slice();
    heroLook(lib,id,null,{trim:'copper',cape:'garnet'});
    assert.deepEqual(layers[0].colors,saved);
  }
});
test('Blender surfaces are used on both playable bodies, not just in the preview',async()=>{
  const lib=await load(false);
  const raw=new Set();
  for(const [id,body] of [['traveler','masculine'],['scout','feminine'],['guard','masculine'],['mystic','feminine']]){
    const look=heroLook(lib,id,{weapon:'rustblade',armor:'coat',rings:[]});
    const model=lib.get(look.parts[0].model);
    assert.equal(model.meta.source,'Pixal3D/Blender');
    assert.equal(model.meta.body,body);
    assert.match(model.meta.shapeHash,/^[a-f0-9]{64}$/);
    raw.add(model.meta.shapeHash);
    assert.equal(Object.keys(model.meta.clips).length,12);
    assert.equal(model.positions.length,model.meta.vertices*3*lib.rig.frames);
    assert.ok(model.meta.max[1]>5&&model.meta.max[1]<5.95);
    const boots=lib.get(look.parts.find(p=>lib.get(p.model).meta.layer==='boots').model);
    assert.ok(boots.meta.min[1]>-.038&&boots.meta.min[1]<.038);
    assert.ok(look.parts.some(p=>p.model.startsWith('hero-d:coat:')&&lib.get(p.model).meta.source==='Pixal3D/Blender'));
    assert.ok(look.parts.every(p=>!p.model.includes('portrait')));
    const cloak=look.parts.find(p=>p.model.startsWith('travelling:'));
    assert.deepEqual(lib.get(cloak.model).colors,lib.get(cloak.model.slice('travelling:'.length)).colors);
  }
  assert.equal(raw.size,2);
});
test('A missing or malformed surface never disables the other body',async()=>{
  const lib=await new ModelLibrary().load(async url=>{
    if(url.pathname.endsWith('hero-blender-masculine.json'))return {ok:true,json:()=>({version:1,body:'masculine'})};
    const b=readFileSync(url);
    return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  });
  const get=(body)=>lib.get(heroLook(lib,'traveler',null,{body}).parts[0].model);
  assert.equal(get('masculine').meta.source,undefined);
  assert.equal(get('feminine').meta.source,'Pixal3D/Blender');
});
test('The fitted mail undershirt is independent of the travel tunic and does not move the boots',async()=>{
  const lib=await load(false);
  for(const id of ['traveler','scout']){
    const body=(armor,layer='shirt')=>lib.get(heroLook(lib,id,{armor,weapon:'rustblade',rings:[]}).parts.find(p=>lib.get(p.model).meta.layer===layer).model);
    const original=body('coat'),fitted=body('mail');
    assert.notEqual(original===fitted,true);
    assert.equal(original,body('coat'));
    assert.equal(body('coat','boots'),body('mail','boots'));
    assert.equal(body('coat','pants'),body('mail','pants'));
    assert.ok(fitted.positions.some((x,i)=>x!==original.positions[i]));
  }
});
test('Offline recovery keeps the D figure, the sword and the 12 clips',async()=>{
  const lib=await load(true);
  const parts=heroLook(lib,'traveler',{armor:'coat',weapon:'rustblade',rings:[]}).parts;
  const m=lib.get(parts[0].model);
  assert.notEqual(m.meta.source,'Pixal3D/Blender');
  assert.deepEqual(m.meta.clips,lib.rig.clips);
  assert.ok(lib.get(parts.at(-1).model).grips.length);
});
