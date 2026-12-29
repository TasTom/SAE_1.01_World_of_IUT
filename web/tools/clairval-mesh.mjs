import {queue} from './mira-views.mjs';
import {readFileSync} from 'node:fs';
for(const key of process.argv.slice(2)){
  if(!/^((orren|lys)-(head|body)|(hero[MF]|Aurel|Elane)-body)$/.test(key))throw Error(key);
  const p=JSON.parse(readFileSync(new URL('./mira-pixal.json',import.meta.url)));
  for(const id of [1,2,3])p[id].inputs.image=key+'-'+p[id].inputs.image;
  // Shape-only multiview. Project the actual FLUX artwork as UV textures
  // instead of duplicating colours via a generative texture pass.
  for(const id of [12,34,35,37,40,41,42,60,61])delete p[id];
  p[36].inputs.samples=['33',0];
  p[51].inputs.mesh=['36',0];
  p[52].inputs.filename_prefix=key+'-shape';
  await queue(p);
}
