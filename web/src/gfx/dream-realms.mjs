// Stage pieces for the four far countries. Coordinates are local to the
// original monument; the 16-bit packing is applied before instance scaling.
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';
import { DREAM_PROPS, DREAM_PROP_SCALES } from './dream-props.mjs';

const {sin,cos,PI}=Math,T=2*PI;
const W=CLS.WOOD,M=CLS.METAL,S=CLS.STONE,F=CLS.FLOWER,B=CLS.CLOTH,
  E=CLS.EMISSIVE,L=CLS.FOLIAGE,A=CLS.CRYSTAL;
const ink=[32,30,53],iron=[56,77,94],oak=[126,62,36],rim=[201,125,61],
  brass=[237,162,60],gold=[255,206,80],ivory=[255,236,193],lamp=[255,178,67],
  red=[203,48,64],wine=[126,30,58],teal=[33,131,144],mint=[118,239,209],
  sky=[88,174,255],indigo=[72,83,173],pink=[252,119,165],leaf=[90,164,73];
const shade=(c,k)=>c.map(v=>Math.min(255,Math.round(v*k)));
function post(g,x,z,y,h,r,s,c,k=M,n=12) {
  g.limb([x,y,z],[x,y+h,z],r,s,c,k,n);
}
function disc(g,x,y,z,r,d,c,k=M,n=18) {
  g.limb([x,y,z],[x,y,z+d],r,r,c,k,n);
}
function curve(g,p,n,r,c,k=M) {
  for(let j=0;j<n;j++)g.limb(p(j/n),p((j+1)/n),r,r,c,k,5);
}
function windowPane(g,x,y,z,w,h,c) {
  g.box(x,y,z,w+.16,h+.16,.14,ink);
  g.box(x,y,z+.08,w,h,.045,c,E);
  g.box(x,y,z+.12,.075,h,.05,oak);
  g.box(x,y+.08,z+.12,w,.065,.05,oak);
  g.box(x,y-h/2-.07,z+.12,w+.27,.13,.26,rim);
}

