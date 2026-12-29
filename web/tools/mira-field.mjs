import {readFileSync,writeFileSync} from 'node:fs';
import {variants,stylize} from './browser-qa/mira-silhouettes.mjs';
const path=name=>new URL('../assets/models/'+name,import.meta.url);
const manifest=JSON.parse(readFileSync(path('mira.json')));
const meta=manifest['mira-body'];
const src=readFileSync(path('mira-b-body.bin'));
const offset=meta.vertices*4;
if(src.length!==offset+meta.frames*meta.vertices*6)throw Error('Unexpected body stream');
const model=stylize({meta,colors:src.subarray(0,offset),
  positions:new Int16Array(src.buffer,src.byteOffset+offset,meta.vertices*meta.frames*3)},variants[0]);
// Paint the bind pose only. The stream reuses its pigment on every pose.
const {colors,positions}=model;
for(let i=0;i<meta.vertices;i++){
  const x=positions[i*3]*meta.quantum,y=positions[i*3+1]*meta.quantum,z=positions[i*3+2]*meta.quantum;
  const k=4*i;
  const paint=(rgb,t=1)=>rgb.forEach((v,c)=>colors[k+c]=Math.round(colors[k+c]*(1-t)+v*t));
  if(y>2.18 && z>.075){
    const eye=Math.hypot((Math.abs(x)-.066)/.041,(y-2.404)/.023);
    if(eye<1.1)paint(eye<.68?[29,76,123]:[50,33,57],.93);
    if(Math.abs(x)<.024 && Math.abs(y-2.49)<.037)paint([62,174,244]);
  }
  if(z>.085 && y>1.1 && y<2.18){
    const pin=Math.hypot(x/.068,(y-2.085)/.083);
    if(pin<1.2)paint(pin<.75?[48,174,241]:[255,202,96]);
    else if(Math.abs(y-1.684)<.025 || Math.abs(y-1.73)<.014)paint([228,168,78],.86);
  }
  if(Math.abs(y-.783)<.025 && Math.abs(x)<.36)paint([227,165,72],.83);
}
// Use the spare colour byte, not screen position. The same triangle stays
// on the same ramp when the head turns or the skirt swings.
for(let i=0;i<meta.vertices;i+=3){
  const k=i*3;
  const center=d=>(positions[k+d]+positions[k+d+3]+positions[k+d+6])*meta.quantum/3;
  const x=Math.abs(center(0)),y=center(1),z=center(2);
  const jewel=z>.08 && ((Math.hypot(x/.084,(y-2.085)/.095)<1.18) ||
    (x<.038 && Math.abs(y-2.49)<.049));
  const trim=(x<.36 && Math.abs(y-.783)<.037) ||
    (x<.24 && Math.abs(y-1.71)<.054);
  const face=z>.07 && x<.165 && y>2.21 && y<2.54;
  const hair=y>2.18 || (y>1.93 && z<-.19);
  const region=jewel||trim?248:face?249:hair?247:246;
  colors[4*i+3]=colors[4*i+7]=colors[4*i+11]=region;
}
manifest['mira-body']={...model.meta,file:'mira-a-field'};
writeFileSync(path('mira-a-field.bin'),Buffer.concat([colors,Buffer.from(positions.buffer)]));
writeFileSync(path('mira.json'),JSON.stringify(manifest,null,2)+'\n');
