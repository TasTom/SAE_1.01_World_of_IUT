import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {variants,stylize} from '../tools/browser-qa/mira-silhouettes.mjs';
test('field ink is bound per triangle, with distinct cloth, hair, jewellery and face',()=>{
  const dir=new URL('../assets/models/',import.meta.url);
  const meta=JSON.parse(readFileSync(new URL('mira.json',dir)))['mira-body'];
  const bytes=readFileSync(new URL(meta.file+'.bin',dir));
  const counts=new Map();
  for(let k=0;k<meta.vertices*4;k+=12){
    const tag=bytes[k+3];
    assert.equal(bytes[k+7],tag);
    assert.equal(bytes[k+11],tag);
    counts.set(tag,(counts.get(tag)||0)+1);
  }
  assert.deepEqual([...counts.keys()].sort(),[246,247,248,249]);
  for(const n of counts.values())assert.ok(n>30);
  const base=readFileSync(new URL('mira-b-body.bin',dir));
  const src={meta,positions:new Int16Array(base.buffer,base.byteOffset+4*meta.vertices,meta.vertices*3*meta.frames),colors:base.subarray(0,meta.vertices*4)};
  const expected=stylize(src,variants[0]);
  assert.ok(bytes.subarray(4*meta.vertices).equals(Buffer.from(expected.positions.buffer)));
});
test('three distinct field studies preserve animation frames, soles and the source',()=>{
  const base=new URL('../assets/models/',import.meta.url);
  const meta=JSON.parse(readFileSync(new URL('mira.json',base)))['mira-body'];
  const bytes=readFileSync(new URL('mira-b-body.bin',base));
  const positions=new Int16Array(bytes.buffer,bytes.byteOffset+4*meta.vertices,meta.vertices*3*meta.frames);
  const src={meta,positions,colors:new Uint8Array(bytes.buffer,bytes.byteOffset,meta.vertices*4)};
  const before=Buffer.from(bytes);
  const heights=variants.map(v=>{
    const m=stylize(src,v);
    assert.equal(m.positions.length,positions.length);
    assert.equal(m.meta.min[1],0);
    assert.ok(m.meta.max[1]>2.55 && m.meta.max[1]<3.3);
    return m.meta.max[1];
  });
  assert.equal(new Set(heights).size,3);
  assert.deepEqual(bytes,before);
});
test('production uses the A silhouette and only the terrain model gets fine glyphs',async()=>{
  const {ModelLibrary}=await import('../src/gfx/models.mjs');
  const {entityLook}=await import('../src/gfx/actors.mjs');
  const {WORLD}=await import('../src/world.mjs');
  const lib=await new ModelLibrary().load(async url=>{
    const b=readFileSync(url);return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  });
  const look=id=>entityLook(lib,WORLD.village.entities.find(e=>e.id===id));
  assert.equal(look('mira').parts[0].fineInk,true);
  assert.ok(look('lys').parts[0].fineInk);
  assert.notEqual(look('lys').parts[0].model,look('mira').parts[0].model);
  assert.ok(!look('bard').parts[0].fineInk);
  assert.equal(lib.get('mira-head').meta.file,'mira-b-head');
  assert.ok(Math.abs(lib.get('mira-body').meta.max[1]-2.755)<.01);
  assert.equal(lib.get('mira-body').meta.min[1],0);
});