// A mill remembered by a flower. The axle and all seven folded petals
// rotate as a single mesh about its own origin, including the seed head.
function petalmill(g) {
  post(g,0,0,-.12,3.85,1.08,.67,ivory,S,22);
  for(const [y,r] of [[0,1.12],[.26,1.1],[1.76,.94],[3.4,.86]])
    post(g,0,0,y,.12,r,r,oak,W,22);
  for(let j=0;j<3;j++)post(g,0,0,3.55+j*.39,.49,1.22-j*.34,.78-j*.34,j===1?red:wine,CLS.ROOF,18);
  post(g,0,0,4.79,.32,.11,.02,gold);
  for(let j=0;j<10;j++) {
    const a=T*j/10;
    g.limb([1.05*cos(a),.1,1.05*sin(a)],[.74*cos(a),3.58,.74*sin(a)],.06,.04,rim,W);
  }
  g.box(0,.63,1.04,.81,1.32,.16,teal);
  disc(g,0,1.25,.92,.418,.17,teal);
  disc(g,.21,.66,1.12,.076,.08,gold);
  windowPane(g,0,2.18,.89,.49,.59,lamp);
  disc(g,0,3.51,.6,.19,.82,oak);
}
function petals(g) {
  for(let i=0;i<7;i++) {
    const a=i*T/7,p=(r,w,z)=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z];
    const c=[pink,ivory,[246,89,118],ivory,[254,149,181],ivory,pink][i];
    const rings=[[.14,.08,.02],[.77,.35,.04],[1.3,.49,.15],[1.7,.36,.24],[1.88,.09,.28]];
    for(let j=1;j<rings.length;j++)for(const side of [-1,1]) {
      const [r,w,z]=rings[j-1],[u,v,h]=rings[j];
      g.quad(p(r,0,z+.13),p(u,0,h+.13),p(u,side*v,h),p(r,side*w,z),shade(c,side===1?1:.77),F);
    }
    g.limb(p(.2,0,.16),p(1.46,0,.33),.049,.018,brass,M);
  }
  disc(g,0,0,.14,.46,.15,oak); disc(g,0,0,.29,.38,.13,gold,F);
  for(let j=0;j<9;j++)disc(g,.27*cos(j*T/9),.27*sin(j*T/9),.41,.05,.04,ivory,E,6);
  disc(g,0,0,.4,.17,.1,lamp,E);
}
function upturned(g) {
  // Ridge down, turf up. The chimney props up one side of the house.
  g.box(0,3.14,0,4.33,2.4,3.18,ivory,S);
  for(const s of [-1,1]) {
    g.tri([-2.3,2.03,s*1.59],[0,-.09,s*1.59],[2.3,2.03,s*1.59],rim,W);
    for(let j=0;j<6;j++) {
      const p=(t,z)=>[s*2.55*t,2*t-.04,z];
      const a=j/6,b=(j+1)/6;
      g.quad(p(a,-1.84),p(a,1.84),p(b,1.84),p(b,-1.84),j%2?teal:shade(teal,.7),CLS.ROOF);
      g.limb(p(a,1.85),p(b,1.85),.11,.11,ink,W);
    }
    g.box(2.09*s,3.15,1.61,.18,2.42,.21,oak);
    windowPane(g,s*1.32,3.18,1.61,.79,1.06,lamp);
  }
  g.box(1.65,.68,.41,.61,1.49,.65,wine,S);
  g.box(1.65,.13,.41,.79,.24,.79,oak,S);
  g.box(0,3.42,1.61,1,1.87,.2,red); disc(g,-.32,3.63,1.7,.08,.11,gold);
  g.box(0,2.11,1.68,4.72,.19,.18,oak);
  g.box(0,4.41,0,4.64,.31,3.61,oak,CLS.SOIL);
  g.box(0,4.61,0,4.87,.18,3.79,leaf,L);
  for(let j=0;j<32;j++){
    const x=2.17*cos(j*4.2),z=1.59*sin(7*j);
    post(g,x,z,4.63,.26+.16*sin(j),.17,.01,j%4?leaf:pink,j%4?L:F,5);
  }
}
function straydoor(g) {
  for(const s of [-1,1])g.box(s*.75,1.48,0,.18,3,.25,oak);
  g.box(0,3,0,1.91,.21,.4,brass);g.box(0,3.17,0,1.66,.14,.37,wine);
  // The gap is real: the landscape shows through it.
  const p=(t,y)=>[-.69+1.04*t,y,.97*t];
  g.quad(p(0,.06),p(1,.06),p(1,2.91),p(0,2.91),red,W);
  for(const y of [.17,1.32,2.8])g.limb(p(.06,y),p(.95,y),.05,.05,brass,M);
  for(const t of [.07,.92])g.limb(p(t,.11),p(t,2.83),.05,.05,wine,W);
  disc(g,.22,1.51,.88,.114,.13,gold);
}
function lampflower(g) {
  curve(g,t=>[.89*t*t-.22*sin(PI*t),3.97*sin(t*1.81),0],9,.092,leaf,L);
  for(const s of [-1,1])g.quad([0,.39,0],[s*.6,1,.36],[s*1.14,1.74,0],[s*.42,1.4,-.3],leaf,L);
  for(let i=0;i<8;i++){
    const p=(a,r,h)=>[.89+r*cos(a),h,r*sin(a)],a=i*T/8;
    g.quad(p(a,.08,3.91),p(a-.46,.55,3.55),p(a,.75,3.02),p(a+.46,.55,3.55),i%2?pink:ivory,F);
  }
  post(g,.89,.21,2.66,.67,.24,.4,gold,E);
  disc(g,.89,2.97,.52,.246,.14,ivory,E);
}

