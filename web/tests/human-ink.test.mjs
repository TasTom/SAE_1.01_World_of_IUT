import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORLD} from '../src/world.mjs';
import {entityLook,heroLook} from '../src/gfx/actors.mjs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {upright} from '../src/gfx/game-view.mjs';
import {fieldRegions} from '../src/gfx/field-ink.mjs';
const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
test('adaptive glyphs use stable triangle regions for articulated bodies and adornments',()=>{
  const skin=lib.get('human');
  const regions=fieldRegions('human',skin);
  assert.equal(regions.length,skin.meta.vertices);
  for(const id of [246,247,249])assert.ok(regions.includes(id));
  for(let i=0;i<regions.length;i+=3){
    assert.equal(regions[i],regions[i+1]);assert.equal(regions[i],regions[i+2]);
  }
  assert.equal(fieldRegions('mira-body',lib.get('mira-body')),null);
});
test('Clairval keepers, villagers, heroes and travellers use the same field-only rule',()=>{
  const keepers=WORLD.village.houseLabels.filter(h=>h.court).map(h=>WORLD['in-village-'+h.court.slug].entities.find(e=>e.type==='keeper'));
  assert.equal(keepers.length,12);
  const people=[...keepers,...WORLD.village.entities.filter(e=>['orren','lys','bard'].includes(e.id)),
    {type:'townsfolk',id:'courrier1'},{type:'ferry',id:'other-port'}];
  for(const look of [...people.map(e=>entityLook(lib,e)),...['traveler','scout','guard','mystic'].map(id=>heroLook(lib,id))]){
    if(look.multiview){
      assert.ok(['orren-body','lys-body'].includes(look.parts[0].model));
      assert.ok(look.parts[0].fineInk);
      continue;
    }
    for(const part of look.parts){
      assert.ok(!part.fineInk,'not in dialogue or battle');
      const field=upright(part,.75);
      assert.ok(field.fineInk && field.fieldRig,part.model);
      const zones=fieldRegions(part.model,lib.get(part.model));
      if(part.model.startsWith('extra:eyes'))assert.ok(zones.every(x=>x===249));
      if(['extra:forgeKit','extra:herbalist','extra:wayfarer'].includes(part.model))assert.ok(zones.includes(248));
    }
  }
  assert.ok(!upright({model:'wolf',scale:1}).fineInk);
  assert.ok(!upright(entityLook(lib,WORLD.village.entities.find(e=>e.id==='mira')).parts[0]).fieldRig);
});
test('the smith, herbalist and bard still have different faces when multiview assets are offline',()=>{
  const fallback=Object.create(lib);
  fallback.models=new Map([...lib.models].filter(([name])=>!name.match(/^(orren|lys)-/)));
  const faces=['orren','lys','bard'].map(id=>entityLook(fallback,WORLD.village.entities.find(e=>e.id===id)).parts.find(p=>p.far).model);
  assert.equal(new Set(faces).size,3);
  for(const face of faces)assert.equal(fallback.get(face).meta.frames,lib.rig.frames);
});
