// Original scenery for Valombre. Bake rigid groups once, animate only the
// joints. The animals face +Z, with the origin of each limb at its hinge.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const TAU=2*Math.PI, fur=CLS.CLOTH, bark=CLS.WOOD;
const brown=[177,91,41], fawn=[216,136,61], milk=[254,231,167], dark=[47,30,26];
const blue=[41,128,195], gold=[255,172,38], jade=[78,175,75];
const shade=(c,t)=>c.map(v=>Math.min(255,Math.round(v*t)));
function oval(g,[x,y,z],[w,h,d],c,tag=fur,n=8) {
  const ring=(i,j)=>{
    const a=i*TAU/n,b=(j-2)*Math.PI/4;
    return [x+w*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),z+d*Math.cos(b)*Math.sin(a)];
  };
  for(let i=0;i<n;i++) for(let j=0;j<4;j++) {
    const k=shade(c,.68+.145*j);
    if(j===0) g.tri([x,y-h,z],ring(i,1),ring(i+1,1),k,tag);
    else if(j===3) g.tri(ring(i,3),ring(i+1,3),[x,y+h,z],k,tag);
    else g.quad(ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),k,tag);
  }
}
function eye(g,p,r) {
  oval(g,p,[r,r,r],dark,fur,5);
  oval(g,[p[0]*1.063,p[1]+r*.39,p[2]+r*.43],[r*.41,r*.41,r*.42],milk,CLS.EMISSIVE,4);
}
function stag(g) {
  oval(g,[0,0,0],[.26,.32,.68],brown);
  oval(g,[0,-.146,.09],[.207,.196,.51],milk);
  oval(g,[0,.043,.3],[.267,.325,.321],fawn);
  oval(g,[0,.062,-.39],[.265,.328,.34],brown);
  oval(g,[0,.126,-.658],[.109,.14,.115],milk);
  for(const s of [-1,1]) for(let i=0;i<6;i++) {
    const z=i*.139-.44;
    oval(g,[s*.204,.192+(i%2)*.052,z],[.04,.039,.047],milk,fur,4);
  }
}
function stagHead(g) {
  g.limb([0,0,0],[0,.59,.24],.234,.132,brown,fur,8);
  g.limb([0,-.01,.17],[0,.49,.34],.102,.078,milk,fur,6);
  oval(g,[0,.6,.27],[.18,.215,.226],fawn);
  oval(g,[0,.555,.45],[.132,.116,.177],brown);
  oval(g,[0,.55,.596],[.115,.081,.069],dark);
  for(const s of [-1,1]) {
    eye(g,[s*.155,.64,.363],.043);
    g.limb([s*.114,.7,.22],[s*.361,.85,.14],.082,.015,fawn,fur,5);
    const a=[s*.09,.74,.2], b=[s*.27,1,.11], c=[s*.43,1.17,-.082];
    g.limb(a,b,.057,.043,[198,146,83],bark);
    g.limb(b,c,.049,.031,milk,bark);
    g.limb(c,[s*.45,1.39,-.11],.033,.008,milk,bark,4);
    g.limb(b,[s*.22,1.26,.236],.037,.01,milk,bark,4);
    g.limb(c,[s*.57,1.3,.092],.032,.006,milk,bark,4);
  }
}
function hare(g) {
  oval(g,[0,0,-.08],[.2,.236,.287],[209,158,114]);
  oval(g,[0,.099,.169],[.162,.177,.18],[235,184,126]);
  oval(g,[0,.051,.282],[.115,.091,.113],milk);
  oval(g,[0,.132,-.33],[.115,.109,.127],[255,250,223]);
  for(const s of [-1,1]) {
    eye(g,[s*.135,.142,.247],.035);
    oval(g,[s*.138,-.09,-.12],[.102,.147,.19],[159,109,75]);
    oval(g,[s*.117,-.208,.135],[.068,.054,.131],milk);
  }
}
function jay(g) {
  oval(g,[0,0,0],[.117,.135,.237],blue);
  oval(g,[0,-.032,.103],[.111,.125,.14],gold);
  oval(g,[0,.121,.124],[.127,.119,.126],[43,87,139]);
  g.limb([0,.108,.212],[0,.098,.404],.06,.004,gold,fur,4);
  for(const s of [-1,1]) {
    eye(g,[s*.095,.145,.181],.034);
    g.limb([s*.03,0,-.105],[s*.088,.038,-.458],.064,.02,blue,fur,4);
    g.limb([s*.06,-.09,.04],[s*.06,-.18,.084],.021,.015,gold,fur,4);
  }
}
function bough(g) {
  const a=[-1,.16,0], b=[.87,.165,.055];
  g.limb(a,b,.235,.186,[112,63,38],bark,10);
  for(let i=0;i<3;i++) g.limb([.871+i*.006,.165,.055],[.877+i*.006,.165,.055],
    .165-i*.05,.165-i*.05,i===1?brown:milk,bark,10);
  g.limb([-.46,.2,0],[-.72,.84,-.04],.16,.104,[128,78,39],bark);
  g.limb([-.74,.82,-.04],[.57,.98,0],.09,.049,[158,104,65],bark);
  for(let i=0;i<9;i++) oval(g,[-.86+i*.18,.343,.082*Math.sin(i)],[.154,.084,.153],
    i%2?[127,161,64]:[76,124,59],CLS.GRASS,5);
  for(let j=0;j<3;j++) for(let i=0;i<10;i++) {
    const p=k=>[-.52+.32*Math.cos(k*TAU/10),.899+j*.05+.028*Math.sin(k*3+j),.26*Math.sin(k*TAU/10)];
    g.limb(p(i),p(i+1),.039,.027,shade(fawn,.66+.13*j),bark,4);
  }
  for(const x of [-.63,-.46]) oval(g,[x,1,.02],[.073,.109,.08],[198,227,202]);
}
function den(g) {
  oval(g,[0,-.035,0],[.637,.328,.48],[122,78,50],CLS.SOIL);
  oval(g,[0,.059,.295],[.329,.219,.253],[35,24,21],CLS.SOIL);
  for(let i=0;i<7;i++){
    const a=.14+i*.47;
    oval(g,[.436*Math.cos(a),.28*Math.sin(a),.276],[.153,.11,.146],
      i%2?[123,149,64]:[92,124,55],CLS.GRASS,5);
  }
}
function pond(g) {
  for(const [x,z,r] of [[0,0,.47],[-.6,.13,.23],[.45,-.35,.265],[.33,.45,.21]]) {
    for(let i=0;i<11;i++) {
      const p=k=>[x+r*Math.cos(k*TAU/12),.027+.018*Math.sin(k*3),z+r*Math.sin(k*TAU/12)];
      g.tri([x,0,z],p(i),p(i+1),i%2?[57,148,82]:[89,170,91],CLS.GRASS);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    g.limb([.44,.06,-.36],[.44+.193*Math.cos(a),.15,-.36+.193*Math.sin(a)],.069,.014,
      i%2?[253,166,180]:[255,231,222],CLS.FLOWER,4);
  }
  oval(g,[.44,.16,-.36],[.08,.06,.08],gold,CLS.FLOWER,6);
}

// Hips, neck and tail pivots share local offsets with farmPose.
// Cross sections follow the spine, changing width, back and belly separately.
// Each strip takes a different coat value. The pale underside and dark ridge
// remain readable after quantisation to a handful of ASCII cells.
function loft(g,rows,coat,vertical=false,n=12){
  const point=([along,centre,w,h],i)=>{
    const a=i*TAU/n, x=w*Math.cos(a),up=h*Math.sin(a);
    return vertical?[x,along,centre+up]:[x,centre+up,along];
  };
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const p=rows[j-1],q=rows[j],lum=Math.sin((i+.5)*TAU/n);
    const c=typeof coat==='function'?coat(j,lum):coat;
    g.quad(point(p,i),point(p,i+1),point(q,i+1),point(q,i),
      shade(c,.94+(vertical?.07:.15)*lum+.04*Math.cos(j*3+i)),fur);
  }
}
function domestic(parts,kind){
  const horse=kind==='horse',cat=kind==='cat',hen=kind==='hen';
  const coat=horse?[164,77,40]:cat?[221,124,48]:hen?[171,70,32]:[185,99,38];
  const trim=horse?[51,34,32]:cat?[115,53,23]:hen?[38,74,68]:[63,42,36];
  const white=[255,231,186],red=[193,41,30],teal=[37,115,121],brass=[232,165,64];
  const leather=[86,43,28],steel=[66,61,62];
  const sides=fn=>{fn(-1);fn(1)};
  const feather=(g,a,b,w,c)=>{const m=a.map((v,i)=>(v+b[i])*.5);
    g.limb(a,m,.012,w,c,fur,6);g.limb(m,b,w,.007,c,fur,6)};
  parts[kind]=g=>{
    if(hen){
      loft(g,[[-.43,.14,0,0],[-.28,.03,.22,.23],[-.05,.01,.31,.3],[.17,.04,.27,.29],[.34,.1,.14,.16],[.4,.16,0,0]],coat);
      for(let i=-2;i<=2;i++)feather(g,[i*.05,.09,-.21],[i*.077,.55-.06*Math.abs(i),-.65+.06*Math.abs(i)],.084,i%2?trim:[51,102,90]);
      sides(s=>{for(let i=0;i<5;i++)feather(g,[s*.22,.18-i*.06,.15],[s*(.29-.018*i),.2-i*.084,-.36+i*.036],.084,i%2?fawn:milk)});
      return;
    }
    const profile=horse?[[-.94,.07,0,0],[-.84,.06,.289,.34],[-.62,.04,.397,.447],[-.38,.015,.366,.41],[-.08,.01,.343,.416],[.26,.02,.371,.46],[.53,.073,.346,.458],[.73,.14,.221,.293],[.79,.17,0,0]]:
      cat?[[-.72,.02,0,0],[-.61,.04,.245,.261],[-.414,.06,.283,.312],[-.12,.046,.21,.243],[.23,.073,.23,.267],[.45,.094,.24,.29],[.57,.144,.12,.179],[.61,.16,0,0]]:
      [[-.79,.04,0,0],[-.63,.065,.262,.28],[-.44,.07,.282,.338],[-.18,.082,.237,.27],[.18,.036,.305,.36],[.43,.035,.334,.413],[.61,.087,.28,.338],[.74,.136,0,0]];
    loft(g,profile,(j,h)=>!horse&&(h<-.53||(!cat&&j>=6))?white:coat);
    if(horse){
      // A quilted saddle cloth, two leather skirts, stirrups and rolled blanket.
      sides(s=>{
        const panel=(x,h,z)=>[s*x,h,z];
        for(const [y1,y2,x1,x2,col] of [[.38,.24,.17,.355,teal],[.24,-.165,.355,.396,teal],[-.165,-.21,.396,.396,brass]])
          g.quad(panel(x1,y1,-.49),panel(x1,y1,.29),panel(x2,y2,.29),panel(x2,y2,-.49),col,fur);
        for(let i=0;i<4;i++) feather(g,panel(.407,-.095,-.388+i*.18),panel(.378,.086,-.388+i*.18),.042,brass);
        g.limb([s*.19,.42,.06],[s*.427,.09,.048],.094,.075,leather,fur);
        g.limb([s*.427,.09,.048],[s*.438,-.24,.046],.035,.027,leather,fur);
        g.box(s*.44,-.24,.045,.066,.07,.21,brass,CLS.METAL);
      });
      loft(g,[[-.54,.54,0,0],[-.48,.49,.31,.17],[-.3,.43,.34,.099],[.09,.43,.33,.117],[.23,.49,.26,.18],[.29,.44,0,0]],leather);
      g.limb([-.39,.48,-.58],[.39,.48,-.58],.126,.126,[151,45,36],fur,10);
      for(const s of [-1,1])g.limb([s*.22,.48,-.58],[s*.27,.48,-.58],.139,.139,brass,fur,10);
    }else if(cat){
      for(const z of [-.48,-.26,.015,.22]) sides(s=>feather(g,[0,.319,z],[s*.249,.025,z-.085],.047,trim));
    }else{
      loft(g,[[-.57,.29,0,0],[-.43,.32,.18,.092],[-.11,.31,.189,.113],[.22,.345,.24,.109],[.36,.367,0,0]],trim);
      for(let i=-2;i<=2;i++) feather(g,[.094*i,.26,.59],[.071*i,-.38+.065*Math.abs(i),.63],.108,white);
    }
  };
  parts[kind+'Head']=g=>{
    if(horse){
      loft(g,[[-.12,.012,.285,.295],[.19,.039,.294,.33],[.44,.104,.222,.281],[.69,.226,.174,.212],[.89,.297,.153,.164],[.982,.304,0,0]],coat,true);
      for(let i=0;i<8;i++) {
        const y=.92-i*.117,z=.22-i*.056;
        feather(g,[0,y,z],[-.153-.04*Math.cos(i),y-.25,z-.23],.112,i%2?trim:[69,40,29]);
      }
      loft(g,[[.085,.83,0,0],[.22,.823,.191,.206],[.41,.796,.227,.24],[.58,.727,.193,.192],[.74,.636,.159,.151],[.87,.581,.177,.153],[.965,.59,0,0]],(j)=>j>=5?[84,54,46]:coat);
      feather(g,[0,1.034,.375],[0,.727,.842],.069,white);
      sides(s=>{
        feather(g,[s*.119,.944,.25],[s*.186,1.265,.305],.075,coat);
        feather(g,[s*.118,.99,.301],[s*.175,1.2,.335],.037,trim);
        eye(g,[s*.191,.866,.53],.048);
        oval(g,[s*.109,.628,.894],[.036,.04,.044],dark);
        g.limb([s*.163,1.012,.31],[s*.222,.673,.46],.032,.029,leather,fur);
        g.limb([s*.222,.673,.46],[s*.186,.603,.763],.031,.022,leather,fur);
        oval(g,[s*.226,.692,.466],[.034,.05,.05],brass,CLS.METAL);
        g.limb([s*.183,.599,.773],[0,.78,.771],.028,.031,leather,fur);
      });
      return;
    }
    if(hen){
      loft(g,[[-.15,0,.203,.18],[.1,.056,.18,.166],[.33,.145,.127,.128],[.46,.18,0,0]],milk,true);
      oval(g,[0,.335,.177],[.173,.157,.181],white);
      for(let i=0;i<4;i++)oval(g,[0,.49+.039*Math.sin(i),.051+i*.072],[.05,.09,.061],red);
      oval(g,[0,.192,.313],[.06,.108,.048],red);
      g.limb([0,.319,.311],[0,.273,.489],.081,.002,gold,fur);
      sides(s=>eye(g,[s*.133,.365,.261],.034));return;
    }
    const h=cat?.316:.377;
    loft(g,[[-.119,0,.232,.218],[.16,.03,.241,.203],[h,.052,.199,.196],[h+.08,.082,0,0]],white,true);
    loft(g,[[-.222,h,0,0],[-.129,h,.244,.23],[.041,h,.305,.29],[.19,h,.277,.239],[.29,h-.03,.167,.162],[.33,h-.062,0,0]],coat);
    if(!cat)loft(g,[[.15,h-.085,.196,.152],[.36,h-.108,.143,.119],[.533,h-.098,.122,.086],[.549,h-.09,0,0]],white);
    sides(s=>{
      if(cat){
        const a=[s*.046,h+.189,.17],b=[s*.287,h+.079,.126],c=[s*.291,h+.438,.064],d=[s*.154,h+.163,-.075];
        g.tri(a,b,c,trim,fur);g.tri(a,c,d,coat,fur);g.tri(b,d,c,coat,fur);
        g.tri([s*.121,h+.206,.166],[s*.249,h+.167,.146],[s*.264,h+.353,.105],[243,156,119],fur);
        oval(g,[s*.091,h-.079,.269],[.112,.093,.088],white);
        oval(g,[s*.149,h+.045,.25],[.076,.076,.052],[119,184,86]);
        for(let i=0;i<3;i++)g.limb([s*.12,h-.07,.326],[s*.43,h-.144+.06*i,.37],.009,.003,white,fur,4);
      }else{
        // Drooping leather-coloured ears, each a separate folded flap.
        g.limb([s*.209,h+.153,.031],[s*.309,h-.128,.119],.125,.105,trim,fur,8);
        oval(g,[s*.304,h-.131,.117],[.105,.143,.116],trim);
        oval(g,[s*.144,h+.119,.243],[.087,.042,.049],milk);
      }
      eye(g,[s*.15,h+.052,.278],cat?.042:.052);
    });
    oval(g,[0,h-.035,cat?.344:.52],[.078,.053,.055],cat?[112,55,44]:dark);
    if(!cat) oval(g,[0,h-.205,.42],[.074,.103,.038],[224,108,104]);
    g.limb([0,.047,.007],[0,.15,.021],.255,.247,cat?teal:red,fur,12);
    oval(g,[0,.034,.281],[.07,.083,.035],brass,CLS.METAL);
  };
  parts[kind+'Foot']=g=>{
    if(hen){
      g.limb([0,0,0],[0,-.31,-.055],.046,.028,gold,fur);
      for(const i of [-1,0,1])g.limb([0,-.31,-.055],[i*.094,-.343,.129],.023,.008,gold,fur);
      oval(g,[0,-.298,-.049],[.049,.044,.051],gold);
      return;
    }
    const rows=horse?[[.19,0,.16,.18],[-.057,0,.142,.167],[-.29,-.062,.09,.107],[-.39,-.078,.1,.109],[-.47,-.07,.072,.081],[-.695,.014,.056,.069],[-.759,.025,.077,.091],[-.81,.059,.074,.091]]:
      [[.167,0,.129,.157],[-.01,0,.12,.126],[-.136,-.054,.084,.094],[-.2,-.06,.068,.078],[-.329,.016,.056,.069],[-.365,.048,.077,.093]];
    loft(g,rows,(j)=>horse?(j>4?trim:coat):(j>3?white:coat),true,9);
    if(horse)g.limb([0,-.795,.071],[0,-.891,.093],.091,.112,steel,fur,8);
    else for(let i=-1;i<=1;i++)oval(g,[.046*i,-.381,.078],[.049,.054,.098],white,fur,6);
  };
  if(!hen)parts[kind+'Tail']=g=>{
    if(cat){
      const p=i=>[.093*Math.sin(i*.47),.101*i,-.4*Math.sin(i*.28)];
      for(let i=0;i<10;i++)g.limb(p(i),p(i+1),.076,.073,i===9?milk:i%3?coat:trim,fur,7);
    }else if(horse){
      for(let i=-2;i<=2;i++)feather(g,[0,.15,-.139],[i*.074,-.763+Math.abs(i)*.083,-.576],.12,i%2?trim:[71,41,32]);
    }else{
      loft(g,[[-.63,.504,0,0],[-.54,.453,.078,.122],[-.405,.266,.127,.169],[-.245,.122,.108,.144],[.016,.053,.069,.08]],j=>j<3?white:coat);
    }
  };
}

