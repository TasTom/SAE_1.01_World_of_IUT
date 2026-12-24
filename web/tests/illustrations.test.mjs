import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ILLUSTRATIONS as GENERATED } from '../src/illustrations.mjs';
import { ILLUSTRATIONS as ALL } from '../src/art.mjs';
import { REGION_ILLUSTRATIONS } from '../src/region-art.mjs';
import { checkAscii } from '../tools/ascii-quality.mjs';
import { createGame, interact, choose, closeDialog, move, combatEnemy } from '../src/engine.mjs';
import { ENEMIES, REGION_BY_ID, WORLD } from '../src/world.mjs';
import { ENEMY_SPRITES } from '../src/pilot-enemies.mjs';

test('shipped illustrations contain printable ASCII and a complete valid color grid', () => {
  for (const [id, art] of Object.entries(ALL)) {
    assert.equal(checkAscii(art.lines.join('\n'), { maxWidth: 120, maxHeight: 50 }).ok, true, id);
    assert.equal(art.lines.length, art.height);
    assert.ok(art.lines.every(line => line.length === art.width));
    assert.ok(art.palette.every(color => /^#[0-9a-f]{6}$/.test(color)));
    assert.equal(art.colors.length, art.height);
    for (const row of art.colors) {
      assert.equal(row.length, art.width);
      assert.ok(row.every(index => Number.isInteger(index) && index >= 0 && index < art.palette.length));
    }
  }
});

test('each shipped illustration retains its own image, prompt and conversion provenance', async () => {
  const provenance = JSON.parse(await readFile(new URL('../assets/ascii/provenance.json', import.meta.url), 'utf8'));
  const hashes = new Set();
  for (const [id, art] of Object.entries(GENERATED)) {
    const record = provenance[id];
    assert.match(record.sourceSha256, /^[a-f0-9]{64}$/);
    hashes.add(record.sourceSha256);
    assert.equal(record.width, art.width);
    assert.equal(record.height, art.height);
    assert.ok(record.prompt.length > 100);
    assert.equal(record.conversion.provider, 'https://imagetoascii.app/');
    assert.ok(['Classic 10', 'Standard'].includes(record.conversion.charset));
    assert.equal(record.conversion.alphabet, [...new Set(art.lines.join(''))].sort().join(''));
  }
  assert.equal(hashes.size, Object.keys(GENERATED).length);
  assert.equal(provenance.forest.style, 'map');
});

test('Mira uses her own portrait instead of changing every regional elder', () => {
  const game = createGame();
  game.x = 29; game.y = 14;
  assert.equal(interact(game), true);
  assert.equal(game.ui.art, 'mira');
  assert.ok(ALL[game.ui.art]);
});

test('the traveler, Orren and Lys use their converted portraits without mixing dialogue identities',()=>{
  assert.deepEqual([GENERATED.hero.width,GENERATED.hero.height],[100,42]);
  for(const [x,id,choice]of[[12,'smith',0],[45,'healer',0]]){
    const game=createGame();game.x=x;game.y=18;game.player.gold=100;
    assert.equal(interact(game),true);assert.equal(game.ui.art,id);assert.ok(GENERATED[id]);
    assert.deepEqual([GENERATED[id].width,GENERATED[id].height],[120,50]);
    assert.equal(choose(game,choice),true);assert.equal(game.ui.art,id,'Buying or accepting a quest keeps the same converted character');
  }
});

test('the cinder guardian uses recorded website conversions in combat and on the map',async()=>{
  const art=GENERATED['cinder-guardian'],map=art.map;
  const provenance=JSON.parse(await readFile(new URL('../assets/ascii/provenance.json',import.meta.url),'utf8'))['cinder-guardian'];
  assert.deepEqual([art.width,art.height],[100,50]);assert.deepEqual([map.width,map.height],[60,30]);
  assert.equal(provenance.mapConversion.provider,'https://imagetoascii.app/');assert.equal(provenance.mapConversion.sourceSha256,provenance.sourceSha256);
  assert.equal(checkAscii(map.lines.join('\n'),{maxWidth:60,maxHeight:40}).ok,true);
  assert.ok(map.colors.every(row=>row.length===map.width&&row.every(index=>index>=0&&index<map.palette.length)));
  assert.deepEqual(ENEMY_SPRITES.sentinel.rows,map.lines,'The map keeps the site export, without a hand-drawn replacement');
  assert.deepEqual([...ENEMY_SPRITES.sentinel.glyphs],[...map.lines.join('')].map(c=>c.charCodeAt(0)));
  assert.deepEqual([...ENEMY_SPRITES.sentinel.inks],map.colors.flat());
  assert.deepEqual(ENEMY_SPRITES.sentinel.colors,map.palette,'Each exported RGB color is preserved for the map');
  assert.equal(ENEMIES.sentinel.art,'cinder-guardian');assert.equal(ENEMIES['fen.boss'].art,'sentinel','Other historical encounters retain their own art');
  const game=createGame();game.area='abbey';game.x=94;game.y=34;assert.equal(interact(game),true);
  assert.equal(game.ui.art,'cinder-guardian');assert.equal(combatEnemy(game).art,'cinder-guardian');
});

test('Nelle, Doran and later keepers retain their own portrait through quest choices', () => {
  for (const [region, portrait] of [['fen', 'nelle'], ['peaks', 'doran'], ['coast', 'coast-keeper'], ['dunes', 'dunes-keeper'], ['frost', 'frost-keeper'], ['wild', 'wild-keeper'], ['ash', 'ash-keeper'], ['veil', 'veil-keeper']]) {
    const game = createGame();
    game.area = region + '.town'; game.x = 32; game.y = 12;
    assert.equal(interact(game), true);
    assert.equal(game.ui.art, portrait);
    assert.equal(choose(game, 0), true, 'Accept the main quest');
    assert.equal(game.ui.art, portrait, 'Quest follow-up keeps the portrait');
    closeDialog(game); interact(game);
    assert.equal(game.ui.art, portrait, 'Return visit keeps the portrait');
    choose(game, 0);
    assert.equal(game.ui.art, portrait, 'Quest requirements keep the portrait');
  }
});

test('the six later regions have their own keeper and boss illustrations', () => {
  for (const region of ['coast', 'dunes', 'frost', 'wild', 'ash', 'veil']) {
    const keeper = region + '-keeper', boss = region + '-boss';
    assert.ok(REGION_ILLUSTRATIONS[keeper], keeper);
    assert.ok(REGION_ILLUSTRATIONS[boss], boss);
    assert.equal(REGION_BY_ID[region].keeperArt, keeper);
    assert.equal(ENEMIES[region + '.boss'].art, boss);
  }
});

test('the leech and colossus appear only in their intended encounters', () => {
  for (const [area, foe, id, portrait] of [['fen.wild', 'fen.wild.foe', 'fen.foe0', 'leech'], ['peaks.wild', 'peaks.keep.foe', 'peaks.boss', 'colossus']]) {
    const spot = WORLD[area].entities.find(e => e.id === foe);
    const game = createGame(); game.area = area; game.x = spot.x - 1; game.y = spot.y;
    assert.equal(move(game, 1, 0), true);
    assert.equal(game.ui.kind, 'combat');
    assert.equal(game.ui.enemyId, id);
    assert.equal(game.ui.art, portrait, 'The combat panel receives the intended artwork');
    assert.equal(combatEnemy(game).art, portrait);
    assert.ok(ALL[portrait]);
  }
  assert.equal(ENEMIES['fen.foe1'].art, 'shade');
  assert.equal(ENEMIES['fen.boss'].art, 'sentinel');
  assert.equal(ENEMIES['fen.delve2'].art, 'wolf');
  assert.equal(ENEMIES['coast.foe0'].art, 'wolf');
  assert.equal(ENEMIES['last-king'].art, 'sentinel');
});
