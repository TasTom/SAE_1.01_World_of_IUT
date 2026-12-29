// Full-body D turnarounds: ivory split tunic, sun pin, folded boots and
// wind-swept silhouettes. Pigments belong to the material, never a camera.
import {sculpt} from './hero-shape.mjs';
import {bindHero} from './hero-blender.mjs';
import {adaptWardrobe,garmentVariant} from './hero-anatomy.mjs';
import {tailoring} from './hero-tailoring.mjs';
const SKIN=0, HAIR=1, HIDE=2, LINEN=3, PANTS=4, CAPE=5, SILK=6, GOLD=7;
const chest='Spine2',hips='Hips',head='Head',sides=[[-1,'Right'],[1,'Left']];
const sole='#301e24', stitch='#b37442', dark='#281925';
// The spine changes tilt relative to the belt, in particular during a thrust.
function waist([x,y,z]){
  const t=Math.max(0,Math.min(1,(-y-.23)/.81));
  return [x,y,z,[hips,[x,y+1.12,z],t]];
}
function anatomy({loft,oval},slim){
  const w=slim?.39:.46;
  loft(chest,LINEN,[[-1.23,.49,.35],[-.99,w,.32],[-.77,w-.03,.31],[-.48,w+.034,.36,.025],
    [-.23,slim?.49:.55,.39,.045],[.09,slim?.52:.61,.32],[.24,.46,.27],[.35,.22,.2]],14,waist);
  loft(chest,SKIN,[[.17,.235,.22],[.45,.194,.19],[.72,.21,.195]],10);
  oval(hips,PANTS,0,-.17,0,.51,.35,.36);
  // Jaw and temples are separate profiles; keep the cheek surface continuous
  // behind the almond shaped eyes and taper it into the chin.
  const jaw=slim?.255:.32;
  loft(head,SKIN,[[-.078,0,0,.208],[-.023,.184,.22,.123],[.085,jaw,.315,.084],
    [.218,.385,.386,.04],[.35,.41,.419,.014],[.495,.423,.427,-.005],
    [.66,.385,.397,-.025],[.78,.265,.265,-.03],[.83,0,0,-.025]],20);
  loft(head,SKIN,[[.14,0,0,.418],[.18,.06,.053,.439],[.315,.034,.023,.422]],7);
  oval(head,'#8b3d39',0,.086,.401,.095,.014,.015,8);
  for(const [s,side] of sides){
    oval(head,SKIN,.391*s,.217,-.003,.089,.14,.089);
    oval(head,'#b76449',.424*s,.23,.062,.036,.074,.018,6);
    const thigh=side+'UpLeg',shin=side+'Leg',foot=side+'Foot';
    loft(thigh,PANTS,[[-.105,.21,.23],[.14,.273,.28],[.42,slim?.231:.258,.27],
      [.92,.192,.203],[1.12,.21,.213],[1.235,.195,.199],[1.38,.108,.116]]);
    loft(shin,PANTS,[[-.125,.16,.16],[.016,.2,.203],[.49,.187,.197]]);
    loft(shin,HIDE,[[.29,.248,.25],[.5,.232,.244],[.91,.182,.199],[1.01,.211,.219],[1.21,.176,.195],[1.32,.163,.17]]);
    loft(shin,stitch,[[.231,.27,.264],[.26,.269,.263],[.416,.253,.253],[.432,.242,.249]],10,
      ([x,y,z])=>[x,y+.19*x*s,z]);
    loft(shin,sole,[[.453,.245,.25],[.539,.241,.249]]);
    oval(shin,GOLD,0,.498,.253,.069,.061,.02,4);
    // Foot bones point diagonally towards the toe, not up like the torso.
    const shoe=([x,y,z])=>[x,.924*z-.382*y,.382*z+.924*y];
    loft(foot,sole,[[-.191,.222,.421,.202],[-.121,.24,.446,.211]],12,shoe);
    loft(foot,HIDE,[[-.124,.239,.444,.212],[-.023,.235,.441,.207],[.068,.216,.379,.161],
      [.145,.193,.239,.04],[.193,.176,.183]],12,shoe);
  }
}

