import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { crossingModels, crossingScene } from '../src/gfx/crossings.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { approach, regionalAir, bindRegionalAir } from '../src/gfx/regional-air.mjs';

const lib={models:new Map()},ground={heightAt:()=>0};
const empty={statics:[],lights:[]};
const draw=(id,people=[],base=empty)=>horizonScene(base,WORLD[id+'.wild'],ground,lib,people);
test('Crossings: eight deterministic meshes, quantized bounds and material ids',()=>{
  const meshes=crossingModels();
  assert.deepEqual(meshes,crossingModels());
  assert.equal(Object.keys(meshes).length,8);
  for(const {positions,colors,meta} of Object.values(meshes)){
    assert.ok(meta.vertices>0&&meta.vertices<8000&&meta.vertices%3===0);
    assert.ok([...meta.min,...meta.max].every(n=>Math.abs(n/meta.quantum)<32767));
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    const tags=new Set(Object.values(CLS));
    for(let i=3;i<colors.length;i+=4)assert.ok(tags.has(colors[i]));
  }
});
for(const [id,zone,models] of [['fen',17,['boughs','beacon','lily']],['feast',18,['porcelain','cake','loaf','candle','fire']]]){
  const a=WORLD[id+'.wild'];
  test(id+': keep collisions, entities, flora and base cache intact',()=>{
    const before=JSON.stringify([a.blocked,a.flora,a.colors,a.entities]);
    const scene=draw(id);
    assert.equal(scene.horizon.zone,zone);
    assert.equal(draw(id,[],scene),scene);
    assert.ok(scene.statics.length<375);
    for(const name of models)assert.ok(scene.statics.some(o=>o.model==='ford:'+name));
    for(const o of scene.statics){
      const x=Math.floor(o.x),y=Math.floor(o.z);
      assert.ok(a.blocked[y][x]);
      assert.ok(!a.entities.some(e=>e.x===x&&e.y===y));
      assert.ok([o.x,o.y,o.z,o.yaw,o.scale].every(Number.isFinite));
      assert.ok(lib.models.has(o.model));
    }
    assert.equal(before,JSON.stringify([a.blocked,a.flora,a.colors,a.entities]));
    assert.deepEqual(empty,{statics:[],lights:[]});
  });
  test(id+': excluded maps never acquire the outdoor models',()=>{
    for(const m of [{...a,plain:true},{...a,overview:true},WORLD[id+'.town'],WORLD[id+'.lair']])
      assert.equal(crossingScene(empty,m,ground,lib),empty);
    assert.equal(draw(id,[],false),false);
  });
  test(id+': a reserved edge keeps the entire monument in its original state',()=>{
    const o=draw(id).statics.find(s=>s.model==='ford:'+models[0]);
    const f=a.flora.find(f=>f.x===o.x&&f.z===o.z);
    const [x,y]=f.cells[0];
    assert.ok(!draw(id,[{x,y}]).statics.some(s=>s.x===o.x&&s.z===o.z));
  });
  test(id+': approach based on real portals; only wild has layered depth',()=>{
    for(const wild of [true,false]){
      const area=WORLD[id+(wild?'.wild':'.town')];
      const p=area.entities.find(o=>o.to===id+(wild?'.town':'.wild'));
      const cam={x:p.x+.5,z:p.y+.5};
      assert.deepEqual(approach(area,cam),[cam.x,cam.z,cam.z,wild?1:-1]);
      assert.ok(approach(area,{x:cam.x+.05,z:cam.z+.02})[2]===cam.z+.02);
    }
  });
}
test('Marches: lamps only in water bordering real bridge planks',()=>{
  const a=WORLD['fen.wild'],view=draw('fen');
  for(const o of view.statics.filter(o=>o.model==='ford:beacon')){
    const x=Math.floor(o.x),z=Math.floor(o.z);
    assert.equal(a.colors[z][x],'water');
    assert.ok([1,-1].some(s=>a.colors[z+s][x]==='wood'));
    assert.ok(!draw('fen',[{x,y:z}]).lights.some(l=>l.x===o.x&&l.z===o.z));
  }
});
test('Feast: candle owns exactly one relocated light, an adjacent rock is safe',()=>{
  const f=WORLD['feast.wild'].flora.find(o=>o.model==='candle');
  const {x,z,tall}=f;
  const wax={x:x+.2,z,model:'rockC',cls:CLS.SNOW},stone={...wax,cls:CLS.STONE};
  const old={x,z,y:tall*.9};
  const view=draw('feast',[],{statics:[wax,stone],lights:[old]});
  assert.ok(view.statics.includes(stone)&&!view.statics.includes(wax));
  const nearby=view.lights.filter(l=>l.x===x&&l.z===z);
  assert.equal(nearby.length,1);
  assert.notEqual(nearby[0],old);
  assert.equal(old.y,tall*.9);
});
test('Feast: cup handle replacement does not take neighbouring props',()=>{
  const f=WORLD['feast.wild'].flora.find(o=>o.model==='cup');
  const handle={model:'block',x:f.x+f.wide*.52,z:f.z},other={...handle,x:handle.x+.25};
  const scene=draw('feast',[],{statics:[handle,other]});
  assert.ok(scene.statics.includes(other)&&!scene.statics.includes(handle));
});
test('Indoor and plain scenes opt out; missing portal cannot inherit a previous uniform',()=>{
  const cam={x:3,z:50},area=WORLD['fen.wild'],sky={rain:0,cloud:0};
  const sample=(scene,m)=>regionalAir({biome:'marsh',...scene},m,[],cam,4,1,sky,null);
  assert.equal(sample({indoor:true},area),null);
  assert.equal(sample({},{...area,plain:true}),null);
  assert.equal(sample({cave:true},area).crossing,null);
  const values=[],gl={uniform4fv(){},uniform1i(){},uniform4f(k,...v){if(k==='uCrossing')values.push(v);}};
  for(const m of [area,{id:'forest'}])bindRegionalAir(gl,{at:k=>k},sample({},m));
  assert.deepEqual(values,[approach(area,cam),[0,0,0,0]]);
});
