import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { dressWayside, waysideModels } from '../src/gfx/wayside.mjs';
import { WAYSIDE_GLSL } from '../src/gfx/wayside-shader.mjs';
import { GROUND_FS } from '../src/gfx/shaders.mjs';
import { CLS } from '../src/gfx/materials.mjs';

const a=WORLD.forest;
const meshes=waysideModels();
const library={get:name=>meshes[name],size:()=>[1,1,1]};
function decorate(area=a,entities=[],statics=[]) {
  const emitters=[];
  dressWayside(area,{heightAt:()=>.02},library,statics,emitters,entities);
  return {statics,emitters};
}
test('Wayside: finite, deterministic static meshes with known surface tags',()=>{
  assert.deepEqual(meshes,waysideModels());
  for(const [key,{meta,colors,positions}] of Object.entries(meshes)) {
    assert.ok(meta.vertices>0 && meta.vertices<9000,key);
    assert.equal(meta.vertices*3,positions.length);
    assert.equal(meta.vertices*4,colors.length);
    assert.ok([...meta.min,...meta.max].every(v=>Math.abs(v/meta.quantum)<32767));
    for(let i=3;i<colors.length;i+=4)
      assert.ok(Object.values(CLS).includes(colors[i]) || (colors[i]===28 && key==='verge:shelf'));
  }
});
test('Valombre only, no new entities or changes to traversable cells',()=>{
  const snapshot=JSON.stringify([a.blocked,a.colors,a.entities]);
  const {statics}=decorate();
  assert.deepEqual(decorate(WORLD.village),{statics:[],emitters:[]});
  const count=name=>statics.filter(o=>o.model==='verge:'+name).length;
  assert.equal(count('cart'),4);
  assert.equal(count('fence'),7);
  assert.equal(count('hunters'),1);
  assert.equal(count('pilgrims'),1);
  assert.equal(count('stores'),2);
  assert.equal(JSON.stringify([a.blocked,a.colors,a.entities]),snapshot);
});
test('Carts, camp gear and fences leave roads and occupied sites clear',()=>{
  const {statics}=decorate();
  for(const o of statics.filter(o=>/cart|fence|hunters|pilgrims|stores/.test(o.model))) {
    const x=Math.floor(o.x),y=Math.floor(o.z);
    assert.ok(!a.blocked[y][x] && !['path','wood'].includes(a.colors[y][x]));
    assert.ok(!a.entities.some(e=>e.x===x && e.y===y));
  }
  assert.equal(decorate(a,[{x:19,y:55}]).statics.filter(o=>o.model==='verge:cart').length,3);
});
test('Foam sources are upstream on blocked river cells, never on a deck',()=>{
  const {statics,emitters}=decorate();
  assert.equal(emitters.length,6);
  for(const o of statics.filter(o=>o.model==='verge:shelf')) {
    assert.equal(o.cls,-2);
    assert.equal(o.y,-.38);
    assert.equal(emitters.filter(e=>Math.abs(e.z-o.z)<1).length,3);
  }
  for(const e of emitters) {
    const x=Math.floor(e.x),y=Math.round(e.z);
    assert.equal(e.type,'cascade');
    for(const j of [y-1,y,y+1]) {
      assert.ok(a.blocked[j][x]);
      assert.match(a.colors[j][x],/^water/);
    }
  }
});
test('The broken arches retain open passages and ivy uses the top course',()=>{
  const pile=[.1,1].map(y=>({x:30.5,y,z:32.5,model:'stoneA',scale:[1,1,1]}));
  const {statics}=decorate(a,[],pile);
  const arches=statics.filter(o=>/arch|sanctuary/.test(o.model));
  assert.equal(arches.length,2);
  for(const o of arches) assert.equal(a.blocked[Math.floor(o.z)][Math.floor(o.x)],false);
  const vines=statics.filter(o=>o.model==='verge:vine');
  assert.equal(vines.length,1);
  assert.equal(vines[0].y,1.915);
});
test('Ground shader: cart ruts only on dirt roads and foam only in Valombre',()=>{
  assert.ok(GROUND_FS.includes(WAYSIDE_GLSL));
  assert.ok(GROUND_FS.includes('if(kind==2.0 && uPond.w>=0.) color=cartRoad'));
  assert.ok(GROUND_FS.includes('if(uPond.w>=0.) color=whitewater'));
  for(const o of decorate().statics.filter(o=>o.model==='verge:shelf'))
    assert.ok(WAYSIDE_GLSL.includes('vec2('+o.x+','+(o.z+.46)+')'));
});