// Celestial brasswork. Tilt the faces towards the high camera.
function star(g,x,y,z,r) {
  const p=i=>{const a=i*PI/5,b=r*(i%2?.46:1);return [x+b*sin(a),y+b*cos(a),z-.45*b*cos(a)]};
  for(let i=0;i<10;i++) {
    g.tri(p(i),p(i+1),[x,y,z+.37*r],i%2?brass:ivory,i%2?M:E);
    g.limb(p(i),p(i+1),r*.042,r*.042,gold,E,5);
  }
  disc(g,x,y,z+.32*r,r*.15,.12,ivory,E);
}
function crescent(g) {
  const p=(t,inner,z)=>[3.78*cos(t),4.35-(inner?2.82:4.38)*sin(t),z+.75*sin(t)];
  for(let j=0;j<36;j++){
    const a=j*PI/36,b=(j+1)*PI/36;
    for(const side of [-.49,.49])
      g.quad(p(a,0,side),p(a,1,side),p(b,1,side),p(b,0,side),shade(ivory,.78+.14*cos(j*.78)),S);
    for(const i of [0,1]){
      g.quad(p(a,i,-.49),p(b,i,-.49),p(b,i,.49),p(a,i,.49),i?ivory:brass,i?E:M);
      g.limb(p(a,i,.52),p(b,i,.52),.081,.081,gold,M);
    }
    if(j%3===2){
      const [x,y,z]=p(a,.5,.51);
      disc(g,x,y,z,.19,.052,brass);disc(g,x,y,z+.05,.13,.041,indigo,A);
    }
  }
  for(const i of [-1,0,1]) {
    const x=i*1.67,h=i?3.47:4.52;
    g.limb([x,h,.18],[x,h+.81,.18],.025,.025,brass,M);
    star(g,x,h,.21,i?.39:.69);
  }
}
function telescope(g) {
  for(let i=0;i<3;i++)g.limb([1.14*cos(T*i/3),0,1.09*sin(T*i/3)],[0,1.68,0],.11,.16,rim,W);
  const p=t=>[t,1.84+t*.74,-.45*t];
  for(const [a,b,r,c] of [[-1.1,-.59,.16,ink],[-.68,1.36,.37,indigo],[-.62,-.44,.42,brass],
    [0,.19,.45,brass],[.87,.99,.47,gold],[1.23,1.46,.55,brass],[1.46,1.5,.46,mint]])
    g.limb(p(a),p(b),r,r,c,c===mint?E:M,18);
  disc(g,0,1.68,.26,.32,.18,brass);disc(g,0,1.68,.44,.18,.06,sky,A);
}
function orrery(g) {
  post(g,0,0,-.11,.47,1.67,1.43,iron);post(g,0,0,.35,.19,1.47,1.53,brass);
  post(g,0,0,.54,2.1,.58,.16,indigo);
  for(let i=0;i<9;i++){
    const r=j=>.74*sin(PI*j/9);
    post(g,0,0,1.94+i*.16,.16,r(i),r(i+1),i%3?gold:ivory,E,18);
  }
}
function orbits(g) {
  for(let i=0;i<3;i++){
    const r=1.21+i*.67,p=t=>[r*cos(t*T),r*sin(t*T)*(.62-i*.49),r*sin(t*T)];
    curve(g,p,32,.046,brass);
    const [x,y,z]=p(.13+.32*i),c=[pink,sky,mint][i];
    post(g,x,z,y-.33,.36,.08,.38,c,A);
    post(g,x,z,y+.03,.31,.38,.08,c,A);
    post(g,x,z,y,.08,.42,.42,ivory,E);
  }
}

