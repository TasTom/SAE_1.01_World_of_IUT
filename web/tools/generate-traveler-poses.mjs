import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Native FLUX.2 reference conditioning; no downloaded weights or custom nodes.
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),option=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const direction=option('--direction','down'),seed=Number(option('--seed','730'));
const views={down:'FRONT view, facing the viewer',up:'BACK view, facing away from the viewer, face completely hidden',right:'strict RIGHT-facing side profile, nose and toes point to the right',left:'strict LEFT-facing side profile, nose and toes point to the left'};
if(!Object.hasOwn(views,direction)||!Number.isSafeInteger(seed)||seed<0)throw new Error('Direction ou graine invalide.');
const reference=resolve(option('--reference',resolve(root,'artifacts/image-ascii-tests/traveler-1793048999673/source.png')));
const referenceBytes=await readFile(reference),referenceSha256=createHash('sha256').update(referenceBytes).digest('hex');
const runtime=resolve(root,'artifacts/comfy-runtime/output');
await mkdir(runtime,{recursive:true});
const referenceName='traveler-reference-'+referenceSha256.slice(0,16)+'.png';
await copyFile(reference,resolve(runtime,referenceName));
const base=resolve(root,'artifacts/image-ascii-tests','traveler-'+direction+'-'+Date.now());
await mkdir(base,{recursive:true});
const workflow=JSON.parse(await readFile(new URL('./workflows/flux2-klein-source.api.json',import.meta.url),'utf8'));
const prompt=`Create a horizontal three-frame full-body walking sprite strip of the SAME traveler from the reference image. Exactly THREE evenly spaced copies in one row on a completely pure black background. Three equal invisible panels, each character centered in its own third, same head height, same foot baseline and identical body proportions. All three figures are shown in ${views[direction]}. Left panel: neutral standing pose, feet together. Middle panel: walking contact pose with left leg forward, right leg back, opposite arm swing. Right panel: opposite walking contact pose with right leg forward, left leg back, opposite arm swing. Every figure has the entire head, hands, cloak and both boots inside its own panel, with generous black margins. Same blue-grey hooded short traveling cloak, copper throat clasp, diagonal leather satchel strap, belted pale tunic, brown trousers, separate brown boots and plain sheathed sword in all frames. Ordinary resourceful adult traveler without a class uniform. Slight elevated game camera looking down at the head and shoulders, readable full-body silhouette. Preserve the reference character's face and outfit. High-contrast dark fantasy woodcut illustration, large luminous ivory highlights, muted blue cloth and warm brown leather, crisp contours and broad carved texture. No ground, no floor, no cast shadow, no scenery, no border, no grid, no text, no numbers, no typography. This is an illustration to convert to ASCII later, no characters or letters.`;
workflow['4'].inputs.text=prompt;
for(const id of ['6','9'])Object.assign(workflow[id].inputs,{width:1152,height:512});
workflow['7'].inputs.noise_seed=seed;
workflow['13'].inputs.filename_prefix='vaeloria-traveler-'+direction+'-'+seed;
workflow['14']={class_type:'LoadImage',inputs:{image:referenceName+' [output]'}};
workflow['15']={class_type:'VAEEncode',inputs:{pixels:['14',0],vae:['3',0]}};
workflow['16']={class_type:'ReferenceLatent',inputs:{conditioning:['4',0],latent:['15',0]}};
workflow['10'].inputs.positive=['16',0];
await writeFile(resolve(base,'workflow.api.json'),JSON.stringify(workflow,null,2)+'\n');
async function request(path,body){
  const response=await fetch('http://127.0.0.1:8188'+path,{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  const data=await response.json();if(!response.ok)throw new Error(JSON.stringify(data));return data;
}
const start=Date.now(),queued=await request('/prompt',{prompt:workflow});
console.log(JSON.stringify({direction,promptId:queued.prompt_id,folder:base}));
let result;
while(Date.now()-start<600000){
  result=(await request('/history/'+queued.prompt_id))[queued.prompt_id];
  if(result?.status?.status_str==='error')throw new Error(JSON.stringify(result.status.messages));
  if(result?.status?.completed)break;
  await new Promise(done=>setTimeout(done,2000));
}
if(!result?.status?.completed)throw new Error('Delai atteint ; la tache peut encore tourner dans ComfyUI.');
const output=result.outputs['13']?.images?.[0];if(!output)throw new Error('Image absente.');
const image=await fetch('http://127.0.0.1:8188/view?'+new URLSearchParams(output),{signal:AbortSignal.timeout(30000)});
if(!image.ok)throw new Error('Image HTTP '+image.status);
await writeFile(resolve(base,'source.png'),new Uint8Array(await image.arrayBuffer()));
await writeFile(resolve(base,'report.json'),JSON.stringify({case:'traveler-poses',direction,style:'carved',provider:'ComfyUI local',model:workflow['1'].inputs.unet_name,textEncoder:workflow['2'].inputs.clip_name,promptId:queued.prompt_id,seed,prompt,reference:reference.replaceAll('\\','/'),referenceSha256,generatedAt:new Date().toISOString(),width:1152,height:512,intendedAsciiSize:[180,40],durationMs:Date.now()-start,visualReview:'pending',approvedForGame:false,output},null,2)+'\n');
console.log('Source : '+resolve(base,'source.png'));
