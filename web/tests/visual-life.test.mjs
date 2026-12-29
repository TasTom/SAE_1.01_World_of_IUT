import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { heroLook, foeLook, entityLook, strayLook } from '../src/gfx/actors.mjs';
import { STRAYS } from '../src/strays.mjs';
import { alive } from '../src/gfx/beasts.mjs';
import { creatureMotion, fallen } from '../src/gfx/creature-motion.mjs';
import { focusAt, fragments } from '../src/gfx/combat-motion.mjs';
import { striking } from '../src/gfx/stage-view.mjs';
import { fieldPose, openChest, leverParts } from '../src/gfx/field-motion.mjs';
import { closingModel } from '../src/gfx/hero-actions.mjs';
import { resident, weather, fieldWeather, solarTime, swallows } from '../src/gfx/ambient-life.mjs';
import { Particles } from '../src/gfx/particles.mjs';
import { ENEMIES, WORLD } from '../src/world.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { villageTree, villageHouse } from '../src/gfx/clairval.mjs';
import { outcrop, wildTree, portal, monument, bridgeRail, fieldDetail } from '../src/gfx/landscape.mjs';
import { cellSize, FIELD_PERSON, residentScale, upright, fieldPart, fieldScale, fieldPartScale } from '../src/gfx/game-view.mjs';
import { travelPose } from '../src/gfx/hero-motion.mjs';
import { cellSize as rendererCell, cameraBasis, projectLamp, shadowLamps, lampMatrix } from '../src/gfx/renderer.mjs';
import { relief, setRelief, mirrorMatrix, reflectiveGround, barkType, surfaceProfile } from '../src/gfx/renderer.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { CUTS, RAMP_LENGTH, SHAPES } from '../src/gfx/materials.mjs';
import { floraMeshes, plantScene, footprints, bendPlant, fallingLeaves } from '../src/gfx/vegetation.mjs';
import { canopyField, fieldAtlas, reflectedLight } from '../src/gfx/renderer.mjs';

test('solar shadows, night factor and twilight tint vary smoothly over six minutes', () => {
  assert.equal(solarTime(25).night,0);
  assert.equal(solarTime(205).night,1);
  assert.ok(solarTime(115).sky.sun[0]>solarTime(295).sky.sun[0]);
  assert.ok(solarTime(295).sky.sunDir[0]<0 && solarTime(115).sky.sunDir[0]>0);
  for(let i=0;i<360;i++) {
    const now=solarTime(i),next=solarTime(i+1);
    assert.deepEqual(now,solarTime(i+360));
    assert.ok(Math.abs(now.night-next.night)<.05);
    assert.ok(Math.abs(Math.hypot(...now.sky.sunDir)-1)<1e-6 && now.sky.sunDir[1]>.25);
    for(const [name,values] of Object.entries(now.sky))
      assert.ok(values.every((v,j)=>Number.isFinite(v) && Math.abs(next.sky[name][j]-v)<.1));
  }
});

test('birds share one flight path across cameras, keep their wing pivot and leave during storms', () => {
  const flock=(x,t,night=0,rain=0)=>{
    const actors=[];
    swallows(actors,t,{x,z:13},night,rain);
    return actors;
  };
  assert.deepEqual(flock(12,4),flock(13,4));
  assert.equal(flock(12,4).length,12);
  assert.notDeepEqual(flock(12,4)[1].turn,flock(12,4.1)[1].turn);
  assert.deepEqual(flock(12,4,1),[]);
  assert.deepEqual(flock(12,4,0,1),[]);
  for(const job of ['elder','bard','healer','townsfolk']) {
    assert.deepEqual(resident(job,2,1,true),resident(job,2,1,false));
    assert.notDeepEqual(resident(job,2,6,true),resident(job,2,6,false));
  }
});

test('ground contacts preserve both canopy channels and stop outside the foundation', () => {
  const rect=[0,0,12,10], actors=[{model:'pine2',x:2.25,z:2.25,scale:[1,1,1]},
    {model:'townhouse',x:7.25,z:5.25,scale:[1,1.4,1]}];
  const field=fieldAtlas(actors,rect), shade=(x,z)=>field.data[4*(z*field.width+x)+2];
  assert.deepEqual(field.data.filter((_,i)=>i%4<2),canopyField(actors,rect).data);
  assert.equal(shade(4,4),255);
  assert.ok(shade(5,4)>0 && shade(5,4)<255);
  assert.equal(shade(14,12),255);
  assert.ok(shade(14,13)>0 && shade(14,13)<255);
  assert.equal(shade(14,15),0);
  assert.deepEqual(fieldAtlas([...actors,...actors],rect).data.filter((_,i)=>i%4===2),
    field.data.filter((_,i)=>i%4===2));
});

