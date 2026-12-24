import { SCALE_X, SCALE_Y, hash } from './ascii-scene.mjs';

// Authored surface work, anchored to the existing forest. This never edits a
// logical tile, obstacle, entity or quest. Small plants remain walkable scenery.
const TREES=[[3,2],[9,3],[16,2],[22,6],[3,8],[13,8],[34,2],[43,2],[53,2],[58,9],[36,10],[45,11],[3,20],[16,21],[22,21],[35,22],[55,20],[58,16]];
const LEAVES=new Set(['leaf','leaflight','leafshade']);

export function composeRoncenoire(scene){
  const {area,width,height,glyphs,inks}=scene,protectedCells=new Set(),groves=[];
  const logical=(x,y)=>[Math.floor(x/SCALE_X),Math.floor(y/SCALE_Y)];
  const put=(x,y,ch,ink)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=width||y>=height)return;const i=y*width+x;glyphs[i]=ch.charCodeAt(0);inks[i]=ink;protectedCells.add(i);};
  const open=(x,y)=>{const [tx,ty]=logical(x,y);return tx>0&&ty>0&&tx<area.tiles[0].length-1&&ty<area.tiles.length-1&&!area.blocked[ty][tx]&&!['path','cobble','water','waterdeep'].includes(area.colors[ty][tx])&&!area.entities.some(e=>Math.abs(tx-e.x)+Math.abs(ty-e.y)<2);};
  for(const [index,[tx,ty]]of TREES.entries()){
    const cx=(tx+2.4)*SCALE_X,cy=(ty+1.75)*SCALE_Y,rx=2.5*SCALE_X,ry=1.85*SCALE_Y;
    const kind=index%3;groves.push({x:cx,y:cy,kind:['oak','thorn','birch'][kind]});
    for(let y=ty*SCALE_Y;y<(ty+4)*SCALE_Y;y++)for(let x=tx*SCALE_X;x<(tx+5)*SCALE_X;x++){
      const [lx,ly]=logical(x,y);if(!area.blocked[ly]?.[lx]||!LEAVES.has(area.colors[ly][lx]))continue;
      const dx=(x-cx)/rx,dy=(y-cy)/ry,n=hash(x+index*13,y),d=dx*dx+dy*dy;
      const bough=Math.abs(Math.sin(dx*5+dy*3+index));
      const glyph=kind===0?(d>.78?"'":bough>.82?'Y':n%5===0?'o':','):
        kind===1?(d>.75?'/\\'.at((x+y)%2):n%4===0?'v':n%3===0?';':':'):
        d>.8?"'":bough>.88?'|':n%6===0?'o':'.';
      const ink=dy>.35?16:dx<-.4&&dy<.1?19:kind===2&&n%5===0?12:d>.72?18:17;
      put(x,y,glyph,ink);
    }
    // Broken root traces stay beneath the crown and outside paths and markers.
    for(let k=0;k<14;k++){const x=cx+(k-7)*2,y=cy+ry+1+Math.sin(k*.9)*1.5;if(open(x,y))put(x,y,k%3===0?'\\':'-',k%4===0?8:4);}
  }
  // The wolf hollow has a worn centre and feathered leaf rings, not a tiled lawn.
  for(let y=11*SCALE_Y;y<17*SCALE_Y;y++)for(let x=14*SCALE_X;x<28*SCALE_X;x++){
    const [tx,ty]=logical(x,y);if(area.blocked[ty][tx])continue;
    const d=((x-20.5*SCALE_X)/(7*SCALE_X))**2+((y-14*SCALE_Y)/(2.6*SCALE_Y))**2;
    if(d>.7&&d<1&&open(x,y)&&hash(x,y)%3===0)put(x,y,hash(x,y)%2?"'":';',17);
    else if(d<.6&&area.colors[ty][tx]==='path'&&hash(x,y)%19===0)put(x,y,':',5);
  }
  // Fern beds and pale mushrooms distinguish the wet hollow from dry leaf litter.
  for(const [cx,cy]of[[9,17],[12,19],[31,10],[33,12],[51,19],[53,21]]){
    for(let dy=-3;dy<=3;dy++)for(let dx=-6;dx<=6;dx++){
      const x=cx*SCALE_X+dx,y=cy*SCALE_Y+dy;if(!open(x,y))continue;
      if(Math.abs(dx)===Math.abs(dy)*2)put(x,y,dx<0?'\\':'/',dy<0?18:17);
      else if(dx===0)put(x,y,'|',17);
    }
    const mx=cx*SCALE_X+7,my=cy*SCALE_Y+2;
    if(open(mx,my)&&open(mx+2,my)){put(mx,my,'(',19);put(mx+1,my,'_',19);put(mx+2,my,')',19);put(mx+1,my+1,'|',23);}
  }
  // The roofless lodge keeps the exact old stone footprint; its open floor is rubble.
  for(let y=18*SCALE_Y;y<22*SCALE_Y;y++)for(let x=35*SCALE_X;x<41*SCALE_X;x++){
    const [tx,ty]=logical(x,y),n=hash(x,y);
    if(area.blocked[ty][tx]&&area.colors[ty][tx]==='stone'){
      const edge=y%SCALE_Y===0||x%SCALE_X===0;put(x,y,edge?(y%SCALE_Y===0?'=':'|'):n%5===0?'o':':',edge?12:n%3===0?17:24);
    }else if(open(x,y)&&n%9===0)put(x,y,n%3===0?'+':'.',n%2?12:4);
  }
  // Concentric roots and stone inlays lead to the existing interactive rune tile.
  const shrine=area.entities.find(e=>e.type==='runes');
  if(shrine){
    const cx=(shrine.x+.5)*SCALE_X,cy=(shrine.y+.5)*SCALE_Y;
    for(let y=cy-10;y<=cy+8;y++)for(let x=cx-23;x<=cx+23;x++){
      const [tx,ty]=logical(x,y);if(tx<1||ty<1||tx>=64||ty>=26||area.blocked[ty][tx])continue;
      const d=Math.hypot((x-cx)/2,y-cy),n=hash(x,y);
      if(d>6.6&&d<7.8)put(x,y,n%4===0?'+':n%2?'_':'-',n%4===0?28:12);
      else if(d<6&&n%11===0)put(x,y,':',17);
    }
    for(let y=5*SCALE_Y;y<9*SCALE_Y;y++)for(let x=48*SCALE_X;x<54*SCALE_X;x++){
      const [tx,ty]=logical(x,y);if(!area.blocked[ty][tx])continue;
      const n=hash(x,y),rim=x%SCALE_X===0||y%SCALE_Y===0;put(x,y,rim?'+':n%6===0?'o':':',rim?12:n%5===0?28:16);
    }
  }
  return {protectedCells,groves,ambient:.28,labels:[
    {text:'LA LISIERE',x:8*SCALE_X,y:10.3*SCALE_Y,ink:18},
    {text:'LE CREUX DES RONCES',x:22*SCALE_X,y:10*SCALE_Y,ink:18},
    {text:'LE SANCTUAIRE DES RACINES',x:50*SCALE_X,y:4.4*SCALE_Y,ink:28},
    {text:'LA LOGE EN RUINE',x:39*SCALE_X,y:17*SCALE_Y,ink:12},
  ]};
}
