import {queue} from './mira-views.mjs';
import {readFileSync} from 'node:fs';
for(const key of process.argv.slice(2)){
  if(!/^(lys|orren)-(body|head)$/.test(key))throw Error(key);
  const graph=JSON.parse(readFileSync(new URL('./mira-pixal.json',import.meta.url)));
  for(const id of [1,2,3])graph[id].inputs.image=key+'-'+graph[id].inputs.image;
  for(const id of [34,35,61])delete graph[id];
  graph[36].inputs.samples=['33',0];
  graph[40].inputs={positive:['32',0],negative:['32',1],shape_latent:['33',0]};
  graph[37].inputs.resolution=320;
  graph[52].inputs.filename_prefix=key+'-native';
  await queue(graph);
}