test('water film remains after rain but dries before the weather loop repeats', () => {
  const at=(t,biome='marsh')=>fieldWeather({biome},t,true,weather({biome,mist:.1},t,true));
  assert.equal(at(24).wet,0);
  assert.equal(at(51).wet,1);
  assert.equal(at(77).rain,0);
  assert.ok(at(77).wet>.5 && at(77).wet>at(92).wet);
  assert.equal(at(103).wet,0);
  assert.equal(at(50,'desert').wet,0);
  assert.equal(at(46,'snow').wet,0);
  assert.equal(at(46,'snow').squall,1);
  assert.ok(at(80,'snow').drift>0);
  assert.equal(at(103,'snow').drift,0);
  assert.equal(fieldWeather({},46,false),null);
  for (const key of ['cave','indoor','sunless']) assert.equal(fieldWeather({[key]:true},46,true),null);
});

test('wind, snow and impacts are deterministic, track ground height and respect the buffer', () => {
  const p=new Particles(), camera={x:4,z:3};
  const draw=(t,rain,climate)=>{
    p.step(.016,t,camera,6,5,[],rain,climate);
    return p.data().slice();
  };
  p.reset({air:'dust',emitters:[],ground:{heightAt:()=>.31}});
  const storm={wind:.8,squall:0}, legacy=draw(44,1), data=draw(44,1,storm);
  assert.ok(data.length>legacy.length && data.length<p.buffer.length);
  assert.ok(data.slice(40*7).every((v,i)=>Number.isFinite(v) && (i%7!==1 || v>=.309)));
  draw(59,1,storm);
  assert.deepEqual(draw(44,1,storm),data);
  assert.deepEqual(draw(44,1,null),legacy);
  p.reset({air:'snow',emitters:[]});
  assert.equal(draw(43,0,{wind:.7,squall:1}).length,590*7);
  assert.equal(draw(43,0,null).length,420*7);
});

test('canopy humidity extends beyond crowns and only comes from trees', () => {
  const rect=[-4,-4,16,12], oak={model:'oak3',x:2.25,z:2.25,scale:[1,1,1]};
  const field=canopyField([oak,{...oak,model:'oak-door'},{...oak,model:'rock'}],rect);
  const at=(x,z)=>2*(Math.floor((z+4)*2)*field.width+Math.floor((x+4)*2));
  assert.equal(field.trees,1);
  assert.equal(field.data[at(2,2)+1],255);
  assert.ok(field.data[at(4,2)]>0);
  assert.equal(field.data[at(4,2)+1],0);
  assert.equal(field.data[at(10,2)],0);
  assert.deepEqual(canopyField([oak],rect).data,field.data);
  const dense=canopyField([oak,oak,oak],rect);
  assert.equal(dense.data[at(2,2)],255);
});

test('canopy texture is finite at map edges; an open courtyard has no shafts', () => {
  const rect=[0,0,3,6];
  const empty=canopyField([],rect);
  assert.equal(empty.data.length,3*6*8);
  assert.ok(empty.data.every(v=>v===0));
  const edge=canopyField([{model:'willow2',x:-.1,z:0,scale:1}],rect);
  assert.ok(edge.data[0]>0);
  assert.equal(edge.data.at(-2),0);
});

test('diffuse spill follows lamp colour, floor pigment and distance fade', () => {
  const lamp={x:0,z:0,color:[2,1,.5]}, floor={rect:[-1,-1,2,2],width:2,height:2,
    colors:new Uint8Array(Array(4).fill([255,102,0,255]).flat())};
  assert.deepEqual(reflectedLight(floor,lamp,.5),[1,.2,0]);
  assert.deepEqual(reflectedLight(floor,lamp,0),[0,0,0]);
  assert.deepEqual(reflectedLight(floor,{...lamp,x:3},1),[0,0,0]);
});

test('one eased sheet of lightning per front, overcast arrives before the rain', () => {
  const scene={biome:'meadow',mist:.2};
  const sky=t=>weather(scene,t,true);
  assert.ok(sky(23).cloud>0 && !sky(23).rain);
  assert.ok(sky(79).cloud>0 && !sky(79).rain);
  assert.equal(sky(47.25).lightning,1);
  assert.deepEqual(sky(0),sky(104));
  let pulses=0, prev=0;
  for (let n=0;n<104*60;n++) {
    const {lightning,storm,rain,cloud}=sky(n/60);
    if (lightning>0 && prev===0) pulses++;
    assert.ok(lightning>=0 && lightning<=storm && storm<=rain && rain<=cloud && cloud<=1);
    assert.ok(Math.abs(lightning-prev)<.08);
    prev=lightning;
  }
  assert.equal(pulses,1);
});

test('no storm effects in dry places, interiors or with reduced motion', () => {
  const scene={biome:'marsh',mist:.24};
  for (const extra of [{indoor:true},{cave:true},{sunless:true},{biome:'desert'},{biome:'snow'},{}]) {
    const s=weather({...scene,...extra},47.25,Object.keys(extra).length>0);
    assert.equal(s.cloud+s.storm+s.rain+s.lightning,0);
  }
});

test('flora meshes fit the static atlas format and use existing C materials', () => {
  const models=floraMeshes();
  for (const {meta,positions,colors} of Object.values(models)) {
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    assert.equal(meta.vertices%3,0);
    assert.ok([...meta.min,...meta.max].every(x=>Number.isFinite(x)&&Math.abs(x)<2));
    for (let i=3;i<colors.length;i+=4) assert.ok(Object.values(CLS).includes(colors[i]));
  }
  assert.ok(models.lanternCap.colors.some((v,i)=>i%4===3 && v===CLS.EMISSIVE));
});

