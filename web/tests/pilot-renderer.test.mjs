import { LEGACY_ABBEY } from '../src/world.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, LEGACY_FOREST, LEGACY_SCREENS } from '../src/world.mjs';
import { buildDetailedScene } from '../src/detailed-scene.mjs';
import { PilotCanvas, actorLabelLeft } from '../src/pilot-canvas.mjs';
import { actorFrame } from '../src/pilot-actors.mjs';

// Exercise the real rendering path without a browser/GPU dependency. This records
// text commands; visual appearance still needs the browser review.
function canvasRecorder(text){
  const context={font:'',measureText(value){return {width:String(value).length*6};},
    fillText(value,x,y){assert.equal(typeof value,'string');assert.ok(Number.isFinite(x)&&Number.isFinite(y));text.push(value);},
    setTransform(){},save(){},restore(){},translate(){},scale(){},fillRect(){},drawImage(){}};
  return {width:1,height:1,getContext(){return context;}};
}

test('actor labels choose a visible side and stay within the camera viewport',()=>{
  assert.equal(actorLabelLeft(120,30,40,100,200),155);
  assert.equal(actorLabelLeft(250,30,40,100,200),205);
  assert.equal(actorLabelLeft(105,30,40,100,200,true),140);
  assert.equal(actorLabelLeft(150,30,400,100,200),104);
  assert.equal(actorLabelLeft(150,30,40,100,200,true),105);
});