// Reuse the same stitched squares on the duvet and the blanket fort.
function patchwork(g,point,n,m) {
  const colors=[red,teal,gold,indigo,pink,mint,ivory];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const p=(u,v,h=0)=>point((i+u)/n,(j+v)/m,h);
    const c=colors[(i*3+j*5+i*j)%7];
    for(const [x,y,u,v] of [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0]])
      g.tri(p(x,y),p(u,v),p(.5,.5,.12),shade(c,.87+.16*y),B);
    if((i+j)%3===1)g.quad(p(.5,.16,.11),p(.82,.5,.11),p(.5,.84,.11),p(.18,.5,.11),ivory,B);
    for(let k=0;k<3;k++)g.limb(p(k/3,0,.028),p(k/3+.18,0,.028),.019,.019,ivory,B,4);
  }
}
function eyes(g,x,y,z) {
  for(const s of [-1,1]) {
    disc(g,x+s*.16,y,z,.099,.044,ivory,E,9);
    disc(g,x+s*.16+.019,y,z+.044,.044,.04,ink,S,7);
  }
}
function wardrobe(g) {
  for(const s of [-1,1]){
    for(const z of [-.44,.44])post(g,1.22*s,z,-.08,.56,.11,.21,oak,W);
    g.box(s*1.32,2.36,0,.24,3.9,1.22,rim);
    post(g,s*1.34,.66,.37,3.87,.09,.09,brass);
  }
  g.box(0,2.36,-.48,2.61,3.85,.23,ink);
  for(const y of [.41,4.27])g.box(0,y,0,3.12,.31,1.47,oak);
  g.box(0,4.47,0,3.23,.14,1.58,rim);
  g.box(-.63,2.38,.56,1.22,3.61,.19,oak);
  for(const y of [1.42,3.17]){
    g.box(-.63,y,.68,.97,1.47,.13,rim);
    g.box(-.63,y,.76,.77,1.25,.06,oak);
  }
  for(let i=0;i<4;i++)g.limb([.17+.29*i,3.98,0],[.23+.3*i,1.65+.26*sin(i),.18],.09,.23,[teal,wine,pink,indigo][i],B);
  g.box(.72,1,.06,1.22,.89,.23,ink);
  eyes(g,.51,1.1,.22);
  disc(g,-.21,2.21,.71,.126,.22,gold);
  const p=(x,y)=>[1.27-.52*x,y,.55+1.09*x];
  g.quad(p(0,.59),p(1,.59),p(1,4.11),p(0,4.11),rim,W);
  for(const y of [.61,2.35,4.08])g.limb(p(0,y),p(1,y),.083,.083,oak,W);
  g.limb(p(1,.58),p(1,4.12),.08,.08,brass,M);
}
function blanketfort(g) {
  for(const z of [-1.31,1.31])for(const s of [-1,1])
    g.limb([2.4*s,0,z],[-.34*s,4.05,z],.1,.08,oak,W);
  g.limb([0,3.58,-1.73],[0,3.58,1.73],.12,.12,rim,W);
  for(const s of [-1,1]){
    const point=(u,v,h)=>[s*(u*2.65+h),3.65-3.4*u-.31*sin(PI*v)+h,v*3.1-1.55];
    patchwork(g,point,5,4);
    g.tri([0,3.58,1.47],[2.59*s,.09,1.47],[1.31*s,.11,1.47],s>0?teal:red,B);
    g.limb([0,3.58,1.5],[1.35*s,.09,1.5],.075,.075,ivory,B);
    g.tri([0,3.57,-1.34],[s*2.4,.16,-1.34],[0,.16,-1.34],wine,B);
  }
  g.box(0,.14,.23,3.28,.17,2.48,rim,B);
  g.box(-.57,.39,.61,1.14,.42,.84,indigo,B);eyes(g,-.63,.44,1.04);
  post(g,.26,1.19,2.06,.62,.22,.17,lamp,E);
  for(let j=0;j<11;j++) {
    const x=(j-5)*.43,y=3.51-Math.abs(x)*1.33;
    post(g,x,1.64,y-.23,.21,.09,.062,j%2?gold:mint,E,7);
  }
}
function bigbed(g) {
  for(const s of [-1,1])for(const t of [-1,1]){
    const h=s<0?3.86:3.12;
    post(g,3.13*s,1.61*t,-.09,h,.19,.15,oak,W);
    for(const y of [.15,1.58,h-.29,h])post(g,3.13*s,1.61*t,y,.17,.24,.21,brass);
    post(g,3.13*s,1.61*t,h+.17,.31,.21,.03,rim,W);
    g.box(3.12*s,2.27,0,.25,s<0?2.05:1.42,3.23,oak);
  }
  g.box(0,1.46,0,6.29,.28,3.39,oak);
  g.box(0,1.98,0,6.16,.78,3.27,ivory,B);
  for(const z of [-.79,.79])g.box(-2.29,2.55,z,1.23,.45,1.41,ivory,B);
  patchwork(g,(u,v,h)=>[-1.71+4.68*u,2.41+.09*cos(u*13)+h,3.32*v-1.66],6,4);
  patchwork(g,(u,v,h)=>[-1.71+4.68*u,2.41+.09*cos(u*13)-1.28*v,1.66+h],6,2);
  g.box(-1.73,.7,.48,2.4,1.19,.18,ink); eyes(g,-1.64,.71,.61);
  post(g,-2.49,1.19,.31,.51,.17,.18,lamp,E);
}