test('a footprint falls away smoothly and never follows a teleport or reduced motion', () => {
  const trail=[], fern=Object.freeze({x:1,z:1,plant:1});
  footprints(trail,fern,0,true);
  assert.equal(bendPlant(fern,trail,0).bend[2],1);
  assert.equal(bendPlant(fern,trail,.36).bend[2],.5);
  const tree={...fern,plant:2};
  assert.equal(bendPlant(tree,trail,0),tree);
  footprints(trail,{x:4,z:1},.1,true);
  assert.equal(bendPlant(fern,trail,.1),fern);
  for (let i=1;i<200;i++) footprints(trail,fern,i*.01,true);
  assert.ok(trail.length<=14 && trail[0].time>=1.27);
  footprints(trail,fern,2,false);
  assert.deepEqual(trail,[]);
});

test('planting leaves the C scene intact, respects obstacles and varies by biome', () => {
  const row=i=>Array.from({length:30},(_,x)=>[x<8?CLS.WATER:x<14?CLS.PATH:CLS.GRASS]);
  const tuft=Object.freeze({model:'tuft',x:16.5,z:12.5,scale:[1,1,1]});
  const scene={width:30,height:30,biome:'meadow',statics:Object.freeze([tuft]),plan:Array.from({length:30},row),
    ground:{boardSalt:42,heightAt:()=>.1}};
  const area={id:'forest',blocked:scene.plan.map((r,i)=>r.map(()=>i<9))};
  const plants=plantScene(scene,area,[],null);
  assert.equal(plants.statics[0].model,'fern');
  assert.equal(plantScene({...scene,biome:'marsh'},{...area,id:'fen.wild'},[],null).statics[0].model,'rush');
  assert.equal(scene.statics[0].model,'tuft');
  assert.ok(plants.statics.length>2);
  for (const o of plants.statics) assert.ok(o.x>=14 && o.z>=9);
  const [first,other]=plants.statics.slice(1,3);
  const tile=o=>({x:Math.floor(o.x),y:Math.floor(o.z)});
  const protectedGrove=plantScene(scene,{...area,doors:[tile(first)]},[tile(other)],null);
  for (const o of protectedGrove.statics) {
    assert.notDeepEqual(tile(o),tile(first)); assert.notDeepEqual(tile(o),tile(other));
  }
  for (const key of ['indoor','cave','sunless']) assert.equal(plantScene({...scene,[key]:true},area,[],null),null);
});

test('leaves are world anchored, deterministic, and limited in dense woods', () => {
  const tree={x:2,z:3,y:0,height:3,seed:.16};
  const sample=(x,count=1,time=1)=>{
    const actors=[];
    fallingLeaves({autumn:true,trees:Array(count).fill(tree)},{x,z:2},time,7,5,actors);
    return actors;
  };
  assert.ok(sample(2).length>0);
  assert.deepEqual(sample(2),sample(3));
  assert.notDeepEqual(sample(2),sample(2,1,2));
  assert.equal(sample(2,120).length,24);
  assert.deepEqual(sample(21),[]);
});

test('material: trunks, birch scars and cut boards have distinct grain', () => {
  for (const model of ['oak3','pine2','ancient2','willow','dead2','stump']) assert.equal(barkType(model),1);
  assert.equal(barkType('birch'),2);
  for (const model of ['block','crate','forge','bench','fence','gate','deadbolt','oak-door']) assert.equal(barkType(model),0);
});

test('material: vegetation respects damp rock, dry biomes and interiors', () => {
  const growth = (biome,extra) => surfaceProfile({ biome,...extra }).moss;
  assert.ok(growth('marsh') > growth('meadow') && growth('meadow') > 0);
  assert.ok(growth('fungal',{ cave:true }) > 0 && growth('fungal',{ cave:true }) < growth('fungal'));
  assert.equal(growth('wild',{ indoor:true }),0);
  for (const biome of ['volcanic','desert','snow','unknown']) assert.equal(growth(biome),0);
});

test('material: indoor and special puzzle surfaces sharing SOIL do not get pebbles', () => {
  for (const biome of ['quilt','ink','paper','unknown']) assert.equal(surfaceProfile({biome}).earth,false);
  assert.equal(surfaceProfile({biome:'meadow',indoor:true}).earth,false);
  assert.equal(surfaceProfile({biome:'marsh'}).earth,true);
});

test('mirror: preserve the camera, align paving and compensate for the sunken stream', () => {
  const { up, forward } = cameraBasis(50*Math.PI/180);
  const view = new Float32Array([1,0,0,0, 0,up[1],forward[1],0, 0,up[2],forward[2],0, -10,4,.5,1]);
  const copy = view.slice(), mirror = mirrorMatrix(view);
  assert.deepEqual(view,copy);
  assert.deepEqual(mirrorMatrix(mirror),view);
  const line = (m,y,z) => m[5]*y + m[9]*z + m[13];
  for (const plane of [0,-.38]) {
    const pole = 1.7, bank = 9;
    const receiver = bank - (pole-plane)*up[1]/up[2];
    assert.ok(receiver > bank);
    assert.ok(Math.abs(line(mirror,pole,bank) - line(view,-plane,receiver)) < 1e-6);
  }
});

