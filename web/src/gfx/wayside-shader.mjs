// Centres of the main cart road in Valombre (tile coordinates). Side
// trails and the timber decks deliberately keep their own surface.
const way=[[1,60],[14,60],[28,55],[44,57],[56,62],[88,62],[98,57],[112,54],
  [128,50],[146,46],[160,42],[174,33],[186,30],[198,30]];
const bends=way.slice(1).map(([x,z],i)=>{
  const [a,b]=way[i];
  return 'if(x<'+x+'.) return '+b+'.+(x-'+a+'.)*'+((z-b)/(x-a)).toFixed(6)+';';
}).join('\n  ');
export const WAYSIDE_GLSL=`
float roadCentre(float x) {
  ${bends}
  return 30.;
}
vec3 cartRoad(vec3 color,vec2 p) {
  float crossway=p.y-.5-roadCentre(p.x-.5);
  if(abs(crossway)>1.45) return color;
  float sweep=noise(p*vec2(.66,1.21)+17.);
  float grit=noise(p*vec2(3.,6.));
  float d=abs(crossway+.097*sin(p.x*1.26)+.31*(sweep-.5))-.56+.21*(grit-.5);
  float groove=1.-smoothstep(.039,.19,abs(d));
  float lip=1.-smoothstep(.034,.124,abs(d-.195));
  float wear=.14+.86*smoothstep(.26,.71,sweep*.71+grit*.29);
  color*=1.+wear*(lip*.39-groove*.47);
  float wet=clamp(uDeposit.x+.36*uRain,0.,1.);
  float hollow=noise(p*vec2(.68,1.65)+2.4)+.12*(grit-.5);
  float pool=smoothstep(.645,.78,hollow+.244*wet-.65*abs(d));
  if(pool>.001) {
    vec4 mirror=vec4(0.);
    if(uReflect) mirror=reflection(vec2(.017*(grit-.5),.026*sin(16.*p.y+uTime)),0.);
    vec3 sheen=mix(vec3(.26,.38,.445),vec3(.047,.089,.132),uNight);
    sheen=sheen*(1.-mirror.a)+mirror.rgb*.75;
    color=mix(color,sheen+vec3(.1,.14,.15)*grit+.36*uRain*drops(p*1.72),pool*(.59+.24*wet));
  }
  return color;
}
vec3 whitewater(vec3 color,vec2 p) {
  vec2 v=p-(p.y<32.?vec2(78.5,14.46):vec2(65.5,57.46));
  if(abs(v.x)>3. || v.y<-.75 || v.y>3.35) return color;
  float eddy=noise(v*vec2(3.7,1.92)-vec2(0.,uTime*1.6));
  float spread=1.-smoothstep(1.18,1.97,abs(v.x)+.16*v.y);
  float surging=1.-smoothstep(.05,1.97,abs(v.y-.12)+.51*(eddy-.5));
  float crest=abs(fract(v.y*1.94-uTime*1.34+.49*eddy+.18*v.x*v.x)-.5);
  float run=spread*surging*(.23+.62*smoothstep(.38,.82,eddy)+.46*(1.-smoothstep(.027,.14,crest)));
  for(int i=0;i<2;i++) {
    vec2 q=v-(i==0?vec2(-1.21,1.21):vec2(.91,.82));
    float trail=abs(abs(q.x)-.33-.29*q.y+.14*(eddy-.5));
    run+=.69*(1.-smoothstep(.02,.14,trail))*smoothstep(-.41,.02,q.y)*(1.-smoothstep(.19,1.61,q.y));
  }
  return mix(color,vec3(.68,.89,.93)*(1.-.67*uNight),clamp(run,0.,.92));
}
`;