// The 08:12. Keep the rail geometry, the coal wagon of the main train,
// and the independent boss. Only the short siding gets a tank engine.
function wheels(g,xs,r,z) {
  for(const x of xs){
    const y=.14+r;
    disc(g,x,y,z-.26,r,.27,ink);disc(g,x,y,z,r*.85,.052,wine);
    for(let j=0;j<5;j++){
      const p=s=>[x+s*.79*r*cos(j*PI/5),y+s*.79*r*sin(j*PI/5),z+.06];
      g.limb(p(-1),p(1),.043,.043,rim,M,4);
    }
    disc(g,x,y,z+.06,.15,.08,brass);
  }
  g.box((xs[0]+xs.at(-1))/2,r+.05,z+.16,xs.at(-1)-xs[0]+.22,.113,.09,ivory,M);
}
function carriage(g) {
  for(const s of [-1,1])wheels(g,[s*3.89,s*2.61],.53,1.19);
  g.box(0,1.02,0,9.61,.27,2.63,ink,M);
  g.box(0,1.69,0,9.26,1.15,2.47,wine);
  g.box(0,2.84,0,9.29,1.33,2.46,ivory);
  for(const y of [1.29,2.11,3.48])g.box(0,y,0,9.41,.074,2.56,brass,M);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*1.27;
    g.box(x,2.81,1.28,1.07,1.15,.13,oak);
    g.box(x,2.8,1.36,.91,.96,.053,i%3===1?sky:lamp,i%3===1?A:E);
    g.box(x,3.05,1.41,.95,.075,.052,wine);
    for(const s of [-1,1])g.tri([x+s*.44,3.22,1.4],[x+s*.09,3.22,1.4],[x+s*.44,2.46,1.4],wine,B);
    if(i===0||i===3){
      disc(g,x,2.44,1.41,.29,.03,iron); disc(g,x+.05,2.76,1.45,.18,.04,ink);
      g.box(x,2.38,1.52,1,.12,.09,rim);
    }
  }
  for(const s of [-1,1]){
    g.box(4.19*s,2.32,1.25,.76,2.28,.11,red);
    windowPane(g,4.19*s,2.81,1.34,.39,.71,lamp);
    g.box(4.19*s,.94,1.34,.88,.13,.33,brass,M);
  }
  for(let j=0;j<12;j++){
    const p=(x,i)=>[x,3.53+.71*sin(PI*i/12),1.45*cos(PI*i/12)];
    g.quad(p(-4.78,j),p(4.78,j),p(4.78,j+1),p(-4.78,j+1),shade(iron,1.09+.25*cos(j)),M);
  }
  for(let i=-4;i<=4;i++)curve(g,t=>[i*1.13,3.54+.71*sin(PI*t),1.45*cos(PI*t)],8,.048,ink);
  for(const x of [-2.5,0,2.5])post(g,x,0,4.12,.34,.21,.29,brass);
}
function tender(g) {
  wheels(g,[-1.57,0,1.57],.63,1.13);
  g.box(0,1.73,0,4.74,1.31,2.34,iron,M);
  for(const y of [1.12,2.29])g.box(0,y,0,4.83,.15,2.48,brass,M);
  for(let j=-3;j<=3;j++)g.box(j*.72,1.71,1.21,.1,1.14,.12,ink,M);
  for(let j=0;j<28;j++)post(g,1.98*cos(j*7),.89*sin(j*4),2.27,.49+.27*sin(j),.51,.19,j%2?ink:iron,S,5);
  g.limb([.51,2.46,0],[1.44,3.57,.22],.068,.066,rim,W);
  g.box(1.44,3.57,.22,.51,.11,.12,oak);
}
function shunter(g) {
  wheels(g,[-1.54,0,1.54],.72,1.09);
  g.box(0,1.27,0,4.89,.31,2.39,red,M);
  g.box(-1.46,2.37,0,1.65,2.13,1.99,teal,M);
  windowPane(g,-1.47,2.74,1.01,1.07,.89,lamp);
  g.box(-1.48,3.56,0,1.94,.26,2.43,ink,M);
  g.limb([-.77,2.11,0],[2.12,2.11,0],.96,.91,iron,M,22);
  for(const x of [-.49,.31,1.26,1.99])g.limb([x,2.11,0],[x+.11,2.11,0],.979,.979,brass,M,20);
  post(g,1.51,0,2.89,1.03,.31,.48,ink);
  post(g,1.51,0,3.89,.16,.53,.53,brass);
  post(g,0,0,2.92,.54,.35,.26,brass);
  disc(g,2.13,2.25,.82,.26,.24,lamp,E);
  g.box(.87,1.86,1.01,2.49,.11,.12,brass,M);
}
function stationclock(g) {
  post(g,0,0,-.09,.61,.58,.32,iron);
  post(g,0,0,.37,3.41,.17,.127,teal);
  for(const y of [.48,1.29,2.69,3.13])post(g,0,0,y,.13,.25,.23,brass);
  // Tip the clock face back towards the high camera, but not the post.
  const y=4.04,solid=g.limb;
  const tilt=([x,h,z])=>[x,y+.91*(h-y)+.414*z,.91*z-.414*(h-y)];
  g={limb:(a,b,...rest)=>solid(tilt(a),tilt(b),...rest)};
  disc(g,0,y,-.31,1.19,.5,iron,M,32);
  disc(g,0,y,.19,1.1,.11,brass,M,32);
  disc(g,0,y,.31,.969,.057,ivory,E,32);
  const p=(a,r)=>[r*sin(a),y+r*cos(a),.42];
  for(let j=0;j<12;j++)g.limb(p(j*T/12,j%3?.78:.69),p(j*T/12,.91),.046,.046,ink,M);
  // Five minutes behind the departure board.
  for(const [a,r] of [[7*T/60,.74],[(8+7/60)*T/12,.55]])g.limb(p(a,-.08),p(a,r),.068,.057,ink,M);
  disc(g,0,y,.47,.103,.08,red);
}
function semaphore(g) {
  post(g,0,0,0,4.68,.14,.11,iron);
  for(let j=0;j<6;j++)post(g,0,0,j*.61,.23,.159,.159,ivory);
  g.box(0,4.14,0,.92,1.92,.54,ink,M);
  for(const s of [-1,1]){
    disc(g,0,4.14+s*.41,.29,.36,.13,brass);
    disc(g,0,4.14+s*.41,.42,.29,.06,s>0?mint:wine,s>0?E:M);
  }
  g.box(0,5.13,0,1.14,.14,1.1,iron,M);
}

