import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { entityLook,heroLook } from '../src/gfx/actors.mjs';
import { wildlifeModels } from '../src/gfx/wildlife-models.mjs';
import { WORLD } from '../src/world.mjs';
import * as stage from '../src/gfx/stage-view.mjs';
import {portraitOf,portraitActors} from '../src/gfx/expressive-busts.mjs';
const lib=await new ModelLibrary().load(async url=>{
  const b=await readFile(url);return {ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
test('Mira uses separate multi-view geometry for the village and speaking close-up',()=>{
  const look=entityLook(lib,WORLD.village.entities.find(e=>e.id==='mira'));
  assert.equal(look.parts[0].model,'mira-body');
  assert.ok(lib.get('mira-body').meta.frames>1);
  const p=portraitOf('mira',null,['Bonjour Mira !']);
  const pose=(t,on)=>portraitActors(lib,p,t,on)[0];
  assert.equal(pose(0,true).model,'mira-head');
  assert.deepEqual(pose(0,false),pose(2,false));
  assert.ok(new Set(Array.from({length:24},(_,i)=>pose(i/24,true).face[0])).size>1);
  for(const name of ['mira-body','mira-head']){
    const {positions,colors,meta}=lib.get(name);
    assert.equal(positions.length,3*meta.vertices*meta.frames);
    assert.equal(colors.length,4*meta.vertices);
    assert.ok(meta.vertices>3000 && meta.vertices%3===0);
  }
});
test('dialogue headroom is derived from the tallest worn mesh, not the default human',()=>{
  for(const e of [...WORLD.village.entities.filter(e=>['mira','orren','lys'].includes(e.id)),
    ...WORLD.village.houseLabels.slice(4).map(h=>WORLD['in-village-'+h.court.slug].entities.find(e=>e.type==='keeper'))]){
    const look=entityLook(lib,e), framing=stage.speakerFrame(lib,look);
    assert.ok(framing.top>framing.eyes && framing.eyes>framing.top-framing.span*.59);
    assert.ok(framing.span<look.tall*.88);
    assert.ok(framing.eyes-framing.span*.39>0);
  }
  assert.equal(stage.speakerFrame(lib,{whole:true,parts:[]}),null);
});
test('craft silhouettes have authored outfits and moving details on the shared skeleton',()=>{
  const sets=new Set();
  for(const {court} of WORLD.village.houseLabels.filter(h=>h.court)){
    const e=WORLD['in-village-'+court.slug].entities.find(p=>p.type==='keeper');
    const parts=entityLook(lib,e).parts;
    assert.ok(parts.some(p=>p.model.startsWith('extra:atelier-')),court.slug);
    sets.add(parts.map(p=>p.model).join(':'));
    for(const p of parts) assert.equal(lib.get(p.model).meta.frames,lib.rig.frames);
  }
  assert.equal(sets.size,12);
  assert.ok(heroLook(lib,'traveler').parts.some(p=>p.model.startsWith('hero-d:coat:')));
});
test('each animal has its own anatomical profile and jointed feet',()=>{
  const m=wildlifeModels(), shapes=new Set();
  for(const k of ['horse','cat','dog','hen']){
    const mesh=m['wild:'+k],leg=m['wild:'+k+'Foot'];
    assert.ok(leg.meta.vertices>300,k);
    shapes.add(mesh.meta.min.concat(mesh.meta.max).join(','));
    for(const part of [mesh,leg,m['wild:'+k+'Head']])assert.ok(part.positions.every(n=>Math.abs(n)<32767));
  }
  assert.equal(shapes.size,4);
});