test('reflection pass only runs near water or wet paving and wood, never on lava', () => {
  const kinds = new Uint8Array(18*6).fill(CLS.GRASS);
  kinds[0] = CLS.WATER; kinds[4] = CLS.LAVA;
  kinds[8] = CLS.PAVING; kinds[12] = CLS.WOOD; kinds[107] = CLS.WATER;
  const near = reflectiveGround({kinds,width:18,height:6,rect:[-5,-2,9,3]});
  const at = (x,z,wet=false) => near(x,z,x+.01,z+.01,wet);
  assert.ok(at(-4.9,-1.8) && at(3.95,.95));
  assert.ok(!at(-2.5,-1.5,true) && !at(-1,-1) && !at(1.5,-1));
  assert.ok(at(-1,-1,true) && at(1.5,-1,true));
  assert.ok(!at(-7,-1) && !at(8,0,true));
});

test('torch projection: ground points share a ray with the caster but lie behind it', () => {
  const m = lampMatrix({ x: 4, y: 2, z: 8, radius: 6 });
  const project = (x,y,z) => {
    const p = [0,1,2,3].map(i => m[i]*x + m[i+4]*y + m[i+8]*z + m[i+12]);
    return p.slice(0,3).map(v => v/p[3]);
  };
  const caster = project(5,1,7), floor = project(6,0,6);
  assert.deepEqual(caster.slice(0,2), floor.slice(0,2));
  assert.ok(caster[2] > -1 && caster[2] < floor[2] && floor[2] < 1);
  assert.ok(project(10,0,8)[0] < 1);
});

test('local shadows ignore hero fill, fade at ties and stay inside the three-lamp budget', () => {
  const at = (x,power=1) => ({l:{x,y:1.5,z:0,radius:6,color:[2,1,.4]}, power});
  const camera = {x:0,z:0}, fill = at(0);
  fill.l.color = [1.05,.82,.55];
  const pick = (...extra) => shadowLamps([at(2),at(1,.8),fill,at(15),...extra], camera);
  assert.deepEqual(pick(at(3),at(5)).map(a => a.l.x), [1,2,3]);
  assert.equal(pick(at(3),at(-3)).length, 2);
  assert.ok(pick(at(3),at(3.5))[2].weight < .5);
  assert.equal(pick()[0].weight, .8);
});

test('lamp stays attached to its glyph as the view scrolls or changes density', () => {
  const basis = cameraBasis(.87), l = { x: 25.75, y: 2.6, z: 16.5, radius: 5.9 };
  const at = (origin, dpr) => {
    const [w,h] = rendererCell(dpr);
    return projectLamp(l, basis, origin, w * .02 / dpr, h * .02 / dpr, -16);
  };
  const a = at([40, -3], 1), b = at([41, -4], 1);
  assert.deepEqual(a, at([40, -3], 2));
  assert.deepEqual(b, [a[0] - 1, a[1] + 1, a[2], a[3]]);
  assert.ok(a[2] > 0 && a[2] < 1 && a[3] > 0);
});

test('a lamp towards the camera has smaller depth, a nearer occluder can hide it', () => {
  const depth = z => projectLamp({ x: 0, y: 1, z, radius: 6 }, cameraBasis(0), [0,0], .06, .1, 0)[2];
  assert.equal(depth(0), .5);
  assert.ok(depth(3) < depth(1));
});

test('Relief: four materials, three printable cuts per tone, same silhouette atlas', () => {
  assert.equal(CUTS.length, 4 * 3);
  assert.equal(SHAPES.length, 16);
  for (const row of CUTS) {
    assert.equal(row.length, RAMP_LENGTH);
    assert.match(row, /^[!-~]+$/);
  }
  for (let i = 0; i < CUTS.length; i += 3)
    for (let j = 1; j < RAMP_LENGTH; j++)
      assert.ok(new Set(CUTS.slice(i, i + 3).map(row => row[j])).size >= 2);
});

test('C is the default, the experimental atlas never changes the logical grid', () => {
  const original = relief;
  assert.equal(original, false);
  try {
    for (const enabled of [false, true, false]) {
      setRelief(enabled);
      assert.equal(relief, enabled);
      assert.deepEqual(rendererCell(1), [3,5]);
      assert.deepEqual(rendererCell(2), [6,10]);
    }
  } finally { setRelief(original); }
});

test('profile C uses a single 3 by 5 logical grid from the renderer to the stage', () => {
  assert.equal(cellSize, rendererCell);
  assert.deepEqual(cellSize(), [3,5]);
  assert.deepEqual(cellSize(.75), [3,5]);
  assert.deepEqual(cellSize(1), [3,5]);
  assert.deepEqual(cellSize(1.25), [4,6]);
  assert.deepEqual(cellSize(1.5), [5,8]);
  assert.deepEqual(cellSize(2), [6,10]);
});

