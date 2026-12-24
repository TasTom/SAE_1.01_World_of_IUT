import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { localAsciiFrames,localAsciiIdleFrames,localAsciiStaticFrames } from '../src/local-ascii-asset.mjs';
import { drawActor } from '../src/pilot-actors.mjs';

function manifest() {
  const frames=['down','right','up','left'].flatMap(direction=>Array.from({length:9},(_,i)=>({
    name:`${direction}-${String(i).padStart(2,'0')}-${i?'walk':'idle'}.png`,
    width:2,height:2,lines:['  ',' @'],colors:[['#000000','#000000'],['#000000','#abcdef']],
    coverage:[[0,0],[0,128]],
  })));
  return {format:'ascii-local-rgb-v1',visualReview:'pending',approvedForGame:false,settings:{width:2,height:2},frames};
}

test('offline ASCII frames retain coverage, color and one anchor per direction',()=>{
  const result=localAsciiFrames(manifest());
  assert.equal(result.down.length,9);
  assert.equal(result.down[0].coverage[3],128);
  assert.equal(result.down[0].colors[result.down[0].inks[3]],'#abcdef');
  assert.equal(result.down[0].glyphs[3],64);
  assert.deepEqual(result.down.map(frame=>frame.anchor),Array(9).fill(result.down[0].anchor));
  const bad=manifest();bad.frames[0].coverage[1][1]=256;
  assert.throws(()=>localAsciiFrames(bad),/couverture invalide/i);
});

test('character drawing applies coverage and restores caller alpha',()=>{
  const frame=localAsciiFrames(manifest()).down[0],events=[];
  const ctx={globalAlpha:.8,fillRect(){events.push(this.globalAlpha)},fillText(){events.push(this.globalAlpha)}};
  drawActor(ctx,frame,1,1);
  assert.equal(events.length,2);
  assert.ok(events.every(alpha=>Math.abs(alpha-.8*128/255)<1e-10));
  assert.equal(ctx.globalAlpha,.8);
});

test('static prop frames keep four orientations and one shared ground anchor',()=>{
  const frames=['down','right','up','left'].map(direction=>({
    name:`${direction}.png`,width:2,height:2,lines:['  ',' @'],
    colors:[['#000000','#000000'],['#000000','#abcdef']],coverage:[[0,0],[0,200]],
  }));
  const prop={format:'ascii-local-rgb-v1',visualReview:'pending',approvedForGame:false,settings:{width:2,height:2},frames};
  const result=localAsciiStaticFrames(prop);
  assert.deepEqual(Object.keys(result),['down','right','up','left']);
  assert.equal(result.down.glyphs[3],64);
  assert.equal(result.down.coverage[3],200);
  assert.deepEqual(new Set(Object.values(result).map(frame=>frame.anchor.y)).size,1);
  assert.throws(()=>localAsciiStaticFrames({...prop,frames:frames.slice(1)}),/invalide/i);
});

test('the detailed offline traveler is user-approved with traceable frames in four directions',async()=>{
  const candidate=JSON.parse(await readFile(new URL('../assets/ascii/candidates/traveler-local-detail-90-20261101.json',import.meta.url),'utf8'));
  const model=await readFile(new URL('../assets/real-assets/quaternius-rpg-characters/Animated Human.fbx',import.meta.url));
  assert.equal(candidate.approval,'approved-by-user-2026-11-01');
  assert.equal(candidate.selectedForGame,true);
  assert.equal(candidate.approvedForGame,true);
  assert.equal(candidate.provenance.sourceModelSha256,createHash('sha256').update(model).digest('hex'));
  assert.deepEqual([candidate.settings.width,candidate.settings.height],[90,60]);
  assert.ok(candidate.frames.every(frame=>/^[a-f0-9]{64}$/.test(frame.sourceSha256)&&!('source' in frame)));
  const frames=localAsciiFrames(candidate);
  for(const direction of ['down','right','up','left']){
    assert.equal(frames[direction].length,9);
    assert.equal(new Set(frames[direction].map(frame=>frame.rows.join('\n'))).size,9);
    assert.ok(frames[direction].every(frame=>frame.coverage.length===5400));
  }
});

test('the breathing cycle shares its standing pose and grounding with the walking candidate',async()=>{
  const read=async name=>JSON.parse(await readFile(new URL(`../assets/ascii/candidates/${name}`,import.meta.url),'utf8'));
  const walk=await read('traveler-local-detail-90-20261101.json');
  const idle=await read('traveler-local-idle-90-20261101.json');
  assert.equal(idle.approval,'approved-by-user-2026-11-01');
  assert.equal(idle.selectedForGame,true);
  assert.equal(idle.approvedForGame,true);
  assert.equal(idle.provenance.idleCycle.durationMs,3200);
  assert.equal(idle.provenance.sourceModelSha256,walk.provenance.sourceModelSha256);
  assert.ok(idle.frames.every(frame=>/^[a-f0-9]{64}$/.test(frame.sourceSha256)&&!('source' in frame)));
  const aligned=localAsciiIdleFrames(idle,localAsciiFrames(walk));
  for(const direction of ['down','right','up','left']){
    const frames=aligned[direction];
    assert.equal(frames.length,17);
    assert.deepEqual(frames.map(frame=>frame.anchor),Array(17).fill(frames[0].anchor));
    assert.deepEqual(frames[9].rows,frames[0].rows);
    assert.deepEqual(frames[9].coverage,frames[0].coverage);
    assert.ok(new Set(frames.slice(9).map(frame=>frame.rows.join('\n'))).size>=5);
  }
  const broken={...idle,frames:idle.frames.slice(1)};
  assert.throws(()=>localAsciiIdleFrames(broken,localAsciiFrames(walk)),/invalide/i);
});

test('the four published traveler appearances retain one CC0 source and cosmetic provenance',async()=>{
  const provenance=JSON.parse(await readFile(new URL('../assets/ascii/traveler-appearance-provenance.json',import.meta.url),'utf8'));
  const model=await readFile(new URL('../assets/real-assets/quaternius-rpg-characters/Animated Human.fbx',import.meta.url));
  const source=createHash('sha256').update(model).digest('hex');
  assert.equal(provenance.format,'vaeloria-traveler-appearances-v1');
  assert.equal(provenance.approvedByUser,'2026-11-01');
  assert.equal(provenance.defaultAppearance,'traveler');
  assert.equal(provenance.cosmeticOnly,true);
  assert.deepEqual(Object.keys(provenance.appearances),['traveler','scout','guard','mystic']);
  for(const appearance of Object.values(provenance.appearances)){
    assert.equal(appearance.sourceModelSha256,source);
    assert.equal(appearance.license,'CC0');
    assert.equal(appearance.idleCycle.durationMs,3200);
    assert.equal(appearance.idleCycle.frames,8);
  }
});
