import { LEGACY_ABBEY } from '../src/world.mjs';
import { seasoned, openSanctum, fightGuardian } from './abbey-route.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, entities, move, interact, choose, closeDialog, equip, combatAction, stats } from '../src/engine.mjs';
import { WORLD, WIDTH, HEIGHT, walkable, LEGACY_FOREST } from '../src/world.mjs';
import { INKS, SCALE_X, SCALE_Y } from '../src/ascii-scene.mjs';
import { buildDetailedScene } from '../src/detailed-scene.mjs';
import { encode, decode } from '../src/save.mjs';
import { detailedMapState } from '../src/game-map-state.mjs';
import { GameMapCanvas } from '../src/game-map-canvas.mjs';
import { WALK_FRAME_MS } from '../src/movement.mjs';

test('real successive map movements alternate strides and stop on the resting frame',()=>{
  const game=createGame();
  const map=Object.assign(Object.create(GameMapCanvas.prototype),{
    areaKey:game.area,position:null,origin:null,stride:0,started:0,
    paused:false,motion:true,reduced:{matches:false},scene:{area:{}},painter:{dirty:false},
    canvas:{setAttribute(){}},element:{dataset:{}},wake(){},
  });
  map.update(game,1000);
  assert.equal(map.visual(map.started+50).walking,false,'Initial placement does not start a walk');
  assert.equal(move(game,-1,0),true);map.update(game,1100);
  let visual=map.visual(map.started+50);
  assert.equal(visual.walking,true);assert.equal(visual.stride,1);
  assert.equal(visual.pose,2);
  assert.ok(visual.x>game.x&&visual.x<game.x+1,'Eased interpolation moves immediately toward the target');
  const gaitStarted=map.gaitStarted;
  map.update(game,1120);assert.equal(map.stride,1,'A redraw does not advance the gait');
  assert.equal(move(game,-1,0),true);map.update(game,1290);
  visual=map.visual(map.started+50);
  assert.equal(visual.stride,2);assert.equal(map.gaitStarted,gaitStarted,'The gait phase continues across held moves');
  assert.equal(map.visual(gaitStarted+WALK_FRAME_MS).pose,5,'The second stride follows the eight-frame walk cycle');
  assert.deepEqual([0,40,80,120,160,200,239,250].map(delta=>map.visual(gaitStarted+delta).pose),[1,1,2,3,4,5,5,6]);
  assert.equal(map.visual(map.started+201).walking,false,'The actor stops at the end of the movement');
  map.motion=false;assert.equal(map.visual(map.started+50).walking,false,'Paused animation uses the resting frame');
  map.motion=true;map.reduced.matches=true;assert.equal(map.visual(map.started+50).walking,false,'Reduced motion uses the resting frame');
  map.reduced.matches=false;map.paused=true;assert.equal(map.visual(map.started+50).walking,false,'A pause uses the resting frame');
});

