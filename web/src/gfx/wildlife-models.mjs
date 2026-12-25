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
  return Object.fromEntries(Object.entries(parts).map(([key,build])=>['wild:'+key,sculpture(build)]));
}
