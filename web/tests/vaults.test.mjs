import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, expeditionFloor, REGION_BY_ID } from '../src/world.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { vaultScene } from '../src/gfx/vaults.mjs';

const lib=()=>({models:new Map(),size:()=>[1,1,1]});
const base=(a,l)=>buildScene(a,l,{entities:a.entities,regionTheme:REGION_BY_ID[a.region]?.theme});
const detail=(a,l=lib())=>vaultScene(base(a,l),a,l,a.entities);

test('Vaults keep the base scene and every authored obstacle intact',()=>{
  const l=lib();
  const maps=Object.values(WORLD).filter(a=>a.dungeon && !a.id.startsWith('court.') && a.walls!=='wood' && !a.plain);
  assert.ok(maps.length>=19);
  for(const a of maps) {
    const state=()=>JSON.stringify([a.blocked,a.colors,a.entities,a.doors]);
    const before=state(), b=base(a,l);
    const original=JSON.stringify([b.statics,b.lights,b.emitters]);
    const v=vaultScene(b,a,l,a.entities);
    assert.ok(v?.statics.length>b.statics.length,a.id);
    assert.equal(state(),before,a.id);
    assert.equal(JSON.stringify([b.statics,b.lights,b.emitters]),original,a.id);
    for(const o of v.statics.slice(b.statics.length)) {
      assert.equal(a.blocked[Math.floor(o.z)][Math.floor(o.x)],true,a.id);
      assert.equal(o.cls,-2);
      assert.ok([o.x,o.z,o.y,...o.scale].every(Number.isFinite));
      assert.ok(l.models.has(o.model));
    }
  }
  for(const [key,m] of l.models) {
    assert.ok([...m.meta.min,...m.meta.max].every(v=>Number.isFinite(v)&&Math.abs(v)*6000<32767),key);
    assert.equal(m.positions.length,m.meta.vertices*3);
    assert.equal(m.colors.length,m.meta.vertices*4);
    assert.equal(m.meta.vertices%3,0);
  }
});

test('Procedural expeditions repeat their meshes without accumulating lights or geometry',()=>{
  const l=lib();
  for(const region of ['fen','ash','spore','wild']) {
    const a=expeditionFloor({region,seed:42,run:3},1), b=base(a,l);
    const first=vaultScene(b,a,l,a.entities), count=l.models.size;
    assert.ok(first?.statics.some(o=>o.model.endsWith(':geode')),region);
    assert.deepEqual(vaultScene(b,a,l,a.entities),first);
    assert.equal(l.models.size,count);
  }
});

test('The canal discharges over the blocked pool, never over its bridge',()=>{
  const a=WORLD['fen.lair'], v=detail(a);
  const jets=v.emitters.filter(o=>o.type==='cascade');
  assert.equal(jets.length,2);
  for(const e of jets) for(const z of [4,5]) {
    assert.equal(a.colors[z][Math.floor(e.x)],'water');
    assert.equal(a.blocked[z][Math.floor(e.x)],true);
  }
  const dry={...a,colors:a.colors.map(row=>row.slice())};
  dry.colors[4][52]='wood';
  assert.ok(!detail(dry).emitters.some(o=>o.type==='cascade'));
});

test('Ash chains remain on the north lava shelf, far from the fire gate',()=>{
  const a=WORLD['ash.lair'], v=detail(a);
  const groups=v.statics.filter(o=>/:(well|fetters)$/.test(o.model));
  assert.equal(groups.length,3);
  for(const o of groups) for(let x=o.x-5;x<o.x+5;x++) for(let z=18;z<=21;z++)
    assert.ok(a.blocked[z][x] && a.colors[z][x]==='lava');
});

test('Ribs, short partitions, trial maps and doors have priority over scenery',()=>{
  const v=detail(WORLD['bone.lair']);
  const ribs=v.statics.filter(o=>o.model==='rib');
  assert.ok(ribs.length);
  for(const g of v.statics.filter(o=>o.model.endsWith(':geode')))
    assert.ok(ribs.every(o=>Math.abs(g.x-o.x)>2.3 || Math.abs(g.z-o.z)>1.1));
  const a={id:'sample',walls:'rock',blocked:Array.from({length:9},(_,z)=>Array(9).fill(z<6)),
    colors:Array.from({length:9},()=>Array(9).fill('stone'))};
  const b={width:9,height:9,cave:true,statics:[],emitters:[],lights:[],palette:{rock:[115,119,138]}};
  assert.ok(vaultScene(b,a,lib()));
  for(const flags of [{plain:true},{walls:'wood'},{id:'court.h1'},{doors:[{x:4,y:6}]}])
    assert.equal(vaultScene(b,{...a,...flags},lib()),null);
  a.blocked[4].fill(false);
  // Opening the second corridor exposes another legitimate back wall at
  // row 3. Only the new partition at row 5 must stay bare.
  const rails=vaultScene(b,a,lib());
  assert.ok(rails.statics.length>0);
  assert.ok(rails.statics.every(o=>Math.floor(o.z)===3));
});
