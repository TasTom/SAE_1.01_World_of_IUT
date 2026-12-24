// Build the user-approved local traveler walk asset from reproducible offline data.
import { readFile,writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { localAsciiFrames } from '../src/local-ascii-asset.mjs';

const input=new URL('../artifacts/ascii-detail-90-20261101/manifest.json',import.meta.url);
const render=new URL('../artifacts/real-assets/quaternius/man-fixed-final-20261101/report.json',import.meta.url);
const output=new URL('../assets/ascii/candidates/traveler-local-detail-90-20261101.json',import.meta.url);
const manifest=JSON.parse(await readFile(input,'utf8'));
const report=JSON.parse(await readFile(render,'utf8'));
if(manifest.settings?.width!==90||manifest.settings?.height!==60||manifest.engine!=='Glyph'||
   manifest.glyphCommit!=='c127b773d8d17890109f156da768ab29898f2127'||
   manifest.settings.background!=='black'||manifest.settings.charset!=='detailed'||manifest.settings.dither!=='none'||
   report.previewOnly||report.idleStrategy?.type!=='balanced-walk'||report.directionOffset!==0||report.outputs?.length!==36)
  throw new Error('Parametres de conversion ou rendu inattendus');
localAsciiFrames(manifest);
for(const frame of manifest.frames){
  const matching=report.outputs.filter(item=>item.file===frame.name);
  if(matching.length!==1||matching[0].sha256!==frame.sourceSha256)throw new Error(`Provenance invalide : ${frame.name}`);
}
const candidate={...manifest,asset:'hero',approval:'approved-by-user-2026-11-01',selectedForGame:true,approvedForGame:true,
  visualReview:'approved-by-user-2026-11-01',
  provenance:{sourcePack:'RPG Character Pack - Animated Human',author:'Quaternius',license:'CC0',
    sourceModelSha256:report.sourceSha256,directions:report.directions,idleStrategy:report.idleStrategy,
    renderCamera:report.camera,sourceVisualReview:'approved-by-user-2026-11-01',convertedVisualReview:'approved-by-user-2026-11-01',approvedForGame:true},
  frames:manifest.frames.map(({source,...frame})=>frame)};
await writeFile(output,JSON.stringify(candidate)+'\n','utf8');
console.log(`Apparence ASCII locale approuvee : ${fileURLToPath(output)}`);