const lib = await new ModelLibrary().load(async url => {
  const data = await readFile(url);
  return { ok: true, json: () => JSON.parse(data.toString()), arrayBuffer: () => Uint8Array.from(data).buffer };
});
test('Clairval scenery packs deterministic meshes without coordinate wraparound', () => {
  const inspect=(make,expected)=>{
    const mesh=make(), {positions,colors,meta}=mesh;
    assert.deepEqual(mesh,make());
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    assert.equal(meta.vertices%3,0);
    assert.ok(meta.vertices>0 && meta.vertices<12000);
    for (const edge of [...meta.min,...meta.max]) assert.ok(Math.abs(edge/meta.quantum)<32767);
    const tags=new Set();
    for (let i=3;i<colors.length;i+=4) tags.add(colors[i]);
    for (const tag of tags) assert.ok(Object.values(CLS).includes(tag) && tag!==CLS.VOID);
    for (const tag of expected) assert.ok(tags.has(tag));
  };
  for (const variant of [0,1]) {
    for (const tree of ['oak','oak2','oak3','birch','ancient','ancient2'])
      inspect(()=>villageTree(tree,variant),[CLS.WOOD,CLS.FOLIAGE]);
    for (const {label,style} of WORLD.village.houseLabels)
      inspect(()=>villageHouse(style||label,variant,5.1),[CLS.ROOF,CLS.WOOD,CLS.EMISSIVE,CLS.STONE]);
  }
});

test('plate 55 C scales the whole travelling rig without altering the shared appearance', () => {
  assert.equal(FIELD_PERSON,.75);
  for (const id of ['traveler','guard','scout','mystic']) {
    const hero=heroLook(lib,id,{weapon:'rustblade',armor:'coat',rings:[]});
    const original=hero.parts.map(p=>p.scale);
    for (const part of hero.parts)
      assert.deepEqual(upright(part,FIELD_PERSON).scale,upright(part).scale.map(n=>n*.75));
    assert.deepEqual(hero.parts.map(p=>p.scale),original);
  }
  const resident={npc:true,parts:[{model:'human'}]};
  assert.equal(residentScale(resident,true),.75);
  assert.equal(residentScale(resident,false),1);
  assert.equal(residentScale({...resident,hostile:true},true),1);
  assert.equal(residentScale({npc:true,parts:[{model:'wolf'}]},true),1);
  const a={}, b={};
  travelPose(a,.1,1.2/FIELD_PERSON,true);
  travelPose(b,.1,1.6,true);
  assert.ok(Math.abs(a.stride-b.stride)<1e-6);
});

test('field creatures: angled limbs and axis-aligned pieces shrink exactly once, combat poses stay intact', () => {
  const inspect=(look, entity)=>{
    assert.equal(fieldScale(look,entity,false),1);
    const k=fieldScale(look,entity,true);
    assert.equal(k,.75);
    const pose={t:1.7,walk:.65,step:4.4,hit:0,hurt:0};
    const parts=alive(look,pose), before=structuredClone(parts);
    for (const p of parts) {
      const normal=fieldPart(p,1,look.rim), small=fieldPart(p,k,look.rim);
      const vector=part=>part.turn || [part.scale].flat();
      assert.deepEqual(vector(small),vector(normal).map(s=>s*k));
      if (p.turn) assert.deepEqual(small.scale,normal.scale);
      assert.ok(vector(small).every(Number.isFinite));
    }
    assert.deepEqual(parts,before);
  };
  for (const id of ['wolf','shade','last-king','bone.boss']) {
    const e={type:'enemy',enemy:id,id};
    inspect(entityLook(lib,e,{enemy:ENEMIES[id]}),e);
  }
  for (const {id} of STRAYS) for (const small of [false,true]) {
    const look=strayLook(lib,id,small);
    inspect({...look,npc:true},{type:small?'straypet':'stray',stray:id});
  }
  const cat={type:'homecat'};
  inspect(entityLook(lib,cat),cat);
});

test('field creatures: chairs, boats, signs and detection rings stay in map units', () => {
  const seat={type:'sitter'}, dog={model:'wolf'};
  assert.equal(fieldPartScale(seat,dog,1,true),.75);
  assert.equal(fieldPartScale(seat,dog,1,false),1);
  assert.equal(fieldPartScale(seat,{model:'block'},1,true),1);
  assert.equal(fieldPartScale({boat:2},{model:'block',dx:2},.75,true),1);
  const entity={beast:'wolf',sight:4};
  assert.equal(fieldScale({npc:true,parts:[]},entity,true),.75);
  assert.equal(fieldPartScale(entity,{model:'ball',dx:2,flat:true,bob:true},.75,true),1);
  assert.equal(fieldPartScale(entity,{model:'taper',dx:.2},.75,true),.75);
  assert.equal(fieldScale({parts:[]},{type:'straynotice'},true),1);
});

