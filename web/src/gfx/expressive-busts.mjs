// Dialogue LOD. The field rig supplies dyes and identity, while the face is
// built at the resolution of the conversation camera. Local +Z faces the reader.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const {CLOTH,METAL,EMISSIVE,FOLIAGE}=CLS;
const gold=[224,161,63],ivory=[246,216,164],ink=[39,23,36],bronze=[124,65,33];
const mul=(c,f)=>c.map(v=>Math.min(255,Math.round(v*f)));
const mix=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f));
const tau=2*Math.PI;
const profiles={
  mira:{width:.495,jaw:.57,shoulder:1.03,eye:[82,151,183],hair:[183,182,218],costume:'watch',cut:'waves',nose:.063,pose:[.266,-.064,-.18]},
  orren:{width:.573,jaw:.94,shoulder:1.33,eye:[72,146,157],hair:[144,55,26],costume:'forge',cut:'mane',nose:.15},
  lys:{width:.476,jaw:.527,shoulder:.949,eye:[85,169,102],hair:[150,70,41],costume:'leaf',cut:'bob',nose:.056,pose:[-.222,.092,.245]},
  'in-village-tisserands-keeper':{width:.502,jaw:.604,shoulder:1,eye:[202,119,52],hair:[79,38,73],costume:'loom',cut:'high',nose:.068,pose:[.32,.052,-.256]},
  bard:{width:.495,jaw:.81,shoulder:1.079,eye:[66,125,108],hair:[184,110,45],costume:'song',cut:'locks',nose:.109},
  alban:{width:.534,jaw:.84,shoulder:1.14,eye:[85,116,155],hair:[201,202,209],costume:'watch',cut:'mane',nose:.134},
};
const hash=id=>Array.from(id).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export function buildOf(id){
  const p=profiles[id];
  if(p)return p.shoulder;
  if(/-(cloches|moulin|refuge|halles)-keeper$/.test(id))return 1.19;
  if(/-(fours|cierges|arpenteurs|verger)-keeper$/.test(id))return .99;
  return .985+(hash(id)%11)*.017;
}
// Shoulder, waist, hips. Applied to the posed body and the clothing together
// so that the face and feet retain their original dimensions and positions.
const cuts={
  mira:[1.01,.96,1.11],lys:[.94,.89,1.13],orren:[1.29,1.16,1.05],
  bard:[1.08,.96,1.01],alban:[1.12,1.02,1.04],
  'in-village-tisserands-keeper':[.978,.94,1.155],
  'in-village-fours-keeper':[1.024,1.04,1.17],
  'in-village-cloches-keeper':[1.25,1.09,1.034],
};
export function proportions(id){
  if(Object.hasOwn(cuts,id))return cuts[id];
  const w=buildOf(id),n=hash(id);
  return [w,.91+((n>>>6)%17)*.012,.97+((n>>>13)%12)*.014];
}
export function moodOf(line,explicit){
  if(['anger','joy','worry','sadness','calm'].includes(explicit))return explicit;
  const t=line.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/furieu|en colere|assez !|hors de ma vue|traitre|je te hais|maudit|insolent|rage\b|va-t-en/.test(t))return 'anger';
  if(/me manque|pleure|larmes|deuil|chagrin|tristesse|triste|regrette|est mort|plus jamais|adieu/.test(t))return 'sadness';
  if(/danger|peur|inquie|s['’]allongent|menace|a l['’]aide|tremble|attention|au secours|se meurt/.test(t))return 'worry';
  if(/merci|grace a|bravo|heureu|rire|sourit|joie|bienvenue|magnifique|felicitation|formidable/.test(t))return 'joy';
  return 'calm';
}
export function speechTrack(lines,emotion){
  const frames=[];
  let end=0;
  const say=(shape,duration,mood)=>{end+=duration;frames.push({shape,duration,end,mood})};
  const text=lines.filter(l=>typeof l==='string'&&!/^(Conseil|Acheter|Pour utiliser|Appuyez|Astuce)\b/i.test(l));
  const quoted=text.join(' ').match(/"[^"]+"/g);
  const words=(quoted||text).join(' ').slice(0,460);
  const base=moodOf(words,emotion);
  for(const sentence of words.match(/[^.!?]+[.!?]*/g)||[]){
    const feeling=moodOf(sentence,emotion);
    const mood=feeling==='calm'?base:feeling;
    for(const word of sentence.toLowerCase().match(/[a-zà-ÿœ]+|[.,!?;:]/g)||[]){
      if(/^[.,!?;:]/.test(word)){say('closed',/[,;:]/.test(word)?.21:.38,mood);continue}
      for(const sound of word.match(/eau|ou|oi|au|eu|ai|[aeiouyàâéèêëôùûœ]+|[mbp]+/g)||['e']){
        say(/^[mbp]/.test(sound)?'closed':/^(eau|au|ou|oi|o|u|ô|eu)/.test(sound)?'round':/^[aàâ]/.test(sound)?'open':'soft',.102,mood);
      }
      say('closed',.061,mood);
    }
  }
  return {frames,end,base};
}
export function performanceAt(track,t,motion){
  const now=motion?t:0;
  const f=motion&&now<track.end?track.frames.find(p=>p.end>now):null;
  return {mood:f?.mood||track.base,mouth:f?.shape||'closed',
    blink:motion&&((now+1.56)%4.39<.145||(now+5.3)%7.21<.118),
    breath:.016*Math.sin(now*2.21),nod:motion?.022*Math.sin(now*2.73)+(f?.shape==='open'?.019:0):0};
}
export function portraitOf(id,palette,lines,emotion,extras=[]){
  const seed=hash(id);
  const notice=id==='orren'&&lines.some(line=>/bourse est trop légère|rejoint votre sac|possédez déjà cet équipement/i.test(line));
  const dye=(i,fallback)=>palette?.[4*i+3]?Array.from(palette.slice(i*4,i*4+3),n=>Math.round(n*255)):fallback;
  const has=k=>extras.includes('extra:'+k)||extras.includes('extra:town:'+k);
  const cut=has('plaits')?'plaits':has('long')?'waves':has('bun')?'knot':has('greatbeard')?'mane':'locks';
  return {id,skin:dye(0,[204,143,105]),hair:dye(1,[77,42,35]),coat:dye(5,[63,94,112]),lining:dye(6,ivory),
    shoulder:buildOf(id),width:.468+(seed%9)*.012,jaw:.61+((seed>>>5)%9)*.036,nose:.08+((seed>>>12)%6)*.012,
    cut,eye:[[59,120,112],[96,124,72],[117,67,38],[67,98,147]][seed%4],
    ...(['lys','mira','orren'].includes(id)?{dialogue:{lines,emotion,notice}}:{}),
    costume:has('atelier-smith')?'forge':has('atelier-weaver')?'loom':has('atelier-orchard')?'leaf':'traveller',
    hat:has('atelier-baker')?'chef':has('straw')||has('atelier-orchard')?'straw':has('hat')||has('atelier-scribe')?'cap':null,
    beard:has('greatbeard')||has('beard'),...profiles[id],track:speechTrack(lines,emotion)};
}