function arms({loft,oval}){
  const anchors={};
  for(const [s,side] of sides){
    const upper=side+'Arm',lower=side+'ForeArm',hand=side+'Hand';
    loft(upper,LINEN,[[-.21,.06,.058],[-.12,.205,.194],[.08,.26,.251],[.35,.225,.22],
      [.61,.198,.214],[.7,.234,.214],[.793,.187,.19],[.927,.144,.15]]);
    loft(lower,LINEN,[[-.119,.137],[.03,.188],[.135,.218],[.228,.169]]);
    loft(lower,HIDE,[[.137,.213],[.254,.219],[.56,.162],[.68,.168],[.792,.134]]);
    loft(lower,stitch,[[.15,.224],[.201,.225]]);
    loft(lower,GOLD,[[.649,.177],[.708,.175]]);
    oval(lower,GOLD,0,.302,.207,.072,.097,.019,4);
    const glove=loft(hand,HIDE,[[-.099,.138,.139],[.105,.151,.159],[.3,.168,.186],
      [.421,.149,.17],[.512,.08,.106,.025],[.526,0,0,.032]],8);
    anchors[hand]=[glove[2][0],glove[2][4]];
    oval(hand,HIDE,s*.117,.228,.103,.083,.148,.089,6);
    for(let i=-1;i<=1;i++)oval(hand,sole,i*.081,.365,.138,.051,.094,.047,6);
  }
  return anchors;
}

function coat({loft,oval,point,join,tri},slim){
  // Panels swing with their own thigh at the hem instead of bridging both knees.
  for(const [s,side] of sides){
    let previous;
    for(const t of [0,.34,.76,.935,1]){
      const length=slim?.64:.89;
      const row=Array.from({length:10},(_,i)=>{
        const a=.03+.16*t+i*(Math.PI-.05-.16*t)/9;
        const x=s*(.512+.155*t)*Math.sin(a),z=(.39+.065*t)*Math.cos(a);
        return point(hips,[x,-length*t,z],[side+'UpLeg',[s*.236-x,length*t-.16,z],t*t*.83]);
      });
      if(previous)join(t===1?GOLD:LINEN,previous,row,false);
      previous=row;
    }
  }
  loft(hips,HIDE,[[-.111,.54,.413],[.11,.525,.395]],14);
  loft(hips,GOLD,[[-.133,.543,.417],[-.101,.543,.417]],14);
  oval(hips,GOLD,0,0,.424,.184,.181,.067,4);
  oval(hips,sole,0,0,.492,.107,.111,.026,4);
  oval(hips,SILK,0,0,.517,.069,.079,.032,4);
  loft(hips,HIDE,[[-.58,.175,.135,.17,.554],[-.526,.205,.167,.17,.554],[-.072,.188,.145,.17,.51]],8);
  loft(hips,stitch,[[-.317,.192,.18,.184,.547],[-.136,.204,.166,.185,.531]],8);
  oval(hips,GOLD,.56,-.312,.369,.054,.069,.021,6);
  let prev;
  for(let i=0;i<=8;i++){
    const t=i/8,x=-.39+t*.72,y=.09-1.09*t;
    const z=[.293,.381,.444,.455,.431,.398,.366,.351,.32][i];
    const row=[-.096,-.078,.078,.096].map(d=>{
      const [a,b,c,bind]=waist([x+d,y+.56*d,z+.045]);
      return point(chest,[a,b,c],bind);
    });
    if(prev)for(let j=0;j<3;j++)join(j===1?HIDE:stitch,prev.slice(j,j+2),row.slice(j,j+2),false);
    prev=row;
  }
  // Asymmetric half mantle, rolled scarf with contrasting lower fold.
  for(const [s,side] of sides){
    // Drape from the collar over the shoulder, clear of the sleeve.
    let prev;
    for(const t of [0,.35,.69,.94,1]){
      const row=Array.from({length:11},(_,i)=>{
        const a=Math.PI*i/10;
        const x=s*(.21+.40*t+(.05+.256*t)*Math.sin(a));
        const y=.416-.576*t+.087*Math.sin(a)+.034*s;
        const z=(.392+.087*t)*Math.cos(a);
        return point(chest,[x,y,z],[side+'Arm',[-s*.215,.31,z],.14*t]);
      });
      if(prev)join(t===1?SILK:CAPE,prev,row,false);
      prev=row;
    }
  }
  for(const [y,r,c,lean] of [[.196,.529,CAPE,.18],[.281,.517,SILK,-.2],[.363,.515,CAPE,-.22],[.453,.45,CAPE,.15]]){
    loft(chest,c,[[y-.107,r*.86,r*.85],[y-.035,r,r*.88],[y+.056,r*.99,r*.86],[y+.099,r*.79,r*.69]],14,
      ([x,h,z])=>[x,h+lean*x-.29*z,z+.043]);
  }
  const sun=[.351,.124,.484];
  const center=point(chest,sun),rays=Array.from({length:16},(_,i)=>{
    const r=i%2?.094:.193,a=i*Math.PI/8;
    return point(chest,[sun[0]+r*Math.sin(a),sun[1]+r*Math.cos(a),sun[2]-.022]);
  });
  rays.forEach((p,i)=>tri(GOLD,center,p,rays[(i+1)%16]));
  oval(chest,sole,...sun,.097,.097,.039);
  oval(chest,GOLD,.351,.124,.521,.076,.076,.042);
}