test('field creatures: sparks follow the displayed body and reset to the classic height', () => {
  const fx=new Particles();
  fx.reset({air:'dust',emitters:[]});
  const figure={look:{emitter:'spark'},entity:{x:1,y:2}};
  const positions=()=>{fx.step(0,1,{x:0,z:0},10,10,[figure]);return fx.data().slice(-14*7);};
  const original=positions();
  figure.effectScale=.75;
  const small=positions();
  for (let i=0;i<small.length;i+=7) {
    assert.equal(small[i],original[i]);
    assert.equal(small[i+2],original[i+2]);
    assert.ok(Math.abs(original[i+1]-small[i+1]-.175)<1e-5);
  }
  figure.effectScale=1;
  assert.deepEqual(positions(),original);
});

test('outdoor proportions preserve roots, cliff footprints, small stones and C geometry', () => {
  const seen=new Set();
  for (const area of [WORLD.forest,WORLD['wild.wild'],WORLD['peaks.wild']]) {
    const scene=buildScene(area,lib,{entities:area.entities});
    const before=scene.statics.map(o=>o.scale.slice());
    const grove=plantScene(scene,area,area.entities,lib);
    scene.statics.forEach((o,i)=>{
      const p=grove.statics[i], role=o.landscape;
      assert.deepEqual(o.scale,before[i]);
      if (!role) {
        if (/^rock[ABC]$/.test(o.model)) assert.equal(p,o);
        return;
      }
      if (o.threshold) return;
      seen.add(role);
      assert.deepEqual([p.x,p.y,p.z],[o.x,o.y,o.z]);
      const height=lib.size(o.model)[1]*o.scale[1];
      if (role==='tree') {
        assert.deepEqual(p.scale,o.scale.map((s,k)=>s*(k===1?1.4:1.12)));
        return;
      }
      assert.equal(p.scale[0],o.scale[0]);
      assert.equal(p.scale[2],o.scale[2]);
      if (height<=.8) assert.equal(p,o);
      else if (role==='giant') assert.ok(p.scale[1]>=o.scale[1] && lib.size(o.model)[1]*p.scale[1]<=7.80001);
      else assert.ok(p.scale[1]>o.scale[1] && p.radius>o.radius);
    });
  }
  assert.deepEqual(seen,new Set(['tree','giant','ridge','boulder']));
});

test('lair masonry clears the traveller, flames meet their stands and C lights stay put', () => {
  for (const id of ['peaks.wild','spore.wild','ink.wild']) {
    const area=WORLD[id], scene=buildScene(area,lib,{entities:area.entities});
    const lights=structuredClone(scene.lights), blocked=structuredClone(area.blocked), doors=structuredClone(area.doors);
    const grove=plantScene(scene,area,area.entities,lib);
    const entries=grove.lights.filter(o=>o.threshold);
    assert.equal(entries.length,area.flora.filter(p=>p.model==='lairdoor').length);
    assert.ok(entries.length);
    for (const light of entries) {
      const pieces=grove.statics.filter(o=>o.threshold===light.threshold);
      const get=role=>pieces.find(o=>o.landscape===role);
      const mouth=get('mouth'), beam=get('lintel');
      assert.ok(beam.y-mouth.y>heroLook(lib,'traveler').tall*1.22*FIELD_PERSON);
      assert.ok(mouth.y+mouth.scale[1]>=beam.y);
      assert.equal(mouth.x,light.x);
      const fires=pieces.filter(o=>o.landscape==='fire');
      assert.equal(fires.length,2);
      for (const fire of fires) {
        const stand=pieces.find(o=>o.landscape==='torch' && o.x===fire.x && o.z===fire.z);
        assert.equal(fire.y,stand.y+stand.scale[1]);
        assert.ok(light.y>fire.y && light.y<fire.y+fire.scale[1]);
      }
    }
    assert.deepEqual(scene.lights,lights);
    assert.deepEqual(area.blocked,blocked);
    assert.deepEqual(area.doors,doors);
  }
});

