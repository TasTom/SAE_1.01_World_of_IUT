import {queue} from './mira-views.mjs';
import {readFileSync} from 'node:fs';
for(const [key,person,seed] of [
  ['Aurel','handsome athletic male royal scout aged 28 with a strong chiseled jaw, expressive amber eyes, thick wind swept layered dark chestnut hair, subtle stubble, weathered cheeks',192017],
  ['Elane','beautiful adult female royal scout aged 27, natural graceful athletic build, fine cheekbones, expressive green eyes, auburn side swept hair tied in a long high ponytail with a gold clasp',192018]
]){
  const text='A polished professional full length fantasy RPG character turnaround painted in the style of detailed semi-realistic hand painted fantasy splash art. Three equally large evenly spaced separate figures on pure black in one horizontal row, showing the SAME '+person+'. LEFT: straight-on FRONT view looking directly into the camera, CENTER: strict SIDE view facing left, RIGHT: straight BACK view. Identical neutral relaxed A-pose in all three views. Head to boots, same size. Both arms hanging straight slightly away from the body, empty gloved hands near upper thighs, legs straight slightly apart. Adult human proportions, seven heads tall. Beautiful mature realistic face, symmetrical natural almond eyes, fine lashes, small irises, detailed lips, sculpted cheekbones, detailed layered strands of hair. High fantasy adventurer. Rich midnight blue short shoulder mantle embroidered with delicate antique gold filigree around the border, small golden sun brooch, teal lining, dark blue cape behind the body ending near the knees. Fitted warm ivory linen tunic with gold stitched borders, split front panels to mid thigh. Single brown leather shoulder strap, wide brown belt with ornate golden diamond buckle, one small leather hip pouch, fitted navy trousers, leather bracers, tall weathered brown boots with brass buckles. Soft diffuse light from above and in front. Intricate painterly detail, realistic fabrics, fine seams, crisp contours. NO weapons, NO environment, no writing, no title, no panels or extra views. NOT chibi, not a toy, not cartoon. Only three complete characters on solid black.';
  const node=(class_type,inputs)=>({class_type,inputs});
  const src=readFileSync(new URL('./hero-d-flux.mjs',import.meta.url),'utf8');
  function model(k){return src.match(new RegExp(k+":'([^']+)'"))[1]}
  await queue({
    1:node('UnetLoaderGGUF',{unet_name:model('unet_name')}),
    2:node('CLIPLoader',{clip_name:model('clip_name'),type:'flux3',device:'default'}),
    3:node('VAELoader',{vae_name:model('vae_name')}),
    4:node('CLIPTextEncode',{clip:['2',0],text}),
    5:node('CLIPTextEncode',{clip:['2',0],text:''}),
    6:node('EmptyFlux2LatentImage',{width:1744,height:1152,batch_size:1}),
    7:node('KSampler',{model:['1',0],positive:['4',0],negative:['5',0],latent_image:['6',0],seed,steps:17,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
    8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
    9:node('SaveImage',{images:['8',0],filename_prefix:key+'_body'})
  });
}
