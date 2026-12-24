// Preserve the converter's glyphs and RGB colors. Bounds only locate the feet;
// they never crop or redraw the exported artwork.
export function convertedMapFrame(art){
  const glyphs=Uint8Array.from([...art.lines.join('')],c=>c.charCodeAt(0));
  const inks=Uint16Array.from(art.colors.flat());
  let left=art.width,right=-1,bottom=-1;const visible=[];
  for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++){
    const i=y*art.width+x,color=art.palette[inks[i]];
    const luminance=[1,3,5].map(offset=>parseInt(color.slice(offset,offset+2),16)).reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
    if(glyphs[i]!==32&&luminance>25){left=Math.min(left,x);right=Math.max(right,x);bottom=Math.max(bottom,y);visible.push({x,y});}
  }
  if(bottom<0)throw new Error('Le sprite converti ne contient aucune silhouette visible.');
  const feet=visible.filter(cell=>cell.y>=bottom-Math.ceil(art.height*.16));
  const footLeft=Math.min(...feet.map(cell=>cell.x)),footRight=Math.max(...feet.map(cell=>cell.x));
  return {width:art.width,height:art.height,rows:art.lines,glyphs,inks,colors:art.palette,anchor:{x:feet.length?(footLeft+footRight)/2:(left+right)/2,y:bottom},scale:.6};
}
