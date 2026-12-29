import {sculpt} from './hero-shape.mjs';
import {spin} from './wardrobe.mjs';
import {fitSleeves,rollSleeves} from './hero-sleeves.mjs';

const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
function valid(d,body,rig){
  return d?.version===1&&d.body===body&&d.bones.length===15&&new Set(d.bones).size===15
    &&d.bones.every(b=>Object.hasOwn(rig.bones,b))&&d.eye.length===3&&d.eye.every(Number.isFinite)
    &&d.p.length>0&&d.p.length<=16000&&d.f.length>0&&d.f.length<=32000
    &&d.p.every(p=>[4,9].includes(p.length)&&p.every(Number.isFinite)&&index(p[0],15)
      &&p.slice(1,4).every(v=>Math.abs(v)<4)&&(p.length===4||
        (index(p[4],15)&&p[8]>=0&&p[8]<=1&&p.slice(5,8).every(v=>Math.abs(v)<4))))
    &&d.f.every(f=>f.length===3&&f.every(i=>index(i,d.p.length)));
}
export async function loadAnatomy(fetcher,base,rig){
  const bases={};
  await Promise.all(['masculine','feminine'].map(async body=>{
    try{
      const response=await fetcher(new URL('anatomy-'+body+'.json',base));
      if(!response.ok)return;
      const data=await response.json();
      if(!valid(data,body,rig))return;
      bases[body]=data;
      const head=await fetcher(new URL('hero-head-'+body+'.json',base));
      if(head.ok){
        const asset=await head.json();
        if(validHead(asset,body))heads.set(data,asset);
      }
    }catch{ /* A missing optional base must not prevent loading a save. */ }
  }));
  await Promise.all(['hero-wavy','hero-elane-hair'].map(async cutName=>{
   try{
    const response=await fetcher(new URL(cutName+'.json',base));
    if(response.ok){
      const cut=await response.json();
      if(cut.p.length>0&&cut.p.length<6000&&cut.f.length>0&&cut.f.length<10000&&
          cut.p.every(row=>row.length===4&&row[0]===2&&row.every(v=>Number.isFinite(v)&&Math.abs(v)<=2))&&
          (!cut.flex||(cut.flex.length===cut.p.length&&cut.flex.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))&&
          cut.rgb.length===cut.p.length&&cut.rgb.every(rgb=>rgb.length===3&&rgb.every(v=>index(v,256)))&&
          cut.f.every(t=>t.length===4&&t[3]===1&&t.slice(0,3).every(v=>index(v,cut.p.length)))){
        for(const base of Object.values(bases))(cutName==='hero-wavy'?cuts:elaneCuts).set(base,cut);
      }
    }
   }catch{ /* Keep the original modular hairstyle if the detailed cut is missing. */ }
  }));
  return bases;
}
const cuts=new WeakMap();
const elaneCuts=new WeakMap();
const heads=new WeakMap();
function validHead(asset,body){
  if(asset?.version!==1||asset.identity!==(body==='masculine'?'Aurel':'Elane')||!/^[0-9a-f]{64}$/.test(asset.sha256))return false;
  return [asset.body,asset.eyes].every(layer=>layer.p.length>0&&layer.p.length<8000&&layer.f.length>0&&layer.f.length<14000&&
    layer.p.every(r=>r.length===4&&r[0]===2&&r.slice(1).every(x=>Number.isFinite(x)&&Math.abs(x)<1))&&
    layer.rgb.length===layer.p.length&&layer.rgb.every(c=>c.length===3&&c.every(x=>index(x,256)))&&
    layer.f.every(t=>t.length===4&&t[3]===0&&t.slice(0,3).every(i=>index(i,layer.p.length))));
}

