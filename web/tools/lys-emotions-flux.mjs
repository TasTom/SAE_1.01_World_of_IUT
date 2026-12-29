import {copyFileSync,constants,existsSync,readFileSync} from 'node:fs';
import {queue} from './mira-views.mjs';
const root='output/playwright/clairval-continu/';
const target=root+'mira-3d/input/lys-01-approved.png';
const original=root+'lys-dialogue-2d/Lys-anime.png';
if(!existsSync(target))copyFileSync(original,target,constants.COPYFILE_EXCL);
if(!readFileSync(target).equals(readFileSync(original)))throw Error('Reference mismatch');
const looks={
  joy:'She is very happy, a warm bright natural smile, raised cheeks, a small sliver of upper teeth, smiling open green eyes.',
  anger:'She is angry and determined. Both eyebrows furrow sharply down towards her nose, narrowed focused green eyes, tight unhappy mouth with corners down.',
  sadness:'She feels deep sadness. Glossy sorrowful eyes, inner brows lift and knit, lower eyelids slightly raised, lips small and turned down, a tiny tear at the corner of one eye.',
  worry:'She is frightened and worried. Anxious wide open emerald eyes, eyebrows raised and drawn together in the middle, lips slightly parted, a tense mouth.',
  surprise:'She is astonished. Both eyebrows arched high, eyes very wide open in surprise, lips parted forming a small round O.',
  suspicion:'She looks skeptical and suspicious. One eyebrow raised, the other lowered, half narrowed watchful green eyes and a small asymmetrical closed mouth.',
  laugh:'She laughs heartily, eyes squeezed shut into happy curved arcs, flushed cheeks, eyebrows relaxed, mouth open in a big laughing smile with visible upper teeth.'
};
const node=(class_type,inputs)=>({class_type,inputs});
for(const [index,[id,direction]] of Object.entries(looks).entries()){
  if(!process.argv.slice(2).includes(id))continue;
  const text='Edit the supplied anime portrait, changing only her facial expression. '+direction+' Preserve exactly the same young adult woman, same face proportions, original eye size and spacing, front facing pose, level gaze. Same two braids, flowers, jewelry, dress, deep teal background, light and precise anime line art as the original. Same framing, with the entire top of her hair and blouse visible. Single portrait, no text.';
  console.log(id);
  await queue({
    1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
    2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
    3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
    4:node('CLIPTextEncode',{clip:['2',0],text}),
    5:node('CLIPTextEncode',{clip:['2',0],text:''}),
    6:node('EmptyFlux2LatentImage',{width:960,height:1088,batch_size:1}),
    7:node('KSampler',{model:['1',0],positive:['12',0],negative:['5',0],latent_image:['6',0],seed:381000+index,steps:14,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
    8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
    9:node('SaveImage',{images:['8',0],filename_prefix:'Lys01_emotion_'+id}),
    10:node('LoadImage',{image:'lys-01-approved.png'}),
    11:node('VAEEncode',{pixels:['10',0],vae:['3',0]}),
    12:node('ReferenceLatent',{conditioning:['4',0],latent:['11',0]})
  });
}
