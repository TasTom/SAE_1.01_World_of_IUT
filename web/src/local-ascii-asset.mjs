// Adapt offline converter output for the existing character renderer without
// treating experimental files as selected production sprites.
import { convertedMapFrame } from './converted-map-art.mjs';
import { alignSpriteFrames } from './sprite-anchors.mjs';

const DIRECTIONS = ['down','right','up','left'];
function readFrames(manifest, count, filename) {
  const experimental=manifest.visualReview==='pending'&&manifest.approvedForGame===false;
  const approved=manifest.visualReview==='approved-by-user-2026-11-01'&&manifest.approvedForGame===true;
  if(manifest.format!=='ascii-local-rgb-v1'||!(experimental||approved)||
     !Array.isArray(manifest.frames)||manifest.frames.length!==count*4)throw new Error('Conversion locale invalide ou non revue');
  const {width,height}=manifest.settings||{};
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>65535)throw new Error('Dimensions invalides');
  const result={};
  for(const direction of DIRECTIONS){
    const frames=[];
    for(let index=0;index<count;index++){
      const name=filename(direction,index);
      const matches=manifest.frames.filter(frame=>frame.name===name);
      if(matches.length!==1)throw new Error(`Pose absente ou dupliquee : ${name}`);
      const raw=matches[0];
      if(raw.width!==width||raw.height!==height||!Array.isArray(raw.lines)||raw.lines.length!==height||
         !Array.isArray(raw.colors)||raw.colors.length!==height||!Array.isArray(raw.coverage)||raw.coverage.length!==height)
        throw new Error(`Dimensions incoherentes : ${name}`);
      const palette=[],lookup=new Map(),indices=[],alpha=[];
      for(let y=0;y<height;y++){
        if(typeof raw.lines[y]!=='string'||raw.lines[y].length!==width||/[^\x20-\x7e]/.test(raw.lines[y])||
           !Array.isArray(raw.colors[y])||raw.colors[y].length!==width||!Array.isArray(raw.coverage[y])||raw.coverage[y].length!==width)
          throw new Error(`Ligne invalide : ${name}`);
        const row=[];
        for(let x=0;x<width;x++){
          const color=raw.colors[y][x],coverage=raw.coverage[y][x];
          if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||!Number.isInteger(coverage)||coverage<0||coverage>255)
            throw new Error(`Couleur ou couverture invalide : ${name}`);
          if(!lookup.has(color)){lookup.set(color,palette.length);palette.push(color);}
          row.push(lookup.get(color));alpha.push(coverage);
        }
        indices.push(row);
      }
      const frame=convertedMapFrame({width,height,lines:raw.lines,colors:indices,palette});
      frames.push({...frame,coverage:Uint8Array.from(alpha),backing:'#080f0e',converted:true});
    }
    result[direction]=alignSpriteFrames(frames);
  }
  return result;
}

export function localAsciiFrames(manifest) {
  return readFrames(manifest,9,(direction,index)=>`${direction}-${String(index).padStart(2,'0')}-${index?'walk':'idle'}.png`);
}

// Idle and walk share the same Blender camera. Align their frames together so
// switching between them never changes the grounding point.
export function localAsciiIdleFrames(manifest, walkFrames) {
  const idle=readFrames(manifest,8,(direction,index)=>`${direction}-${String(index).padStart(2,'0')}-idle.png`);
  const result={};
  for(const direction of DIRECTIONS){
    if(!Array.isArray(walkFrames?.[direction])||walkFrames[direction].length!==9)throw new Error('Marche absente');
    result[direction]=alignSpriteFrames([...walkFrames[direction],...idle[direction]]);
  }
  return result;
}

// Static props use one image per orientation and share a common ground anchor.
export function localAsciiStaticFrames(manifest) {
  const experimental=manifest.visualReview==='pending'&&manifest.approvedForGame===false;
  const approved=manifest.visualReview==='approved-by-user-2026-11-01'&&manifest.approvedForGame===true;
  if(manifest.format!=='ascii-local-rgb-v1'||!(experimental||approved)||
     !Array.isArray(manifest.frames)||manifest.frames.length!==4)throw new Error('Conversion de decor invalide ou non revue');
  const {width,height}=manifest.settings||{};
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>65535)throw new Error('Dimensions invalides');
  const directions=['down','right','up','left'],frames=[];
  for(const direction of directions){
    const name=`${direction}.png`,matches=manifest.frames.filter(frame=>frame.name===name);
    if(matches.length!==1)throw new Error(`Orientation absente ou dupliquee : ${name}`);
    const raw=matches[0];
    if(raw.width!==width||raw.height!==height||!Array.isArray(raw.lines)||raw.lines.length!==height||
       !Array.isArray(raw.colors)||raw.colors.length!==height||!Array.isArray(raw.coverage)||raw.coverage.length!==height)
      throw new Error(`Dimensions incoherentes : ${name}`);
    const palette=[],lookup=new Map(),indices=[],alpha=[];
    for(let y=0;y<height;y++){
      if(typeof raw.lines[y]!=='string'||raw.lines[y].length!==width||/[^\x20-\x7e]/.test(raw.lines[y])||
         !Array.isArray(raw.colors[y])||raw.colors[y].length!==width||!Array.isArray(raw.coverage[y])||raw.coverage[y].length!==width)
        throw new Error(`Ligne invalide : ${name}`);
      const row=[];
      for(let x=0;x<width;x++){
        const color=raw.colors[y][x],coverage=raw.coverage[y][x];
        if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||!Number.isInteger(coverage)||coverage<0||coverage>255)
          throw new Error(`Couleur ou couverture invalide : ${name}`);
        if(!lookup.has(color)){lookup.set(color,palette.length);palette.push(color);}
        row.push(lookup.get(color));alpha.push(coverage);
      }
      indices.push(row);
    }
    const frame=convertedMapFrame({width,height,lines:raw.lines,colors:indices,palette});
    frames.push({...frame,coverage:Uint8Array.from(alpha),backing:'#080f0e',converted:true});
  }
  const aligned=alignSpriteFrames(frames);
  return Object.fromEntries(directions.map((direction,index)=>[direction,aligned[index]]));
}