export function mannequin(library,base){
  const key='anatomy:'+base.body;
  if(!library.get(key)){
    const mesh=sculpt(library.rig,({point,tri})=>{
      for(const [b,x,y,z,c,u,v,w,t] of base.p)
        point(base.bones[b],[x,y,z],c==null?null:[base.bones[c],[u,v,w],t]);
      for(const [a,b,c] of base.f)tri('#ae9b85',a,b,c);
    },false,true);
    library.models.set(key,mesh);
  }
  return key;
}
// Each garment keeps its existing bind weights. Only skin not covered by
// the long sleeves, trousers, gloves, boots and shirt enters the draw list.
function skin(base,front){
  const {p,f,bones,eye:[ex,ey]}=base;
  const head=bones.indexOf('Head');
  const visible=f.filter(t=>t.some(i=>p[i][0]===head)&&
    t.some(i=>p[i][0]===head&&p[i][3]>.108&&p[i][2]>.06&&p[i][2]<.59)===front);
  const result={p:[],rgb:[],f:[]},indices=new Map();
  function vertex(i){
    if(indices.has(i))return indices.get(i);
    const row=p[i],j=result.p.push(row)-1;
    const [,x,y,z]=row,ax=Math.abs(x);
    const fall=(dx,dy,w,h)=>Math.exp(-((dx/w)**2+(dy/h)**2));
    const mouth=base.body==='masculine'?.221:.209;
    const lip=fall(x,y-mouth,.071,.024);
    const brow=fall(ax-ex,y-ey-.059-.13*(ax-ex),.074,.016);
    const socket=fall(ax-ex,y-ey,.079,.038);
    const flush=fall(ax-.128,y-ey+.079,.093,.059);
    const cheek=fall(ax-.13,y-ey+.13,.09,.066);
    const nose=fall(x,y-ey+.124,.04,.038);
    const light=.63+.135*Math.min(1,y+.28)+.13*z-.65*brow-.42*socket-.16*cheek
      +.092*nose-.11*Math.min(1,ax*4)-.19*fall(x,y-.08,.18,.078);
    const rgb=[211*light+12*flush-45*lip,151*light-8*flush-69*lip,117*light-39*lip];
    result.rgb.push(rgb.map(x=>Math.max(0,Math.round(x))));
    indices.set(i,j);
    return j;
  }
  for(const t of visible)result.f.push([...t.map(vertex),0]);
  return result;
}
function select(layer,test,transform){
  const ids=new Map(),p=[],rgb=[],f=[];
  function map(i){
    if(ids.has(i))return ids.get(i);
    const j=p.push(transform?transform(layer.p[i]):layer.p[i])-1;
    rgb.push(layer.rgb[i]);ids.set(i,j);return j;
  }
  for(const [a,b,c,col] of layer.f)if(test(layer.p[a],col))f.push([map(a),map(b),map(c),col]);
  const palms=layer.palms&&Object.fromEntries(Object.entries(layer.palms)
    .filter(([,pair])=>pair.every(i=>ids.has(i))).map(([name,pair])=>[name,pair.map(i=>ids.get(i))]));
  return {p,rgb,f,palms};
}
// Partition by authored materials and bone, never by the position of a
// moving vertex. Shared boundary vertices retain their exact two bindings.
function separate(data,clothes,coat,base){
  const bone=row=>data.bones[row[0]];
  const arms=fitSleeves(data);
  const lower=(row,col)=>col===2&&!bone(row).endsWith('Hand');
  const glove=row=>bone(row).endsWith('Hand');
  const layers={
    shirt:select(clothes,(_,c)=>c===3),
    pants:select(clothes,(_,c)=>c===4),
    boots:select(clothes,(_,c)=>c===2),
    arms:select(arms,(_,c)=>c===3),
    cuffs:select(arms,lower),
    gloves:select(arms,glove),
    coat:select(coat,(_,c)=>c===5),
    skirt:select(coat,(_,c)=>c===3),
  };
  layers.rolled=rollSleeves(layers.arms,data);
  // A low boot stops at a complete shin ring. Move the remaining
  // triangles to the trouser mesh, including their lower-leg weights.
  const height=row=>row[2]+(bone(row).endsWith('UpLeg')?0:1.2);
  const low={...clothes,f:clothes.f.map(([a,b,c,col])=>[
    a,b,c,col===2&&[a,b,c].reduce((s,i)=>s+height(clothes.p[i]),0)/3<2.078?4:col])};
  layers.lowBoots=select(low,(_,c)=>c===2);
  layers.longPants=select(low,(_,c)=>c===4);
  for(const [i,row] of layers.longPants.p.entries()){
    const h=height(row);
    if(h<1.53)continue;
    const fold=.87+.10*Math.cos(h*35)+.09*Math.sin(19*row[1]+7*row[3]);
    layers.longPants.rgb[i]=[42,42,48].map(v=>Math.round(v*fold));
  }
  layers.tucked=select(layers.shirt,row=>row[2]>-1.135,row=>{
    const out=row.slice(),k=1-.15*Math.max(0,Math.min(1,(-row[2]-.75)/.29));
    for(const i of [1,3,5,7])out[i]*=k;
    return out;
  });
  // Leave the upper arm under the rolled sleeve and the wrist inside the
  // gauntlet. Both sides share a vertex ring when neither is worn.
  function exposed(hand){
    const isHand=i=>base.bones[base.p[i][0]].endsWith('Hand');
    const bare=i=>{
      const row=base.p[i],name=base.bones[row[0]];
      return name.endsWith('ForeArm')||(/^(Left|Right)Arm$/.test(name)&&row[2]>.405);
    };
    const selected=base.f.filter(t=>hand?t.some(isHand):!t.some(isHand)&&t.some(bare));
    const result={p:[],f:[],rgb:[]},map=new Map();
    function point(i){
      if(map.has(i))return map.get(i);
      const row=base.p[i].slice(),idx=result.p.length;
      // The hand is in a relaxed grip. Keep the original wrist weights.
      function fit(j){
        if(!base.bones[row[j]]?.endsWith('Hand'))return;
        const s=base.bones[row[j]].startsWith('Left')?1:-1;
        const t=Math.max(0,Math.min(1,(row[j+2]-.11)/.36));
        // Turn the protruding thumb toward the knuckles. Do not rotate
        // the whole hand, which would shift its contact with the grip.
        const thumb=Math.max(0,Math.min(1,(row[j+3]-.115)/.135,(.36-row[j+2])/.07));
        row[j+1]=row[j+1]*(1-.18*t)-s*(.047*t+.053*thumb);
        row[j+2]+=.048*thumb-.134*t*t;
        row[j+3]=row[j+3]*(1-.29*t)-.122*t*t-.067*thumb;
      }
      fit(0);if(row.length>4)fit(4);
      const name=base.bones[row[0]];
      const h=row[2]+(name.endsWith('Hand')?1.776:name.endsWith('ForeArm')?.878:0);
      const bell=(v,r)=>Math.exp(-(v*v)/(r*r));
      const s=name.startsWith('Left')?1:-1;
      // Preserve the original shared wrist positions and skin weights.
      // Add the extensor ridge on the thumb side and taper into the wrist.
      const expansion=.055*bell(h-1.174,.245)+.11*bell(h-1.52,.16)
        -.23*Math.min(1,Math.max(0,(.598-h)/.19));
      for(const j of row.length===9?[0,4]:[0]){
        row[j+1]*=1+expansion;
        row[j+3]*=1+.72*expansion;
      }
      const tendon=bell(row[1]*s+.044,.034)*bell(h-1.38,.34);
      const light=.808+.59*row[3]-.208*bell(h-.62,.088)-.135*bell(h-.884,.065)
        +.074*tendon+.03*bell(h-1.14,.17)-.061*bell(h-1.765,.052);
      result.p.push(row);result.rgb.push((data.body==='feminine'?[209,151,116]:[183,124,92]).map(x=>Math.round(x*light)));
      map.set(i,idx);return idx;
    }
    for(const tri of selected)result.f.push([...tri.map(point),0]);
    return result;
  }
  layers.hands=exposed(true);
  layers.forearms=exposed(false);
  return layers;
}
export function garmentVariant(layer,key,style){
  const loose=key==='pants'&&style.legCut==='loose';
  const dye=key==='pants'?{dark:[.51,.61,.76],umber:[1.45,1,.67]}[style.pants]:
    ['shirt','arms','cuffs'].includes(key)?{pine:[.27,.63,.54],wine:[.76,.29,.36]}[style.shirt]:null;
  if(!dye&&!loose)return layer;
  const rgb=!dye?layer.rgb:layer.rgb.map(rgb=>{
    const l=rgb[0]*.30+rgb[1]*.59+rgb[2]*.11;
    return dye.map(c=>Math.min(255,Math.round(c*l)));
  });
  if(!loose)return {...layer,rgb};
  const p=layer.p.map(row=>{
    const r=row.slice(),h=r[2]+(r[0]===9||r[0]===10?0:1.2);
    const end=style.boots==='low'?2.02:1.49;
    const weight=Math.max(0,Math.min(1,(h+.02)*4,(end-h)*5));
    const k=1+weight*(.183+.049*Math.sin(16*h+13*r[1]));
    r[1]*=k;r[3]*=k;
    if(r.length>4){r[5]*=k;r[7]*=k;}
    return r;
  });
  return {...layer,p,rgb};
}
const cache=new WeakMap();
export function adaptWardrobe(data,base,sockets,wavy){
  if(!data||data.version!==2||!base)return data;
  if(!cache.has(data)){
    const head=heads.get(base),skinBack=head?.body||skin(base,false),face=head?.eyes||skin(base,true);
    const clothes=select(data.layers.body,(_,col)=>col!==0);
    // Remove the baked cross strap and brooch from the base shirt. Folds
    // are local to the weave so that trims can be removed independently.
    for(const [i,[b,x,y,z]] of clothes.p.entries()){
      if(data.bones[b]!=='Spine2')continue;
      const u=Math.atan2(x,z);
      const weave=1+.089*Math.cos(11*u+2*y)+.05*Math.sin(22*u-7*y)
        +.08*Math.sin(27*y+Math.cos(5*u)*1.7)-.14*Math.abs(Math.sin(u))-.12*Math.max(0,y);
      const old=clothes.rgb[i];
      const neutral=Math.min(1,Math.max(0,(old[0]-104)/72))*.23;
      clothes.rgb[i]=[181,163,138].map((v,k)=>Math.round(v*weave*(1-neutral)+neutral*old[k]));
      if(y>.325){
        // Tuck the last rings under the turned collar. Never edit the
        // source points: both the painted fallback and the NPCs reuse them.
        const t=Math.min(1,(y-.325)/.155);
        const row=clothes.p[i]=clothes.p[i].slice();
        row[2]-=t*.085;
        row[1]*=1-.34*t;row[3]*=1-.42*t;
      }
      if(y< -1.12){
        const row=clothes.p[i]=clothes.p[i].slice();
        const t=Math.min(1,(-1.12-y)/.29);
        row[1]*=1+.09*t;row[3]*=1+.17*t;
        row[5]*=1+.09*t;row[7]*=1+.17*t;
      }
    }
    const coat=select(data.layers.coat,(_,col)=>col!==2);
    for(const [i,[bone,x,y,z]] of coat.p.entries()){
      if(data.bones[bone]!=='Hips'||y<-.21)continue;
      const fold=1+.13*Math.sin(21*x+5*z);
      const t=Math.min(1,Math.max(0,(y+.21)/.084));
      coat.rgb[i]=[148,126,99].map((v,k)=>Math.round(v*fold*t+coat.rgb[i][k]*(1-t)));
    }
    const hair=select(data.layers.hair,()=>true,([bone,x,y,z])=>{
      const t=Math.min(1,Math.max(0,(z+.17)/.25));
      return [bone,x*(1-.074*t),y+.033-.043*t,z+.205*t+.024];
    });
    const layers={...data.layers,...separate(data,clothes,coat,base),body:skinBack,eyes:face,hair};
    cache.set(data,{...data,layers,eye:base.eye,identity:head?.identity,headHash:head?.sha256,variants:new Map()});
  }
  const adapted=cache.get(data);
  const signature=JSON.stringify([sockets.get('belt'),sockets.get('pouch'),wavy]);
  if(adapted.variants.has(signature))return adapted.variants.get(signature);
  const layers={...adapted.layers};
  if(wavy&&cuts.has(base))layers.hair=cuts.get(base);
  else if(base.body==='feminine'&&elaneCuts.has(base))layers.hair=elaneCuts.get(base);
  for(const slot of ['belt','pouch']){
    const socket=sockets.get(slot);
    if(!socket)continue;
    // The painted belt was exported with a second pelvis binding; the
    // pouch had a thigh blend. Rigid attachments use only the pelvis.
    const belt=slot==='belt';
    const origin=belt?[0,.06,0]:base.body==='feminine'?[-.49,-.07,.28]:[.45,.01,.26];
    layers[slot]=select(data.layers.coat,(row,col)=>col===2&&data.bones[row[0]]===(belt?'Spine2':'Hips'),row=>{
      const v=belt?row.slice(5,8):row.slice(1,4);
      const local=v.map((x,k)=>x-origin[k]);
      if(belt){local[0]*=1.047;local[2]*=1.12;}
      return [data.bones.indexOf('Hips'),...socket.turns.reduce(spin,local).map((x,k)=>x+socket.offset[k])];
    });
  }
  const result={...adapted,layers};
  adapted.variants.set(signature,result);
  return result;
}