function gaze({oval},id){
  const [iris,space,h,tilt]={
    traveler:['#b36a1f',.166,.076,.12],scout:['#19745a',.175,.089,.18],
    guard:['#226989',.164,.062,.22],mystic:['#684098',.169,.087,.083],
  }[id];
  for(const [s] of sides){
    // Sclera follows the curvature of the cheek. All layers of an eye
    // use the same tangent plane, reflected about the nose.
    const eye=(color,x,y,z,w,r,d,slope=tilt)=>{
      oval(head,color,x,y,z,w,r,d,10,([a,b,c])=>[
        s*(space+a),.292+b+slope*a,.401+c-.438*a-1.44*a*a,
      ]);
    };
    eye(dark,0,.009,.018,.134,h+.017,.014);
    eye('#fff2da',0,-.004,.027,.123,h,.016);
    eye(iris,-.012,0,.039,.071,h*.98,.016);
    eye(dark,-.012,.008,.055,.037,h*.73,.011);
    eye('#fff9de',-.035,.036,.066,.018,.018,.006);
    eye(dark,.006,h+.074,.005,.123,id==='guard'?.03:.019,.016,tilt+.12);
  }
}

function hair({loft,oval},id){
  const scout=id==='scout',mystic=id==='mystic',guard=id==='guard';
  // Irregular hairline: high on the brow, low at the nape.
  loft(head,HAIR,[[.25,.418,.443],[.48,.468,.486],[.662,.444,.452],
    [.813,.343,.369],[.9,.19,.21],[.934,0,0]],18,
    ([x,y,z],i,a)=>[x,y+(.292*Math.cos(a))*(i===0?1:i===1?.43:0),z-.039]);
  const gloss={traveler:'#99542a',scout:'#a95a29',guard:'#51332b',mystic:'#fff2cc'}[id];
  const lock=(rows,color=HAIR)=>loft(head,color,rows.map(([x,y,z,w])=>[y,w,w*.73,z,x]),7);
  for(const [s] of sides){
    for(let k=0;k<4;k++){
      const a=.76+k*.58;
      const u=Math.sin(a)*s,v=Math.cos(a);
      lock([[.23*u,.82,.23*v-.05,.123],[.368*u,.647,.388*v-.061,.142],
        [.416*u,.468,.434*v-.067,.098],[(.443+.026*k)*u,.208-.059*k,.475*v-.048,0]]);
    }
    if(!guard)lock([[s*.257,.708,.185,.132],[s*.346,.522,.242,.103],
      [s*.358,.306,.201,.074],[s*.384,mystic?-.188:.114,.194,0]]);
    if(id==='traveler'||guard){
      for(let j=0;j<3;j++)lock([[s*.09,.79,.225-.137*j,.127],
        [s*.331,.796-.058*j,.205-.169*j,.146],[s*.47,.636-.05*j,.211-.183*j,.083],
        [s*(.552-.021*j),.648-.084*j,.241-.173*j,0]]);
    }
  }
  if(scout||mystic){
    for(const [s] of sides)lock([[.068,.819,.192,.157],[s*.135,.692,.347,.139],
      [s*.297,.536,.349,.093],[s*.488,.468,.238,.054],[s*.567,.532,.186,0]]);
    for(const s of [-1,1])lock([[.038,.816,.288,0],[s*.134,.706,.435,.025],
      [s*.305,.557,.407,.019],[s*.409,.491,.342,0]],gloss);
    oval(head,GOLD,0,.809,-.323,.164,.134,.136);
    if(scout){
      for(let j=-1;j<=1;j++)lock([[0,.773,-.316,.113],[j*.08,.989,-.529,.152],
        [j*.12,.864,-.676,.156],[j*.131,.526,-.739,.123],
        [j*.152,.232,-.921,.097],[.093+j*.19,.085+.16*j,-1.034,0]]);
    }else{
      oval(head,HAIR,0,.851,-.35,.303,.283,.28,12);
      loft(head,GOLD,[[.78,.309,.29,-.35],[.847,.31,.286,-.35]],12);
      oval(head,SILK,0,.562,.453,.068,.101,.038,4);
    }
  }else{
    for(let j=-2;j<=2;j++){
      const x=j*.13;
      lock([[x-.086,.806,.205,.109],[x-.039,.672,.364-.026*j*j,.119],
        [x,.582,.449-.023*j*j,.084],[x+(j>0?.106:-.065),guard?.528:.454+.029*Math.abs(j),.476-.024*j*j,0]]);
      lock([[x-.089,.836,.235,0],[x-.062,.695,.456-.024*j*j,.019],
        [x,.582,.507-.023*j*j,0]],gloss);
    }
    if(guard){
      loft(head,HAIR,[[-.167,0,0,.188],[-.05,.232,.211,.137],[.026,.314,.275,.082],
        [.143,.347,.311,.057]],14,([x,y,z],i,a)=>[x,y-(i===3?.11*Math.max(0,Math.cos(a)):0),z]);
    }
  }
}

