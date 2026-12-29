import {readFileSync,writeFileSync} from 'node:fs';
import {queue} from './mira-views.mjs';
const dir='output/playwright/clairval-continu/hero-head-C/';
const shape=process.argv[2]==='shape',file=shape?'pixal':'flux';
const graph=JSON.parse(readFileSync(dir+file+'.json','utf8').replaceAll('Aurel-C-','Elane-C-'));
if(!shape){
  graph[4].inputs.text='Orthographic head turnaround of the exact same beautiful adult woman as the reference, age thirty, believable stylized hand painted high fantasy RPG sculpture. Horizontal row of exactly three large separate heads, same size with empty spaces between. LEFT perfectly straight FRONT looking at camera. MIDDLE strict left facing 90 degree profile. RIGHT rear view looking away. Each head includes the entire hair crown to mid neck only. No shoulders, no costume, no text, no earrings. Fine arched auburn eyebrows, soft heart-shaped jaw, delicate straight nose, clear symmetrical open green eyes, elegant upper lashes, defined closed rose lips and natural freckles. Warm auburn hair side parted, swept into a small tied back bun behind the head, uncovered ears. Clear cheeks. Match her identity and proportions. Neutral expression. Soft even lighting, pure uniform black background. No chibi, no makeup, no cast shadow.';
  graph[7].inputs.seed=372862;
}
writeFileSync(dir+'Elane-'+file+'.json',JSON.stringify(graph,null,2));
await queue(graph);