test('walking dust and all three shrine states render without interrupting the frame',()=>{
  const previous=globalThis.document,text=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_FOREST),painter=new PilotCanvas(canvasRecorder(text),scene);
    painter.resize(700,350);
    const draw=(time,walking,step)=>painter.paint({facing:'right'},{x:49,y:9,walking,step},time,true);
    scene.runes={awake:0,complete:false};draw(1000,true,.2);
    assert.ok(painter.puffs.length>0,'A walking frame really produces dust');
    assert.ok(text.includes('RUNES 0/3'));
    scene.runes={awake:1,complete:false};draw(1120,true,.7);assert.ok(text.includes('RUNES 1/3'));
    scene.runes={awake:3,complete:true};draw(1160,false,1);assert.ok(text.includes('SCEAU OBTENU'));
    draw(1500,false,1);assert.equal(painter.puffs.length,0,'Dust expires after the step');
    painter.paint({facing:'down'},{x:49,y:9,walking:false},1700,false);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('abbey inscription, guardian and altar render from guarded to recovered',()=>{
  const previous=globalThis.document,text=[];globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_ABBEY),painter=new PilotCanvas(canvasRecorder(text),scene);painter.resize(700,350);
    scene.relic={guarded:true};painter.paint({facing:'up'},{x:32,y:6,walking:false},1000,true);assert.ok(text.includes('INSCRIPTION'));
    painter.paint({facing:'right'},{x:53,y:14,walking:false},1200,true,true);assert.ok(text.some(t=>t.startsWith('BOSS / GARDIEN')));assert.ok(text.some(t=>t.includes('BRAISE GARDEE')));
    scene.relic={guarded:false};scene.area={...scene.area,entities:scene.area.entities.filter(e=>e.id!=='sentinel')};text.length=0;
    painter.paint({facing:'right'},{x:53,y:14,walking:false},1500,false,true);assert.ok(text.includes('BRAISE EMPORTEE'));assert.ok(!text.some(t=>t.startsWith('BOSS / GARDIEN')));
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('an isolated renderer can supply an actor preview without changing the default renderer',()=>{
  const previous=globalThis.document,text=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_FOREST),calls=[];
    const baseline=new PilotCanvas(canvasRecorder(text),scene);
    const alternate=new PilotCanvas(canvasRecorder(text),scene,{
      frameForActor:(id,facing,pose)=>{calls.push([id,facing,pose]);return actorFrame(id,facing,pose);},
    });
    baseline.resize(700,350);alternate.resize(700,350);
    const state={facing:'right'},visual={x:49,y:9,walking:true,step:.25};
    alternate.paint(state,visual,1000,true,true);
    assert.ok(calls.some(([id,facing,pose])=>id==='hero'&&facing==='right'&&pose===1));
    calls.length=0;
    baseline.paint(state,visual,1000,true,true);
    assert.equal(calls.length,0);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('the renderer draws the selected stride and falls back to rest when walking ends',()=>{
  const previous=globalThis.document,text=[],calls=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_FOREST);
    const painter=new PilotCanvas(canvasRecorder(text),scene,{
      frameForActor:(id,facing,pose)=>{if(id==='hero')calls.push([facing,pose]);return actorFrame(id,facing,pose);},
    });
    painter.resize(700,350);
    for(const [facing,stride] of [['left',1],['right',2]]){
      painter.paint({facing},{x:49,y:9,walking:true,step:.5,poseStep:.5,stride},1000,false,true);
      painter.paint({facing},{x:49,y:9,walking:false,step:1,poseStep:1,stride},1100,false,true);
    }
    assert.deepEqual(calls,[['left',1],['left',0],['right',2],['right',0]]);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('the map renderer uses the four published creature models for their matching enemies',()=>{
  const previous=globalThis.document,text=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_FOREST);
    scene.area={...scene.area,entities:[
      {id:'test-wolf',x:48,y:9,type:'enemy',enemy:'wolf',glyph:'w',name:'Loup des ronces'},
      {id:'test-shade',x:49,y:9,type:'enemy',enemy:'shade',glyph:'s',name:'Ombre affamee'},
      {id:'test-sentinel',x:50,y:9,type:'enemy',enemy:'sentinel',glyph:'G',name:'Gardien de Cendre',boss:true},
      {id:'last-king',x:51,y:9,type:'enemy',enemy:'last-king',glyph:'G',name:'Le Dernier Roi',boss:true},
    ]};
    const painter=new PilotCanvas(canvasRecorder(text),scene);painter.resize(700,350);
    painter.paint({facing:'right'},{x:49,y:9,walking:false},1000,true,true);
    const keys=[...painter.actorCaches.keys()].join('|');
    for(const kind of ['wolf','bat','skeleton','dragon'])assert.match(keys,new RegExp(`creature-foe:${kind}:`));
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('regional decorations render with cached biome variants and never duplicate work',()=>{
  const previous=globalThis.document,text=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(WORLD['fen.town']);
    assert.equal(scene.props.length,16);
    assert.equal(scene.props.filter(prop=>prop.asset==='cottage'||prop.asset==='townhouse').length,4);
    const painter=new PilotCanvas(canvasRecorder(text),scene);painter.resize(700,350);
    painter.overview=true;
    const state={facing:'right'},visual={x:30,y:19,walking:false};
    painter.paint(state,visual,1000,true,true);
    const first=[...painter.propCaches.keys()].sort();
    // The two halves of a facade share asset, facing, variation and scale, so
    // each house type still costs a single cached canvas.
    assert.equal(first.length,14);
    assert.ok(first.some(key=>key.includes('static-prop:cottage')));
    assert.ok(first.some(key=>key.includes('static-prop:townhouse')));
    assert.ok(first.some(key=>key.includes('static-prop:tree1')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:bush2')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:grass-tuft')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:flower-cluster')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:barrel')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:crate')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:bench')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:plank-bridge')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:market-awning')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:porch-roof')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:timber-wall')&&key.includes('marsh:')));
    assert.ok(first.some(key=>key.includes('static-prop:town-gate')&&key.includes('marsh:')));
    painter.paint(state,visual,1100,true,true);
    assert.deepEqual([...painter.propCaches.keys()].sort(),first);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('a biome-specific tree reaches the regional renderer',()=>{
  const previous=globalThis.document,text=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_SCREENS['fen.wild']);
    assert.ok(scene.props.some(prop=>prop.asset==='willow-tree'));
    const painter=new PilotCanvas(canvasRecorder(text),scene);painter.resize(700,350);painter.overview=true;
    painter.paint({facing:'right'},{x:30,y:19,walking:false},1000,true,true);
    assert.ok([...painter.propCaches.keys()].some(key=>key.includes('static-prop:willow-tree')&&key.includes('marsh:')));
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('the renderer accepts a custom prop frame source for prefab review',()=>{
  const previous=globalThis.document,text=[],calls=[];
  globalThis.document={createElement(){return canvasRecorder(text);}};
  try{
    const scene=buildDetailedScene(LEGACY_FOREST);
    const fake={width:16,height:16,glyphs:new Uint8Array(16*16).fill(93),
      inks:new Uint16Array(16*16),colors:['#b7c6ad'],coverage:new Uint8Array(16*16).fill(255),
      anchor:{x:8,y:15},scale:.5,backing:'#080f0e'};
    const painter=new PilotCanvas(canvasRecorder(text),scene,{propFrameFor:(asset,facing)=>{calls.push([asset,facing]);return fake;}});
    painter.resize(700,350);painter.overview=true;
    painter.paint({facing:'down'},{x:49,y:9,walking:false},1000,false,true);
    assert.ok(calls.length>0);
    assert.ok(calls.every(([asset,facing])=>typeof asset==='string'&&typeof facing==='string'));
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