// Only arms depend on how the weapon is carried. Share the remaining
// animation buffers between weapons, dyes and alternate outfits.
export function heroModels(library,id,style,carry,bare,uncovered,mail=false,sockets=new Map()){
  const slim=style.body==='feminine'||(style.body!=='masculine'&&(id==='scout'||id==='mystic'));
  const body=slim?'feminine':'masculine',models=[];
  const natural=uncovered&&!['none','hood','long','plaits','bun','curls'].includes(style.hair);
  const open=natural&&!['beard','greatbeard'].includes(style.face);
  const fit=open?'':':fitted';
  const wavy=style.hair==='wavy'||(natural&&!slim&&id==='traveler');
  const data=adaptWardrobe(library.heroSurfaces?.[body],library.anatomy?.[body],sockets,wavy);
  const alternate=slim!==(id==='scout'||id==='mystic')?':'+body:'';
  function add(key,build,rig=library.rig){
    const name='hero-d:'+key;
    if(!library.get(name)){
      const layer=key.split(':')[0];
      const use=data&&(data.version===2||!(layer==='hair'&&(id==='guard'||id==='mystic')));
      const pattern=layer==='arms'&&style.sleeves==='short'?'rolled':
        layer==='shirt'&&style.shirtCut==='tucked'?'tucked':
        layer==='pants'&&style.boots==='low'?'longPants':
        layer==='boots'&&style.boots==='low'?'lowBoots':layer;
      const cut=use&&data.eye?garmentVariant(data.layers[pattern],layer,style):null;
      const source=cut?{...data,layers:{[layer]:cut}}:data;
      library.models.set(name,use?bindHero(source,layer,rig,open,id,mail&&(layer==='shirt'||layer==='body')):sculpt(rig,build,open));
    }
    models.push(name);
  }
  const modular=!!data?.eye;
  const colors=['pine','wine'].includes(style.shirt)?':'+style.shirt:'';
  const armKey=(carry?.model||'human')+(slim?':feminine':'');
  add('body:'+body+(modular?'':fit)+(mail&&!modular&&data?.version===2?':mail':''),s=>anatomy(s,slim));
  add('arms:'+armKey+(modular?colors+(style.sleeves==='short'?':rolled':''):''),arms,carry?.rig);
  // The modular face has a fixed bind pose, even under a hood.
  add('eyes:'+id+(modular?'':fit)+alternate,s=>gaze(s,id));
  if(modular){
    add('shirt:'+body+colors+(mail?':mail':'')+(style.shirtCut==='tucked'?':tucked':''));
    const fabric=['dark','umber'].includes(style.pants)?':'+style.pants:'';
    add('pants:'+body+fabric+(style.boots==='low'?':long':'')+(style.legCut==='loose'?':loose':''));
    add('boots:'+body+(style.boots==='low'?':low':''));
    tailoring(library,models,body,style,carry,mail);
    add((style.sleeves==='short'?'forearms:':'cuffs:')+armKey+(style.sleeves==='short'?'':colors),null,carry?.rig);
    add((style.gloves==='none'?'hands:':'gloves:')+armKey,null,carry?.rig);
    if(sockets.has('skirt'))add('skirt:'+body);
  }
  if(bare&&(!modular||sockets.has('coat')))add('coat:'+body,s=>coat(s,slim));
  for(const slot of ['belt','pouch'])if(data?.layers[slot]){
    const key='hero-slot:'+slot+':'+body;
    if(!library.get(key)){
      const item=bindHero(data,slot,library.rig,false,id);
      const pelvis=library.rig.bones.Hips;
      const origins=Array.from({length:library.rig.frames},(_,f)=>pelvis.slice(f*9,f*9+3));
      item.grips=[{place:'hips',start:0,end:item.meta.vertices,origins}];
      library.models.set(key,item);
    }
    models.push(key);
  }
  if(natural)add('hair:'+id+fit+alternate+(style.hair==='wavy'?':wavy':''),s=>hair(s,id));
  return models;
}

export function mantle(library,bodyName,variant){
  const body=library.get(bodyName)?.meta.body;
  const data=library.heroSurfaces?.[body];
  if(!data)return 'cape-'+variant;
  const key='cape-blender-'+variant+'-'+body;
  if(!library.get(key)){
    const model=bindHero(data,'cape',library.rig,false);
    const factor={original:1,scout:.76,guard:.93,mystic:1.14}[variant];
    const {meta,positions}=model;
    for(let j=1;j<positions.length;j+=3){
      const y=positions[j]*meta.quantum;
      positions[j]=Math.round((y+Math.min(0,y-3.69)*(factor-1))/meta.quantum);
    }
    meta.min[1]=3.69+(meta.min[1]-3.69)*factor;
    library.models.set(key,model);
  }
  return key;
}