test('Clairval keeps the C scene, walkable doors, silhouettes outside the map and smoke outlets', () => {
  const area=WORLD.village, scene=buildScene(area,lib,{entities:area.entities});
  const before=structuredClone(scene.statics), doors=structuredClone(area.doors);
  const sources=structuredClone(scene.emitters);
  const grove=plantScene(scene,area,area.entities,lib);
  const trim=grove.statics.filter(o=>o.detail?.startsWith('town:'));
  assert.equal(trim.filter(o=>o.plant===3).length,12);
  assert.equal(trim.filter(o=>o.detail.startsWith('town:booth')).length,6);
  assert.equal(trim.filter(o=>o.detail==='town:market').length,2);
  assert.equal(trim.filter(o=>o.detail.startsWith('town:verge')).length,123);
  for(const o of trim) {
    const {meta}=lib.get(o.detail);
    assert.ok([...meta.min,...meta.max].every(v=>Number.isFinite(v)&&Math.abs(v/meta.quantum)<32767));
    assert.ok(!doors.some(d=>Math.floor(o.x)===d.x && Math.floor(o.z)===d.y));
  }
  assert.deepEqual(scene.statics,before);
  assert.deepEqual(scene.emitters,sources);
  assert.deepEqual(area.doors,doors);
  const villageDetail=o=>o.glass || o.detail?.includes(':clairval');
  const dressed=grove.statics.filter(villageDetail);
  assert.equal(dressed.filter(o=>!o.glass).length,123);
  assert.equal(dressed.filter(o=>o.glass).length,32);
  for (const o of dressed) {
    assert.ok(o.x>=0 && o.z>=0 && o.x<area.blocked[0].length && o.z<area.blocked.length);
    const original=before.find(b=>b.model===o.model && b.x===o.x && b.z===o.z);
    assert.ok(original);
    if (o.glass) {
      assert.deepEqual(o.scale,[1,1.4,1]);
      assert.ok(2*o.scale[1]>heroLook(lib,'traveler').tall*1.22*FIELD_PERSON);
      const door=doors.find(d=>d.x===o.x && d.y===Math.floor(o.z)+2);
      assert.ok(door && !area.blocked[door.y][door.x]);
      if (o.detail.endsWith('0')) {
        const smoke=grove.emitters.find(e=>e.type==='smoke' && e.x===o.x+.9 && e.z===o.z-.4);
        assert.ok(smoke && Math.abs(lib.get(o.detail).meta.max[1]*o.scale[1]-smoke.y)<.04);
      }
    } else {
      assert.deepEqual(o.scale,original.scale.map((s,i)=>s*(i===1?1.4:1.12)));
      const tree=grove.trees.find(t=>t.x===o.x && t.z===o.z);
      assert.equal(tree.height,lib.size(o.detail)[1]*o.scale[1]);
    }
  }
  assert.ok(!plantScene(scene,{...area,id:'other'},area.entities,lib).statics.some(villageDetail));
});

test('static landscape meshes are reproducible and fit the packed vertex format',()=>{
  function inspect(make) {
    const mesh=make(), {positions,colors,meta}=mesh;
    assert.deepEqual(mesh,make());
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    assert.ok(meta.vertices%3===0 && meta.vertices>0 && meta.vertices<7000);
    for(const edge of [...meta.min,...meta.max]) assert.ok(Math.abs(edge/meta.quantum)<32767);
    return mesh;
  }
  for(let i=0;i<4;i++) {
    for(const high of [true,false]) inspect(()=>outcrop(i,high));
    for(const name of ['pine','willow2','dead2','ancient','oak','birch']) inspect(()=>wildTree(name,i,true));
    for(const name of ['column','arch','corner','brokenarch','brokenwall']) inspect(()=>monument(name,i));
  }
  for(let i=3;i<=9;i++) inspect(()=>bridgeRail(i));
});

test('a distinct crown for each lair region, no central post across its mouth',()=>{
  const forms=new Set(),regions=new Set();
  let total=0;
  for(const area of Object.values(WORLD)) {
    const gates=area.flora?.filter(p=>p.model==='lairdoor');
    if (!gates?.length) continue;
    total+=gates.length;
    const region=area.region;
    regions.add(region);
    const {positions:p,meta}=portal(region);
    assert.ok(meta.min[1]>=-3.36 && meta.max[1]<3 && meta.vertices<7000);
    for(let k=0;k<p.length;k+=3) if(Math.abs(p[k]*meta.quantum)<.65)
      assert.ok(p[k+1]*meta.quantum>-.44,region);
    forms.add(Buffer.from(p.buffer).toString('base64'));
    const item=fieldDetail({model:'block',landscape:'lintel'},lib,area,null,0);
    assert.equal(item.detail,'block:portal:'+region);
    assert.deepEqual(lib.get(item.detail).positions,p);
  }
  assert.equal(forms.size,regions.size);
  assert.ok(regions.size>=18 && total>=21);
});

test('bridge timbers stay on walkable wood and parapets on existing barriers',()=>{
  const area=WORLD.village, scene=buildScene(area,lib,{entities:area.entities});
  const old=structuredClone(scene.statics);
  const grove=plantScene(scene,area,area.entities,lib);
  assert.deepEqual(scene.statics,old);
  const rails=grove.statics.filter(o=>o.rail), boards=grove.statics.filter(o=>o.detail?.startsWith('block:deck'));
  assert.equal(rails.length,6);
  for(const r of rails) {
    assert.ok(r.detail.startsWith('fence:rope'));
    for(let x=r.x-r.rail/2;x<r.x+r.rail/2;x++) assert.equal(area.blocked[Math.floor(r.z)][x],true);
  }
  const covered=new Set();
  for(const d of boards) {
    const span=Number(d.detail.slice('block:deck'.length)), y=Math.floor(d.z);
    for(let x=d.x-span/2;x<d.x+span/2;x++){
      assert.equal(area.colors[y][x],'wood');assert.equal(area.blocked[y][x],false);
      assert.ok(!covered.has(x+','+y));covered.add(x+','+y);
    }
  }
  assert.equal(covered.size,23+2*24);
});

