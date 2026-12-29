// Isolated ComfyUI API workflow. No changes to the current playable hero.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {queue} from './mira-views.mjs';
const key=process.argv[2]||'Aurel';
const hd=process.argv.includes('--hd'),clean=hd||process.argv.includes('--clean');
const suffix=hd?'-hd':clean?'-clean':'';
if(!['Aurel','Elane'].includes(key))throw Error('Aurel | Elane');
const graph=JSON.parse(readFileSync(new URL('./mira-pixal.json',import.meta.url)));
for(const id of [1,2,3])graph[id].inputs.image=(clean?'cut-':'')+key+'-body-'+graph[id].inputs.image;
for(const id of [60,61])delete graph[id];
if(!hd){
  for(const id of [34,35])delete graph[id];
  graph[36].inputs.samples=['33',0];
  graph[40].inputs={positive:['32',0],negative:['32',1],shape_latent:['33',0]};
}
graph[37].inputs.resolution=hd?512:384;
const node=(class_type,inputs)=>({class_type,inputs});
graph[43]=node('DecimateMesh',{mesh:['37',0],target_face_count:62000,placement_mode:'midpoint'});
graph[44]=node('UnwrapMesh',{mesh:['43',0],segmenter:'pec',resolution:2048,padding:6,weld_distance:0});
graph[45]=node('MeshSmoothNormals',{mesh:['44',0],crease_angle:74});
graph[46]=node('BakeTextureFromVoxel',{mesh:['45',0],voxel_colors:['42',0],texture_size:2048,reference_mesh:['37',0]});
graph[47]=node('BakeNormalMapFromMesh',{low_poly:['45',0],high_poly:['37',0],resolution:2048,cage_distance:.012,ignore_backfaces:true});
graph[48]=node('ApplyTextureToMesh',{mesh:['45',0],base_color:['46',0],metallic:['46',1],roughness:['46',2],normal_map:['47',0]});
graph[51].inputs.mesh=['48',0];
graph[52].inputs.filename_prefix=key+'-pbr-pilot'+suffix;
const dir='output/playwright/clairval-continu/pbr-pilot';
mkdirSync(dir,{recursive:true});
writeFileSync(dir+'/'+key+suffix+'-ComfyUI-API.json',JSON.stringify(graph,null,2));
if(!process.argv.includes('--dry-run'))await queue(graph);