// Elliptical horizontal sections, gently flattened at the cheeks.
function loft(g,rows,color,n=24,pleat=0){
  const point=([y,w,d,z],i)=>{
    const a=i*tau/n,fold=1+pleat*Math.cos(a*8);
    return [Math.sin(a)*w*fold,y,z+Math.cos(a)*d*fold];
  };
  for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
    const a=rows[k-1],b=rows[k];
    g.quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),mul(color,.92+.087*Math.cos((i+.5)*tau/n)+.021*Math.sin(k)),CLOTH);
  }
}
function gem(g,x,y,z,w,h,d,c,tag=CLOTH){
  const point=(i,j)=>[x+w*Math.sin(i*tau/12)*Math.cos(j*tau/12),y+h*Math.sin(j*tau/12),z+d*Math.cos(i*tau/12)*Math.cos(j*tau/12)];
  for(let j=-3;j<3;j++)for(let i=0;i<12;i++){
    const a=point(i,j),b=point(i+1,j),u=point(i+1,j+1),v=point(i,j+1);
    const tone=mul(c,1+j*.048);
    if(j>-3)g.tri(a,b,u,tone,tag);
    if(j<2)g.tri(a,u,v,tone,tag);
  }
}
// Swept and tapered locks, collar welts, lips and filigree.
function curve(g,nodes,c,tag=CLOTH){
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];
    g.limb(a.slice(0,3),b.slice(0,3),a[3],b[3],c,tag,7);
  }
}
function head(g,p){
  const w=p.width,b=w*p.jaw,c=p.skin;
  loft(g,[[-.584,.01,.02,.17],[-.54,b*(p.pose?.49:.63),.216,.172],[-.438,b,.31,.111],
    [-.263,w*(p.pose?.846:.892),.384,.083],[-.09,w,.435,.054],[.112,w*.976,.445,.034],
    [.315,w*.993,.456,.016],[.55,w*.944,.432,-.009],[.723,w*.65,.332,-.046],[.807,.04,.067,-.056]],c);
  for(const s of [-1,1]){
    gem(g,s*w,-.055,0,.111,.196,.077,c);
    gem(g,s*(w+.028),-.042,.062,.046,.109,.032,mix(c,[121,48,35],.43));
    if(p.costume!=='forge'){
      gem(g,s*(w+.014),-.218,.072,.051,.057,.055,gold,METAL);
      gem(g,s*(w+.014),-.309,.072,.046,.086,.042,p.eye,EMISSIVE);
    }
    for(let i=0;i<(p.id==='lys'?6:2);i++){
      const x=.20+i%3*.041;
      gem(g,s*x,-.113-.031*(i%2)-.029*Math.floor(i/3),.057+.438*Math.sqrt(1-(x/w)**2),.012,.011,.012,mul(c,.64));
    }
  }
  const n=p.nose;
  loft(g,[[-.22,.018,.038,.451],[-.188,n,.066,.47],[-.139,n*.72,.109,.468],[.015,.042,.052,.455],[.135,.023,.033,.43]],mul(c,.98),12);
  if(!p.pose)for(const s of [-1,1])gem(g,s*n*.57,-.192,.519,.022,.011,.015,mul(c,.48));
  if(p.beard||p.id==='orren'){
    for(let i=-4;i<=4;i++){
      const x=i*.099,h=Math.abs(i)/4,z=.374-.15*h*h;
      curve(g,[[x,-.526+.31*h,z,.098],[x*.88,-.619+h*.17,z+.061,.111],[x*.67,-.868+h*.27,z+.12,.018]],mul(p.hair,.76+.185*(i%2)));
    }
    for(const s of [-1,1])curve(g,[[s*.026,-.226,.504,.035],[s*.176,-.249,.491,.044],[s*.315,-.303,.421,.033],[s*.375,-.255,.38,.009]],mul(p.hair,1.1));
  }
}
// A swept, tapered ribbon with two planes of colour and a short reflected
// highlight. Keep the edges continuous even at the turn of a long lock.
function lock(g,points,width,col,shine=true){
  const [a,b,c,d]=points;
  const row=t=>{
    const u=1-t;
    const center=a.map((v,i)=>v*u*u*u+3*b[i]*u*u*t+3*c[i]*t*t*u+d[i]*t*t*t);
    const [dx,dy]=a.map((v,i)=>u*u*(b[i]-v)+2*u*t*(c[i]-b[i])+t*t*(d[i]-c[i]));
    const r=width*(.46+.74*Math.sin(2.96*t))*(1-t**3.5),norm=Math.hypot(dx,dy)||1;
    return [-1,-.29,.18,1].map(k=>[center[0]-dy/norm*k*r,center[1]+dx/norm*k*r,center[2]+r*.41*(1-k*k)]);
  };
  let last=row(0);
  for(let j=1;j<=14;j++){
    const current=row(j/14);
    for(let k=0;k<3;k++){
      let tone=mul(col,[.72,1.09,.93][k]);
      if(shine && (j===5||j===6&&k===1))tone=mix(tone,[241,207,234],.29);
      g.quad(last[k],last[k+1],current[k+1],current[k],tone,CLOTH);
    }
    last=current;
  }
}
function sweptHair(g,p,loose){
  const c=p.hair,w=p.width,bob=p.cut==='bob',high=p.cut==='high';
  if(loose){
    if(high){
      for(let i=0;i<5;i++){
        const k=i/4;
        lock(g,[[.22,.76,-.36],[1.42-k*.54,1.27,-.52],[.61+k*.12,-.38,-.59],[1.19-k*.11,-.59-k*.5,-.25]],.156,mul(c,.67+.1*i));
      }
    }
    for(const s of [-1,1]){
      const end=bob?-.624:high?-.425:-1.17;
      if(!high)for(let j=0;j<4;j++){
        const x=s*(w+j*.058);
        lock(g,[[s*.16,.71,-.3],[x*1.26,.62,-.25],[x*.83,end*.81,-.19],[x*(bob?.71:1.28),end+j*.064,.036]],.168,mul(c,.54+j*.109));
      }
      lock(g,[[s*.32,.56,.25],[s*.626,.236,.303],[s*.38,-.317,.417],[s*(high?.35:bob?.31:.569),high?-.46:bob?-.585:-.932,.484]],high?.062:.091,c);
      lock(g,[[s*.449,.439,.214],[s*.645,.11,.33],[s*.439,-.346,.384],[s*.573,bob?-.52:-.723,.405]],.034,mul(c,1.17),false);
    }
    return;
  }
  gem(g,0,.365,-.162,w+.116,.532,.533,c);
  if(high){
    gem(g,.208,.788,-.31,.29,.237,.266,mul(c,.8));
    curve(g,[[.108,.797,-.055,.047],[.321,.836,-.035,.052],[.541,.704,-.08,.044]],gold,METAL);
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const k=i/3;
    lock(g,[[s*.025,.832,.051],[s*(.276+.28*k),.813,.418-.19*k],
      [s*(.369+.23*k),.56,.371-k*.17],[s*(.446+.121*k),.057-.15*k,.152]],.115,mul(c,.99-.072*i));
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.127,part=bob?-.154:high?.108:.054;
    const end=high?.284+.046*Math.sin(i*4):bob?.25+.38*(1-Math.abs(x)*2.16):.309+.113*Math.cos(i*1.75);
    lock(g,[[part,.822,.146],[x*.73+part,.753,.45],[x*.84,.553,.52],[x,end,.487-.9*x*x]],.094,mul(c,.82+.038*i));
  }
  if(bob){
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=s*(.382+j*.055),y=.392+j*.067,z=.348-j*.043;
      lock(g,[[x,y,z],[x+s*.137,y+.15,z],[x+s*.186,y+.151,z],[x+s*.229,y+.193,z]],.054,[91,146,76],false);
      for(let i=0;i<5;i++)gem(g,x+.054*Math.sin(i*tau/5),y+.054*Math.cos(i*tau/5),z+.042,.046,.045,.032,j===1?[247,131,97]:ivory);
      gem(g,x,y,z+.071,.035,.035,.031,gold,EMISSIVE);
    }
  }else if(!high){
    for(const s of [-1,1])curve(g,[[0,.438,.586,.014],[s*.313,.551,.483,.017],[s*.508,.598,.249,.014]],gold,METAL);
    gem(g,0,.443,.603,.073,.113,.039,gold,METAL);
    gem(g,0,.44,.637,.045,.074,.024,p.eye,EMISSIVE);
  }
}
function hair(g,p){
  if(p.pose)return sweptHair(g,p,false);
  const c=p.hair,w=p.width,short=p.cut==='mane'||p.cut==='locks';
  gem(g,0,.387,-.166,w+.094,.51,.512,c);
  for(const s of [-1,1]){
    const x=w*s;
    if(!short){
      for(let j=0;j<4;j++){
        const u=x*(.65+.135*j),z=-.35+.097*j;
        curve(g,[[u*.68,.65,z,.212],[u,.174,z,.181],[u*1.063,-.376,z+.049,.181],[u*1.25,-.769,z+.165,.147],[u*1.39,-1.12,z+.224,.014]],mul(c,.63+j*.071));
      }
    }
    curve(g,[[s*.035,.791,.07,.135],[x*.56,.68,.254,.204],[x*.916,.436,.191,.146],[x,.067,.15,.086],[x*.918,-.114,.168,.009]],c);
    if(p.cut==='waves'||p.cut==='plaits'||p.cut==='knot'){
      for(let i=0;i<7;i++){
        const u=x*(1+.083*Math.sin(i*1.45)),y=.062-i*.147,z=.195+i*.046;
        if(p.cut==='waves'){
          curve(g,[[u,y,z,.086],[x*(1+.083*Math.sin((i+1)*1.45)),y-.152,z+.047,i===6?.009:.087]],mul(c,1.06));
        }else gem(g,u,y,z,.099-i*.004,.129,.094,mul(c,i%2?.86:1.09));
      }
      gem(g,x,-.856,.499,.093,.061,.092,gold,METAL);
    }
  }
  // A side part, with the fringe curling away from the eyes.
  for(let i=0;i<6;i++){
    const k=i/5;
    curve(g,[[.16,.762,.19,.079],[-.025,.688+.105*k,.354,.112],
      [-.236,.529+.19*k,.404-.102*k,.091],[-w*.84,.245+.29*k,.323,.009]],mul(c,.81+.055*i));
  }
  if(short) for(let i=-3;i<=3;i++) curve(g,[[i*.114,.564,.212,.128],[i*.122+.061,.757,.091,.137],[i*.118+.19,.969-.056*Math.abs(i),-.168,.008]],mul(c,1+.049*i));
  if(p.cut==='waves')for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(w+.047*i);
      curve(g,[[x*.83,.54,.317,.04],[x,.19,.288,.037],[x*1.09,-.179,.375,.042],
        [x*.946,-.441,.427,.037],[x*1.17,-.74,.458,.026],[x*1.04,-.964,.46,.004]],mul(c,.68+.14*i));
    }
  }
  if(p.cut==='knot'){
    gem(g,.099,.825,-.146,.303,.224,.296,c);
    curve(g,[[-.23,.817,.035,.027],[.091,.873,.173,.03],[.431,.799,.072,.024]],gold,METAL);
  }
  if(p.costume==='forge'){
    for(const s of [-1,1]){
      gem(g,s*.252,.538,.364,.212,.192,.079,bronze,METAL);
      gem(g,s*.252,.542,.41,.179,.155,.066,gold,METAL);
      gem(g,s*.252,.542,.438,.149,.134,.061,[27,81,99]);
      gem(g,s*.252-.05,.592,.495,.043,.027,.012,[173,233,237],EMISSIVE);
    }
    g.box(0,.548,.436,.19,.052,.08,gold,METAL);
  }else if(p.costume==='leaf'){
    for(let i=-3;i<=3;i++){
      const x=i*.142,y=.48+.44*x*x,z=.48-.63*x*x;
      curve(g,[[x,y,z,.042],[x+.114,y+.08,z-.012,.065],[x+.17,y+.17,z-.061,.002]],i%2?[75,126,63]:[145,177,66],FOLIAGE);
      if(i%2){
        for(let j=0;j<5;j++)gem(g,x+.072*Math.cos(j*tau/5),y+.072*Math.sin(j*tau/5),z+.09,.054,.056,.044,j%2?ivory:[251,134,82]);
        gem(g,x,y,z+.123,.047,.05,.027,gold,EMISSIVE);
      }
    }
  }else{
    const band=p.costume==='loom'?p.lining:gold;
    for(const s of [-1,1])curve(g,[[0,.456,.505,.025],[s*.288,.504,.474,.023],[s*.5,.543,.221,.019]],band,METAL);
    gem(g,0,.462,.51,.081,.116,.037,gold,METAL);
    gem(g,0,.462,.54,.046,.077,.032,p.eye,EMISSIVE);
  }
  if(p.hat){
    const straw=p.hat==='straw',hue=straw?gold:p.hat==='chef'?ivory:p.coat;
    gem(g,0,.755,-.017,.64,.304,.599,hue);
    gem(g,0,.59,0,straw?.879:.639,.076,.646,hue);
  }
}
function torso(g,p){
  const a=p.shoulder,c=p.coat,trim=p.costume==='watch'?[170,130,194]:p.lining;
  loft(g,[[-1.69,a*.98,.49,0],[-1.33,a,.48,0],[-1.023,a*.89,.42,0],[-.82,a*.68,.363,0],[-.677,.348,.262,0]],c,32,.057);
  loft(g,[[-.929,.368,.281,.037],[-.68,.237,.224,.056],[-.356,.215,.171,.06]],mul(p.skin,.81));
  const forge=p.costume==='forge';
  for(const s of [-1,1]){
    const seam=(d,y,r)=>curve(g,[[s*.29,y,-.034,r],[s*.56*a,y-.146,.27,r],[s*.34*a,y-.32,.471,r*.9],[0,y-.427,.54,r*.81]],d);
    if(forge){
      curve(g,[[s*.28,-.644,.024,.156],[s*.564,-.801,.19,.183],[s*.304,-1.19,.491,.141]],bronze);
      for(let j=0;j<3;j++)gem(g,s*(.547-j*.088),-.91-j*.106,.478+j*.071,.033,.033,.024,gold,METAL);
    }else if(p.costume==='loom'){
      for(let j=0;j<4;j++)curve(g,[[s*.266,-.648-j*.057,.076,.055],[s*.43,-.779-j*.074,.342,.077],
        [-s*.364,-1.117-j*.074,.53+j*.01,.073]],j%2?mul(c,1.34):[193,65,40]);
    }else{
      seam(trim,-.613,.126);seam(mul(c,1.18),-.743,.093);seam(gold,-.831,.023);
    }
    if(p.costume==='leaf')for(let i=0;i<5;i++){
      const x=s*(.268+i*.106),y=-1.08+i*.045;
      curve(g,[[x,y,.525,.018],[x+.061*s,y-.094,.546,.074],[x+.085*s,y-.263,.556,.003]],i%2?[52,122,72]:[121,166,89],FOLIAGE);
    }
    if(forge){
      gem(g,s*.921,-1.17,0,.45,.308,.476,[71,95,111],METAL);
      for(let i=0;i<4;i++)gem(g,s*(.714+.13*i),-1.14,.427,.044,.044,.043,gold,METAL);
      curve(g,[[s*.566,-.87,.42,.087],[s*.422,-1.39,.535,.104]],bronze);
    }
    if(p.costume==='loom')for(let i=0;i<6;i++)curve(g,[[s*(.41+i*.071),-1.071,.431,.026],[s*(.5+i*.084),-1.53,.51,.024]],i%2?gold:[190,61,45]);
  }
  if(forge){
    g.box(0,-1.32,.524,1.06,.47,.098,[100,49,30],CLOTH);
    g.box(0,-1.105,.58,1.07,.053,.064,[182,107,47],CLOTH);
  }else if(p.costume==='leaf'){
    for(let i=0;i<6;i++)gem(g,.094*Math.cos(i*tau/6),-1.089+.093*Math.sin(i*tau/6),.574,.067,.069,.05,ivory);
    gem(g,0,-1.089,.626,.071,.071,.038,gold,METAL);
  }else if(p.costume!=='loom'){
    gem(g,0,-1.093,.584,.162,.181,.06,gold,METAL);
    gem(g,0,-1.09,.632,.103,.124,.047,p.eye,EMISSIVE);
  }
}

