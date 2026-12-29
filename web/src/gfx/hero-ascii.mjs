// Material ramps: linen, skin, hair, leather, forged edges, travelling cloaks.
export const letters=Object.freeze([
  '.:;i+xovXAH#', ".:'i+ocOa8W@", '.:/\\|tfrXHM#',
  '.:;i+oOCG8B@', '.:|/+THXAW#@', '.:;vxoVXAHMW',
]);
const groups={body:2,eyes:2,neck:2,forearms:2,hands:2,hair:3,boots:4,
  'boot-rim':4,belt:4,pouch:4,scabbard:4,gloves:4,cuffs:4,quiver:4,shoulders:5,cape:6,coat:6,skirt:6};
export function inkGroup(meta){
  if(!meta.balanced)return 0;
  return groups[meta.layer]||(meta.kind==='gear'?5:1);
}
export function heroGrid(w,h,upp){
  const cells=2.55/(upp*h);
  if(cells>=116)return [6,8];
  if(cells>=41&&w<5)return [4,6];
  return [w,h];
}
// Each digit is a row, high bit on the left. Large rows use base 32.
const font={
  '.':['00002','00000cc'],':':['02020','0440440'],"'":['22000','4420000'],
  ';':['02024','0440448'],'+':['02720','004v400'],'=':['07070','00v0v00'],
  '/':['11244','112448g'],'\\':['44211','gg84421'],'|':['22222','4444444'],i:['20222','40c444e'],
  t:['27223','88u8886'],r:['00344','00mdggg'],f:['32722','368u888'],
  x:['00525','00ha4ah'],v:['00552','00hhha4'],o:['00252','00ehhhe'],
  c:['00343','00fgggf'],a:['00357','00e1fhf'],O:['25552','ehhhhhe'],
  C:['34443','fgggggf'],G:['34553','fggnhhf'],V:['55552','hhhhaa4'],
  T:['72222','v444444'],X:['55255','hha4ahh'],A:['25755','4ahvhhh'],
  H:['55755','hhhvhhh'],M:['57555','hrllhhh'],W:['55575','hhhllla'],
  '8':['25252','ehhehhe'],B:['65656','uhhuhhu'],'#':['57575','aavaava'],
  '@':['27742','ehlnpge'],
};
export function heroFont(){
  const width=6*12,height=8*12,data=new Uint8Array(width*height);
  letters.forEach((ramp,row)=>[...ramp].forEach((character,column)=>{
    font[character].forEach((bits,size)=>{
      const w=size?5:3;
      for(let y=0;y<bits.length;y++)for(let x=0;x<w;x++){
        const on=parseInt(bits[y],32)&(1<<(w-x-1));
        data[((row+size*6)*8+y)*width+column*6+x]=on?255:0;
      }
    });
  }));
  return {width,height,data};
}
