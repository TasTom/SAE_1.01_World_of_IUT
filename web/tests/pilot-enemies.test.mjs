import test from 'node:test';
import assert from 'node:assert/strict';
import { INKS } from '../src/ascii-scene.mjs';
import { ENEMY_SPRITES, enemyCreatureFor, enemySpriteFor, enemyIsBoss } from '../src/pilot-enemies.mjs';
import { CREATURE_KINDS, CREATURE_WALK_POSES, creatureFrame } from '../src/playable-creatures.mjs';
import { WORLD } from '../src/world.mjs';
test('enemy sprites stay printable ASCII inside their own frames', () => {
  for (const [name, sprite] of Object.entries(ENEMY_SPRITES)) {
    assert.equal(sprite.rows.length, sprite.height, name);
    for (const row of sprite.rows) {
      assert.equal(row.length, sprite.width, name);
      assert.ok(/^[ -~]*$/.test(row), name);
      for (const glyph of sprite.glyphs?[]:row) {
        if (glyph === ' ') continue;
        assert.ok(Object.hasOwn(sprite.palette, glyph), name + ':' + glyph);
        assert.ok(sprite.palette[glyph] >= 0 && sprite.palette[glyph] < INKS.length, name);
      }
    }
    if(sprite.glyphs){
      assert.equal(sprite.glyphs.length,sprite.width*sprite.height);assert.equal(sprite.inks.length,sprite.glyphs.length);
      assert.ok(sprite.glyphs.every(c=>c>=32&&c<=126));assert.ok(sprite.inks.every(i=>i<sprite.colors.length));
      assert.ok(sprite.colors.every(color=>/^#[0-9a-f]{6}$/.test(color)));
    }
    assert.ok(sprite.anchor.x >= 0 && sprite.anchor.x < sprite.width, name);
    assert.ok(sprite.anchor.y >= 0 && sprite.anchor.y < sprite.height, name);
  }
});
test('logical enemies resolve to readable map silhouettes', () => {
  assert.equal(enemySpriteFor({ enemy: 'wolf' }), 'wolf');
  assert.equal(enemySpriteFor({ enemy: 'fen.foe0' }), 'beast');
  assert.equal(enemySpriteFor({ enemy: 'shade' }), 'shade');
  assert.equal(enemySpriteFor({ enemy: 'fen.foe1' }), 'wraith');
  assert.equal(enemySpriteFor({ enemy: 'fen.delve1' }), 'wraith');
  assert.equal(enemySpriteFor({ enemy: 'fen.delve2' }), 'beast');
  assert.equal(enemySpriteFor({ enemy: 'sentinel', boss: true }), 'sentinel');
  const guardian=WORLD.abbey.entities.find(e=>e.id==='sentinel');
  assert.equal(enemySpriteFor(guardian),'sentinel');
  assert.equal(enemyIsBoss(guardian),true,'The real guardian entity resolves its boss metadata');
  assert.equal(enemySpriteFor({ enemy: 'peaks.boss' }), 'behemoth');
  assert.equal(enemySpriteFor({ enemy: 'last-king' }), 'behemoth');
});

test('the approved creature models replace only their coherent enemy roles',()=>{
  assert.deepEqual(CREATURE_KINDS,['wolf','bat','skeleton','dragon']);
  assert.equal(enemyCreatureFor({enemy:'wolf'}),'wolf');
  assert.equal(enemyCreatureFor({enemy:'peaks.foe0',name:'Loup de givre'}),'wolf');
  assert.equal(enemyCreatureFor({enemy:'shade',name:'Ombre affamee'}),'bat');
  assert.equal(enemyCreatureFor({enemy:'haze.foe1',name:'Copiste sans ombre'}),'bat');
  assert.equal(enemyCreatureFor({enemy:'sentinel',name:'Gardien de Cendre'}),'skeleton');
  assert.equal(enemyCreatureFor({enemy:'last-king',name:'Le Dernier Roi'}),'dragon');
  assert.equal(enemyCreatureFor({enemy:'fen.foe0',name:'Sangsue de tourbe'}),null);
  assert.equal(enemyCreatureFor({enemy:'peaks.boss',name:'La Reine immobile'}),null);
});

test('every playable creature exposes nine printable 60x40 frames per direction',()=>{
  for(const kind of CREATURE_KINDS){
    const front=creatureFrame(kind,'down',0);
    assert.equal(front.width,60);assert.equal(front.height,40);assert.equal(front.kind,kind);
    assert.ok(front.scale>0&&front.scale<1);
    for(const direction of ['down','right','up','left']){
      const frames=Array.from({length:CREATURE_WALK_POSES},(_,pose)=>creatureFrame(kind,direction,pose));
      assert.equal(new Set(frames.map(frame=>frame.anchor.y)).size,1,`${kind}/${direction}`);
      assert.ok(frames.every(frame=>frame.glyphs.length===2400&&frame.coverage.length===2400));
      assert.ok(frames.every(frame=>frame.glyphs.every(code=>code>=32&&code<=126)));
      assert.ok(frames.every(frame=>frame.inks.every(index=>index<frame.colors.length)));
    }
  }
  assert.equal(creatureFrame('missing','down',0).kind,'wolf');
});
