import {queue} from './mira-views.mjs';
import {existsSync} from 'node:fs';
const node=(class_type,inputs)=>({class_type,inputs});
for(const [seed,body] of [[812041,'masculine'],[812042,'feminine']]){
  const prefix='HeroD_'+body;
  if(existsSync('output/playwright/clairval-continu/mira-3d/'+prefix+'_00001_.png'))continue;
  const text='Original 3D character design for a colorful tactical fantasy RPG. A professional model sheet with exactly THREE views side by side: left panel perfectly straight FRONT, centre panel strict side PROFILE facing left, right panel BACK. Full body head to toes, three identical standing poses, same scale, arms slightly out, empty gloved hands, both boots in frame. Single original '+(body==='masculine'?'athletic young adult male wandering adventurer, tousled chestnut windswept locks, amber eyes':'agile young adult female wandering adventurer, auburn hair gathered into a swept high ponytail, emerald eyes')+'. Stylized anime facial features, distinctive expressive eyes, sculpted fantasy proportions, five heads tall, graphic silhouette. Deep ocean blue asymmetric short travel cloak draped behind shoulders with turquoise lining, blue folded high scarf with gold sun-shaped star brooch. Ivory tunic with split lower panels, broad chocolate brown leather belt with brass diamond buckle, brown cross strap and small hip pouch. Fitted dark navy trousers, strong folded russet leather boots with chunky soles and gold buckles, fitted forearm bracers. Bright hand painted 3D cel shading, polished artisanal detail. Uniform black background, clean even frontal light, no shadows on ground, no text, no dividers, no weapons or props. Full length characters only, no portraits.';
  await queue({
    1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
    2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
    3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
    4:node('CLIPTextEncode',{clip:['2',0],text}),
    5:node('CLIPTextEncode',{clip:['2',0],text:''}),
    6:node('EmptyFlux2LatentImage',{width:1632,height:960,batch_size:1}),
    7:node('KSampler',{model:['1',0],positive:['4',0],negative:['5',0],latent_image:['6',0],seed,steps:16,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
    8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
    9:node('SaveImage',{images:['8',0],filename_prefix:prefix})
  });
}
