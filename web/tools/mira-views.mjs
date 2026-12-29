// Local ComfyUI API, separate input and output folders for the candidate.
const api='http://127.0.0.1:8197/';
const node=(class_type,inputs)=>({class_type,inputs});
export async function queue(prompt){
  const response=await fetch(api+'prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
  if(!response.ok) throw Error(response.status+': '+await response.text());
  const result=await response.json();
  console.log(result.prompt_id);
}
const base='Create a clean professional orthographic character turnaround model sheet for the SAME woman in the reference. Exactly three separate equally sized views side by side, one horizontal row: LEFT panel perfectly straight front view, CENTER panel strict 90 degree side profile facing left, RIGHT panel back view facing directly away. No dividers, no writing. Three consistent views of the same character, identical scale and vertical alignment, separated by generous empty space. Plain solid pure black background, no cast shadows, no floor, no scenery, no particles. Stylized 3D anime game model with clean shapes and flat diffuse colors. Match the reference face, silver braided high ponytail, blue eyes, small gold circlet with a blue jewel, deep purple cloak with gold trim and sapphire clasp, ivory high neck shirt. ';
for(const kind of ['body','head']){
  const body=kind==='body';
  const text=base+(body?'Full length head to toe in ALL THREE views, entire figure visible including boots. Relaxed A pose standing straight arms slightly away from torso, hands down, feet apart, palms inward. Fitted brown belt, purple split knee length skirt, charcoal leggings, knee high brown leather boots and gold bracers, short shoulder cape, entire body visible.':'Only busts, top of hair down to upper chest. Neutral expression with mouth closed. All three heads and complete hairstyle inside frame. Fine lashes and delicate mouth, no arms. The last view shows the braided ponytail and back of the head.');
  const ref=['11',0];
  const p={
    1:node('UnetLoaderGGUF',{unet_name:'flux3_image_klein_sd_Q4_K_M.gguf'}),
    2:node('CLIPLoader',{clip_name:'qwen3vl_4b_int8_convrot.safetensors',type:'flux3',device:'default'}),
    3:node('VAELoader',{vae_name:'flux2-vae.safetensors'}),
    4:node('CLIPTextEncode',{clip:['2',0],text}),
    5:node('CLIPTextEncode',{clip:['2',0],text:''}),
    6:node('EmptyFlux2LatentImage',{width:body?1472:1728,height:body?960:672,batch_size:1}),
    7:node('KSampler',{model:['1',0],positive:['12',0],negative:['5',0],latent_image:['6',0],seed:body?83041:83142,steps:15,cfg:1,sampler_name:'er_sde',scheduler:'simple',denoise:1}),
    8:node('VAEDecode',{samples:['7',0],vae:['3',0]}),
    9:node('SaveImage',{images:['8',0],filename_prefix:'Mira_'+kind}),
    10:node('LoadImage',{image:'mira.png'}),
    11:node('VAEEncode',{pixels:['10',0],vae:['3',0]}),
    12:node('ReferenceLatent',{conditioning:['4',0],latent:ref})
  };
  if(process.argv[1]?.endsWith('mira-views.mjs')&&(process.argv[2]===kind||process.argv[2]==='both'))await queue(p);
  if(process.argv[1]?.endsWith('clairval-flux.mjs')&&process.argv[2]===kind){
    const id=process.argv[3],smith=id==='orren';
    if(!smith&&id!=='lys')throw Error('unknown resident');
    const identity=smith?
      'Orren, handsome mature broad muscular male fantasy village blacksmith. Square face, warm tan skin, short swept back copper red hair, neatly braided full ginger beard, expressive blue eyes, brass goggles with teal glass resting above his forehead, dark petrol blue rolled sleeve shirt under a chestnut brown leather smith apron with brass rivets and leather straps, broad belt, dark trousers, leather boots.':
      'Lys, beautiful adult female fantasy herbalist. Soft heart shaped face, expressive emerald eyes, auburn hair in two long thick braids, circlet of green leaves and small cream and coral flowers, ivory blouse, forest green corset with gold embroidery, green skirt, brown belt with tiny turquoise and amber potion bottles and satchel, brown boots.';
    p[4].inputs.text='Professional stylized anime fantasy RPG 3D character turnaround, clean hand-painted diffuse textures. Exactly three equally spaced orthographic views of ONE character side by side, identical pose and height. LEFT straight FRONT, CENTER strict 90 degree side profile looking LEFT, RIGHT directly from BACK. Pure solid black background, no shadow, no labels, no text, generous black space between views. '+identity+(body?' Full body head to toe, all boots visible. Relaxed A pose, straight legs apart. Empty hands away from waist, arms lowered slightly apart, no tools, no props.':' Match the reference exactly. Three large busts ONLY from complete hair down to upper chest, neutral face, lips closed, detailed eyes. No arms, entire head visible.');
    p[7].inputs.seed=(smith?51873:61721)+(body?0:4);
    p[9].inputs.filename_prefix=id+'_'+kind;
    if(body){p[7].inputs.positive=['4',0];delete p[10];delete p[11];delete p[12];}
    else p[10].inputs.image=id+'-ref.png';
    await queue(p);
  }
}
