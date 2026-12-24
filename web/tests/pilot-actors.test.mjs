import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTORS, ACTOR_DIRECTIONS, actorFrame, actorPoseForStep, drawActor, actorDisplayPalette } from '../src/pilot-actors.mjs';
import { HERO_IDLE_MS, HERO_IDLE_POSES, HERO_IDLE_START, heroIdlePose } from '../src/playable-traveler.mjs';
import { DEFAULT_TRAVELER_APPEARANCE, TRAVELER_APPEARANCES } from '../src/traveler-appearance.mjs';

test('every authored inhabitant pose remains printable colored ASCII with feet inside its frame',()=>{
  const appearances=new Set();
  for(const id of Object.keys(ACTORS).filter(id=>id!=='hero')){
    const orientations=new Set();
    for(const facing of ACTOR_DIRECTIONS){
      const poses=[];
      for(const step of [0,1,2]){
        const f=actorFrame(id,facing,step);poses.push(Buffer.from(f.glyphs).toString('ascii'));
        assert.equal(f.glyphs.length,f.width*f.height);assert.equal(f.inks.length,f.glyphs.length);
        assert.ok(f.glyphs.every(c=>c>=32&&c<=126),`${id}/${facing}/${step}: ASCII only`);
        assert.ok(f.inks.every(i=>i<f.colors.length));assert.ok(f.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)));
        assert.ok(f.glyphs.filter(c=>c!==32).length>140,'A complete body is present');
        assert.ok(f.anchor.x>0&&f.anchor.x<f.width&&f.anchor.y>0&&f.anchor.y<f.height);
        if(f.converted)assert.ok(f.glyphs.slice(f.width*(f.anchor.y-2),f.width*(f.anchor.y+1)).some(c=>c!==32),'Converted boots stay at their computed anchor');
        else assert.ok(f.glyphs.slice(f.width*21,f.width*23).some(c=>c!==32),'Boots stay within the frame');
        assert.ok(f.glyphs.slice(0,f.width).every(c=>c===32),'Head is not cut at the top');
        assert.ok(f.glyphs.slice(-f.width).every(c=>c===32),'Feet are not cut at the bottom');
      }
      assert.equal(new Set(poses).size,3,'Idle and both strides differ');orientations.add(poses[0]);
    }
    assert.equal(orientations.size,4,'Each direction has its own pose');appearances.add(Buffer.from(actorFrame(id).glyphs).toString('ascii'));
  }
  assert.equal(appearances.size,Object.keys(ACTORS).length-1,'Inhabitants have distinct silhouettes and accessories');
});

test('the playable traveler exposes 68 printable frames with one grounding point per direction',()=>{
  const appearances=new Set();
  for(const direction of ACTOR_DIRECTIONS){
    const count=HERO_IDLE_START+HERO_IDLE_POSES;
    const frames=Array.from({length:count},(_,pose)=>actorFrame('hero',direction,pose));
    assert.ok(frames.every(frame=>frame.width===90&&frame.height===60),direction);
    assert.equal(new Set(frames.map(frame=>frame.anchor.x)).size,1,direction);
    assert.equal(new Set(frames.map(frame=>frame.anchor.y)).size,1,direction);
    assert.equal(new Set(frames.slice(1,HERO_IDLE_START).map(frame=>frame.rows.join('\n'))).size,8,direction);
    assert.ok(new Set(frames.slice(HERO_IDLE_START).map(frame=>frame.rows.join('\n'))).size>=5,direction);
    frames.forEach((frame,pose)=>{
      assert.equal(frame.glyphs.length,frame.width*frame.height,direction);
      assert.equal(frame.coverage.length,frame.glyphs.length,direction);
      assert.ok(frame.glyphs.every(c=>c>=32&&c<=126),`${direction}/${pose}: ASCII only`);
      assert.ok(frame.inks.every(i=>i<frame.colors.length),`${direction}/${pose}: ink palette`);
      assert.ok(frame.colors.every(color=>/^#[0-9a-f]{6}$/i.test(color)),`${direction}/${pose}: colors`);
      assert.ok(frame.glyphs.filter(c=>c!==32).length>140,`${direction}/${pose}: complete body`);
    });
    appearances.add(frames[0].rows.join('\n'));
  }
  assert.equal(appearances.size,4,'Each direction has its own silhouette');
  assert.deepEqual([0,HERO_IDLE_MS/8,HERO_IDLE_MS/2,HERO_IDLE_MS-1,HERO_IDLE_MS].map(heroIdlePose),[9,10,13,16,9]);
  assert.deepEqual([-.1,0,.25,.5,.7,1,1.2].map(t=>actorPoseForStep('hero',t)),[0,0,1,0,2,0,0]);
  assert.deepEqual([0,.25,.5,.75,1].map(t=>actorPoseForStep('mira',t)),[1,1,2,2,1]);
});

test('the four cosmetic traveler appearances are complete, distinct and non-classed',()=>{
  const fronts=new Set();
  assert.deepEqual(TRAVELER_APPEARANCES.map(item=>item.id),['traveler','scout','guard','mystic']);
  for(const appearance of TRAVELER_APPEARANCES){
    const frame=actorFrame('hero','down',0,appearance.id);
    assert.equal(frame.appearance,appearance.id);
    assert.equal(frame.width,90);assert.equal(frame.height,60);
    assert.ok(frame.glyphs.every(c=>c>=32&&c<=126));
    fronts.add(frame.rows.join('\n'));
    for(const direction of ACTOR_DIRECTIONS){
      const frames=Array.from({length:HERO_IDLE_START+HERO_IDLE_POSES},(_,pose)=>actorFrame('hero',direction,pose,appearance.id));
      assert.equal(frames.length,17);
      assert.equal(new Set(frames.map(item=>item.anchor.y)).size,1,`${appearance.id}/${direction}`);
    }
  }
  assert.equal(fronts.size,4,'Each appearance has its own silhouette');
  assert.equal(actorFrame('hero','down',0,'unknown').appearance,DEFAULT_TRAVELER_APPEARANCE);
});

test('one tile uses one sustained stride and returns to the resting frame at its ends',()=>{
  for(const stride of [1,2]){
    assert.deepEqual([0,.05,.1,1/3,.5,2/3,.89,.9,1]
      .map(t=>actorPoseForStep('hero',t,stride)),[0,0,stride,stride,stride,stride,stride,0,0]);
  }
});

test('actor display contrast preserves original palettes and only affects foreground ink',()=>{
 for(const id of ['hero','mira']){
  const frame=actorFrame(id,'down',0),original=frame.colors.slice();
  const display=actorDisplayPalette(frame.colors);
  assert.deepEqual(frame.colors,original);
  assert.notDeepEqual(display,original);
  original.forEach((color,index)=>{
    assert.match(display[index],/^#[0-9a-f]{6}$/);
    for(const offset of [1,3,5]){
      const old=parseInt(color.slice(offset,offset+2),16),next=parseInt(display[index].slice(offset,offset+2),16);
      assert.ok(next>=old&&next<=255);
      if(old===0||old===255)assert.equal(next,old);
    }
  });
  const foreground=[],background=[];
  const context={fillStyle:'',fillRect(){background.push(this.fillStyle);},fillText(){foreground.push(this.fillStyle);}};
  drawActor(context,frame,1,2,display);
  assert.ok(foreground.length>0);
  assert.ok(foreground.every(color=>display.includes(color)));
  assert.ok(background.every(color=>color===(frame.backing||frame.colors[0])));
  assert.deepEqual(frame.colors,original);
 }
});
