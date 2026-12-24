import { WORLD, WIDTH, HEIGHT } from './world.mjs';
import { SCALE_X, SCALE_Y, INKS, hash, cameraFor, field, strand } from './ascii-scene.mjs';
import { collectDrift, collectShoreline, collectWaterEchoes, findMoonReflection, moonReflectionAt } from './water-atmosphere.mjs';
import { propPlacementsFor } from './prop-placement.mjs';

// This scene compiles the existing logical map into a finer ASCII surface.
// No raster assets, game mutations or persistence. Eight by four glyphs form one tile.
export { SCALE_X, SCALE_Y, INKS, hash, cameraFor };
export const HOUSES = [
  { x:10, y:6, w:8, h:3, name:'AUBERGE', ink:9, roof:'wood' },
  { x:40, y:6, w:8, h:3, name:'ARCHIVES', ink:11, roof:'slate' },
  { x:9, y:22, w:8, h:3, name:'FORGE', ink:8, roof:'forge' },
  { x:41, y:22, w:8, h:3, name:'HERBES', ink:17, roof:'moss' },
];
export const TREES = [[2,2],[20,3],[2,8],[45,10],[34,20],[21,21],[59,2],[59,19]];

export function buildPilotScene(area = WORLD.village) {
  const width=WIDTH*SCALE_X, height=HEIGHT*SCALE_Y;
  const glyphs=new Uint8Array(width*height).fill(32), inks=new Uint8Array(width*height), ground=new Uint8Array(width*height);
  const water=[], foliage=[], grass=[];
  const put=(x,y,ch,ink=0) => { x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=width||y>=height)return;const i=y*width+x;glyphs[i]=ch.charCodeAt(0);inks[i]=ink; };
  const text=(x,y,s,ink) => [...s].forEach((c,dx)=>put(x+dx,y,c,ink));
  const box=(x,y,w,h,ch,ink) => {for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)put(x+dx,y+dy,ch,ink);};

  // Quiet material fields are dense enough to read as surfaces at a small glyph size.
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const tx=Math.floor(x/SCALE_X),ty=Math.floor(y/SCALE_Y), color=area.colors[ty][tx], n=hash(x,y), i=y*width+x;
    const fy=y%SCALE_Y;
    if(tx===0||ty===0||tx===WIDTH-1||ty===HEIGHT-1){put(x,y,',;:/|'.at(n%5),n%3===0?17:16);continue;}
    if(['grass','leaf','leaflight','leafshade','flower'].includes(color)){
      // The valley floor is meadow first: blades gather in strands and open
      // into clearings, so the map has empty air instead of an even carpet.
      const stem=strand(x,y,SCALE_Y);
      const bare=field(x,y)<-0.85||stem%4===0;
      if(bare){put(x,y,' ',0);continue;}
      const height=1+stem%SCALE_Y;
      if(fy<SCALE_Y-height){put(x,y,' ',0);continue;}
      const tip=fy===0||fy===SCALE_Y-height;
      const ch=tip?(stem%2?'|':"'"):(stem%5<2?',':stem%5<4?"'":'.');
      put(x,y,ch,field(x,y)>.55?(n%4===0?2:1):n%4===0?1:0);
      if(tip&&!area.blocked[ty][tx])grass.push(i);
    }else if(['path','cobble','ash'].includes(color)){
      const joint=y%3===0||((x+Math.floor(y/3)*3)%7===0);
      put(x,y,joint?(n%3===0?':':'.'):n%17===0?' ':n%7===0?'`':'.',color==='cobble'?6:5);
    }else if(['water','waterdeep'].includes(color)&&tx>=54&&tx<=57){
      put(x,y,'~.-'.at(n%3),13+n%3);ground[i]=1;water.push(i);
    }else if(color==='shore') {put(x,y,n%4===0?'"':',',17);}
    else put(x,y,n%7===0?' ':'.',color==='stone'?12:5);
  }

  for(const tree of TREES){
    const [tx,ty]=tree,cx=(tx+2.5)*SCALE_X,cy=(ty+1.8)*SCALE_Y,rx=2.7*SCALE_X,ry=1.9*SCALE_Y;
    // Cast shadow is ground punctuation, so it never hides a passage or actor.
    for(let y=Math.floor(cy-ry);y<cy+ry+3;y++)for(let x=Math.floor(cx-rx);x<cx+rx+7;x++){
      const d=((x-cx-5)/rx)**2+((y-cy-2)/ry)**2;
      if(d<1&&hash(x,y)%3===0)put(x,y,'.',4);
    }
    for(let y=Math.floor(cy-ry);y<cy+ry;y++)for(let x=Math.floor(cx-rx);x<cx+rx;x++){
      const angle=Math.atan2((y-cy)/ry,(x-cx)/rx),edge=1+.08*Math.sin(angle*7+tx);
      const d=((x-cx)/rx)**2+((y-cy)/ry)**2;
      if(d>edge)continue;
      const n=hash(x,y),lobe=Math.sin(x*.51)+Math.cos(y*.8)+Math.sin((x-y)*.29);
      const ink=d>.8?16:lobe>1?19:lobe>.1?18:17;
      put(x,y,",;:ov/\\'".at(n%8),ink);
      if(n%5===0)foliage.push(y*width+x);
    }
  }

  for(const h of HOUSES){
    const x=h.x*SCALE_X,y=h.y*SCALE_Y,w=h.w*SCALE_X,hh=h.h*SCALE_Y;
    for(let dy=1;dy<hh+2;dy++)for(let dx=3;dx<w+4;dx++)if(hash(x+dx,y+dy)%2===0)put(x+dx,y+dy,'.',4);
    for(let dy=0;dy<hh;dy++)for(let dx=0;dx<w;dx++){
      const border=dy===0||dy===hh-1||dx===0||dx===w-1,ridge=dy===Math.floor(hh/2);
      const n=hash(x+dx,y+dy),ch=border?(dy===0||dy===hh-1?'-':'|'):ridge?'=':h.roof==='slate'?'_:'.at((dx+dy)%2):dx<w/2?'/':'\\';
      const upper=h.roof==='slate'?12:h.roof==='moss'?18:h.ink,lower=h.roof==='slate'?11:h.roof==='moss'?17:Math.max(8,h.ink-1);
      const lit = dy === 1 ? upper : dy === hh - 2 ? 4 : dy < hh / 2 ? upper : lower;
      put(x+dx,y+dy,ch,border?10:ridge?7:lit);
      if(!border&&!ridge&&n%23===0)put(x+dx,y+dy,':',h.ink);
      }
      // Timber framing on wooden walls, stone courses on slate: the roof reads as built, not drawn.
      for(let dy=1;dy<hh-1;dy++)for(const dx of [2,w-3]){
        if(h.roof==='slate'){if(dy%3===0)put(x+dx,y+dy,'-',11);}
        else if(h.roof!=='moss')put(x+dx,y+dy,'|',Math.max(8,h.ink-1));
    }
      // Stone foundation under the walls grounds every building.
      for(let dx=1;dx<w-1;dx++)put(x+dx,y+hh-2,'=',4);
    for(const [dx,dy]of[[0,0],[w-1,0],[0,hh-1],[w-1,hh-1]])put(x+dx,y+dy,'+',10);
    text(x+Math.floor(w/2)-3,y+hh-1,'=[__]=',20);
    if(h.roof==='forge')patchChimney(x+12,y+2);
  }
  function patchChimney(x,y){box(x,y,7,4,'#',8);text(x,y,'+-----+',10);text(x+1,y+1,':::::',20);text(x+1,y+2,'.....',9);}

  // The bridge deck and railings share exactly the original crossing.
  for(let y=13*SCALE_Y;y<16*SCALE_Y;y++)for(let x=52*SCALE_X;x<60*SCALE_X;x++)put(x,y,x%4===0?'|':'=',y%3===0?10:9);
  for(const y of[12*SCALE_Y+2,16*SCALE_Y+1])for(let x=53*SCALE_X;x<61*SCALE_X;x++)put(x,y,x%8===0?'o':'-',10);
  for(let y=1;y<height-1;y++)for(const x of[53*SCALE_X-1,58*SCALE_X])if(y<12*SCALE_Y||y>17*SCALE_Y)put(x,y,hash(x,y)%4===0?'"':';',17);

  // A basin, a bench and beds of herbs, all viewed from above.
  const wx=26.5*SCALE_X,wy=8.5*SCALE_Y;
  for(let y=wy-6;y<wy+6;y++)for(let x=wx-28;x<wx+28;x++){
    const d=((x-wx)/28)**2+((y-wy)/6)**2;if(d<1)put(x,y,d>.65?'o':hash(x,y)%4?'~':'-',d>.65?12:14);
  }
  for(let y=16*SCALE_Y;y<16*SCALE_Y+3;y++)text(19*SCALE_X,y,'|'+ '='.repeat(52)+'|',9);
  for(let y=20*SCALE_Y;y<21*SCALE_Y;y++)for(let x=41*SCALE_X;x<50*SCALE_X;x++)put(x,y,x%5===0?'|':hash(x,y)%3===0?'"':'.',x%5===0?8:18);
  for(let y=10*SCALE_Y;y<11*SCALE_Y;y++)for(let x=35*SCALE_X;x<40*SCALE_X;x++)if(hash(x,y)%4===0)put(x,y,hash(x,y)%2?'*':"'",25);
  const fx=31*SCALE_X+4,fy=19*SCALE_Y+2;
  for(let y=fy-3;y<=fy+3;y++)for(let x=fx-8;x<=fx+8;x++){
    const d=((x-fx)/8)**2+((y-fy)/3)**2;if(d>.5&&d<1.3)put(x,y,'o',12);
  }
  text(fx-5,fy+1,'\\==++==/',9);
  // Cull animation marks that are now covered by an authored building or bridge.
  const roofs=(x,y)=>HOUSES.some(h=>x>=h.x*SCALE_X&&x<(h.x+h.w)*SCALE_X&&y>=h.y*SCALE_Y&&y<(h.y+h.h)*SCALE_Y);
  const moon=findMoonReflection({glyphs,inks,ground,width,height,water}) || moonReflectionAt({glyphs,inks,ground,width,height}, 448, 32, 5, 3);
  const windowGlows=[];
  const smoke=[];
  for(const h of HOUSES){
    const hx=h.x*SCALE_X,hy=h.y*SCALE_Y,hw=h.w*SCALE_X,hh=h.h*SCALE_Y;
    for(const start of [Math.floor(hw*0.24),Math.floor(hw*0.6)]){
      for(let i=0;i<3;i++)put(hx+start+i,hy+hh-2,'#',21);
      windowGlows.push({x:hx+start+1,y:hy+hh-2});
    }
    if(h.roof==='forge')smoke.push({x:hx+15,y:hy+1});
  }
  const moonCells=new Set((moon?.cells||[]).map(cell=>cell.y*width+cell.x));
  const openWater=water.filter(i=>!moonCells.has(i));
  const echoes=collectWaterEchoes({glyphs,inks,ground,width,height,water:openWater});
  const foam=collectShoreline({glyphs,inks,ground,width,height,water:openWater});
  const drift=collectDrift(area,width,height);
  return {width,height,glyphs,inks,ground,area,
    water:openWater.filter(i=>!(Math.floor(i/width)>=13*SCALE_Y&&Math.floor(i/width)<16*SCALE_Y)),
    foliage:foliage.filter(i=>!roofs(i%width,Math.floor(i/width))),
    grass:grass.filter(i=>inks[i]<=2&&!roofs(i%width,Math.floor(i/width))&&!TREES.some(([tx,ty])=>i%width>tx*SCALE_X&&i%width<(tx+5)*SCALE_X&&Math.floor(i/width)>ty*SCALE_Y&&Math.floor(i/width)<(ty+4)*SCALE_Y)),
    echoes,foam,moon,drift,smoke,
    props:propPlacementsFor(area.id,area.entities),
    fire:{x:fx,y:fy},fires:[{x:fx,y:fy}],
    labels:HOUSES.map(h=>({text:h.name,x:(h.x+h.w/2)*SCALE_X,y:h.y*SCALE_Y-1,ink:20})),
    lights:[{x:fx,y:fy,r:45,power:.9},...HOUSES.map(h=>({x:(h.x+h.w/2)*SCALE_X,y:(h.y+h.h)*SCALE_Y,r:19,power:.6})),...windowGlows.map(w=>({x:w.x,y:w.y,r:11,power:.35}))]};
}

export function canPilotMove(area,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<WIDTH&&y<HEIGHT&&!area.blocked[y][x]&&!area.entities.some(e=>e.x===x&&e.y===y&&['elder','smith','healer','bard','camp','chest'].includes(e.type));}
export function stepPilot(state,dx,dy,area=WORLD.village){
  if(!Number.isInteger(dx)||!Number.isInteger(dy)||Math.max(Math.abs(dx),Math.abs(dy))!==1)return false;
  if(dx&&dy&&(!canPilotMove(area,state.x+dx,state.y)||!canPilotMove(area,state.x,state.y+dy)))return false;
  if(!canPilotMove(area,state.x+dx,state.y+dy))return false;
  state.x+=dx;state.y+=dy;state.facing=dx<0?'left':dx>0?'right':dy<0?'up':'down';return true;
}