const meshes={petalmill,petals,upturned,straydoor,lampflower,crescent,
  fallenstar:g=>star(g,0,1.63,0,1.97),telescope,orrery,orbits,wardrobe,blanketfort,
  bigbed,carriage,tender,shunter,stationclock,semaphore,...DREAM_PROPS};
const maps=['mimic.wild','lune.wild','cache.wild','quai.wild'];
const townMaps=['mimic.town','lune.town','cache.town','quai.town'];
const banks=[[.65,.81,.66,.13],[.39,.49,.98,.26],[.53,.65,.79,.16],[.77,.84,.93,.21]];
const townBanks=banks.map(([r,g,b,a])=>[r,g,b,+(a*.5).toFixed(3)]);
const warm=[1,.52,.15],cold=[.37,.72,1];
function buildDream(base,area,ground,lib,entities,index,town=false) {
  if(index<0 || !base || base.horizon || !lib?.models || !area.blocked)return base;
  const removed=new Set(),statics=[],lights=[];
  const occupied=new Set([...area.entities,...entities,...(area.doors||[])].map(e=>e.y*area.width+e.x));
  for(const f of area.flora) {
    if(!Object.hasOwn(meshes,f.model)||!f.cells?.length ||
       f.cells.some(([i,j])=>!area.blocked[j]?.[i]||occupied.has(j*area.width+i)))continue;
    const {x,z,tall,wide}=f,y=ground.heightAt(x,z);
    removed.add(f);
    const key=f.model==='tender' && f.z>120?'shunter':f.model;
    const scale=DREAM_PROP_SCALES[key]?.(f) ?? ({petalmill:1.51,upturned:tall/5.28,lampflower:tall/4.3,wardrobe:tall/4.13,
      fallenstar:wide/3.74,crescent:1.11,orrery:1.16,semaphore:tall/5.48})[key] ?? 1;
    const put=(name,h=0,d=0,opts={})=>{
      const model='dream:'+name;
      if(!lib.models.has(model))lib.models.set(model,sculpture(meshes[name]));
      const part={model,x,y:y+h*scale,z:z+d*scale,scale,yaw:0,radius:7,...opts};
      statics.push(part);
      return part;
    };
    const body=put(key);
    function glow(dx,h,d,r,color=warm,power=1.79) {
      const site={x:x+dx*scale,y:y+h*scale,z:z+d*scale,r,color};
      (body.halos??=[]).push(site);
      if(power)lights.push({x:site.x,y:site.y,z:site.z,radius:r,color:color.map(v=>v*power)});
    }
    switch(key) {
      case 'petalmill': put('petals',3.51,1.41,{turning:true});glow(0,2.18,1.32,4);break;
      case 'upturned': for(const side of [-1,1])glow(1.32*side,3.04,1.95,4);break;
      case 'lampflower': glow(.89,2.91,.62,4.6,[1,.59,.28],2.77);break;
      case 'crescent': glow(0,2.01,1.2,7.6,[.61,.77,1],2.53);break;
      case 'fallenstar': glow(0,1.32,.67,4.3,[1,.76,.33]);break;
      case 'telescope': glow(1.49,2.93,-.67,3.22,cold);break;
      case 'orrery': put('orbits',2.66,0,{orbit:true,yaw:x});glow(0,2.66,.81,6.33,[1,.72,.31]);break;
      case 'wardrobe': glow(.49,.49,.94,3.05,cold,1.31);break;
      case 'blanketfort': glow(.24,1.28,1.33,4.76,warm,2.54);break;
      case 'bigbed': glow(-2.49,.53,1.36,4.21,warm,2.13);break;
      case 'carriage': for(const side of [-1,1])glow(2.51*side,2.69,1.61,4.24);break;
      case 'stationclock': glow(0,3.91,.64,4.25,[1,.79,.43]);break;
      case 'semaphore': glow(0,4.55,.63,4.39,[.18,1,.63]);break;
      case 'shunter': glow(1.51,4.04,0,5.87,[.82,.89,1],0);glow(2.26,2.19,1.06,4.41);break;
      case 'wrongmoon': glow(.22,2.86,.35,4.8,[1,.9,.56],1.7);break;
      case 'skyladder': glow(-.16,4.1,.25,2.9,[1,.86,.44],1.2);break;
      case 'starnet': glow(0,1.5,.35,3.5,[1,.84,.48],1.3);break;
      case 'skyslab': glow(.2,1.8,.3,3.6,[.56,.72,1],1.25);break;
      case 'dancelamp': glow(0,2.2,.25,4.5,[1,.74,.42],1.75);break;
      case 'cartons': glow(-.42,.62,.62,2.4,warm,1.05);break;
      case 'searchlamp': glow(.62,2.22,.28,5.2,warm,2.05);break;
      case 'keytree': glow(0,2.8,.45,3.4,[1,.82,.42],1.15);break;
      case 'bufferstop': glow(-.08,1.34,.25,2.8,[1,.35,.22],1.45);break;
      case 'awning': glow(-.85,1.22,.65,3.9,warm,1.55);break;
      case 'compartment': glow(0,2.35,.15,3.6,warm,1.45);break;
    }
  }
  const retain=o=>!removed.has(o.propOrigin);
  return {...base,statics:base.statics.filter(retain).concat(statics),
    lights:(base.lights||[]).filter(retain).concat(lights),horizon:{zone:19+index,bank:(town?townBanks:banks)[index]}};
}
export function dreamScene(base,area,ground,lib,entities=[]) {
  return buildDream(base,area,ground,lib,entities,maps.indexOf(area?.id),false);
}
export function dreamTownScene(base,area,ground,lib,entities=[]) {
  return buildDream(base,area,ground,lib,entities,townMaps.indexOf(area?.id),true);
}