function almondEyes(g,p,mood,blink){
  const anger=mood==='anger',joy=mood==='joy',sad=mood==='sadness',worry=mood==='worry';
  const h=blink?.002:(anger?.042:joy?.036:worry?.089:sad?.054:.061)*(p.cut==='bob'?1.13:1);
  const tilt=anger?.078:sad?-.029:p.cut==='high'?.059:.042;
  for(const s of [-1,1]){
    const mid=s*p.width*.433,base=.016;
    const pt=(u,k,depth=0)=>{
      const x=mid+s*u*.152,z=.062+.447*Math.sqrt(1-(x/p.width)**2);
      return [x,base+tilt*u+(1-u*u)*(k*h+(joy?.032:.004)),z+depth];
    };
    for(let i=0;i<16;i++){
      const a=i/8-1,b=a+.125;
      g.quad(pt(a,1),pt(b,1),pt(b,-.81),pt(a,-.81),[251,224,206],CLOTH);
      g.limb(pt(a,1,.018),pt(b,1,.018),.012+.011*i/16,.013+.011*i/16,ink,CLOTH,6);
      if(!blink&&i>=10)g.limb(pt(a,-.81,.011),pt(b,-.81,.011),.007,.009,mul(ink,1.62),CLOTH,5);
    }
    const tail=pt(1,1,.023);
    curve(g,[pt(.64,1,.021).concat(.018),tail.concat(.022),[tail[0]+s*.056,tail[1]+.064,tail[2]-.016,.001]],ink);
    if(!blink){
      const [x,y,z]=pt(-.054,.026,.019),r=h*.91;
      gem(g,x,y,z,.067,r,.026,ink);
      gem(g,x,y-.006,z+.019,.053,r*.83,.02,p.eye);
      gem(g,x,y+.006,z+.033,.026,r*.72,.015,ink);
      gem(g,x-.015,y+.018,z+.052,.015,.014,.009,[255,245,213],EMISSIVE);
      gem(g,x+.024,y-.028,z+.041,.011,.009,.006,mul(p.eye,1.45),EMISSIVE);
    }
    const up=anger?-.067:sad||worry?.067:0;
    curve(g,[[s*.093,.171+up,.486,.014],[s*.237,.211+(worry?.037:0),.444,.021],[s*.374,.19+(sad?-.069:anger?.056:0),.338,.004]],mul(p.hair,.47));
  }
}
function eyes(g,p,mood,blink){
  if(p.pose)return almondEyes(g,p,mood,blink);
  const angry=mood==='anger',sad=mood==='sadness',afraid=mood==='worry',happy=mood==='joy';
  const w=p.width,gap=w*.405,open=blink?.004:(afraid?.109:angry?.058:happy?.063:.084)*(p.costume==='forge'?.77:p.id==='lys'?1.09:1);
  for(const s of [-1,1]){
    const x=gap*s,z=.467,tilt=angry?.066:sad?-.04:p.id==='lys'?.039:p.costume==='forge'?.003:.018;
    const edge=(t,sign)=>{
      const u=gap+t*.143,y=.058+tilt*t+sign*open*(1-t*t)+(happy?.026*(1-t*t):0);
      return [s*u,y,z+.032-.126*t*t*.4-.064*t];
    };
    for(let i=0;i<12;i++){
      const t=i/6-1,u=t+1/6;
      g.quad(edge(t,1),edge(u,1),edge(u,-1),edge(t,-1),[247,219,183],CLOTH);
      g.limb(edge(t,1),edge(u,1),.016,.017,ink,CLOTH,5);
    }
    if(!blink){
      const h=open*(happy?.86:.934),y=.067+(happy?.021:0);
      gem(g,x-.017,y,.511,.074,h,.027,ink);
      gem(g,x-.017,y,.534,.055,h*.86,.02,p.eye);
      gem(g,x-.017,y+.007,.547,.032,h*.67,.019,ink);
      gem(g,x-.037,y+h*.41,.569,.019,.019,.011,[255,246,203],EMISSIVE);
    }
    const lift=afraid?.046:angry?-.028:0;
    curve(g,[[s*.082,.213+lift+(angry?-.062:sad||afraid?.065:0),.479,.022],
      [s*.221,.254+lift,.447,p.costume==='forge'?.047:.029],
      [s*.365,.221+lift+(angry?.064:sad?-.072:0),.343,.006]],mul(p.hair,.49));
    if(happy)gem(g,s*.286,-.104,.416,.079,.03,.014,mix(p.skin,[233,80,65],.42));
  }
}
function lips(g,p,mood,shape){
  const width=(shape==='round'?.082:mood==='joy'?.19:.147);
  const lift=({joy:.087,sadness:-.046,anger:-.03,worry:-.021,calm:.012})[mood];
  const gap=({closed:mood==='joy'?.023:.005,round:.064,open:.078,soft:.034})[shape];
  const lip=mix(p.skin,[118,22,34],.723);
  const point=(t,sign)=>[t*width,-.327+lift*t*t+sign*gap*(1-t*t),(p.beard?.522:.478)-.029*t*t];
  for(let i=0;i<12;i++){
    const a=i/6-1,b=a+1/6;
    g.quad(point(a,1),point(b,1),point(b,-1),point(a,-1),[71,27,35],CLOTH);
    for(const s of [-1,1])g.limb(point(a,s),point(b,s),.012,.013,s===1?lip:mix(lip,p.skin,.4),CLOTH,5);
  }
  if(shape==='open')gem(g,0,-.276,p.beard?.528:.482,.091,.014,.009,ivory);
  else if(mood==='joy' && shape==='closed')gem(g,0,-.319,p.beard?.53:.486,.108,.013,.012,ivory);
}
// Blend adjacent phonemes, including the closing pause, rather than cutting
// between poses. Gaze and lids have different rates from the breathing cycle.
function facePerformance(track,t,motion){
  if(!motion)return {gap:0,round:0,blink:0,x:0,y:0};
  let gap=0,round=0;
  for(const f of track.frames){
    if(f.end<t-.04)continue;
    const start=f.end-f.duration;
    if(start>t+.04)break;
    const weight=Math.max(0,Math.min(t+.04,f.end)-Math.max(t-.04,start))/.08;
    gap+=weight*({closed:0,soft:.32,round:.64,open:1})[f.shape];
    if(f.shape==='round')round+=weight;
  }
  const phase=(t+1.49)%4.17;
  const blink=phase<.215?Math.sin(Math.PI*.5*(phase<.074?phase/.074:(.215-phase)/.141))**2:0;
  return {gap,round,blink,x:.008*Math.tanh(3*Math.sin(t*1.65))+.003*Math.sin(t*3.8),y:.004*Math.sin(t*2.4)};
}
export function portraitActors(lib,p,t,motion){
  const f=performanceAt(p.track,t,motion),actors=[];
  const yaw=(p.pose?.[0]??.109)+(motion?.044*Math.sin(t*1.19):0),pitch=f.nod+(f.mood==='sadness'?.072:0);
  const c=Math.cos(pitch),s=Math.sin(pitch);
  const model=p.id+'-head',bust=lib.models.get(model);
  if(bust?.morphs){
    const [smile,brow]=({calm:[0,0],joy:[1,.1],anger:[-.55,1],sadness:[-1,-.65],worry:[-.32,-1]})[f.mood]||[0,0];
    const {gap,round,blink,x,y}=facePerformance(p.track,t,motion);
    // A brief lift on stressed vowels. Taper it at the end of the line;
    // paused dialogue and non-sculpted busts keep the base expression.
    const live=motion&&bust.meta.sculpted&&t<p.track.end;
    const accent=live?gap*(1-blink)*(.5+.5*Math.sin(5.7*t+(p.id==='lys'?.4:1.6))):0;
    const lift=accent*(f.mood==='anger'?.09:-.14);
    const warmth=accent*(f.mood==='joy'?-.07:f.mood==='calm'?.085:0);
    return [{model,id:2001,x:p.id==='lys'?.074:-.06,y:2+f.breath,z:0,yaw:yaw*.52,cls:9,glow:.96,
      mouthCenter:bust.meta.mouth,layered:!!bust.meta.layers,oralGeometry:!!bust.meta.oralGeometry,
      scale:1,turn:[1,0,0,0,c,s,0,-s,c],radius:4,clip:'idle',clipTime:0,
      face:[gap,smile+warmth,brow+lift,blink],gaze:[x,y,round,f.mood==='worry'?1:f.mood==='sadness'?.46:0],
      hair:motion?.028*Math.sin(t*2.21-.55):0}];
  }
  const add=(part,build,body=false)=>{
    const model='conversation:'+p.id+':'+part;
    if(!lib.models.has(model))lib.models.set(model,sculpture(build));
    const roll=(p.pose?.[1]||0)+(motion&&part==='locks'?.036*Math.sin(t*2.27):0);
    const u=Math.cos(roll),v=Math.sin(roll);
    actors.push({model,id:2001,x:0,y:2+f.breath*(body?.61:1),z:0,yaw:body?(p.pose?.[2]??.19):yaw,
      scale:1,turn:body?undefined:[u,v,0,-v*c,u*c,s,v*s,-u*s,c],radius:4,clip:'idle',clipTime:0});
  };
  add('coat',g=>torso(g,p),true);
  add('head',g=>head(g,p));
  add('hair',g=>hair(g,p));
  if(p.pose)add('locks',g=>sweptHair(g,p,true));
  add('gaze:'+f.mood+':'+Number(f.blink),g=>eyes(g,p,f.mood,f.blink));
  add('lips:'+f.mood+':'+f.mouth,g=>lips(g,p,f.mood,f.mouth));
  return actors;
}
