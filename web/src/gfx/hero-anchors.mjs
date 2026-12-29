import {PLACE_IDS,spin} from './wardrobe.mjs';
import {ARM_OF} from '../elements.mjs';

const zero=[0,0,0];
const add=(a,b)=>a.map((v,k)=>v+b[k]);
// Parent coordinates are local to a socket, not world-space offsets.
// Resolve only at outfit changes. The rig supplies the final pose at bake time.
export function resolveSockets(entries){
  const roots=new Map(PLACE_IDS.map(bone=>[bone,{bone,offset:zero,turns:[]}]));
  const pending=new Map(),visiting=new Set();
  for(const e of entries){
    if(roots.has(e.id)||pending.has(e.id))throw Error('duplicate socket: '+e.id);
    pending.set(e.id,e);
  }
  function get(id){
    if(roots.has(id))return roots.get(id);
    if(visiting.has(id))throw Error('socket cycle: '+id);
    const e=pending.get(id);
    if(!e)return;
    visiting.add(id);
    const parent=get(e.parent)||(e.fallback&&get(e.fallback));
    visiting.delete(id);
    pending.delete(id);
    if(!parent)return;
    const offset=add(parent.offset,parent.turns.reduce(spin,e.offset||zero));
    const entry={bone:parent.bone,offset,turns:e.turn?[e.turn,...parent.turns]:parent.turns};
    roots.set(id,entry);
    return entry;
  }
  for(const id of [...pending.keys()])get(id);
  return roots;
}
export function attachPieces(pieces,sockets){
  return pieces.flatMap(piece=>{
    const frame=sockets.get(piece.on);
    if(!frame)return [];
    if(frame.bone===piece.on)return [piece];
    return [{...piece,on:frame.bone,at:add(frame.offset,frame.turns.reduce(spin,piece.at||zero)),socketTurns:frame.turns}];
  });
}
export function clothingSockets(body,style,coat,weapon){
  const entries=[{id:'tunic',parent:'chest'},{id:'trousers',parent:'hips'}];
  if(coat&&style.outer!=='none'){
    entries.push({id:'coat',parent:'tunic'});
    if(style.outer!=='short')entries.push({id:'skirt',parent:'trousers'});
    if(style.shoulders==='steel')entries.push({id:'shoulders',parent:'coat'});
  }
  if(coat&&style.belt!=='none')entries.push({id:'belt',parent:'trousers',offset:[0,.06,0]});
  if(style.pouch!=='none')entries.push({id:'pouch',parent:'belt',offset:body==='feminine'?[-.49,-.13,.28]:[.45,-.05,.26]});
  const family=ARM_OF[weapon]?.family;
  if(style.carrier!=='none'&&family==='sword'){
    const side=body==='feminine'?1:-1;
    entries.push({id:'scabbard',parent:'belt',offset:[side*.517,-.035,-.188],turn:[-148,0,-side*8]});
  }
  if(style.carrier!=='none'&&family==='bow'){
    entries.push({id:'harness',parent:'coat',fallback:'tunic',offset:[-.39,-.78,style.cape==='none'?-.51:-.72]},
      {id:'quiver',parent:'harness',turn:[0,0,-31]});
  }
  return resolveSockets(entries);
}
