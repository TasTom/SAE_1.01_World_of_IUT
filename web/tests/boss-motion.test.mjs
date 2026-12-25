import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ENEMIES } from '../src/world.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { foeLook, glassLook, partLook, eliteLook } from '../src/gfx/actors.mjs';
import { alive } from '../src/gfx/beasts.mjs';
import { creatureMotion } from '../src/gfx/creature-motion.mjs';
import { closingModel } from '../src/gfx/hero-actions.mjs';
import { dragonMotion, dragonFx, keeperMotion, keeperPart, keeperFx } from '../src/gfx/boss-motion.mjs';
import { FX_LANDS } from '../src/gfx/spell-fx.mjs';

const lib = await new ModelLibrary().load(async url => {
  const data = await readFile(url);
  return { ok:true, json:()=>JSON.parse(data.toString()), arrayBuffer:()=>Uint8Array.from(data).buffer };
});
const look = id => foeLook(lib,ENEMIES[id],id);
const bosses = Object.keys(ENEMIES).filter(id => ENEMIES[id].boss);
const from = {x:2,y:2.8,z:.35}, to = {x:-2,y:1.25,z:0};
function check(p,key) {
  assert.ok(lib.get(p.model), key + ' model ' + p.model);
  const values = [p.x ?? p.dx ?? 0,p.y ?? 0,p.z ?? p.dz ?? 0,...[p.scale].flat(),...(p.turn || []),...(p.tint || [])];
  assert.ok(values.every(n => Number.isFinite(n) && Math.abs(n)<35), key + ': ' + values);
}
test('a reflection inherits the original keeper even with a role, affix and showcase',()=>{
  for (const id of bosses) {
    const boss = look(id);
    assert.equal(boss.bossKey,ENEMIES[id].like || id);
    assert.equal(boss.mirror,!!ENEMIES[id].like);
    assert.equal(glassLook(lib,partLook(lib,eliteLook(boss,'ardent'),'guard'),{left:1,of:2},id).bossKey,boss.bossKey);
  }
  assert.equal(keeperMotion(look('wolf'),.3,-1), null);
});
test('dragon breath follows the muzzle and reaches the target on the impact clock',()=>{
  for (const fx of ['slash','spikes','burst']) {
    const t = FX_LANDS[fx];
    const flame = age => dragonFx(dragonMotion('last-king',age,-1,fx),from,to).parts;
    assert.equal(flame(0).length,0);
    assert.ok(flame(t-.08).every(p => p.x > to.x+.4));
    const parts = flame(t);
    assert.equal(parts[0].x,from.x);
    assert.ok(parts.some(p=>p.x<to.x+.25));
    assert.equal(flame(t+.24).length,0);
    for (const p of parts) check(p,fx);
  }
  for (const fx of ['smoke','heal','aura','mud','drain'])
    assert.equal(dragonMotion('bone.boss',.4,-1,fx).flare,0);
});
test('the hatchling leaps and bites instead of casting fire',()=>{
  const baby = t=>dragonMotion('bete.dernier',t,-1);
  assert.ok(baby(.23).lift>.15 && baby(.23).gape>.9);
  assert.ok(baby(.3).gape<.4 && baby(.3).flare===0);
  assert.equal(baby(.48).lift,0);
  assert.notEqual(dragonMotion('bone.boss',.36,-1).sweep,0);
});
test('dragons settle jaw first above ground, no late jump or surviving glow',()=>{
  for(const id of bosses.filter(id=>look(id).body==='dragon')) {
    const l=look(id);
    let last;
    for(let f=0; f<=84; f++) {
      const down=f/60, dragon=dragonMotion(l.bossKey,2+down,down);
      const p=alive(l,{t:Math.min(down,.49),dragon});
      const jaw=p.find(q=>q.muzzle);
      if (last) assert.ok(Math.abs(jaw.y-last.y) < .09*l.tall,id);
      assert.ok(jaw.y>0,id);
      if(f===84) {
        assert.ok(jaw.y < .09*l.tall);
        assert.equal(dragon.dim,1);
        assert.equal(dragonFx(dragon,from,to).parts.length,0);
      }
      last=jaw;
    }
  }
});
test('every keeper remains finite in anticipation, contact, stagger and death',()=>{
  for(const id of bosses) {
    const l=look(id);
    for(const [age,down] of [[0,-1],[.13,-1],[.3,-1],[.47,-1],[1,0],[1.3,.3],[1.57,.57],[1.96,.96],[2.32,1.32]]) {
      const pose=creatureMotion(l.body,29+age,age,down+.14,down,true,1);
      const k=keeperMotion(l,age,down,'slash',pose.rage);
      if(k) {
        Object.assign(pose,{keeper:k,hit:k.hit,fold:k.fold});
        for(const p of keeperFx(k,2,.5,l.mirror)) check(p,id);
        if(down>1.2) assert.equal(keeperFx(k,2,.5,l.mirror).length,0);
      } else {
        assert.equal(l.body,'dragon');
        pose.dragon=dragonMotion(l.bossKey,age,down);
      }
      for(const [i,p] of alive(l,pose).entries()) check(k?keeperPart(p,k,i):p,id);
    }
  }
});
test('human keeper clothes and weapons use the same kneeling frames without rewriting the hero',()=>{
  const original=lib.get('human').positions.slice();
  for(const id of bosses) {
    const l=look(id);
    if(!l.figure) continue;
    for(const p of l.parts.filter(p=>!Array.isArray(p.scale) && !p.far)) {
      const name=closingModel(lib,p.model,false,true);
      const model=lib.get(name);
      assert.equal(model.meta.clips.settle[1],7,id);
      assert.equal(model.positions.length,model.meta.frames*model.meta.vertices*3,id);
      assert.ok(lib.get(p.model).meta.clips[keeperMotion(l,.3,-1).clip],id);
    }
  }
  assert.deepEqual(lib.get('human').positions,original);
});
test('gesture families distinguish a charge, claws, rubble, ink, fire and glass',()=>{
  const ids=['wild.boss','reef.boss','peaks.boss','ink.boss','sentinel','kovak'];
  const poses=ids.map(id=>keeperMotion(look(id),.3,-1));
  assert.equal(new Set(poses.map(k=>k.kind)).size,ids.length);
  assert.ok(poses[0].nod>.8);
  assert.equal(poses.at(-1).clip,'cast');
  assert.equal(poses.at(-2).clip,'smash');
  for(const id of ids) {
    const l=look(id);
    assert.equal(keeperMotion(l,.4,-1,'heal').drive,0);
    assert.equal(keeperMotion(l,.4,-1,'smoke').clip,null);
    assert.equal(keeperMotion(l,1.5,1.16).drop,1);
    assert.equal(keeperMotion(l,.38,-1,'spikes').drive,1);
  }
});
test('the Colossus brings its hammer down to torso height, not through the ground',()=>{
  const l=look('peaks.boss');
  for (const rage of [0,1]) {
    const hammer = t => {
      const k=keeperMotion(l,t,-1,'slash',rage);
      const parts=alive(l,{t:100+t,hit:k.hit,keeper:k});
      return parts.find(p=>p.model==='block' && p.turn && p.scale[1]>.3*l.tall);
    };
    const raised=hammer(.135), landed=hammer(FX_LANDS.slash);
    assert.ok(raised.y > .96*l.tall);
    assert.ok(landed.y > .25*l.tall && landed.y < .46*l.tall);
    assert.ok(landed.dz > .85*l.tall);
  }
});
test('glass and chain reach the intended rank only on an ordinary attack',()=>{
  for (const id of ['kovak','sentinel']) {
    const l=look(id), k=keeperMotion(l,.3,-1), target={x:-2.16,z:0,tall:2.55};
    const bolts=keeperFx(k,3,0,false,target);
    assert.ok(bolts.some(p=>Math.abs(p.x-target.x)<.3 && Math.abs(p.y-1.37)<.16));
    assert.ok(keeperFx(k,3,0,false).every(p=>p.x>0));
    for(const p of bolts) check(p,id);
  }
});
