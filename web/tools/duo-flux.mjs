import {queue} from './mira-views.mjs';
import {copyFileSync,constants,existsSync,readFileSync} from 'node:fs';
const root='output/playwright/clairval-continu/mira-3d/';
const identity={
  mira:'Mira, a graceful adult woman with bright sapphire blue eyes and elegant dark eyebrows, long silver hair in a high braided ponytail, fine gold circlet with a blue teardrop sapphire resting on her forehead, matching earrings, deep purple cloak with embroidered gold trim, ivory high neck blouse and a blue sapphire brooch. Poised, composed and kind.',
  orren:'Orren, a handsome rugged middle-aged man, broad square jaw and weathered warm tan skin, vivid blue eyes, strong straight eyebrows. Thick copper-red hair swept back, full groomed ginger beard and moustache with lips clearly visible, two short side braids, brass smith goggles with turquoise glass worn high on his forehead, dark petrol blue collared shirt and chestnut leather apron with brass fittings. Strong and dependable.'
};
const direction={
  joy:'A delighted warm smile showing a little upper teeth, raised cheeks and smiling eyes open.',
  anger:'Angry, deeply furrowed brows knitted together, narrowed eyes, strong downward frown.',
  sadness:'Deeply sad, sorrowful blue eyes with a small tear, raised inner brows, downturned mouth.',
  worry:'Worried and tense, open anxious eyes, lifted brows, lips slightly parted.',
  surprise:'Genuine surprise, wide round open blue eyes, highly arched eyebrows, small round O mouth.',
  suspicion:'Suspicious and skeptical, one raised eyebrow, narrowed eyelids, lips pressed to one side.',
  laugh:'Laughing out loud, both eyes shut into joyful crescent shapes, cheeks raised, broad open smile with teeth.'
};
const node=(class_type,inputs)=>({class_type,inputs});
for(const who of process.argv.slice(3)){
  if(!Object.hasOwn(identity,who))throw Error('unknown speaker');
  const calm=process.argv[2]==='base';
  let image=who==='mira'?'mira.png':'orren-head-front.png';
  if(!calm){
    image=who+'-dialogue-01.png';
    const target=root+'input/'+image,source=root+who+'01_face_calm_00001_.png';
    if(!existsSync(target))copyFileSync(source,target,constants.COPYFILE_EXCL);
    if(!readFileSync(target).equals(readFileSync(source)))throw Error('reference changed');
  }
  for(const [i,mood] of ['calm',...Object.keys(direction)].entries()){
    if(calm?i!==0:i===0)continue;
    const revised=process.argv[2]==='surprise2';
    if(revised&&mood!=='surprise')continue;
    const prefix=who+'01_face_'+mood+(revised?'2':'');
    if(existsSync(root+prefix+'_00001_.png'))continue;
    const text=calm?'Redraw the person in the reference in a straight front-facing close-up, a single premium 2D anime RPG visual novel dialogue illustration, crisp expressive fine line art, natural two-tone cel shading with soft painted gradients and warm highlights. '+identity[who]+' Both eyes entirely visible, identical size, pupils level facing the viewer, balanced eyelids with small catchlights, head perfectly upright and centered. Relaxed neutral expression, mouth closed. Symmetric shoulders. Frame tightly from the complete top of hair with small margin to the upper chest. Face large, eyes slightly above center. Deep muted midnight teal plain background. No words, no labels or hands.':
      'Edit the supplied 2D anime portrait by changing ONLY the facial expression. '+direction[mood]+' Preserve the same face, age, eye color, hairstyle, jewelry, clothing, pose, camera angle, lighting, background and framing exactly. Same person in the same position. No words, no panels.';
    console.log(who,mood);
    const edit=revised?'Change only his facial expression to a startled look of disbelief. Lift his thick eyebrows, widen his blue eyes a little. His jaw drops very slightly, revealing a sliver of upper teeth between naturally parted, wide horizontal lips below his ginger mustache. Keep the exact same man, beard, hair, goggles, costume, framing, painted anime drawing and background.':text;
    await queue({
      1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
      2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
      3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
      4:node('CLIPTextEncode',{clip:['2',0],text:edit}),
      5:node('CLIPTextEncode',{clip:['2',0],text:''}),
      6:node('EmptyFlux2LatentImage',{width:960,height:1088,batch_size:1}),
      7:node('KSampler',{model:['1',0],positive:['12',0],negative:['5',0],latent_image:['6',0],seed:(who==='mira'?452166:734301)+i+(revised?101:0),steps:calm?16:13,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
      8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
      9:node('SaveImage',{images:['8',0],filename_prefix:prefix}),
      10:node('LoadImage',{image}),
      11:node('VAEEncode',{pixels:['10',0],vae:['3',0]}),
      12:node('ReferenceLatent',{conditioning:['4',0],latent:['11',0]})
    });
  }
}
