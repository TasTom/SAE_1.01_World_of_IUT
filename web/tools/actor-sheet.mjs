import { createHash } from 'node:crypto';
import { checkAscii } from './ascii-quality.mjs';

// Slice the website's character grid, never the raster image. No glyph is drawn,
// moved within its cell, mirrored or substituted in this step.
export function splitActorSheet(raw,sourceBytes,{columns=3,gamma=.62,paletteStep=17}={}){
  const hash=createHash('sha256').update(sourceBytes).digest('hex');
  if(raw.provider!=='https://imagetoascii.app/'||raw.sourceSha256!==hash)throw new Error('Export du site ou image source incoherents.');
  if(raw.width%columns||!checkAscii(raw.lines.join('\n'),{maxWidth:260,maxHeight:80}).ok||raw.lines.length!==raw.height||raw.lines.some(line=>line.length!==raw.width)||raw.colors.length!==raw.height||raw.colors.some(row=>row.length!==raw.width))throw new Error('Grille de poses invalide.');
  const width=raw.width/columns,height=raw.height;
  const correct=color=>{
    if(!/^#[0-9a-f]{6}$/i.test(color))throw new Error('Couleur RGB invalide.');
    return '#'+[1,3,5].map(offset=>Math.min(255,Math.round((255*(parseInt(color.slice(offset,offset+2),16)/255)**gamma)/paletteStep)*paletteStep).toString(16).padStart(2,'0')).join('');
  };
  return Array.from({length:columns},(_,step)=>{
    const x=step*width,palette=[],indices=new Map();
    const lines=raw.lines.map(line=>line.slice(x,x+width));
    const colors=raw.colors.map(row=>row.slice(x,x+width).map(color=>{color=correct(color);if(!indices.has(color)){indices.set(color,palette.length);palette.push(color);}return indices.get(color);}));
    return {width,height,lines,palette,colors,sourceRect:{x,y:0,width,height}};
  });
}