export function wildlifeModels() {
  const parts={
    stag, stagHead, hare, jay, bough, den, pond,
    stump:g=>{
      g.limb([0,-.07,0],[0,.48,0],.51,.387,[114,66,38],bark,10);
      for(let i=0;i<4;i++) {
        const r=.35-i*.084;
        g.limb([0,.48+i*.009,0],[0,.489+i*.009,0],r,r,i%2?fawn:milk,bark,10);
      }
      for(const s of [-1,1]) {
        oval(g,[s*.47,.04,.18],[.32,.24,.26],[111,117,108],CLS.STONE,6);
        oval(g,[s*.47,.203,.18],[.264,.097,.23],[108,151,63],CLS.GRASS,6);
      }
    },
    leg:g=>{
      g.limb([0,0,0],[0,-.41,-.048],.097,.052,brown,fur);
      g.limb([0,-.39,-.048],[0,-.753,.018],.059,.035,[145,92,51],fur);
      oval(g,[0,-.764,.047],[.064,.065,.116],dark);
    },
    ear:g=>{
      oval(g,[0,.18,0],[.065,.224,.067],[255,215,163]);
      oval(g,[0,.202,.051],[.038,.157,.022],[219,124,100]);
    },
    pinion:g=>{
      for(let i=0;i<5;i++) {
        const p=[0,0,.086-i*.042],end=[.52-.036*i,.01,-.045-.088*i];
        g.tri(p,end,[end[0]-.078,0,end[2]-.119],i%2?[82,175,220]:[27,109,175],fur);
        g.tri(p,[.36,0,-.04-i*.08],[.22,.04,-.174-i*.042],i===1?milk:blue,fur);
      }
    },
    frog:g=>{
      oval(g,[0,.104,0],[.193,.139,.214],jade);
      oval(g,[0,.155,.119],[.191,.091,.145],[145,204,65]);
      for(const s of [-1,1]){
        oval(g,[s*.177,.072,-.094],[.084,.08,.16],[84,155,48]);
        oval(g,[s*.111,.232,.153],[.063,.067,.056],gold);
        eye(g,[s*.123,.251,.189],.032);
      }
    },
    dart:g=>{
      g.limb([0,0,.165],[0,0,-.29],.048,.016,[68,232,225],CLS.CRYSTAL,5);
      oval(g,[0,0,.158],[.066,.05,.056],[130,250,232],CLS.CRYSTAL,5);
    },
    lace:g=>{
      for(const z of [-.085,.075]) g.tri([0,0,z],[.36,0,z-.073],[.277,.025,z+.044],[173,233,246],CLS.CRYSTAL);
    }
  };
  for(const kind of ['cat','dog','horse','hen']) domestic(parts,kind);
  return Object.fromEntries(Object.entries(parts).map(([key,build])=>['wild:'+key,sculpture(build)]));
}
