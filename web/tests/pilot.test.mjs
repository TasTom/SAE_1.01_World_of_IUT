import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, WIDTH, HEIGHT } from '../src/world.mjs';
import { buildPilotScene, SCALE_X, SCALE_Y, INKS, HOUSES, stepPilot, cameraFor } from '../src/pilot-scene.mjs';

test('houses keep lit windows and their own glow without touching collisions', () => {
  const s = buildPilotScene();
  for (const h of HOUSES) {
    let lit = 0;
    for (let y = h.y * SCALE_Y; y < (h.y + h.h) * SCALE_Y; y++) {
      for (let x = h.x * SCALE_X; x < (h.x + h.w) * SCALE_X; x++) {
        const i = y * s.width + x;
        if (s.glyphs[i] === 35 && s.inks[i] === 21) lit++;
      }
    }
    assert.ok(lit >= 6, 'Lit windows: ' + h.name);
  }
  assert.ok(s.lights.length >= 5 + HOUSES.length * 2, 'Window glows join the fire and house lights');
  assert.ok(s.lights.every(light => Number.isFinite(light.x) && Number.isFinite(light.y) && light.r > 0 && light.power > 0));
  assert.ok(s.smoke.length >= 1, 'Chimneys breathe above the roofs');
  assert.ok(s.smoke.every(vent => vent.x >= 0 && vent.x < s.width && vent.y >= 0 && vent.y < s.height));
});

test('the pilot expands Clairval into printable colored ASCII without mutating the original map',()=>{
  const before=JSON.stringify(WORLD.village),s=buildPilotScene();
  assert.equal(s.width,WIDTH*SCALE_X);assert.equal(s.height,HEIGHT*SCALE_Y);
  assert.equal(s.glyphs.length,s.width*s.height);assert.equal(s.inks.length,s.glyphs.length);
  assert.ok(s.glyphs.every(c=>c>=32&&c<=126));assert.ok(s.inks.every(i=>i<INKS.length));
  assert.ok(INKS.every(c=>/^#[0-9a-f]{6}$/i.test(c)));
  assert.ok(s.water.length>1000);assert.ok(s.foliage.length>100);
  assert.ok(s.grass.every(i=>s.inks[i]<=2),'Wind never recolors a flower, roof or label with the grass palette');
  assert.ok(s.echoes.length>100,'The river carries nearby reflections');
  assert.ok(s.foam.length>100,'Banks receive animated surf');
  assert.ok(s.moon,'Clairval receives a moonlit reflection');
  assert.ok(s.moon.cells.every(cell=>s.ground[cell.y*s.width+cell.x]===1));
  assert.ok(s.drift.items.length>50,'Drifting air stays decorative, never logical');
  for(const i of s.water){const x=Math.floor((i%s.width)/SCALE_X),y=Math.floor(i/s.width/SCALE_Y);assert.ok(WORLD.village.blocked[y][x],'Animated river stays outside the bridge crossing');}
  for(const h of HOUSES)for(let y=h.y;y<h.y+h.h;y++)for(let x=h.x;x<h.x+h.w;x++)assert.ok(WORLD.village.blocked[y][x],'Roof footprint follows the solid building');
  assert.equal(JSON.stringify(WORLD.village),before,'The study cannot change the game world');
});

test('the pilot can cross the real bridge, rejects water and keeps occupied NPC tiles free',()=>{
  const state={x:30,y:13,facing:'down'};
  assert.equal(stepPilot(state,1,0),true);assert.equal(stepPilot(state,0,1),true);
  assert.equal(stepPilot(state,-1,0),false,'Cannot stand on Mira');
  for(let i=0;i<31;i++)assert.equal(stepPilot(state,1,0),true,'Cross the bridge eastwards');
  assert.deepEqual([state.x,state.y],[62,14]);
  for(let i=0;i<7;i++)assert.equal(stepPilot(state,-1,0),true);
  assert.equal(stepPilot(state,0,-1),true);assert.equal(stepPilot(state,0,-1),false,'Bridge railing is still solid');
  assert.deepEqual([state.x,state.y],[55,13]);
  const bank={x:53,y:10};assert.equal(stepPilot(bank,1,0),false,'Deep river is still solid');
  assert.equal(stepPilot(bank,1,1),false,'Diagonal water remains solid');
  const open={x:30,y:17};assert.equal(stepPilot(open,1,1),true,'Diagonal steps cross open ground');assert.deepEqual([open.x,open.y],[31,18]);
  const corner={x:23,y:7};assert.equal(stepPilot(corner,1,1),false,'A wall corner cannot be cut diagonally');assert.deepEqual([corner.x,corner.y],[23,7]);
  const edge={x:4,y:1};assert.equal(stepPilot(edge,1,1),false,'One blocked side also refuses the diagonal');assert.deepEqual([edge.x,edge.y],[4,1]);
  assert.equal(stepPilot({x:1,y:1},-1,0),false,'World boundary remains closed');
});

test('the pilot camera clamps at every edge and handles an overview larger than the world',()=>{
  for(const [x,y]of[[0,0],[520,0],[0,108],[520,108],[260,54]]){
    const c=cameraFor(x,y,520,108,180,60);
    assert.ok(c.x>=0&&c.x<=340);assert.ok(c.y>=0&&c.y<=48);
  }
  assert.deepEqual(cameraFor(260,54,520,108,800,200),{x:0,y:0});
  assert.deepEqual(cameraFor(520,108,520,108,180,60),{x:340,y:48});
});
