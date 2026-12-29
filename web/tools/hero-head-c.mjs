// Option C: technical close-ups from the approved full-body sheet, never dialogue art.
import {queue} from './mira-views.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const root='output/playwright/clairval-continu/';
const dir=root+'hero-head-C/';
mkdirSync(dir,{recursive:true});
const node=(class_type,inputs)=>({class_type,inputs});
if(process.argv[2]==='shape'){
  const graph=JSON.parse(readFileSync(root+'pbr-pilot/Aurel-hd-ComfyUI-API.json'));
  for(const [i,view] of ['front','left','back'].entries())graph[1+i].inputs.image='Aurel-C-'+view+'.png';
  graph[43].inputs.target_face_count=52000;
  graph[52].inputs.filename_prefix='Aurel-C-head';
  writeFileSync(dir+'pixal.json',JSON.stringify(graph,null,2));
  await queue(graph);
}else{
  const text='Use this reference to produce a precise orthographic 3D fantasy game model turnaround of the exact same adult man. A horizontal row of exactly THREE large isolated HEADS in the following order: left is a perfectly straight front view looking directly at camera, middle is a strict 90 degree side profile facing left, right is a straight rear view looking away from camera. Each identical head from the hair crown to the middle of the neck, equal height, entire hairstyle visible. Each has a clear gap to the next. No shoulders, NO costume, ONLY head and short neck on solid pure black, no text. Same handsome mature rugged royal ranger, about 30 years old, defined square jawline, short fine dark beard stubble, strong nose, carefully drawn soft closed natural lips, both amber hazel eyes open with symmetrical irises and catchlights, dark natural eyebrows, thick tousled dark brown swept parted hair and a loose lock on the forehead. Extremely detailed realistic hand-painted stylized fantasy character with finely rendered individual hairs, subtly freckled skin and realistic lips, finely sculpted eyelids. Even diffuse lighting with no cast shadows, no rim light, no face paint. NOT chibi. Three views aligned at same height on uniform black.';
  const p={
    1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
    2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
    3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
    4:node('CLIPTextEncode',{clip:['2',0],text}),
    5:node('CLIPTextEncode',{clip:['2',0],text:''}),
    6:node('EmptyFlux2LatentImage',{width:1920,height:816,batch_size:1}),
    7:node('KSampler',{model:['1',0],positive:['12',0],negative:['5',0],latent_image:['6',0],seed:372851,steps:18,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
    8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
    9:node('SaveImage',{images:['8',0],filename_prefix:'Aurel-C-views'}),
    10:node('LoadImage',{image:'Aurel-C-identity.png'}),
    11:node('VAEEncode',{pixels:['10',0],vae:['3',0]}),
    12:node('ReferenceLatent',{conditioning:['4',0],latent:['11',0]})
  };
  writeFileSync(dir+'flux.json',JSON.stringify(p,null,2));
  await queue(p);
}
