// Shared skeleton only. First-pose zones stay fixed when a hand crosses
// a face. Never overwrite the colour tag: it indexes the wearer's dyes.
export function fieldRegions(name,{meta,positions,colors}){
  if(meta.kind!=='human' && meta.kind!=='gear')return null;
  const ink=new Uint8Array(meta.vertices);
  const eyes=name.startsWith('extra:eyes')||name.startsWith('hero-d:eyes:');
  const headwear=/^(hood-|extra:(hat|straw|cap|kerchief)$)/.test(name);
  for(let i=0;i<meta.vertices;i+=3){
    const k=3*i;
    const y=(positions[k+1]+positions[k+4]+positions[k+7])*meta.quantum/3;
    const tag=colors[4*i+3];
    const skin=meta.kind==='human';
    let region=246;
    if(meta.layer==='shirt'||meta.layer==='arms'||meta.layer==='yoke')region=246;
    else if(meta.layer==='neck'||eyes || (skin && tag===0 && y>4.18))region=249;
    else if(skin && tag===1)region=247;
    else if(headwear || (skin && (tag===7 || tag===10 || (tag===6 && y>3.7) || y>4.38))
        || (!skin && (tag===10 || tag===9 || y>4.25)))region=248;
    ink.fill(region,i,i+3);
  }
  return ink;
}
