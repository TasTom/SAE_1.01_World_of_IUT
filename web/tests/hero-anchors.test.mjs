import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heroLook} from '../src/gfx/actors.mjs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {outfitPieces,LOOKED} from '../src/gfx/outfits.mjs';
import {resolveSockets,attachPieces} from '../src/gfx/hero-anchors.mjs';
import {travellerPositions} from '../src/gfx/hero-motion.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
test('A pouch inherits the belt transform; removing its parent leaves no floating item',()=>{
  const belt={id:'belt',parent:'hips',offset:[0,-.11,.04]};
  const pouch={id:'pouch',parent:'belt',offset:[.52,-.27,.16]};
  const a=resolveSockets([pouch,belt]);
  assert.equal(a.get('pouch').bone,'hips');
  assert.deepEqual(a.get('pouch').offset,[.52,-.38,.2]);
  assert.equal(resolveSockets([pouch]).has('pouch'),false);
  assert.throws(()=>resolveSockets([{id:'a',parent:'b'},{id:'b',parent:'a'}]),/cycle/);
  assert.equal(attachPieces([{on:'pouch',at:[0,0,.15]}],a)[0].at[2],.35);
});
test('Every existing weapon, armour, ring and charm resolves to an actual rig anchor',()=>{
  for(const [slot,items] of Object.entries(LOOKED))for(const id of Object.keys(items)){
    const o={rings:[],[slot]:id};if(slot==='ring')o.rings=[id];
    const pieces=outfitPieces(o);
    assert.equal(attachPieces(pieces,resolveSockets([])).length,pieces.length,id);
  }
});
test('A rotated garment carries its child in local space; fallback is explicit',()=>{
  const sockets=resolveSockets([{id:'hook',parent:'missing',fallback:'chest',turn:[0,0,90]},
    {id:'pin',parent:'hook',offset:[1,0,0]}]);
  const [pin]=attachPieces([{on:'pin',at:[1,0,0]}],sockets);
  assert.equal(pin.on,'chest');
  assert.ok(Math.abs(pin.at[0])<1e-9&&Math.abs(pin.at[1]-2)<1e-9);
});
test('Belt and pouch hold the same local distance in every displayed pose, including running',()=>{
  for(const body of ['masculine','feminine']){
    const look=heroLook(lib,'traveler',null,{body});
    const models=['belt','pouch'].map(key=>lib.get('hero-slot:'+key+':'+body));
    const [belt,pouch]=models.map(m=>travellerPositions(m));
    const distances=[];
    for(let f=0;f<lib.rig.frames;f++){
      const points=[belt,pouch].map((a,i)=>{
        const {quantum,vertices}=models[i].meta;
        return [0,1,2].map(k=>a[f*vertices*3+k]*quantum);
      });
      distances.push(Math.hypot(...points[0].map((x,k)=>x-points[1][k])));
    }
    assert.ok(Math.max(...distances)-Math.min(...distances)<.001);
    assert.ok(look.parts.some(p=>p.model.includes('hero-slot:belt:')));
    assert.ok(!heroLook(lib,'traveler',null,{body,pouch:'none'}).parts.some(p=>p.model.includes('hero-slot:pouch:')));
    assert.ok(look.parts.some(p=>p.model.includes('hero-slot:pouch:')));
  }
});
test('Both adult base meshes are independent from clothing and hair',()=>{
  for(const body of ['masculine','feminine']){
    const base=lib.anatomy[body];
    assert.ok(base.p.length>9000);
    assert.ok(base.f.length>20000);
    assert.ok(!base.hair&&!base.outfit);
    const choose=hair=>heroLook(lib,'traveler',{weapon:'rustblade',rings:[],armor:'coat'},{body,hair});
    const bare=choose('none'),wig=choose('plaits');
    assert.equal(bare.anatomy,base);
    assert.equal(wig.anatomy,base);
    assert.ok(!bare.parts.some(p=>p.model.includes(':hair:')));
    assert.ok(wig.parts.some(p=>p.model==='extra:plaits'));
    assert.deepEqual(bare.parts.filter(p=>p.model.includes(':eyes:')),wig.parts.filter(p=>p.model.includes(':eyes:')));
    assert.ok(bare.sockets.has('belt')&&bare.sockets.has('pouch'));
    const dressed=heroLook(lib,'traveler',{weapon:'rustblade',rings:[],armor:'coat'},{body,belt:'none'});
    assert.ok(!dressed.sockets.has('pouch'));
    assert.ok(!dressed.parts.some(p=>p.model.startsWith('hero-slot:pouch:')));
    assert.ok(bare.parts.some(p=>p.model.startsWith('hero-slot:pouch:')));
    const under=heroLook(lib,'traveler',null,{body,baseOnly:true});
    assert.ok(under.parts.every(p=>p.model.startsWith('anatomy:')));
    assert.equal(lib.get(under.parts[0].model).meta.frames,lib.rig.frames);
  }
});
