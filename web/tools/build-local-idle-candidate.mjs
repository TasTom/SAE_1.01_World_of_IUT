// Package the approved offline breathing cycle; keep the source PNGs out of the game.
import { readFile,writeFile } from 'node:fs/promises';
import { localAsciiFrames,localAsciiIdleFrames } from '../src/local-ascii-asset.mjs';

const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
const idle=await read('../artifacts/ascii-idle-90-20261101/manifest.json');
const report=await read('../artifacts/real-assets/quaternius/man-idle-20261101/report.json');
const walk=await read('../assets/ascii/candidates/traveler-local-detail-90-20261101.json');
const keys=['width','height','background','blackCutoff','charset','dither','lumaGamma','colorGamma','alphaCutoff','sampling'];
if(idle.engine!==walk.engine||idle.glyphCommit!==walk.glyphCommit||
   keys.some(key=>idle.settings[key]!==walk.settings[key])||report.outputs.length!==32||
   report.sourceSha256!==walk.provenance.sourceModelSha256||report.directionOffset!==0||
   report.idleCycle?.type!=='balanced-breathing'||report.idleCycle.frames!==8||report.idleCycle.durationMs!==3200)
  throw new Error('Rendu ou conversion idle incompatible avec le voyageur');
localAsciiIdleFrames(idle,localAsciiFrames(walk));
for(const frame of idle.frames){
  const matches=report.outputs.filter(item=>item.file===frame.name);
  if(matches.length!==1||matches[0].sha256!==frame.sourceSha256)throw new Error(`Provenance invalide : ${frame.name}`);
  if(frame.name.endsWith('-00-idle.png')){
    const existing=walk.frames.find(item=>item.name===frame.name);
    if(!existing||['lines','colors','coverage'].some(key=>JSON.stringify(frame[key])!==JSON.stringify(existing[key])))
      throw new Error(`La premiere pose de repos differe : ${frame.name}`);
  }
}
const candidate={...idle,asset:'hero-idle',approval:'approved-by-user-2026-11-01',selectedForGame:true,approvedForGame:true,
  visualReview:'approved-by-user-2026-11-01',
  provenance:{sourceModelSha256:report.sourceSha256,sourcePack:'RPG Character Pack - Animated Human',
    author:'Quaternius',license:'CC0',directions:report.directions,renderCamera:report.camera,
    idleStrategy:report.idleStrategy,idleCycle:report.idleCycle,visualReview:'approved-by-user-2026-11-01',
    sourceVisualReview:'approved-by-user-2026-11-01',convertedVisualReview:'approved-by-user-2026-11-01',approvedForGame:true},
  frames:idle.frames.map(({source,...frame})=>frame)};
await writeFile(new URL('../assets/ascii/candidates/traveler-local-idle-90-20261101.json',import.meta.url),JSON.stringify(candidate)+'\n');
console.log('Cycle de repos ASCII local approuve : 32 poses, 4 directions.');
