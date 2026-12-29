import {queue} from './mira-views.mjs';
import {readFileSync} from 'node:fs';
const kind=process.argv[2];
if(!['mesh-body','mesh-head'].includes(kind))throw Error('mesh-body | mesh-head');
const graph=JSON.parse(readFileSync(new URL('./mira-pixal.json',import.meta.url)));
for(const id of [1,2,3])graph[id].inputs.image=kind+'-'+graph[id].inputs.image;
graph[52].inputs.filename_prefix='Mira_'+kind;
await queue(graph);
