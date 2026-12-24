import { SCALE_X, SCALE_Y, hash } from './ascii-scene.mjs';

// Floor inlays, columns and walls follow the existing abbey plan exactly.
// These surfaces add no barriers, furniture interactions or new rewards.
export function composeAbbey(scene){
  const {area,width,height,glyphs,inks}=scene,protectedCells=new Set();
  const put=(x,y,ch,ink)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=width||y>=height)return;const i=y*width+x;glyphs[i]=ch.charCodeAt(0);inks[i]=ink;protectedCells.add(i);};
  const free=(x,y)=>!area.blocked[Math.floor(y/SCALE_Y)]?.[Math.floor(x/SCALE_X)];
  const pillars=[];
  // Large staggered flags replace the small repeated stripes of the generic floor.
  for(let y=4*SCALE_Y;y<23*SCALE_Y;y++)for(let x=6*SCALE_X;x<59*SCALE_X;x++){
    if(!free(x,y))continue;
    const row=Math.floor((y-4*SCALE_Y)/6),joint=y%6===0||(x+(row%2)*12)%24===0,n=hash(x,y);
    const aisle=y>=13*SCALE_Y&&y<16*SCALE_Y;
    put(x,y,joint?(y%6===0?'-':'|'):n%29===0?"'":n%11===0?':':'.',aisle?6:joint?12:n%7===0?24:4);
    if(aisle&&x%32===0)put(x,y,'+',7);
    // Worn edges of the processional aisle remain distinguishable from side chapels.
    if(y===13*SCALE_Y||y===16*SCALE_Y-1)put(x,y,x%8===0?'+':'=',12);
  }
  // Capitals and the stone drums share the old four-by-four column footprints.
  for(const tx of[15,27,39,51])for(const ty of[7,17]){
    const cx=(tx+2)*SCALE_X,cy=(ty+2)*SCALE_Y; pillars.push({x:cx,y:cy});
    for(let y=ty*SCALE_Y;y<(ty+4)*SCALE_Y;y++)for(let x=tx*SCALE_X;x<(tx+4)*SCALE_X;x++){
      if(free(x,y))continue;
      const dx=(x-cx)/(2*SCALE_X),dy=(y-cy)/(2*SCALE_Y),d=dx*dx+dy*dy,n=hash(x,y);
      const edge=x===tx*SCALE_X||x===(tx+4)*SCALE_X-1||y===ty*SCALE_Y||y===(ty+4)*SCALE_Y-1;
      const mark=edge?(y%SCALE_Y===0||y===(ty+4)*SCALE_Y-1?'-':'|'):d>.8?':':d>.5?(dy<0?'_':'='):Math.abs(dx)<.12?'|':n%5===0?':':'.';
      put(x,y,mark,edge?12:dx<-.2&&dy<.1?7:dy>.3?4:24);
    }
    // A punctuation shadow cannot masquerade as a new piece of blocking masonry.
    for(let y=cy+SCALE_Y;y<cy+2*SCALE_Y+2;y++)for(let x=cx;x<cx+2*SCALE_X+4;x++)if(free(x,y)&&hash(x,y)%3===0)put(x,y,'.',4);
  }
  // Buttressed perimeter, laid in courses rather than isolated tile boxes.
  for(let y=3*SCALE_Y;y<24*SCALE_Y;y++)for(let x=5*SCALE_X;x<60*SCALE_X;x++){
    const tx=Math.floor(x/SCALE_X),ty=Math.floor(y/SCALE_Y);
    if(!area.blocked[ty][tx]||!(ty===3||ty===23||tx===5||tx===59))continue;
    const mortar=y%3===0||(x+Math.floor(y/3)*5)%11===0;
    put(x,y,mortar?(y%3===0?'=':'|'):hash(x,y)%6===0?':':'.',y%3===0?12:ty===23?4:24);
  }
  // Three broken rose windows cast restrained blue/gold inlays on the north floor.
  const windows=[];
  for(const tx of[20,32,45]){
    const cx=(tx+.5)*SCALE_X,cy=3.5*SCALE_Y;windows.push({x:cx,y:cy});
    for(let dy=-1;dy<=1;dy++)for(let dx=-4;dx<=4;dx++)put(cx+dx,cy+dy,dy===0?(dx===0?'+':dx%2?'o':'-'):Math.abs(dx)<3?'_':'.',dx===0?21:31);
    for(let dy=1;dy<10;dy++)for(let dx=-dy;dx<=dy;dx++){
      const x=cx+dx,y=4*SCALE_Y+dy;if(!free(x,y)||hash(x,y)%3!==0)continue;
      put(x,y,dx%3===0?'+':'.',hash(dx,dy)%3===0?30:31);
    }
  }
  // A broken circular pavement distinguishes the south chapel around the cache.
  for(let y=18*SCALE_Y;y<23*SCALE_Y;y++)for(let x=7*SCALE_X;x<15*SCALE_X;x++){
    if(!free(x,y))continue;const d=Math.hypot((x-11*SCALE_X)/2,y-20*SCALE_Y);
    if(d>6&&d<7)put(x,y,hash(x,y)%4===0?'+':':',12);
    else if(d<6&&hash(x,y)%17===0)put(x,y,'*',23);
  }
  // The altar is a raised stone plan with a brass rim, inside its old solid mask.
  for(let y=11*SCALE_Y;y<14*SCALE_Y;y++)for(let x=50*SCALE_X;x<59*SCALE_X;x++){
    if(free(x,y))continue;
    const edge=y===11*SCALE_Y||y===14*SCALE_Y-1||x===50*SCALE_X||x===59*SCALE_X-1;
    const groove=Math.abs(x-54.5*SCALE_X)<3||Math.abs(y-12.5*SCALE_Y)<1;
    put(x,y,edge?(y%SCALE_Y===0||y===14*SCALE_Y-1?'=':'|'):groove?'+':hash(x,y)%7===0?':':'.',edge?10:groove?20:12);
  }
  const fires=[[12.5,12],[25,12],[37,16.5],[49,16.5]].map(([x,y])=>({x:x*SCALE_X,y:y*SCALE_Y}));
  return {protectedCells,pillars,windows,fires,ambient:.24,
    lights:[...fires.map(f=>({...f,r:22,power:.65})),...windows.map(w=>({...w,r:16,power:.3}))],
    labels:[{text:'LE NARTHEX',x:10*SCALE_X,y:11*SCALE_Y,ink:12},{text:'LA NEF',x:32*SCALE_X,y:12*SCALE_Y,ink:7},
      {text:'LA CHAPELLE DES VEILLEURS',x:33*SCALE_X,y:5*SCALE_Y,ink:31},{text:'LE CHOEUR',x:54*SCALE_X,y:8.8*SCALE_Y,ink:20}]};
}