function approach(game,id){
  closeDialog(game);const target=entities(game).find(e=>e.id===id);assert.ok(target);
  const occupied=new Set(entities(game).map(e=>e.x+','+e.y)),seen=new Set(),queue=[[game.x,game.y,[]]];
  for(let index=0;index<queue.length;index++){
    const [x,y,path]=queue[index];
    if(Math.abs(x-target.x)+Math.abs(y-target.y)===1){for(const [dx,dy]of path)assert.equal(move(game,dx,dy),true);assert.equal(interact(game),true);return;}
    for(const [dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=x+dx,ny=y+dy,key=nx+','+ny;if(walkable(game.area,nx,ny)&&!occupied.has(key)&&!seen.has(key)){seen.add(key);queue.push([nx,ny,[...path,[dx,dy]]]);}}
  }
  assert.fail('No route to '+id);
}

test('the detailed map follows real dialogue, collected loot and restored saves without modifying them',()=>{
  const game=createGame(),before=encode(game,new Date(0)),view=detailedMapState(game);
  assert.deepEqual([view.x,view.y],[game.x,game.y]);assert.equal(view.blocked,false);
  assert.equal(encode(game,new Date(0)),before,'Rendering does not write presentation data into the save');
  approach(game,'mira');assert.equal(game.flags.metMira,true);assert.equal(detailedMapState(game).blocked,true);
  closeDialog(game);approach(game,'village-chest');assert.ok(game.looted.includes('village-chest'));
  assert.ok(!detailedMapState(game).entities.some(e=>e.id==='village-chest'));
  closeDialog(game);const restored=decode(encode(game)).game,restoredView=detailedMapState(restored);
  assert.deepEqual([restoredView.x,restoredView.y],[game.x,game.y]);
  assert.ok(!restoredView.entities.some(e=>e.id==='village-chest'));assert.equal(restored.flags.metMira,true);
});

test('crossing the real forest portal leaves detailed Clairval and returning restores its projection',()=>{
  const game=createGame();approach(game,'to-forest');assert.equal(game.area,'forest');
  const forest=detailedMapState(game);assert.equal(forest.areaId,'forest');assert.deepEqual([forest.x,forest.y],[game.x,game.y]);
  const exit=entities(game).find(e=>e.type==='portal'&&e.to==='village');approach(game,exit.id);
  assert.equal(game.area,'village');assert.equal(detailedMapState(game).areaId,'village');assert.deepEqual([detailedMapState(game).x,detailedMapState(game).y],[game.x,game.y]);
  assert.equal(detailedMapState(null),null);
});

test('every authored and generated map compiles to printable, colored detail without mutation',()=>{
  // The house is younger than this painter, and smaller than its sheet.
  for(const area of Object.values(WORLD).filter(place=>!place.home&&!place.cabin)){
    const before=JSON.stringify({blocked:area.blocked,entities:area.entities});
    const scene=buildDetailedScene(area);
    assert.equal(scene.width,WIDTH*SCALE_X,area.id);assert.equal(scene.height,HEIGHT*SCALE_Y,area.id);
    assert.equal(scene.glyphs.length,scene.width*scene.height);assert.equal(scene.inks.length,scene.glyphs.length);
    assert.ok(scene.glyphs.every(c=>c>=32&&c<=126),'Printable ASCII: '+area.id);
    assert.ok(scene.inks.every(i=>i>=0&&i<INKS.length),'Palette: '+area.id);
    for(const list of [scene.water,scene.lava,scene.grass,scene.foliage])assert.ok(list.every(i=>i>=0&&i<scene.glyphs.length),area.id);
    assert.ok((scene.rims||[]).every(i=>i>=0&&i<scene.glyphs.length),area.id);
    for(const list of [scene.echoes.map(echo=>echo.y*scene.width+echo.x),scene.foam.map(mark=>mark.y*scene.width+mark.x),(scene.moon?.cells||[]).map(cell=>cell.y*scene.width+cell.x)])assert.ok(list.every(i=>i>=0&&i<scene.glyphs.length),area.id);
    assert.ok(scene.echoes.every(echo=>echo.code>=32&&echo.code<=126&&echo.ink>=0&&echo.ink<INKS.length),area.id);
    assert.ok(scene.drift.items.every(mote=>mote.code>=32&&mote.code<=126&&mote.ink>=0&&mote.ink<INKS.length),area.id);
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++)if(area.blocked[y][x]){
      let visible=false;
      for(let fy=0;fy<SCALE_Y&&!visible;fy++)for(let fx=0;fx<SCALE_X&&!visible;fx++)visible=scene.glyphs[(y*SCALE_Y+fy)*scene.width+x*SCALE_X+fx]!==32;
      assert.ok(visible,`Visible obstacle ${area.id}:${x},${y}`);
    }
    assert.equal(JSON.stringify({blocked:area.blocked,entities:area.entities}),before,'Detail never writes into the world');
  }
});

test('Roncenoire has authored crowns and landmarks while its source world stays unchanged',()=>{
  const before=JSON.stringify(LEGACY_FOREST),scene=buildDetailedScene(LEGACY_FOREST);
  const generic=buildDetailedScene({...LEGACY_FOREST,id:'forest-reference'});
  assert.equal(scene.groves.length,18);assert.equal(new Set(scene.groves.map(g=>g.kind)).size,3);
  assert.ok(scene.labels.some(l=>l.text==='LE SANCTUAIRE DES RACINES'));
  assert.ok(scene.labels.some(l=>l.text==='LA LOGE EN RUINE'));
  let differences=0;for(let i=0;i<scene.glyphs.length;i++)if(scene.glyphs[i]!==generic.glyphs[i]||scene.inks[i]!==generic.inks[i])differences++;
  assert.ok(differences>1500,'Forest composition changes coherent surfaces, not only names');
  assert.deepEqual(scene.ground,generic.ground,'Wet ground follows the original map');
  assert.equal(JSON.stringify(LEGACY_FOREST),before,'The authored scene cannot edit routes, collisions or entities');
});

