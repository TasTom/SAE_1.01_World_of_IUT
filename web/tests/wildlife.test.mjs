import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { wildlife, wildFrame, escape } from '../src/gfx/wildlife.mjs';
import { wildlifeModels } from '../src/gfx/wildlife-models.mjs';

const area=WORLD.forest;
function frame(state,hero,t,motion=true) {
  const actors=[];
  const pond=wildFrame(state,hero,t,motion,hero,7,6,{heightAt:()=>0},actors,()=>{},.75);
  return {actors,pond};
}
test('Valombre: habitats are visual only and do not overwrite entities',()=>{
  assert.equal(wildlife(WORLD['in-village-auberge']),null);
  const before=JSON.stringify([area.blocked,area.entities]);
  const state=wildlife(area);
  assert.deepEqual(new Set(state.homes.map(h=>h.kind)),new Set(['hare','stag','jay','frog']));
  for(const h of state.homes) {
    for(const p of [h,h.prop].filter(Boolean)) {
      const x=Math.floor(p.x),y=Math.floor(p.z);
      if(h.kind==='frog') assert.equal(area.tiles[y][x],'~');
      else {
        assert.ok(!area.blocked[y][x]);
        assert.ok(['grass','moss','forestfloor'].includes(area.colors[y][x]));
        assert.ok(!area.entities.some(e=>e.x===x && e.y===y));
      }
    }
    frame(state,h,3);
  }
  assert.equal(JSON.stringify([area.blocked,area.entities]),before);
});
test('No crossing a hedge, portal or dry bank on a flight path',()=>{
  const s=wildlife(area);
  for(const h of s.homes) {
    const hero={x:h.x-2,z:h.z+1},path=escape(s,h,hero);
    assert.ok(path,h.kind+' at '+h.x+','+h.z);
    if(h.kind==='jay') continue;
    for(let i=1;i<=32;i++) {
      const x=Math.floor(h.x+path.dx*i/32),y=Math.floor(h.z+path.dz*i/32);
      if(h.kind==='frog') assert.equal(area.tiles[y][x],'~');
      else assert.ok(!area.blocked[y][x] && !s.reserved.has(y*area.width+x));
    }
  }
});
test('Freeze, one approach, contact with leaves, rest and return',()=>{
  const s=wildlife(area),h=s.homes.find(h=>h.kind==='stag'),hero={x:h.x-2,z:h.z+1};
  frame(s,hero,1,false);
  assert.equal(h.flight,null);
  frame(s,hero,2);
  const first=h.flight;
  assert.ok(first);
  frame(s,hero,2.6);
  assert.ok(s.touch.length);
  assert.deepEqual(frame(s,hero,2.6,false),frame(s,hero,2.6,false));
  frame(s,hero,12);
  assert.equal(s.touch.length,0);
  assert.equal(h.flight,first);
  assert.ok(!first.back);
  const far={x:h.x-7,z:h.z};
  frame(s,far,13);
  frame(s,far,16);
  assert.equal(h.flight,null);
});
test('Staggered flock, then frog impact and fading ripples',()=>{
  const s=wildlife(area),hero={x:9,z:60};
  frame(s,hero,1);
  const wings=t=>frame(s,hero,t).actors.filter(o=>o.model==='wild:pinion').length;
  assert.equal(wings(1.22),2);
  assert.equal(wings(1.6),6);
  const bank={x:20.5,z:83.5};
  assert.equal(frame(s,bank,3).pond[2],-1);
  assert.ok(frame(s,bank,3.7).pond[2]>0);
  assert.equal(frame(s,bank,5).pond[2],-1);
});
test('Original meshes fit the signed 16-bit vertex buffer',()=>{
  for(const m of Object.values(wildlifeModels())) {
    assert.equal(m.positions.length,m.meta.vertices*3);
    assert.equal(m.colors.length,m.meta.vertices*4);
    assert.ok([...m.meta.min,...m.meta.max].every(x=>Math.abs(x)*6000<32767));
  }
});
