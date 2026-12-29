import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heroLook,humanParts} from '../src/gfx/actors.mjs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {weaponCarry} from '../src/gfx/sword-arm.mjs';
import {fieldRegions} from '../src/gfx/field-ink.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
const look=(id,weapon='rustblade',style={},armor='coat')=>heroLook(lib,id,{armor,weapon,rings:[]},style).parts;
test('D has separate articulated anatomy, facial geometry and a removable coat',()=>{
  const original=lib.get('human').positions.slice();
  for(const id of ['traveler','scout','guard','mystic']){
    const parts=look(id);
    assert.ok(parts[0].model.startsWith('hero-d:body:'));
    assert.ok(parts.some(p=>p.model==='hero-d:hair:'+id));
    assert.ok(parts.some(p=>p.model==='hero-d:eyes:'+id));
    assert.ok(parts.some(p=>p.model.startsWith('hero-d:coat:')));
    assert.ok(!parts.some(p=>p.model==='human'||p.far));
    const regions=parts.map(p=>fieldRegions(p.model,lib.get(p.model)));
    assert.ok(regions[0].includes(249)&&regions.some(ink=>ink?.includes(246)));
    for(const {model} of parts){
      const m=lib.get(model);
      assert.equal(m.positions.length,lib.rig.frames*m.meta.vertices*3);
      assert.equal(m.colors.length,m.meta.vertices*4);
      assert.deepEqual(m.meta.clips,lib.rig.clips);
    }
  }
  assert.equal(humanParts(lib)[0].model,'human');
  assert.deepEqual(lib.get('human').positions,original);
  const armor=look('traveler','rustblade',{},'mail');
  assert.ok(!armor.some(p=>p.model.startsWith('hero-d:coat:')));
  assert.ok(armor.some(p=>p.model==='hero-d:hair:traveler'));
  for(const equipped of ['court.mail','moor.armor','bone.lair.prize']){
    assert.ok(!look('traveler','rustblade',{},equipped).some(p=>p.model.startsWith('hero-d:hair:')));
  }
  const custom=look('scout','rustblade',{hair:'plaits',cape:'none',body:'masculine'});
  assert.ok(custom.some(p=>p.model==='extra:plaits'));
  assert.ok(!custom.some(p=>p.model.includes('cape-')||p.model.startsWith('hero-d:hair:')));
  assert.notEqual(custom[0].model,look('scout')[0].model);
});
test('The D gloves follow the actual weapon-side hand throughout all clips',()=>{
  for(const weapon of ['rustblade','wild.weapon','peaks.weapon','frost.weapon']){
    const parts=look('traveler',weapon),carry=weaponCarry(lib,weapon);
    const arms=lib.get(parts.find(p=>p.model==='hero-d:gloves:'+carry.model)?.model);
    assert.ok(arms,weapon);
    for(const [bone,[front,back]] of Object.entries(arms.palms)){
      const row=carry.rig.bones[bone];
      for(let f=0;f<lib.rig.frames;f++)for(let k=0;k<3;k++){
        const at=i=>arms.positions[(f*arms.meta.vertices+i)*3+k]*arms.meta.quantum;
        const value=(at(front)+at(back))/2;
        assert.ok(Math.abs(value-row[f*9+k]-.3*row[f*9+3+k])<.001,weapon+' '+bone+' '+f);
      }
    }
    assert.deepEqual(Object.keys(arms.palms),['RightHand','LeftHand']);
  }
});