test('the visible shrine follows real rune choices, mistakes and a restored completed quest',()=>{
  const game=createGame();approach(game,'to-forest');approach(game,'runes');
  assert.deepEqual(detailedMapState(game).runes,{awake:0,complete:false});
  assert.equal(choose(game,1),true);assert.deepEqual(detailedMapState(game).runes,{awake:1,complete:false});
  assert.match(detailedMapState(game).label,/runes eveillees 1\/3/,'Accessible description follows the visible rune');
  assert.equal(choose(game,1),true);assert.deepEqual(detailedMapState(game).runes,{awake:0,complete:false},'Wrong rune clears the drawing too');
  for(const option of [1,0,2])assert.equal(choose(game,option),true);
  assert.deepEqual(detailedMapState(game).runes,{awake:3,complete:true});closeDialog(game);
  const restored=decode(encode(game)).game;
  assert.deepEqual(detailedMapState(restored).runes,{awake:3,complete:true});
  assert.match(detailedMapState(restored).label,/Sceau des racines obtenu/);
  assert.ok(detailedMapState(restored).entities.some(e=>e.id==='runes'),'The completed shrine remains a landmark');
});

test('the authored abbey preserves its plan and distinguishes columns, windows and the choir',()=>{
  const before=JSON.stringify(LEGACY_ABBEY),scene=buildDetailedScene(LEGACY_ABBEY);
  const generic=buildDetailedScene({...LEGACY_ABBEY,id:'abbey-reference'});
  assert.equal(scene.pillars.length,8);assert.equal(scene.windows.length,3);
  assert.ok(scene.labels.some(l=>l.text==='LA NEF'));assert.ok(scene.labels.some(l=>l.text==='LE CHOEUR'));
  assert.ok(scene.fires.length>0&&scene.lights.length>scene.fires.length,'The nave has local light sources');
  let differences=0;for(let i=0;i<scene.glyphs.length;i++)if(scene.glyphs[i]!==generic.glyphs[i]||scene.inks[i]!==generic.inks[i])differences++;
  assert.ok(differences>4000,'Masonry and paving form a dedicated composition');
  assert.equal(JSON.stringify(LEGACY_ABBEY),before);assert.deepEqual(scene.ground,generic.ground);
});

test('the altar follows the real guardian victory and keeps that state after restoring a save',()=>{
  const game=createGame();approach(game,'mira');approach(game,'to-forest');approach(game,'forest-chest');closeDialog(game);equip(game,'ironblade');
  approach(game,'runes');for(const option of [1,0,2])choose(game,option);approach(game,'to-abbey');
  assert.deepEqual(detailedMapState(game).relic,{guarded:true});
  seasoned(game);approach(game,'abbey-chest');closeDialog(game);equip(game,'mail');
  openSanctum(game,approach,g=>{while(g.ui?.kind==='combat')combatAction(g,g.ui.turn%3===0?'guard':g.player.mana>=2?'magic':'attack');closeDialog(g);});
  approach(game,'inscription');assert.equal(game.ui.title,'Sous la poussière');approach(game,'sentinel');
  assert.equal(combatAction(game,'flee'),false,'The guardian still follows the boss combat rules');
  fightGuardian(game);
  assert.ok(game.bag.ember);assert.ok(game.defeated.includes('sentinel'));assert.equal(game.ui.title,"La Braise de l'Aube");closeDialog(game);
  assert.deepEqual(detailedMapState(game).relic,{guarded:false});assert.match(detailedMapState(game).label,/Braise emportee/);
  const restored=decode(encode(game)).game;assert.deepEqual(detailedMapState(restored).relic,{guarded:false});
  assert.ok(!detailedMapState(restored).entities.some(e=>e.id==='sentinel'));
});
