// The regional mask is indexed in map units, not the padded terrain UVs.
// All three effects feed the ordinary printable-ASCII material ramps.
export const HORIZON_GLSL=`
uniform int uHorizon;
uniform sampler2D uRegionMask;
float regionAt(vec2 p) {
  return textureLod(uRegionMask,p/vec2(textureSize(uRegionMask,0)),0.).r;
}
vec3 surf(vec3 color,vec2 p) {
  float coast=regionAt(p)*4.;
  float swell=noise(p*vec2(.51,1.31)-uTime*vec2(.29,.61));
  float foam=noise(p*vec2(3.4,6.3)-vec2(.21,.74)*uTime);
  float phase=p.y*2.74+p.x*.73+1.71*swell-2.37*uTime;
  float curl=pow(max(0.,cos(phase)),10.)*smoothstep(.28,.74,swell);
  float rush=.74+.36*sin(uTime*2.25+swell*3.+p.x*.75)+.43*(foam-.5);
  float lace=1.-smoothstep(.045,.31,abs(coast-rush));
  float tide=(1.-smoothstep(.26,1.47,coast))*(.19+.66*foam);
  vec3 spindrift=mix(vec3(.79,.99,.96),vec3(.41,.74,.87),uNight);
  vec3 green=vec3(.018,.21,.14)*(1.-smoothstep(.66,3.6,coast))*(1.-.55*uNight);
  return mix(color+green,spindrift,clamp(.76*lace+tide+.51*curl,0.,.94));
}
vec3 windComb(vec3 a,vec2 p) {
  float slope=noise(p*vec2(.29,.71));
  float bed=p.y+.19*p.x+.34*sin(.88*p.x+1.74*slope)+.32*slope;
  float ripple=sin(bed*14.8+noise(p*1.37)*1.51);
  float ridge=pow(max(0.,ripple),3.);
  float wind=.14*sin(2.6*uTime+bed*3.5);
  float light=(.45+.55*slope)*(.28*ridge+.13*ripple+wind*.24);
  return a*vec3(1.19,1.04,.83)*(1.+light);
}
vec3 frozenLake(vec3 color,vec2 p) {
  float coverage=smoothstep(.33,.86,regionAt(p)+.18*(noise(p*1.8)-.5));
  if(coverage<=0.) return color;
  // Faults are static; only the pinpoints reflected along them travel.
  vec2 q=p*vec2(.39,.61)+.13*noise(p*1.47);
  vec2 cell=floor(q);
  float first=8.,second=8.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
    vec2 k=cell+vec2(i,j);
    vec2 d=k+.19+.62*vec2(hash(k),hash(k+8.3))-q;
    float r=dot(d,d);
    second=min(second,max(first,r));first=min(first,r);
  }
  float edge=second-first;
  float vein=(1.-smoothstep(.004,.053,edge))*smoothstep(.3,.79,noise(p*.69));
  float cut=(1.-smoothstep(.024,.12,edge))*.18;
  float sheen=.5+.5*sin(p.x*.91+p.y*2.71+noise(p*.83)*2.1);
  vec3 base=color*vec3(.59,.91,1.14)*(1.-cut)+vec3(.019,.092,.135)*sheen;
  if(uReflect) {
    vec4 echo=reflection(vec2(.018,.026)*(noise(p*3.1)-.5),0.);
    base=base*(1.-echo.a*.81)+echo.rgb*vec3(.49,.68,.77);
  }
  float flash=pow(max(0.,sin(dot(p,vec2(1.15,2.1))-uTime*1.23)),9.);
  base+=vec3(.37,.76,.86)*vein*(.46+.39*flash)*(1.-.42*uNight);
  return mix(color,base,coverage);
}
`;
