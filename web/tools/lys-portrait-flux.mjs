// Standalone portrait study. Leave turnaround sheets and live assets intact.
import {queue} from './mira-views.mjs';
const seed=Number(process.argv[2]);
if(!Number.isSafeInteger(seed)||seed<=0)throw Error('Provide a positive seed');
const node=(class_type,inputs)=>({class_type,inputs});
const text=`One beautifully drawn 2D fantasy RPG dialogue portrait of Lys, an adult woman of 26, a warm-hearted village herbalist. Premium hand-painted anime character illustration with confident delicate ink lines, refined cel-shading and soft watercolor gradients, elegant adult proportions. Single close bust, full crown of hair down to upper chest. Exact straight-on front view, head perfectly upright, centered, shoulders level, looking directly at the viewer. Both eyes are completely visible, with perfectly matched almond shapes and balanced eyelids, equally sized emerald green irises on the same horizontal line, little luminous warm gold flecks and a single white catchlight in each eye. Calm attentive expression, small closed smile, warm peach blush across the cheeks, soft freckles, neat natural eyebrows. A center part with chestnut auburn bangs swept out from her eyes, two thick textured auburn braids falling in front of her shoulders. Wreath of sage leaves, ivory camomile flowers and a few coral blossoms above her temples. Small amber teardrop pendant in an antique gold setting. Ivory linen blouse with forest-green velvet bodice and delicate antique gold botanical embroidery. Warm diffuse frontal light, subtle honey highlights, rich russet shadows. Clean isolated silhouette including every leaf at the top, a little space above her head. Flat deep midnight teal background. Just one character, no hands, no typography or borders.`;
const anime=process.argv.includes('--anime');
const direction=anime?`High-end 2D anime visual novel portrait, precise clean fine line art and beautifully controlled two-tone cel shading with soft ambient light. Lys, a graceful 24-year-old fantasy herbalist, slim heart-shaped face with a delicate small anime nose and a gentle closed-mouth smile. Straight front view from directly at eye level, upright head, centered face, no tilt. Both eyes clearly visible, level and equal in size; large lively almond shaped jade green eyes with dark defined upper eyelashes, symmetrical irises and matching highlights, looking straight at us. Auburn chestnut hair with long loose side bangs swept away from her eyebrows, two silky thick braids framing her neck, cream and coral wildflowers with sage leaves woven around the crown. Elegant ivory linen blouse, deep pine green embroidered bodice with gold edging, tiny golden amber pendant. A single character, close-up head and upper chest composition, all of her hair crown and flowers inside the frame with margin above. Muted deep blue-green background, warm outlined highlights along the hair and face. Beautiful polished fantasy role-playing game splash illustration, no words, no panels, no visible hands.`:text;
await queue({
  1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
  2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
  3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
  4:node('CLIPTextEncode',{clip:['2',0],text:direction}),
  5:node('CLIPTextEncode',{clip:['2',0],text:''}),
  6:node('EmptyFlux2LatentImage',{width:960,height:1088,batch_size:1}),
  7:node('KSampler',{model:['1',0],positive:['4',0],negative:['5',0],latent_image:['6',0],seed,steps:16,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
  8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
  9:node('SaveImage',{images:['8',0],filename_prefix:'Lys_dialogue_face_'+seed})
});