test('rock, tree and monument geometry is shared by variant and honours C proportions',()=>{
  for(const [model,landscape] of [['rockB','ridge'],['pine','tree'],['ancient','giant'],['brokenarch',null],['column',null]]) {
    const o={model,landscape,scale:[1,2,1],x:4,z:5};
    const first=fieldDetail(o,lib,{},'snow',.23),cached=lib.get(first.detail);
    assert.ok(cached);
    const again=fieldDetail({...o,x:95,z:18},lib,{},'snow',.23);
    assert.equal(lib.get(again.detail),cached);
    assert.deepEqual(lib.size(first.detail),lib.size(model));
    assert.equal(first.scale,o.scale);
    assert.equal(o.detail,undefined);
    assert.equal(fieldDetail(first,lib,{},'snow',.32),first);
  }
  const prop={model:'rockB',scale:[2,2,2]};
  assert.equal(fieldDetail(prop,lib,{},'snow',.1),prop);
});

test('the bite closes on the slash clock, not at the peak of the jump', () => {
  const pose = t => creatureMotion('wolf',t,t,-1,-1,true);
  assert.ok(pose(.235).jaw > .96);
  assert.ok(pose(.3).jaw < .15);
  assert.ok(pose(.245).lift > pose(.323).lift);
  assert.equal(pose(.7).walk,0);
  assert.equal(creatureMotion('wolf',.23,.23,-1,-1,false).lift,0);
});
test('enemies remain finite through the attack, recoil, rage and fall', () => {
  for (const [id, enemy] of Object.entries(ENEMIES)) {
    const look = foeLook(lib,enemy,id);
    for (const [attack,hurt,down] of [[.13,-1,-1],[.26,-1,-1],[.9,.07,-1],[1,.38,.25],[2,1,.89]]) {
      const pose = creatureMotion(look.body, 12 + attack, attack, hurt, down, true, 1);
      pose.hit = striking(attack);
      for (const p of alive(look,pose)) {
        const part = fallen(p,pose,look.tall);
        assert.ok([part.dx ?? 0,part.y ?? 0,part.dz ?? 0,...(part.turn || []),...[part.scale].flat()].every(Number.isFinite), id);
      }
    }
  }
});
test('a fallen wolf rests on its side, its animation clock stops', () => {
  const pose = t => creatureMotion('wolf',17+t,t,t,t,true);
  assert.ok(pose(.9).angle > 1.3 && pose(.9).fold === 1);
  assert.ok(Math.abs(pose(.9).t - pose(2).t) < 1e-8);
  assert.equal(pose(.9).lift,0);
});
test('field actions put the weapon away, return to idle, or settle at the fire', () => {
  for (const kind of ['chest','lever','herb','device','brazier']) {
    assert.equal(fieldPose(kind,0).rest,1);
    assert.ok(fieldPose(kind,.7).clipTime >= 3);
    assert.equal(fieldPose(kind,2),null);
  }
  assert.ok(fieldPose('camp',20).clipTime >= 7);
  assert.equal(fieldPose('enemy',.2),null);
  assert.deepEqual(openChest(1)[4].y,openChest(0)[4].y);
  assert.ok(leverParts(1).at(-1).y < leverParts(0).at(-1).y);
});
test('a clothing preview leaves combat meshes and the original outfit alone', () => {
  const outfit = Object.freeze({ weapon: 'rustblade', armor: 'coat', rings: [] });
  const look = heroLook(lib,'traveler',outfit);
  const custom = heroLook(lib,'traveler',outfit,{ hair:'plaits',face:'beard',trim:'steel',cape:'none' });
  assert.notDeepEqual(custom.parts[0].palette,look.parts[0].palette);
  assert.ok(!custom.parts.some(part=>part.model.includes('cape-')));
  for (const part of custom.parts) {
    const model = lib.get(part.model), before = model.positions.slice();
    const field = lib.get(closingModel(lib,part.model,true));
    assert.equal(field.meta.clips.settle[1],9);
    assert.deepEqual(model.positions,before);
  }
});
test('a camera push never displaces selectable ranks or reduced motion', () => {
  assert.equal(focusAt(0,3,true),0);
  assert.equal(focusAt(0,1,false),0);
  assert.ok(focusAt(0,1,true) > .95);
  assert.equal(focusAt(.39,1,true),0);
  const pieces = t => fragments(t,{x:2,z:0,tall:1.5},1,[.6,.4,.3],true);
  assert.equal(pieces(-.1).length,0);
  assert.ok(pieces(.12).every(p=>p.y>0));
  assert.equal(pieces(.4).length,0);
});
test('weather stays outdoors and residents stop pacing to speak', () => {
  const scene = { biome:'meadow',mist:.2 };
  assert.equal(weather(scene,48,true).rain,1);
  for (const hidden of ['cave','sunless','indoor']) assert.equal(weather({...scene,[hidden]:true},48,true).storm,0);
  assert.equal(weather(scene,48,false).rain,0);
  assert.equal(resident('townsfolk',2,1).dx,0);
  assert.ok(Math.abs(resident('townsfolk',2,8).dx) < .3);
  const rain = new Particles();
  rain.reset({air:'snow',emitters:[{type:'cascade',x:2,y:1,z:1}]});
  rain.step(.01,48,{x:0,z:0},12,8,[],1);
  assert.ok(rain.data().every(Number.isFinite));
  assert.equal(rain.data().length % 7,0);
});
