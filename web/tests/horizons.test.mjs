import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { horizonScene, horizonModels, coastOrIce } from '../src/gfx/horizons.mjs';
import { regionalAir } from '../src/gfx/regional-air.mjs';
import { CLS } from '../src/gfx/materials.mjs';

const lib={models:new Map()},ground={heightAt:()=>0};
const empty={statics:[],lights:[],emitters:[]};
const build=(id,extra=[])=>horizonScene(empty,WORLD[id+'.wild'],ground,lib,extra);
test('Regional packed meshes are deterministic, complete and fit signed 16-bit coordinates',()=>{
  const meshes=horizonModels();
  assert.deepEqual(meshes,horizonModels());
  for(const {positions,colors,meta} of Object.values(meshes)) {
    assert.ok(meta.vertices>0 && meta.vertices<5500 && meta.vertices%3===0);
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    assert.ok([...meta.max,...meta.min].every(n=>Math.abs(n/meta.quantum)<32767));
    for(let i=3;i<colors.length;i+=4) assert.ok(Object.values(CLS).includes(colors[i]));
  }
});
test('No changes to the previous field cache, towns, lairs or classic mode',()=>{
  for(const key of ['village','forest','abbey','coast.town','frost.lair','fen.town','fen.lair'])
    assert.equal(horizonScene(empty,WORLD[key],ground,lib),empty);
  assert.equal(build('fen').horizon.zone,17);
  assert.equal(horizonScene(false,WORLD['fen.wild'],ground,lib),false);
  assert.equal(horizonScene(false,WORLD['dunes.wild'],ground,lib),false);
  assert.equal(horizonScene(empty,WORLD['coast.wild'],ground,null),empty);
  assert.deepEqual(empty,{statics:[],lights:[],emitters:[]});
});
for(const [id,keys] of Object.entries({peaks:['mine','crag','forge'],coast:['cutter','beacon'],dunes:['prism','dune'],frost:['glacier','cornice']})) {
  test(id+': occupied ground, entities, lighting and revisit are stable',()=>{
    const a=WORLD[id+'.wild'],before=JSON.stringify([a.blocked,a.colors,a.entities]);
    const view=build(id);
    assert.equal(horizonScene(view,a,ground,lib),view);
    for(const key of keys) assert.ok(view.statics.some(o=>o.model==='vista:'+key));
    assert.ok(view.statics.length<175 && view.lights.length>0);
    for(const o of view.statics) {
      const x=Math.floor(o.x),z=Math.floor(o.z);
      assert.ok(a.blocked[z][x]);
      assert.equal(a.colors[z][x]==='water',id==='coast');
      assert.ok(!a.entities.some(e=>e.x===x && e.y===z));
      assert.ok(lib.models.has(o.model));
    }
    assert.equal(JSON.stringify([a.blocked,a.colors,a.entities]),before);
  });
}
test('Expedition contacts take precedence over decoration, light and smoke',()=>{
  const v=build('peaks',[{x:141,y:65}]);
  assert.ok(!v.statics.some(o=>o.x===141.5 && o.model==='vista:forge'));
  assert.ok(!v.emitters.some(o=>o.x===141.5));
  assert.ok(v.emitters.some(o=>o.type==='ember'));
});
test('Frozen water has a separate reflection mask, not the blanket snow class',()=>{
  const a=WORLD['frost.wild'],m=coastOrIce(a);
  assert.equal(m.data.length,a.width*a.height);
  for(let z=0;z<a.height;z++) for(let x=0;x<a.width;x++)
    assert.equal(m.data[z*a.width+x],a.colors[z][x]==='ice'?255:0);
  assert.equal(coastOrIce(WORLD['dunes.wild']),null);
});
test('Coastal field grows offshore and its rotating light is anchored in the tower',()=>{
  const a=WORLD['coast.wild'],v=build('coast'),m=v.horizon.mask;
  const depth=z=>m.data[z*a.width+117];
  assert.equal(depth(82),0);
  assert.ok(depth(81)>0 && depth(81)<depth(79));
  const air=regionalAir({biome:'coast'},a,v.statics,{x:117.5,z:84.5},6,1,{rain:0,cloud:0},null);
  assert.ok(air.sites.some(s=>s.r>12 && s.x===114.5 && s.z===81.5 && s.y>4));
});
